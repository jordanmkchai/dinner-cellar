# Instructions for a recipient's Floot assistant

Build this Dinner Cellar starter in a **new project owned by the requesting user**. The attached repository/ZIP is the source of truth. Keep the source app and its data separate.

Outcome: an empty, private single-owner cellar with invited guests, catalog/cart/checkout/reversal, new-wine photos and optional host-only label extraction.

1. Read current Floot guides and inspect the target project. Confirm its ID and ownership. Do not reuse or alter a production cellar, connect to the author's database, or import database rows, workbooks, photos, users, contacts or integration values.
2. Review the user's confirmation requirements before provisioning billable resources or credentials. Create/provision only after required approval. Do not publish automatically.
3. Provision the target's own PostgreSQL database. Apply `database/001-empty-cellar.sql` to an empty database in one transaction, then `002-optional-label-scanning.sql`. A Floot duplicated starter may already have these tables: inspect first; never drop tables to make an installer pass.
4. Generate the target's own `_publicConfigs` and Kysely schema helper. Do not copy a database ID or invent connection strings. Configure the target's own `JWT_SECRET` through secure platform resources after approval. Telegram is optional and must start disconnected.
5. Import `base.css`, `components/`, `helpers/`, `pages/` and `endpoints/` with Floot's supported write tools, preserving relationships. Regenerate platform-owned helpers where required. `static/__dev/dependencies.json` records platform dependencies; add supported missing packages. `@floot/ai` and `@floot/storage` are platform modules, not npm packages.
6. `README.md`, `docs/`, `database/`, `tools/`, `verification/`, package files and release manifests are distribution/verification files, not Floot pages or endpoints. Put concise project notes under `static/__dev/` as appropriate. Do not expose the private setup output as a static asset.
7. Follow `docs/SETUP.md` to initialize the owner with a fresh private code. Never open public first-user registration or distribute a universal setup code. Do not read or generate credentials without permission.
8. Keep label scanning off until this copy's owner consents. Preserve host authorization, origin checks, per-day/minute limits, request identity checks and per-field human review. A scan must never write wine or stock records. Use the documented `gpt-6-luna` Floot AI interface; respect any platform/user AI opt-out. No paid test calls without approval.
9. Run Floot semantic type checks and appropriate specs. Check no inherited owner URLs, records, files or credentials. Verify initial setup, empty states, synthetic catalog/add/cart/checkout/reversal, guest revocation and scanner disabled behavior. Use isolated synthetic test data; clean it only with the user's permission.
10. Return preview, results and exact limitations. Ask for final approval before publishing or releasing a public template.

Copies are independent. Updates must follow `docs/UPDATES.md`; never rerun the blank-database installer over an existing cellar.
