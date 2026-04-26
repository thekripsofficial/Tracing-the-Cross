'use strict';

const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic();

const SYSTEM = `You extract structured data from church website text.
Always respond with valid JSON only — no markdown fences, no explanation, no prose.`;

/**
 * Sends scraped website text to Claude and returns structured church profile data.
 *
 * @param {string} websiteText  cleaned text from scrapeWebsite()
 * @param {string} churchName   used as a hint in the prompt
 * @returns {Promise<{denomination: string|null, service_times: Array, leadership: Array}>}
 */
async function extractChurchProfile(websiteText, churchName) {
  const prompt = `Extract information about the church "${churchName}" from the website text below.

Return ONLY this JSON (no markdown, no extra text):
{
  "denomination": "the church's denomination or theological tradition, e.g. Southern Baptist Convention, Presbyterian Church in America, Non-denominational, Assemblies of God — or null if not mentioned",
  "service_times": [
    { "day": "Sunday", "time": "9:00 AM", "notes": "Contemporary" }
  ],
  "leadership": [
    { "name": "John Smith", "role": "Senior Pastor" }
  ]
}

Rules:
- denomination: a specific string, or null if you genuinely cannot determine it.
- service_times: only include times explicitly listed on the site. Empty array if none found.
- leadership: named staff/pastors only (no generic titles without names). Empty array if none found.

Website text:
---
${websiteText}
---`;

  const message = await client.messages.create({
    model:      'claude-haiku-4-5-20251001',
    max_tokens: 1024,
    system:     SYSTEM,
    messages:   [{ role: 'user', content: prompt }],
  });

  const raw = message.content[0].text.trim();

  // Strip markdown code fences if the model wraps its response anyway.
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();

  const parsed = JSON.parse(cleaned);

  return {
    denomination:  parsed.denomination  ?? null,
    service_times: Array.isArray(parsed.service_times) ? parsed.service_times : [],
    leadership:    Array.isArray(parsed.leadership)    ? parsed.leadership    : [],
  };
}

module.exports = { extractChurchProfile };
