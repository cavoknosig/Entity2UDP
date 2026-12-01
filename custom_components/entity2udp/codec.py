"""Pure, testable entity-to-wire conversion and configuration validation."""
from __future__ import annotations

import math
import re

KEY_PATTERN = re.compile(r"^[A-Za-z][A-Za-z0-9_]*$")
NUMBER_PATTERN = re.compile(r"-?(?:\d+)(?:\.\d+)?")
INVALID_STATES = {"unknown", "unavailable", "none", ""}
COVER_STATES = {"closed": 0, "open": 1, "opening": 2, "closing": 3}


def default_key(entity_id: str) -> str:
    return "ha_" + entity_id.replace(".", "_").replace("-", "_")


def finite_number(value):
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    return number if math.isfinite(number) else None


def _validate_delivery(delivery):
    if not isinstance(delivery, dict):
        raise ValueError("Invalid delivery settings")
    clean = {}
    for key in ("sample_seconds", "heartbeat_seconds", "stale_seconds",
                "urgent_delta", "urgent_percent", "hysteresis", "lower", "upper"):
        if key not in delivery:
            continue
        value = finite_number(delivery[key])
        if (value is None
                or (key not in ("lower", "upper") and value < 0)
                or (key.endswith("_seconds") and value != 0 and not 0.01 <= value <= 86400)):
            raise ValueError(f"Invalid delivery setting: {key}")
        clean[key] = value
    if ("lower" in clean) != ("upper" in clean):
        raise ValueError("Enter both alert boundaries")
    if "lower" in clean and (clean["lower"] >= clean["upper"]
            or 2 * clean.get("hysteresis", 0) >= clean["upper"] - clean["lower"]):
        raise ValueError("Alert boundaries must leave room for the hysteresis")
    return clean


def _validate_ranges(ranges):
    if not isinstance(ranges, list) or len(ranges) > 100:
        raise ValueError("Enter up to 100 analog ranges")
    clean = []
    for row in ranges:
        if not isinstance(row, dict) or not isinstance(row.get("value"), str):
            raise ValueError("Invalid analog range")
        low, high = row.get("lower"), row.get("upper")
        lower = finite_number(low)
        upper = finite_number(high)
        if ((low is not None and lower is None) or (high is not None and upper is None)
                or (lower is not None and upper is not None and lower >= upper)):
            raise ValueError("Enter valid analog range boundaries")
        clean.append({"lower": lower, "upper": upper, "value": row["value"]})
    clean.sort(key=lambda row: -math.inf if row["lower"] is None else row["lower"])
    for previous, current in zip(clean, clean[1:]):
        if (previous["upper"] is None or current["lower"] is None
                or previous["upper"] > current["lower"]):
            raise ValueError("Analog ranges cannot overlap")
    return clean


def alert_band(value, previous, delivery):
    """Classify raw input, keeping an alert active until it clears hysteresis."""
    if value is None or "lower" not in delivery:
        return 0
    lower, upper = delivery["lower"], delivery["upper"]
    margin = delivery.get("hysteresis", 0)
    if value < lower or (previous == -1 and value < lower + margin):
        return -1
    if value > upper or (previous == 1 and value > upper - margin):
        return 1
    return 0


def validate_rule(entity_id: str, rule: dict) -> dict:
    if not re.fullmatch(r"[a-z_]+\.[a-z0-9_]+", entity_id):
        raise ValueError("invalid_entity")
    if not isinstance(rule, dict):
        raise ValueError("invalid_rule")
    key = rule.get("key", default_key(entity_id))
    if not isinstance(key, str) or not KEY_PATTERN.fullmatch(key):
        raise ValueError("invalid_key")
    kind = rule.get("type", "auto")
    if kind not in ("auto", "number", "boolean", "text"):
        raise ValueError("invalid_type")
    translation = rule.get("translations", {})
    if not isinstance(translation, dict) or any(not isinstance(k, str) or not isinstance(v, (str, int, float, bool)) or isinstance(v, float) and not math.isfinite(v) for k, v in translation.items()):
        raise ValueError("invalid_translations")
    scale = float(rule.get("scale", 1))
    if not math.isfinite(scale):
        raise ValueError("invalid_scale")
    precision = int(rule.get("precision", 3))
    if not 0 <= precision <= 10:
        raise ValueError("invalid_precision")
    interval = float(rule.get("min_interval_seconds", 0))
    if not math.isfinite(interval) or not 0 <= interval <= 86400:
        raise ValueError("invalid_interval")
    delta = float(rule.get("min_delta", 0))
    if not math.isfinite(delta) or delta < 0:
        raise ValueError("invalid_delta")
    sentinel = str(rule.get("invalid_value", "-9999"))
    if not NUMBER_PATTERN.fullmatch(sentinel):
        raise ValueError("invalid_sentinel")
    enabled = rule.get("enabled", True)
    if not isinstance(enabled, bool):
        raise ValueError("invalid_enabled")
    validated = {"key": key, "type": kind, "translations": translation,
            "scale": scale, "precision": precision,
            "min_delta": delta, "invalid_value": sentinel}
    if "enabled" in rule:
        validated["enabled"] = enabled
    if "min_interval_seconds" in rule:
        validated["min_interval_seconds"] = interval
    if "label" in rule:
        if not isinstance(rule["label"], str):
            raise ValueError("invalid_label")
        validated["label"] = rule["label"].strip()
    for key in ("translation_table", "analog_table"):
        if key in rule:
            table_id = rule[key]
            if not isinstance(table_id, str) or not re.fullmatch(r"[0-9a-f]{32}", table_id):
                raise ValueError("invalid_translation_table")
            validated[key] = table_id
    if "delivery" in rule:
        validated["delivery"] = _validate_delivery(rule["delivery"])
    if "analog_ranges" in rule:
        validated["analog_ranges"] = _validate_ranges(rule["analog_ranges"])
    return validated


def resolve_translations(rule: dict, tables: dict) -> dict:
    """Resolve a shared table, keeping inline mappings as a fallback."""
    if "translation_table" not in rule and "analog_table" not in rule:
        return rule
    resolved = dict(rule)
    for reference, field in (("translation_table", "translations"), ("analog_table", "analog_ranges")):
        table = tables.get(resolved.pop(reference, None), {})
        if field in table:
            resolved[field] = table[field]
    return resolved


def encode_value(
    state: str | None, rule: dict, destination_sentinel: str, *, entity_id: str = ""
) -> tuple[str, bool]:
    """Return (wire value, invalid). Translation happens before type conversion."""
    if state is None or state.lower() in INVALID_STATES:
        return str(rule.get("invalid_value", destination_sentinel)), True
    kind = rule.get("type", "auto")
    fallback = COVER_STATES.get(state, state) if kind == "auto" and entity_id.startswith("cover.") else state
    translations = rule.get("translations", {})
    mapped = translations.get(state, fallback)
    if state not in translations and rule.get("analog_ranges"):
        raw = finite_number(state)
        if raw is not None:
            for row in rule["analog_ranges"]:
                if ((row["lower"] is None or row["lower"] <= raw)
                        and (row["upper"] is None or raw < row["upper"])):
                    mapped = row["value"]
                    break
    value = str(mapped).strip()
    if kind == "boolean" or (kind == "auto" and (isinstance(mapped, bool) or value.lower() in ("on", "off"))):
        if value.lower() in ("on", "true", "1"):
            return "1", False
        if value.lower() in ("off", "false", "0"):
            return "0", False
        return str(rule.get("invalid_value", destination_sentinel)), True
    if kind == "text":
        if any(c in value for c in "\r\n\x00") or len(value) > 512:
            return str(rule.get("invalid_value", destination_sentinel)), True
        return value, False
    try:
        number = float(value) * float(rule.get("scale", 1))
        if not math.isfinite(number):
            raise ValueError("non-finite")
    except (ValueError, TypeError, OverflowError):
        return str(rule.get("invalid_value", destination_sentinel)), True
    if float(rule.get("scale", 1)) == 1 and kind == "auto" and NUMBER_PATTERN.fullmatch(value):
        return value, False
    precision = int(rule.get("precision", 3))
    return f"{number:.{precision}f}".rstrip("0").rstrip(".") if precision else f"{number:.0f}", False
