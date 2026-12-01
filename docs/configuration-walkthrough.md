# Entity2UDP configuration walkthrough

This guide shows the Entity2UDP 1.2 management panel. The screenshots are from a test build. See [Releases](https://github.com/cavoknosig/Entity2UDP/releases) for the versions currently available to install.

## Set up a destination

Open **Entity2UDP** as a Home Assistant administrator. In **Destinations**, choose **Add UDP destination** and enter the receiver's hostname or IP address and its UDP listening port. Set a fallback value and decide whether to enable startup sync. Use **Save changes** to apply the settings, then **Manage configured entities** to add rules for that destination.

![Destination settings with the receiver IP obscured](images/entity2udp-destinations.png)

## Configure an entity

In **Configured entities**, choose a destination and select **Add entity rule**. Pick a Home Assistant entity and give it a UDP key that matches the receiver configuration. A custom name helps with sorting and search, while the entity ID remains visible. Use the forwarding switch to pause a saved rule. Search by name, entity ID or UDP key, or narrow the list by destination, status or a prefix such as `garage_`.

![Configured entities with rule filters and forwarding controls](images/entity2udp-configured-entities.png)

In the rule editor, choose the output type, scale, decimal places and fallback value. **History** shows recorded raw states over one hour, 24 hours or one week. Click a value to add it to the translation configuration. Use **Preview outputs** in the UDP output sandbox to see the encoded payload without sending it. Select **Apply rule**, then **Save changes**.

![Rule editor with current state, history, and UDP sandbox](images/entity2udp-rule-editor.png)

## Choose when values are sent

For ordinary state changes, choose **UDP Destination Default**, **Immediately**, or **Limit the update rate**. The minimum interval limits the rate of changed values. The encoded change filter can suppress small changes in the numeric output.

For a temperature reading that should go out every five minutes even when unchanged, set **Periodic sends → Send every** to `300`. To send significant changes between those samples, set **Early sends → Absolute change** to `0.2` for a sensor that reports in °C. Early sends compare raw readings with the last successfully sent reading.

![Ordinary state-change controls and early-send thresholds](images/entity2udp-state-changes.png)

### Alert boundaries, keep-alive and expiry

For a normal range of 18–25 °C with a 1 °C recovery margin, an alert starts above 25 °C and clears at 24 °C or below. A low alert starts below 18 °C and clears at 19 °C or above.

Periodic sends follow their own schedule. A keep-alive repeats after a quiet period since the last successful send. Expiry instead watches for missing reports from the source entity and sends the configured fallback when its timeout expires.

![Alert boundary, recovery margin, keep-alive and expiry controls](images/entity2udp-alerts-and-expiry.png)

## Reuse translations across rules

Use **Translation tables** to create exact state mappings or analog range tables. Expand **Used by** to see which saved rules reference a table. A table can be deleted after all references have been removed.

![Translation tables overview with mapping counts and usage](images/entity2udp-translation-tables.png)

Select an existing table in the rule editor, or use a **Convert** button to save individual entries as a reusable table. Shared edits apply to every linked rule after confirmation. For a garage-door example, map `opening`, `closing` and `stopped` to `transit` and choose **Text** output. For numeric ranges, the lower bound is inclusive and the upper bound is exclusive. Exact state mappings take precedence over range mappings.

![Rule editor with shared garage-door state mappings and analog range controls](images/entity2udp-translation-editor.png)

## Settings and troubleshooting

Use **Settings** to show or hide the sidebar shortcut. The panel remains available through Home Assistant's **Devices & Services**.

![Sidebar shortcut and Home Assistant system options](images/entity2udp-settings.png)

When a value does not arrive, use **Activity → Refresh**, filter to **Outgoing UDP**, and search for the UDP key. Match the timestamp, destination, send reason and `key=value` against what the receiver saw. Activity keeps the most recent 500 events in memory. An outgoing entry means the local network stack accepted the datagram. Check the receiver to confirm it arrived.

![Activity showing startup sends and outgoing UDP payloads](images/entity2udp-activity.png)

For installation, backup and REST resend examples, see the [Entity2UDP README](../README.md).
