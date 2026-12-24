#!/usr/bin/env node
/**
 * lint-slop.mjs — Zero-dependency, <50ms, 0-LLM-token visual/copy slop linter.
 * Scans HTML, CSS, JS, and MJS files inside a build directory for common
 * anti-patterns, missing web fonts, accessibility defects, and AI uniforms.
 *
 * Node >= 18, zero external dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

const SCANNABLE_EXTS = new Set(['.html', '.htm', '.css', '.js', '.mjs']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'capture', 'screenshots']);

const GENERIC_AND_OS_FONTS = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong',
  '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'segoe ui variable display',
  'segoe ui variable text', 'segoe ui variable small', 'aptos', 'helvetica',
  'helvetica neue', 'arial', 'verdana', 'tahoma', 'trebuchet ms', 'georgia',
  'iowan old style', 'palatino', 'palatino linotype', 'book antiqua', 'times',
  'times new roman', 'courier', 'courier new', 'consolas', 'cascadia mono',
  'cascadia code', 'menlo', 'monaco', 'sf pro', 'sf pro display', 'sf pro text',
  'sf mono', 'liberation sans', 'liberation serif', 'liberation mono',
  'dejavu sans', 'dejavu serif', 'dejavu sans mono', 'noto color emoji',
  'apple color emoji', 'segoe ui emoji', 'segoe ui symbol', 'arial black',
  'impact', 'lucida console', 'lucida sans unicode', 'inherit', 'initial', 'unset',
]);

const EMOJI_EXCLUDE = new Set([
  '©', '®', '™', '↔', '↕', '↩', '↪', 'ℹ', '▪', '▫', '◻', '◼', '▶', '◀',
  '■', '□', '●', '○', '◆', '◇', '★', '☆', '▲', '▼', '▸', '▾', '✓', '✔',
  '✕', '✖', '→', '←', '↑', '↓', '↗', '↘', '↙', '↖', '⌘', '⌥', '⇧', '⌃',
]);

function walkFiles(rootDir) {
  const out = [];
  const stack = [rootDir];
  while (stack.length > 0) {
    const dir = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) stack.push(full);
      } else if (entry.isFile() && SCANNABLE_EXTS.has(path.extname(entry.name).toLowerCase())) {
        out.push(full);
      }
    }
  }
  out.sort();
  return out;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function maskKeepNewlines(str) {
  return str.replace(/[^\n]/g, ' ');
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, maskKeepNewlines);
}

function stripJsComments(js) {
  return js.replace(/\/\*[\s\S]*?\*\/|(?<![:\\])\/\/[^\n]*/g, (m, offset, full) => {
    // Preserve URLs like https:// inside strings
    const prev = full[offset - 1];
    if (m.startsWith('//') && prev === ':') return m;
    return maskKeepNewlines(m);
  });
}

function extractHtmlVisibleText(html) {
  // Replace comments, script, style blocks while keeping line numbers
  let s = html.replace(/<!--[\s\S]*?-->/g, maskKeepNewlines);
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, maskKeepNewlines);
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, maskKeepNewlines);
  // Strip remaining HTML tags
  s = s.replace(/<[^>]+>/g, maskKeepNewlines);
  return s;
}

function extractJsStringLiterals(js) {
  const clean = stripJsComments(js);
  const hits = [];
  const strRe = /(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  let m;
  while ((m = strRe.exec(clean)) !== null) {
    const val = m[2];
    // Skip tiny tokens, paths, selectors, URLs
    if (val.length < 2) continue;
    if (/^(https?:\/\/|\.\/|\.\.\/|\/[a-z0-9._-]+|#[0-9a-f]{3,8}$)/i.test(val.trim())) continue;
    hits.push({ value: val, index: m.index });
  }
  return hits;
}

function extractStyleBlocks(html) {
  const blocks = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    blocks.push({ content: m[1], index: m.index });
  }
  return blocks;
}

function snippetAt(text, index, maxLen = 80) {
  const lineStart = text.lastIndexOf('\n', index - 1) + 1;
  let lineEnd = text.indexOf('\n', index);
  if (lineEnd === -1) lineEnd = text.length;
  const line = text.slice(lineStart, lineEnd).trim();
  return line.length > maxLen ? `${line.slice(0, maxLen - 3)}...` : line;
}

function findRealEmojis(str) {
  const found = [];
  const re = /\p{Extended_Pictographic}/gu;
  let m;
  while ((m = re.exec(str)) !== null) {
    const ch = m[0];
    if (EMOJI_EXCLUDE.has(ch)) continue;
    const cp = ch.codePointAt(0);
    if (cp >= 0x2600 || cp === 0x2705 || cp === 0x274c || cp === 0x2728) {
      found.push({ ch, index: m.index });
    }
  }
  return found;
}

function normalizeFontName(raw) {
  return raw.trim().replace(/^['"]|['"]$/g, '').trim();
}

function parseGoogleFontFamilies(text) {
  const loaded = new Set();
  const urlRe = /fonts\.googleapis\.com\/css2?\?[^"'()\s>]+/gi;
  let m;
  while ((m = urlRe.exec(text)) !== null) {
    const famRe = /family=([^&:"']+)/gi;
    let fm;
    while ((fm = famRe.exec(m[0])) !== null) {
      const name = decodeURIComponent(fm[1].replace(/\+/g, ' ')).split(':')[0].trim().toLowerCase();
      if (name) loaded.add(name);
    }
  }
  return loaded;
}

function parseFontFaceFamilies(css) {
  const loaded = new Set();
  const blockRe = /@font-face\s*\{([^}]*)\}/gi;
  let m;
  while ((m = blockRe.exec(css)) !== null) {
    const famMatch = /font-family\s*:\s*([^;]+)/i.exec(m[1]);
    if (famMatch) {
      const name = normalizeFontName(famMatch[1]).toLowerCase();
      if (name) loaded.add(name);
    }
  }
  return loaded;
}

const DISPLAY_ONLY_FONTS = new Set([
  'bricolage grotesque', 'syne', 'fraunces', 'anton', 'bebas neue',
  'oswald', 'playfair display', 'unbounded',
]);

function parseCssFontSizePx(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s || s === '0' || s === '0px' || s === '0rem' || s.startsWith('var(') || s.includes('inherit') || s.includes('initial')) {
    return null;
  }
  const clampMatch = /^clamp\(\s*([^,]+),/i.exec(s);
  const candidate = clampMatch ? clampMatch[1].trim() : s;
  const pxMatch = /^([0-9]*\.?[0-9]+)px$/i.exec(candidate);
  if (pxMatch) return Number.parseFloat(pxMatch[1]);
  const remMatch = /^([0-9]*\.?[0-9]+)rem$/i.exec(candidate);
  if (remMatch) return Number.parseFloat(remMatch[1]) * 16;
  return null;
}

function scanCssFontSizes(cleanCss, raw, file, baseOffset, add) {
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let bm;
  while ((bm = blockRe.exec(cleanCss)) !== null) {
    const selector = bm[1].trim();
    const decls = bm[2];
    if (/^@(?:keyframes|font-face)/i.test(selector) || /\bsr-only\b|\bvisually-hidden\b/i.test(selector)) {
      continue;
    }
    const fsRe = /\bfont-size\s*:\s*([^;]+)/gi;
    let fm;
    while ((fm = fsRe.exec(decls)) !== null) {
      const px = parseCssFontSizePx(fm[1]);
      if (px === null || px <= 0) continue;
      const absIdx = baseOffset + bm.index + bm[1].length + 1 + fm.index;
      if (px < 12) {
        add('tiny-font-size', 'error', file, lineNumberAt(raw, absIdx), `Font size ${px.toFixed(1)}px is below the 12px error floor (${fm[1].trim()}).`, snippetAt(raw, absIdx));
      } else if (px < 13) {
        add('tiny-font-size', 'warning', file, lineNumberAt(raw, absIdx), `Font size ${px.toFixed(1)}px is below the 13px readability floor (${fm[1].trim()}).`, snippetAt(raw, absIdx));
      }
    }
  }
}

function parseGoogleFontWeightSpecs(text, raw, file) {
  const specs = [];
  const urlRe = /fonts\.googleapis\.com\/css2?\?[^"'()\s>]+/gi;
  let m;
  while ((m = urlRe.exec(text)) !== null) {
    const urlStr = m[0];
    const famRe = /family=([^&"'<>]+)/gi;
    let fm;
    while ((fm = famRe.exec(urlStr)) !== null) {
      const decoded = decodeURIComponent(fm[1].replace(/\+/g, ' '));
      const [rawName, axisPart = ''] = decoded.split(':');
      const name = (rawName || '').trim();
      if (!name) continue;
      let has400 = false;
      let hasMidOrBold = false;
      let hasRange = false;
      if (!axisPart) {
        has400 = true;
      } else {
        const wghtMatch = /wght@([0-9.;,]+)/i.exec(axisPart);
        if (!wghtMatch) {
          has400 = true;
        } else {
          const tokens = wghtMatch[1].split(';').map((t) => t.trim()).filter(Boolean);
          for (const tok of tokens) {
            const wPart = tok.includes(',') ? tok.split(',').pop() : tok;
            if (wPart.includes('..')) {
              const [lo, hi] = wPart.split('..').map((n) => Number.parseInt(n, 10));
              hasRange = true;
              if (Number.isFinite(lo) && Number.isFinite(hi) && lo <= 400 && hi >= 400) has400 = true;
            } else {
              const w = Number.parseInt(wPart, 10);
              if (w === 400) has400 = true;
              if (w === 500 || w === 600 || w === 700) hasMidOrBold = true;
            }
          }
        }
      }
      specs.push({
        name,
        lower: name.toLowerCase(),
        isMono: /\bmono\b|\bcode\b/i.test(name),
        has400,
        hasMidOrBold,
        hasRange,
        file,
        line: lineNumberAt(raw, m.index),
        snippet: snippetAt(raw, m.index),
      });
    }
  }
  return specs;
}

function hasHorizontalPaddingValue(val) {
  const s = String(val || '').trim();
  if (!s) return false;
  const zeroRe = /^(?:0|0px|0rem|0em|0%|none|initial|unset)$/i;
  return !zeroRe.test(s);
}

function scanDoubleGutterCss(cleanCss) {
  const hits = new Set();
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let bm;
  while ((bm = blockRe.exec(cleanCss)) !== null) {
    const selector = bm[1].trim();
    const decls = bm[2];
    const bandMatch = selector.match(/\.(forge-mosaic-band|band--[a-z0-9_-]+|section-band)\b/gi);
    if (!bandMatch) continue;
    let hasInlinePad = false;
    const piMatch = /\bpadding-inline(?:-start|-end)?\s*:\s*([^;]+)/i.exec(decls);
    if (piMatch && hasHorizontalPaddingValue(piMatch[1])) hasInlinePad = true;
    const plMatch = /\bpadding-(?:left|right)\s*:\s*([^;]+)/i.exec(decls);
    if (plMatch && hasHorizontalPaddingValue(plMatch[1])) hasInlinePad = true;
    const pMatch = /(?:^|;)\s*padding\s*:\s*([^;]+)/i.exec(decls);
    if (pMatch) {
      const parts = [];
      let depth = 0;
      let cur = '';
      for (const ch of pMatch[1].trim()) {
        if (ch === '(') depth += 1;
        else if (ch === ')' && depth > 0) depth -= 1;
        if (/\s/.test(ch) && depth === 0) {
          if (cur) parts.push(cur);
          cur = '';
        } else {
          cur += ch;
        }
      }
      if (cur) parts.push(cur);
      if (parts.length === 1 && hasHorizontalPaddingValue(parts[0])) hasInlinePad = true;
      if (parts.length === 2 && hasHorizontalPaddingValue(parts[1])) hasInlinePad = true;
      if (parts.length === 3 && hasHorizontalPaddingValue(parts[1])) hasInlinePad = true;
      if (parts.length >= 4 && (hasHorizontalPaddingValue(parts[1]) || hasHorizontalPaddingValue(parts[3]))) hasInlinePad = true;
    }
    if (hasInlinePad) {
      for (const cls of bandMatch) hits.add(cls.slice(1).toLowerCase());
    }
  }
  return hits;
}

function findNestedElements(html, openRe, tagExtractor) {
  const results = [];
  let m;
  while ((m = openRe.exec(html)) !== null) {
    const tag = tagExtractor(m).toLowerCase();
    const startIdx = m.index + m[0].length;
    const tagRe = new RegExp(`<(\\/?)${tag}\\b[^>]*>`, 'gi');
    tagRe.lastIndex = startIdx;
    let depth = 1;
    let endIdx = html.length;
    let tm;
    while ((tm = tagRe.exec(html)) !== null) {
      if (tm[0].endsWith('/>')) continue;
      if (tm[1] === '/') depth -= 1;
      else depth += 1;
      if (depth === 0) {
        endIdx = tm.index;
        break;
      }
    }
    results.push({ match: m, index: m.index, inner: html.slice(startIdx, endIdx) });
  }
  return results;
}

function hasRoleListWithButton(html) {
  const issues = [];
  const openRe = /<([a-z][a-z0-9-]*)\b([^>]*\brole\s*=\s*["']list["'][^>]*)>/gi;
  let m;
  while ((m = openRe.exec(html)) !== null) {
    const tag = m[1].toLowerCase();
    const startIdx = m.index + m[0].length;
    // Track nesting of the same tag to slice the exact element body
    const tagRe = new RegExp(`<(\\/?)${tag}\\b[^>]*>`, 'gi');
    tagRe.lastIndex = startIdx;
    let depth = 1;
    let endIdx = html.length;
    let tm;
    while ((tm = tagRe.exec(html)) !== null) {
      if (tm[0].endsWith('/>')) continue;
      if (tm[1] === '/') depth -= 1;
      else depth += 1;
      if (depth === 0) {
        endIdx = tm.index;
        break;
      }
    }
    const inner = html.slice(startIdx, endIdx);
    const btnMatch = /<button\b/i.exec(inner);
    if (btnMatch) {
      issues.push({ index: startIdx + btnMatch.index });
    }
  }
  return issues;
}

export function lintBuildDir(dirPath) {
  const t0 = performance.now();
  const absDir = path.resolve(dirPath);
  if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
    throw new Error(`Directory not found: ${absDir}`);
  }

  const files = walkFiles(absDir);
  const issues = [];
  const add = (rule, severity, file, line, message, snippet = '') => {
    issues.push({
      rule,
      severity,
      file: path.relative(absDir, file).replace(/\\/g, '/'),
      line,
      message,
      snippet,
    });
  };

  // Corpus-wide accumulators for paired/cross-file checks
  const loadedFonts = new Set();
  const declaredFonts = []; // { name, file, line, snippet }
  const googleWeightSpecs = [];
  const cssCustomFontVars = new Map(); // '--font-display' -> 'Bricolage Grotesque'
  let htmlOrBodyFont = null; // { name, rawValue, selector, file, line, snippet }
  let bodyOverrideFont = null; // { name, file, line, snippet }
  const bandClassesWithHorizPad = new Set();
  const bandClassesWrappingContainer = [];
  const beigeHits = [];
  const workshopFingerprints = new Set();
  let totalSectionCount = 0;
  let hasLivingMotion = false;
  let hasAssetFiles = false;
  const terracottaHits = [];
  let hasSpaceGrotesk = null;
  let hasInstrumentSerifItalic = null;
  let hasTabularNums = false;
  let kpiSignalCount = 0;

  const inspectCssForV6 = (cleanCss, raw, file, baseOffset) => {
    scanCssFontSizes(cleanCss, raw, file, baseOffset, add);
    for (const cls of scanDoubleGutterCss(cleanCss)) bandClassesWithHorizPad.add(cls);

    const blockRe = /([^{}]+)\{([^{}]*)\}/g;
    let bm;
    while ((bm = blockRe.exec(cleanCss)) !== null) {
      const selector = bm[1].trim();
      const decls = bm[2];
      if (/^@font-face/i.test(selector) || /^@keyframes/i.test(selector)) continue;

      const varRe = /(--font(?:-[a-z0-9-]+)?)\s*:\s*([^;]+)/gi;
      let vm;
      while ((vm = varRe.exec(decls)) !== null) {
        const first = normalizeFontName(vm[2].split(',')[0]);
        if (first && !first.startsWith('var(')) cssCustomFontVars.set(vm[1].toLowerCase(), first);
        if (vm[1].toLowerCase() === '--font-body') {
          const absIdx = baseOffset + bm.index + bm[1].length + 1 + vm.index;
          bodyOverrideFont = { name: first, file, line: lineNumberAt(raw, absIdx), snippet: snippetAt(raw, absIdx) };
        }
      }

      const selParts = selector.split(',').map((p) => p.trim().toLowerCase());
      const targetsHtml = selParts.some((p) => p === 'html' || p === 'body' || p === 'html, body');
      const targetsBodyOnly = selParts.some((p) => p === 'body');
      if (targetsHtml) {
        const ffMatch = /\bfont-family\s*:\s*([^;]+)/i.exec(decls);
        if (ffMatch) {
          const absIdx = baseOffset + bm.index + bm[1].length + 1 + ffMatch.index;
          const entry = {
            rawValue: ffMatch[1].trim(),
            name: normalizeFontName(ffMatch[1].split(',')[0]),
            selector,
            file,
            line: lineNumberAt(raw, absIdx),
            snippet: snippetAt(raw, absIdx),
          };
          if (targetsBodyOnly && bodyOverrideFont === null) bodyOverrideFont = entry;
          if (!htmlOrBodyFont) htmlOrBodyFont = entry;
        }
      }
    }
  };

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const raw = fs.readFileSync(file, 'utf8');

    // Cross-file color checks (skip comments)
    const strippedForColors = ext === '.css'
      ? stripCssComments(raw)
      : (ext === '.js' || ext === '.mjs' ? stripJsComments(raw) : raw.replace(/<!--[\s\S]*?-->/g, maskKeepNewlines));

    let cm;
    const beigeRe = /#(?:f4f0e6|f5f3ec)\b/gi;
    while ((cm = beigeRe.exec(strippedForColors)) !== null) {
      beigeHits.push({ hex: cm[0].toLowerCase(), file, line: lineNumberAt(raw, cm.index), snippet: snippetAt(raw, cm.index) });
    }
    const terraRe = /#(?:a82d18|b52d12)\b/gi;
    while ((cm = terraRe.exec(strippedForColors)) !== null) {
      terracottaHits.push({ hex: cm[0].toLowerCase(), file, line: lineNumberAt(raw, cm.index), snippet: snippetAt(raw, cm.index) });
    }

    // v6.5 kb-house-uniform fingerprint scan across HTML/CSS/JS
    if (/\bforge-conveyor(?:-stage)?\b|data-conveyor-stage|conveyor-chunk/i.test(raw)) workshopFingerprints.add('conveyor-stage');
    if (/\bforge-iso-stage\b|data-iso-stage/i.test(raw)) workshopFingerprints.add('iso-stage');
    if (/\bforge-mosaic-band\b/i.test(raw)) workshopFingerprints.add('mosaic-band');
    if (/\bmonument-wordmark\b|monument-extrusion-/i.test(raw)) workshopFingerprints.add('monument-wordmark');
    if (/\bforge-pixel-sprite\b/i.test(raw)) workshopFingerprints.add('pixel-sprite');

    // Google Fonts links & @font-face
    for (const f of parseGoogleFontFamilies(raw)) loadedFonts.add(f);
    for (const spec of parseGoogleFontWeightSpecs(raw, raw, file)) googleWeightSpecs.push(spec);
    if (ext === '.css') {
      hasAssetFiles = true;
      const cleanCss = stripCssComments(raw);
      if (/@keyframes\b|animation-timeline\s*:/i.test(cleanCss)) hasLivingMotion = true;
      for (const f of parseFontFaceFamilies(cleanCss)) loadedFonts.add(f);
      inspectCssForV6(cleanCss, raw, file, 0);
      if (/tabular-nums/i.test(cleanCss)) hasTabularNums = true;
      if (/space\s+grotesk/i.test(cleanCss) && !hasSpaceGrotesk) {
        const idx = cleanCss.search(/space\s+grotesk/i);
        hasSpaceGrotesk = { file, line: lineNumberAt(raw, idx), snippet: snippetAt(raw, idx) };
      }
      if (/instrument\s+serif/i.test(cleanCss) && /italic/i.test(cleanCss) && !hasInstrumentSerifItalic) {
        const idx = cleanCss.search(/instrument\s+serif/i);
        hasInstrumentSerifItalic = { file, line: lineNumberAt(raw, idx), snippet: snippetAt(raw, idx) };
      }

      // Collect font-family & --font-* custom properties
      const ffRe = /(?:font-family|--font(?:-[a-z0-9-]+)?)\s*:\s*([^;}{]+)/gi;
      let fm;
      while ((fm = ffRe.exec(cleanCss)) !== null) {
        const value = fm[1].trim();
        if (/^var\(/i.test(value)) continue;
        // Skip @font-face descriptor inside @font-face block
        const before = cleanCss.slice(Math.max(0, fm.index - 120), fm.index);
        if (/@font-face\s*\{[^}]*$/i.test(before)) continue;
        const firstFamily = normalizeFontName(value.split(',')[0]);
        if (firstFamily && !firstFamily.startsWith('var(') && !GENERIC_AND_OS_FONTS.has(firstFamily.toLowerCase())) {
          declaredFonts.push({
            name: firstFamily,
            file,
            line: lineNumberAt(raw, fm.index),
            snippet: snippetAt(raw, fm.index),
          });
        }
      }

      // Double-bezel CSS selector pattern (.outer > .inner / *-outer > *-inner)
      const bezelRe = /\.(?:[a-z0-9_-]*outer[a-z0-9_-]*|bezel-outer)\s*>\s*\.(?:[a-z0-9_-]*inner[a-z0-9_-]*|bezel-inner)\b/gi;
      let bm;
      while ((bm = bezelRe.exec(cleanCss)) !== null) {
        // Ignore structural header/footer/nav inner containers
        if (/header|footer|nav|section|page|wrap|container|layout/i.test(bm[0])) continue;
        add('double-bezel', 'warning', file, lineNumberAt(raw, bm.index), `Decorative double-bezel selector detected: ${bm[0]}`, snippetAt(raw, bm.index));
      }

      // CSS content strings for middle dot / em dash / emoji
      const contentRe = /\bcontent\s*:\s*(['"])((?:\\.|(?!\1).)*?)\1/gi;
      let ctm;
      while ((ctm = contentRe.exec(cleanCss)) !== null) {
        const s = ctm[2];
        if (/\u00b7|\\00b7/i.test(s)) {
          add('middle-dot', 'warning', file, lineNumberAt(raw, ctm.index), 'Middle dot (U+00B7) found in CSS content string.', snippetAt(raw, ctm.index));
        }
        if (/\u2014|\\2014/i.test(s)) {
          add('em-dash', 'error', file, lineNumberAt(raw, ctm.index), 'Em dash (U+2014) found in CSS content string.', snippetAt(raw, ctm.index));
        }
        for (const em of findRealEmojis(s)) {
          add('emoji', 'error', file, lineNumberAt(raw, ctm.index), `Emoji (${em.ch}) found in CSS content string.`, snippetAt(raw, ctm.index));
        }
      }
    }

    if (ext === '.html' || ext === '.htm') {
      const noComments = raw.replace(/<!--[\s\S]*?-->/g, maskKeepNewlines);
      const visible = extractHtmlVisibleText(raw);

      if (/fonts\.googleapis\.com[^\s"']*Instrument\+Serif[^\s"']*ital/i.test(noComments)) {
        const idx = noComments.search(/Instrument\+Serif/i);
        hasInstrumentSerifItalic = { file, line: lineNumberAt(raw, idx), snippet: snippetAt(raw, idx) };
      }
      if (/space\s*\+?\s*grotesk/i.test(noComments) && !hasSpaceGrotesk) {
        const idx = noComments.search(/space\s*\+?\s*grotesk/i);
        hasSpaceGrotesk = { file, line: lineNumberAt(raw, idx), snippet: snippetAt(raw, idx) };
      }

      // Inline <style> checks
      for (const blk of extractStyleBlocks(noComments)) {
        const cleanCss = stripCssComments(blk.content);
        if (/@keyframes\b|animation-timeline\s*:/i.test(cleanCss)) hasLivingMotion = true;
        const contentOffset = raw.indexOf(blk.content, blk.index);
        for (const f of parseFontFaceFamilies(cleanCss)) loadedFonts.add(f);
        inspectCssForV6(cleanCss, raw, file, contentOffset >= 0 ? contentOffset : blk.index);
        if (/tabular-nums/i.test(cleanCss)) hasTabularNums = true;
        const ffRe = /(?:font-family|--font(?:-[a-z0-9-]+)?)\s*:\s*([^;}{]+)/gi;
        let fm;
        while ((fm = ffRe.exec(cleanCss)) !== null) {
          const val = fm[1].trim();
          if (/^var\(/i.test(val)) continue;
          const before = cleanCss.slice(Math.max(0, fm.index - 120), fm.index);
          if (/@font-face\s*\{[^}]*$/i.test(before)) continue;
          const first = normalizeFontName(val.split(',')[0]);
          if (first && !first.startsWith('var(') && !GENERIC_AND_OS_FONTS.has(first.toLowerCase())) {
            declaredFonts.push({
              name: first,
              file,
              line: lineNumberAt(raw, blk.index + fm.index),
              snippet: snippetAt(raw, blk.index + fm.index),
            });
          }
        }
      }

      // 1. Middle dots in visible HTML
      const mdRe = /\u00b7|&middot;|&#183;|&#x0*b7;/gi;
      let mdm;
      while ((mdm = mdRe.exec(visible)) !== null) {
        add('middle-dot', 'warning', file, lineNumberAt(raw, mdm.index), 'Middle dot (U+00B7) found in visible HTML copy.', snippetAt(raw, mdm.index));
      }

      // 2. Em dashes in visible HTML
      const edRe = /\u2014|&mdash;|&#8212;|&#x0*2014;/gi;
      let edm;
      while ((edm = edRe.exec(visible)) !== null) {
        add('em-dash', 'error', file, lineNumberAt(raw, edm.index), 'Em dash (U+2014) found in visible HTML copy.', snippetAt(raw, edm.index));
      }

      // 3. Emojis in visible HTML
      for (const em of findRealEmojis(visible)) {
        add('emoji', 'error', file, lineNumberAt(raw, em.index), `Emoji (${em.ch}) found in visible HTML copy.`, snippetAt(raw, em.index));
      }

      // 4. Formulaic "X, not Y" antithesis slogans
      const antiRe = /\b([A-Za-z][A-Za-z0-9-]{1,20}(?:\s+[A-Za-z0-9-]{1,16}){0,2}),\s+not\s+(?:a\s+|an\s+|the\s+|just\s+|only\s+)?([A-Za-z][A-Za-z0-9-]{1,20}(?:\s+[A-Za-z0-9-]{1,16}){0,2})\b/gi;
      let am;
      while ((am = antiRe.exec(visible)) !== null) {
        const left = am[1].toLowerCase().trim();
        if (/^(if|is|are|was|were|do|does|did|can|will|would|could|should|whether)$/.test(left)) continue;
        add('antithesis-slogan', 'warning', file, lineNumberAt(raw, am.index), `Formulaic antithesis phrasing ("${am[0].trim()}") detected.`, snippetAt(raw, am.index));
      }

      // 5. Double-bezel HTML pattern (<div class="...outer..."> <div class="...inner...">)
      const htmlBezelRe = /<([a-z0-9]+)\b[^>]*class=["'][^"']*\b(?:outer|bezel-outer|frame-outer|card-outer)\b[^"']*["'][^>]*>\s*<[a-z0-9]+\b[^>]*class=["'][^"']*\b(?:inner|bezel-inner|frame-inner|card-inner)\b[^"']*["']/gi;
      let hbm;
      while ((hbm = htmlBezelRe.exec(noComments)) !== null) {
        add('double-bezel', 'warning', file, lineNumberAt(raw, hbm.index), 'Nested .outer > .inner double-bezel markup detected.', snippetAt(raw, hbm.index));
      }

      // 6. role="list" containing <button>
      for (const hit of hasRoleListWithButton(noComments)) {
        add('role-list-button', 'error', file, lineNumberAt(raw, hit.index), 'Interactive <button> nested inside role="list".', snippetAt(raw, hit.index));
      }

      // 7. <svg height="auto">
      const svgAutoRe = /<svg\b[^>]*\bheight\s*=\s*["']auto["'][^>]*>/gi;
      let sam;
      while ((sam = svgAutoRe.exec(noComments)) !== null) {
        add('svg-height-auto', 'error', file, lineNumberAt(raw, sam.index), 'Invalid SVG attribute height="auto" (use numeric height or CSS).', snippetAt(raw, sam.index));
      }

      // 8. Hero <h1> > 10 words
      const h1Match = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(noComments);
      if (h1Match) {
        const h1Text = h1Match[1]
          .replace(/<[^>]+>/g, ' ')
          .replace(/&[a-z#0-9]+;/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const words = h1Text ? h1Text.split(' ').filter(Boolean) : [];
        if (words.length > 10) {
          add('hero-h1-length', 'warning', file, lineNumberAt(raw, h1Match.index), `Hero <h1> has ${words.length} words (target <= 10).`, h1Text.slice(0, 80));
        }
      }

      // 9. Numeric KPI/spec signals for tabular-nums check
      const kpiClassMatches = noComments.match(/class=["'][^"']*\b(?:kpi|stat|metric|price|score|benchmark|counter|spec-val|token-count)\b/gi);
      if (kpiClassMatches) kpiSignalCount += kpiClassMatches.length;
      const numericMatches = visible.match(/\b\d{1,3}(?:,\d{3})+\b|\b\d+(?:\.\d+)?\s*(?:%|ms|fps|px|kb|tokens?|dae|kr)(?=[\s.,;:!?)\]}]|$)/gi);
      if (numericMatches) kpiSignalCount += numericMatches.length;

      // 10. v6.0 status-dot-eyebrow
      const eyebrowWrappers = findNestedElements(
        noComments,
        /<([a-z][a-z0-9-]*)\b[^>]*class\s*=\s*["'][^"']*\b(?:hero__tag|eyebrow|kicker|badge)\b[^"']*["'][^>]*>/gi,
        (m) => m[1],
      );
      for (const ew of eyebrowWrappers) {
        if (/class\s*=\s*["'][^"']*\b(?:hero__dot|eyebrow-dot|status-dot)\b/i.test(ew.inner)) {
          add('status-dot-eyebrow', 'warning', file, lineNumberAt(raw, ew.index), 'Status-dot hero/eyebrow pill detected; remove synthetic status dots from static headlines.', snippetAt(raw, ew.index));
        }
      }

      // 11. v6.0 disguised-step-prefix (Proof A:, Step A, Step 01, 01 /, or bare 01/02/03 chapter numerals)
      const prefixRe = /(?:^|[\s>])((?:Proof|Step)\s+(?:[A-Z]|\d{1,2})(?::|\b)|0\d\s*\/)/;
      const bareNumClassRe = /\b(?:numeral|chapter-num|chapter-numeral|section-num|section-number|step-num|step-number|index-num)\b/i;
      const headingTargets = findNestedElements(
        noComments,
        /<(h[1-6]|div|span|p)\b([^>]*)>/gi,
        (m) => m[1],
      );
      for (const ht of headingTargets) {
        const isHeading = /^h[1-6]$/i.test(ht.match[1]);
        const attrStr = ht.match[2] || '';
        const hasLabelClass = /class\s*=\s*["'][^"']*\b(?:kicker|eyebrow|step|label)\b/i.test(attrStr);
        const hasNumClass = /class\s*=\s*["'][^"']*["']/i.test(attrStr) && bareNumClassRe.test(attrStr);
        const innerText = ht.inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (hasNumClass && /^0?[1-9]$/.test(innerText)) {
          add(
            'disguised-step-prefix',
            'warning',
            file,
            lineNumberAt(raw, ht.index),
            `Bare decorative section numeral "${innerText}" detected; remove artificial 01/02/03 chapter numbering.`,
            innerText,
          );
          continue;
        }
        if (!isHeading && !hasLabelClass) continue;
        const pm = prefixRe.exec(innerText);
        if (pm) {
          add('disguised-step-prefix', 'warning', file, lineNumberAt(raw, ht.index), `Disguised sequence prefix "${pm[1].trim()}" detected in heading or label.`, innerText.slice(0, 80));
        }
      }

      // 12. v6.0 control-overload (> 6 buttons in a single card/article)
      const cardBlocks = findNestedElements(
        noComments,
        /<(article|[a-z][a-z0-9-]*)\b([^>]*)>/gi,
        (m) => m[1],
      );
      for (const cb of cardBlocks) {
        const isArticle = cb.match[1].toLowerCase() === 'article';
        const isPaperCard = /class\s*=\s*["'][^"']*\bforge-paper-card\b/i.test(cb.match[2] || '');
        if (!isArticle && !isPaperCard) continue;
        const btns = cb.inner.match(/<button\b/gi) || [];
        if (btns.length > 6) {
          add('control-overload', 'warning', file, lineNumberAt(raw, cb.index), `Card/article contains ${btns.length} buttons (target <= 5-6 controls per module).`, snippetAt(raw, cb.index));
        }
      }

      // 13. v6.0 copy-cta-spam (> 3 Copy CTA buttons on a single page)
      const copyBtnIndices = new Set();
      const dataCopyRe = /<(?:button|a)\b[^>]*\bdata-copy\b[^>]*>/gi;
      let dcm;
      while ((dcm = dataCopyRe.exec(noComments)) !== null) copyBtnIndices.add(dcm.index);
      const btnTextRe = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
      let btm;
      while ((btm = btnTextRe.exec(noComments)) !== null) {
        const txt = btm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (/^copy\b/i.test(txt)) copyBtnIndices.add(btm.index);
      }
      if (copyBtnIndices.size > 3) {
        add('copy-cta-spam', 'warning', file, 1, `Found ${copyBtnIndices.size} Copy buttons on one page (target <= 2-3 primary copy affordances).`, 'Consolidate redundant Copy CLI buttons.');
      }

      // 14. v6.0 track full-bleed bands wrapping .container for double-gutter check
      const bandBlocks = findNestedElements(
        noComments,
        /<([a-z][a-z0-9-]*)\b[^>]*class\s*=\s*["']([^"']*\b(?:forge-mosaic-band|band--[a-z0-9_-]+|section-band)\b[^"']*)["'][^>]*>/gi,
        (m) => m[1],
      );
      for (const bb of bandBlocks) {
        if (/class\s*=\s*["'][^"']*\bcontainer\b/i.test(bb.inner)) {
          const classes = (bb.match[2] || '').toLowerCase().match(/\b(?:forge-mosaic-band|band--[a-z0-9_-]+|section-band)\b/g) || [];
          for (const cls of classes) {
            bandClassesWrappingContainer.push({ cls, file, line: lineNumberAt(raw, bb.index), snippet: snippetAt(raw, bb.index) });
          }
        }
      }

      // 15. v6.3 generic-monogram-badge (1-2 letter non-SVG brand mark or header hamburger button)
      const monogramMarks = findNestedElements(
        noComments,
        /<(span|div)\b[^>]*class\s*=\s*["'][^"']*\b(?:brand__mark|logo-box|brand-mark|logo__box|brand-badge|logo__mark)\b[^"']*["'][^>]*>/gi,
        (m) => m[1],
      );
      for (const mm of monogramMarks) {
        if (/<svg\b/i.test(mm.inner)) continue;
        const innerText = mm.inner.replace(/<[^>]+>/g, '').replace(/\s+/g, '').trim();
        if (/^[A-Za-z0-9]{1,2}$/.test(innerText)) {
          add(
            'generic-monogram-badge',
            'warning',
            file,
            lineNumberAt(raw, mm.index),
            `Generic ${innerText.length}-character text monogram badge ("${innerText}") detected; replace with a bespoke SVG emblem (kb_forge "icons" brand-matrix).`,
            snippetAt(raw, mm.index),
          );
        }
      }
      const headerBlocks = findNestedElements(
        noComments,
        /<(header)\b[^>]*>/gi,
        (m) => m[1],
      );
      for (const hb of headerBlocks) {
        const burgerRe = /<(?:button|a|span|div|svg)\b[^>]*(?:\bhamburger\b|\bburger-icon\b)[^>]*>/gi;
        const bm = burgerRe.exec(hb.inner);
        if (bm) {
          const absIdx = hb.index + hb.match[0].length + bm.index;
          add(
            'generic-monogram-badge',
            'warning',
            file,
            lineNumberAt(raw, absIdx),
            'Header hamburger/burger-icon menu control detected; expose concise top-level navigation links directly on desktop.',
            snippetAt(raw, absIdx),
          );
        }
      }

      // 16. v6.3/v6.6 missing-ui-icons (multi-section pages: >=1 icon for 4-5 controls, >=3 icons for 6+ controls)
      const sectionMatches = noComments.match(/<section\b/gi) || [];
      totalSectionCount += sectionMatches.length;
      const inlineScriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
      let ism;
      while ((ism = inlineScriptRe.exec(noComments)) !== null) {
        if (/requestAnimationFrame\s*\(|\.animate\s*\(|mountLightField|mountScrollStage|createSpring/i.test(ism[1] || '')) {
          hasLivingMotion = true;
        }
      }
      const navBlocks = findNestedElements(noComments, /<(nav)\b[^>]*>/gi, (m) => m[1]);
      const buttonMatches = noComments.match(/<button\b/gi) || [];
      let navLinkCount = 0;
      for (const nb of navBlocks) {
        navLinkCount += (nb.inner.match(/<a\b/gi) || []).length;
      }
      const totalControlCount = buttonMatches.length + navLinkCount;
      if (sectionMatches.length >= 3 && totalControlCount >= 4) {
        const btnBlocks = findNestedElements(noComments, /<(button)\b[^>]*>/gi, (m) => m[1]);
        const dotBtnBlocks = findNestedElements(
          noComments,
          /<([a-z][a-z0-9-]*)\b[^>]*class\s*=\s*["'][^"']*\bbtn\b[^"']*["'][^>]*>/gi,
          (m) => m[1],
        );
        const tabBlocks = findNestedElements(
          noComments,
          /<([a-z][a-z0-9-]*)\b[^>]*\brole\s*=\s*["']tab["'][^>]*>/gi,
          (m) => m[1],
        );
        const uiContainers = [...headerBlocks, ...navBlocks, ...btnBlocks, ...dotBtnBlocks, ...tabBlocks];
        const uiSvgKeys = new Set();
        for (const uc of uiContainers) {
          const svgRe = /<svg\b([^>]*)>/gi;
          let sm;
          while ((sm = svgRe.exec(uc.inner)) !== null) {
            const attrs = sm[1] || '';
            if (/\b(?:monument|iso-stage|conveyor|chart)\b/i.test(attrs)) continue;
            const wm = /\bwidth\s*=\s*["']?(\d+(?:\.\d+)?)(?:px)?["']?/i.exec(attrs);
            const hm = /\bheight\s*=\s*["']?(\d+(?:\.\d+)?)(?:px)?["']?/i.exec(attrs);
            const wOk = !wm || Number.parseFloat(wm[1]) <= 64;
            const hOk = !hm || Number.parseFloat(hm[1]) <= 64;
            if (wOk && hOk) uiSvgKeys.add(uc.index + uc.match[0].length + sm.index);
          }
        }
        const requiredIcons = totalControlCount >= 6 ? 3 : 1;
        if (uiSvgKeys.size < requiredIcons) {
          add(
            'missing-ui-icons',
            'warning',
            file,
            1,
            `Multi-section page (${sectionMatches.length} sections, ${totalControlCount} controls) has only ${uiSvgKeys.size} inline SVG UI icon(s) inside <header>, <nav>, <button>, .btn, or [role="tab"] (target >= ${requiredIcons}).`,
            'Use crisp 16-18px inline SVG icons via kb_forge("icons") or bundled Lucide.',
          );
        }
      }

      // 17. v6.4 repeated-section-eyebrow (>=3 sections opening with repeated eyebrow/kicker/section-label)
      const sectionBlocks = findNestedElements(
        noComments,
        /<(section)\b([^>]*)>/gi,
        (m) => m[1],
      );
      const eyebrowSections = [];
      const eyebrowClassRe = /class\s*=\s*["'][^"']*\b(?:eyebrow|kicker|section-label|section-tag|section-badge|category-tag|pill-label|chapter-tag)\b[^"']*["']/i;
      for (const sb of sectionBlocks) {
        const openingChunk = sb.inner.slice(0, 400);
        if (eyebrowClassRe.test(openingChunk)) {
          eyebrowSections.push(sb);
        }
      }
      if (eyebrowSections.length >= 3) {
        add(
          'repeated-section-eyebrow',
          'warning',
          file,
          lineNumberAt(raw, eyebrowSections[0].index),
          `${eyebrowSections.length} sections open with repeated eyebrow/kicker/section-label elements; cut repetitive tags so page rhythm breathes.`,
          snippetAt(raw, eyebrowSections[0].index),
        );
      }

      // 18. v6.4 uniform-section-cadence (>=4 sections sharing the exact same non-empty class signature)
      if (sectionBlocks.length >= 4) {
        const classCounts = new Map();
        for (const sb of sectionBlocks) {
          const cm = /\bclass\s*=\s*["']([^"']*)["']/i.exec(sb.match[2] || '');
          if (!cm) continue;
          const normCls = cm[1].trim().split(/\s+/).filter(Boolean).sort().join(' ');
          if (!normCls) continue;
          const entry = classCounts.get(normCls) || { count: 0, first: sb };
          entry.count += 1;
          classCounts.set(normCls, entry);
        }
        for (const [normCls, entry] of classCounts.entries()) {
          if (entry.count >= 4) {
            add(
              'uniform-section-cadence',
              'warning',
              file,
              lineNumberAt(raw, entry.first.index),
              `${entry.count} sections share identical layout class "${normCls}"; vary spatial idioms and chapter pacing instead of repeating one template.`,
              snippetAt(raw, entry.first.index),
            );
          }
        }
      }

      // 19. v6.5 aria-label-on-generic (axe-core aria-prohibited-attr)
      const genericLabelRe = /<(div|span)\b([^>]*\baria-label\s*=\s*["'][^"']+["'][^>]*)>/gi;
      let glm;
      while ((glm = genericLabelRe.exec(noComments)) !== null) {
        const tag = glm[1].toLowerCase();
        const attrs = glm[2] || '';
        const roleMatch = /\brole\s*=\s*["']([^"']+)["']/i.exec(attrs);
        const roleVal = roleMatch ? roleMatch[1].trim().toLowerCase() : '';
        if (!roleVal || roleVal === 'generic' || roleVal === 'presentation' || roleVal === 'none') {
          add(
            'aria-label-on-generic',
            'error',
            file,
            lineNumberAt(raw, glm.index),
            `aria-label on generic <${tag}> without a valid ARIA role causes axe-core aria-prohibited-attr; add role="region" / role="img" / role="group" or use a semantic landmark.`,
            snippetAt(raw, glm.index),
          );
        }
      }

      // 20. v6.5 invalid-tabpanel-element (axe-core aria-allowed-role)
      const tabpanelRe = /<(article|section|main|aside|nav|header|footer)\b[^>]*\brole\s*=\s*["']tabpanel["'][^>]*>/gi;
      let tpm;
      while ((tpm = tabpanelRe.exec(noComments)) !== null) {
        const tag = tpm[1].toLowerCase();
        add(
          'invalid-tabpanel-element',
          'warning',
          file,
          lineNumberAt(raw, tpm.index),
          `role="tabpanel" on semantic <${tag}> triggers axe-core aria-allowed-role; use <div role="tabpanel"> instead.`,
          snippetAt(raw, tpm.index),
        );
      }

      // 21. v6.6 label-content-name-mismatch (axe-core label-content-name-mismatch)
      const interactiveBlocks = findNestedElements(
        noComments,
        /<(button|a)\b([^>]*)>/gi,
        (m) => m[1],
      );
      for (const ib of interactiveBlocks) {
        const tag = ib.match[1].toLowerCase();
        const attrs = ib.match[2] || '';
        const ariaMatch = /\baria-label\s*=\s*["']([^"']+)["']/i.exec(attrs);
        if (!ariaMatch) continue;
        const ariaLabel = ariaMatch[1].trim();
        const strippedVis = ib.inner
          .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
          .replace(/<span\b[^>]*class\s*=\s*["'][^"']*\b(?:sr-only|visually-hidden)\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&[a-z#0-9]+;/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const alnumOnly = strippedVis.replace(/[^a-z0-9]/gi, '');
        if (alnumOnly.length < 2) continue;
        const normAria = ariaLabel.toLowerCase().replace(/\s+/g, ' ').trim();
        const normVis = strippedVis.toLowerCase();
        if (!normAria.includes(normVis)) {
          add(
            'label-content-name-mismatch',
            'error',
            file,
            lineNumberAt(raw, ib.index),
            `Visible text "${strippedVis}" on <${tag}> is not contained in aria-label="${ariaLabel}" (triggers axe-core label-content-name-mismatch); omit aria-label or include the visible text verbatim.`,
            snippetAt(raw, ib.index),
          );
        }
      }

      // 22. v6.6 boring-slider-demo (<input type="range"> paired with tablist / >=3 preset tabs)
      for (const sb of sectionBlocks) {
        const hasRange = /<input\b[^>]*\btype\s*=\s*["']range["']/i.test(sb.inner);
        if (!hasRange) continue;
        const hasTablist = /\brole\s*=\s*["']tablist["']/i.test(sb.inner);
        const tabHits = sb.inner.match(/\brole\s*=\s*["']tab["']|\bdata-(?:scenario|preset|demo|tab)\s*=/gi) || [];
        if (hasTablist || tabHits.length >= 3) {
          add(
            'boring-slider-demo',
            'warning',
            file,
            lineNumberAt(raw, sb.index),
            'Range slider paired with preset tabs detected; replace generic AI slider-demo widgets with direct artifact manipulation, scroll-scrubbing, or live animated playback.',
            snippetAt(raw, sb.index),
          );
        }
      }
    }

    if (ext === '.js' || ext === '.mjs') {
      hasAssetFiles = true;
      if (/requestAnimationFrame\s*\(|\.animate\s*\(|mountLightField|mountScrollStage|createSpring/i.test(raw)) {
        hasLivingMotion = true;
      }
      const literals = extractJsStringLiterals(raw);
      for (const lit of literals) {
        const s = lit.value;
        // Skip SVG/HTML attribute checks inside JS template literals (unescape \" and \')
        const unescaped = s.replace(/\\(["'])/g, '$1');
        const svgAuto = /<svg\b[^>]*\bheight\s*=\s*["']auto["'][^>]*>/i.exec(unescaped);
        if (svgAuto) {
          add('svg-height-auto', 'error', file, lineNumberAt(raw, lit.index + svgAuto.index), 'Invalid SVG attribute height="auto" inside JS string.', snippetAt(raw, lit.index));
        }
        if (s.includes('\u00b7')) {
          add('middle-dot', 'warning', file, lineNumberAt(raw, lit.index + s.indexOf('\u00b7')), 'Middle dot (U+00B7) found in JS string literal.', snippetAt(raw, lit.index));
        }
        if (s.includes('\u2014')) {
          add('em-dash', 'error', file, lineNumberAt(raw, lit.index + s.indexOf('\u2014')), 'Em dash (U+2014) found in JS string literal.', snippetAt(raw, lit.index));
        }
        for (const em of findRealEmojis(s)) {
          add('emoji', 'error', file, lineNumberAt(raw, lit.index + em.index), `Emoji (${em.ch}) found in JS string literal.`, snippetAt(raw, lit.index));
        }
      }
      if (/tabular-nums/i.test(raw)) hasTabularNums = true;
    }
  }

  // Evaluate corpus-wide rules
  if (beigeHits.length > 0 && terracottaHits.length > 0) {
    const b = beigeHits[0];
    const t = terracottaHits[0];
    add(
      'gen4-beige-terracotta',
      'error',
      t.file,
      t.line,
      `Gen-4 warm-beige/terracotta uniform detected (${b.hex} paired with ${t.hex}).`,
      t.snippet,
    );
  }

  if (hasSpaceGrotesk && hasInstrumentSerifItalic) {
    add(
      'font-cliche-grotesk-instrument',
      'warning',
      hasInstrumentSerifItalic.file,
      hasInstrumentSerifItalic.line,
      'Space Grotesk + italic Instrument Serif font cliché detected.',
      hasInstrumentSerifItalic.snippet,
    );
  }

  // Deduplicate missing font warnings/errors by font family name
  const reportedMissingFonts = new Set();
  for (const df of declaredFonts) {
    const key = df.name.toLowerCase();
    if (loadedFonts.has(key) || reportedMissingFonts.has(key)) continue;
    reportedMissingFonts.add(key);
    add(
      'missing-font',
      'error',
      df.file,
      df.line,
      `Declared font "${df.name}" has no matching Google Fonts <link> or @font-face rule.`,
      df.snippet,
    );
  }

  if (kpiSignalCount >= 3 && !hasTabularNums) {
    add(
      'missing-tabular-nums',
      'warning',
      files[0] || absDir,
      1,
      `Detected ${kpiSignalCount} numeric KPI/spec signals without tabular-nums in CSS.`,
      'Add font-variant-numeric: tabular-nums;',
    );
  }

  // v6.0 missing-regular-weight on body/sans Google Fonts
  const hasAnyBodyWith400 = googleWeightSpecs.some((s) => !s.isMono && s.has400);
  if (!hasAnyBodyWith400) {
    const missing400 = googleWeightSpecs.find((s) => !s.isMono && s.hasMidOrBold && !s.has400 && !s.hasRange);
    if (missing400) {
      add(
        'missing-regular-weight',
        'warning',
        missing400.file,
        missing400.line,
        `Google Font "${missing400.name}" omits regular weight 400 (load 400 on your body font for crisp readability).`,
        missing400.snippet,
      );
    }
  }

  // v6.0 display-font-as-body
  const resolveFontRef = (entry) => {
    if (!entry) return '';
    const rawName = entry.name || '';
    const varMatch = /^var\(\s*(--font[a-z0-9-]*)/i.exec(entry.rawValue || rawName);
    if (varMatch && cssCustomFontVars.has(varMatch[1].toLowerCase())) {
      return cssCustomFontVars.get(varMatch[1].toLowerCase());
    }
    return rawName;
  };
  const bodyFontCandidate = resolveFontRef(bodyOverrideFont || htmlOrBodyFont);
  if (bodyFontCandidate && DISPLAY_ONLY_FONTS.has(bodyFontCandidate.toLowerCase())) {
    const src = bodyOverrideFont || htmlOrBodyFont;
    add(
      'display-font-as-body',
      'warning',
      src.file,
      src.line,
      `Display-only font "${bodyFontCandidate}" is used for body/UI copy. Pair it with a neutral weight-400 body font.`,
      src.snippet,
    );
  }

  // v6.0 double-gutter-padding
  const reportedDoubleGutter = new Set();
  for (const hit of bandClassesWrappingContainer) {
    if (!bandClassesWithHorizPad.has(hit.cls) || reportedDoubleGutter.has(hit.cls)) continue;
    reportedDoubleGutter.add(hit.cls);
    add(
      'double-gutter-padding',
      'warning',
      hit.file,
      hit.line,
      `Full-bleed band ".${hit.cls}" adds horizontal padding while wrapping ".container" (double-gutter indentation).`,
      hit.snippet,
    );
  }

  if (workshopFingerprints.size >= 3) {
    const list = Array.from(workshopFingerprints).sort().join(', ');
    add(
      'kb-house-uniform',
      'warning',
      files[0] || absDir,
      1,
      `Detected ${workshopFingerprints.size} optional KB workshop generators stacked together (${list}). Avoid cloning the KB's own showcase formula; pick at most 1 opt-in stylistic forge only when the brief fits, and invent a domain-native visual world.`,
      list,
    );
  }

  if (totalSectionCount >= 3 && hasAssetFiles && !hasLivingMotion) {
    add(
      'static-dead-page',
      'warning',
      files[0] || absDir,
      1,
      'Multi-section page has 0 CSS @keyframes, 0 animation-timeline rules, and 0 JS animation hooks; add at least 2 lightweight living motion layers (ambient centerpiece + scroll/tactile response).',
      'Add @keyframes / animation-timeline / requestAnimationFrame',
    );
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const durationMs = Math.round((performance.now() - t0) * 100) / 100;

  return {
    ok: errorCount === 0,
    scope: 'hygiene-only',
    advisory:
      'Static lint verifies code hygiene only; it cannot verify composition, focal hierarchy, section continuity, visual transitions, or mobile performance. Run separate visual & performance QA or declare them unverified.',
    dir: absDir,
    filesScanned: files.length,
    durationMs,
    errorCount,
    warningCount,
    issues,
  };
}

/* ─────────────────────────────── CLI ─────────────────────────────── */

function runCli() {
  const args = process.argv.slice(2);
  let dir = '';
  let json = false;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dir' && args[i + 1]) {
      dir = args[i + 1];
      i += 1;
    } else if (args[i].startsWith('--dir=')) {
      dir = args[i].slice(6);
    } else if (args[i] === '--json') {
      json = true;
    } else if (!args[i].startsWith('--') && !dir) {
      dir = args[i];
    }
  }

  if (!dir) {
    console.error('Usage: node tools/lint-slop.mjs --dir <path> [--json]');
    process.exit(1);
  }

  const report = lintBuildDir(dir);
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `lint-slop: ${report.ok ? 'PASS' : 'FAIL'} (${report.filesScanned} files, ${report.durationMs}ms, ${report.errorCount} errors, ${report.warningCount} warnings)`,
    );
    console.log(
      '  Note: hygiene-only gate — does NOT verify composition, hierarchy, section continuity, transitions, or Lighthouse performance.',
    );
    for (const issue of report.issues) {
      const tag = issue.severity === 'error' ? 'ERROR' : 'WARN ';
      console.log(`  [${tag}] ${issue.rule} ${issue.file}:${issue.line} — ${issue.message}`);
    }
  }
  process.exit(report.errorCount > 0 ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runCli();
}
