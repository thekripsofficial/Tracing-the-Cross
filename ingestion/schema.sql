-- Church ingestion schema
-- Run this once against your database before running the ingestion script.
--
--   psql $DATABASE_URL -f schema.sql

CREATE TABLE IF NOT EXISTS churches (
  id               SERIAL PRIMARY KEY,
  name             TEXT        NOT NULL,
  address          TEXT,
  latitude         DOUBLE PRECISION,
  longitude        DOUBLE PRECISION,
  google_place_id  TEXT        NOT NULL UNIQUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Church profiles ───────────────────────────────────────────────────────────
-- One row per church. Populated by profileChurches.js after ingestion.
-- status values: 'profiled' | 'no_website' | 'scrape_failed' | 'extract_failed'

CREATE TABLE IF NOT EXISTS church_profiles (
  id               SERIAL PRIMARY KEY,
  church_id        INT         NOT NULL UNIQUE REFERENCES churches(id) ON DELETE CASCADE,
  website_url      TEXT,
  denomination     TEXT,
  service_times    JSONB       NOT NULL DEFAULT '[]',
  leadership       JSONB       NOT NULL DEFAULT '[]',
  status           TEXT        NOT NULL DEFAULT 'profiled',
  scraped_at       TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
