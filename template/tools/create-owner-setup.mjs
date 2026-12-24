import { randomBytes, createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function buildBootstrapSql(hash) {
  if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error('Expected a SHA-256 digest.');
  return `-- Run privately in this NEW copy only. Code expires 24 hours after execution.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM users) OR EXISTS (
    SELECT 1 FROM cellar_access_settings WHERE owner_user_id IS NOT NULL OR bootstrap_used_at IS NOT NULL
  ) THEN RAISE EXCEPTION 'Host already exists. Setup was not changed.'; END IF;
  INSERT INTO cellar_access_settings(id,owner_user_id,bootstrap_token_hash,bootstrap_expires_at,bootstrap_used_at)
  VALUES(1,NULL,'${hash}',now()+interval '24 hours',NULL)
  ON CONFLICT(id) DO UPDATE SET bootstrap_token_hash=excluded.bootstrap_token_hash,
    bootstrap_expires_at=excluded.bootstrap_expires_at
  WHERE cellar_access_settings.owner_user_id IS NULL AND cellar_access_settings.bootstrap_used_at IS NULL;
END $$;`;
}

export function setupUrl(origin, token) {
  const url = new URL(origin);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Use only the HTTPS app origin, without a path or query.');
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Invalid setup code.');
  url.pathname = '/setup';
  url.hash = new URLSearchParams({ token }).toString();
  return url.href;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const index = process.argv.indexOf('--origin');
  const origin = index >= 0 ? process.argv[index + 1] : null;
  if (!process.argv.includes('--generate') || !origin) {
    console.error('Creates a private credential ONLY when explicitly requested.\nUsage: node tools/create-owner-setup.mjs --generate --origin https://YOUR-COPY.floot.app\nKeep output private. Never commit it or send it to another owner.');
    process.exitCode = 1;
  } else {
    // Validate destination before generating any secret. The fixed token only
    // checks URL syntax and is never used as a real setup credential.
    setupUrl(origin, 'A'.repeat(43));
    const token = randomBytes(32).toString('base64url');
    const hash = createHash('sha256').update(token).digest('hex');
    console.log('PRIVATE OWNER SETUP — do not share or save in source control.');
    console.log('\n1. Run this SQL in the new copy:\n' + buildBootstrapSql(hash));
    console.log('\n2. Open this private link, or paste the code on /setup:\n' + setupUrl(origin, token));
    console.log('\nSetup code: ' + token);
    console.log('\n3. Create your host account. Code becomes unusable after successful setup.');
  }
}
