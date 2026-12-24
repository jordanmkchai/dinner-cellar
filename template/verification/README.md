# Local verification

Install public verification dependencies, then run from the package root:

```text
npm ci --ignore-scripts
npm run typecheck
npm test
```

The TypeScript command checks changed modules and their imported application code. `floot-shims.d.ts` describes only the platform calls this starter uses. The real Floot type checker remains required before deployment.

Tests use a volatile in-memory PostgreSQL engine (PGlite), synthetic records and mocked AI/transport. They never connect to a live cellar, generate real setup credentials, call a model, send Telegram messages or publish. Synthetic password/token-like strings are non-production fixtures.

Coverage includes an empty install, owner claim/replay/expiry, setup-code tooling validation, blank Telegram initialization, checkout/reversal idempotency, authorization and origin gates, scanner consent/default-off/rate limits/request caching/concurrent duplicate handling, invalid images, credit exhaustion and explicit UI field selection. Selected existing Floot policy specs run through a small Jasmine compatibility adapter.

PGlite validates PostgreSQL syntax/constraints and application transactions locally. It is not a live Floot multi-connection load test. jsdom verifies interaction logic, not actual phone rendering, camera availability or recognition accuracy. Real image tests use the project's AI credits and need separate approval.
