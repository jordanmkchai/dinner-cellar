# Set up your own cellar

Every owner uses their own Floot account, database, app address and integrations. A dinner guest uses that owner's invitation link; the guest does not need to own a Floot project.

## Copy route

Use a released clean Dinner Cellar starter, not another person's working cellar. Floot's public-project duplication requires a paid plan on both sides. Its cross-account copy has empty tables and omits user-uploaded files; saved integrations are empty or connect to your account's own matching resource. Review connections before enabling notifications.

If your copy includes both schema migrations, do not run `001-empty-cellar.sql` again. If it came only from the original application, apply `002-optional-label-scanning.sql` before using the scanner. Ask your assistant to verify schema compatibility first. This release candidate has no published starter link yet.

## Source rebuild route

Create a new project in your own Floot account, then give your assistant the source folder and `INSTALL-IN-FLOOT.md`. This recreates the app using source and schema. It is not a one-click GitHub import. Your assistant must verify all dependencies, provision your database, configure your session secret privately and run Floot's checks.

Never connect a new copy to the original owner's database. Never copy their integration values. Database creation and hosting may incur charges; check Floot's current plan and approve paid setup yourself.

## Owner setup

1. Have Floot provision this project's PostgreSQL database. For a source rebuild only, run the entire `database/001-empty-cellar.sql` in one transaction, then `002-optional-label-scanning.sql`. These files contain no inventory or accounts. The first installer refuses an existing app database.
2. Have Floot regenerate `helpers/schema.tsx` and `helpers/_publicConfigs.tsx`. Configure **this project's own** `JWT_SECRET` privately. Minimum 32 random characters; do not use a memorable password, example value or another owner's secret. Nothing in this package includes a secret.
3. On your own computer, with Node.js installed, run:

   ```powershell
   node tools/create-owner-setup.mjs --generate --origin https://YOUR-COPY.floot.app
   ```

   Replace `YOUR-COPY` with the app address you selected. The command explicitly generates a private, one-use setup code and prints SQL containing only its hash, plus a private setup link. It does not connect to a database or write files.
4. In your own project's database SQL tool, run the printed setup SQL privately. Do not put command output in GitHub, public chat, source files, screenshots or template notes. The code expires 24 hours after SQL execution. If your assistant handles credentials, explicitly authorize that action first.
5. In the Floot preview, open `/setup` and enter the printed code manually. Create your name, email and password. Do this before publishing or distributing preview/guest links. The printed link can also be used once the app is published; its code stays in the URL fragment and is removed by the setup page.
6. Confirm host access works. Log out and sign back in. Reusing the setup code must fail. A claimed copy cannot be taken over by visiting `/setup`.

If setup says no code is ready, confirm step 4 ran in this copy. If expired, generate a fresh code and re-run its SQL only while no host exists. The helper refuses an existing host. There is no shared default account and no first-public-visitor ownership claim.

## Inventory and guests

Start with no wines or photos. Use Add wine, fill label details, quantity, fridge and shelf, then save. Category choices grow from your entries; manual entry remains available.

In the host dashboard, add your own contact and designate it as the active host contact before checkout. The existing checkout flow requires one host recipient even when Telegram is disabled. Enter your own details; the template has no preset phone number.

Open Host access to create a guest link. Anyone holding it can use the guest features, including checkout and adding/restocking wines. Share only with intended dinner guests. Links remain usable until revoked; guest sessions expire. Test revocation before sharing broadly.

The cart deducts stock only after confirmed checkout. Hosts can reverse an accidental checkout once; only confirm physical return when the bottles have actually been returned.

## Optional scanner

In Add wine, the host can enable Read bottle label after acknowledging image processing and credit use. Guests cannot enable or call it. Enabling alone makes no AI request; Scan selected photo does. A failed or unclear request may still use credits. The daily limit counts attempts, including failures. Do not enable on a shared template distribution project.

Choose a clear front or back label. Review the suggestions, select fields to apply, confirm remaining details and save separately. The scanner never supplies quantity, fridge or shelf. To start a new attempt after a confirmed failure, choose the photo again; an uncertain request should be checked using the same pending request first.

## Optional Telegram

Use your own bot from Telegram's BotFather. Store its token privately as `TELEGRAM_BOT_TOKEN` through Floot's secure integration settings. Open the host dashboard's Telegram setup, connect your own chat and verify it. A new empty copy initializes its own blank Telegram settings when needed. No bot token, host chat ID or destination is shipped.

Configure this only after approving credential handling. Send a test only to your own chat after explicitly confirming it. Existing checkout/share logic remains available without Telegram.

## Publish

Run `docs/RELEASE.md` checks in your new copy. Review Floot hosting/AI charges. Publish your own app only after you approve its release. Your app link works on phones; a native app-store build is optional and is not required for browser access.

Official references: [copying](https://floot.com/docs/projects/duplicate-a-project), [sharing](https://floot.com/docs/projects/sharing-your-projects), [hosting](https://floot.com/docs/faqs/hosting).
