'use strict';

require('dotenv').config();

const pool = require('./db');
const { fetchChurchesFromGooglePlaces } = require('./services/places');

// ─── Database helpers ────────────────────────────────────────────────────────

/**
 * Returns the existing row for a given google_place_id, or null if not found.
 *
 * @param {string} placeId
 * @returns {Promise<{id: number} | null>}
 */
async function findChurchByPlaceId(placeId) {
  const result = await pool.query(
    'SELECT id FROM churches WHERE google_place_id = $1',
    [placeId]
  );
  return result.rows[0] ?? null;
}

/**
 * Inserts a new church row.
 * The ON CONFLICT clause is a safety net for race conditions — the manual
 * check in ingestChurches() handles the normal duplicate-skip flow.
 *
 * @param {{ name: string, address: string, lat: number, lng: number, placeId: string }} church
 */
async function insertChurch(church) {
  await pool.query(
    `INSERT INTO churches (name, address, latitude, longitude, google_place_id)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (google_place_id) DO UPDATE
       SET name      = EXCLUDED.name,
           address   = EXCLUDED.address,
           latitude  = EXCLUDED.latitude,
           longitude = EXCLUDED.longitude,
           updated_at = NOW()`,
    [church.name, church.address, church.lat, church.lng, church.placeId]
  );
}

// ─── Ingestion orchestrator ──────────────────────────────────────────────────

/**
 * Fetches churches for a city from Google Places and upserts them into
 * the database, logging each result.
 *
 * @param {string} city  e.g. "Orange County, CA"
 */
async function ingestChurches(city) {
  console.log(`\nFetching churches in "${city}" from Google Places...`);

  const churches = await fetchChurchesFromGooglePlaces(city);

  console.log(`Returned ${churches.length} result(s) from Google Places.\n`);

  let added   = 0;
  let skipped = 0;

  for (const church of churches) {
    const existing = await findChurchByPlaceId(church.placeId);

    if (existing) {
      console.log(`Skipped: ${church.name}`);
      skipped++;
    } else {
      await insertChurch(church);
      console.log(`Added:   ${church.name}`);
      added++;
    }
  }

  console.log(`\n─────────────────────────────`);
  console.log(`Added:   ${added}`);
  console.log(`Skipped: ${skipped}`);
  console.log(`Total:   ${churches.length}`);
  console.log(`─────────────────────────────\n`);
}

// ─── Entry point ─────────────────────────────────────────────────────────────

const city = process.argv[2] || 'Orange County, CA';

ingestChurches(city)
  .catch((err) => {
    console.error('\nIngestion failed:', err.message);
    process.exit(1);
  })
  .finally(() => pool.end());
