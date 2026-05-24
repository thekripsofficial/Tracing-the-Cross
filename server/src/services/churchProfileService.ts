import { query } from '../db/client';

export interface ServiceTime {
  day:   string;
  time:  string;
  notes: string | null;
}

export interface Leader {
  name: string;
  role: string;
}

export interface ChurchProfile {
  denomination:  string | null;
  service_times: ServiceTime[];
  leadership:    Leader[];
  website_url:   string | null;
  scraped_at:    string | null;
  status:        string;
}

/**
 * Looks up a church_profile by the church's website URL.
 * Strips trailing slashes and tries both http/https variants for resilience.
 */
export async function getProfileByWebsite(websiteUrl: string): Promise<ChurchProfile | null> {
  // Normalise: remove trailing slash, lowercase scheme
  const normalised = websiteUrl.replace(/\/+$/, '').toLowerCase();

  const rows = await query<ChurchProfile>(
    `SELECT
       cp.denomination,
       cp.service_times,
       cp.leadership,
       cp.website_url,
       cp.scraped_at,
       cp.status
     FROM church_profiles cp
     WHERE LOWER(REPLACE(cp.website_url, '/', '')) ILIKE $1
        OR LOWER(REPLACE(cp.website_url, '/', '')) ILIKE $2
     LIMIT 1`,
    [
      normalised.replace(/^https?:\/\//, 'http://'),
      normalised.replace(/^https?:\/\//, 'https://'),
    ]
  );

  if (!rows.length) return null;

  const row = rows[0] as any;
  return {
    denomination:  row.denomination  ?? null,
    service_times: Array.isArray(row.service_times) ? row.service_times : [],
    leadership:    Array.isArray(row.leadership)    ? row.leadership    : [],
    website_url:   row.website_url   ?? null,
    scraped_at:    row.scraped_at    ?? null,
    status:        row.status        ?? 'unknown',
  };
}
