'use strict';

require('dotenv').config();

const pool                = require('./db');
const { getPlaceWebsite } = require('./services/places');
const { scrapeWebsite }   = require('./services/scraper');
const { extractChurchProfile } = require('./services/extractor');

const BETWEEN_CHURCHES_MS = 600;

// ─── Database helpers ────────────────────────────────────────────────────────

/**
 * Returns churches that have been scraped but haven't received the full rich
 * profile yet (description IS NULL is the signal for the old sparse profiles).
 * Also picks up any churches with no profile row at all.
 */
async function getTargets() {
  const result = await pool.query(`
    SELECT c.id, c.name, c.google_place_id, cp.website_url
    FROM   churches c
    LEFT   JOIN church_profiles cp ON cp.church_id = c.id
    WHERE  cp.id IS NULL                          -- never profiled
        OR (cp.status = 'profiled'
            AND cp.description IS NULL)           -- old sparse profile
    ORDER  BY c.id
  `);
  return result.rows;
}

async function upsertProfile(churchId, data) {
  await pool.query(
    `INSERT INTO church_profiles (
       church_id, website_url, denomination, denomination_short,
       affiliation, political_leaning,
       tagline, mission, description,
       service_times, worship_style, communion, livestream,
       leadership, pastor_background,
       history_founded, history_milestones,
       church_size, ministries, social,
       status, scraped_at
     ) VALUES (
       $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,NOW()
     )
     ON CONFLICT (church_id) DO UPDATE SET
       website_url        = EXCLUDED.website_url,
       denomination       = EXCLUDED.denomination,
       denomination_short = EXCLUDED.denomination_short,
       affiliation        = EXCLUDED.affiliation,
       political_leaning  = EXCLUDED.political_leaning,
       tagline            = EXCLUDED.tagline,
       mission            = EXCLUDED.mission,
       description        = EXCLUDED.description,
       service_times      = EXCLUDED.service_times,
       worship_style      = EXCLUDED.worship_style,
       communion          = EXCLUDED.communion,
       livestream         = EXCLUDED.livestream,
       leadership         = EXCLUDED.leadership,
       pastor_background  = EXCLUDED.pastor_background,
       history_founded    = EXCLUDED.history_founded,
       history_milestones = EXCLUDED.history_milestones,
       church_size        = EXCLUDED.church_size,
       ministries         = EXCLUDED.ministries,
       social             = EXCLUDED.social,
       status             = EXCLUDED.status,
       scraped_at         = EXCLUDED.scraped_at,
       updated_at         = NOW()`,
    [
      churchId,
      data.websiteUrl          ?? null,
      data.denomination        ?? null,
      data.denomination_short  ?? null,
      JSON.stringify(data.affiliation        ?? []),
      data.political_leaning   ?? null,
      data.tagline             ?? null,
      data.mission             ?? null,
      data.description         ?? null,
      JSON.stringify(data.service_times      ?? []),
      data.worship_style       ?? null,
      data.communion           ?? null,
      data.livestream          ?? null,
      JSON.stringify(data.leadership         ?? []),
      data.pastor_background   ?? null,
      data.history_founded     ?? null,
      JSON.stringify(data.history_milestones ?? []),
      data.church_size         ?? null,
      JSON.stringify(data.ministries         ?? []),
      JSON.stringify(data.social             ?? {}),
      data.status,
    ]
  );
}

// ─── Per-church pipeline ─────────────────────────────────────────────────────

async function profileChurch(church) {
  // Use the cached website URL if we already have it; otherwise fetch from Places.
  let websiteUrl = church.website_url || null;

  if (!websiteUrl) {
    websiteUrl = await getPlaceWebsite(church.google_place_id);
  }

  if (!websiteUrl) {
    await upsertProfile(church.id, { status: 'no_website' });
    console.log(`No website:      ${church.name}`);
    return 'no_website';
  }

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

  let profile;
  try {
    profile = await extractChurchProfile(websiteText, church.name);
  } catch (err) {
    await upsertProfile(church.id, { websiteUrl, status: 'extract_failed' });
    console.log(`Extract failed:  ${church.name} — ${err.message}`);
    return 'extract_failed';
  }

  await upsertProfile(church.id, { websiteUrl, ...profile, status: 'profiled' });

  console.log(`Profiled:        ${church.name}`);
  console.log(`                 ${profile.denomination ?? 'denom unknown'} | ${profile.service_times.length} time(s) | ${profile.leadership.length} leader(s)`);
  return 'profiled';
}

// ─── Orchestrator ────────────────────────────────────────────────────────────

async function profileAllChurches() {
  const churches = await getTargets();

  console.log(`\nFound ${churches.length} church(es) to (re-)profile.\n`);

  if (churches.length === 0) {
    console.log('Nothing to do — all churches already have full profiles.');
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

profileAllChurches()
  .catch((err) => {
    console.error('\nFailed:', err.message);
    process.exit(1);
  })
  .finally(() => pool.end());
