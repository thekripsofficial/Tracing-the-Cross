-- ── Tradition families ───────────────────────────────────────────────────────
-- Top-level theological family groupings (Catholic, Reformed, Baptist, etc.)

CREATE TABLE IF NOT EXISTS tradition_families (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,  -- 'Reformed', 'Baptist', 'Lutheran', etc.
  color       TEXT,                   -- hex brand color for UI
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Extend denominations with rich profile fields ─────────────────────────────

ALTER TABLE denominations
  ADD COLUMN IF NOT EXISTS slug               TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS tradition_family_id INT REFERENCES tradition_families(id),
  ADD COLUMN IF NOT EXISTS founded            TEXT,
  ADD COLUMN IF NOT EXISTS founders           TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS membership         TEXT,
  ADD COLUMN IF NOT EXISTS overview           TEXT,
  ADD COLUMN IF NOT EXISTS schism_from        TEXT,
  ADD COLUMN IF NOT EXISTS schism_year        TEXT,
  ADD COLUMN IF NOT EXISTS schism_reason      TEXT,
  ADD COLUMN IF NOT EXISTS notable_schisms    TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS core_tenets        JSONB  DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS communion_access   TEXT,
  ADD COLUMN IF NOT EXISTS communion_term     TEXT,
  ADD COLUMN IF NOT EXISTS baptism_view       TEXT,
  ADD COLUMN IF NOT EXISTS polity             TEXT,
  ADD COLUMN IF NOT EXISTS worship_style      TEXT,
  ADD COLUMN IF NOT EXISTS updated_at         TIMESTAMPTZ DEFAULT NOW();

-- ── Link corpus documents to denominations ────────────────────────────────────

ALTER TABLE corpus_documents
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS tradition TEXT;

-- Index for fast slug lookups
CREATE INDEX IF NOT EXISTS denominations_slug_idx ON denominations (slug);
CREATE INDEX IF NOT EXISTS tradition_families_name_idx ON tradition_families (name);
