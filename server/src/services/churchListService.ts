import { query } from '../db/client';

export interface ChurchListItem {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  lat: number;
  lng: number;
  website: string | null;
  denomination: string;
  denominationShort: string;
  affiliation: string[];
  politicalLeaning: 'conservative' | 'moderate' | 'progressive';
  tagline: string | null;
  mission: string | null;
  description: string | null;
  worship: {
    style: string;
    serviceTime: string;
    extraServices: string[];
    communion: string | null;
    livestream: boolean;
  };
  leadership: {
    seniorPastor: {
      name: string;
      title: string;
      background: string | null;
    };
  };
  history: {
    founded: string;
    milestones: string[];
  };
  size: 'small' | 'medium' | 'large' | 'mega';
  ministries: string[];
  social: Record<string, string>;
  dataConfidence: 'unverified';
  lastCrawledAt: string | null;
}

interface DbRow {
  id: number;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  // profile columns
  website_url: string | null;
  denomination: string | null;
  denomination_short: string | null;
  affiliation: string[];
  political_leaning: string | null;
  tagline: string | null;
  mission: string | null;
  description: string | null;
  service_times: Array<{ day: string; time: string; notes: string | null }>;
  worship_style: string | null;
  communion: string | null;
  livestream: boolean | null;
  leadership: Array<{ name: string; role: string }>;
  pastor_background: string | null;
  history_founded: string | null;
  history_milestones: string[];
  church_size: string | null;
  ministries: string[];
  social: Record<string, string>;
  scraped_at: string | null;
}

const SELECT_COLS = `
  c.id,
  c.name,
  c.address,
  c.latitude,
  c.longitude,
  cp.website_url,
  cp.denomination,
  cp.denomination_short,
  cp.affiliation,
  cp.political_leaning,
  cp.tagline,
  cp.mission,
  cp.description,
  cp.service_times,
  cp.worship_style,
  cp.communion,
  cp.livestream,
  cp.leadership,
  cp.pastor_background,
  cp.history_founded,
  cp.history_milestones,
  cp.church_size,
  cp.ministries,
  cp.social,
  cp.scraped_at
`;

// ── Helpers ──────────────────────────────────────────────────────────────────

function neighborhoodFromAddress(address: string | null): string {
  if (!address) return '';
  const match = address.match(/,\s*([^,]+),\s*CA\s+\d/);
  return match ? match[1].trim() : '';
}

function formatServiceTime(
  times: Array<{ day: string; time: string; notes: string | null }>
): string {
  if (!times || times.length === 0) return 'See website';
  const t = times[0];
  return `${t.day} ${t.time}`;
}

function extraServiceTimes(
  times: Array<{ day: string; time: string; notes: string | null }>
): string[] {
  if (!times || times.length <= 1) return [];
  return times.slice(1).map((t) => `${t.day} ${t.time}${t.notes ? ` (${t.notes})` : ''}`);
}

function seniorPastor(
  leadership: Array<{ name: string; role: string }>,
  background: string | null
): { name: string; title: string; background: string | null } {
  if (!leadership || leadership.length === 0) {
    return { name: 'Unknown', title: 'Pastor', background: null };
  }
  const p =
    leadership.find((l) => /senior pastor|lead pastor|pastor|founder/i.test(l.role)) ??
    leadership[0];
  return { name: p.name, title: p.role, background: background ?? null };
}

function mapLeaning(val: string | null): 'conservative' | 'moderate' | 'progressive' {
  if (val === 'conservative' || val === 'moderate' || val === 'progressive') return val;
  return 'moderate';
}

function mapSize(val: string | null): 'small' | 'medium' | 'large' | 'mega' {
  if (val === 'small' || val === 'medium' || val === 'large' || val === 'mega') return val;
  return 'medium';
}

function rowToItem(row: DbRow): ChurchListItem {
  const times   = Array.isArray(row.service_times)      ? row.service_times      : [];
  const leaders = Array.isArray(row.leadership)          ? row.leadership          : [];
  const milestones = Array.isArray(row.history_milestones) ? row.history_milestones : [];
  const ministries = Array.isArray(row.ministries)       ? row.ministries          : [];
  const affil   = Array.isArray(row.affiliation)         ? row.affiliation         : [];
  const social  = (row.social && typeof row.social === 'object') ? row.social as Record<string,string> : {};
  const denom   = row.denomination       ?? 'Unknown';
  const denomShort = row.denomination_short ?? denom;

  return {
    id: `db_${row.id}`,
    name: row.name,
    address: row.address ?? '',
    neighborhood: neighborhoodFromAddress(row.address),
    lat: row.latitude  ?? 0,
    lng: row.longitude ?? 0,
    website: row.website_url ?? null,
    denomination: denom,
    denominationShort: denomShort,
    affiliation: affil,
    politicalLeaning: mapLeaning(row.political_leaning),
    tagline: row.tagline ?? null,
    mission: row.mission ?? null,
    description: row.description ?? null,
    worship: {
      style: row.worship_style ?? 'Contemporary',
      serviceTime: formatServiceTime(times),
      extraServices: extraServiceTimes(times),
      communion: row.communion ?? null,
      livestream: row.livestream ?? false,
    },
    leadership: {
      seniorPastor: seniorPastor(leaders, row.pastor_background ?? null),
    },
    history: {
      founded: row.history_founded ?? 'Unknown',
      milestones,
    },
    size: mapSize(row.church_size),
    ministries,
    social,
    dataConfidence: 'unverified' as const,
    lastCrawledAt: row.scraped_at ?? null,
  };
}

// ── Queries ──────────────────────────────────────────────────────────────────

export async function getNearbyChurches(
  minLat: number,
  maxLat: number,
  minLng: number,
  maxLng: number,
  limit: number
): Promise<ChurchListItem[]> {
  const rows = await query<DbRow>(`
    SELECT ${SELECT_COLS}
    FROM churches c
    LEFT JOIN church_profiles cp ON cp.church_id = c.id
    WHERE c.latitude  BETWEEN $1 AND $2
      AND c.longitude BETWEEN $3 AND $4
      AND c.latitude  IS NOT NULL
      AND c.longitude IS NOT NULL
    ORDER BY c.name
    LIMIT $5
  `, [minLat, maxLat, minLng, maxLng, limit]);

  return rows.map(rowToItem);
}

export async function getAllChurchesFromDb(): Promise<ChurchListItem[]> {
  const rows = await query<DbRow>(`
    SELECT ${SELECT_COLS}
    FROM churches c
    LEFT JOIN church_profiles cp ON cp.church_id = c.id
    ORDER BY c.name
  `);
  return rows.map(rowToItem);
}

export async function getChurchFromDbById(dbId: number): Promise<ChurchListItem | null> {
  const rows = await query<DbRow>(`
    SELECT ${SELECT_COLS}
    FROM churches c
    LEFT JOIN church_profiles cp ON cp.church_id = c.id
    WHERE c.id = $1
  `, [dbId]);

  if (!rows.length) return null;
  return rowToItem(rows[0]);
}
