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
 *
 * Examples:
 *   node generate-profile.js https://www.rockharbor.org
 *   node generate-profile.js https://newsong.net --city "Santa Ana, CA"
 */

import Anthropic from '@anthropic-ai/sdk';
import * as cheerio from 'cheerio';
import { writeFileSync } from 'fs';

// ── Config ──────────────────────────────────────────────────────────────────

const FETCH_TIMEOUT_MS  = 10_000;
const MAX_TEXT_PER_PAGE = 5_000;   // chars kept from each fetched page
const MAX_TOTAL_CORPUS  = 28_000;  // chars sent to Claude (stays inside context)

// Sub-paths to probe on the church website.  We try all of them concurrently.
const SUBPATHS = [
  '/about', '/about-us', '/who-we-are', '/our-story', '/our-history',
  '/beliefs', '/what-we-believe', '/our-beliefs', '/statement-of-faith',
  '/staff', '/leadership', '/our-team', '/team', '/pastors',
  '/meet-the-staff', '/meet-the-team', '/meet-our-team',
  '/services', '/service-times', '/visit', '/plan-a-visit', '/worship',
  '/ministries', '/ministry', '/programs', '/connect', '/groups',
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
    description:   $('meta[name="description"]').attr('content')      || '',
    ogTitle:       $('meta[property="og:title"]').attr('content')     || '',
    ogDescription: $('meta[property="og:description"]').attr('content') || '',
    ogSiteName:    $('meta[property="og:site_name"]').attr('content') || '',
    canonical:     $('link[rel="canonical"]').attr('href')            || '',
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

  // Probe subpages concurrently
  log(`Probing ${SUBPATHS.length} subpages…`);
  const subResults = await Promise.all(
    SUBPATHS.map(async path => {
      const html = await fetchHtml(base + path);
      return html ? { url: base + path, text: extractText(html) } : null;
    })
  );
  subResults.forEach(p => p && pages.push(p));
  log(`Got content from ${pages.length} pages`);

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
    pages,
    wiki, facebookText, yelpText,
    geocode,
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
    corpus += `\n### ${page.url}\n${page.text.slice(0, Math.min(MAX_TEXT_PER_PAGE, remaining))}\n`;
  }

  return corpus.slice(0, MAX_TOTAL_CORPUS);
}

async function synthesize(research) {
  const client  = new Anthropic();
  const corpus  = buildCorpus(research);
  const geo     = research.geocode;
  const social  = research.socialLinks;

  const systemPrompt = `You are an expert church researcher. You produce structured church profiles for a church-finder application.
Your profiles are accurate, specific, and well-sourced from the materials provided.
Write descriptions that capture the church's theological identity, cultural character, and community role — not generic PR language.
When information is genuinely unavailable, write exactly "UNVERIFIED" (no quotes) as the value.`;

  const userPrompt = `Research materials for: ${research.targetUrl}
Church name hint: "${research.churchName}"
${research.cityHint ? `City/location hint: "${research.cityHint}"` : ''}
Social links found on website: ${JSON.stringify(social)}
${geo ? `Geocoded coordinates from address: lat ${geo.lat}, lng ${geo.lng}` : ''}

---
${corpus}
---

Fill out every field of the following JavaScript object template using the research materials above.
Output ONLY the raw JavaScript object literal — no const, no export, no markdown code fences, no trailing semicolon.
Begin with { and end with }.

Rules:
- id: kebab-case slug derived from the church name
- denomination / denominationShort: use standard names (e.g. "Southern Baptist Convention", "Non-denominational Evangelical", "Roman Catholic")
- politicalLeaning: "conservative" | "moderate" | "progressive"  (theological/social, not partisan)
- worship.style: "Contemporary" | "Traditional" | "Blended" | "Charismatic"
- size: "small" (< 200) | "medium" (200–1,000) | "large" (1,000–5,000) | "mega" (5,000+)
- description: 2–4 sentences capturing theological identity, history, and community character — factual, not promotional
- ministries: specific named programs with a short description each, e.g. "Celebrate Recovery — 12-step Christ-centered recovery"
- history.milestones: dated events as strings, e.g. "1980 — Founded by Rick Warren"
- lat / lng: use geocoded values if provided; otherwise estimate from address
- For UNVERIFIED fields, use exactly: UNVERIFIED

{
  id: "",
  name: "",
  address: "",
  neighborhood: "",
  phone: "",
  website: "",
  lat: 0,
  lng: 0,

  denomination: "",
  denominationShort: "",
  affiliation: [],
  politicalLeaning: "",

  tagline: "",
  mission: "",
  description: "",

  worship: {
    style: "",
    serviceTime: "",
    extraServices: [],
    communion: "",
    livestream: false,
  },

  leadership: {
    seniorPastor: {
      name: "",
      title: "",
      background: "",
    },
  },

  history: {
    founded: "",
    milestones: [],
  },

  size: "",

  ministries: [],

  social: {
    facebook: "",
    instagram: "",
  },
}`;

  log('\nSending to Claude (opus-4-6)…');
  const msg = await client.messages.create({
    model:      'claude-opus-4-6',
    max_tokens: 4096,
    system:     systemPrompt,
    messages:   [{ role: 'user', content: userPrompt }],
  });

  return msg.content[0].text.trim();
}

// ── Output formatting ────────────────────────────────────────────────────────

function formatOutput(raw, churchName) {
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
  const opts = { url: null, name: null, city: null, out: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--name' && args[i + 1]) { opts.name = args[++i]; }
    else if (args[i] === '--city' && args[i + 1]) { opts.city = args[++i]; }
    else if (args[i] === '--out'  && args[i + 1]) { opts.out  = args[++i]; }
    else if (!args[i].startsWith('--')) { opts.url = args[i]; }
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
      'Usage: node generate-profile.js <url> [--name "Name"] [--city "City, ST"] [--out file.js]',
      '',
      'Examples:',
      '  node generate-profile.js https://www.rockharbor.org',
      '  node generate-profile.js https://newsong.net --city "Santa Ana, CA"',
      '  node generate-profile.js https://saddleback.com --out saddleback.js',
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

  const research = await gather(opts.url, { name: opts.name, city: opts.city });
  const raw      = await synthesize(research);
  const output   = formatOutput(raw, research.churchName);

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
