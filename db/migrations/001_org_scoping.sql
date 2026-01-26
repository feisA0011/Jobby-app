CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE matches ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE apply_list ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE application_packs ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE send_logs ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE audit_events ADD COLUMN IF NOT EXISTS org_id TEXT;
ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS org_id TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_org_user ON profiles (org_id, user_id);
CREATE INDEX IF NOT EXISTS idx_matches_org_job ON matches (org_id, job_id);
CREATE INDEX IF NOT EXISTS idx_apply_org_created ON apply_list (org_id, created_at);
