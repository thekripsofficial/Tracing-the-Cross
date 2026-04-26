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
