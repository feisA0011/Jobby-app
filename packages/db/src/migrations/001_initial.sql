-- AI Job Command Center — Initial Schema
-- Supports both SQLite and PostgreSQL (JSONB → JSON for SQLite compatibility)

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ─── Master CV ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS master_cv (
  id          TEXT    PRIMARY KEY,
  created_at  TEXT    NOT NULL,
  updated_at  TEXT    NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  full_name   TEXT    NOT NULL,
  email       TEXT    NOT NULL,
  phone       TEXT,
  location    TEXT,
  summary     TEXT    NOT NULL,
  -- Stored as JSON blobs
  experience      TEXT NOT NULL DEFAULT '[]',
  education       TEXT NOT NULL DEFAULT '[]',
  skills          TEXT NOT NULL DEFAULT '[]',
  certifications  TEXT NOT NULL DEFAULT '[]',
  links           TEXT
);

-- ─── Jobs ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS jobs (
  id          TEXT    PRIMARY KEY,
  created_at  TEXT    NOT NULL,
  updated_at  TEXT    NOT NULL,
  version     INTEGER NOT NULL DEFAULT 1,
  title       TEXT    NOT NULL,
  company     TEXT    NOT NULL,
  location    TEXT,
  description TEXT    NOT NULL,
  url         TEXT,
  source      TEXT    NOT NULL DEFAULT 'manual',
  status      TEXT    NOT NULL DEFAULT 'ingested',
  input_hash  TEXT    NOT NULL,
  CHECK (source = 'manual'),
  CHECK (status IN ('ingested','analyzing','analyzed','optimizing','ready','applied','rejected','offer'))
);

CREATE INDEX IF NOT EXISTS idx_jobs_status     ON jobs (status);
CREATE INDEX IF NOT EXISTS idx_jobs_input_hash ON jobs (input_hash);

-- ─── Job Analysis ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS job_analysis (
  id               TEXT    PRIMARY KEY,
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL,
  version          INTEGER NOT NULL DEFAULT 1,
  job_id           TEXT    NOT NULL REFERENCES jobs(id),
  workflow_run_id  TEXT    NOT NULL,
  input_hash       TEXT    NOT NULL,
  required_skills  TEXT    NOT NULL DEFAULT '[]',
  preferred_skills TEXT    NOT NULL DEFAULT '[]',
  key_responsibilities TEXT NOT NULL DEFAULT '[]',
  seniority_level  TEXT    NOT NULL,
  remote_policy    TEXT    NOT NULL,
  match_score      REAL    NOT NULL,
  match_reasoning  TEXT    NOT NULL,
  red_flags        TEXT    NOT NULL DEFAULT '[]',
  salary_range     TEXT
);

CREATE INDEX IF NOT EXISTS idx_job_analysis_job       ON job_analysis (job_id);
CREATE INDEX IF NOT EXISTS idx_job_analysis_hash      ON job_analysis (job_id, input_hash);

-- ─── CV Versions ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cv_versions (
  id                        TEXT    PRIMARY KEY,
  created_at                TEXT    NOT NULL,
  updated_at                TEXT    NOT NULL,
  version                   INTEGER NOT NULL DEFAULT 1,
  master_cv_id              TEXT    NOT NULL,
  job_id                    TEXT    NOT NULL REFERENCES jobs(id),
  workflow_run_id           TEXT    NOT NULL,
  input_hash                TEXT    NOT NULL,
  tailored_summary          TEXT    NOT NULL,
  highlighted_skills        TEXT    NOT NULL DEFAULT '[]',
  reordered_experience_ids  TEXT    NOT NULL DEFAULT '[]',
  tailored_highlights       TEXT    NOT NULL DEFAULT '{}',
  optimization_notes        TEXT    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cv_versions_job  ON cv_versions (job_id);
CREATE INDEX IF NOT EXISTS idx_cv_versions_hash ON cv_versions (job_id, input_hash);

-- ─── Cover Letters ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cover_letters (
  id               TEXT    PRIMARY KEY,
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL,
  version          INTEGER NOT NULL DEFAULT 1,
  job_id           TEXT    NOT NULL REFERENCES jobs(id),
  workflow_run_id  TEXT    NOT NULL,
  input_hash       TEXT    NOT NULL,
  content          TEXT    NOT NULL,
  tone             TEXT    NOT NULL DEFAULT 'professional',
  word_count       INTEGER NOT NULL,
  human_approved   INTEGER NOT NULL DEFAULT 0,
  CHECK (tone IN ('professional','conversational','enthusiastic'))
);

CREATE INDEX IF NOT EXISTS idx_cover_letters_job  ON cover_letters (job_id);
CREATE INDEX IF NOT EXISTS idx_cover_letters_hash ON cover_letters (job_id, input_hash);

-- ─── Application Packs ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS application_packs (
  id               TEXT    PRIMARY KEY,
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL,
  version          INTEGER NOT NULL DEFAULT 1,
  job_id           TEXT    NOT NULL REFERENCES jobs(id),
  workflow_run_id  TEXT    NOT NULL,
  cv_version_id    TEXT    NOT NULL REFERENCES cv_versions(id),
  cover_letter_id  TEXT    NOT NULL REFERENCES cover_letters(id),
  email_draft      TEXT    NOT NULL,
  email_subject    TEXT    NOT NULL,
  pdf_path         TEXT,
  human_approved   INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_packs_job ON application_packs (job_id);

-- ─── Applications ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS applications (
  id                   TEXT    PRIMARY KEY,
  created_at           TEXT    NOT NULL,
  updated_at           TEXT    NOT NULL,
  version              INTEGER NOT NULL DEFAULT 1,
  job_id               TEXT    NOT NULL REFERENCES jobs(id),
  application_pack_id  TEXT    NOT NULL REFERENCES application_packs(id),
  status               TEXT    NOT NULL DEFAULT 'draft',
  submitted_at         TEXT,
  notes                TEXT    NOT NULL DEFAULT '',
  next_action          TEXT,
  next_action_date     TEXT,
  CHECK (status IN ('draft','ready','submitted','interviewing','offered','rejected','withdrawn'))
);

CREATE INDEX IF NOT EXISTS idx_applications_status ON applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_job    ON applications (job_id);

-- ─── Workflow Runs ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflow_runs (
  id             TEXT    PRIMARY KEY,
  created_at     TEXT    NOT NULL,
  updated_at     TEXT    NOT NULL,
  job_id         TEXT    NOT NULL REFERENCES jobs(id),
  master_cv_id   TEXT    NOT NULL,
  status         TEXT    NOT NULL DEFAULT 'pending',
  current_step   TEXT,
  steps          TEXT    NOT NULL DEFAULT '{}',
  CHECK (status IN ('pending','running','completed','failed'))
);

CREATE INDEX IF NOT EXISTS idx_workflow_runs_job ON workflow_runs (job_id);

-- ─── Workflow Events ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflow_events (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  workflow_run_id  TEXT    NOT NULL,
  timestamp        TEXT    NOT NULL,
  level            TEXT    NOT NULL,
  step             TEXT,
  message          TEXT    NOT NULL,
  data             TEXT,
  CHECK (level IN ('info','warn','error'))
);

CREATE INDEX IF NOT EXISTS idx_events_run ON workflow_events (workflow_run_id);
