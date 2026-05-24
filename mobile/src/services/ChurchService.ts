/**
 * ChurchService — the single data interface the app talks to.
 *
 * Today this is backed by the in-memory hardcoded array.
 * Phase 3 swaps the implementation to hit a real REST API (or SQLite cache)
 * without touching any screen code — the interface stays the same.
 *
 * All methods return Promises so callers are already written for async.
 */

import { Church, ChurchFact } from '../types/church';
import CHURCHES from '../data/churches';
import { fetchDbChurches, fetchDbChurch } from './api';

export interface FilterParams {
  sizes: string[];
  features: string[];
  leaning: string[];
}

// ── Filtering logic (shared by getAll and search) ────────────────────────────

function applyFilters(churches: Church[], filters: FilterParams): Church[] {
  return churches.filter((c) => {
    if (filters.sizes.length > 0 && !filters.sizes.includes(c.size)) return false;
    if (filters.features.includes('lgbtq') && !c.lgbtqAffirming) return false;
    if (filters.features.includes('spanish') && !c.spanishService) return false;
    if (filters.features.includes('multiethnic') && !c.multiethnic) return false;
    if (filters.features.includes('college') && !c.collegeMinistry) return false;
    if (filters.features.includes('kids') && !c.kidsMinistry) return false;
    if (filters.leaning.length > 0 && !filters.leaning.includes(c.politicalLeaning)) return false;
    return true;
  });
}

function applyTextSearch(churches: Church[], query: string): Church[] {
  const q = query.trim().toLowerCase();
  if (!q) return churches;
  return churches.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.denomination.toLowerCase().includes(q) ||
      c.denominationShort?.toLowerCase().includes(q) ||
      c.neighborhood.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q) ||
      c.tagline?.toLowerCase().includes(q) ||
      c.leadership.seniorPastor.name.toLowerCase().includes(q)
  );
}

// ── Service implementation ────────────────────────────────────────────────────

const ChurchService = {
  /**
   * Return all churches (static + database), optionally filtered.
   */
  async getAll(filters?: FilterParams): Promise<Church[]> {
    const dbChurches = await fetchDbChurches();
    const all = [...CHURCHES, ...(dbChurches as Church[])];
    return filters ? applyFilters(all, filters) : all;
  },

  /**
   * Return a single church by id, or null if not found.
   * IDs prefixed with "db_" are looked up from the server.
   */
  async getById(id: string): Promise<Church | null> {
    if (id.startsWith('db_')) {
      const dbId = Number(id.slice(3));
      return fetchDbChurch(dbId) as Promise<Church | null>;
    }
    return CHURCHES.find((c) => c.id === id) ?? null;
  },

  /**
   * Full-text + filter search across static + database churches.
   */
  async search(query: string, filters?: FilterParams): Promise<Church[]> {
    const dbChurches = await fetchDbChurches();
    const all = [...CHURCHES, ...(dbChurches as Church[])];
    const base = filters ? applyFilters(all, filters) : all;
    return applyTextSearch(base, query);
  },

  /**
   * Persist a church (no-op for the in-memory implementation).
   * Phase 3: POST /churches or PATCH /churches/:id
   */
  async upsert(_church: Church): Promise<void> {
    // In-memory: nothing to persist. Implementation provided in Phase 3.
  },

  /**
   * Retrieve source facts for a church.
   * Phase 3: GET /churches/:id/facts
   */
  async getFacts(churchId: string): Promise<ChurchFact[]> {
    const church = CHURCHES.find((c) => c.id === churchId);
    return church?.sources ?? [];
  },
};

export default ChurchService;
