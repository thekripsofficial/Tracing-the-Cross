-- Enable pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- ── Denomination taxonomy ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS denominations (
  id              SERIAL PRIMARY KEY,
  name            TEXT NOT NULL,
  short_name      TEXT,
  parent_id       INT REFERENCES denominations(id),
  tradition       TEXT,
  tradition_color TEXT,
  aliases         TEXT[] DEFAULT '{}',
  keywords        TEXT[] DEFAULT '{}',
  affiliations    TEXT[] DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── Confessional documents corpus ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS corpus_documents (
  id              SERIAL PRIMARY KEY,
  title           TEXT NOT NULL,
  short_title     TEXT,
  doc_type        TEXT CHECK (doc_type IN ('confession','catechism','creed','statement','article')),
  denomination_id INT REFERENCES denominations(id),
  year            INT,
  full_text       TEXT,
  source_url      TEXT,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corpus_chunks (
  id              SERIAL PRIMARY KEY,
  document_id     INT NOT NULL REFERENCES corpus_documents(id) ON DELETE CASCADE,
  chunk_index     INT NOT NULL,
  section_ref     TEXT,        -- "Chapter 3, Section 1"
  section_title   TEXT,        -- "Of God's Eternal Decree"
  text            TEXT NOT NULL,
  token_count     INT,
  embedding       vector(1536),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS corpus_chunks_embedding_idx
  ON corpus_chunks USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 50);

-- ── Denomination summary chunks ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS denomination_chunks (
  id              SERIAL PRIMARY KEY,
  denomination_id INT NOT NULL REFERENCES denominations(id) ON DELETE CASCADE,
  chunk_type      TEXT,   -- 'overview','history','polity','distinctives','schism'
  text            TEXT NOT NULL,
  embedding       vector(1536),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS denomination_chunks_embedding_idx
  ON denomination_chunks USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 10);
