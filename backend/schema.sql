-- SniperThink Database Schema
-- PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(255)  NOT NULL UNIQUE,
  "createdAt" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ─── Files ────────────────────────────────────────────────────────────────────
CREATE TABLE files (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  original_name VARCHAR(255)  NOT NULL,
  file_path     TEXT          NOT NULL,
  file_type     VARCHAR(10)   NOT NULL CHECK (file_type IN ('pdf', 'txt')),
  file_size     INTEGER       NOT NULL CHECK (file_size > 0),
  uploaded_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_files_user_id ON files(user_id);

-- ─── Jobs ─────────────────────────────────────────────────────────────────────
CREATE TABLE jobs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_id       UUID          NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  status        VARCHAR(20)   NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','processing','completed','failed')),
  progress      SMALLINT      NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  attempts      SMALLINT      NOT NULL DEFAULT 0,
  error_message TEXT,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_jobs_file_id ON jobs(file_id);
CREATE INDEX idx_jobs_status  ON jobs(status);

-- ─── Results ──────────────────────────────────────────────────────────────────
CREATE TABLE results (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id           UUID    NOT NULL UNIQUE REFERENCES jobs(id) ON DELETE CASCADE,
  word_count       INTEGER NOT NULL DEFAULT 0,
  paragraph_count  INTEGER NOT NULL DEFAULT 0,
  keywords         JSONB   NOT NULL DEFAULT '[]',
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_results_job_id ON results(job_id);
