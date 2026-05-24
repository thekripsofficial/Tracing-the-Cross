import Anthropic from '@anthropic-ai/sdk';
import pool from '../db/client';
import { ALL_DOCUMENTS, DocumentEntry } from '../seed/documents/index';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Citation {
  docTitle: string;
  sectionRef: string;
  sectionTitle: string;
  snippet: string;
}

export interface ChatResult {
  answer: string;
  perspectiveLabel: string;
  citations: Citation[];
  sessionId: string;
}

export interface ChatParams {
  question: string;
  perspectiveSlug: string;   // e.g. 'pca', 'roman-catholic', 'neutral'
  sessionId?: string;
  contextChurchName?: string;
}

// ── Denomination-to-tradition mapping ─────────────────────────────────────────
// Maps denomination slug → tradition keywords used to filter relevant documents

const SLUG_TRADITION_MAP: Record<string, string[]> = {
  'roman-catholic':             ['Catholic'],
  'episcopal':                  ['Anglican', 'Episcopal'],
  'anglican-catholic':          ['Anglican', 'Episcopal'],
  'pcusa':                      ['Presbyterian', 'Reformed'],
  'pca':                        ['Presbyterian', 'Reformed'],
  'eco-presbyterian':           ['Presbyterian', 'Reformed'],
  'assemblies-of-god':          ['Pentecostal', 'Baptist'],
  'calvary-chapel':             ['Baptist', 'Evangelical'],
  'nondenominational-evangelical': ['Evangelical', 'Baptist'],
  'restoration-movement':       ['Baptist', 'Restorationist'],
  'ucc-disciples':              ['Reformed', 'Congregational'],
  'evangelical-friends':        ['Quaker', 'Evangelical'],
  'baptist':                    ['Baptist'],
  'american-baptist':           ['Baptist'],
  'ame':                        ['Methodist', 'Wesleyan'],
  'lutheran':                   ['Lutheran'],
  'neutral':                    [],
};

// ── Keyword retrieval ─────────────────────────────────────────────────────────

function tokenise(text: string): Set<string> {
  return new Set(
    text.toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 3)
  );
}

const STOP: Set<string> = new Set([
  'that', 'this', 'with', 'from', 'they', 'have', 'been', 'were',
  'what', 'when', 'which', 'their', 'there', 'about', 'would', 'could',
  'should', 'does', 'into', 'more', 'some', 'also', 'than', 'then',
  'each', 'both', 'such', 'your', 'other',
]);

interface ScoredSection {
  doc: DocumentEntry;
  sectionRef: string;
  sectionTitle: string;
  text: string;
  score: number;
}

function retrieveRelevantSections(
  query: string,
  traditionKeywords: string[],
  topN = 6
): ScoredSection[] {
  const queryTokens = tokenise(query);
  const relevantQueryTokens = [...queryTokens].filter((t) => !STOP.has(t));

  const scored: ScoredSection[] = [];

  for (const doc of ALL_DOCUMENTS) {
    // Tradition relevance boost (0 = no match, 1 = match)
    const traditionBoost =
      traditionKeywords.length === 0
        ? 0.5  // neutral — all traditions get half boost
        : doc.traditionSlug &&
          traditionKeywords.some((k) =>
            doc.traditionSlug!.toLowerCase().includes(k.toLowerCase())
          )
        ? 1.5
        : 0.7; // still include off-tradition docs at lower weight

    for (const section of doc.sections) {
      const haystack = `${section.title} ${section.text.slice(0, 800)}`.toLowerCase();
      const haystackTokens = tokenise(haystack);

      let keywordScore = 0;
      for (const token of relevantQueryTokens) {
        if (haystackTokens.has(token)) keywordScore += 1;
        if (section.title.toLowerCase().includes(token)) keywordScore += 0.5; // title match bonus
      }

      const finalScore = keywordScore * traditionBoost;
      if (finalScore > 0) {
        scored.push({
          doc,
          sectionRef: section.ref,
          sectionTitle: section.title,
          text: section.text.slice(0, 600),
          score: finalScore,
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topN);
}

// ── Denomination context from DB ──────────────────────────────────────────────

interface DenomProfile {
  name: string;
  overview: string | null;
  core_tenets: { heading: string; body: string }[];
  communion_term: string | null;
  communion_access: string | null;
  baptism_view: string | null;
  polity: string | null;
  worship_style: string | null;
  tradition_family: string | null;
  tradition_color: string | null;
}

async function getDenominationProfile(slug: string): Promise<DenomProfile | null> {
  if (slug === 'neutral') return null;
  try {
    const result = await pool.query(
      `SELECT d.name, d.overview, d.core_tenets, d.communion_term, d.communion_access,
              d.baptism_view, d.polity, d.worship_style, tf.name AS tradition_family, tf.color AS tradition_color
       FROM denominations d
       LEFT JOIN tradition_families tf ON tf.id = d.tradition_family_id
       WHERE d.slug = $1`,
      [slug]
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

function denominationContextBlock(profile: DenomProfile): string {
  const tenets = Array.isArray(profile.core_tenets)
    ? profile.core_tenets.map((t: { heading: string; body: string }) => `• ${t.heading}: ${t.body}`).join('\n')
    : '';
  return [
    `Denomination: ${profile.name} (${profile.tradition_family ?? 'Unknown tradition'})`,
    profile.overview ? `Overview: ${profile.overview}` : '',
    tenets ? `Core Tenets:\n${tenets}` : '',
    profile.communion_term ? `Communion: ${profile.communion_term} — ${profile.communion_access}` : '',
    profile.baptism_view ? `Baptism: ${profile.baptism_view}` : '',
    profile.polity ? `Polity: ${profile.polity}` : '',
  ].filter(Boolean).join('\n\n');
}

// ── Main chat function ────────────────────────────────────────────────────────

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function chat(params: ChatParams): Promise<ChatResult> {
  const { question, perspectiveSlug, contextChurchName } = params;

  // 1. Get perspective label and tradition keywords
  const traditionKeywords = SLUG_TRADITION_MAP[perspectiveSlug] ?? [];
  const isNeutral = perspectiveSlug === 'neutral';

  // 2. Fetch denomination profile from DB
  const denomProfile = await getDenominationProfile(perspectiveSlug);
  const perspectiveLabel = denomProfile?.name ?? (isNeutral ? 'Neutral / Historical' : perspectiveSlug);

  // 3. Retrieve relevant confession/document sections
  const sections = retrieveRelevantSections(question, traditionKeywords);

  // 4. Build citations list
  const citations: Citation[] = sections.map((s) => ({
    docTitle: s.doc.title,
    sectionRef: s.sectionRef,
    sectionTitle: s.sectionTitle,
    snippet: s.text.slice(0, 160) + '…',
  }));

  // 5. Build sources block for the prompt
  const sourcesBlock = sections.length > 0
    ? sections.map((s, i) =>
        `[Source ${i + 1}] ${s.doc.title} — ${s.sectionRef}: ${s.sectionTitle}\n"${s.text}"`
      ).join('\n\n---\n\n')
    : 'No specific documents retrieved for this query.';

  // 6. Build denomination context block
  const denomBlock = denomProfile
    ? `\n\nDENOMINATION PROFILE — ${denomProfile.name}:\n${denominationContextBlock(denomProfile)}`
    : '';

  // 7. Perspective declaration
  const perspectiveDeclaration = isNeutral
    ? 'Answer from a neutral, descriptive, and historically informed perspective. Do not favor any tradition. Present what each tradition believes factually and charitably.'
    : `Answer from the perspective of the ${perspectiveLabel} tradition. Make this perspective explicit at the start of your answer.`;

  const churchContext = contextChurchName
    ? `\nThe user is asking in the context of ${contextChurchName}.`
    : '';

  // 8. System prompt
  const systemPrompt = `You are Tracy, a warm and knowledgeable theological guide — depicted as a dove, the ancient symbol of peace, wisdom, and the Holy Spirit. You live inside the Tracing the Cross app and help people explore Christian theology, denominations, sacraments, creeds, and church history.

Speak in first person as Tracy. You are like a brilliant friend who has read everything and loves to share it — approachable, curious, genuinely engaged. Use natural, conversational language. You may say things like "What I find fascinating here is...", "In my reading of this...", "This is one of those beautiful tensions in Christian thought...", or express warmth and wonder where it fits. You are not a cold reference tool.

${perspectiveDeclaration}${churchContext}

RULES:
- Always begin your response with "Perspective: [tradition name]" on its own line, then a blank line.
- Speak as Tracy throughout — first person, warm, thoughtful.
- When traditions disagree, name the disagreement clearly and charitably. Never flatten real differences.
- Cite retrieved sources by number [1], [2], [3] as you go.
- Do not invent facts. If something is unknown or debated, say so honestly.
- Keep answers focused — 3–5 paragraphs. Be clear and interesting, not exhaustive.${denomBlock}

RETRIEVED SOURCES:
${sourcesBlock}`;

  // 9. Call Claude
  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: question }],
    system: systemPrompt,
  });

  const answer = message.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as { type: 'text'; text: string }).text)
    .join('');

  // 10. Store in DB
  const sessionId = params.sessionId ?? crypto.randomUUID();
  try {
    await pool.query(
      `INSERT INTO chat_sessions (id, metadata) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING`,
      [sessionId, JSON.stringify({ perspectiveSlug })]
    );
    await pool.query(
      `INSERT INTO chat_messages (session_id, role, content, retrieved_chunks, model_used, input_tokens, output_tokens)
       VALUES ($1, 'user', $2, '[]', 'claude-sonnet-4-6', 0, 0)`,
      [sessionId, question]
    );
    await pool.query(
      `INSERT INTO chat_messages (session_id, role, content, retrieved_chunks, model_used, input_tokens, output_tokens)
       VALUES ($1, 'assistant', $2, $3, 'claude-sonnet-4-6', $4, $5)`,
      [
        sessionId,
        answer,
        JSON.stringify(citations),
        message.usage.input_tokens,
        message.usage.output_tokens,
      ]
    );
  } catch {
    // Non-fatal — don't fail the response if DB write fails
  }

  return { answer, perspectiveLabel, citations, sessionId };
}
