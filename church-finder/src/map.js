// map.js — Church Finder, Orange County CA
function initMap() {
  const orangeCounty = { lat: 33.7175, lng: -117.8311 };

  const mapStyles = [
    // Base geometry + text
    { elementType: 'geometry', stylers: [{ color: '#fef1cd' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#04131a' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#fef1cd' }, { weight: 2 }] },

    // Hide ALL POI icons and labels (restaurants, shops, businesses, etc.)
    { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi', elementType: 'geometry.fill', stylers: [{ color: '#fef1cd' }] },
    { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.attraction', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.medical', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.school', elementType: 'labels', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.sports_complex', stylers: [{ visibility: 'off' }] },

    // Keep parks subtle but suppress their labels
    { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#e8f5d0' }] },
    { featureType: 'poi.park', elementType: 'labels', stylers: [{ visibility: 'off' }] },

    // Roads — keep all labels visible, style clearly
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
    { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'on' }] },
    { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
    { featureType: 'road.local', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#04131a' }] },
    { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#fef1cd' }] },
    { featureType: 'road.highway', elementType: 'labels.text.stroke', stylers: [{ color: '#04131a' }] },

    // Administrative boundaries
    { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#fef1cd' }] },
    { featureType: 'administrative.locality', elementType: 'labels', stylers: [{ visibility: 'on' }] },
    { featureType: 'administrative.neighborhood', elementType: 'labels', stylers: [{ visibility: 'on' }] },

    // Transit — hide stops/labels, keep geometry subtle
    { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#e1a604' }] },
    { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] },

    // Water + landscape
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#3f88c5' }] },
    { featureType: 'landscape', elementType: 'geometry.fill', stylers: [{ color: '#fef1cd' }] },
  ];

  const map = new google.maps.Map(document.getElementById('map'), {
    center: orangeCounty,
    zoom: 11,
    mapTypeControl: false,
    styles: mapStyles,
    zoomControl: true,
    streetViewControl: false,
    fullscreenControl: true,
  });

  const service   = new google.maps.places.PlacesService(map);
  const infoWindow = new google.maps.InfoWindow();
  const listEl     = document.getElementById('list');
  const countEl    = document.getElementById('result-count');
  const markers    = [];
  const allPlaces  = [];
  const seenIds    = new Set(); // curated IDs + Places place_ids

  // ── Marker icons ─────────────────────────────────────────────────────────────
  function markerIcon(curated) {
    const size = curated ? 36 : 28;
    return {
      url: 'Assets/marker-icon.png',
      scaledSize: new google.maps.Size(size, size),
      anchor: new google.maps.Point(size / 2, size / 2),
    };
  }

  // ── Deduplicate helpers ───────────────────────────────────────────────────────
  function normName(n) {
    return (n || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function findCuratedByName(name) {
    const nn = normName(name);
    return allPlaces.find(p => p._curated && normName(p.name) === nn);
  }

  // ── Render a place on map + sidebar ──────────────────────────────────────────
  function addPlace(place) {
    if (!place.geometry || !place.geometry.location) return;

    const curated = !!(place._curated && place._church);
    const marker = new google.maps.Marker({
      map,
      position: place.geometry.location,
      title: place.name,
      icon: markerIcon(curated),
      zIndex: curated ? 10 : 1,
    });
    markers.push(marker);

    marker.addListener('click', () => {
      infoWindow.setContent(buildInfoContent(place));
      infoWindow.open(map, marker);
    });

    const item = document.createElement('div');
    item.className = 'place-item' + (curated ? ' place-item--curated' : '');
    item.innerHTML = buildListItem(place);
    item.addEventListener('click', () => {
      map.panTo(place.geometry.location);
      map.setZoom(15);
      google.maps.event.trigger(marker, 'click');
    });
    listEl.appendChild(item);
  }

  function buildInfoContent(place) {
    if (place._curated && place._church) {
      const c = place._church;
      const pastor = c.leadership && c.leadership.seniorPastor ? c.leadership.seniorPastor.name : '';
      const tags = [];
      if (c.lgbtqAffirming)  tags.push('<span class="tag tag--green">ONA</span>');
      if (c.spanishService)  tags.push('<span class="tag tag--blue">Español</span>');
      if (c.multiethnic)     tags.push('<span class="tag tag--blue">Multiethnic</span>');
      if (c.size === 'mega') tags.push('<span class="tag tag--gold">Mega Church</span>');
      const websiteLink = c.website ? `<a href="${c.website}" target="_blank" rel="noopener" style="color:#3f88c5">Website →</a>` : '';
      const ratingStr = place.rating ? `⭐ ${place.rating}` : '';
      return `
        <div style="max-width:280px;font-family:Arial,sans-serif;font-size:13px;line-height:1.6">
          <strong style="font-size:15px">${c.name}</strong>
          ${tags.length ? '<div style="margin:4px 0">' + tags.join(' ') + '</div>' : ''}
          <div style="color:#888;font-style:italic;margin-bottom:6px">${c.tagline || ''}</div>
          <div style="font-size:12px;color:#555">${c.address}</div>
          <div style="margin-top:6px">
            <strong>Denomination:</strong> ${c.denominationShort || c.denomination || '—'}<br>
            ${pastor ? `<strong>Pastor:</strong> ${pastor}<br>` : ''}
            <strong>Style:</strong> ${c.worship ? c.worship.style : '—'}<br>
            <strong>Service:</strong> ${c.worship ? c.worship.serviceTime : '—'}<br>
            ${ratingStr ? `<strong>Rating:</strong> ${ratingStr}<br>` : ''}
          </div>
          <div style="margin-top:6px;font-size:12px;color:#444">${(c.description || '').slice(0, 160)}${c.description && c.description.length > 160 ? '…' : ''}</div>
          <div style="margin-top:8px">${websiteLink}</div>
        </div>`;
    }
    // Plain Places result
    const denom = place.inferredDenomination || 'Unknown';
    const websiteLink = place.website ? `<a href="${place.website}" target="_blank" rel="noopener" style="color:#3f88c5">Website →</a>` : '';
    return `
      <div style="max-width:240px;font-family:Arial,sans-serif;font-size:13px;line-height:1.6">
        <strong style="font-size:14px">${place.name}</strong>
        <div style="font-size:12px;color:#555;margin-top:2px">${place.vicinity || place.formatted_address || ''}</div>
        <div style="margin-top:6px">
          <strong>Denomination:</strong> ${denom}<br>
          ${place.rating ? `<strong>Rating:</strong> ⭐ ${place.rating}<br>` : ''}
        </div>
        <div style="margin-top:6px">${websiteLink}</div>
      </div>`;
  }

  function buildListItem(place) {
    if (place._curated && place._church) {
      const c = place._church;
      const ratingStr = place.rating ? ` · ⭐${place.rating}` : '';
      return `
        <strong>${c.name}</strong>
        <div style="font-size:11px;color:#888">${c.denominationShort || ''} · ${c.neighborhood || ''}${ratingStr}</div>
        <div style="font-size:11px;font-style:italic;color:#666">${c.tagline || ''}</div>`;
    }
    return `
      <strong>${place.name}</strong>
      <div style="font-size:11px;color:#888">${place.vicinity || place.formatted_address || ''}${place.rating ? ' · ⭐' + place.rating : ''}</div>`;
  }

  // ── Denomination keyword map ───────────────────────────────────────────────────
  const DENOM_KEYWORDS = {
    'Catholic':           ['catholic','parish','our lady','saint'],
    'Baptist':            ['baptist'],
    'Methodist':          ['methodist'],
    'Lutheran':           ['lutheran'],
    'Presbyterian':       ['presbyterian'],
    'Episcopal':          ['episcopal','anglican'],
    'Non-Denominational': ['non-denominational','nondenominational','community church'],
    'Pentecostal':        ['pentecostal','assemblies of god','foursquare'],
    'Orthodox':           ['orthodox'],
    'Quaker':             ['friends church','quaker'],
    'Nazarene':           ['nazarene'],
  };

  function textIncludesAny(text, keywords) {
    if (!text) return false;
    const t = text.toLowerCase();
    return keywords.some(k => t.includes(k));
  }

  function inferDenomination(place) {
    const corpus = [place.name, place.vicinity, place.formatted_address, place.website, place._websiteContent].join(' ').toLowerCase();
    for (const den in DENOM_KEYWORDS) {
      if (textIncludesAny(corpus, DENOM_KEYWORDS[den])) return den;
    }
    if (/\b(st|saint)\b/.test((place.name||'').toLowerCase())) return 'Catholic/Traditional';
    return 'Unknown';
  }

  // ── Distance helper ───────────────────────────────────────────────────────────
  function haversineKm(a, b) {
    const R = 6371, r = d => d * Math.PI / 180;
    const dLat = r(b.lat - a.lat), dLon = r(b.lng - a.lng);
    const x = Math.sin(dLat/2)**2 + Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
  }

  // ── Filter matching ───────────────────────────────────────────────────────────
  function matchesFilters(place, f) {
    const name  = (place.name || '').toLowerCase();
    const addr  = (place.vicinity || place.formatted_address || '').toLowerCase();
    const text  = name + ' ' + addr;
    const c     = place._curated ? place._church : null;

    // Denomination
    if (f.denominations.length > 0) {
      let hit;
      if (c) {
        const aff = (c.affiliation || []).join(' ').toLowerCase();
        hit = f.denominations.some(den => textIncludesAny(aff, DENOM_KEYWORDS[den] || [den.toLowerCase()]));
      } else {
        hit = f.denominations.some(den => textIncludesAny(text, DENOM_KEYWORDS[den] || [den.toLowerCase()]));
      }
      if (!hit) return false;
    }

    // Worship style (curated only — skip uncurated rather than hiding)
    if (f.worshipStyles.length > 0 && c) {
      const style = (c.worship && c.worship.style || '').toLowerCase();
      if (!f.worshipStyles.some(s => style.includes(s.toLowerCase()))) return false;
    }

    // Size (curated only)
    if (f.sizes.length > 0 && c) {
      if (!f.sizes.includes(c.size || '')) return false;
    }

    // Leaning
    if (f.leaning !== 'any') {
      if (c) {
        if (c.politicalLeaning !== f.leaning) return false;
      } else {
        const leanKw = { conservative: ['conservative','evangelical','fundamentalist'], progressive: ['progressive','liberal','inclusive','lgbt'] };
        if (!textIncludesAny(text, leanKw[f.leaning] || [])) return false;
      }
    }

    // Special flags
    if (f.lgbtq    && c && !c.lgbtqAffirming)  return false;
    if (f.spanish  && c && !c.spanishService)   return false;
    if (f.college  && c && !c.collegeMinistry)  return false;
    if (f.kids     && c && !c.kidsMinistry)     return false;
    if (f.multi    && c && !c.multiethnic)      return false;

    // Min rating
    if (f.minRating && (!place.rating || place.rating < f.minRating)) return false;

    // Open now
    if (f.openNow && (!place.opening_hours || !place.opening_hours.open_now)) return false;

    // Max distance
    if (f.maxDistanceKm) {
      const loc = { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() };
      if (haversineKm(orangeCounty, loc) > f.maxDistanceKm) return false;
    }

    return true;
  }

  function readFilters() {
    const fd = new FormData(document.getElementById('filter-form'));
    return {
      denominations: fd.getAll('denom'),
      worshipStyles:  fd.getAll('worship'),
      sizes:          fd.getAll('size'),
      leaning:        fd.get('leaning') || 'any',
      lgbtq:          !!fd.get('lgbtq'),
      spanish:        !!fd.get('spanish'),
      college:        !!fd.get('college'),
      kids:           !!fd.get('kids'),
      multi:          !!fd.get('multi'),
      minRating:      parseFloat(fd.get('minRating')) || 0,
      openNow:        !!fd.get('openNow'),
      maxDistanceKm:  parseFloat(fd.get('maxDistance')) || 0,
    };
  }

  function applyFilters() {
    const filters = readFilters();
    clearResults();
    let count = 0;
    allPlaces.forEach(place => {
      if (matchesFilters(place, filters)) { addPlace(place); count++; }
    });
    if (countEl) countEl.textContent = `${count} church${count !== 1 ? 'es' : ''} shown`;
  }

  function clearResults() {
    listEl.innerHTML = '';
    markers.forEach(m => m.setMap(null));
    markers.length = 0;
  }

  // ── Load curated churches ─────────────────────────────────────────────────────
  function loadCuratedChurches() {
    if (typeof window.CURATED_CHURCHES === 'undefined') return;
    window.CURATED_CHURCHES.forEach(church => {
      if (seenIds.has(church.id)) return;
      seenIds.add(church.id);
      Object.assign(church, computeDescriptors(church));
      allPlaces.push({
        place_id: church.id,
        name: church.name,
        vicinity: church.address,
        rating: church.rating || null,
        website: church.website,
        inferredDenomination: church.denominationShort,
        _curated: true,
        _church: church,
        geometry: { location: new google.maps.LatLng(church.lat, church.lng) },
        opening_hours: null,
      });
    });
    applyFilters();
  }

  // ── Fetch from Google Places ──────────────────────────────────────────────────
  function fetchChurches() {
    const request = { location: orangeCounty, radius: 40000, keyword: 'church' };
    service.nearbySearch(request, function callback(results, status, pagination) {
      if (status !== google.maps.places.PlacesServiceStatus.OK || !results) return;
      results.forEach(p => {
        if (!p.place_id || seenIds.has(p.place_id)) return;
        seenIds.add(p.place_id);
        service.getDetails(
          { placeId: p.place_id, fields: ['name','place_id','geometry','formatted_address','vicinity','rating','opening_hours','website','types','url'] },
          (detail, st) => {
            if (st !== google.maps.places.PlacesServiceStatus.OK || !detail) return;

            // ── Deduplicate: if a curated entry has the same name, enrich it and skip ──
            const existing = findCuratedByName(detail.name);
            if (existing) {
              existing.rating         = existing.rating || detail.rating;
              existing.place_id       = detail.place_id;
              existing.opening_hours  = detail.opening_hours;
              applyFilters();
              return;
            }

            // New non-curated place — infer denomination from name/address first
            detail.inferredDenomination = inferDenomination(detail);
            detail._websiteContent = null;

            // Attempt website fetch for deeper inference (CORS best-effort)
            if (detail.website) {
              fetch(detail.website, { method: 'GET', mode: 'cors' })
                .then(r => r.text())
                .then(html => {
                  detail._websiteContent = html;
                  detail.inferredDenomination = inferDenomination(detail);
                  allPlaces.push(detail);
                  applyFilters();
                })
                .catch(() => {
                  allPlaces.push(detail);
                  applyFilters();
                });
            } else {
              allPlaces.push(detail);
              applyFilters();
            }
          }
        );
      });
      if (pagination && pagination.hasNextPage) setTimeout(() => pagination.nextPage(), 2000);
    });
  }

  // ── Boot ──────────────────────────────────────────────────────────────────────
  loadCuratedChurches();
  fetchChurches();

  // Wire filter buttons
  document.getElementById('applyFilters').addEventListener('click', applyFilters);
  document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('filter-form').reset();
    applyFilters();
  });

  window.fetchChurches = fetchChurches;
}

window.initMap = initMap;
