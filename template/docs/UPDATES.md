# Updating independent copies

Template version: `0.1.1-rc.1`.

This patch candidate adds the linked author credit and shared mark to overview and access-screen footers, plus author metadata and first-party copyright notices. Existing branding and third-party notices remain. No database migration or inventory change is needed. See [change notes](CHANGELOG.md).

Each Floot project owns its code, data and integration settings. Neither the author's live app nor GitHub pushes update recipient copies automatically.

For each release, publish a versioned source archive, checksum manifest, change notes and additive schema migrations. A recipient compares their current source before applying updates, especially if they customized the app.

Before updating, export a database backup and record the current code checkpoint. Use an isolated branch or a separate test copy to validate changes. Confirm hosting costs and credential access where required. Apply incremental migrations in order, then source changes, regenerate schema types, run checks and review the preview before publishing.

Never run `001-empty-cellar.sql` over an existing app. Never replace owner/guest/Telegram settings with another installation's values. Do not delete or overwrite inventories to match a template. A source rollback does not undo a database migration; assess both separately.

The scanner extension is `002-optional-label-scanning.sql`. It adds its own tables without enabling scanning. Existing owner, checkout and guest-link API contracts stay unchanged in this starter.
