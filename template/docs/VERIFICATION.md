# Verification — 0.1.1-rc.1

26 December 2026. Attribution patch prepared from public starter commit `3f60ae5bc229c1ec7050eedc9dc6ea10dcaf7b60`. The local `0.1.0-rc.1` manifest matched the published starter, and every baseline file passed its recorded SHA-256 check before editing. Original release source and ZIP remain unchanged.

The baseline starter was prepared on 24 December 2026 from source version `1796507878625`; its 252 selected source files were checked against Floot's SHA-256 digests before starter modifications. The source database identifier helper remains excluded. This attribution patch did not access Floot or a live cellar.

## Passed locally

- Changed TypeScript modules and imported dependencies: no compiler errors. Floot-only module interfaces use documented local declarations.
- 42 tests across eight files: 42 passed, zero failed.
- Local headless Chromium checks passed for overview and access-screen footers at 390px and 1360px. Credit text/link, exact 18px shared mark, visible focus, retained brand and horizontal fit checked. Screenshots reviewed. This fixture uses blank access data, a local CSS reset and blocked external requests; it does not verify a Floot deployment or physical phone.
- PostgreSQL schema installed in PGlite: 23 empty tables, four enums, preserved source constraints/indexes and scanner extension. Source schema has no triggers or row-security policies requiring additional export. No live database rows queried or exported.
- Blank-database installer refuses an existing schema without erasing data.
- Owner setup accepts a valid synthetic one-time code, rejects replay/expired input, blocks replacement after claim and returns setup readiness without secrets.
- New Telegram settings initialize blank and disconnected. No network message sent.
- Synthetic checkout deducts stock once, records correct fridge/shelf, and reverses once; replay cannot double-deduct or double-restore.
- Scanner is disabled by default and requires host access, same-origin requests and explicit cost consent. Enabling alone invokes no model.
- Duplicate/concurrent request protection, changed-payload rejection, minute/day limits, bounded image input, credit-exhaustion signaling and strict output validation passed.
- UI requires an explicit scan and selection of suggested fields. Existing values remain unchanged until selected for replacement. Guests see no scanning controls. Credit exhaustion emits no error toast.
- Selected existing access, catalog, summary and Telegram policy regressions passed.
- Distribution scan found no source project/database ID, original app URL, preview token, private key block, bot credential or binary inventory/photo/workbook file. Synthetic fixtures are confined to verification/spec files.

## Limits

This is a release candidate, not a deployed template. Publishing this source on GitHub does not create a Floot project, public Floot template link or app deployment. No original app source or data was changed.

No real keys/setup credentials generated or read. No paid inference or outbound messages. The owner's original app remains separate, including any unpublished changes already present there.

PGlite exercises PostgreSQL locally with a serialized connection; production multi-connection contention still needs Floot verification. jsdom covers UI interactions; the separate local browser fixture covers attribution layout only. Physical phone camera behavior remains unverified. Dependencies used for local checking can differ from Floot's managed versions; `static/__dev/dependencies.json` records the platform's versions. Floot's own semantic type checks remain required.

Recognition accuracy has **not** been measured on real bottles. The first real model call needs owner approval for image processing and credits. Review `RELEASE.md` before publishing.
