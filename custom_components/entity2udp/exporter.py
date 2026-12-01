"""Async UDP sender with independent per-destination state and coalescing."""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime, timezone
import socket
from time import monotonic

from homeassistant.core import callback
from homeassistant.helpers.event import async_track_state_change_event, async_track_state_report_event
from .activity import record_activity
from .codec import alert_band, default_key, encode_value, finite_number, resolve_translations
from .const import CONF_ENTITIES, CONF_INVALID_VALUE, CONF_MIN_INTERVAL, CONF_PERIODIC_RESEND, DEFAULT_INVALID_VALUE
from .management import PANEL_SETTINGS

_LOGGER = logging.getLogger(__name__)
_CURRENT_STATE = object()


class UdpExporter:
    def __init__(self, hass, entry):
        self.hass, self.entry = hass, entry
        self.rules = {
            entity_id: rule
            for entity_id, rule in entry.options.get(CONF_ENTITIES, {}).items()
            if rule.get("enabled", True)
        }
        self.sentinel = str(entry.options.get(CONF_INVALID_VALUE, DEFAULT_INVALID_VALUE))
        self.interval = float(entry.options.get(CONF_MIN_INTERVAL, 0))
        self.sent, self.errors, self.last_error = 0, 0, None
        self._unsub = None
        self._periodic_interval = entry.options.get(CONF_PERIODIC_RESEND, 0)
        self._periodic_timer = None
        self._pending = {}
        self._rule_timers = {}
        self._expiry_timers = {}
        self._expired = set()
        self._bands = {}
        self._last_raw = {}
        self._unsub_reports = None
        self._last_sent = {}
        self._last_numeric = {}
        self._tasks = set()
        self._closed = False
        self._send_lock = asyncio.Lock()
        self._sync_lock = asyncio.Lock()
        self._socket = None
        self._address = None

    async def async_start(self):
        if self.rules:
            self._unsub = async_track_state_change_event(self.hass, list(self.rules), self._state_changed)
            stale_entities = []
            for entity_id, rule in self.rules.items():
                delivery = rule.get("delivery", {})
                for period in ("sample_seconds", "heartbeat_seconds"):
                    if delivery.get(period):
                        self._schedule_rule_send(entity_id, period)
                if delivery.get("stale_seconds"):
                    stale_entities.append(entity_id)
                    self._arm_expiry(entity_id)
            if stale_entities:
                self._unsub_reports = async_track_state_report_event(
                    self.hass, stale_entities, self._state_reported
                )
            self._schedule_periodic_resend()

    def _schedule_rule_send(self, entity_id, period, delay=None):
        seconds = self.rules[entity_id]["delivery"][period] if delay is None else delay
        self._rule_timers[entity_id, period] = asyncio.get_running_loop().call_later(
            seconds, self._rule_tick, entity_id, period
        )

    def _rule_tick(self, entity_id, period):
        self._rule_timers.pop((entity_id, period), None)
        if not self._closed:
            self._spawn(self._send_rule_tick(entity_id, period))

    async def _send_rule_tick(self, entity_id, period):
        seconds = self.rules[entity_id]["delivery"][period]
        elapsed = monotonic() - self._last_sent.get(entity_id, -float("inf"))
        delay = seconds
        try:
            if period == "sample_seconds" or elapsed >= seconds:
                source = "Scheduled sample" if period == "sample_seconds" else "Keep-alive"
                await self.async_send_entity(entity_id, force=True, source=source)
            else:
                delay = seconds - elapsed
        finally:
            if not self._closed:
                self._schedule_rule_send(entity_id, period, delay)

    def _expiry_remaining(self, entity_id, state):
        timeout = self.rules[entity_id].get("delivery", {}).get("stale_seconds", 0)
        if not timeout:
            return None
        reported = (getattr(state, "last_reported", None) or state.last_updated) if state else None
        age = max(0, (datetime.now(timezone.utc) - reported).total_seconds()) if reported else 0
        return timeout - age

    def _arm_expiry(self, entity_id):
        remaining = self._expiry_remaining(entity_id, self.hass.states.get(entity_id))
        self._expiry_timers[entity_id] = asyncio.get_running_loop().call_later(
            max(0, remaining), self._expire, entity_id
        )

    def _expire(self, entity_id):
        self._expiry_timers.pop(entity_id, None)
        if self._closed:
            return
        state = self.hass.states.get(entity_id)
        if state and self._expiry_remaining(entity_id, state) > 0:
            self._arm_expiry(entity_id)
            return
        self._expired.add(entity_id)
        self._cancel_pending(entity_id)
        self._spawn(self.async_send_entity(entity_id, force=True, source="Stale timeout"))

    def _refresh_expiry(self, entity_id, state):
        if not self.rules[entity_id].get("delivery", {}).get("stale_seconds") or state is None:
            return False
        if entity_id not in self._expiry_timers:
            self._arm_expiry(entity_id)
        recovered = entity_id in self._expired
        self._expired.discard(entity_id)
        return recovered

    @callback
    def _state_reported(self, event):
        entity_id = event.data["entity_id"]
        if not self._closed and self._refresh_expiry(entity_id, event.data["new_state"]):
            self._spawn(self.async_send_entity(entity_id, force=True, source="Report recovered"))

    def _schedule_periodic_resend(self):
        if self._periodic_interval and not self._closed:
            self._periodic_timer = asyncio.get_running_loop().call_later(
                self._periodic_interval, self._start_periodic_resend
            )

    def _start_periodic_resend(self):
        self._periodic_timer = None
        if not self._closed:
            self._spawn(self._periodic_resend())

    async def _periodic_resend(self):
        try:
            await self.async_sync_all(source="Periodic")
        finally:
            self._schedule_periodic_resend()

    @callback
    def _state_changed(self, event):
        if self._closed:
            return
        entity_id = event.data["entity_id"]
        old, new = event.data.get("old_state"), event.data.get("new_state")
        rule = self.rules.get(entity_id)
        if rule is None:
            return
        recovered = self._refresh_expiry(entity_id, new)
        if new is None or (not recovered and old is not None and old.state == new.state):
            return
        rule = resolve_translations(rule, self.hass.data[PANEL_SETTINGS].tables)
        _, invalid = encode_value(new.state, rule, self.sentinel, entity_id=entity_id)
        # Invalid transitions and valid recoveries bypass rate limiting.
        previous = None if old is None else encode_value(old.state, rule, self.sentinel, entity_id=entity_id)[1]
        delivery = rule.get("delivery", {})
        raw = finite_number(new.state)
        baseline = self._last_raw.get(entity_id)
        big_change = False
        if raw is not None and baseline is not None and raw != baseline:
            difference = abs(raw - baseline)
            delta = delivery.get("urgent_delta", 0)
            percent = delivery.get("urgent_percent", 0)
            big_change = bool((delta and difference >= delta)
                              or (percent and (baseline == 0 or difference >= abs(baseline) * (percent / 100))))
        old_band = self._bands.get(entity_id, alert_band(finite_number(old.state) if old else None, 0, delivery))
        band = alert_band(raw, old_band, delivery) if raw is not None else old_band
        self._bands[entity_id] = band
        scheduled = delivery.get("sample_seconds", 0)
        health_changed = not scheduled and (invalid or (previous is True and not invalid))
        urgent = recovered or health_changed or big_change or band != old_band
        if scheduled and not urgent:
            return
        interval = float(rule.get("min_interval_seconds", self.interval))
        if urgent or interval <= 0 or monotonic() - self._last_sent.get(entity_id, -float("inf")) >= interval:
            self._cancel_pending(entity_id)
            state = new.state if urgent or interval <= 0 else _CURRENT_STATE
            if recovered:
                source = "Report recovered"
            elif big_change or band != old_band:
                source = "Urgent threshold" if big_change else "Alert boundary"
            else:
                source = "State change"
            self._spawn(self.async_send_entity(
                entity_id, force=urgent, reported_state=state, respect_interval=True, source=source
            ))
        elif entity_id not in self._pending:
            self._schedule_pending(entity_id, interval)

    def _schedule_pending(self, entity_id, interval):
        if entity_id not in self._pending:
            delay = interval - (monotonic() - self._last_sent.get(entity_id, -float("inf")))
            self._pending[entity_id] = asyncio.get_running_loop().call_later(
                max(0, delay), self._flush_pending, entity_id
            )

    def _flush_pending(self, entity_id):
        self._pending.pop(entity_id, None)
        if not self._closed:
            self._spawn(self.async_send_entity(entity_id, respect_interval=True, source="Rate-limited change"))

    def _cancel_pending(self, entity_id):
        timer = self._pending.pop(entity_id, None)
        if timer:
            timer.cancel()

    def _spawn(self, coro):
        task = self.hass.async_create_task(coro)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    async def _resolve(self):
        results = await asyncio.get_running_loop().getaddrinfo(
            self.entry.data["host"], self.entry.data["port"], type=socket.SOCK_DGRAM)
        if not results:
            raise OSError("No UDP addresses returned")
        family, socktype, proto, _, address = results[0]
        sock = socket.socket(family, socktype, proto)
        sock.setblocking(False)
        if self._socket:
            self._socket.close()
        self._socket, self._address = sock, address

    def _can_send(self, entity_id):
        rule = self.entry.options.get(CONF_ENTITIES, {}).get(entity_id)
        return not self._closed and rule is not None and rule.get("enabled", True)

    async def async_send_entity(self, entity_id, force=False, *,
                                reported_state=_CURRENT_STATE, respect_interval=False,
                                source="State change") -> bool | None:
        if self._closed or entity_id not in self.rules:
            return
        async with self._send_lock:
            if not self._can_send(entity_id):
                return
            interval = float(self.rules[entity_id].get("min_interval_seconds", self.interval))
            if respect_interval and not force and interval > 0:
                elapsed = monotonic() - self._last_sent.get(entity_id, -float("inf"))
                if elapsed < interval:
                    self._schedule_pending(entity_id, interval)
                    return
            return await self._send_locked(entity_id, force, reported_state, source)

    async def _send_locked(self, entity_id, force, reported_state, source):
        rule = resolve_translations(self.rules[entity_id], self.hass.data[PANEL_SETTINGS].tables)
        state = self.hass.states.get(entity_id)
        remaining = self._expiry_remaining(entity_id, state)
        raw_state = state.state if state is not None and (remaining is None or remaining > 0) else None
        if raw_state is not None and reported_state is not _CURRENT_STATE:
            raw_state = reported_state
        value, invalid = encode_value(raw_state, rule, self.sentinel, entity_id=entity_id)
        if invalid:
            _LOGGER.debug(
                "Entity2UDP destination %s is sending its fallback for %s (state %r, type %s)",
                self.entry.title, entity_id, raw_state, rule.get("type", "auto"),
            )
        key = rule.get("key", default_key(entity_id))
        # A numeric delta threshold only applies to valid numeric values.
        try:
            numeric = None if invalid else float(value)
        except ValueError:
            numeric = None
        delta = float(rule.get("min_delta", 0))
        if not force and delta and numeric is not None and entity_id in self._last_numeric:
            if abs(numeric - self._last_numeric[entity_id]) < delta:
                return
        try:
            payload = f"{key}={value}".encode("utf-8")
            if len(payload) > 1200:
                raise ValueError("UDP payload exceeds 1200 bytes")
            if self._socket is None:
                await self._resolve()
            if not self._can_send(entity_id):
                return
            try:
                await asyncio.get_running_loop().sock_sendto(self._socket, payload, self._address)
            except OSError:
                # Retry DNS resolution on the next send, not indefinitely.
                self._socket.close()
                self._socket = None
                self._address = None
                raise
            self.sent += 1
            self.last_error = None
            self._last_sent[entity_id] = monotonic()
            if numeric is not None:
                self._last_numeric[entity_id] = numeric
            else:
                self._last_numeric.pop(entity_id, None)
            raw_numeric = finite_number(raw_state) if not invalid else None
            if raw_numeric is None:
                self._last_raw.pop(entity_id, None)
            else:
                self._last_raw[entity_id] = raw_numeric
            fallback = " (fallback)" if invalid else ""
            record_activity(self.hass, self.entry, "send",
                            f"{source} · {entity_id} · {key}={value}{fallback}")
            return True
        except (OSError, ValueError, OverflowError) as exc:
            self.errors += 1
            self.last_error = str(exc)
            _LOGGER.warning("Entity2UDP send failed for %s: %s", self.entry.title, exc)
            record_activity(self.hass, self.entry, "error",
                            f"{source} · Could not send {entity_id} ({key}): {exc}")
            return False

    async def async_sync_all(self, *, source: str = "Manual", entity_ids=None) -> tuple[int, int]:
        """Return the successful and failed UDP send counts for this pass."""
        sent = failed = 0
        async with self._sync_lock:
            for entity_id in self.rules if entity_ids is None else entity_ids:
                if self._closed:
                    break
                if source == "Periodic" and self.rules[entity_id].get("delivery", {}).get("sample_seconds"):
                    continue
                self._cancel_pending(entity_id)
                result = await self.async_send_entity(entity_id, force=True, source=source)
                sent += result is True
                failed += result is False
                await asyncio.sleep(0.025)
        if not self._closed:
            summary = f"{source} resend: {sent} sent, {failed} failed"
            record_activity(self.hass, self.entry, "resend", summary)
        return sent, failed

    async def async_startup_sync(self):
        """Send ready entities first and retry unavailable sources for two minutes."""
        remaining = list(self.rules)
        deadline = monotonic() + 120
        while remaining and not self._closed:
            ready = []
            for entity_id in remaining:
                state = self.hass.states.get(entity_id)
                rule = resolve_translations(self.rules[entity_id], self.hass.data[PANEL_SETTINGS].tables)
                remaining_time = self._expiry_remaining(entity_id, state)
                if (state and not state.attributes.get("restored")
                        and (remaining_time is None or remaining_time > 0)
                        and not encode_value(state.state, rule, self.sentinel, entity_id=entity_id)[1]):
                    ready.append(entity_id)
            if ready:
                await self.async_sync_all(source="Startup", entity_ids=ready)
                remaining = [entity_id for entity_id in remaining if entity_id not in ready]
            if not remaining or monotonic() >= deadline:
                return
            await asyncio.sleep(min(5, max(0, deadline - monotonic())))

    async def async_stop(self):
        self._closed = True
        if self._periodic_timer is not None:
            self._periodic_timer.cancel()
            self._periodic_timer = None
        if self._unsub:
            self._unsub()
        if self._unsub_reports:
            self._unsub_reports()
        for timers in (self._pending, self._rule_timers, self._expiry_timers):
            for timer in timers.values():
                timer.cancel()
            timers.clear()
        for task in tuple(self._tasks):
            task.cancel()
        if self._tasks:
            await asyncio.gather(*self._tasks, return_exceptions=True)
        async with self._send_lock:
            if self._socket:
                self._socket.close()
                self._socket = None
