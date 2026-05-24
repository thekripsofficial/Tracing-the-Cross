// Base URL for the local API server.
// On iOS Simulator "localhost" resolves to the Mac. On a physical device
// replace with your Mac's LAN IP, e.g. "http://192.168.1.10:3001".
const BASE_URL = 'http://localhost:3001';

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
  scraped_at:    string | null;
  status:        string;
}

/**
 * Fetches the AI-scraped profile for a church by its website URL.
 * Returns null if no profile exists or if the server is unreachable.
 */
function makeSignal(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

export async function fetchChurchProfile(websiteUrl: string): Promise<ChurchProfile | null> {
  try {
    const url = `${BASE_URL}/api/churches/profile?website=${encodeURIComponent(websiteUrl)}`;
    const res = await fetch(url, { signal: makeSignal(5000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export interface Bounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/**
 * Fetches churches within a map bounding box.
 * limit is determined by zoom level — caller computes it.
 */
export async function fetchNearbyChurches(bounds: Bounds, limit: number): Promise<any[]> {
  try {
    const { minLat, maxLat, minLng, maxLng } = bounds;
    const url = `${BASE_URL}/api/churches/nearby?minLat=${minLat}&maxLat=${maxLat}&minLng=${minLng}&maxLng=${maxLng}&limit=${limit}`;
    const res = await fetch(url, { signal: makeSignal(8000) });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/**
 * Fetches all churches stored in the database.
 * Returns an empty array if the server is unreachable.
 */
export async function fetchDbChurches(): Promise<any[]> {
  try {
    const res = await fetch(`${BASE_URL}/api/churches`, { signal: makeSignal(8000) });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/**
 * Fetches a single church from the database by its numeric id.
 * Returns null if not found or server is unreachable.
 */
export async function fetchDbChurch(dbId: number): Promise<any | null> {
  try {
    const res = await fetch(`${BASE_URL}/api/churches/${dbId}`, { signal: makeSignal(5000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ── Chat / RAG ────────────────────────────────────────────────────────────────

export interface ChatCitation {
  docTitle: string;
  sectionRef: string;
  sectionTitle: string;
  snippet: string;
}

export interface ChatResponse {
  answer: string;
  perspectiveLabel: string;
  citations: ChatCitation[];
  sessionId: string;
}

export async function sendChatMessage(params: {
  question: string;
  perspectiveSlug: string;
  sessionId?: string;
  contextChurchName?: string;
}): Promise<ChatResponse> {
  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal: makeSignal(30000),
  });
  if (!res.ok) throw new Error(`Chat API error: ${res.status}`);
  return res.json();
}
