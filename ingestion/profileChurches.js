'use strict';

require('dotenv').config();

const pool                = require('./db');
const { getPlaceWebsite } = require('./services/places');
const { scrapeWebsite }   = require('./services/scraper');
const { extractChurchProfile } = require('./services/extractor');

// Delay between churches to avoid hammering APIs.
const BETWEEN_CHURCHES_MS = 600;

// ─── Database helpers ────────────────────────────────────────────────────────

/**
 * Returns all churches that do not yet have a church_profiles row.
 */
async function getUnprofiled() {
  const result = await pool.query(`
    SELECT c.id, c.name, c.google_place_id
    FROM   churches c
    LEFT   JOIN church_profiles cp ON cp.church_id = c.id
    WHERE  cp.id IS NULL
    ORDER  BY c.id
  `);
  return result.rows;
}

/**
 * Upserts a church_profiles row for the given church.
 *
 * @param {number} churchId
 * @param {object} data  { websiteUrl, denomination, service_times, leadership, status }
 */
async function upsertProfile(churchId, data) {
  await pool.query(
    `INSERT INTO church_profiles
       (church_id, website_url, denomination, service_times, leadership, status, scraped_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (church_id) DO UPDATE
       SET website_url   = EXCLUDED.website_url,
           denomination  = EXCLUDED.denomination,
           service_times = EXCLUDED.service_times,
           leadership    = EXCLUDED.leadership,
           status        = EXCLUDED.status,
           scraped_at    = EXCLUDED.scraped_at,
           updated_at    = NOW()`,
    [
      churchId,
      data.websiteUrl   ?? null,
      data.denomination ?? null,
      JSON.stringify(data.service_times ?? []),
      JSON.stringify(data.leadership    ?? []),
      data.status,
    ]
  );
}

// ─── Per-church pipeline ─────────────────────────────────────────────────────

async function profileChurch(church) {
  // Step 1 — get website URL from Google Place Details
  const websiteUrl = await getPlaceWebsite(church.google_place_id);

  if (!websiteUrl) {
    await upsertProfile(church.id, { status: 'no_website' });
    console.log(`No website:      ${church.name}`);
    return 'no_website';
  }

  // Step 2 — scrape the website
  let websiteText;
  try {
    websiteText = await scrapeWebsite(websiteUrl);
  } catch (err) {
    await upsertProfile(church.id, { websiteUrl, status: 'scrape_failed' });
    console.log(`Scrape failed:   ${church.name} — ${err.message}`);
    return 'scrape_failed';
  }

  if (!websiteText || websiteText.length < 80) {
    await upsertProfile(church.id, { websiteUrl, status: 'scrape_failed' });
    console.log(`No content:      ${church.name} (${websiteUrl})`);
    return 'scrape_failed';
  }

  // Step 3 — extract with Claude
  let profile;
  try {
    profile = await extractChurchProfile(websiteText, church.name);
  } catch (err) {
    await upsertProfile(church.id, { websiteUrl, status: 'extract_failed' });
    console.log(`Extract failed:  ${church.name} — ${err.message}`);
    return 'extract_failed';
  }

  // Step 4 — store
  await upsertProfile(church.id, {
    websiteUrl,
    denomination:  profile.denomination,
    service_times: profile.service_times,
    leadership:    profile.leadership,
    status:        'profiled',
  });

  const denom    = profile.denomination      || 'denomination unknown';
  const times    = profile.service_times.length;
  const leaders  = profile.leadership.length;
  console.log(`Profiled:        ${church.name}`);
  console.log(`                 ${denom} | ${times} service time(s) | ${leaders} leader(s)`);
  return 'profiled';
}

// ─── Orchestrator ────────────────────────────────────────────────────────────

async function profileAllChurches() {
  const churches = await getUnprofiled();

  console.log(`\nFound ${churches.length} church(es) without a profile.\n`);

  if (churches.length === 0) {
    console.log('Nothing to do — all churches are already profiled.');
    return;
  }

  const counts = { profiled: 0, no_website: 0, scrape_failed: 0, extract_failed: 0 };

  for (const church of churches) {
    const result = await profileChurch(church).catch((err) => {
      console.log(`Unexpected error: ${church.name} — ${err.message}`);
      return 'extract_failed';
    });

    counts[result] = (counts[result] ?? 0) + 1;

    await delay(BETWEEN_CHURCHES_MS);
  }

  console.log(`\n─────────────────────────────────`);
  console.log(`Profiled:        ${counts.profiled}`);
  console.log(`No website:      ${counts.no_website}`);
  console.log(`Scrape failed:   ${counts.scrape_failed}`);
  console.log(`Extract failed:  ${counts.extract_failed}`);
  console.log(`─────────────────────────────────\n`);
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Entry point ─────────────────────────────────────────────────────────────

profileAllChurches()
  .catch((err) => {
    console.error('\nFailed:', err.message);
    process.exit(1);
  })
  .finally(() => pool.end());
