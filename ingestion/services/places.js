'use strict';

const axios = require('axios');

const TEXT_SEARCH_URL =
  'https://maps.googleapis.com/maps/api/place/textsearch/json';

// Google requires a 2-second pause before a next_page_token becomes valid.
const PAGE_TOKEN_DELAY_MS = 2000;

/**
 * Fetches all churches in a given city from the Google Places Text Search API.
 * Follows pagination automatically (up to 3 pages / ~60 results).
 *
 * @param {string} city  e.g. "Orange County, CA"
 * @returns {Promise<Array<{name, address, lat, lng, placeId}>>}
 */
async function fetchChurchesFromGooglePlaces(city) {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error('GOOGLE_API_KEY is not set. Copy .env.example to .env and fill it in.');
  }

  const results = [];
  let pageToken = null;

  do {
    if (pageToken) {
      // Pause before using the page token — Google rejects it otherwise.
      await delay(PAGE_TOKEN_DELAY_MS);
    }

    const params = {
      query: `churches in ${city}`,
      key: process.env.GOOGLE_API_KEY,
    };
    if (pageToken) params.pagetoken = pageToken;

    const response = await axios.get(TEXT_SEARCH_URL, { params, timeout: 10_000 });
    const body = response.data;

    if (body.status === 'ZERO_RESULTS') break;

    if (body.status !== 'OK') {
      throw new Error(
        `Google Places API error: ${body.status}${body.error_message ? ' — ' + body.error_message : ''}`
      );
    }

    for (const place of body.results) {
      results.push({
        name:    place.name,
        address: place.formatted_address,
        lat:     place.geometry.location.lat,
        lng:     place.geometry.location.lng,
        placeId: place.place_id,
      });
    }

    pageToken = body.next_page_token || null;
  } while (pageToken);

  return results;
}

/**
 * Fetches the website URL for a single place using the Place Details API.
 * Note: the "website" field is billed at the Contact tier (~$0.003/call).
 *
 * @param {string} placeId
 * @returns {Promise<string|null>}
 */
async function getPlaceWebsite(placeId) {
  const response = await axios.get(
    'https://maps.googleapis.com/maps/api/place/details/json',
    {
      params: {
        place_id: placeId,
        fields:   'website',
        key:      process.env.GOOGLE_API_KEY,
      },
      timeout: 10_000,
    }
  );

  const body = response.data;
  if (body.status !== 'OK') return null;
  return body.result?.website ?? null;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { fetchChurchesFromGooglePlaces, getPlaceWebsite };
