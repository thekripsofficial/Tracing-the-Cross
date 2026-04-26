'use strict';

const axios   = require('axios');
const cheerio = require('cheerio');

// Max characters to send to the AI — keeps token usage predictable.
const MAX_CHARS = 12_000;

/**
 * Fetches a URL and returns cleaned plain text suitable for AI extraction.
 * Strips scripts, styles, nav, header, and footer before extracting text.
 *
 * @param {string} url
 * @returns {Promise<string>}  cleaned text, up to MAX_CHARS
 */
async function scrapeWebsite(url) {
  const response = await axios.get(url, {
    timeout: 15_000,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ' +
        'AppleWebKit/537.36 (KHTML, like Gecko) ' +
        'Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml',
    },
    maxRedirects: 5,
  });

  const $ = cheerio.load(response.data);

  // Remove elements that add noise without useful content.
  $('script, style, noscript, nav, header, footer, iframe, img, svg, form').remove();
  $('[role="navigation"], [role="banner"], [role="contentinfo"]').remove();

  const text = $('body')
    .text()
    .replace(/[ \t]+/g, ' ')       // collapse horizontal whitespace
    .replace(/\n{3,}/g, '\n\n')    // collapse excess blank lines
    .trim()
    .slice(0, MAX_CHARS);

  return text;
}

module.exports = { scrapeWebsite };
