-- Apply after 001-empty-cellar.sql, or to a copy made from that schema.
-- No rows, credentials or paid AI calls. Scanning defaults to disabled.
CREATE TABLE IF NOT EXISTS cellar_features (
  id smallint PRIMARY KEY CHECK (id = 1),
  label_scanning_enabled boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS label_scan_attempts (
  id uuid PRIMARY KEY,
  owner_user_id integer NOT NULL REFERENCES users(id),
  request_hash text NOT NULL CHECK (request_hash ~ '^[a-f0-9]{64}$'),
  status text NOT NULL CHECK (status IN ('pending', 'complete', 'failed')),
  result jsonb,
  credits_used numeric NOT NULL DEFAULT 0 CHECK (credits_used >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'complete' AND result IS NOT NULL) OR (status <> 'complete' AND result IS NULL))
);
CREATE INDEX IF NOT EXISTS label_scan_attempts_owner_created ON label_scan_attempts(owner_user_id, created_at);
