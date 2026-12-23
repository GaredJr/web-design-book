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
};

export function forgePalette({ preset = 'obsidian-lime', hue, dark } = {}) {
  const base = PRESETS[preset] || PRESETS['obsidian-lime'];
  const effectivePreset = PRESETS[preset] ? preset : 'obsidian-lime';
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
    ramp = base.rampHues.map((h, i) => oklchToHex(base.rampL[i], base.rampC[i], h));
  } else {
    const offsets = [0, 36, 78, 134, 186, -34];
    if (isDark) {
      bg = oklchToHex(0.13, 0.012, baseHue).hex;
      surface = oklchToHex(0.17, 0.014, baseHue).hex;
      raised = oklchToHex(0.22, 0.016, baseHue).hex;
      ink = oklchToHex(0.96, 0.010, baseHue).hex;
      muted = oklchToHex(0.75, 0.016, baseHue).hex;
      ramp = offsets.map((off, i) => {
        const lMap = [0.83, 0.77, 0.75, 0.68, 0.73, 0.80];
        const cMap = [0.20, 0.17, 0.15, 0.18, 0.17, 0.12];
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

  // Guarantee WCAG >= 4.5:1 on bg, surface, and raised
  ink = adjustLightnessForContrast(ink, raised, 4.5, isDark);
  ink = adjustLightnessForContrast(ink, bg, 4.5, isDark);
  muted = adjustLightnessForContrast(muted, raised, 4.5, isDark);
  muted = adjustLightnessForContrast(muted, surface, 4.5, isDark);
  muted = adjustLightnessForContrast(muted, bg, 4.5, isDark);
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

  const css = `/* Generated by tools/design-forge.mjs — preset: ${effectivePreset} (${isDark ? 'dark' : 'light'}, hue: ${Math.round(baseHue)}) */
:root {
  color-scheme: ${isDark ? 'dark' : 'light'};

  /* Canvas & surfaces */
  --bg: ${bg};
  --surface: ${surface};
  --raised: ${raised};
  --paper-card: ${paperCard};
  --paper-ink: ${paperInk};

  /* Inks (WCAG >= 4.5:1 verified) */
  --ink: ${ink};
  --ink-muted: ${muted};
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
    dark: isDark,
    hue: Math.round(baseHue),
    palette: { bg, surface, raised, ink, muted, accent, accentInk, paperCard, paperInk, ramp: ramp.map((r) => r.hex) },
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

  const width = 920;
  const height = 520;
  const uid = `iso-${Math.abs(Math.round(accentOklch.H * 10))}-${safeLayers.length}`;
  const gridStroke = isDark ? 'rgba(246, 242, 234, 0.10)' : 'rgba(13, 21, 38, 0.11)';
  const labelInk = isDark ? '#f6f2ea' : '#0d1526';
  const labelSub = isDark ? '#a8a39b' : '#42516b';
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

    return `  <g class="iso-layer" data-iso-layer="${layer.index}" tabindex="0" role="button" aria-pressed="false" aria-label="Spotlight layer ${escapeXml(layer.label)}">
    <polygon points="${poly(leftPts)}" fill="${leftFill}" stroke="${frameStroke}" stroke-width="1" />
    <polygon points="${poly(rightPts)}" fill="${rightFill}" stroke="${frameStroke}" stroke-width="1" />
    <polygon points="${poly(topPts)}" fill="${topFill}" stroke="${frameStroke}" stroke-width="1.2" />
    <polygon points="${poly(modLeft)}" fill="${shadeHex(plateDark, -0.04)}" stroke="${frameStroke}" stroke-width="0.9" />
    <polygon points="${poly(modRight)}" fill="${shadeHex(plateDark, -0.10)}" stroke="${frameStroke}" stroke-width="0.9" />
    <polygon points="${poly(modTop)}" fill="${capTop}" stroke="${layer.color}" stroke-width="1.1" stroke-opacity="0.72" />
    ${leds}
    <polyline points="${anchor[0]},${anchor[1]} ${elbowX},${anchor[1]}" fill="none" stroke="${layer.color}" stroke-width="1.4" stroke-opacity="0.85" />
    <circle cx="${anchor[0]}" cy="${anchor[1]}" r="3" fill="${layer.color}" />
    <text x="${textX}" y="${anchor[1] + 5}" text-anchor="${textAnchor}" font-size="14" font-weight="600" letter-spacing="0.02em" fill="${labelInk}">${escapeXml(layer.label)}</text>
    <text x="${textX}" y="${anchor[1] + 21}" text-anchor="${textAnchor}" font-size="11" fill="${labelSub}">Layer ${layer.index + 1}</text>
  </g>`;
  }).join('\n');

  const shadowCenter = iso(0, 0, -24);

  const svg = `<svg class="iso-stage-svg" data-iso-stage viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="group" aria-label="Interactive isometric stack stage: ${escapeXml(safeLayers.join(', '))}" xmlns="http://www.w3.org/2000/svg">
  <title>Isometric Architecture Stage</title>
  <desc>Click or hover a layer block to spotlight it and dim the remaining layers.</desc>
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
      <rect width="${width}" height="${height}" fill="url(#${uid}-fade)" />
    </mask>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#${uid}-grid)" mask="url(#${uid}-mask)" />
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
        return;
      }
      stage.setAttribute('data-active-layer', String(idx));
      layers.forEach((el) => {
        const hit = el.getAttribute('data-iso-layer') === String(idx);
        el.classList.toggle('is-active', hit);
        el.setAttribute('aria-pressed', hit && locked === idx ? 'true' : 'false');
      });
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
} = {}) {
  const cleanText = String(text || 'DESIGN').toUpperCase().replace(/[^A-Z0-9 -]/g, '') || 'DESIGN';
  const safeDepth = Math.max(1, Math.min(24, Math.round(Number(depth) || 8)));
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

  return { svg, width, height };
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
  padding: clamp(2rem, 5vw, 4rem) clamp(1.25rem, 4vw, 3rem);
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
  <svg class="forge-wire-rail" viewBox="0 0 360 12" width="360" height="12" aria-hidden="true">
    <path class="forge-wire" d="M0 6 H360" />
  </svg>
  <article class="forge-paper-card">
    <h3>Artifact Proof</h3>
    <hr class="forge-paper-card__rule" />
    <p>Replace this slot with concrete before/after metrics, logs, or PASS/FAIL output.</p>
  </article>
</section>`;

  return { css, htmlSnippet };
}

/* ─────────────────────────── 5. listForges ─────────────────────────── */

export function listForges() {
  return [
    {
      name: 'palette',
      command: 'palette',
      flags: ['--preset <obsidian-lime|cobalt-print|acid-graphite|emerald-paper|ultraviolet-noir>', '--hue <0-360>', '--light', '--dark', '--out <file>', '--json'],
      description: 'Generates a 6-stop OKLCH thematic ramp, ground/ink tokens, physical 0 4px 0 ledge shadow, and WCAG >= 4.5:1 verification.',
    },
    {
      name: 'iso-stage',
      command: 'iso-stage',
      flags: ['--layers <A,B,C,D>', '--accent <#hex>', '--theme <dark|light>', '--out <file>', '--json'],
      description: 'Generates an accessible isometric SVG stack stage with masked grid floor, 3D shaded blocks, and spotlight CSS/JS.',
    },
    {
      name: 'monument',
      command: 'monument',
      flags: ['--text <WORD>', '--fill <#hex>', '--side <#hex>', '--accent <#hex>', '--depth <n>', '--out <file>', '--json'],
      description: 'Generates a bold 3D extruded 5x5 pixel-block SVG wordmark sculpture for full-bleed footers.',
    },
    {
      name: 'mosaic',
      command: 'mosaic',
      flags: ['--color <#hex|var(--token)>', '--seed <n>', '--out <file>', '--json'],
      description: 'Generates deterministic CSS color-mix() mosaic backdrop, #fffdf8 paper card with 0 4px 0 ledge shadow, and wire-run keyframes.',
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
    console.log(`Usage: node tools/design-forge.mjs <palette|iso-stage|monument|mosaic|list> [flags] [--out <file>] [--json]`);
    for (const f of listForges()) {
      console.log(`  ${f.command.padEnd(11)} ${f.description}`);
    }
    process.exit(0);
  }

  let result;
  let primaryOutput = '';

  if (sub === 'list') {
    result = listForges();
    primaryOutput = result.map((f) => `${f.name}: ${f.flags.join(' ')}\n  ${f.description}`).join('\n');
  } else if (sub === 'palette') {
    const dark = flags.light ? false : flags.dark ? true : undefined;
    result = forgePalette({
      preset: flags.preset || 'obsidian-lime',
      hue: flags.hue !== undefined ? Number(flags.hue) : undefined,
      dark,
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
  } else if (sub === 'monument') {
    result = forgeMonumentWordmark({
      text: typeof flags.text === 'string' ? flags.text : 'DESIGN',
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
    console.error(`Unknown subcommand: ${sub}. Use palette, iso-stage, monument, mosaic, or list.`);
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
