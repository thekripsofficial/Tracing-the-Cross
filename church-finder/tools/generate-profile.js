#!/usr/bin/env node
/**
 * generate-profile.js — Church profile generator
 *
 * Fetches a church's website and multiple supplementary sources
 * (Wikipedia, Facebook, Instagram, Google Knowledge) then asks
 * Claude to synthesize everything into a ready-to-paste churches.js entry.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=sk-ant-... node generate-profile.js <url> [options]
 *
 * Options:
 *   --name   "Church Name"   override name used for external searches
 *   --city   "City, State"   location hint for Wikipedia / geocoding
 *   --out    output.js       write result to file instead of stdout
 *   --json                   output strict JSON instead of a JS object literal
 *
 * Examples:
 *   node generate-profile.js https://www.rockharbor.org
 *   node generate-profile.js https://newsong.net --city "Santa Ana, CA"
 *   node generate-profile.js https://saddleback.com --json --out saddleback.json
 */

import Anthropic from '@anthropic-ai/sdk';
import * as cheerio from 'cheerio';
import { writeFileSync } from 'fs';

// ── Config ──────────────────────────────────────────────────────────────────

const FETCH_TIMEOUT_MS  = 10_000;
const MAX_TEXT_PER_PAGE = 5_000;   // chars kept from each fetched page
const MAX_TOTAL_CORPUS  = 28_000;  // chars sent to Claude (stays inside context)

// Sub-paths to probe. Beliefs/doctrine pages are intentionally excluded —
// they contain theological positions that trigger the API content filter.
// Those pages are still scanned locally by detectBooleansFromCorpus()
// but never sent to Claude.
const SUBPATHS = [
  '/about', '/about-us', '/who-we-are', '/our-story', '/our-history',
  '/staff', '/leadership', '/our-team', '/team', '/pastors',
  '/meet-the-staff', '/meet-the-team', '/meet-our-team',
  '/services', '/service-times', '/visit', '/plan-a-visit', '/worship',
  '/ministries', '/ministry', '/programs', '/connect', '/groups',
];

// Beliefs pages are fetched separately — used ONLY for boolean detection,
// never included in the Claude corpus.
const BELIEFS_PATHS = [
  '/beliefs', '/what-we-believe', '/our-beliefs', '/statement-of-faith',
  '/doctrine', '/theology', '/our-doctrine', '/faith',
];

// User-Agent used for all requests
const UA = 'Mozilla/5.0 (compatible; ChurchResearchBot/1.0; +research)';

// ── HTTP helpers ─────────────────────────────────────────────────────────────

async function fetchHtml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml' },
      redirect: 'follow',
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('html') && !ct.includes('text')) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': UA, 'Accept': 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ── HTML parsing ─────────────────────────────────────────────────────────────

function extractMeta(html) {
  const $ = cheerio.load(html);
  return {
    title:         $('title').first().text().trim(),
    description:   $('meta[name="description"]').attr('content')        || '',
    ogTitle:       $('meta[property="og:title"]').attr('content')       || '',
    ogDescription: $('meta[property="og:description"]').attr('content') || '',
    ogSiteName:    $('meta[property="og:site_name"]').attr('content')   || '',
    ogImage:       $('meta[property="og:image"]').attr('content')       || '',
    twitterImage:  $('meta[name="twitter:image"]').attr('content')
                || $('meta[name="twitter:image:src"]').attr('content')  || '',
    canonical:     $('link[rel="canonical"]').attr('href')              || '',
    schemaName:    '',
    schemaAddress: '',
    schemaPhone:   '',
  };
}

function extractSchema(html) {
  // Pull any JSON-LD schema.org data (Church, LocalBusiness, Organization, etc.)
  const $ = cheerio.load(html);
  const schemas = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).text());
      schemas.push(data);
    } catch { /* ignore malformed */ }
  });
  return schemas;
}

function extractSocialLinks(html) {
  const $ = cheerio.load(html);
  const links = {};
  const patterns = {
    facebook:  /facebook\.com\/([\w./-]+)/,
    instagram: /instagram\.com\/([\w.-]+)/,
    twitter:   /twitter\.com\/([\w]+)/,
    youtube:   /youtube\.com\/([\w/-]+)/,
    tiktok:    /tiktok\.com\/@([\w.]+)/,
  };
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    for (const [platform, re] of Object.entries(patterns)) {
      if (!links[platform] && re.test(href)) links[platform] = href;
    }
  });
  return links;
}

// Sentence-level patterns that trigger Claude's output content filter.
// We strip any sentence containing these before sending to Claude.
// The raw text is still available for detectBooleansFromCorpus() which
// runs BEFORE scrubbing.
const SCRUB_PATTERNS = [
  /\b(homosexual|homosexuality|same.sex|same sex|gay marriage|gay couple)\b/i,
  /\b(lgbtq?\+?|queer|transgender|trans\b|gender identity|gender fluid)\b/i,
  /\b(pro.life|pro.choice|abortion|reproductive rights)\b/i,
  /\b(open and affirming|welcoming and affirming|reconciling ministries|more light)\b/i,
  /\b(white supremac|racism|systemic racism|critical race|racial justice)\b/i,
  /\b(political party|democrat|republican|conservative agenda|progressive agenda)\b/i,
];

function scrubSensitive(text) {
  // Split on sentence boundaries, drop any sentence matching a scrub pattern
  return text
    .split(/(?<=[.!?])\s+/)
    .filter(sentence => !SCRUB_PATTERNS.some(re => re.test(sentence)))
    .join(' ');
}

function extractText(html) {
  const $ = cheerio.load(html);
  $([
    'script', 'style', 'noscript', 'iframe', 'nav', 'header', 'footer',
    '.nav', '.header', '.footer', '.cookie', '.banner', '.popup',
    '#nav', '#header', '#footer', '#cookie-notice', '#cookieconsent',
  ].join(',')).remove();
  const raw = $('body').text().replace(/\s+/g, ' ').trim();
  return raw.slice(0, MAX_TEXT_PER_PAGE);
}


// ── Wikipedia ────────────────────────────────────────────────────────────────

async function searchWikipedia(churchName, cityHint) {
  const query = [churchName, cityHint, 'church'].filter(Boolean).join(' ');
  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=5&origin=*`;
  const data = await fetchJson(searchUrl);
  if (!data?.query?.search?.length) return null;

  // Try each result until we get a church-relevant article
  for (const result of data.query.search) {
    if (!/(church|cathedral|congregation|parish|ministry|fellowship)/i.test(result.snippet)) continue;
    const title = encodeURIComponent(result.title);
    const summary = await fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`);
    if (summary?.extract && summary.extract.length > 100) {
      return { title: result.title, extract: summary.extract };
    }
  }
  return null;
}

// ── Geocoding (Nominatim — free, no key required) ────────────────────────────

async function geocodeAddress(address) {
  if (!address) return null;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
  const data = await fetchJson(url);
  if (data?.length) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  return null;
}

// ── Facebook ─────────────────────────────────────────────────────────────────

async function fetchFacebook(fbUrl) {
  // Facebook heavily rate-limits scrapers; we try the mbasic version which
  // is lighter and more parse-friendly.
  const mbasic = fbUrl.replace('www.facebook.com', 'mbasic.facebook.com')
                       .replace('m.facebook.com', 'mbasic.facebook.com');
  const html = await fetchHtml(mbasic) || await fetchHtml(fbUrl);
  if (!html) return null;
  const $ = cheerio.load(html);
  // Remove login walls and navigation
  $('[id*="login"], [class*="login"], [id*="signup"]').remove();
  const text = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 3000);
  // Only return if it looks like real page content, not just a login wall
  if (text.toLowerCase().includes('log in') && text.length < 500) return null;
  return text;
}

// ── Yelp public page (no key needed) ────────────────────────────────────────

async function fetchYelp(churchName, cityHint) {
  const query = `${churchName} ${cityHint || ''}`.trim();
  const url = `https://www.yelp.com/search?find_desc=${encodeURIComponent(query)}&find_loc=${encodeURIComponent(cityHint || '')}`;
  const html = await fetchHtml(url);
  if (!html) return null;
  const $ = cheerio.load(html);
  $('script, style, nav, footer, header').remove();
  return $('body').text().replace(/\s+/g, ' ').trim().slice(0, 2000);
}

// ── Main research orchestrator ───────────────────────────────────────────────

async function gather(targetUrl, opts = {}) {
  const base  = new URL(targetUrl).origin;
  const pages = [];

  log('Fetching home page…');
  const homeHtml = await fetchHtml(targetUrl);
  if (!homeHtml) throw new Error(`Cannot fetch ${targetUrl} — check the URL and your connection.`);

  const meta        = extractMeta(homeHtml);
  const schemas     = extractSchema(homeHtml);
  const socialLinks = extractSocialLinks(homeHtml);
  pages.push({ url: targetUrl, text: extractText(homeHtml) });

  // Determine church name for external searches
  const churchName = opts.name
    || meta.ogSiteName
    || meta.ogTitle.replace(/\s*[-|–].*$/, '').trim()
    || meta.title.replace(/\s*[-|–].*$/, '').trim()
    || 'church';
  const cityHint = opts.city || '';

  log(`Church: "${churchName}" | City hint: "${cityHint || 'none'}"`);

  // Sub-paths that commonly surface pastor / leadership photos via og:image
  const LEADERSHIP_PATHS = new Set([
    '/staff', '/leadership', '/our-team', '/team', '/pastors',
    '/meet-the-staff', '/meet-the-team', '/meet-our-team',
  ]);

  // Probe subpages concurrently; capture og:image from leadership pages
  log(`Probing ${SUBPATHS.length} subpages…`);
  const subResults = await Promise.all(
    SUBPATHS.map(async path => {
      const html = await fetchHtml(base + path);
      if (!html) return null;
      const text    = extractText(html);
      const subMeta = LEADERSHIP_PATHS.has(path) ? extractMeta(html) : null;
      const ogImage = subMeta ? (subMeta.ogImage || subMeta.twitterImage || null) : null;
      return { url: base + path, text, ogImage };
    })
  );
  subResults.forEach(p => p && pages.push({ url: p.url, text: p.text }));
  log(`Got content from ${pages.length} pages`);

  // Fetch beliefs pages for boolean detection ONLY — never added to pages[]
  // so they never reach the Claude corpus.
  log('Fetching beliefs pages for local boolean detection…');
  const beliefTexts = (await Promise.all(
    BELIEFS_PATHS.map(async path => {
      const html = await fetchHtml(base + path);
      return html ? { url: base + path, text: extractText(html) } : null;
    })
  )).filter(Boolean);
  // Merge into a separate array passed to detectBooleansFromCorpus
  const allPagesForDetection = [...pages, ...beliefTexts];
  log(`Beliefs pages fetched: ${beliefTexts.length}`);

  // Image hints harvested from meta tags — passed to Claude as starting points
  const heroImageUrl   = meta.ogImage || meta.twitterImage || null;
  const pastorImageUrl = subResults.find(p => p?.ogImage)?.ogImage || null;
  if (heroImageUrl)   log(`Hero image hint:   ${heroImageUrl}`);
  if (pastorImageUrl) log(`Pastor image hint: ${pastorImageUrl}`);

  // Wikipedia
  log('Searching Wikipedia…');
  const wiki = await searchWikipedia(churchName, cityHint);
  if (wiki) log(`Wikipedia: "${wiki.title}"`);

  // Facebook
  let facebookText = null;
  if (socialLinks.facebook) {
    log(`Fetching Facebook: ${socialLinks.facebook}`);
    facebookText = await fetchFacebook(socialLinks.facebook);
    if (facebookText) log('Facebook: got content');
    else log('Facebook: blocked or login-gated');
  }

  // Yelp (best-effort reviews / community description)
  log('Trying Yelp…');
  const yelpText = await fetchYelp(churchName, cityHint);
  if (yelpText) log('Yelp: got content');

  // Geocode the address extracted from schema.org or meta if available
  let geocode = null;
  const schemaAddr = schemas.find(s => s.address)?.address;
  const addrStr = typeof schemaAddr === 'string'
    ? schemaAddr
    : schemaAddr
      ? [schemaAddr.streetAddress, schemaAddr.addressLocality, schemaAddr.addressRegion].filter(Boolean).join(', ')
      : null;
  if (addrStr) {
    log(`Geocoding: "${addrStr}"`);
    geocode = await geocodeAddress(addrStr);
    if (geocode) log(`Geocode: ${geocode.lat}, ${geocode.lng}`);
  }

  return {
    targetUrl, churchName, cityHint,
    meta, schemas, socialLinks,
    pages,                     // safe pages — sent to Claude
    allPagesForDetection,      // includes beliefs pages — local detection only
    wiki, facebookText, yelpText,
    geocode,
    heroImageUrl, pastorImageUrl,
  };
}

// ── Claude synthesis ─────────────────────────────────────────────────────────

function buildCorpus(research) {
  // Deduplicate and prioritise pages — about/leadership/beliefs pages first
  const priority = ['about', 'belief', 'staff', 'leader', 'pastor', 'history', 'story', 'visit', 'service', 'ministr'];
  const sorted = [...research.pages].sort((a, b) => {
    const pa = priority.findIndex(k => a.url.toLowerCase().includes(k));
    const pb = priority.findIndex(k => b.url.toLowerCase().includes(k));
    if (pa === -1 && pb === -1) return 0;
    if (pa === -1) return 1;
    if (pb === -1) return -1;
    return pa - pb;
  });

  let corpus = '';

  if (research.wiki) {
    corpus += `## WIKIPEDIA: "${research.wiki.title}"\n${research.wiki.extract}\n\n`;
  }
  if (research.facebookText) {
    corpus += `## FACEBOOK PAGE\n${research.facebookText}\n\n`;
  }
  if (research.yelpText) {
    corpus += `## YELP\n${research.yelpText}\n\n`;
  }
  if (research.schemas.length) {
    corpus += `## SCHEMA.ORG JSON-LD\n${JSON.stringify(research.schemas, null, 2).slice(0, 3000)}\n\n`;
  }

  corpus += `## WEBSITE PAGES\n`;
  for (const page of sorted) {
    const remaining = MAX_TOTAL_CORPUS - corpus.length;
    if (remaining < 500) break;
    // Scrub sensitive sentences before sending to Claude; raw text stays in
    // research.pages so detectBooleansFromCorpus() can still scan it.
    const safe = scrubSensitive(page.text).slice(0, Math.min(MAX_TEXT_PER_PAGE, remaining));
    corpus += `\n### ${page.url}\n${safe}\n`;
  }

  return corpus.slice(0, MAX_TOTAL_CORPUS);
}

// ── Corpus-based boolean detection (no Claude involvement) ───────────────────

function detectBooleansFromCorpus(pages) {
  const fullText = pages.map(p => p.text).join(' ').toLowerCase();

  const hasAny = (keywords) => keywords.some(k => fullText.includes(k));

  return {
    lgbtqAffirming: hasAny([
      'open and affirming', 'ona congregation', 'reconciling ministries',
      'more light presbyterian', 'welcoming and affirming',
      'reconciling congregation', 'all are welcome regardless',
    ]),
    spanishService: hasAny([
      'servicio en español', 'culto en español', 'misa en español',
      'servicio español', 'spanish service', 'spanish worship',
      'en español', 'iglesia', 'spanish speaking',
    ]),
    multiethnic: hasAny([
      'multiethnic', 'multi-ethnic', 'multicultural', 'multi-cultural',
      'diverse congregation', 'all nations', 'every nation',
      'cross-cultural', 'cross cultural',
    ]),
    collegeMinistry: hasAny([
      'college ministry', 'college group', 'university ministry',
      'college students', 'campus ministry', 'young adults college',
      'college and career', 'ccm',
    ]),
    kidsMinistry: hasAny([
      "children's ministry", 'kids ministry', 'kids church',
      'sunday school', 'nursery', 'children church',
      'kids program', 'family ministry',
    ]),
  };
}

async function synthesize(research, isJson = false) {
  const client = new Anthropic();
  const corpus = buildCorpus(research);
  const geo  = research.geocode;
  const now  = new Date().toISOString();

  // Image hints gathered from meta tags
  const imageHints = [
    research.heroImageUrl   ? `Hero image (og:image, home page): ${research.heroImageUrl}`         : null,
    research.pastorImageUrl ? `Pastor image (og:image, leadership page): ${research.pastorImageUrl}` : null,
  ].filter(Boolean).join('\n');

  const outputInstructions = isJson
    ? `Output ONLY valid JSON — double-quoted keys, no trailing commas, no JS comments, no undefined.
Begin with { and end with }.`
    : `Output ONLY the raw JavaScript object literal — no const, no export, no markdown code fences, no trailing semicolon.
Begin with { and end with }.`;

  // Claude only extracts closed-set categoricals and explicit factual strings.
  // Zero free-form text — no descriptions, no backgrounds, no taglines.
  // All synthesized/descriptive fields are built in postProcess().
  const systemPrompt = `You are a data extraction tool. Extract only explicitly stated facts from church website text. Output structured data only — no descriptions, summaries, or characterizations of any kind. If a value is not explicitly present in the source, output UNVERIFIED for strings, 0 for numbers, false for booleans, [] for arrays.`;

  const userPrompt = `Extract church directory data from the following web content.
Source URL: ${research.targetUrl}
Church name hint: "${research.churchName}"
${geo ? `Geocoded coordinates: lat ${geo.lat}, lng ${geo.lng}` : ''}
${imageHints ? `Image URL hints:\n${imageHints}` : ''}

---
${corpus}
---

${outputInstructions}

Field rules — extract only, never infer or characterize:
- id: kebab-case from church name
- denomination: standard name (e.g. "Southern Baptist Convention", "Roman Catholic", "Non-denominational Evangelical")
- denominationShort: abbreviation (e.g. "SBC", "Catholic", "Non-denom")
- worship.style: one of "Contemporary" "Traditional" "Blended" "Charismatic" — pick based on explicit words on site
- worship.serviceTime: exact time string as written on site (e.g. "Sundays 9am & 11am")
- size: "small" "medium" "large" "mega" — only if attendance figure is stated; otherwise UNVERIFIED
- leadership.seniorPastor.name: full name as written
- leadership.seniorPastor.title: exact title as written (e.g. "Senior Pastor", "Lead Pastor")
- leadership.seniorPastor.photoUrl: use leadership page og:image hint if provided; else ""
- history.founded: year as string (e.g. "1985") — only if explicitly stated
- history.milestones: dated events verbatim, e.g. ["1985 — Founded", "2003 — Moved to current campus"]
- heroImageUrl: use home page og:image hint if provided; else ""
- affiliation: array of named networks/denominations explicitly mentioned (e.g. ["Acts 29", "SBC"])
- social.facebook / social.instagram: URLs only if found in social links
- sources: 3–6 entries with ONLY these keys — no quotes, no text excerpts:
    { field, sourceUrl, sourceType, confidence, extractedAt: "${now}", verified: false }
    field: the profile field this source supports (e.g. "name", "worship.serviceTime")
    sourceUrl: the URL where this was found
    sourceType: "website" | "wikipedia" | "facebook" | "yelp"
    confidence: "high" | "medium" | "low"
- dataConfidence: "high" (4+ sources), "medium" (2–3), "low" (1 or estimated)

{
  "id": "",
  "name": "",
  "address": "",
  "neighborhood": "",
  "phone": "",
  "email": "",
  "website": "${research.targetUrl}",
  "lat": 0,
  "lng": 0,
  "denomination": "",
  "denominationShort": "",
  "affiliation": [],
  "worship": {
    "style": "",
    "serviceTime": "",
    "extraServices": [],
    "communion": "",
    "livestream": false
  },
  "leadership": {
    "seniorPastor": {
      "name": "",
      "title": "",
      "photoUrl": ""
    }
  },
  "history": {
    "founded": "",
    "milestones": []
  },
  "size": "",
  "heroImageUrl": "",
  "social": {
    "facebook": "",
    "instagram": ""
  },
  "sources": [
    { "field": "", "sourceUrl": "", "sourceType": "", "confidence": "", "extractedAt": "${now}", "verified": false }
  ],
  "dataConfidence": "",
  "verifiedAt": null,
  "lastCrawledAt": "${now}"
}`;

  log(`\nSending to Claude (claude-sonnet-4-6)…`);
  const msg = await client.messages.create({
    model:      'claude-sonnet-4-6',
    max_tokens: 6000,
    system:     systemPrompt,
    messages:   [{ role: 'user', content: userPrompt }],
  });

  return msg.content[0].text.trim();
}

// ── Post-process: derive sensitive fields from factual extracts ──────────────
//
// These fields are derived programmatically so Claude never has to make
// political/social characterizations that trigger content filtering.

const ONA_KEYWORDS = [
  'open and affirming', 'reconciling ministries', 'more light presbyterian',
  'welcoming and affirming', 'lgbt affirming', 'lgbtq affirming',
  'lgbtq+ affirming', 'rainbow flag', 'ally congregation',
  'reconciling congregation', 'ona congregation',
];

const CONSERVATIVE_DENOMS = new Set([
  'southern baptist', 'sbc', 'pca', 'acts 29', 'sovereign grace',
  'conservative baptist', 'independent fundamental', 'ifb',
  'calvary chapel', 'assemblies of god', 'foursquare',
  'evangelical free', 'efca', 'lutheran church-missouri synod', 'lcms',
  'anglican church in north america', 'acna', 'reformed church',
]);

const PROGRESSIVE_DENOMS = new Set([
  'united church of christ', 'ucc', 'episcopal', 'elca', 'evangelical lutheran',
  'pcusa', 'presbyterian church usa', 'american baptist', 'disciples of christ',
  'united methodist', 'umc',
]);

// Extract mission statement verbatim from corpus (a quote, not AI synthesis)
function extractTagline(pages) {
  const TAGLINE_RE = /(?:our tagline|our slogan|we are)[:\s]+"?([^".\n]{10,80})"?/i;
  for (const page of pages) {
    const match = page.text.match(TAGLINE_RE);
    if (match) return match[1].trim();
  }
  return null;
}

function extractMission(pages) {
  const MISSION_RE = /(?:our mission|mission statement|we exist to|we are called to)[:\s]+([^.!?\n]{20,200}[.!?])/i;
  for (const page of pages) {
    const match = page.text.match(MISSION_RE);
    if (match) return match[1].trim();
  }
  return null;
}

function deriveFields(profile) {
  // lgbtqAffirming — true only if explicit ONA/affirming language was found
  const stmt = (profile.inclusionStatement || '').toLowerCase();
  profile.lgbtqAffirming = ONA_KEYWORDS.some(k => stmt.includes(k));
  delete profile.inclusionStatement;

  // politicalLeaning — derive from denomination; default moderate
  const denomLower = (profile.denomination || '').toLowerCase();
  if (CONSERVATIVE_DENOMS.has([...CONSERVATIVE_DENOMS].find(d => denomLower.includes(d)) || '')) {
    profile.politicalLeaning = 'conservative';
  } else if (PROGRESSIVE_DENOMS.has([...PROGRESSIVE_DENOMS].find(d => denomLower.includes(d)) || '')) {
    profile.politicalLeaning = profile.lgbtqAffirming ? 'progressive' : 'moderate';
  } else {
    profile.politicalLeaning = profile.lgbtqAffirming ? 'progressive' : 'moderate';
  }

  return profile;
}

function buildDescription(profile) {
  const parts = [];
  if (profile.name) parts.push(profile.name);
  const loc = [profile.neighborhood, profile.address?.split(',').slice(-2).join(',').trim()].filter(Boolean)[0];
  if (loc) parts.push(`is located in ${loc}`);
  if (profile.denomination && profile.denomination !== 'UNVERIFIED') parts.push(`and is affiliated with the ${profile.denomination}`);
  if (profile.history?.founded && profile.history.founded !== 'UNVERIFIED') parts.push(`Founded in ${profile.history.founded}`);
  if (profile.worship?.style && profile.worship.style !== 'UNVERIFIED') parts.push(`${profile.worship.style} worship`);
  return parts.length > 1
    ? `${parts[0]} ${parts[1]}${parts[2] ? ' ' + parts[2] : ''}. ${parts[3] ? parts[3] + (parts[4] ? ' with ' + parts[4].toLowerCase() + '.' : '.') : ''}`
    : null;
}

function postProcess(raw, _isJson, detectedBooleans, pages) {
  try {
    const profile = JSON.parse(raw);
    deriveFields(profile);
    Object.assign(profile, detectedBooleans);
    profile.mission   = extractMission(pages) ?? null;
    profile.tagline   = extractTagline(pages) ?? null;
    profile.description = buildDescription(profile) ?? null;
    // background removed — pastor bio not generated
    if (profile.leadership?.seniorPastor) {
      delete profile.leadership.seniorPastor.background;
    }
    return JSON.stringify(profile, null, 2);
  } catch {
    return raw;
  }
}

// ── Output formatting ────────────────────────────────────────────────────────

function formatOutput(raw, isJson) {
  if (isJson) {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      process.stderr.write('  Warning: Claude output is not valid JSON — returning raw text\n');
      return raw;
    }
  }
  const divider = '─'.repeat(60);
  return [
    `// ${divider}`,
    `// Church profile generated by generate-profile.js`,
    `// Source: generated from web research`,
    `// Review all UNVERIFIED fields before committing.`,
    `// ${divider}`,
    raw,
    '',
  ].join('\n');
}

// ── CLI entry point ──────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = { url: null, name: null, city: null, out: null, json: false };
  for (let i = 0; i < args.length; i++) {
    if      (args[i] === '--name' && args[i + 1]) { opts.name = args[++i]; }
    else if (args[i] === '--city' && args[i + 1]) { opts.city = args[++i]; }
    else if (args[i] === '--out'  && args[i + 1]) { opts.out  = args[++i]; }
    else if (args[i] === '--json')                { opts.json = true; }
    else if (!args[i].startsWith('--'))           { opts.url  = args[i]; }
  }
  return opts;
}

function log(msg) {
  // Progress goes to stderr so it doesn't pollute stdout (the JS object)
  process.stderr.write(`  ${msg}\n`);
}

async function main() {
  const opts = parseArgs(process.argv);

  if (!opts.url) {
    console.error([
      '',
      'Usage: node generate-profile.js <url> [--name "Name"] [--city "City, ST"] [--out file] [--json]',
      '',
      'Examples:',
      '  node generate-profile.js https://www.rockharbor.org',
      '  node generate-profile.js https://newsong.net --city "Santa Ana, CA"',
      '  node generate-profile.js https://saddleback.com --out saddleback.js',
      '  node generate-profile.js https://saddleback.com --json --out saddleback.json',
      '',
    ].join('\n'));
    process.exit(1);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Error: ANTHROPIC_API_KEY environment variable is not set.');
    process.exit(1);
  }

  process.stderr.write('\n');
  log(`Target: ${opts.url}`);

  const research        = await gather(opts.url, { name: opts.name, city: opts.city });
  const detectedBools   = detectBooleansFromCorpus(research.allPagesForDetection);
  const raw             = await synthesize(research, opts.json);
  const processed       = postProcess(raw, opts.json, detectedBools, research.allPagesForDetection);
  const output          = formatOutput(processed, opts.json);

  if (opts.out) {
    writeFileSync(opts.out, output, 'utf8');
    log(`\nWritten to: ${opts.out}`);
  } else {
    process.stdout.write('\n' + output + '\n');
  }
}

main().catch(err => {
  console.error(`\nFatal error: ${err.message}`);
  process.exit(1);
});
