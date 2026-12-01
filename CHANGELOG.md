# Changelog

## 1.2.6

- Improved spacing and dividers on the Translation tables page.

## 1.2.5

- Show linked rules for each shared translation table and allow deletion once the table is unused.
- Clarified shared edits in the rule dialog and require confirmation before updating an existing table.

## 1.2.4

- Added inline validation for delivery settings and examples for alert recovery and keep-alive timing.

## 1.2.3

- Reorganized per-rule delivery settings around periodic sends, ordinary state changes, and early sends.

## 1.2.2

- Activity shows outgoing UDP payloads and send reasons, with search by UDP key or entity ID.
- Grouped the two translation table creation buttons and clarified how to resend unchanged values.

## 1.2.1

- Added reusable analog range tables and conversion buttons for both kinds of individual translations.
- Refined the add/edit dialog with a close button and a separate sandbox panel.

## 1.2.0

- Added per-rule scheduled sampling, keep-alives, urgent numeric thresholds, hysteresis alerts, and stale-report expiry.
- Added analog range mappings to the rule editor and UDP sandbox.
- Startup resend checks for valid source states and gives slow sources time to become available.

## 1.1.0

- Added named translation tables and a page for managing shared mappings. Existing rules continue to use their individual mappings until a table is selected.
- Added raw state history for one hour, 24 hours or one week, click-to-copy samples and a sandbox that previews the actual UDP encoding.

## 1.0.3

- Added custom rule names, UDP key prefix filtering and prefix grouping to **Configured entities**.
- Documented the REST calls to resend values to all destinations or a single destination.

## 1.0.2

- Restricted `entity2udp.export_config` to administrators when called with a user account. Existing non-admin workflows that call this action with a user account must switch to an administrator account. Saved destinations and rules require no migration.

## 1.0.1

- Added the Hubs & protocols category for Home Assistant Marketplace.

## 1.0.0

First packaged 1.0 release of Entity2UDP.

- Manage multiple UDP destinations from one Home Assistant panel, with an optional sidebar shortcut.
- Search, group, translate and pause forwarding rules without losing their configuration.
- Send on state changes or enable periodic resends, with per-destination and per-rule filtering.
- Filter recent resend summaries and errors by destination in Activity.
- Download and restore rules as JSON. See the README for installation, upgrade and troubleshooting.

## 0.5.4

- Removed the polling control from Entity2UDP Settings.

## 0.5.3

- Added an Activity tab with recent resend summaries, UDP send errors and destination reload failures.
- Added destination and event-type filters for Activity.
- Explained Home Assistant polling and periodic UDP resends in Settings.
- Updated installation, upgrade, rule configuration, backup and troubleshooting documentation.

## 0.5.2

- Consolidated sidebar visibility and Home Assistant system options in the management panel’s Settings tab.
- Added configurable page size and a destination shortcut to the filtered rule grid.
- Improved spacing and alignment in the destination and rule editors.

## 0.5.0

- Added the cross-destination Configured entities view with search, grouping and sorting.
- Added per-rule forwarding switches to pause and resume sends without deleting rules.
