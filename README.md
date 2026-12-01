# Entity2UDP 1.0

Entity2UDP forwards selected Home Assistant entity states to one or more UDP receivers, such as a Loxone Miniserver. Each datagram is a UTF-8 `key=value` message. Destinations have independent rules, filters and resend settings.

## Install or upgrade

1. Extract the release archive.
2. Copy `custom_components/entity2udp` into your Home Assistant configuration directory, so the manifest is at `/config/custom_components/entity2udp/manifest.json`.
3. Restart Home Assistant.
4. For a first install, go to **Settings → Devices & Services → Add integration → Entity2UDP** and add a UDP destination. Enter the receiver’s address and listening port.

For an upgrade, back up your Home Assistant configuration and replace the existing integration folder with the packaged copy. The integration uses the existing Entity2UDP config entries. The older `udp_entity_exporter` integration uses a different domain and has no automatic migration. If both are installed, overlapping rules can send duplicate packets.

## Open the management panel

See the [illustrated configuration walkthrough](docs/configuration-walkthrough.md) for examples of rules, delivery schedules, shared translations, and Activity.

Sign in as an administrator. Open **Settings → Devices & Services → Entity2UDP → Entity2UDP settings**, select **Entity2UDP** from the sidebar when enabled, or open `/entity2udp` on your Home Assistant server. The native destination device’s configuration link, shown as **Visit** in some Home Assistant versions, opens its filtered rule grid.

| Tab | What you can do |
| --- | --- |
| **Destinations** | Add or edit a receiver, set filtering and resends, and send all enabled values now. |
| **Configured entities** | Add, edit, pause, remove, import or export rules. Search by custom name, Home Assistant name, entity ID or UDP key. Filter by destination or UDP key prefix and choose 25, 50 or 100 rows per page. |
| **Translation tables** | Create and edit named sets of state mappings shared across destinations. |
| **Settings** | Show or hide the sidebar shortcut and manage Home Assistant system options for each destination. |
| **Activity** | Inspect outgoing UDP payloads, resend summaries, and errors. Filter by destination or event type, search by UDP key or entity ID, and select **Refresh** for the latest activity. |

## Forward and translate values

In **Configured entities**, pick a destination and choose **Add entity rule**. Select a Home Assistant entity, set its UDP key and choose a value type. The editor shows the live state and recent history when Home Assistant records it. Choose **Apply rule**, then **Save changes**. The **Forwarding** switch saves immediately and pauses a rule without deleting its configuration.

Set **Custom name** in the rule editor to change the title and name sort order. The Home Assistant name and entity ID remain visible. On upgrade from earlier 1.0 versions, each existing rule gets the current Home Assistant name, or the entity ID if no friendly name is available. Clear **Custom name** to display the live Home Assistant name.

Use **UDP key starts with** to filter across destinations, for example by `wp_` or `garage_`. Choose **Group by → UDP key prefix** to group by the part through the first underscore. Keys without an underscore appear under **No prefix**.

Translations match the exact Home Assistant state before conversion and scaling. For example, set a washer-status rule to **Number** and add these rows:

| Home Assistant state | UDP value |
| --- | ---: |
| `idle` | 0 |
| `washing` | 1 |
| `rinsing` | 2 |
| `finished` | 3 |

For covers in **Auto** mode, the defaults are `closed=0`, `open=1`, `opening=2` and `closing=3`. Explicit translations override those defaults. Use **Text** to send textual values, or send numbers for receivers that expect numeric inputs. Unavailable entities and values that cannot be converted use the rule’s **Fallback value**, normally `-9999`.

### Shared translation tables and previews

Create a table under **Translation tables**, then select it as the **Translation source** in an entity rule. Existing rules keep their individual mappings until you select a table. Edits to a saved table apply across linked rules. In the rule dialog, **Save shared mappings** updates the table, while **Apply rule** and **Save changes** save the rule's selection.

The same page lets you create and edit **Analog range tables**. Select one under **Analog range source** in a rule. Use the **Convert** button in either translation section to save the current individual entries as a shared table. The name defaults to the UDP key. The table is saved and selected immediately. Use **Apply rule** and **Save changes** to keep the link on the rule.

Expand **Used by** to see the destination and entity ID for each saved rule that links to a table, including paused rules. To delete a table, first switch all linked rules to individual mappings or another table and save each affected destination. Opening a rule with a shared table preloads its current mappings as a starting point if you switch to individual mappings. Saving edits to an existing shared table asks for confirmation because the changes apply to every linked rule.

The rule dialog shows the latest occurrence of each raw state recorded over the last hour, 24 hours or week. Available history depends on Home Assistant's recorder settings and retention. Click a sample to add its exact state to the selected mappings if it isn't already present. Choose **Preview outputs** to test the listed samples with the current editor settings. The sandbox shows the encoded `key=value` and flags fallback values without sending UDP.

Rule exports include a snapshot of the effective mappings as individual mappings, so a rule can be imported without its shared table. Use a Home Assistant backup to retain the shared tables and their links.

## Filtering and resends

Entity2UDP forwards Home Assistant state changes as they occur.

Open **Filtering and resends** under **Destinations** to set a minimum interval or enable periodic resends. A rule can inherit the destination interval, use its own interval, or send without an interval limit. A numeric delta can suppress small numeric changes. Invalid-state transitions and recovery bypass throttling.

**Send all now**, the native **Resend all values** button, and the `entity2udp.sync_all` action resend enabled values without applying the interval or delta filters. They still use the fallback for unavailable or stale states. Destination periodic resend is off by default.

In each rule's **Filtering and delivery** section, choose the settings for that source.

| Setting | Behavior |
| --- | --- |
| **Immediately** | Sends each state change as it arrives. Leave minimum encoded change off for discrete states. |
| **Limit the update rate** | Coalesces changes during the minimum interval and sends the latest value when the interval allows it. |
| **Periodic sends → Send every** | Samples on a fixed schedule even when the state stays the same. Ordinary change-driven sends and destination-wide periodic resends are skipped for that rule. |
| **Keep-alive after no sends** | Resends when nothing has been sent for the specified time. |
| **Early sends → Absolute change or Relative change** | Bypasses the normal schedule and delta filter when a raw numeric change reaches either threshold relative to the last sent value. A nonzero change from zero satisfies an enabled percentage threshold. |
| **Alert boundaries and recovery margin** | Sends immediately when a raw value drops below the lower boundary, exceeds the upper boundary, or returns far enough inside the band to clear the alert. |
| **Send fallback after no reports** | Sends the configured fallback when Home Assistant has received no source report for the elapsed time. An unchanged report counts as activity if the source integration writes it to Home Assistant. The next report sends the recovered value immediately. |

Configured urgent thresholds, alert crossings, and stale-report expiry and recovery can send between scheduled samples. An unavailable source otherwise uses the fallback at its next scheduled send. In **Analog range translations**, enter raw numeric ranges with an inclusive lower bound and an exclusive upper bound. Leave either endpoint blank for an open end. Exact state mappings take precedence. Use **Text** for outputs such as `green` or `red`. The UDP sandbox previews these outputs too.

Startup resync begins 30 seconds after Home Assistant starts. It sends sources with valid values first and checks the remaining sources every five seconds for up to two minutes. Missing, unavailable, stale, and explicitly restored placeholder states are skipped. A source integration can expose a cached state as valid without marking it as restored, so this check uses the readiness information Home Assistant exposes.

Activity retains the latest 500 events in memory for the current Home Assistant session. New events automatically evict the oldest ones, and restarting Home Assistant clears the list. Successful sends include the send reason, entity ID and outgoing `key=value`. A successful UDP send means Home Assistant handed a datagram to its local network stack. UDP provides no receiver acknowledgement.

## Resend values via the Home Assistant REST API

Send an authenticated `POST` to `/api/services/entity2udp/sync_all` on your Home Assistant server. Include the headers `Authorization: Bearer YOUR_TOKEN` and `Content-Type: application/json`.

To resend enabled rules to all destinations, use this request body.

```json
{}
```

To resend enabled rules to one destination, use its Home Assistant config entry ID. You can find it in the `destination` parameter of the destination device's Entity2UDP configuration link.

```json
{"destination": "YOUR_DESTINATION_ENTRY_ID"}
```

See the [Home Assistant REST API guide](https://contributors.home-assistant.io/core/internals/rest-api/) for authentication and action request examples.

## Back up and restore rules

In **Configured entities**, choose a destination and use **Download rules JSON** or **Import rules JSON**. Merge updates rules with matching entity IDs and retains the others. Replace replaces that destination’s rules while keeping its address and settings. Imports accept one destination at a time and preserve pause status.

For a complete Entity2UDP backup, create a Home Assistant backup that includes the Home Assistant configuration. Destinations and rules are stored in Home Assistant config entries. Shared tables and sidebar settings use Home Assistant-managed storage in the same configuration directory. Restoring that configuration restores all of these settings and their links. Follow the [Home Assistant backup guide](https://www.home-assistant.io/common-tasks/general/backups/).

For a server-side export, sign in as a Home Assistant administrator and use **Developer tools → Actions → entity2udp.export_config**. It writes to `/config/entity2udp_export.json`, replacing the previous file. Use its optional destination and entity filters for a partial export. JSON exports contain destination network addresses and rule definitions. Use a Home Assistant backup to preserve the full configuration.

## Troubleshooting

- **The management panel is missing.** Sign in as an administrator and open `/entity2udp`. After an upgrade, restart Home Assistant and reload the browser page.
- **A rule appears paused or silent.** Confirm forwarding is enabled, then check the source state, translation, fallback value and filters. Use **Send all now** and check **Activity**.
- **Activity shows a send error.** Check the receiver’s address, name resolution, listening port and network access. Home Assistant’s system logs also contain Entity2UDP send and reload errors.
- **Activity shows a send but the receiver sees nothing.** Check the receiver’s UDP listener, firewall and expected key and value format.

See the [changelog](CHANGELOG.md) for release highlights.

Entity2UDP is available under the [MIT License](LICENSE).
