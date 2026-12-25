import fs from 'node:fs';

const DATA_BASE = new URL('../data/proverom/', import.meta.url);

let cache = null;

function readData(filename) {
  return JSON.parse(fs.readFileSync(new URL(filename, DATA_BASE), 'utf8'));
}

function norm(value) {
  return String(value ?? '').trim().toLowerCase();
}

function matchesQuery(item, q, fields) {
  if (!q) return true;
  const hay = fields
    .flatMap((fn) => {
      const v = fn(item);
      if (Array.isArray(v)) return v;
      return v == null ? [] : [v];
    })
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

function clampLimit(items, limit) {
  if (limit === undefined || limit === null) return items;
  const n = Number(limit);
  if (!Number.isFinite(n) || n < 0) return items;
  return items.slice(0, Math.floor(n));
}

export function loadCatalog() {
  if (cache) return cache;
  const palettesData = readData('palettes.json');
  const stylesData = readData('styles.json');
  const backgroundsData = readData('backgrounds.json');
  const footersData = readData('footers.json');
  const effectsData = readData('effects.json');
  const svgData = readData('svg-filters.json');
  const fontsData = readData('font-pairings.json');

  const svgFilters = [...svgData.filters, svgData.filmGrain];

  cache = {
    palettes: palettesData.palettes,
    styles: stylesData.styles,
    backgrounds: backgroundsData.backgrounds,
    footers: footersData.footers,
    effects: effectsData.effects,
    effectCategories: effectsData.categories,
    svgFilters,
    fontPairings: fontsData.families,
    counts: {
      palettes: palettesData.palettes.length,
      styles: stylesData.styles.length,
      backgrounds: backgroundsData.backgrounds.length,
      footers: footersData.footers.length,
      effects: effectsData.effects.length,
      effectCategories: effectsData.categories.length,
      svgFilters: svgData.filters.length,
      filmGrain: 1,
      svgFiltersTotal: svgFilters.length,
      fontPairings: fontsData.families.length
    }
  };
  return cache;
}

export function listPalettes({ polarity, query } = {}) {
  const { palettes } = loadCatalog();
  const pol = polarity ? norm(polarity) : null;
  const q = norm(query);
  return palettes.filter((p) => {
    if (pol && norm(p.polarity) !== pol) return false;
    return matchesQuery(p, q, [
      (x) => x.id,
      (x) => x.name,
      (x) => x.refNo,
      (x) => x.mood,
      (x) => x.polarity,
      (x) => x.useCases,
      (x) => x.pairedFonts
    ]);
  });
}

export function getPalette(id) {
  const key = norm(id);
  if (!key) return null;
  return loadCatalog().palettes.find((p) => norm(p.id) === key || norm(p.id) === `farge-${key}`) || null;
}

export function listStyles({ polarity, query } = {}) {
  const { styles } = loadCatalog();
  const pol = polarity ? norm(polarity) : null;
  const q = norm(query);
  return styles.filter((s) => {
    if (pol && norm(s.polarity) !== pol) return false;
    return matchesQuery(s, q, [
      (x) => x.id,
      (x) => x.slug,
      (x) => x.name,
      (x) => x.family,
      (x) => x.polarity,
      (x) => x.useCases,
      (x) => x.pairedFonts,
      (x) => x.pitfalls,
      (x) => x.slopRisk
    ]);
  });
}

export function getStyle(id) {
  const key = norm(id);
  if (!key) return null;
  return loadCatalog().styles.find((s) => norm(s.id) === key || norm(s.slug) === key || norm(s.id) === `stil-${key}`) || null;
}

export function listBackgrounds({ animated, pointer, query } = {}) {
  const { backgrounds } = loadCatalog();
  const q = norm(query);
  return backgrounds.filter((b) => {
    if (animated !== undefined && animated !== null && Boolean(b.animated) !== Boolean(animated)) return false;
    if (pointer !== undefined && pointer !== null && Boolean(b.pointerReactive) !== Boolean(pointer)) return false;
    return matchesQuery(b, q, [
      (x) => x.id,
      (x) => x.name,
      (x) => x.refNo,
      (x) => x.technique,
      (x) => x.mood,
      (x) => x.useCases,
      (x) => x.cleanRoomRecipe
    ]);
  });
}

export function getBackground(id) {
  const key = norm(id);
  if (!key) return null;
  return loadCatalog().backgrounds.find((b) => norm(b.id) === key || norm(b.id) === `bak-${key}`) || null;
}

export function listFooters({ query } = {}) {
  const { footers } = loadCatalog();
  const q = norm(query);
  return footers.filter((f) =>
    matchesQuery(f, q, [
      (x) => x.id,
      (x) => x.name,
      (x) => x.refNo,
      (x) => x.polarity,
      (x) => x.focalPattern,
      (x) => x.useCases,
      (x) => x.typographyRole?.brandFont
    ])
  );
}

export function getFooter(id) {
  const key = norm(id);
  if (!key) return null;
  return loadCatalog().footers.find((f) => norm(f.id) === key || norm(f.id) === `fot-${key}`) || null;
}

export function listEffects({ category, query, limit } = {}) {
  const { effects } = loadCatalog();
  const cat = category ? norm(category) : null;
  const q = norm(query);
  const filtered = effects.filter((e) => {
    if (cat && norm(e.category) !== cat) return false;
    return matchesQuery(e, q, [
      (x) => x.id,
      (x) => x.name,
      (x) => x.category,
      (x) => x.description,
      (x) => x.creativeUse
    ]);
  });
  return clampLimit(filtered, limit);
}

export function getEffect(id) {
  const key = norm(id);
  if (!key) return null;
  return loadCatalog().effects.find((e) => norm(e.id) === key || norm(e.name) === key) || null;
}

export function getEffectCategories() {
  return loadCatalog().effectCategories.map((c) => ({ name: c.name, count: c.count }));
}

export function listSvgFilters() {
  return [...loadCatalog().svgFilters];
}

export function listFontPairings({ category, query } = {}) {
  const { fontPairings } = loadCatalog();
  const cat = category ? norm(category) : null;
  const q = norm(query);
  return fontPairings.filter((f) => {
    if (cat && norm(f.category) !== cat && norm(f.classification) !== cat && norm(f.role) !== cat) return false;
    return matchesQuery(f, q, [
      (x) => x.name,
      (x) => x.classification,
      (x) => x.category,
      (x) => x.role,
      (x) => x.pairedStyleIds,
      (x) => x.pairedFooterIds
    ]);
  });
}

const TYPE_ALIASES = {
  palette: 'palettes',
  palettes: 'palettes',
  style: 'styles',
  styles: 'styles',
  background: 'backgrounds',
  backgrounds: 'backgrounds',
  footer: 'footers',
  footers: 'footers',
  effect: 'effects',
  effects: 'effects',
  shader: 'effects',
  shaders: 'effects',
  svg: 'svgFilters',
  'svg-filter': 'svgFilters',
  'svg-filters': 'svgFilters',
  svgfilter: 'svgFilters',
  svgfilters: 'svgFilters',
  filter: 'svgFilters',
  filters: 'svgFilters',
  font: 'fontPairings',
  fonts: 'fontPairings',
  'font-pairing': 'fontPairings',
  'font-pairings': 'fontPairings',
  fontpairing: 'fontPairings',
  fontpairings: 'fontPairings'
};

export function searchCatalog(query, { type, limit = 10 } = {}) {
  const q = norm(query);
  const bucket = type ? TYPE_ALIASES[norm(type)] || null : null;
  const want = (name) => !bucket || bucket === name;

  const matches = {
    palettes: want('palettes') ? clampLimit(listPalettes({ query: q }), limit) : [],
    styles: want('styles') ? clampLimit(listStyles({ query: q }), limit) : [],
    backgrounds: want('backgrounds') ? clampLimit(listBackgrounds({ query: q }), limit) : [],
    footers: want('footers') ? clampLimit(listFooters({ query: q }), limit) : [],
    effects: want('effects') ? listEffects({ query: q, limit }) : [],
    svgFilters: want('svgFilters')
      ? clampLimit(
          listSvgFilters().filter((f) =>
            matchesQuery(f, q, [
              (x) => x.id,
              (x) => x.name,
              (x) => x.cssToken,
              (x) => x.visualEffect,
              (x) => x.useCases,
              (x) => (x.primitives || []).map((p) => p.primitive)
            ])
          ),
          limit
        )
      : [],
    fontPairings: want('fontPairings') ? clampLimit(listFontPairings({ query: q }), limit) : []
  };

  return { query: String(query ?? ''), matches };
}
