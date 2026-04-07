// descriptors.js — Algorithmic derivation of church feature flags
//
// computeDescriptors(church) reads raw data fields (description, mission,
// ministries, worship times, leadership background, etc.) and returns a set
// of boolean flags. These flags are applied to each church object at load
// time in map.js, replacing all manually-set boolean fields.
//
// To change a flag for a specific church, update its text content (e.g. add
// "College Ministry" to the ministries array) — not a hardcoded boolean.

(function (global) {

  // ── Non-English language names used to detect multilingual congregations ──
  const NON_ENGLISH_LANGUAGES = [
    'spanish', 'vietnamese', 'chinese', 'korean', 'thai', 'tagalog',
    'mandarin', 'cantonese', 'japanese', 'arabic', 'farsi', 'persian',
    'portuguese', 'french', 'german', 'russian', 'amharic', 'swahili',
    'haitian creole', 'creole',
  ];

  // Build a single lowercase string from all meaningful text fields.
  // Strings equal to "UNVERIFIED" are excluded (placeholder value).
  function buildCorpus(church) {
    const parts = [
      church.name,
      church.tagline,
      church.mission,
      church.description,
      church.denomination,
      ...(church.affiliation || []),
      ...(church.ministries || []),
      church.worship && church.worship.serviceTime,
      ...(church.worship && church.worship.extraServices || []),
      church.leadership && church.leadership.seniorPastor && church.leadership.seniorPastor.background,
    ];
    return parts
      .filter(p => typeof p === 'string' && p.trim() !== '' && p.trim() !== 'UNVERIFIED')
      .join(' ')
      .toLowerCase();
  }

  function any(text, keywords) {
    return keywords.some(k => text.includes(k));
  }

  // Count how many distinct non-English languages appear in the text.
  function countLanguages(text) {
    return NON_ENGLISH_LANGUAGES.filter(lang => text.includes(lang)).length;
  }

  // ── Descriptor rules ────────────────────────────────────────────────────────

  // Spanish-language or bilingual service offered
  function deriveSpanishService(text) {
    return any(text, [
      'spanish', 'español', 'en español', 'habla español',
      'iglesia', 'hispano', 'latina', 'latino',
    ]);
  }

  // Congregation is intentionally multiethnic / cross-cultural,
  // OR hosts services in 2+ non-English languages
  function deriveMultiethnic(text) {
    const keywordMatch = any(text, [
      'multiethnic', 'multi-ethnic', 'multicultural', 'multi-cultural',
      'racial reconciliation', 'multiracial', 'multi-racial',
      'cross-cultural', 'cross cultural',
      'all nations', 'every nation', 'every ethnicity',
      'multilingual', 'multi-lingual',
      'ethnic diversity', 'racial diversity', 'diverse congregation',
    ]);
    return keywordMatch || countLanguages(text) >= 2;
  }

  // Church publicly identifies as LGBTQ+ affirming
  function deriveLgbtqAffirming(text) {
    return any(text, [
      'open and affirming', 'open & affirming',
      'welcoming and affirming', 'welcoming & affirming',
      'officially open', 'ona congregation', 'ona church',
      'reconciling in christ', 'more light congregation',
      'reconciling ministries', 'all are welcome regardless',
      'affirming congregation',
    ]);
  }

  // Dedicated college-age or young-adults ministry exists
  function deriveCollegeMinistry(text) {
    return any(text, [
      'college ministry', 'college group', 'college & career',
      'college and career', 'campus ministry', 'university ministry',
      'young adults ministry', 'young adult ministry',
      'college students', 'college age', 'college-age',
    ]);
  }

  // Dedicated children's / kids' program exists
  function deriveKidsMinistry(text) {
    return any(text, [
      'kids ministry', "children's ministry", 'kidmin', 'kidsmin',
      'nursery', 'sunday school', "children's program",
      'ekids', 'kids church', 'children and youth',
      'children & youth', 'for children', 'birth through',
      'kindergarten', 'nursery through', 'kids (', 'children (',
    ]);
  }

  // ── Public API ──────────────────────────────────────────────────────────────

  function computeDescriptors(church) {
    const text = buildCorpus(church);
    return {
      spanishService:  deriveSpanishService(text),
      multiethnic:     deriveMultiethnic(text),
      lgbtqAffirming:  deriveLgbtqAffirming(text),
      collegeMinistry: deriveCollegeMinistry(text),
      kidsMinistry:    deriveKidsMinistry(text),
    };
  }

  global.computeDescriptors = computeDescriptors;

})(window);
