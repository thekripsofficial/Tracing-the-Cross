'use strict';

const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic();

const SYSTEM = `You extract structured data from church website text.
Always respond with valid JSON only — no markdown fences, no explanation, no prose.`;

/**
 * Sends scraped website text to Claude and returns a full church profile.
 *
 * @param {string} websiteText  cleaned text from scrapeWebsite()
 * @param {string} churchName   used as a hint in the prompt
 */
async function extractChurchProfile(websiteText, churchName) {
  const prompt = `Extract comprehensive information about the church "${churchName}" from the website text below.

Return ONLY this JSON (no markdown, no extra text):
{
  "denomination": "full denomination name — e.g. 'Presbyterian Church in America', 'Roman Catholic', 'Southern Baptist Convention', 'Non-denominational Evangelical' — or null",
  "denomination_short": "short abbreviation — e.g. 'PCA', 'Catholic', 'SBC', 'Non-denom', 'UMC' — or null",
  "affiliation": ["networks or associations the church belongs to, e.g. 'Acts 29', 'Southern Baptist Convention', 'Calvary Chapel Association'"],
  "political_leaning": "one of: conservative, moderate, or progressive — infer from theology and stated positions. Most evangelical/Reformed = conservative. LGBTQ-affirming = progressive. Mainline Protestant = moderate/progressive.",
  "tagline": "the church's tagline, motto, or vision statement — or null",
  "mission": "the church's mission statement verbatim if present — or null",
  "description": "2–4 sentence description covering: denomination/tradition, worship style, location/neighborhood, notable programs, and senior pastor name. Write in third person for an app.",
  "worship_style": "e.g. Traditional, Contemporary, Blended, Liturgical, Charismatic, High Church — or null",
  "service_times": [
    { "day": "Sunday", "time": "9:00 AM", "notes": "Contemporary" }
  ],
  "communion": "how and how often communion is observed — e.g. 'Weekly (Eucharist)', 'First Sunday of the month', 'Quarterly' — or null",
  "livestream": true,
  "leadership": [
    { "name": "John Smith", "role": "Senior Pastor" }
  ],
  "pastor_background": "brief background of the senior pastor — seminary, previous churches, years of experience — or null",
  "history_founded": "founding year or approximate decade — e.g. '1952', 'c. 1970s' — or null",
  "history_milestones": ["notable events with approximate dates — e.g. '1998 — Current building dedicated'"],
  "church_size": "one of: small (under 200), medium (200–1000), large (1000–5000), mega (5000+) — based on any attendance/membership numbers mentioned — or null",
  "ministries": ["specific named ministries or programs — e.g. 'Youth Group — weekly gatherings for 6th–12th grade', 'Food Pantry — open Saturdays 9–11am'"],
  "social": {
    "facebook": "full URL or null",
    "instagram": "full URL or null",
    "youtube": "full URL or null",
    "twitter": "full URL or null"
  }
}

Rules:
- Only include information actually present in the website text. Do not guess or invent.
- If a field is not found, use null (not empty string) for strings, [] for arrays, {} for objects.
- description: write it as if introducing the church in an app — make it informative and specific.
- ministries: list individual programs with brief descriptions when available.

Website text:
---
${websiteText.slice(0, 12000)}
---`;

  const message = await client.messages.create({
    model:      'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    system:     SYSTEM,
    messages:   [{ role: 'user', content: prompt }],
  });

  const raw = message.content[0].text.trim();

  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();

  const parsed = JSON.parse(cleaned);

  return {
    denomination:        parsed.denomination        ?? null,
    denomination_short:  parsed.denomination_short  ?? null,
    affiliation:         Array.isArray(parsed.affiliation)         ? parsed.affiliation         : [],
    political_leaning:   ['conservative','moderate','progressive'].includes(parsed.political_leaning)
                           ? parsed.political_leaning : null,
    tagline:             parsed.tagline             ?? null,
    mission:             parsed.mission             ?? null,
    description:         parsed.description         ?? null,
    worship_style:       parsed.worship_style       ?? null,
    service_times:       Array.isArray(parsed.service_times)       ? parsed.service_times       : [],
    communion:           parsed.communion           ?? null,
    livestream:          typeof parsed.livestream === 'boolean'    ? parsed.livestream          : null,
    leadership:          Array.isArray(parsed.leadership)          ? parsed.leadership          : [],
    pastor_background:   parsed.pastor_background   ?? null,
    history_founded:     parsed.history_founded     ?? null,
    history_milestones:  Array.isArray(parsed.history_milestones)  ? parsed.history_milestones  : [],
    church_size:         ['small','medium','large','mega'].includes(parsed.church_size)
                           ? parsed.church_size : null,
    ministries:          Array.isArray(parsed.ministries)          ? parsed.ministries          : [],
    social:              (parsed.social && typeof parsed.social === 'object') ? parsed.social : {},
  };
}

module.exports = { extractChurchProfile };
