# Dinner Cellar — Floot starter

A private wine inventory and dinner checkout app that each owner runs in their own Floot account.

This starter contains source code and an empty database schema. It does not contain anyone's wines, bottles, photos, accounts, guest links, contacts, credentials or Telegram destination. Each copy is independent. Its owner pays its Floot plan, hosting and optional AI usage.

## Included

- Phone-friendly inventory, search and collapsible advanced filters.
- Bottle quantities, cart, confirmed checkout, fridge/shelf pickup details and host reversal.
- One host account per copy, with revocable guest links and expiring guest sessions.
- Add/restock forms with category suggestions and manual entry; image upload and phone camera input.
- Optional **host-only** bottle-label suggestions, disabled by default. Every suggested field requires selection before applying; saving inventory remains a separate action.
- Optional Telegram bot setup and manual pickup sharing.
- Schema-only installer, private owner-setup generator, setup/rebuild instructions and release checks.

## Start here

1. Read [setup guide](docs/SETUP.md).
2. For an existing Floot starter copy, follow **Copy route**. For source files from GitHub or ZIP, give your assistant [INSTALL-IN-FLOOT.md](INSTALL-IN-FLOOT.md).
3. Configure this copy's own host access before publishing or sharing guest links.

Floot's public-project duplication currently requires a paid plan for both original owner and recipient. A public GitHub repository is source distribution, not an already-deployed app. Hosting and AI remain metered. See [Floot sharing](https://floot.com/docs/projects/sharing-your-projects) and [billing](https://floot.com/docs/faqs/hosting).

## Runtime

Runs on Floot: React pages, serverless endpoints, PostgreSQL and Floot storage. This is **not** a standalone desktop or locally hosted application. `package.json` supports verification only; there is no `npm start` server. Floot supplies `@floot/ai` and `@floot/storage`; do not install them from npm.

`helpers/_publicConfigs.tsx` is deliberately excluded. Floot generates it for the recipient's own database. `helpers/schema.tsx` is a generated reference; regenerate it after installing the SQL instead of editing it manually.

## Optional bottle recognition

Enable **Read bottle label** in Add wine while signed in as host. The consent explains image processing and Floot credit use. A scan uses `gpt-6-luna`, at most one new request per minute and ten attempts per UTC day. Re-checking the same request reuses its result instead of calling AI again. Limits control requests, not an exact money amount.

Scans transcribe visible label details. Missing fields stay unknown. Quantity, fridge and shelf always need manual input. Results can be wrong and must be reviewed. Scanning sends a reduced image to Floot's AI service; the scan endpoint does not save the image. Normal wine-photo upload is separate and uses public image URLs, inherited from the app's existing photo-sharing design. Do not upload sensitive personal pictures.

## Verification and updates

See [verification report](docs/VERIFICATION.md), [update procedure](docs/UPDATES.md) and [release checklist](docs/RELEASE.md). Copies do not receive automatic updates. Source changes in GitHub do not automatically update Floot.

This package is a prepared release candidate. No new Floot template project or public template link has been released from it yet. Local tests do not establish production behavior; run Floot type checks and the setup/checkout walkthrough in a new empty copy before release.

## Attribution

[Built by Jordan Chai](https://jordanchaibuilds.com/). Copyright (c) 2026 Jordan Chai for first-party project work.

Dinner Cellar requirements and iteration belong to the project owner. Implementation used Codex with Floot. Floot provides the platform and seeded UI components; dependencies retain their own licenses. This package does not change the existing repository's licensing terms.
