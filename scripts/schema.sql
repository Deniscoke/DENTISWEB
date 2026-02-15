-- Dental Admin MVP – schema pro Vercel Postgres (Neon)
-- Spusťte tento SQL v Neon SQL Editor nebo přes psql.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS appointments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  status        TEXT NOT NULL DEFAULT 'new'
                  CHECK (status IN ('new','confirmed','done','canceled')),
  patient_name  TEXT NOT NULL,
  phone         TEXT NOT NULL,
  email         TEXT,
  preferred_date TEXT,
  message       TEXT,
  note          TEXT,
  source        TEXT NOT NULL DEFAULT 'web'
);

-- Index for admin listing (newest first, filtered by status)
CREATE INDEX IF NOT EXISTS idx_appointments_status_created
  ON appointments (status, created_at DESC);
