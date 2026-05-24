# Tracing the Cross Church Finder + Denomination Education App
## Claude Code Build Document

**Purpose:** Build a mobile-first church discovery and denomination education app with a map-centered layout inspired by Biter: places on a map, rich profile pages, saved/favorited locations, social/user preferences later, and an education layer powered by structured data plus a source-grounded RAG chatbot.

**Product identity:** Tracing the Cross helps users find churches near them, understand what each church believes and practices, and learn how denominations relate historically and theologically.

---

## 1. Biter-Inspired Architecture Pattern

### What Biter appears to do
Biter is a restaurant discovery app organized around maps, saved/ranked places, reviews, friends, and creator recommendations. Public information indicates that Biter uses:

- **Google Maps Platform / Places API** for geospatial search, restaurant place data, hours, address, location, and map behavior.
- **Google Cloud Run** for backend application code.
- **Google Cloud SQL for PostgreSQL** for APIs and database.
- **Google Cloud Storage** for uploaded/shared media.
- **reCAPTCHA** to reduce fraud in authentication flows.
- A data model that likely stores only the Biter-owned social layer while referencing Google’s restaurant data through stable place identifiers.

Sources:
- Google Maps Platform article on Biter: https://mapsplatform.google.com/resources/blog/finding-a-great-restaurant-has-never-been-easier-with-biter-app-and-google-maps-platform/
- App Store listing: https://apps.apple.com/us/app/the-biter-app/id6738871514
- Google Play listing: https://play.google.com/store/apps/details?id=com.biter.biter

### How to adapt the Biter pattern to Tracing the Cross
Do not try to build a global church location database completely from scratch on day one. Use a hybrid model:

1. **External place provider for baseline church locations**
   - Use Google Places API, Places Nearby Search, Text Search, Place Details, and Geocoding.
   - Store Google Place IDs as external IDs.
   - Pull basic location data: name, address, lat/lng, phone, website, hours, photos, plus Google business metadata where available.

2. **Internal database for Tracing-the-Cross-specific church data**
   - Store denominational affiliation.
   - Store worship style.
   - Store communion practice.
   - Store confession/creed relationships.
   - Store denomination history.
   - Store church-level history.
   - Store verified/AI-extracted claims and their source citations.
   - Store user home church, favorites, saved churches, notes, and preferences.

3. **RAG/chatbot layer for education and Q&A**
   - Use source-grounded retrieval from curated theological documents, confessions, denominational pages, church websites, and app-generated knowledge records.
   - The chatbot must always state the perspective it is answering from.
   - The default perspective should be based on the user’s selected home church/denomination, while still allowing the user to request other perspectives.

---

## 2. Recommended Tech Stack

### Mobile/frontend
Use one of these approaches:

**Recommended MVP:** React Native with Expo
- Fast iteration.
- Map support through `react-native-maps`.
- Works with iOS and Android.
- Good integration with Supabase/Firebase/custom APIs.
- Easier for Claude Code to scaffold and modify.

Alternative:
- Flutter if you prefer Dart and highly polished native UI.
- Native Swift/Kotlin only if you have strong platform-specific needs.

### Backend
Recommended:
- **TypeScript + Node.js**
- **NestJS or Express/Fastify**
- **PostgreSQL**
- **Prisma ORM**
- **pgvector** for embeddings
- **Redis** for caching, queues, and rate limiting
- **Cloud Run** or **Railway/Fly.io/Render** for deployment
- **Cloud Storage / S3-compatible storage** for images and files

Biter-like Google Cloud setup:
- Cloud Run: backend API services
- Cloud SQL for PostgreSQL: relational database
- Cloud Storage: uploaded images, document PDFs, source files
- Secret Manager: API keys and credentials
- Cloud Tasks or Pub/Sub: async enrichment jobs
- Cloud Scheduler: recurring data refreshes

Simple startup alternative:
- Supabase Postgres with pgvector
- Supabase Auth
- Supabase Storage
- Edge Functions or Vercel/Railway backend

### Map provider
Recommended:
- **Google Maps Platform** for MVP because church data is likely strongest through Google Business Profiles.
- Use:
  - Maps SDK
  - Places API
  - Place Details
  - Nearby Search
  - Text Search
  - Geocoding API
  - Autocomplete API

Alternative:
- Mapbox for map rendering + Google Places for place search.
- OpenStreetMap/Overpass for lower-cost location data, but church metadata quality may be weaker.

### AI/RAG
Recommended:
- LLM provider: OpenAI, Anthropic, or both behind an adapter.
- Embeddings: OpenAI text-embedding model or equivalent.
- Vector store: pgvector in PostgreSQL.
- Use structured retrieval first, vector retrieval second.
- Use citations/sources in every theological answer.

---

## 3. Core App Navigation

The app should feel like Biter but for churches and Christian traditions.

### Primary navigation tabs
Use bottom tab navigation:

1. **Map**
2. **Discover**
3. **Read**
4. **Ask**
5. **Profile**

### 3.1 Map tab
Main screen:
- Full-screen map.
- Church pins.
- Search bar at top: “Search churches, denominations, worship styles…”
- Filter chips:
  - Denomination
  - Tradition family
  - Communion practice
  - Worship style
  - Confessional status
  - Service time
  - Size
  - Distance
  - Language
  - Childcare
  - Accessibility
  - “Similar to my home church”
- Floating button: “Near me”
- Optional toggle: Map/List.

Pin behavior:
- Tapping a pin opens a compact church preview card.
- Preview card shows:
  - Church name
  - Denomination/tradition
  - Distance
  - Worship style
  - Communion practice
  - Service time
  - Trust/verification badge
  - Buttons: Save, Directions, See More.

Clicking “See More” opens the church detail page.

### 3.2 Church detail page
This is equivalent to a Biter restaurant page, but much richer.

Header:
- Church name
- Address
- Map thumbnail
- Denomination
- Website
- Phone
- Service times
- Save button
- Set as Home Church button
- Claim/correction button

Summary cards:
- Denomination / tradition family
- Worship style
- Communion practice
- Confessions/creeds
- Church size
- Leadership structure
- Baptism view
- Polity/governance
- Women in ministry position, if publicly stated
- Charismatic/continuationist/cessationist orientation, if publicly stated
- Liturgy level
- Source confidence score

Sections:
1. **Overview**
   - 3–5 sentence summary.
   - “See more” expands full generated profile.

2. **What this church believes**
   - Brief statement.
   - Denominational affiliation.
   - Confessions/creeds linked.
   - Source citations.

3. **Worship style**
   - Examples:
     - Contemporary evangelical
     - Liturgical Protestant
     - High church Anglican
     - Traditional hymnody
     - Charismatic/Pentecostal
     - Seeker-sensitive
     - Reformed regulative-style worship
   - Include source and confidence.

4. **Communion**
   - Frequency:
     - Weekly
     - Monthly
     - Quarterly
     - Occasionally
     - Unknown
   - Access:
     - Open communion
     - Close communion
     - Closed communion
     - Fenced table
     - Pastorally fenced
     - Members only
     - Baptized believers only
     - Unknown
   - Explain what the term means.
   - Include citations from church/denomination sources where possible.

5. **Denomination**
   - Short denomination summary.
   - Tradition family.
   - Brief history.
   - Distinctives.
   - Common confessions.
   - “See full denomination profile.”

6. **Local church history**
   - Founding date.
   - Previous names/mergers.
   - Historical tradition.
   - Pastoral lineage where appropriate.
   - Use public sources only.

7. **Confessions and documents**
   - Link to full text in Reading section.
   - Show relevant excerpts, never make the app rely only on generated summary.

8. **Ask about this church**
   - Opens chatbot with context preloaded:
     - selected church
     - denomination
     - source documents
     - user’s home-church perspective

### 3.3 Discover tab
Purpose: browse churches and denominations without starting from map.

Sections:
- Churches near you
- Similar to your home church
- Liturgical churches nearby
- Reformed churches nearby
- Pentecostal/charismatic churches nearby
- Churches with weekly communion
- Churches with evening services
- Churches with historic confessions
- Recently added / recently verified
- Denominations explained

### 3.4 Read tab
This is the education/document library.

Top-level categories:
- Confessions
- Creeds
- Catechisms
- Denomination histories
- Schism histories
- Church polity
- Sacraments
- Worship/liturgy
- Theological comparison guides

Document pages:
- Full text where public domain or properly licensed.
- Summary.
- Historical context.
- Tradition/denomination tags.
- Related churches.
- Related chatbot questions.
- Search within document.
- “Ask about this document.”

Example documents:
- Apostles’ Creed
- Nicene Creed
- Athanasian Creed
- Augsburg Confession
- Book of Concord
- Westminster Confession
- Heidelberg Catechism
- Belgic Confession
- Canons of Dort
- Thirty-Nine Articles
- 1689 London Baptist Confession
- Baptist Faith and Message
- Catechism of the Catholic Church metadata/links if full licensing is restricted
- Orthodox conciliar and catechetical resources where licensing allows
- Methodist Articles of Religion
- Pentecostal statements of faith

### 3.5 Ask tab
Chatbot interface.

Modes:
- Ask from my home church perspective
- Ask from a specific tradition
- Compare perspectives
- Ask from neutral historical perspective
- Ask about a specific church
- Ask about a specific confession/document

The chatbot must always declare:
- “Answering from a Lutheran perspective…”
- “Comparing Lutheran, Reformed, Catholic, and Orthodox perspectives…”
- “Speaking descriptively rather than devotionally…”

### 3.6 Profile tab
User settings:
- Home church
- Saved churches
- Saved documents
- Preferred theological perspective
- Default map radius
- Correction submissions
- Reading history
- Chat history
- Privacy controls

---

## 4. Data Storage Model

Use PostgreSQL as the source of truth.

### 4.1 External place data
Store external place data separately from enriched internal data.

```sql
CREATE TABLE external_places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL, -- 'google'
  provider_place_id TEXT NOT NULL,
  name TEXT NOT NULL,
  formatted_address TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  phone TEXT,
  website TEXT,
  google_maps_url TEXT,
  opening_hours JSONB,
  raw_provider_payload JSONB,
  last_fetched_at TIMESTAMPTZ,
  UNIQUE(provider, provider_place_id)
);
```

### 4.2 Church profile
```sql
CREATE TABLE churches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_place_id UUID REFERENCES external_places(id),
  canonical_name TEXT NOT NULL,
  slug TEXT UNIQUE,
  website_url TEXT,
  denomination_id UUID REFERENCES denominations(id),
  tradition_family_id UUID REFERENCES tradition_families(id),
  description_short TEXT,
  description_long TEXT,
  worship_style_id UUID REFERENCES worship_styles(id),
  communion_practice_id UUID REFERENCES communion_practices(id),
  communion_frequency TEXT,
  estimated_size_range TEXT,
  polity TEXT,
  baptism_view TEXT,
  liturgy_level TEXT,
  confidence_score NUMERIC(4,3),
  verification_status TEXT DEFAULT 'unverified',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### 4.3 Denominations
```sql
CREATE TABLE tradition_families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- Catholic, Orthodox, Lutheran, Reformed, Baptist, Anglican, Methodist, Pentecostal, etc.
  description_short TEXT,
  description_long TEXT
);

CREATE TABLE denominations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tradition_family_id UUID REFERENCES tradition_families(id),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  description_short TEXT,
  description_long TEXT,
  founding_year INT,
  origin_location TEXT,
  polity TEXT,
  sacramental_view TEXT,
  communion_access_default TEXT,
  communion_frequency_default TEXT,
  baptism_view TEXT,
  worship_style_default TEXT,
  theological_distinctives JSONB,
  history_summary TEXT,
  schism_history_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### 4.4 Confessions/documents
```sql
CREATE TABLE source_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  document_type TEXT, -- creed, confession, catechism, history, statement_of_faith, church_webpage
  tradition_family_id UUID REFERENCES tradition_families(id),
  denomination_id UUID REFERENCES denominations(id),
  author TEXT,
  publication_year INT,
  source_url TEXT,
  license_status TEXT, -- public_domain, licensed, link_only, permission_needed
  full_text TEXT,
  summary TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### 4.5 Document chunks for RAG
```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_document_id UUID REFERENCES source_documents(id) ON DELETE CASCADE,
  chunk_index INT NOT NULL,
  heading TEXT,
  content TEXT NOT NULL,
  token_count INT,
  embedding vector(1536),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 4.6 Claims and citations
Use a claims table so church/denomination fields are traceable.

```sql
CREATE TABLE claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_type TEXT NOT NULL, -- church, denomination, document
  subject_id UUID NOT NULL,
  claim_type TEXT NOT NULL, -- communion_frequency, worship_style, denomination_affiliation, etc.
  claim_value TEXT NOT NULL,
  confidence NUMERIC(4,3),
  source_document_id UUID REFERENCES source_documents(id),
  source_url TEXT,
  quote TEXT,
  extracted_by TEXT, -- human, ai, importer
  reviewed_by_human BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 4.7 Users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  display_name TEXT,
  home_church_id UUID REFERENCES churches(id),
  default_perspective_denomination_id UUID REFERENCES denominations(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE saved_churches (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  list_name TEXT DEFAULT 'Saved',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY(user_id, church_id)
);

CREATE TABLE saved_documents (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  source_document_id UUID REFERENCES source_documents(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY(user_id, source_document_id)
);
```

### 4.8 Chat
```sql
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  perspective_denomination_id UUID REFERENCES denominations(id),
  context_church_id UUID REFERENCES churches(id),
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- user, assistant, system, tool
  content TEXT NOT NULL,
  citations JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 5. Data Retrieval Pattern

### 5.1 Map retrieval
Endpoint:
`GET /api/churches/nearby?lat=...&lng=...&radius=...&filters=...`

Process:
1. Query local `churches` table by geospatial distance.
2. If local data is sparse, call Google Places Nearby Search for churches.
3. Upsert results into `external_places`.
4. Create placeholder `churches` records where useful.
5. Return pins with minimum data:
   - id
   - name
   - lat/lng
   - denomination if known
   - worship style if known
   - verification status
   - compact summary fields.

Use PostGIS if possible:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Alternative: store lat/lng and use Haversine calculations for MVP.

### 5.2 Church detail retrieval
Endpoint:
`GET /api/churches/:id`

Process:
1. Load `churches`.
2. Join denomination, tradition, worship style, communion practice.
3. Load external Google place details if stale.
4. Load claims/citations.
5. Load related source documents.
6. Load AI-generated summaries only if they are backed by claims and source docs.
7. Return structured JSON with citation metadata.

### 5.3 Denomination retrieval
Endpoint:
`GET /api/denominations/:slug`

Return:
- Overview
- History
- Distinctives
- Communion practice
- Worship tendencies
- Confessions
- Related churches near user
- Schism tree nodes
- Sources

### 5.4 Reading retrieval
Endpoints:
- `GET /api/documents`
- `GET /api/documents/:slug`
- `GET /api/documents/:id/chunks`
- `GET /api/search/documents?q=...`

Use full-text search plus vector search:
- PostgreSQL `tsvector` for keyword search.
- pgvector for semantic search.

---

## 6. Data Ingestion and Enrichment

### 6.1 Location ingestion
Start with user location:
1. User opens app.
2. App requests location permission.
3. Frontend calls `/api/churches/nearby`.
4. Backend queries internal DB first.
5. Backend optionally queries Google Places:
   - `type=church`
   - keyword searches like “Lutheran church”, “Reformed church”, “Catholic church”, etc.
6. Upsert baseline church location records.

### 6.2 Church website ingestion
For each church with a website:
1. Crawl selected pages only:
   - About
   - Beliefs
   - What We Believe
   - Services
   - Worship
   - Communion
   - Sacraments
   - Leadership
   - History
   - Denomination
2. Store raw pages as `source_documents` with `document_type='church_webpage'`.
3. Chunk and embed pages.
4. Use AI extraction to populate claims:
   - denomination affiliation
   - communion access
   - communion frequency
   - worship style
   - confession
   - polity
   - baptism view
   - service times
   - size clues
5. Never treat AI extraction as final truth. Mark unreviewed claims as `reviewed_by_human=false`.

### 6.3 Denomination data ingestion
Use curated seed data first.

Create hand-reviewed denomination profiles for:
- Roman Catholic
- Eastern Orthodox
- Oriental Orthodox
- Anglican / Episcopal
- Lutheran
- Presbyterian / Reformed
- Baptist
- Methodist / Wesleyan
- Pentecostal
- Restorationist / Churches of Christ
- Non-denominational evangelical
- Anabaptist / Mennonite
- Adventist
- Holiness
- Charismatic

For each:
- Tradition family
- History
- Major schisms
- Worship style range
- Communion theology
- Communion frequency
- Communion access
- Baptism view
- Polity
- Confessions/documents
- Common keywords to detect affiliation

### 6.4 Document ingestion
Pipeline:
1. Add document metadata.
2. Store full text if public domain/licensed.
3. If not licensed, store metadata and source link only.
4. Split into chunks.
5. Generate embeddings.
6. Store chunks in `document_chunks`.
7. Generate document summary and teaching guide.
8. Create denomination/document relationships.

---

## 7. RAG Chatbot Design

### 7.1 Is this RAG?
Yes, the theological chatbot should be a RAG system, but not only RAG.

Use a hybrid architecture:
1. **Structured retrieval**
   - home church
   - denomination
   - selected perspective
   - church profile
   - confessions linked to denomination
   - claims table
2. **Vector retrieval**
   - confession chunks
   - catechism chunks
   - denomination histories
   - church website chunks
   - app-written educational articles
3. **Tool calling**
   - search churches
   - compare denominations
   - retrieve full document
   - retrieve citations
   - get user profile/home church
4. **LLM response generation**
   - produce answer
   - state perspective
   - cite sources
   - separate descriptive claims from theological argument

### 7.2 Default perspective logic
When user asks a question:
1. If the user explicitly requests a perspective, use that.
   - “Answer as a Reformed Baptist”
   - “Compare Catholic and Orthodox”
   - “What would Lutherans say?”
2. Else if the chat was opened from a church page, use that church’s denomination.
3. Else if the user has a home church, use that denomination.
4. Else use “neutral descriptive / comparative” mode.

### 7.3 Mandatory chatbot behavior
The assistant must:
- Always state perspective.
- Avoid pretending all Christians agree.
- Distinguish historical description from theological evaluation.
- Cite sources.
- Offer comparison when relevant.
- Avoid straw-manning traditions.
- Mention uncertainty when sources disagree.
- Prefer primary sources/confessions over random blog summaries.
- Respect that some churches differ from their denomination’s official position.

Example response header:
> Perspective: Lutheran, based on your selected home church.  
> Sources used: Augsburg Confession Article X, Small Catechism, church profile data.

### 7.4 RAG prompt skeleton
System prompt for chatbot:

```text
You are the Tracing the Cross theological guide. You answer questions about churches, denominations, confessions, worship, sacraments, history, and Christian theology.

You must always identify the perspective you are speaking from. If the user has a selected home church or selected default denomination, answer from that perspective unless the user asks for another perspective.

Do not collapse all traditions into one generic answer. When traditions disagree, name the disagreement clearly and charitably.

Use retrieved sources. Prioritize primary sources: creeds, confessions, catechisms, denominational statements, official church websites, and reputable historical sources.

Every substantive theological or historical answer should include citations to the retrieved sources. If the sources are insufficient, say so.

When answering from a tradition, use language like:
"From a Lutheran perspective..."
"From a Reformed perspective..."
"From a Catholic perspective..."
"From a neutral historical perspective..."

When comparing traditions, organize the answer by tradition.

Do not invent facts about a local church. If a church-level claim is not supported by sources, say that it is unknown.
```

### 7.5 RAG retrieval algorithm
For each user query:
1. Build context object:
   - user_id
   - home_church_id
   - default_perspective_denomination_id
   - selected church/document if any
   - current location if map-related
2. Classify query:
   - church search
   - church profile question
   - denomination explanation
   - document/confession question
   - theological comparison
   - history/schism question
3. Determine perspective.
4. Retrieve structured records.
5. Retrieve document chunks by:
   - denomination
   - tradition family
   - document type
   - semantic similarity
   - keyword match
6. Rerank results.
7. Generate answer with citations.
8. Store chat message and citation metadata.

### 7.6 Example tools for the chatbot
The LLM should not directly query the database. Create backend tools:

```ts
getUserProfile(userId)
getChurchProfile(churchId)
searchChurches({ lat, lng, radius, filters })
getDenominationProfile(denominationId)
searchDocuments({ query, filters })
getDocumentChunks({ documentId, query })
compareDenominations({ denominationIds, topic })
getClaimsForSubject({ subjectType, subjectId, claimTypes })
```

---

## 8. Frontend Screen Structure

Use React Native / Expo.

Suggested routes:

```text
/app
  /(tabs)
    map.tsx
    discover.tsx
    read.tsx
    ask.tsx
    profile.tsx
  /church/[id].tsx
  /denomination/[slug].tsx
  /document/[slug].tsx
  /chat/[sessionId].tsx
  /filters.tsx
  /onboarding.tsx
```

### Components
```text
/components
  MapViewWithChurchPins.tsx
  ChurchPreviewCard.tsx
  ChurchDetailHeader.tsx
  InfoPill.tsx
  ExpandableSection.tsx
  SourceCitation.tsx
  DenominationCard.tsx
  DocumentReader.tsx
  PerspectiveSelector.tsx
  ChatMessage.tsx
  FilterSheet.tsx
```

### State
Use:
- React Query/TanStack Query for API data.
- Zustand for local UI state.
- SecureStore for tokens.
- Expo Location for location permission.

---

## 9. API Structure

```text
/api/auth
/api/users/me
/api/users/me/home-church

/api/churches/nearby
/api/churches/search
/api/churches/:id
/api/churches/:id/claims
/api/churches/:id/sources
/api/churches/:id/set-home
/api/churches/:id/save
/api/churches/:id/report-correction

/api/denominations
/api/denominations/:slug
/api/denominations/:slug/churches
/api/denominations/:slug/documents

/api/documents
/api/documents/search
/api/documents/:slug
/api/documents/:slug/chunks

/api/chat/sessions
/api/chat/sessions/:id
/api/chat/message

/api/admin/import/google-places
/api/admin/import/church-website
/api/admin/review-claims
```

---

## 10. Important UX Details

### Confidence and verification
Because church data can be wrong, show confidence levels:
- Verified by church
- Verified by Tracing the Cross
- AI extracted from source
- Community submitted
- Unknown

Do not display uncertain claims as if they are definitive.

### “See more” pattern
For every section:
- Show 2–4 sentence summary.
- Include “See more.”
- Expanded view shows:
  - deeper explanation
  - source quotes
  - related documents
  - related chatbot action

### Church page “Ask” entry points
Examples:
- “Ask why this church practices closed communion”
- “Ask how Lutherans understand communion”
- “Compare this church with a Presbyterian church”
- “Explain this denomination to a Baptist”

### Reading section
The reading section should not feel like a PDF archive. It should feel like an educational knowledge base:
- clean typography
- highlighted terms
- glossary links
- related denominations
- ask button
- compare button

---

## 11. MVP Build Order

### Phase 1: Core map + church profiles
1. Expo app with bottom tabs.
2. Map page with Google Maps.
3. Nearby church search using Google Places.
4. Store Google Place IDs in PostgreSQL.
5. Church detail pages.
6. Basic saved churches.
7. Home church selection.

### Phase 2: Denomination education
1. Seed denomination tables.
2. Add denomination detail pages.
3. Add confessions/document library.
4. Add document reader.
5. Link churches to denominations manually/admin-first.

### Phase 3: AI enrichment
1. Website crawler for church websites.
2. AI extraction into claims table.
3. Human review dashboard.
4. Source citations on church pages.
5. Confidence badges.

### Phase 4: RAG chatbot
1. Add document chunks + embeddings.
2. Build chat sessions.
3. Retrieve user home church/perspective.
4. Retrieve denomination + document context.
5. Generate cited answers.
6. Add perspective switcher.

### Phase 5: Community and trust
1. User-submitted corrections.
2. Claim review workflow.
3. Church claiming/verification.
4. User lists.
5. Share church/document/chat answer.

---

## 12. Initial Seed Data Strategy

Do not rely on AI to create the entire theology database from scratch.

Start with:
- A curated list of tradition families.
- A curated list of denominations.
- A curated list of public-domain confessions.
- A curated explanation of communion categories.
- A curated explanation of worship-style categories.
- A curated schism/history tree.

Then use AI to:
- summarize
- classify
- extract claims
- compare
- generate user-facing explanations

But always ground those outputs in stored documents and citations.

---

## 13. Admin Dashboard Requirements

Build an admin dashboard early.

Admin features:
- View churches imported from Google Places.
- Merge duplicate church records.
- Assign denomination.
- Review AI-extracted claims.
- Approve/reject claims.
- Add source documents.
- Re-run embeddings.
- Edit denomination profiles.
- Review user corrections.
- Mark church as verified.

This app will become unreliable quickly without a review layer.

---

## 14. Data Quality Rules

1. Never infer denomination only from name if ambiguous.
   - “Grace Church” could be anything.
2. Prefer official church website over third-party directories.
3. Prefer denomination websites over Wikipedia for official positions.
4. Prefer confessions/catechisms over blog summaries.
5. Store uncertainty.
6. Allow local church exceptions.
7. Keep official denominational teaching separate from local practice.
8. Every generated claim should have a source or be marked unknown.
9. Do not use copyrighted full texts unless licensed or public domain.
10. Make it easy for churches/users to submit corrections.

---

## 15. Claude Code Implementation Prompt

Copy and paste this prompt into Claude Code after attaching or referencing this document:

```text
You are building the Tracing the Cross Church Finder + Denomination Education App.

Read the attached build document completely before writing code. Treat it as the product and architecture source of truth.

The app should be built similar to Biter’s map-first discovery pattern, but for churches instead of restaurants. The user should be able to open a map, see nearby churches, tap a church pin, view a compact preview, and open a detailed church page with denomination, worship style, communion practice, confessions, church history, denomination history, source citations, and expandable “see more” sections.

Use this preferred MVP stack unless the existing repo already uses something else:
- Expo React Native frontend
- TypeScript
- Node/Express or Fastify backend
- PostgreSQL with Prisma
- pgvector for embeddings
- Google Maps/Places API for baseline church location data
- Object storage for documents/media

Your first task is to scaffold the project in a clean, production-oriented way:
1. Inspect the existing repository.
2. Identify the current framework, package manager, folder structure, and environment setup.
3. Do not overwrite existing user work.
4. Create or update a clear architecture matching the document.
5. Implement the MVP skeleton:
   - bottom-tab navigation: Map, Discover, Read, Ask, Profile
   - map screen with church pins
   - church preview card
   - church detail screen
   - denomination detail screen
   - document reader screen
   - chat screen with perspective selector
   - backend API route stubs
   - Prisma schema for core tables
   - seed data for tradition families, denominations, communion practices, and worship styles

For now, mock external Google Places and AI responses if credentials are missing. Design the interfaces so real Google Places and RAG services can be added later without rewriting the frontend.

Pay special attention to:
- source-grounded claims
- confidence/verification states
- separating church-level practice from denominational default teaching
- storing Google Place IDs separately from internal church records
- making the chatbot perspective-aware
- making every theological answer declare its perspective

After scaffolding, provide:
1. A concise summary of what you changed.
2. Any commands needed to run the app.
3. Any missing environment variables.
4. The next recommended implementation step.
```

---

## 16. Environment Variables

Expected environment variables:

```bash
DATABASE_URL=
GOOGLE_MAPS_API_KEY=
GOOGLE_PLACES_API_KEY=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
JWT_SECRET=
STORAGE_BUCKET=
STORAGE_REGION=
STORAGE_ACCESS_KEY_ID=
STORAGE_SECRET_ACCESS_KEY=
```

For Expo:
```bash
EXPO_PUBLIC_API_BASE_URL=
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=
```

---

## 17. Final Architecture Summary

The app should work like this:

1. **Map opens**
   - User sees churches near them.
   - Google Places provides raw location data.
   - PostgreSQL stores enriched church records.

2. **User taps church**
   - App shows a preview card.
   - Full profile loads from internal DB.
   - External place details refresh if stale.

3. **Church page explains the church**
   - Local church data.
   - Denomination data.
   - Communion practice.
   - Worship style.
   - Confessions.
   - Citations and confidence.

4. **Reading section stores theological source material**
   - Confessions.
   - Creeds.
   - Catechisms.
   - Denomination histories.
   - Schism histories.

5. **Chatbot answers with perspective**
   - Default perspective comes from home church.
   - User can override perspective.
   - RAG retrieves relevant documents and structured records.
   - Answer includes citations and names the perspective.

The core philosophy is: **Google Places for church locations, PostgreSQL for app-owned church/denomination knowledge, source documents for theological authority, pgvector/RAG for question answering, and a human-review layer for trust.**
