-- ── Chat sessions & messages ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS chat_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id       TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  last_active_at  TIMESTAMPTZ DEFAULT NOW(),
  entry_church_id TEXT,        -- church.id from the mobile app
  entry_denom_id  INT REFERENCES denominations(id),
  metadata        JSONB DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id               SERIAL PRIMARY KEY,
  session_id       UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role             TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content          TEXT NOT NULL,
  retrieved_chunks JSONB DEFAULT '[]',   -- [{chunk_id, doc_title, section_ref, score}]
  church_results   JSONB DEFAULT '[]',   -- church IDs surfaced
  model_used       TEXT,
  input_tokens     INT,
  output_tokens    INT,
  latency_ms       INT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS chat_messages_session_idx
  ON chat_messages (session_id, created_at);

-- ── Response cache for common questions ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS chat_cache (
  id              SERIAL PRIMARY KEY,
  cache_key       TEXT UNIQUE NOT NULL,  -- SHA-256(normalized_question + chunk_ids)
  response        TEXT NOT NULL,
  church_results  JSONB DEFAULT '[]',
  citations       JSONB DEFAULT '[]',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  expires_at      TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days',
  hit_count       INT DEFAULT 0
);
