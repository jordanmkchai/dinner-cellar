# Release checks

This candidate is prepared locally. Publication and real credential/model operations still need owner approval.

- [ ] Review source diff and `TEMPLATE-MANIFEST.json`.
- [ ] Scan for original app URLs, IDs, emails, contacts, raw tokens, credentials, setup output, inventory rows, workbook and image assets.
- [ ] Use a dedicated clean starter project. Do not make the working cellar public: public Floot projects expose source and activity history.
- [ ] Start with empty business/account tables and no uploaded user files. Verify storage separately; schema-only does not justify assuming all copied assets are harmless.
- [ ] Verify integrations belong to the template/recipient, with no inherited original values. No active Telegram destination or scheduled sends.
- [ ] Leave scanner disabled; no paid model calls during template publication checks.
- [ ] Run Floot type checks and tests on the actual target. Local shims cannot verify Floot runtime behavior.
- [ ] Test owner bootstrap, login/logout, replay refusal and missing-secret failure on a disposable copy using authorized synthetic credentials.
- [ ] Test phone layout and camera/upload selection, blank inventory, add/restock, cart checkout, one-time reversal and guest revocation on synthetic data.
- [ ] Test scanning with mocked AI; then one real label only with explicit approval for image processing and credits. Verify unclear fields remain empty and stock stays unchanged until save.
- [ ] Review current paid-plan requirements, hosting costs and AI allowance.
- [ ] Obtain owner approval for the exact GitHub/Floot release destination before publishing.

The source author's working app remains a separate project. Its pending unpublished edits must not be silently shipped as part of this template release.
