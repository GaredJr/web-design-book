#!/usr/bin/env node
/**
 * design-forge.mjs — Zero-dependency deterministic visual artifact generator.
 * Slashes LLM output tokens for palettes, isometric stages, 3D monument wordmarks,
 * and mosaic paper-card surfaces.
 *
 * Node >= 18, zero external dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/* ─────────────────────────── Color Math (OKLCH ↔ sRGB ↔ WCAG) ─────────────────────────── */

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c) {
  const v = clamp01(c);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function hexToRgb(hex) {
  const clean = String(hex).trim().replace(/^#/, '');
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean.slice(0, 6);
  const num = parseInt(full, 16);
  if (!Number.isFinite(num) || full.length !== 6) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function rgbToHex(r, g, b) {
  const toByte = (x) => Math.round(clamp01(x) * 255).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

// OKLab -> linear sRGB (Björn Ottosson standard matrices)
function oklchToLinearRgb(L, C, Hdeg) {
  const hRad = (Hdeg * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function inGamut(rgb) {
  return rgb[0] >= -0.0005 && rgb[0] <= 1.0005 &&
    rgb[1] >= -0.0005 && rgb[1] <= 1.0005 &&
    rgb[2] >= -0.0005 && rgb[2] <= 1.0005;
}

function oklchToHex(L, C, Hdeg) {
  const H = ((Hdeg % 360) + 360) % 360;
  let cUse = Math.max(0, C);
  let rgb = oklchToLinearRgb(L, cUse, H);
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = cUse;
    for (let i = 0; i < 16; i += 1) {
      const mid = (lo + hi) * 0.5;
      if (inGamut(oklchToLinearRgb(L, mid, H))) lo = mid;
      else hi = mid;
    }
    cUse = lo;
    rgb = oklchToLinearRgb(L, cUse, H);
  }
  return {
    hex: rgbToHex(linearToSrgb(rgb[0]), linearToSrgb(rgb[1]), linearToSrgb(rgb[2])),
    css: `oklch(${L.toFixed(3)} ${cUse.toFixed(3)} ${H.toFixed(1)})`,
    L,
    C: cUse,
    H,
  };
}

function linearRgbToOklch(r, g, b) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const bk = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;

  const C = Math.sqrt(a * a + bk * bk);
  const H = ((Math.atan2(bk, a) * 180) / Math.PI + 360) % 360;
  return { L, C, H };
}

function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex);
  return linearRgbToOklch(srgbToLinear(r), srgbToLinear(g), srgbToLinear(b));
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

function adjustLightnessForContrast(hex, againstHex, minRatio, darkMode) {
  if (contrastRatio(hex, againstHex) >= minRatio) return hex;
  const o = hexToOklch(hex);
  for (let step = 1; step <= 40; step += 1) {
    const nextL = darkMode
      ? Math.min(0.97, o.L + step * 0.015)
      : Math.max(0.12, o.L - step * 0.015);
    const candidate = oklchToHex(nextL, o.C, o.H).hex;
    if (contrastRatio(candidate, againstHex) >= minRatio) return candidate;
  }
  return darkMode ? '#f6f6f9' : '#101216';
}

function shadeHex(hex, deltaL) {
  const o = hexToOklch(hex);
  return oklchToHex(clamp01(o.L + deltaL), Math.max(0, o.C * (deltaL > 0 ? 0.92 : 1.04)), o.H).hex;
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* ──────────────────────────── 1. forgePalette ──────────────────────────── */

const PRESETS = {
  'obsidian-lime': {
    dark: true,
    hue: 122,
    bg: '#08080b',
    surface: '#0f0f13',
    raised: '#17171c',
    ink: '#f6f2ea',
    muted: '#b0aaa0',
    accent: '#c6f24e',
    accentInk: '#0b0e05',
    rule: 'rgba(246, 242, 234, 0.14)',
    ruleStrong: 'rgba(246, 242, 234, 0.26)',
    rampHues: [122, 162, 202, 258, 294, 88],
    rampL: [0.89, 0.77, 0.76, 0.62, 0.69, 0.82],
    rampC: [0.21, 0.16, 0.13, 0.20, 0.19, 0.10],
  },
  'cobalt-print': {
    dark: false,
    hue: 256,
    bg: '#f6f8fc',
    surface: '#ffffff',
    raised: '#ebf0f8',
    ink: '#0d1526',
    muted: '#42516b',
    accent: '#1d4ed8',
    accentInk: '#f8fafc',
    rule: 'rgba(13, 21, 38, 0.12)',
    ruleStrong: 'rgba(13, 21, 38, 0.26)',
    rampHues: [258, 232, 198, 168, 292, 218],
    rampL: [0.49, 0.56, 0.53, 0.50, 0.52, 0.36],
    rampC: [0.22, 0.18, 0.14, 0.13, 0.19, 0.08],
  },
  'acid-graphite': {
    dark: true,
    hue: 128,
    bg: '#0b0e11',
    surface: '#12161b',
    raised: '#1b2128',
    ink: '#f0f5f2',
    muted: '#9eacb4',
    accent: '#a3ff12',
    accentInk: '#091103',
    rule: 'rgba(240, 245, 242, 0.13)',
    ruleStrong: 'rgba(240, 245, 242, 0.25)',
    rampHues: [130, 156, 190, 224, 266, 98],
    rampL: [0.91, 0.80, 0.78, 0.72, 0.68, 0.84],
    rampC: [0.25, 0.18, 0.14, 0.16, 0.18, 0.14],
  },
  'emerald-paper': {
    dark: false,
    hue: 162,
    bg: '#f2f6f4',
    surface: '#fbfdfc',
    raised: '#e4ede9',
    ink: '#0d1d18',
    muted: '#3d564e',
    accent: '#047857',
    accentInk: '#f4fbf8',
    rule: 'rgba(13, 29, 24, 0.13)',
    ruleStrong: 'rgba(13, 29, 24, 0.26)',
    rampHues: [162, 188, 222, 134, 264, 174],
    rampL: [0.49, 0.50, 0.49, 0.52, 0.48, 0.34],
    rampC: [0.14, 0.13, 0.15, 0.15, 0.16, 0.07],
  },
  'ultraviolet-noir': {
    dark: true,
    hue: 288,
    bg: '#09070f',
    surface: '#110e1b',
    raised: '#1a1529',
    ink: '#f5f2fc',
    muted: '#afa5c7',
    accent: '#b48cff',
    accentInk: '#120b22',
    rule: 'rgba(245, 242, 252, 0.14)',
    ruleStrong: 'rgba(245, 242, 252, 0.27)',
    rampHues: [288, 326, 256, 212, 176, 304],
    rampL: [0.74, 0.72, 0.66, 0.76, 0.78, 0.85],
    rampC: [0.19, 0.19, 0.20, 0.15, 0.15, 0.10],
  },
  'botanical-indigo': {
    dark: false,
    hue: 248,
    bg: '#fff9f5',
    surface: '#ffffff',
    raised: '#f4ece6',
    ink: '#1e1a42',
    muted: '#2a6979',
    accent: '#1e1a42',
    accentInk: '#fff9f5',
    rule: 'rgba(30, 26, 66, 0.13)',
    ruleStrong: 'rgba(30, 26, 66, 0.26)',
    rampHex: ['#c5e88c', '#3dc764', '#2a6979', '#1e1a42', '#240f24', '#fff9f5'],
    rampHues: [122, 149, 212, 274, 326, 52],
    rampL: [0.89, 0.73, 0.49, 0.26, 0.20, 0.98],
    rampC: [0.14, 0.19, 0.08, 0.08, 0.06, 0.01],
  },
};

const SURFACE_SCHEMES = {
  minimal: {
    border: (dark) => (dark ? '1px solid rgba(244, 246, 252, 0.10)' : '1px solid rgba(13, 18, 28, 0.10)'),
    rim: (dark) => (dark ? 'inset 0 1px 0 rgba(255, 255, 255, 0.06)' : 'inset 0 1px 0 rgba(255, 255, 255, 0.85)'),
    shadow: (dark) => (dark ? '0 12px 32px rgba(0, 0, 0, 0.35)' : '0 8px 24px rgba(13, 18, 28, 0.06)'),
  },
  editorial: {
    border: (dark) => (dark ? '1px solid rgba(244, 246, 252, 0.14)' : '1px solid rgba(13, 18, 28, 0.14)'),
    rim: () => 'none',
    shadow: () => 'none',
  },
  darkroom: {
    border: (dark) => (dark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(13, 18, 28, 0.12)'),
    rim: (dark) => (dark ? 'inset 0 1px 0 rgba(255, 255, 255, 0.12)' : 'inset 0 1px 0 rgba(255, 255, 255, 0.9)'),
    shadow: (dark) => (dark ? '0 24px 64px rgba(0, 0, 0, 0.58)' : '0 18px 40px rgba(13, 18, 28, 0.10)'),
  },
  hardware: {
    border: (dark) => (dark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(13, 18, 28, 0.18)'),
    rim: (dark) => (dark ? 'inset 0 1px 0 rgba(255, 255, 255, 0.14)' : 'inset 0 1px 0 rgba(255, 255, 255, 0.95)'),
    shadow: (dark) => (dark ? '0 2px 0 rgba(0, 0, 0, 0.7), 0 12px 24px rgba(0, 0, 0, 0.35)' : '0 2px 0 rgba(13, 18, 28, 0.14)'),
  },
  swiss: {
    border: (dark) => (dark ? '1px solid rgba(244, 246, 252, 0.24)' : '1px solid rgba(13, 18, 28, 0.22)'),
    rim: () => 'none',
    shadow: () => 'none',
  },
};

export function forgePalette({ preset = 'obsidian-lime', hue, dark, scheme = 'minimal' } = {}) {
  const base = PRESETS[preset] || PRESETS['obsidian-lime'];
  const effectivePreset = PRESETS[preset] ? preset : 'obsidian-lime';
  const effectiveScheme = SURFACE_SCHEMES[scheme] ? scheme : 'minimal';
  const schemeSpec = SURFACE_SCHEMES[effectiveScheme];
  const isDark = typeof dark === 'boolean' ? dark : base.dark;
  const hasCustomHue = hue !== undefined && hue !== null && Number.isFinite(Number(hue));
  const baseHue = hasCustomHue ? ((Number(hue) % 360) + 360) % 360 : base.hue;

  let bg;
  let surface;
  let raised;
  let ink;
  let muted;
  let accent;
  let accentInk;
  let rule;
  let ruleStrong;
  let ramp;

  if (!hasCustomHue && isDark === base.dark) {
    bg = base.bg;
    surface = base.surface;
    raised = base.raised;
    ink = base.ink;
    muted = base.muted;
    accent = base.accent;
    accentInk = base.accentInk;
    rule = base.rule;
    ruleStrong = base.ruleStrong;
    ramp = Array.isArray(base.rampHex)
      ? base.rampHex.map((hx) => {
          const o = hexToOklch(hx);
          return { hex: hx, css: `oklch(${o.L.toFixed(3)} ${o.C.toFixed(3)} ${o.H.toFixed(1)})`, L: o.L, C: o.C, H: o.H };
        })
      : base.rampHues.map((h, i) => oklchToHex(base.rampL[i], base.rampC[i], h));
  } else {
    const offsets = [0, 36, 78, 134, 186, -34];
    if (isDark) {
      const isWarmHue = baseHue <= 68 || baseHue >= 345;
      const isGoldHue = baseHue >= 35 && baseHue <= 68;
      // Neutral-tint dark grounds on warm hues so unrelated dark sites don't converge on muddy espresso #0b0605
      const bgChroma = isWarmHue ? 0.006 : 0.011;
      bg = oklchToHex(0.13, bgChroma, baseHue).hex;
      surface = oklchToHex(0.17, bgChroma + 0.002, baseHue).hex;
      raised = oklchToHex(0.22, bgChroma + 0.004, baseHue).hex;
      ink = oklchToHex(0.96, 0.008, baseHue).hex;
      muted = oklchToHex(0.75, 0.012, baseHue).hex;
      ramp = offsets.map((off, i) => {
        if (i === 0 && isGoldHue) return oklchToHex(0.77, 0.155, baseHue); // burnished brass/gold, NOT pastel peach
        if (i === 0 && isWarmHue) return oklchToHex(0.66, 0.195, baseHue); // crisp vermilion/crimson, NOT pastel peach
        const lMap = [0.80, 0.75, 0.73, 0.68, 0.73, 0.79];
        const cMap = [0.18, 0.16, 0.15, 0.17, 0.16, 0.12];
        return oklchToHex(lMap[i], cMap[i], baseHue + off);
      });
      accent = ramp[0].hex;
      accentInk = contrastRatio('#0b0c10', accent) >= 4.5 ? '#0b0c10' : '#f8f9fc';
      rule = 'rgba(244, 246, 252, 0.14)';
      ruleStrong = 'rgba(244, 246, 252, 0.27)';
    } else {
      bg = oklchToHex(0.975, 0.008, baseHue).hex;
      surface = '#ffffff';
      raised = oklchToHex(0.935, 0.012, baseHue).hex;
      ink = oklchToHex(0.19, 0.024, baseHue).hex;
      muted = oklchToHex(0.43, 0.028, baseHue).hex;
      ramp = offsets.map((off, i) => {
        const lMap = [0.49, 0.52, 0.50, 0.48, 0.51, 0.36];
        const cMap = [0.19, 0.16, 0.15, 0.16, 0.17, 0.09];
        return oklchToHex(lMap[i], cMap[i], baseHue + off);
      });
      accent = ramp[0].hex;
      accentInk = contrastRatio('#ffffff', accent) >= 4.5 ? '#ffffff' : '#0b0c10';
      rule = 'rgba(13, 18, 28, 0.12)';
      ruleStrong = 'rgba(13, 18, 28, 0.26)';
    }
  }

  // Guarantee WCAG >= 4.5:1 for primary, muted, and dimmed scroll-beat inks
  ink = adjustLightnessForContrast(ink, raised, 4.5, isDark);
  ink = adjustLightnessForContrast(ink, bg, 4.5, isDark);
  muted = adjustLightnessForContrast(muted, raised, 4.5, isDark);
  muted = adjustLightnessForContrast(muted, surface, 4.5, isDark);
  muted = adjustLightnessForContrast(muted, bg, 4.5, isDark);
  let inkDim = adjustLightnessForContrast(muted, raised, 4.5, isDark);
  inkDim = adjustLightnessForContrast(inkDim, surface, 4.5, isDark);
  inkDim = adjustLightnessForContrast(inkDim, bg, 4.5, isDark);
  const invBg = isDark ? '#f6f7f9' : '#0d1115';
  const inkDimInv = adjustLightnessForContrast(
    isDark ? '#4a5565' : '#96a5b5',
    invBg,
    4.5,
    !isDark,
  );
  accentInk = contrastRatio(accentInk, accent) >= 4.5
    ? accentInk
    : (contrastRatio('#0a0b0e', accent) >= contrastRatio('#f8f9fc', accent) ? '#0a0b0e' : '#f8f9fc');

  const paperCard = '#fffdf8';
  const paperInk = '#121216';
  const ledge = isDark ? '0 4px 0 rgba(0, 0, 0, 0.6)' : '0 4px 0 rgba(13, 9, 20, 0.3)';
  const ledgePaper = '0 4px 0 rgba(13, 9, 20, 0.3)';

  const pairs = [
    ['ink / bg', ink, bg],
    ['ink / surface', ink, surface],
    ['ink / raised', ink, raised],
    ['muted / bg', muted, bg],
    ['muted / surface', muted, surface],
    ['muted / raised', muted, raised],
    ['ink-dim / bg', inkDim, bg],
    ['ink-dim / surface', inkDim, surface],
    ['ink-dim-inv / inv-bg', inkDimInv, invBg],
    ['accent-ink / accent', accentInk, accent],
    ['paper-ink / paper-card', paperInk, paperCard],
  ];

  const contrastChecks = pairs.map(([pair, foreground, background]) => {
    const ratio = contrastRatio(foreground, background);
    return { pair, foreground, background, ratio, minRatio: 4.5, pass: ratio >= 4.5 };
  });
  const allPass = contrastChecks.every((c) => c.pass);

  const rampLines = ramp
    .map((stop, i) => `  --ramp-${i + 1}: ${stop.css}; /* ${stop.hex} */\n  --ramp-${i + 1}-hex: ${stop.hex};`)
    .join('\n');

  const css = `/* Generated by tools/design-forge.mjs — preset: ${effectivePreset} (${isDark ? 'dark' : 'light'}, hue: ${Math.round(baseHue)}, scheme: ${effectiveScheme}) */
:root {
  color-scheme: ${isDark ? 'dark' : 'light'};

  /* Surface scheme: ${effectiveScheme} */
  --scheme: ${effectiveScheme};
  --surface-border: ${schemeSpec.border(isDark)};
  --surface-rim: ${schemeSpec.rim(isDark)};
  --surface-shadow: ${schemeSpec.shadow(isDark)};

  /* Canvas & surfaces */
  --bg: ${bg};
  --surface: ${surface};
  --raised: ${raised};
  --inv-bg: ${invBg};
  --paper-card: ${paperCard};
  --paper-ink: ${paperInk};

  /* Inks (WCAG >= 4.5:1 verified, incl. dimmed scroll-beat states) */
  --ink: ${ink};
  --ink-muted: ${muted};
  --ink-dim: ${inkDim};
  --ink-dim-inv: ${inkDimInv};
  --accent: ${accent};
  --accent-ink: ${accentInk};

  /* Hairlines & physical ledge elevation */
  --rule: ${rule};
  --rule-strong: ${ruleStrong};
  --ledge: ${ledge};
  --ledge-paper: ${ledgePaper};

  /* 6-stop OKLCH thematic chapter ramp */
${rampLines}
}
`;

  return {
    preset: effectivePreset,
    scheme: effectiveScheme,
    dark: isDark,
    hue: Math.round(baseHue),
    palette: {
      bg,
      surface,
      raised,
      ink,
      muted,
      inkDim,
      invBg,
      inkDimInv,
      accent,
      accentInk,
      paperCard,
      paperInk,
      scheme: effectiveScheme,
      ramp: ramp.map((r) => r.hex),
    },
    css,
    contrastChecks,
    allPass,
  };
}

/* ─────────────────────────── 2. forgeIsometricStage ─────────────────────────── */

export function forgeIsometricStage({
  layers = ['Entry', 'Router', 'Corpus', 'Tooling'],
  accentHex = '#c6f24e',
  theme = 'dark',
} = {}) {
  const safeLayers = Array.isArray(layers) && layers.length > 0
    ? layers.map((l) => String(l).trim()).filter(Boolean)
    : ['Entry', 'Router', 'Corpus', 'Tooling'];

  const isDark = theme !== 'light';
  const accentOklch = hexToOklch(accentHex);
  const hueStep = safeLayers.length > 1 ? 165 / Math.max(1, safeLayers.length - 1) : 0;

  const layerMeta = safeLayers.map((label, index) => {
    const h = accentOklch.H + index * hueStep;
    const c = Math.max(0.11, Math.min(0.21, accentOklch.C || 0.16));
    const l = isDark ? 0.78 - index * 0.035 : 0.56 - index * 0.03;
    const color = index === 0 ? accentHex : oklchToHex(l, c, h).hex;
    return { index, label, color };
  });

  const width = 620;
  const height = 424;
  const viewBoxX = 120;
  const viewBoxY = 76;
  const uid = `iso-${Math.abs(Math.round(accentOklch.H * 10))}-${safeLayers.length}`;
  const gridStroke = isDark ? 'rgba(246, 242, 234, 0.10)' : 'rgba(13, 21, 38, 0.11)';
  const labelInk = isDark ? '#f6f2ea' : '#0d1526';
  const labelSub = isDark ? '#b5b0a8' : '#42516b';
  const frameStroke = isDark ? 'rgba(246, 242, 234, 0.22)' : 'rgba(13, 21, 38, 0.20)';
  const plateDark = isDark ? '#14161c' : '#e4eaf3';

  // Isometric projection helper (2:1 dimetric feel)
  const originX = 430;
  const basePlateY = 398;
  const stepZ = Math.min(72, Math.max(48, Math.floor(252 / safeLayers.length)));
  const slabW = 148;
  const slabD = 148;
  const slabH = 26;

  function iso(x, y, z) {
    return [
      Math.round((originX + (x - y) * 0.866) * 10) / 10,
      Math.round((basePlateY + (x + y) * 0.44 - z) * 10) / 10,
    ];
  }

  function poly(pts) {
    return pts.map(([x, y]) => `${x},${y}`).join(' ');
  }

  // Draw bottom-to-top so upper plates occlude lower ones naturally
  const drawOrder = [...layerMeta].reverse();
  const wireSegments = [];

  for (let k = 0; k < safeLayers.length - 1; k += 1) {
    const zBot = k * stepZ + slabH;
    const zTop = (k + 1) * stepZ;
    const p1 = iso(-46, -46, zBot);
    const p2 = iso(-46, -46, zTop);
    const q1 = iso(48, 30, zBot);
    const q2 = iso(48, 30, zTop);
    wireSegments.push(
      `<line class="iso-wire" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${layerMeta[k].color}" stroke-width="2" stroke-dasharray="5 5" />`,
      `<line class="iso-wire iso-wire-alt" x1="${q1[0]}" y1="${q1[1]}" x2="${q2[0]}" y2="${q2[1]}" stroke="${layerMeta[k + 1].color}" stroke-width="1.6" stroke-dasharray="4 6" />`,
    );
  }

  const blockGroups = drawOrder.map((layer) => {
    // Index 0 sits on top so Entry/Hero is immediately prominent
    const stackIndex = safeLayers.length - 1 - layer.index;
    const z0 = stackIndex * stepZ;
    const z1 = z0 + slabH;
    const hw = slabW / 2;
    const hd = slabD / 2;

    const topPts = [iso(-hw, -hd, z1), iso(hw, -hd, z1), iso(hw, hd, z1), iso(-hw, hd, z1)];
    const leftPts = [iso(-hw, hd, z1), iso(hw, hd, z1), iso(hw, hd, z0), iso(-hw, hd, z0)];
    const rightPts = [iso(hw, -hd, z1), iso(hw, hd, z1), iso(hw, hd, z0), iso(hw, -hd, z0)];

    // Subtle inset raised module block on top face for architectural detail
    const iw = hw * 0.62;
    const id = hd * 0.54;
    const iz1 = z1 + 10;
    const modTop = [iso(-iw, -id, iz1), iso(iw, -id, iz1), iso(iw, id, iz1), iso(-iw, id, iz1)];
    const modLeft = [iso(-iw, id, iz1), iso(iw, id, iz1), iso(iw, id, z1), iso(-iw, id, z1)];
    const modRight = [iso(iw, -id, iz1), iso(iw, id, iz1), iso(iw, id, z1), iso(iw, -id, z1)];

    // LED ports along the front-left face
    const leds = [0, 1, 2].map((d) => {
      const [lx, ly] = iso(-hw + 22 + d * 22, hd, z0 + slabH * 0.52);
      return `<circle cx="${lx}" cy="${ly}" r="2.6" fill="${d === 0 ? layer.color : (isDark ? 'rgba(255,255,255,0.28)' : 'rgba(13,21,38,0.28)')}" />`;
    }).join('');

    // Crisp side callout alternating left/right
    const onRight = layer.index % 2 === 0;
    const anchor = onRight ? iso(hw, -hd * 0.25, z0 + slabH * 0.65) : iso(-hw, hd * 0.25, z0 + slabH * 0.65);
    const elbowX = onRight ? anchor[0] + 64 : anchor[0] - 64;
    const textX = onRight ? elbowX + 12 : elbowX - 12;
    const textAnchor = onRight ? 'start' : 'end';

    const topFill = shadeHex(layer.color, isDark ? 0.04 : 0.14);
    const leftFill = shadeHex(layer.color, isDark ? -0.26 : -0.10);
    const rightFill = shadeHex(layer.color, isDark ? -0.38 : -0.22);
    const capTop = shadeHex(plateDark, isDark ? 0.08 : -0.02);

    return `  <g class="iso-layer" data-iso-layer="${layer.index}" tabindex="0" role="button" aria-pressed="false" aria-label="${escapeXml(layer.label)} Layer ${layer.index + 1}">
    <polygon points="${poly(leftPts)}" fill="${leftFill}" stroke="${frameStroke}" stroke-width="1" />
    <polygon points="${poly(rightPts)}" fill="${rightFill}" stroke="${frameStroke}" stroke-width="1" />
    <polygon points="${poly(topPts)}" fill="${topFill}" stroke="${frameStroke}" stroke-width="1.2" />
    <polygon points="${poly(modLeft)}" fill="${shadeHex(plateDark, -0.04)}" stroke="${frameStroke}" stroke-width="0.9" />
    <polygon points="${poly(modRight)}" fill="${shadeHex(plateDark, -0.10)}" stroke="${frameStroke}" stroke-width="0.9" />
    <polygon points="${poly(modTop)}" fill="${capTop}" stroke="${layer.color}" stroke-width="1.1" stroke-opacity="0.72" />
    ${leds}
    <polyline points="${anchor[0]},${anchor[1]} ${elbowX},${anchor[1]}" fill="none" stroke="${layer.color}" stroke-width="1.4" stroke-opacity="0.85" />
    <circle cx="${anchor[0]}" cy="${anchor[1]}" r="3" fill="${layer.color}" />
    <text x="${textX}" y="${anchor[1] + 6}" text-anchor="${textAnchor}" font-size="17" font-weight="700" letter-spacing="0.01em" fill="${labelInk}">${escapeXml(layer.label)}</text>
    <text x="${textX}" y="${anchor[1] + 24}" text-anchor="${textAnchor}" font-size="13.5" font-weight="500" fill="${labelSub}">Layer ${layer.index + 1}</text>
  </g>`;
  }).join('\n');

  const shadowCenter = iso(0, 0, -24);

  const svg = `<svg class="iso-stage-svg" data-iso-stage viewBox="${viewBoxX} ${viewBoxY} ${width} ${height}" width="${width}" height="${height}" role="group" aria-label="Interactive isometric stack stage: ${escapeXml(safeLayers.join(', '))}" xmlns="http://www.w3.org/2000/svg">
  <title>Isometric Architecture Stage</title>
  <desc>Interactive stack stage. Hover, focus, or select a layer block to spotlight it.</desc>
  <defs>
    <pattern id="${uid}-grid" width="48" height="24.4" patternUnits="userSpaceOnUse">
      <path d="M24 0 L48 12.2 L24 24.4 L0 12.2 Z" fill="none" stroke="${gridStroke}" stroke-width="1" />
    </pattern>
    <radialGradient id="${uid}-fade" cx="50%" cy="54%" r="48%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
      <stop offset="68%" stop-color="#ffffff" stop-opacity="0.55" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <mask id="${uid}-mask">
      <rect x="${viewBoxX}" y="${viewBoxY}" width="${width}" height="${height}" fill="url(#${uid}-fade)" />
    </mask>
  </defs>
  <rect x="${viewBoxX}" y="${viewBoxY}" width="${width}" height="${height}" fill="url(#${uid}-grid)" mask="url(#${uid}-mask)" />
  <ellipse cx="${shadowCenter[0]}" cy="${shadowCenter[1]}" rx="168" ry="56" fill="${isDark ? 'rgba(0,0,0,0.48)' : 'rgba(13,21,38,0.12)'}" />
  <g class="iso-wires" aria-hidden="true">
    ${wireSegments.join('\n    ')}
  </g>
${blockGroups}
</svg>`;

  const css = `/* Isometric Stage Spotlight CSS */
.iso-stage-svg {
  display: block;
  width: 100%;
  max-width: ${width}px;
  height: auto;
  overflow: visible;
  font-family: inherit;
}
.iso-stage-svg .iso-layer {
  cursor: pointer;
  outline: none;
  transform-box: fill-box;
  transition: opacity 220ms cubic-bezier(0.16, 1, 0.3, 1),
              transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
}
.iso-stage-svg .iso-layer:hover,
.iso-stage-svg .iso-layer:focus-visible {
  transform: translate3d(0, -6px, 0);
}
.iso-stage-svg[data-active-layer] .iso-layer {
  opacity: 0.26;
}
.iso-stage-svg[data-active-layer] .iso-layer.is-active {
  opacity: 1;
  transform: translate3d(0, -8px, 0);
}
.iso-stage-svg[data-active-layer] .iso-wires {
  opacity: 0.25;
  transition: opacity 220ms cubic-bezier(0.16, 1, 0.3, 1);
}
.iso-stage-svg .iso-wire {
  animation: iso-wire-run 1.8s linear infinite;
}
.iso-stage-svg .iso-wire-alt {
  animation-direction: reverse;
  animation-duration: 2.4s;
}
@keyframes iso-wire-run {
  from { stroke-dashoffset: 20; }
  to { stroke-dashoffset: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .iso-stage-svg .iso-wire { animation: none; }
  .iso-stage-svg .iso-layer { transition: none; }
}`;

  const js = `/* Isometric Stage Spotlight Behavior */
(function initIsoStages() {
  document.querySelectorAll('[data-iso-stage]').forEach((stage) => {
    const layers = Array.from(stage.querySelectorAll('[data-iso-layer]'));
    let locked = null;
    const apply = (idx) => {
      if (idx === null) {
        stage.removeAttribute('data-active-layer');
        layers.forEach((el) => {
          el.classList.remove('is-active');
          el.setAttribute('aria-pressed', 'false');
        });
        stage.dispatchEvent(new CustomEvent('iso-stage:change', { detail: { index: null, locked: null } }));
        return;
      }
      stage.setAttribute('data-active-layer', String(idx));
      layers.forEach((el) => {
        const hit = el.getAttribute('data-iso-layer') === String(idx);
        el.classList.toggle('is-active', hit);
        el.setAttribute('aria-pressed', hit && locked === idx ? 'true' : 'false');
      });
      stage.dispatchEvent(new CustomEvent('iso-stage:change', { detail: { index: Number(idx), locked: locked !== null ? Number(locked) : null } }));
    };
    layers.forEach((el) => {
      const idx = el.getAttribute('data-iso-layer');
      el.addEventListener('pointerenter', () => { if (locked === null) apply(idx); });
      el.addEventListener('pointerleave', () => { if (locked === null) apply(null); });
      el.addEventListener('focus', () => apply(idx));
      el.addEventListener('blur', () => apply(locked));
      el.addEventListener('click', () => {
        locked = locked === idx ? null : idx;
        apply(locked);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          locked = locked === idx ? null : idx;
          apply(locked);
        } else if (e.key === 'Escape') {
          locked = null;
          apply(null);
        }
      });
    });
    stage.addEventListener('click', (e) => {
      if (!e.target.closest('[data-iso-layer]')) {
        locked = null;
        apply(null);
      }
    });
  });
})();`;

  return { svg, css, js, layers: layerMeta };
}

/* ─────────────────────────── 2b. Pixel Sprite Matrix Engine ─────────────────────────── */

function renderPixelMatrix(rows, colorMap, offsetX, offsetY, px, extraClass = '') {
  const rects = [];
  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const fill = colorMap[ch];
      if (!fill) continue;
      rects.push(
        `<rect x="${offsetX + c * px}" y="${offsetY + r * px}" width="${px}" height="${px}" fill="${fill}" />`,
      );
    }
  }
  const cls = extraClass ? ` class="${extraClass}"` : '';
  return `<g${cls}>${rects.join('')}</g>`;
}

const PIXEL_SPRITE_DEFS = {
  surveyor: {
    label: 'Surveyor',
    animClass: 'sprite-part-visor',
    body: [
      '..HHHHHH..',
      '.HHHHHHHH.',
      '.HDDDDDDH.',
      '.DSSSSSSD.',
      '.DSSSSSSD.',
      '..SSSSSS..',
      '.BBBBBBBB.',
      '.BCCCCCCB.',
      '.BBBBBBBB.',
      '..PP..PP..',
      '..PP..PP..',
      '..FF..FF..',
    ],
    part: [
      '........AA',
      '........A.',
      '..VVVVVV..',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '........T.',
      '........T.',
      '..........',
      '..........',
    ],
    accentKey: 'V',
  },
  mason: {
    label: 'Mason',
    animClass: 'sprite-part-hammer',
    body: [
      '..HHHHHH..',
      '.HHHHHHHH.',
      '..SSSSSS..',
      '..SEESES..',
      '..SSSSSS..',
      '.BBBBBBBB.',
      '.BWWWWWWB.',
      '.BWWWWWWB.',
      '.BBBBBBBB.',
      '..PP..PP..',
      '..PP..PP..',
      '..FF..FF..',
    ],
    part: [
      '..........',
      '..........',
      '..........',
      '..........',
      '........MM',
      '........MM',
      '.........K',
      '.........K',
      '........K.',
      '..........',
      '..........',
      '..........',
    ],
    accentKey: 'M',
  },
  inspector: {
    label: 'Inspector',
    animClass: 'sprite-part-lamp',
    body: [
      '..CCCCCC..',
      '.CCCCCCCC.',
      '..SSSSSS..',
      '..SEESES..',
      '..SSSSSS..',
      '.BBBBBBBB.',
      '.BBWWWWBB.',
      '.BBBBBBBB.',
      '..BBBBBB..',
      '..PP..PP..',
      '..PP..PP..',
      '..FF..FF..',
    ],
    part: [
      '..........',
      '..........',
      '........LL',
      '.......LLL',
      '........LL',
      '........K.',
      '........K.',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
    ],
    accentKey: 'L',
  },
  builder: {
    label: 'Builder',
    animClass: 'sprite-part-wave',
    body: [
      '..HHHHHH..',
      '.HHHHHHHH.',
      '..SSSSSS..',
      '..SEESES..',
      '..SSSSSS..',
      '.BBBBBBBB.',
      '.BCCCCCCB.',
      '.BBBBBBBB.',
      '..BBBBBB..',
      '..PP..PP..',
      '..PP..PP..',
      '..FF..FF..',
    ],
    part: [
      '..........',
      '.........A',
      '........AA',
      '........AA',
      '........K.',
      '........K.',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
      '..........',
    ],
    accentKey: 'A',
  },
};

const SPRITE_ROLE_ORDER = ['surveyor', 'mason', 'inspector', 'builder'];

function buildSpritePalette(role, accentHex) {
  const accentDark = shadeHex(accentHex, -0.2);
  const roleColors = {
    surveyor: { H: '#3d6bff', C: '#87a6ff', B: '#1d2438', P: '#141926', A: '#64f0c8', V: accentHex },
    mason: { H: accentHex, C: accentDark, B: '#2a2220', P: '#181414', M: accentHex, W: '#fffdf8' },
    inspector: { H: '#20b990', C: '#1d2430', B: '#262f3d', P: '#151b24', L: accentHex, W: '#64f0c8' },
    builder: { H: '#ffb347', C: '#ffe0a3', B: '#2b241d', P: '#171412', A: accentHex },
  };
  const specific = roleColors[role] || roleColors.inspector;
  return {
    H: specific.H,
    C: specific.C,
    B: specific.B,
    P: specific.P,
    D: '#10131b',
    S: '#f2c9a6',
    E: '#11131a',
    F: '#0d0f14',
    K: '#9aa4b2',
    W: specific.W || '#fffdf8',
    T: accentHex,
    A: specific.A || accentHex,
    V: specific.V || accentHex,
    M: specific.M || accentHex,
    L: specific.L || accentHex,
  };
}

/* ─────────────────────────── 2c. forgeConveyorStage ─────────────────────────── */

export function forgeConveyorStage({
  stations = ['Router', 'Forge', 'Lint', 'QA'],
  accentHex = '#c6f24e',
  theme = 'dark',
} = {}) {
  const safeStations = Array.isArray(stations) && stations.length > 0
    ? stations.map((s) => String(s).trim()).filter(Boolean)
    : ['Router', 'Forge', 'Lint', 'QA'];

  const isDark = theme !== 'light';
  const accentOklch = hexToOklch(accentHex);
  const count = safeStations.length;
  const hueStep = count > 1 ? 190 / Math.max(1, count - 1) : 0;

  const width = 1120;
  const height = 420;
  const uid = `conv-${Math.abs(Math.round(accentOklch.H * 10))}-${count}`;

  const leftStart = [112, 134];
  const centerTurn = [560, 316];
  const rightEnd = [1008, 134];

  const leftDx = centerTurn[0] - leftStart[0]; // +448
  const leftDy = centerTurn[1] - leftStart[1]; // +182
  const rightDx = rightEnd[0] - centerTurn[0]; // +448
  const rightDy = rightEnd[1] - centerTurn[1]; // -182

  const lerpPt = (a, b, t) => [
    Math.round((a[0] + (b[0] - a[0]) * t) * 10) / 10,
    Math.round((a[1] + (b[1] - a[1]) * t) * 10) / 10,
  ];
  const poly = (pts) => pts.map(([x, y]) => `${x},${y}`).join(' ');

  // Evenly place stations across the left descending and right ascending arms
  const leftCount = Math.ceil(count / 2);
  const rightCount = count - leftCount;

  const stationMeta = safeStations.map((label, index) => {
    const h = accentOklch.H + index * hueStep;
    const c = Math.max(0.13, Math.min(0.22, accentOklch.C || 0.17));
    const l = isDark ? 0.80 - index * 0.03 : 0.52 - index * 0.025;
    const color = index === 0 ? accentHex : oklchToHex(l, c, h).hex;

    let arm = 'left';
    let u = 0.5;
    if (index < leftCount) {
      arm = 'left';
      u = leftCount === 1
        ? 0.50
        : 0.28 + (index / (leftCount - 1)) * 0.44;
    } else {
      arm = 'right';
      const ri = index - leftCount;
      u = rightCount === 1
        ? 0.50
        : 0.28 + (ri / (rightCount - 1)) * 0.44;
    }
    const [x, y] = arm === 'left'
      ? lerpPt(leftStart, centerTurn, u)
      : lerpPt(centerTurn, rightEnd, u);
    const role = SPRITE_ROLE_ORDER[index % SPRITE_ROLE_ORDER.length];
    return { index, label, color, arm, u: Math.round(u * 1000) / 1000, x, y, role };
  });

  const gridStroke = isDark ? 'rgba(246, 242, 234, 0.09)' : 'rgba(13, 21, 38, 0.10)';
  const trackTop = isDark ? '#181b24' : '#dce3ee';
  const trackEdge = isDark ? '#0e1017' : '#bcc7d8';
  const trackFront = isDark ? '#12151d' : '#c9d3e2';
  const railStroke = isDark ? 'rgba(246, 242, 234, 0.24)' : 'rgba(13, 21, 38, 0.24)';
  const beltDash = isDark ? 'rgba(246, 242, 234, 0.34)' : 'rgba(13, 21, 38, 0.36)';
  const legFill = isDark ? '#161922' : '#c2cce0';
  const labelBg = isDark ? '#0d0f15' : '#ffffff';
  const labelInk = isDark ? '#f6f2ea' : '#0d1526';
  const shadowFill = isDark ? 'rgba(0, 0, 0, 0.44)' : 'rgba(13, 21, 38, 0.12)';

  const halfBelt = 20;
  const deckThick = 18;

  // Build extruded V-track geometry
  const leftDeck = [
    [leftStart[0], leftStart[1] - halfBelt],
    [centerTurn[0], centerTurn[1] - halfBelt],
    [centerTurn[0], centerTurn[1] + halfBelt],
    [leftStart[0], leftStart[1] + halfBelt],
  ];
  const leftSide = [
    [leftStart[0], leftStart[1] + halfBelt],
    [centerTurn[0], centerTurn[1] + halfBelt],
    [centerTurn[0], centerTurn[1] + halfBelt + deckThick],
    [leftStart[0], leftStart[1] + halfBelt + deckThick],
  ];
  const rightDeck = [
    [centerTurn[0], centerTurn[1] - halfBelt],
    [rightEnd[0], rightEnd[1] - halfBelt],
    [rightEnd[0], rightEnd[1] + halfBelt],
    [centerTurn[0], centerTurn[1] + halfBelt],
  ];
  const rightSide = [
    [centerTurn[0], centerTurn[1] + halfBelt],
    [rightEnd[0], rightEnd[1] + halfBelt],
    [rightEnd[0], rightEnd[1] + halfBelt + deckThick],
    [centerTurn[0], centerTurn[1] + halfBelt + deckThick],
  ];

  // Isometric support columns grounding the conveyor to the grid floor
  const supportPts = [
    [leftStart[0] + 18, leftStart[1] + halfBelt + deckThick, 56],
    [lerpPt(leftStart, centerTurn, 0.52)[0], lerpPt(leftStart, centerTurn, 0.52)[1] + halfBelt + deckThick, 40],
    [centerTurn[0], centerTurn[1] + halfBelt + deckThick, 28],
    [lerpPt(centerTurn, rightEnd, 0.48)[0], lerpPt(centerTurn, rightEnd, 0.48)[1] + halfBelt + deckThick, 40],
    [rightEnd[0] - 18, rightEnd[1] + halfBelt + deckThick, 56],
  ];
  const supportsSvg = supportPts.map(([sx, sy, sh]) => {
    const legW = 14;
    return `<g class="conv-support" aria-hidden="true">
      <ellipse cx="${sx}" cy="${sy + sh}" rx="22" ry="8" fill="${shadowFill}" />
      <rect x="${sx - legW / 2}" y="${sy - 2}" width="${legW}" height="${sh}" fill="${legFill}" stroke="${railStroke}" stroke-width="1" />
      <rect x="${sx}" y="${sy - 2}" width="${legW / 2}" height="${sh}" fill="${trackEdge}" />
    </g>`;
  }).join('\n    ');

  // Center junction turntable
  const hubTop = [
    [centerTurn[0], centerTurn[1] - 32],
    [centerTurn[0] + 46, centerTurn[1]],
    [centerTurn[0], centerTurn[1] + 32],
    [centerTurn[0] - 46, centerTurn[1]],
  ];
  const hubLeft = [
    [centerTurn[0] - 46, centerTurn[1]],
    [centerTurn[0], centerTurn[1] + 32],
    [centerTurn[0], centerTurn[1] + 32 + deckThick],
    [centerTurn[0] - 46, centerTurn[1] + deckThick],
  ];
  const hubRight = [
    [centerTurn[0], centerTurn[1] + 32],
    [centerTurn[0] + 46, centerTurn[1]],
    [centerTurn[0] + 46, centerTurn[1] + deckThick],
    [centerTurn[0], centerTurn[1] + 32 + deckThick],
  ];

  // Gliding colored isometric artifact/token cubes on BOTH arms
  function isoCube(cx, cy, color, size = 12) {
    const top = [
      [cx, cy - size * 1.15],
      [cx + size, cy - size * 0.62],
      [cx, cy - size * 0.1],
      [cx - size, cy - size * 0.62],
    ];
    const left = [
      [cx - size, cy - size * 0.62],
      [cx, cy - size * 0.1],
      [cx, cy + size * 0.92],
      [cx - size, cy + size * 0.4],
    ];
    const right = [
      [cx, cy - size * 0.1],
      [cx + size, cy - size * 0.62],
      [cx + size, cy + size * 0.4],
      [cx, cy + size * 0.92],
    ];
    return `<polygon points="${poly(left)}" fill="${shadeHex(color, -0.2)}" stroke="${railStroke}" stroke-width="0.8" />` +
      `<polygon points="${poly(right)}" fill="${shadeHex(color, -0.34)}" stroke="${railStroke}" stroke-width="0.8" />` +
      `<polygon points="${poly(top)}" fill="${shadeHex(color, 0.08)}" stroke="${railStroke}" stroke-width="0.9" />`;
  }

  const cubesLeft = [0, 1, 2].map((i) => {
    const baseColor = stationMeta[i % stationMeta.length].color;
    const anchor = lerpPt(leftStart, centerTurn, 0.5);
    const delay = (i * -2.0).toFixed(2);
    return `<g class="conv-cube conv-cube--left" style="animation-delay:${delay}s">${isoCube(anchor[0], anchor[1] - 4, baseColor, 12)}</g>`;
  }).join('\n    ');

  const cubesRight = [0, 1, 2].map((i) => {
    const baseColor = stationMeta[(i + 1) % stationMeta.length].color;
    const anchor = lerpPt(centerTurn, rightEnd, 0.5);
    const delay = (i * -2.0 - 0.8).toFixed(2);
    return `<g class="conv-cube conv-cube--right" style="animation-delay:${delay}s">${isoCube(anchor[0], anchor[1] - 4, baseColor, 12)}</g>`;
  }).join('\n    ');

  // Isometric plinth helper for pixel-art craft figures
  function drawFigurePlinth(fx, fy, color, role, figIdx) {
    const pw = 28;
    const pd = 13;
    const ph = 14;
    const top = [
      [fx, fy - pd],
      [fx + pw, fy],
      [fx, fy + pd],
      [fx - pw, fy],
    ];
    const left = [
      [fx - pw, fy],
      [fx, fy + pd],
      [fx, fy + pd + ph],
      [fx - pw, fy + ph],
    ];
    const right = [
      [fx, fy + pd],
      [fx + pw, fy],
      [fx + pw, fy + ph],
      [fx, fy + pd + ph],
    ];
    const def = PIXEL_SPRITE_DEFS[role] || PIXEL_SPRITE_DEFS.inspector;
    const pal = buildSpritePalette(role, color);
    const px = 3.5;
    const spriteW = 10 * px;
    const spriteH = 12 * px;
    const sx = Math.round(fx - spriteW / 2);
    const sy = Math.round(fy + 4 - spriteH);
    const delay = (figIdx * -0.45).toFixed(2);

    return `<g class="conv-worker conv-worker--${role}" data-conv-worker="${figIdx}" aria-hidden="true">
      <ellipse cx="${fx}" cy="${fy + pd + ph + 2}" rx="26" ry="9" fill="${shadowFill}" />
      <polygon points="${poly(left)}" fill="${shadeHex(color, -0.28)}" stroke="${railStroke}" stroke-width="0.9" />
      <polygon points="${poly(right)}" fill="${shadeHex(color, -0.4)}" stroke="${railStroke}" stroke-width="0.9" />
      <polygon points="${poly(top)}" fill="${shadeHex(color, 0.04)}" stroke="${color}" stroke-width="1.2" />
      <g class="conv-pixel-fig" shape-rendering="crispEdges">
        ${renderPixelMatrix(def.body, pal, sx, sy, px)}
        ${renderPixelMatrix(def.part, pal, sx, sy, px, `${def.animClass}`)}
      </g>
      <circle cx="${fx + pw - 6}" cy="${fy + 6}" r="2.2" fill="${color}" style="animation-delay:${delay}s" class="conv-status-pulse" />
    </g>`;
  }

  // Station arches + accessible labels + perched pixel workers (4 workers across the line)
  const archAndWorkerGroups = stationMeta.map((st, idx) => {
    const isLeft = st.arm === 'left';
    const archH = 74;
    const spanY = 30;
    const postW = 8;

    // Back pillar sits slightly upper-side of belt, front pillar sits lower-side
    const backBaseX = st.x;
    const backBaseY = st.y - spanY;
    const frontBaseX = st.x;
    const frontBaseY = st.y + spanY;

    const beamX = st.x;
    const beamY = st.y - archH;

    // Label plaque floats cleanly above the arch crossbar with exact visible label
    const pillW = Math.max(82, st.label.length * 11 + 30);
    const pillH = 30;
    const pillX = Math.round(beamX - pillW / 2);
    const pillY = Math.round(beamY - pillH - 16);

    // Position the pixel craft figure on a colored isometric plinth right along the front-outer flank
    const workerX = Math.round(isLeft ? st.x - 56 : st.x + 56);
    const workerY = Math.round(st.y + 44);

    return `  <g class="conv-station" data-conv-station="${idx}" data-conv-label="${escapeXml(st.label)}" role="button" tabindex="0" aria-pressed="false" aria-label="${escapeXml(st.label)}">
    <line x1="${backBaseX}" y1="${backBaseY}" x2="${backBaseX}" y2="${beamY}" stroke="${shadeHex(st.color, -0.25)}" stroke-width="${postW}" stroke-linecap="round" />
    <line x1="${frontBaseX}" y1="${frontBaseY + 12}" x2="${frontBaseX}" y2="${beamY + 18}" stroke="${shadeHex(st.color, -0.14)}" stroke-width="${postW}" stroke-linecap="round" />
    <path class="conv-arch-glow" d="M ${backBaseX - 18} ${beamY + 4} L ${beamX} ${beamY - 8} L ${frontBaseX + 18} ${beamY + 12}" fill="none" stroke="${st.color}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.22" />
    <path d="M ${backBaseX - 18} ${beamY + 4} L ${beamX} ${beamY - 8} L ${frontBaseX + 18} ${beamY + 12}" fill="none" stroke="${st.color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="${beamX}" cy="${beamY - 8}" r="4.5" fill="${st.color}" />
    <line x1="${beamX}" y1="${beamY - 12}" x2="${beamX}" y2="${pillY + pillH}" stroke="${st.color}" stroke-width="1.4" stroke-opacity="0.85" />
    <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="6" fill="${labelBg}" stroke="${st.color}" stroke-width="1.6" />
    <text x="${beamX}" y="${pillY + 20}" text-anchor="middle" font-size="16" font-weight="700" letter-spacing="0.01em" fill="${labelInk}">${escapeXml(st.label)}</text>
    ${drawFigurePlinth(workerX, workerY, st.color, st.role, idx)}
  </g>`;
  });

  // If fewer than 4 stations were passed, ensure we still render 4 pixel craft figures along the line
  const extraWorkers = [];
  if (stationMeta.length < 4) {
    const needed = 4 - stationMeta.length;
    const fillerSlots = [
      [210, 224],
      [402, 314],
      [718, 314],
      [910, 224],
    ];
    for (let k = 0; k < needed; k += 1) {
      const slot = fillerSlots[(stationMeta.length + k) % fillerSlots.length];
      const role = SPRITE_ROLE_ORDER[(stationMeta.length + k) % SPRITE_ROLE_ORDER.length];
      const col = oklchToHex(isDark ? 0.78 : 0.52, 0.16, accentOklch.H + (stationMeta.length + k) * 48).hex;
      extraWorkers.push(drawFigurePlinth(slot[0], slot[1], col, role, stationMeta.length + k));
    }
  }

  // Compute CSS translate deltas for cube keyframes matching the exact conveyor slope
  const lSpanX = Math.round(leftDx * 0.42);
  const lSpanY = Math.round(leftDy * 0.42);
  const rSpanX = Math.round(rightDx * 0.42);
  const rSpanY = Math.round(rightDy * 0.42);

  const svg = `<svg class="conv-stage-svg" data-conv-stage viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="group" aria-label="Interactive isometric conveyor stage: ${escapeXml(safeStations.join(', '))}" xmlns="http://www.w3.org/2000/svg">
  <title>Isometric Conveyor Assembly Stage</title>
  <desc>Animated V-shaped isometric construction conveyor with station arches, gliding artifact cubes, and pixel craft builders.</desc>
  <defs>
    <pattern id="${uid}-grid" width="56" height="28" patternUnits="userSpaceOnUse">
      <path d="M28 0 L56 14 L28 28 L0 14 Z" fill="none" stroke="${gridStroke}" stroke-width="1" />
    </pattern>
    <radialGradient id="${uid}-fade" cx="50%" cy="56%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
      <stop offset="72%" stop-color="#ffffff" stop-opacity="0.52" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <mask id="${uid}-mask">
      <rect x="0" y="0" width="${width}" height="${height}" fill="url(#${uid}-fade)" />
    </mask>
  </defs>
  <rect x="0" y="0" width="${width}" height="${height}" fill="url(#${uid}-grid)" mask="url(#${uid}-mask)" />
  <g class="conv-supports" aria-hidden="true">
    ${supportsSvg}
  </g>
  <g class="conv-track" aria-hidden="true">
    <polygon points="${poly(leftSide)}" fill="${trackFront}" stroke="${railStroke}" stroke-width="1" />
    <polygon points="${poly(rightSide)}" fill="${trackEdge}" stroke="${railStroke}" stroke-width="1" />
    <polygon points="${poly(leftDeck)}" fill="${trackTop}" stroke="${railStroke}" stroke-width="1.2" />
    <polygon points="${poly(rightDeck)}" fill="${trackTop}" stroke="${railStroke}" stroke-width="1.2" />
    <line class="conv-belt-dash" x1="${leftStart[0]}" y1="${leftStart[1]}" x2="${centerTurn[0]}" y2="${centerTurn[1]}" stroke="${beltDash}" stroke-width="3" stroke-dasharray="10 12" />
    <line class="conv-belt-dash" x1="${centerTurn[0]}" y1="${centerTurn[1]}" x2="${rightEnd[0]}" y2="${rightEnd[1]}" stroke="${beltDash}" stroke-width="3" stroke-dasharray="10 12" />
    <line x1="${leftStart[0]}" y1="${leftStart[1] - halfBelt}" x2="${centerTurn[0]}" y2="${centerTurn[1] - halfBelt}" stroke="${accentHex}" stroke-width="2" stroke-opacity="0.65" />
    <line x1="${centerTurn[0]}" y1="${centerTurn[1] - halfBelt}" x2="${rightEnd[0]}" y2="${rightEnd[1] - halfBelt}" stroke="${stationMeta[stationMeta.length - 1].color}" stroke-width="2" stroke-opacity="0.65" />
    <polygon points="${poly(hubLeft)}" fill="${trackFront}" stroke="${railStroke}" stroke-width="1" />
    <polygon points="${poly(hubRight)}" fill="${trackEdge}" stroke="${railStroke}" stroke-width="1" />
    <polygon points="${poly(hubTop)}" fill="${shadeHex(trackTop, isDark ? 0.06 : -0.04)}" stroke="${accentHex}" stroke-width="1.4" stroke-opacity="0.72" />
    <circle cx="${centerTurn[0]}" cy="${centerTurn[1]}" r="8" fill="${accentHex}" fill-opacity="0.22" stroke="${accentHex}" stroke-width="1.6" />
    <circle cx="${centerTurn[0]}" cy="${centerTurn[1]}" r="3" fill="${accentHex}" />
    <ellipse cx="${leftStart[0]}" cy="${leftStart[1]}" rx="12" ry="20" fill="${trackEdge}" stroke="${railStroke}" stroke-width="1.2" />
    <ellipse cx="${rightEnd[0]}" cy="${rightEnd[1]}" rx="12" ry="20" fill="${trackEdge}" stroke="${railStroke}" stroke-width="1.2" />
  </g>
  <g class="conv-cubes" aria-hidden="true">
    ${cubesLeft}
    ${cubesRight}
  </g>
${archAndWorkerGroups.join('\n')}
${extraWorkers.join('\n')}
</svg>`;

  const css = `/* Isometric Conveyor Stage CSS */
.conv-stage-svg {
  display: block;
  width: 100%;
  max-width: ${width}px;
  height: auto;
  overflow: visible;
  font-family: inherit;
}
.conv-stage-svg .conv-belt-dash {
  animation: conv-belt-run 0.9s linear infinite;
}
@keyframes conv-belt-run {
  from { stroke-dashoffset: 22; }
  to { stroke-dashoffset: 0; }
}
.conv-stage-svg .conv-cube {
  will-change: transform, opacity;
}
.conv-stage-svg .conv-cube--left {
  animation: conv-glide-left 6s linear infinite;
}
.conv-stage-svg .conv-cube--right {
  animation: conv-glide-right 6s linear infinite;
}
@keyframes conv-glide-left {
  0% { transform: translate3d(${-lSpanX}px, ${-lSpanY}px, 0); opacity: 0; }
  10% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translate3d(${lSpanX}px, ${lSpanY}px, 0); opacity: 0; }
}
@keyframes conv-glide-right {
  0% { transform: translate3d(${-rSpanX}px, ${-rSpanY}px, 0); opacity: 0; }
  10% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translate3d(${rSpanX}px, ${rSpanY}px, 0); opacity: 0; }
}
.conv-stage-svg .conv-station {
  cursor: pointer;
  outline: none;
  transition: opacity 220ms cubic-bezier(0.16, 1, 0.3, 1);
}
.conv-stage-svg .conv-station:focus-visible rect {
  stroke-width: 2.6;
}
.conv-stage-svg[data-active-station] .conv-station {
  opacity: 0.28;
}
.conv-stage-svg[data-active-station] .conv-station.is-active {
  opacity: 1;
}
.conv-stage-svg .conv-station.is-active .conv-arch-glow {
  opacity: 0.48;
}
.conv-stage-svg .sprite-part-hammer {
  transform-box: fill-box;
  transform-origin: left bottom;
  animation: conv-hammer-bob 1.15s ease-in-out infinite;
}
.conv-stage-svg .sprite-part-visor {
  animation: conv-visor-scan 2.2s ease-in-out infinite;
}
.conv-stage-svg .sprite-part-lamp {
  animation: conv-lamp-pulse 1.8s ease-in-out infinite;
}
.conv-stage-svg .sprite-part-wave {
  transform-box: fill-box;
  transform-origin: left bottom;
  animation: conv-arm-wave 1.5s ease-in-out infinite;
}
.conv-stage-svg .conv-status-pulse {
  animation: conv-lamp-pulse 2s ease-in-out infinite;
}
@keyframes conv-hammer-bob {
  0%, 100% { transform: rotate(0deg) translate3d(0, 0, 0); }
  45% { transform: rotate(20deg) translate3d(2px, 3px, 0); }
  65% { transform: rotate(-6deg) translate3d(0, -1px, 0); }
}
@keyframes conv-visor-scan {
  0%, 100% { opacity: 0.72; transform: translate3d(0, 0, 0); }
  50% { opacity: 1; transform: translate3d(2px, 0, 0); }
}
@keyframes conv-lamp-pulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}
@keyframes conv-arm-wave {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-16deg) translate3d(-1px, -2px, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .conv-stage-svg .conv-belt-dash,
  .conv-stage-svg .conv-cube,
  .conv-stage-svg .conv-cube--left,
  .conv-stage-svg .conv-cube--right,
  .conv-stage-svg .sprite-part-hammer,
  .conv-stage-svg .sprite-part-visor,
  .conv-stage-svg .sprite-part-lamp,
  .conv-stage-svg .sprite-part-wave,
  .conv-stage-svg .conv-status-pulse {
    animation: none;
  }
  .conv-stage-svg .conv-station {
    transition: none;
  }
}`;

  const js = `/* Isometric Conveyor Stage Spotlight Behavior */
(function initConveyorStages() {
  document.querySelectorAll('[data-conv-stage]').forEach((stage) => {
    const stations = Array.from(stage.querySelectorAll('[data-conv-station]'));
    let locked = null;
    const apply = (idx) => {
      if (idx === null) {
        stage.removeAttribute('data-active-station');
        stations.forEach((el) => {
          el.classList.remove('is-active');
          el.setAttribute('aria-pressed', 'false');
        });
        stage.dispatchEvent(new CustomEvent('conveyor-stage:change', {
          detail: { index: null, label: null, locked: null },
        }));
        return;
      }
      let activeLabel = null;
      stage.setAttribute('data-active-station', String(idx));
      stations.forEach((el) => {
        const hit = el.getAttribute('data-conv-station') === String(idx);
        if (hit) activeLabel = el.getAttribute('data-conv-label') || null;
        el.classList.toggle('is-active', hit);
        el.setAttribute('aria-pressed', hit && locked === idx ? 'true' : 'false');
      });
      stage.dispatchEvent(new CustomEvent('conveyor-stage:change', {
        detail: {
          index: Number(idx),
          label: activeLabel,
          locked: locked !== null ? Number(locked) : null,
        },
      }));
    };
    stations.forEach((el) => {
      const idx = el.getAttribute('data-conv-station');
      el.addEventListener('pointerenter', () => { if (locked === null) apply(idx); });
      el.addEventListener('pointerleave', () => { if (locked === null) apply(null); });
      el.addEventListener('focus', () => apply(idx));
      el.addEventListener('blur', () => apply(locked));
      el.addEventListener('click', () => {
        locked = locked === idx ? null : idx;
        apply(locked);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          locked = locked === idx ? null : idx;
          apply(locked);
        } else if (e.key === 'Escape') {
          locked = null;
          apply(null);
        }
      });
    });
    stage.addEventListener('click', (e) => {
      if (!e.target.closest('[data-conv-station]')) {
        locked = null;
        apply(null);
      }
    });
  });
})();`;

  return { svg, css, js, stations: stationMeta };
}

/* ─────────────────────────── 2d. forgeIconKit ─────────────────────────── */

const ICON_BODY_MAP = {
  // Bespoke crisp dot-matrix pixel emblem (NOT a rounded square monogram)
  'brand-matrix': '<rect x="3" y="3" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="10.2" y="3" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="17.4" y="3" width="3.6" height="3.6" fill="currentColor" stroke="none" opacity="0.38" /><rect x="3" y="10.2" width="3.6" height="3.6" fill="currentColor" stroke="none" opacity="0.55" /><rect x="10.2" y="10.2" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="17.4" y="10.2" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="3" y="17.4" width="3.6" height="3.6" fill="currentColor" stroke="none" /><rect x="10.2" y="17.4" width="3.6" height="3.6" fill="currentColor" stroke="none" opacity="0.55" /><rect x="17.4" y="17.4" width="3.6" height="3.6" fill="currentColor" stroke="none" />',
  terminal: '<polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" />',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />',
  check: '<polyline points="20 6 9 17 4 12" />',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 12 12 17 22 12" /><polyline points="2 17 12 22 22 17" />',
  spark: '<path d="M12 2l2.1 6.4L20.5 11l-6.4 2.1L12 19.5l-2.1-6.4L3.5 11l6.4-2.6L12 2z" />',
  shield: '<path d="M12 2l8 3.6v6c0 5-3.4 9.2-8 10.4-4.6-1.2-8-5.4-8-10.4v-6L12 2z" /><polyline points="9 12 11 14 15 10" />',
  filter: '<polygon points="3 4 21 4 14 12.5 14 19 10 21 10 12.5 3 4" />',
  sliders: '<line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />',
  eye: '<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />',
  'arrow-right': '<line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" />',
  'arrow-up': '<line x1="12" y1="19" x2="12" y2="5" /><polyline points="6 11 12 5 18 11" />',
  code: '<polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2" /><rect x="9" y="9" width="6" height="6" /><line x1="9" y1="2" x2="9" y2="5" /><line x1="15" y1="2" x2="15" y2="5" /><line x1="9" y1="19" x2="9" y2="22" /><line x1="15" y1="19" x2="15" y2="22" /><line x1="2" y1="9" x2="5" y2="9" /><line x1="2" y1="15" x2="5" y2="15" /><line x1="19" y1="9" x2="22" y2="9" /><line x1="19" y1="15" x2="22" y2="15" />',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2.5-1 2.5-2.3 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5 0-1.2 1-2.2 2.2-2.2H18a3 3 0 0 0 3-3A7.5 7.5 0 0 0 12 3z" /><circle cx="7.5" cy="10.5" r="1" /><circle cx="10.5" cy="7.5" r="1" /><circle cx="15" cy="7.5" r="1" /><circle cx="7.5" cy="14.5" r="1" />',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />',
  'git-branch': '<line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" />',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />',
};

export function forgeIconKit({ size = 18, strokeWidth = 1.6 } = {}) {
  const safeSize = Math.max(12, Math.min(64, Math.round(Number(size) || 18)));
  const safeStroke = Math.max(1, Math.min(3, Math.round((Number(strokeWidth) || 1.6) * 100) / 100));
  const names = Object.keys(ICON_BODY_MAP);
  const icons = {};

  for (const name of names) {
    icons[name] = `<svg width="${safeSize}" height="${safeSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${safeStroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_BODY_MAP[name]}</svg>`;
  }

  return { size: safeSize, strokeWidth: safeStroke, icons, names };
}

/* ─────────────────────────── 2e. forgePixelSprite ─────────────────────────── */

export function forgePixelSprite({ role = 'inspector', accentHex = '#c6f24e' } = {}) {
  const safeRole = PIXEL_SPRITE_DEFS[role] ? role : 'inspector';
  const def = PIXEL_SPRITE_DEFS[safeRole];
  const pal = buildSpritePalette(safeRole, accentHex);
  const px = 4;
  const cols = 10;
  const rows = 12;
  const width = cols * px;
  const height = rows * px;

  const svg = `<svg class="forge-pixel-sprite forge-pixel-sprite--${safeRole}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  ${renderPixelMatrix(def.body, pal, 0, 0, px, 'forge-sprite-body')}
  ${renderPixelMatrix(def.part, pal, 0, 0, px, def.animClass)}
</svg>`;

  const css = `/* Pixel Craft Sprite CSS (${safeRole}) */
.forge-pixel-sprite {
  display: block;
  overflow: visible;
  image-rendering: pixelated;
  pointer-events: none;
}
.forge-pixel-sprite .sprite-part-hammer {
  transform-box: fill-box;
  transform-origin: left bottom;
  animation: forge-sprite-hammer 1.15s ease-in-out infinite;
}
.forge-pixel-sprite .sprite-part-visor {
  animation: forge-sprite-visor 2.2s ease-in-out infinite;
}
.forge-pixel-sprite .sprite-part-lamp {
  animation: forge-sprite-lamp 1.8s ease-in-out infinite;
}
.forge-pixel-sprite .sprite-part-wave {
  transform-box: fill-box;
  transform-origin: left bottom;
  animation: forge-sprite-wave 1.5s ease-in-out infinite;
}
@keyframes forge-sprite-hammer {
  0%, 100% { transform: rotate(0deg) translate3d(0, 0, 0); }
  45% { transform: rotate(22deg) translate3d(2px, 3px, 0); }
  65% { transform: rotate(-6deg) translate3d(0, -1px, 0); }
}
@keyframes forge-sprite-visor {
  0%, 100% { opacity: 0.72; transform: translate3d(0, 0, 0); }
  50% { opacity: 1; transform: translate3d(2px, 0, 0); }
}
@keyframes forge-sprite-lamp {
  0%, 100% { opacity: 0.52; }
  50% { opacity: 1; }
}
@keyframes forge-sprite-wave {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-16deg) translate3d(-1px, -2px, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .forge-pixel-sprite .sprite-part-hammer,
  .forge-pixel-sprite .sprite-part-visor,
  .forge-pixel-sprite .sprite-part-lamp,
  .forge-pixel-sprite .sprite-part-wave {
    animation: none;
  }
}`;

  return { role: safeRole, svg, css };
}

/* ─────────────────────────── 3. forgeMonumentWordmark ─────────────────────────── */

// Clean 5x5 bitmap glyph font covering A-Z, 0-9, space, and hyphen
const FONT_5X5 = {
  A: ['01110', '10001', '11111', '10001', '10001'],
  B: ['11110', '10001', '11110', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  F: ['11111', '10000', '11110', '10000', '10000'],
  G: ['01111', '10000', '10111', '10001', '01110'],
  H: ['10001', '10001', '11111', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '11110', '10000', '10000'],
  Q: ['01110', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  X: ['10001', '01010', '00100', '01010', '10001'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
  Z: ['11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '11001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00110', '01000', '11111'],
  '3': ['11110', '00001', '01110', '00001', '11110'],
  '4': ['10010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '11110'],
  '6': ['01110', '10000', '11110', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '00100'],
  '8': ['01110', '10001', '01110', '10001', '01110'],
  '9': ['01110', '10001', '01111', '00001', '01110'],
  '-': ['00000', '00000', '11111', '00000', '00000'],
  ' ': ['000', '000', '000', '000', '000'],
};

export function forgeMonumentWordmark({
  text = 'DESIGN',
  fill = '#f6f2ea',
  sideFill = '#222229',
  accentFill = '#c6f24e',
  depth = 8,
  style = 'pixel',
} = {}) {
  const cleanText = String(text || 'DESIGN').toUpperCase().replace(/[^A-Z0-9 -]/g, '') || 'DESIGN';
  const safeStyle = style === 'architectural' ? 'architectural' : 'pixel';
  const safeDepth = Math.max(1, Math.min(24, Math.round(Number(depth) || 8)));

  if (safeStyle === 'architectural') {
    const fontSize = 164;
    const estWidth = Math.max(640, Math.round(cleanText.length * fontSize * 0.72));
    const ext = Math.min(20, Math.max(6, safeDepth * 1.4));
    const padX = 28;
    const padY = 26;
    const width = Math.round(estWidth + padX * 2 + ext);
    const height = Math.round(fontSize + padY * 2 + ext);
    const cx = Math.round(padX + estWidth / 2);
    const baselineY = Math.round(padY + fontSize * 0.82);
    const layers = 4;
    const sideDark = shadeHex(sideFill, -0.05);
    const extrusions = [];
    for (let i = layers; i >= 1; i -= 1) {
      const dx = Math.round((ext / layers) * i * 10) / 10;
      const dy = Math.round((ext / layers) * i * 0.82 * 10) / 10;
      const fillStop = i === layers ? sideDark : sideFill;
      extrusions.push(
        `<text x="${cx + dx}" y="${baselineY + dy}" text-anchor="middle" font-family="var(--font-display), 'Sora', 'Archivo', sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="-0.04em" fill="${fillStop}">${escapeXml(cleanText)}</text>`,
      );
    }
    const accentBarW = Math.round(Math.min(140, estWidth * 0.14));
    const accentBarX = Math.round(cx - accentBarW / 2);
    const accentBarY = Math.round(height - padY + 2);
    const svg = `<svg class="monument-wordmark monument-wordmark--architectural" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(cleanText)}" preserveAspectRatio="xMidYMid meet" shape-rendering="geometricPrecision" xmlns="http://www.w3.org/2000/svg">
  <title>${escapeXml(cleanText)}</title>
  <g class="monument-extrusion" aria-hidden="true">
    ${extrusions.join('\n    ')}
  </g>
  <text x="${cx}" y="${baselineY}" text-anchor="middle" font-family="var(--font-display), 'Sora', 'Archivo', sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="-0.04em" fill="${fill}">${escapeXml(cleanText)}</text>
  <rect x="${accentBarX}" y="${accentBarY - 6}" width="${accentBarW}" height="6" rx="2" fill="${accentFill}" aria-hidden="true" />
</svg>`;
    return { svg, width, height, style: safeStyle };
  }

  const cell = 24;
  const gap = 1;
  const pad = 16;
  const extX = safeDepth * 2;
  const extY = safeDepth * 1.65;

  const pixels = [];
  let cursorX = 0;

  for (let ci = 0; ci < cleanText.length; ci += 1) {
    const ch = cleanText[ci];
    const glyph = FONT_5X5[ch] || FONT_5X5[' '];
    const gw = glyph[0].length;
    for (let row = 0; row < glyph.length; row += 1) {
      for (let col = 0; col < gw; col += 1) {
        if (glyph[row][col] === '1') {
          pixels.push({
            gx: cursorX + col,
            gy: row,
            isAccent: row === 0 && (ci === cleanText.length - 1 || ch === '-'),
          });
        }
      }
    }
    cursorX += gw + gap;
  }

  const totalCols = Math.max(1, cursorX - gap);
  const rows = 5;
  const width = Math.round(pad * 2 + totalCols * cell + extX);
  const height = Math.round(pad * 2 + rows * cell + extY);
  const bottomSideFill = shadeHex(sideFill, -0.07);
  const accentSide = shadeHex(accentFill, -0.24);
  const accentBottom = shadeHex(accentFill, -0.34);

  // Sort back-to-front so extrusion sides stack cleanly with no seam glitch
  pixels.sort((a, b) => (b.gx - a.gx) || (b.gy - a.gy));

  const rightFaces = [];
  const bottomFaces = [];
  const frontFaces = [];

  for (const px of pixels) {
    const x = pad + px.gx * cell;
    const y = pad + px.gy * cell;
    const s = cell;
    const rFill = px.isAccent ? accentSide : sideFill;
    const bFill = px.isAccent ? accentBottom : bottomSideFill;
    const fFill = px.isAccent ? accentFill : fill;

    rightFaces.push(
      `<polygon points="${x + s},${y} ${x + s + extX},${y + extY} ${x + s + extX},${y + s + extY} ${x + s},${y + s}" fill="${rFill}" />`,
    );
    bottomFaces.push(
      `<polygon points="${x},${y + s} ${x + s},${y + s} ${x + s + extX},${y + s + extY} ${x + extX},${y + s + extY}" fill="${bFill}" />`,
    );
    frontFaces.push(
      `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${fFill}" />`,
    );
  }

  // Draw right/bottom extrusions first, then front faces last for razor-sharp pixel typography
  const svg = `<svg class="monument-wordmark" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(cleanText)}" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
  <title>${escapeXml(cleanText)}</title>
  <g class="monument-extrusion-bottom">
    ${bottomFaces.join('\n    ')}
  </g>
  <g class="monument-extrusion-right">
    ${rightFaces.join('\n    ')}
  </g>
  <g class="monument-front">
    ${frontFaces.join('\n    ')}
  </g>
</svg>`;

  return { svg, width, height, style: 'pixel' };
}

/* ─────────────────────────── 4. forgeMosaicSurface ─────────────────────────── */

function mulberry32(seed) {
  let a = (Number(seed) || 7) >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function forgeMosaicSurface({ colorToken = '#c6f24e', seed = 7 } = {}) {
  const token = String(colorToken || '#c6f24e').trim();
  const rng = mulberry32(seed);
  const cols = 12;
  const rows = 4;

  // Build deterministic CSS color-mix() pixel-mosaic blocks (no SVG/image bloat)
  const tileRects = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const roll = rng();
      if (roll < 0.42) continue;
      const pct = roll > 0.84 ? 22 : roll > 0.65 ? 14 : 8;
      const px = cols > 1 ? Math.round((c / (cols - 1)) * 1000) / 10 : 0;
      const py = rows > 1 ? Math.round((r / (rows - 1)) * 1000) / 10 : 0;
      tileRects.push(
        `linear-gradient(color-mix(in oklch, ${token} ${pct}%, transparent), color-mix(in oklch, ${token} ${pct}%, transparent)) ${px}% ${py}% / 8.4% 25.2% no-repeat`,
      );
    }
  }

  const mosaicBg = tileRects.length > 0
    ? tileRects.join(',\n    ')
    : `linear-gradient(color-mix(in oklch, ${token} 12%, transparent), color-mix(in oklch, ${token} 12%, transparent))`;

  const css = `/* Generated by tools/design-forge.mjs — mosaic seed: ${Number(seed) || 7} */
.forge-mosaic-band {
  position: relative;
  overflow: hidden;
  padding-block: clamp(4.5rem, 8vw, 7.5rem);
  padding-inline: 0;
  background:
    ${mosaicBg};
  background-color: color-mix(in oklch, ${token} 6%, var(--bg, #08080b));
  border-top: 1px solid color-mix(in oklch, ${token} 28%, transparent);
  border-bottom: 1px solid color-mix(in oklch, ${token} 28%, transparent);
}

.forge-paper-card {
  position: relative;
  background: #fffdf8;
  color: #121216;
  border: 1.5px solid rgba(13, 9, 20, 0.22);
  border-radius: 6px;
  padding: 1.25rem 1.5rem;
  box-shadow: 0 4px 0 rgba(13, 9, 20, 0.3);
  font-variant-numeric: tabular-nums;
}

.forge-paper-card__rule {
  height: 1px;
  border: 0;
  margin: 0.85rem 0;
  background: rgba(13, 9, 20, 0.14);
}

.forge-wire {
  fill: none;
  stroke: ${token};
  stroke-width: 2;
  stroke-dasharray: 6 6;
  animation: forge-wire-run 1.4s linear infinite;
}

@keyframes forge-wire-run {
  from { stroke-dashoffset: 24; }
  to { stroke-dashoffset: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .forge-wire { animation: none; }
}`;

  const htmlSnippet = `<section class="forge-mosaic-band">
  <div class="container">
    <article class="forge-paper-card">
      <h3>Artifact Proof</h3>
      <hr class="forge-paper-card__rule" />
      <p>Replace this slot with concrete before/after metrics, logs, or PASS/FAIL output.</p>
    </article>
  </div>
</section>`;

  return { css, htmlSnippet };
}

/* ─────────────────────────── 5. forgeTypeScale ─────────────────────────── */

const FONT_PAIRINGS = {
  'neo-grotesque': {
    label: 'Neo-Grotesque Clean',
    display: { name: 'Inter', weights: '400;500;600;700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'Inter', weights: '400;500;600;700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'JetBrains Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'google-sans-clean': {
    label: 'Google Sans Clean',
    display: { name: 'DM Sans', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'DM Sans', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'JetBrains Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'technical-precision': {
    label: 'Technical Precision',
    display: { name: 'Sora', weights: '600;700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'Plus Jakarta Sans', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'IBM Plex Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'swiss-architectural': {
    label: 'Swiss Architectural',
    display: { name: 'Archivo', weights: '600;700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'Archivo', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'IBM Plex Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'editorial-grotesque': {
    label: 'Editorial Grotesque',
    heroScale: 0.76,
    display: { name: 'Syne', weights: '700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'Plus Jakarta Sans', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'JetBrains Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'humanist-editorial': {
    label: 'Humanist Editorial',
    heroScale: 0.94,
    display: { name: 'Fraunces', weights: '600;700;800', fallback: 'Georgia, serif' },
    body: { name: 'DM Sans', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'JetBrains Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'geometric-studio': {
    label: 'Geometric Studio',
    display: { name: 'Manrope', weights: '600;700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'Manrope', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'JetBrains Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
  'display-contrast': {
    label: 'Display Contrast',
    heroScale: 0.90,
    display: { name: 'Bricolage Grotesque', weights: '700;800', fallback: 'system-ui, -apple-system, sans-serif' },
    body: { name: 'DM Sans', weights: '400;500;600;700', fallback: 'system-ui, -apple-system, sans-serif' },
    mono: { name: 'IBM Plex Mono', weights: '400;500', fallback: 'ui-monospace, monospace' },
  },
};

const TYPE_SCALES = {
  balanced: {
    meta: 'clamp(0.875rem, 0.84rem + 0.12vw, 0.9375rem)',
    ui: 'clamp(0.9375rem, 0.9rem + 0.15vw, 1.03125rem)',
    body: 'clamp(1.0625rem, 1rem + 0.28vw, 1.21875rem)',
    lead: 'clamp(1.1875rem, 1.08rem + 0.45vw, 1.4375rem)',
    h3: 'clamp(1.375rem, 1.2rem + 0.8vw, 1.875rem)',
    h2: 'clamp(2.125rem, 1.65rem + 2.1vw, 3.375rem)',
    hero: 'clamp(3rem, 2.1rem + 4vw, 5.25rem)',
  },
  editorial: {
    meta: 'clamp(0.875rem, 0.84rem + 0.12vw, 0.9375rem)',
    ui: 'clamp(0.96875rem, 0.93rem + 0.16vw, 1.0625rem)',
    body: 'clamp(1.125rem, 1.05rem + 0.3vw, 1.28125rem)',
    lead: 'clamp(1.25rem, 1.12rem + 0.52vw, 1.5625rem)',
    h3: 'clamp(1.5rem, 1.28rem + 0.95vw, 2.125rem)',
    h2: 'clamp(2.25rem, 1.7rem + 2.4vw, 3.75rem)',
    hero: 'clamp(3.25rem, 2.15rem + 4.6vw, 5.75rem)',
  },
  compact: {
    meta: 'clamp(0.8125rem, 0.79rem + 0.09vw, 0.875rem)',
    ui: 'clamp(0.90625rem, 0.88rem + 0.11vw, 0.96875rem)',
    body: 'clamp(0.96875rem, 0.93rem + 0.16vw, 1.0625rem)',
    lead: 'clamp(1.0625rem, 1rem + 0.25vw, 1.21875rem)',
    h3: 'clamp(1.25rem, 1.12rem + 0.55vw, 1.5625rem)',
    h2: 'clamp(1.625rem, 1.35rem + 1.15vw, 2.25rem)',
    hero: 'clamp(2.25rem, 1.75rem + 2.2vw, 3.25rem)',
  },
};

function buildGoogleFontsHref(pair) {
  const map = new Map();
  for (const spec of [pair.display, pair.body, pair.mono]) {
    const key = spec.name;
    const weights = spec.weights.split(';').map((w) => w.trim()).filter(Boolean);
    if (!map.has(key)) map.set(key, new Set());
    for (const w of weights) map.get(key).add(w);
  }
  const params = [];
  for (const [name, set] of map.entries()) {
    const sorted = Array.from(set).sort((a, b) => Number(a) - Number(b));
    const encoded = encodeURIComponent(name).replace(/%20/g, '+');
    params.push(`family=${encoded}:wght@${sorted.join(';')}`);
  }
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

function scaleClampValue(clampStr, mult = 1) {
  if (!mult || Math.abs(mult - 1) < 0.001) return clampStr;
  return String(clampStr).replace(/([0-9]*\.?[0-9]+)(rem|vw)/g, (_, n, unit) => `${(Number.parseFloat(n) * mult).toFixed(3).replace(/\.?0+$/, '')}${unit}`);
}

export function forgeTypeScale({ pairing = 'neo-grotesque', density = 'balanced' } = {}) {
  const effectivePairing = FONT_PAIRINGS[pairing] ? pairing : 'neo-grotesque';
  const effectiveDensity = TYPE_SCALES[density] ? density : 'balanced';
  const pair = FONT_PAIRINGS[effectivePairing];
  const baseScale = TYPE_SCALES[effectiveDensity];
  const heroScale = typeof pair.heroScale === 'number' ? pair.heroScale : 1;
  const scale = { ...baseScale, hero: scaleClampValue(baseScale.hero, heroScale) };
  const googleFontsHref = buildGoogleFontsHref(pair);
  const googleFontsHtml = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${googleFontsHref}" rel="stylesheet" />`;

  const css = `/* Generated by tools/design-forge.mjs — type-scale: ${effectivePairing} (${effectiveDensity}) */
:root {
  --font-display: "${pair.display.name}", ${pair.display.fallback};
  --font-body: "${pair.body.name}", ${pair.body.fallback};
  --font-mono: "${pair.mono.name}", ${pair.mono.fallback};

  /* 7-step fluid readability scale (floor >= 13px compact / 14px balanced+) */
  --text-meta: ${scale.meta};
  --text-ui: ${scale.ui};
  --text-body: ${scale.body};
  --text-lead: ${scale.lead};
  --text-h3: ${scale.h3};
  --text-h2: ${scale.h2};
  --text-hero: ${scale.hero};
}

body {
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 400;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1, h2, h3, .font-display {
  font-family: var(--font-display);
  text-wrap: balance;
}

h1, h2 {
  overflow-wrap: break-word;
  max-width: 100%;
}

.metric-val, .kpi-val, .ledger-figure {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

h1 {
  font-size: var(--text-hero);
  line-height: 0.98;
  letter-spacing: -0.04em;
  font-weight: 800;
}

h2 {
  font-size: var(--text-h2);
  line-height: 1.05;
  letter-spacing: -0.032em;
  font-weight: 700;
}

h3 {
  font-size: var(--text-h3);
  line-height: 1.15;
  letter-spacing: -0.022em;
  font-weight: 700;
}

p {
  max-width: 60ch;
  text-wrap: pretty;
}

code, pre, .mono {
  font-family: var(--font-mono);
}

.tnum {
  font-variant-numeric: tabular-nums;
}
`;

  return {
    pairing: effectivePairing,
    density: effectiveDensity,
    fonts: pair,
    scale,
    googleFontsHref,
    googleFontsHtml,
    css,
  };
}

/* ─────────────────────────── 6. forgeLayoutRhythm ─────────────────────────── */

export function forgeLayoutRhythm({
  maxWidth = 1200,
  navHeight = 72,
  rhythm = 'spacious',
} = {}) {
  const safeMaxW = Math.max(880, Math.min(1600, Math.round(Number(maxWidth) || 1200)));
  const safeNavH = Math.max(56, Math.min(96, Math.round(Number(navHeight) || 72)));
  const safeRhythm = ['spacious', 'balanced', 'tight'].includes(rhythm) ? rhythm : 'spacious';

  const css = `/* Generated by tools/design-forge.mjs — layout rhythm: ${safeRhythm} */
:root {
  --container-max: ${safeMaxW}px;
  --nav-h: ${safeNavH}px;
  --dock-clearance: 5.5rem;
  --gutter: clamp(1.25rem, 4vw, 3.25rem);
  --band-py-spacious: clamp(5rem, 8.5vw, 8.5rem);
  --band-py-balanced: clamp(4rem, 7vw, 6.5rem);
  --band-py-tight: clamp(3rem, 5vw, 4.5rem);
}

[id] {
  scroll-margin-top: calc(var(--nav-h) + 2rem);
}

.container {
  width: 100%;
  max-width: min(var(--container-max), 100%);
  margin-inline: auto;
  padding-inline: var(--gutter);
}

.band--spacious {
  padding-block: var(--band-py-spacious);
  padding-inline: 0;
}

.band--balanced {
  padding-block: var(--band-py-balanced);
  padding-inline: 0;
}

.band--tight {
  padding-block: var(--band-py-tight);
  padding-inline: 0;
}

.hero-fold {
  position: relative;
  padding-block: clamp(1.75rem, 4vw, 3.25rem);
}

@media (min-width: 981px) {
  .hero-fold {
    min-height: calc(100svh - var(--nav-h));
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
}

.has-bottom-dock .hero-fold {
  padding-bottom: calc(var(--dock-clearance) + 1rem);
}

@media (min-width: 981px) and (max-height: 860px) {
  .hero-fold {
    padding-block: clamp(1.25rem, 2.5vw, 2.25rem);
  }
  .has-bottom-dock .hero-fold {
    padding-bottom: calc(var(--dock-clearance) + 0.5rem);
  }
}

.split-55-45 {
  display: grid;
  grid-template-columns: minmax(0, 1.22fr) minmax(0, 1fr);
  gap: clamp(2rem, 4.5vw, 4rem);
  align-items: start;
}

.split-60-40 {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: clamp(2rem, 4.5vw, 4rem);
  align-items: start;
}

.split-40-60 {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: clamp(2rem, 4.5vw, 4rem);
  align-items: start;
}

.cta-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(1.5rem, 4vw, 3.5rem);
}

button,
.btn,
[role="button"] {
  min-height: 44px;
}

.split-55-45 > *,
.split-60-40 > *,
.split-40-60 > *,
.cta-grid > * {
  min-width: 0;
}

@media (max-width: 980px) {
  .split-55-45,
  .split-60-40,
  .split-40-60 {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 820px) {
  .cta-grid {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
  }
}
`;

  return {
    maxWidth: safeMaxW,
    navHeight: safeNavH,
    rhythm: safeRhythm,
    css,
  };
}

/* ─────────────────────────── 7. forgeFoundationBundle ─────────────────────────── */

export function forgeFoundationBundle({
  preset = 'obsidian-lime',
  hue,
  dark,
  scheme = 'minimal',
  pairing = 'neo-grotesque',
  density = 'balanced',
  maxWidth = 1200,
  navHeight = 72,
  rhythm = 'spacious',
} = {}) {
  const pal = forgePalette({ preset, hue, dark, scheme });
  const type = forgeTypeScale({ pairing, density });
  const layout = forgeLayoutRhythm({ maxWidth, navHeight, rhythm });

  return {
    preset: pal.preset,
    scheme: pal.scheme,
    dark: pal.dark,
    hue: pal.hue,
    pairing: type.pairing,
    density: type.density,
    rhythm: layout.rhythm,
    googleFontsHref: type.googleFontsHref,
    googleFontsHtml: type.googleFontsHtml,
    palette: pal.palette,
    contrastChecks: pal.contrastChecks,
    allPass: pal.allPass,
    fonts: type.fonts,
    scale: type.scale,
    css: `${pal.css}\n${type.css}\n${layout.css}`,
  };
}

/* ─────────────────────────── 8. forgeBriefBlueprint (v7.0) ─────────────────────────── */

function hashSeed(input) {
  let h = 2166136261;
  const s = String(input || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function forgeBriefBlueprint({
  archetype = 'marketing',
  domain = '',
  seed = 1,
} = {}) {
  const cleanArch = String(archetype || 'marketing').trim().toLowerCase();
  const cleanDomain = String(domain || '').trim();
  const h = hashSeed(`${cleanArch}|${cleanDomain.toLowerCase()}|${seed}`);

  const isDevSoftware = /\b(cli|dev|devtool|developer|saas|dashboard|api|infra|compiler|database|build|code|tool|terminal|sdk|kernel|ebpf|cloud|ci|observability)\b/i.test(`${cleanArch} ${cleanDomain}`);
  const isHardware = /\b(hardware|audio|synth|synthesizer|camera|lens|speaker|amp|preamp|dac|turntable|watch|physical|industrial)\b/i.test(`${cleanArch} ${cleanDomain}`);
  const isPlayful = /\b(toy|game|craft|pixel|workshop|indie|zine|playful)\b/i.test(cleanDomain);

  const territories = isPlayful
    ? ['Color-Block Graphic', 'Isometric Craft Workshop', 'Swiss Poster']
    : ['Swiss Poster', 'Editorial Monograph', 'Darkroom Specular', 'Matte Industrial', 'Color-Block Graphic', 'Architectural Ledger'];
  const territory = territories[h % territories.length];

  const navOptions = [
    'Split Masthead (brand left, hairline index right, no pills)',
    'Corner-Pinned Typographic Chrome (plain links, zero pill chips)',
    'Vertical Index Rail (left edge section rail on desktop, clean top strip on mobile)',
    'Bottom Command Dock (crisp inline icons on every link + 5.5rem hero clearance)',
    'Icon Toolbar (compact labeled icon actions on hairline rule)',
  ];
  const navArchitecture = navOptions[(h >>> 3) % navOptions.length];

  let demoMedium;
  if (isDevSoftware) {
    demoMedium = {
      kind: 'Real Interactive DOM Workbench + HiDPI 2D Canvas Simulation',
      engines: ['live-dom-workbench', 'canvas-viz-stage'],
      guidance: 'Build real clickable/filterable DOM rows, expandable diff hunks, and keyboard nav — or a crisp HiDPI <canvas> timeline/flamegraph. Never fake demos with boxed <svg><rect> flowcharts or bolted-on synth knobs.',
    };
  } else if (isHardware) {
    demoMedium = {
      kind: 'Tactile Physical Controls + Studio Visual / WebGL Light Field',
      engines: ['tactile-spring-controls', 'webgl-light-field'],
      guidance: 'Drive optical lighting, acoustic response, or material state with domain-native physical controls grounded beside realistic imagery.',
    };
  } else {
    demoMedium = {
      kind: 'Full-Bleed Visual / WebGL Light Field + Kinetic Scroll Stage',
      engines: ['webgl-light-field', 'kinetic-scroll-stage'],
      guidance: 'Lead with atmospheric lighting, bespoke photography, or monumental typography with scroll-linked depth transitions.',
    };
  }

  const chapterDecks = [
    [
      'Full-bleed editorial hero with single focal artifact above fold',
      'Edge-to-edge interactive proof workbench (same polarity or full-bleed dark chapter)',
      'Hairline full-width benchmark/spec ledger with >= 3:1 data bars',
      'Asymmetric single-split detail view (only 1 left-heading + right-block band)',
      'Centered monumental closing statement with inline install/action row',
    ],
    [
      'Asymmetric poster hero with dominant visual anchor extending to edge',
      'Sticky scroll-linked narrative stage using WCAG >= 4.5:1 --ink-dim beats',
      'Horizontal interactive comparison strip or real tabbed DOM inspector',
      'Poster-scale numeric metric wall (tabular-nums, single-mention rule)',
      'Full-bleed hairline closing strip with minimal 1-line footer',
    ],
    [
      'Split masthead hero paired with live HiDPI <canvas> centerpiece',
      'Full-bleed inverted tonal band housing real interactive DOM workbench',
      'Open editorial proof wall with borderless typography and zero dark widget boxes',
      'Interactive specimen / scenario matrix with sliding translate3d indicator',
      'Balanced 2-column closing band (noEmptyHalfRow) and quiet utility footer',
    ],
  ];
  const chapters = chapterDecks[(h >>> 6) % chapterDecks.length];

  const pairings = ['technical-precision', 'swiss-architectural', 'editorial-grotesque', 'humanist-editorial', 'geometric-studio', 'display-contrast', 'google-sans-clean'];
  const pairing = pairings[(h >>> 9) % pairings.length];

  // Safe fresh hues excluding beige/terracotta (15-45) and pale-mint cyan dev cliché (180-205)
  const freshHues = [14, 62, 134, 154, 214, 236, 264, 322];
  const hue = freshHues[(h >>> 12) % freshHues.length];
  const polarity = territory === 'Darkroom Specular' ? 'dark' : ((h >>> 15) % 2 === 0 ? 'light' : 'dark');
  const closingOptions = [
    'Full-width typographic index with direct links and quiet colophon',
    'Single-line command/action ribbon without 3-tab dark widget boxes',
    'Balanced 2-column inquiry or allocation sheet (noEmptyHalfRow)',
    'Calm editorial closing statement with inline metadata strip',
  ];
  const closingPattern = closingOptions[(h >>> 17) % closingOptions.length];
  const schemeMap = {
    'Swiss Poster': 'swiss',
    'Editorial Monograph': 'editorial',
    'Darkroom Specular': 'darkroom',
    'Matte Industrial': 'hardware',
    'Color-Block Graphic': 'minimal',
    'Architectural Ledger': 'editorial',
    'Isometric Craft Workshop': 'hardware',
  };
  const scheme = schemeMap[territory] || 'minimal';

  const bans = [
    'Stock [logo | 3 links | dark CTA] topbar and 2-letter monogram boxes',
    'Toy inline <svg> <rect>+arrow flowcharts or flat cyan lane bars as product demos',
    'Warm-beige/terracotta (#f4f0e6/#a82d18) uniform, dark-espresso/pastel-peach clones (#0b0605/#ffb199), and Space Grotesk + italic Instrument Serif',
    'Stacking 3+ dark rounded terminal/widget cards on a pale light ground or 1px-bordered white wireframe box monotony',
    'Fake GPS coordinates (47.00° N) on non-map sites, Step N of M / PLATE I / DISCIPLINE I prefixes, and robotic CTAs ("Transmit Commission Brief")',
    'Period-ended heading habits (>= 4 h1/h2 ending with "."), pulsing LED dots, and cloned 3-tab dark CLI install footers',
    'Dimming inactive scroll beats with low opacity instead of WCAG >= 4.5:1 --ink-dim tokens',
    'Flat CSS linear-gradient rectangles masquerading as physical metal/hardware photography',
  ];
  if (isDevSoftware) {
    bans.push('Bolted-on rotary synth knobs or "Click audio: off" gimmicks on software/CLI tools');
    bans.push('Pale-mint + obsidian + neon-cyan default dev-tool palette');
  }

  return {
    archetype: cleanArch,
    domain: cleanDomain || 'general',
    seed: Number(seed) || 1,
    territory,
    navArchitecture,
    closingPattern,
    demoMedium,
    heroToCh2Handoff: 'Align hero primary vertical axis directly into Chapter 2 focal edge using a shared tonal band break or hairline rule — zero floating connector dots.',
    chapters,
    surfacePlan: { polarity, scheme, hue, pairing },
    bans,
    summary: `${territory} | ${polarity} (${scheme}, hue ${hue}) | ${pairing} | Demo: ${demoMedium.kind} | Nav: ${navArchitecture.split(' (')[0]} | Close: ${closingPattern.split(' (')[0]}`,
  };
}

/* ─────────────────────────── 9. listForges ─────────────────────────── */

export function listForges() {
  return [
    {
      name: 'blueprint',
      command: 'blueprint',
      category: 'utility',
      flags: ['--archetype <a>', '--domain <d>', '--seed <n>', '--json'],
      description: 'Generates a zero-token divergent creative blueprint (territory, non-cloned nav, domain-matched real demo medium, 5 unique chapters, fresh hue/scheme, and brief-specific bans).',
    },
    {
      name: 'palette',
      command: 'palette',
      category: 'utility',
      flags: ['--preset <obsidian-lime|cobalt-print|acid-graphite|emerald-paper|ultraviolet-noir|botanical-indigo>', '--hue <0-360>', '--scheme <minimal|editorial|darkroom|hardware|swiss>', '--light', '--dark', '--out <file>', '--json'],
      description: 'Generates a 6-stop OKLCH thematic ramp, surface scheme tokens, WCAG >= 4.5:1 dimmed inks (--ink-dim, --ink-dim-inv), and verification. Prefer --hue for fresh palettes.',
    },
    {
      name: 'type-scale',
      command: 'type-scale',
      category: 'utility',
      flags: ['--pairing <neo-grotesque|google-sans-clean|technical-precision|swiss-architectural|editorial-grotesque|humanist-editorial|geometric-studio|display-contrast>', '--density <balanced|editorial|compact>', '--out <file>', '--json'],
      description: 'Generates a clean Google Fonts pairing (default neo-grotesque Inter, weight 400 body) plus a 7-step fluid readability scale.',
    },
    {
      name: 'layout',
      command: 'layout',
      category: 'utility',
      flags: ['--max-width <px>', '--nav-height <px>', '--rhythm <spacious|balanced|tight>', '--out <file>', '--json'],
      description: 'Generates single-gutter .container rules, 100svh desktop .hero-fold, band padding, asymmetric splits, and balanced .cta-grid CSS.',
    },
    {
      name: 'foundation',
      command: 'foundation',
      category: 'utility',
      flags: ['--preset <...>', '--hue <0-360>', '--light|--dark', '--pairing <...>', '--density <...>', '--max-width <px>', '--nav-height <px>', '--rhythm <...>', '--out <file>', '--json'],
      description: 'Combined single-call foundation bundle emitting palette + type-scale + layout CSS and Google Fonts link tags.',
    },
    {
      name: 'iso-stage',
      command: 'iso-stage',
      category: 'optional-workshop',
      flags: ['--layers <A,B,C,D>', '--accent <#hex>', '--theme <dark|light>', '--out <file>', '--json'],
      description: '[OPT-IN WORKSHOP STYLE — max 1 per brief, never default] Generates an accessible isometric SVG stack stage (17px/13.5px labels, tight viewBox) with spotlight CSS/JS and iso-stage:change event.',
    },
    {
      name: 'conveyor-stage',
      command: 'conveyor-stage',
      category: 'optional-workshop',
      flags: ['--stations <Router,Forge,Lint,QA>', '--accent <#hex>', '--theme <dark|light>', '--out <file>', '--json'],
      description: '[OPT-IN WORKSHOP STYLE — max 1 per brief, never default] Generates an animated V-shaped isometric construction conveyor SVG stage with gliding artifact cubes, 4 pixel-art builders, and spotlight JS.',
    },
    {
      name: 'icons',
      command: 'icons',
      category: 'utility',
      flags: ['--size <px>', '--stroke-width <n>', '--out <file>', '--json'],
      description: 'Generates 18 crisp inline SVG UI icons (zero emojis, aria-hidden). Note: brand-matrix is a sample emblem only; author a unique bespoke brand mark per project.',
    },
    {
      name: 'sprite',
      command: 'sprite',
      category: 'optional-workshop',
      flags: ['--role <inspector|mason|builder|surveyor>', '--accent <#hex>', '--out <file>', '--json'],
      description: '[OPT-IN WORKSHOP STYLE — max 1 per brief, never default] Generates a standalone animated pixel-art craft sprite (crispEdges) designed to perch on ledges.',
    },
    {
      name: 'monument',
      command: 'monument',
      category: 'optional-workshop',
      flags: ['--text <WORD>', '--style <pixel|architectural>', '--fill <#hex>', '--side <#hex>', '--accent <#hex>', '--depth <n>', '--out <file>', '--json'],
      description: '[OPT-IN WORKSHOP STYLE — max 1 per brief, never default] Generates a bold extruded SVG footer monument in 5x5 pixel-block style (default) or architectural typographic style.',
    },
    {
      name: 'mosaic',
      command: 'mosaic',
      category: 'optional-workshop',
      flags: ['--color <#hex|var(--token)>', '--seed <n>', '--out <file>', '--json'],
      description: '[OPT-IN WORKSHOP STYLE — max 1 per brief, never default] Generates deterministic CSS color-mix() mosaic backdrop (padding-inline: 0) and #fffdf8 paper card CSS.',
    },
  ];
}

/* ─────────────────────────────── CLI ─────────────────────────────── */

function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const eqIdx = arg.indexOf('=');
      if (eqIdx !== -1) {
        flags[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (!next || next.startsWith('--')) {
          flags[key] = true;
        } else {
          flags[key] = next;
          i += 1;
        }
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function writeOut(filePath, content) {
  const abs = path.resolve(filePath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
  return abs;
}

function runCli() {
  const [sub, ...rest] = process.argv.slice(2);
  const { flags } = parseCliArgs(rest);

  if (!sub || sub === '--help' || sub === '-h') {
    console.log(`Usage: node tools/design-forge.mjs <blueprint|palette|type-scale|layout|foundation|iso-stage|conveyor-stage|icons|sprite|monument|mosaic|list> [flags] [--out <file>] [--json]`);
    for (const f of listForges()) {
      console.log(`  ${f.command.padEnd(15)} ${f.description}`);
    }
    process.exit(0);
  }

  let result;
  let primaryOutput = '';

  if (sub === 'list') {
    result = listForges();
    primaryOutput = result.map((f) => `${f.name}: ${f.flags.join(' ')}\n  ${f.description}`).join('\n');
  } else if (sub === 'blueprint') {
    result = forgeBriefBlueprint({
      archetype: typeof flags.archetype === 'string' ? flags.archetype : 'marketing',
      domain: typeof flags.domain === 'string' ? flags.domain : '',
      seed: flags.seed !== undefined ? Number(flags.seed) : 1,
    });
    primaryOutput = JSON.stringify(result, null, 2);
  } else if (sub === 'palette') {
    const dark = flags.light ? false : flags.dark ? true : undefined;
    result = forgePalette({
      preset: flags.preset || 'obsidian-lime',
      hue: flags.hue !== undefined ? Number(flags.hue) : undefined,
      dark,
      scheme: typeof flags.scheme === 'string' ? flags.scheme : 'minimal',
    });
    primaryOutput = result.css;
  } else if (sub === 'type-scale') {
    result = forgeTypeScale({
      pairing: flags.pairing || 'neo-grotesque',
      density: flags.density || 'balanced',
    });
    primaryOutput = result.css;
  } else if (sub === 'layout') {
    result = forgeLayoutRhythm({
      maxWidth: flags['max-width'] !== undefined ? Number(flags['max-width']) : undefined,
      navHeight: flags['nav-height'] !== undefined ? Number(flags['nav-height']) : undefined,
      rhythm: flags.rhythm || 'spacious',
    });
    primaryOutput = result.css;
  } else if (sub === 'foundation') {
    const dark = flags.light ? false : flags.dark ? true : undefined;
    result = forgeFoundationBundle({
      preset: flags.preset || 'obsidian-lime',
      hue: flags.hue !== undefined ? Number(flags.hue) : undefined,
      dark,
      scheme: typeof flags.scheme === 'string' ? flags.scheme : 'minimal',
      pairing: flags.pairing || 'neo-grotesque',
      density: flags.density || 'balanced',
      maxWidth: flags['max-width'] !== undefined ? Number(flags['max-width']) : undefined,
      navHeight: flags['nav-height'] !== undefined ? Number(flags['nav-height']) : undefined,
      rhythm: flags.rhythm || 'spacious',
    });
    primaryOutput = result.css;
  } else if (sub === 'iso-stage') {
    const layers = typeof flags.layers === 'string'
      ? flags.layers.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;
    result = forgeIsometricStage({
      layers,
      accentHex: flags.accent || '#c6f24e',
      theme: flags.theme || 'dark',
    });
    primaryOutput = result.svg;
  } else if (sub === 'conveyor-stage') {
    const stations = typeof flags.stations === 'string'
      ? flags.stations.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;
    result = forgeConveyorStage({
      stations,
      accentHex: flags.accent || '#c6f24e',
      theme: flags.theme || 'dark',
    });
    primaryOutput = result.svg;
  } else if (sub === 'icons') {
    result = forgeIconKit({
      size: flags.size !== undefined ? Number(flags.size) : undefined,
      strokeWidth: flags['stroke-width'] !== undefined ? Number(flags['stroke-width']) : undefined,
    });
    primaryOutput = Object.entries(result.icons)
      .map(([name, svg]) => `<!-- ${name} -->\n${svg}`)
      .join('\n');
  } else if (sub === 'sprite') {
    result = forgePixelSprite({
      role: typeof flags.role === 'string' ? flags.role : 'inspector',
      accentHex: flags.accent || '#c6f24e',
    });
    primaryOutput = result.svg;
  } else if (sub === 'monument') {
    result = forgeMonumentWordmark({
      text: typeof flags.text === 'string' ? flags.text : 'DESIGN',
      style: typeof flags.style === 'string' ? flags.style : 'pixel',
      fill: flags.fill || '#f6f2ea',
      sideFill: flags.side || flags.sideFill || '#222229',
      accentFill: flags.accent || flags.accentFill || '#c6f24e',
      depth: flags.depth !== undefined ? Number(flags.depth) : 8,
    });
    primaryOutput = result.svg;
  } else if (sub === 'mosaic') {
    result = forgeMosaicSurface({
      colorToken: flags.color || flags.colorToken || '#c6f24e',
      seed: flags.seed !== undefined ? Number(flags.seed) : 7,
    });
    primaryOutput = result.css;
  } else {
    console.error(`Unknown subcommand: ${sub}. Use blueprint, palette, type-scale, layout, foundation, iso-stage, conveyor-stage, icons, sprite, monument, mosaic, or list.`);
    process.exit(1);
  }

  if (flags.out) {
    const payload = flags.json ? `${JSON.stringify(result, null, 2)}\n` : primaryOutput;
    const saved = writeOut(flags.out, payload);
    if (flags.json) {
      console.log(JSON.stringify({ out: saved, ...result }, null, 2));
    } else {
      console.log(`Wrote ${sub} artifact to ${saved}`);
    }
    return;
  }

  if (flags.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(primaryOutput);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runCli();
}
