#!/usr/bin/env node
/**
 * lint-slop.mjs — Zero-dependency, <50ms, 0-LLM-token visual/copy slop linter.
 * Scans HTML, CSS, JS, and MJS files inside a build directory for common
 * anti-patterns, missing web fonts, accessibility defects, and AI uniforms.
 * 63 static rules + 5 workshop detectors = 68 checks.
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

const SPOTLIGHT_ARIA_PREFIX_RE = /^(feature|spotlight|select|view|show)\b[\s:\u2013\u2014-]*/i;

function stripMarkupToVisibleText(innerHtml) {
  return innerHtml
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<span\b[^>]*class\s*=\s*["'][^"']*\b(?:sr-only|visually-hidden)\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkSpotlightAriaMismatch(ariaLabel, visibleText) {
  const trimmedAria = ariaLabel.trim();
  const pm = SPOTLIGHT_ARIA_PREFIX_RE.exec(trimmedAria);
  if (!pm) return false;
  const kw = pm[1].toLowerCase();
  if (kw !== 'spotlight' && !/^(?:feature|select|view|show)\s+/i.test(trimmedAria)) return false;
  const vis = visibleText.trim();
  const visAlnum = vis.replace(/\$\{[^}]*\}/g, 'X').replace(/[^a-z0-9]/gi, '');
  if (visAlnum.length < 1) return false;
  const normVis = vis.toLowerCase();
  if (normVis.startsWith(kw)) return false;
  const normAria = trimmedAria.toLowerCase().replace(/\s+/g, ' ').trim();
  if (normAria.startsWith(normVis)) return false;
  return true;
}

function scanJsSpotlightAria(jsSrc, raw, file, baseOffset, add) {
  const cleanJs = stripJsComments(jsSrc);
  const seen = new Set();

  const btnOrTabRe = /<(?:(button)\b([^>]*)|([a-z][a-z0-9-]*)\b([^>]*\brole\s*=\s*["']tab["'][^>]*))>/gi;
  const blocks = findNestedElements(cleanJs, btnOrTabRe, (m) => m[1] || m[3]);
  for (const b of blocks) {
    const attrs = (b.match[2] ?? b.match[4] ?? '').replace(/\\(["'])/g, '$1');
    const ariaM = /\baria-label\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (!ariaM) continue;
    const vis = stripMarkupToVisibleText(b.inner.replace(/\\(["'])/g, '$1'));
    if (checkSpotlightAriaMismatch(ariaM[1], vis)) {
      const absIdx = baseOffset + b.index;
      const key = `tpl:${absIdx}`;
      if (seen.has(key)) continue;
      seen.add(key);
      add(
        'spotlight-aria-label-mismatch',
        'warning',
        file,
        lineNumberAt(raw, absIdx),
        `aria-label="${ariaM[1].trim()}" uses a Feature/Spotlight/Select/View/Show prefix while visible text "${vis.slice(0, 40)}" does not (WCAG 2.5.3 label-content-name-mismatch risk). Start aria-label with the visible text verbatim or omit redundant aria-label.`,
        snippetAt(raw, absIdx),
      );
    }
  }

  const setAttrRe = /(?:([a-zA-Z_$][\w$.]*)\.)?setAttribute\(\s*['"]aria-label['"]\s*,\s*(`(?:\\.|[^`])*`|'(?:\\.|[^'])*'|"(?:\\.|[^"])*")\s*\)/g;
  let sam;
  while ((sam = setAttrRe.exec(cleanJs)) !== null) {
    const receiver = sam[1] || '';
    const ariaVal = sam[2].slice(1, -1).trim();
    const pm = SPOTLIGHT_ARIA_PREFIX_RE.exec(ariaVal);
    if (!pm) continue;
    const kw = pm[1].toLowerCase();
    if (kw !== 'spotlight' && !/^(?:feature|select|view|show)\s+/i.test(ariaVal)) continue;

    if (receiver) {
      const escRec = receiver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const winStart = Math.max(0, sam.index - 320);
      const winEnd = Math.min(cleanJs.length, sam.index + sam[0].length + 320);
      const ctx = cleanJs.slice(winStart, winEnd);
      const innerRe = new RegExp(`${escRec}\\.innerHTML\\s*=\\s*(\`(?:\\\\.|[^\`])*\`|'(?:\\\\.|[^'])*'|"(?:\\\\.|[^"])*")`);
      const textRe = new RegExp(`${escRec}\\.textContent\\s*=\\s*(\`(?:\\\\.|[^\`])*\`|'(?:\\\\.|[^'])*'|"(?:\\\\.|[^"])*")`);
      const innerM = innerRe.exec(ctx);
      const textM = textRe.exec(ctx);
      if (textM) {
        const txtVal = textM[1].slice(1, -1).trim();
        if (txtVal.toLowerCase().startsWith(kw)) continue;
      } else if (innerM) {
        const innerVis = stripMarkupToVisibleText(innerM[1].slice(1, -1));
        const innerAlnum = innerVis.replace(/\$\{[^}]*\}/g, 'X').replace(/[^a-z0-9]/gi, '');
        if (innerAlnum.length < 1) continue;
        if (innerVis.toLowerCase().startsWith(kw)) continue;
      }
    }

    const absIdx = baseOffset + sam.index;
    const key = `set:${absIdx}`;
    if (seen.has(key)) continue;
    seen.add(key);
    add(
      'spotlight-aria-label-mismatch',
      'warning',
      file,
      lineNumberAt(raw, absIdx),
      `setAttribute('aria-label', "${ariaVal.slice(0, 60)}") uses a Feature/Spotlight/Select/View/Show prefix that can mismatch visible button/tab text (WCAG 2.5.3 label-content-name-mismatch). Start aria-label with the visible text verbatim or omit redundant aria-label.`,
      snippetAt(raw, absIdx),
    );
  }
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
  // v7.0 corpus accumulators
  const hardwareMetaphorHits = [];
  const devSoftwareHits = [];
  const hardwareProductHits = [];
  let hasLightGroundSignal = false;
  let hasDarkBodyGround = false;
  let paleGroundHits = 0;
  let obsidianSlateHits = 0;
  let neonCyanHits = 0;
  let hasFixedBottomDock = null;
  let hasDockClearance = false;
  const darkWidgetCardClasses = new Set();
  const htmlWidgetCandidates = [];
  const htmlDockNavs = [];
  const darkCssVars = new Set();
  // v7.1 corpus accumulators
  const espressoHits = [];
  const peachHits = [];
  let hasRootOverflowClip = false;
  let mobileBareOneFrHit = null;
  let hasCmdCodeOverflowX = false;
  let hasPreOverflowX = false;
  const twoColGridClasses = new Set();
  let hasMapContext = false;
  const htmlCmdCodeCandidates = [];
  const htmlSplitSectionRecords = [];
  // v7.5 corpus accumulators
  let totalH2Count = 0;
  let screamingH2Hit = null;
  const cardGridClasses = new Set();
  const boxedCardClasses = new Set();
  let hasFocusVisibleRule = false;
  let hasAriaLiveAttr = false;
  let hasInteractiveUxControls = false;
  let hasStatWallSignal = false;
  let lastSectionTabCount = 0;
  const htmlCardGridSections = [];

  // Pass 0: collect CSS custom properties holding dark hex colors (e.g. --chassis: #0b1216)
  for (const f of files) {
    if (!/\.(?:css|html|htm)$/i.test(f)) continue;
    const rawVarSrc = fs.readFileSync(f, 'utf8');
    const varDefRe = /(--[a-z0-9_-]+)\s*:\s*(#(?:0[0-9a-f]{5}|1[0-9a-f]{5}|0[0-9a-f]{2}|1[0-9a-f]{2})\b)/gi;
    let vdm;
    while ((vdm = varDefRe.exec(rawVarSrc)) !== null) {
      darkCssVars.add(vdm[1].toLowerCase());
    }
  }

  const inspectCssForV6 = (cleanCss, raw, file, baseOffset) => {
    scanCssFontSizes(cleanCss, raw, file, baseOffset, add);
    for (const cls of scanDoubleGutterCss(cleanCss)) bandClassesWithHorizPad.add(cls);

    if (/color-scheme\s*:\s*light\b/i.test(cleanCss)) hasLightGroundSignal = true;

    // v7.1 mobile-grid-clip-trap: track overflow-x: clip on html/body + bare 1fr inside max-width media blocks
    const maxWRe = /@media\s*\([^)]*max-width\s*:[^)]*\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/gi;
    let mwm;
    while ((mwm = maxWRe.exec(cleanCss)) !== null) {
      const bareMatch = /grid-template-columns\s*:\s*1fr\s*(?:;|})/i.exec(mwm[1]);
      if (bareMatch && !mobileBareOneFrHit) {
        const absIdx = baseOffset + mwm.index + bareMatch.index;
        mobileBareOneFrHit = { file, line: lineNumberAt(raw, absIdx), snippet: snippetAt(raw, absIdx) };
      }
    }

    const blockRe = /([^{}]+)\{([^{}]*)\}/g;
    let bm;
    while ((bm = blockRe.exec(cleanCss)) !== null) {
      const selector = bm[1].trim();
      const decls = bm[2];
      if (/^@font-face/i.test(selector) || /^@keyframes/i.test(selector)) continue;

      if (/(?:^|,)\s*(?:html|body)\s*(?:,|$)/i.test(selector) && /\boverflow-x\s*:\s*clip\b/i.test(decls)) {
        hasRootOverflowClip = true;
      }
      if (/\boverflow(?:-x)?\s*:\s*auto\b/i.test(decls)) {
        if (/(?:cmd|command|snippet|install|beat)[^{]*\bcode\b/i.test(selector)) hasCmdCodeOverflowX = true;
        if (/\bpre\b/i.test(selector)) hasPreOverflowX = true;
      }
      if (/:focus-visible\b/i.test(selector)) {
        hasFocusVisibleRule = true;
      }

      // v7.5 screaming-section-headings: capture max font-size on h2 or --text-h2
      const h2MaxFromVal = (val) => {
        const s = String(val || '').trim();
        const clampParts = /^clamp\(\s*([^,]+),([^,]+),\s*([^)]+)\)/i.exec(s);
        const target = clampParts ? clampParts[3].trim() : s;
        const remM = /^([0-9]*\.?[0-9]+)rem$/i.exec(target);
        if (remM) return Number.parseFloat(remM[1]) * 16;
        const pxM = /^([0-9]*\.?[0-9]+)px$/i.exec(target);
        if (pxM) return Number.parseFloat(pxM[1]);
        return 0;
      };
      const textH2Var = /--text-h2\s*:\s*([^;]+)/i.exec(decls);
      if (textH2Var) {
        const maxPx = h2MaxFromVal(textH2Var[1]);
        if (maxPx >= 54.4 && !screamingH2Hit) {
          const absIdx = baseOffset + bm.index + bm[1].length + 1 + textH2Var.index;
          screamingH2Hit = { px: maxPx, file, line: lineNumberAt(raw, absIdx), snippet: snippetAt(raw, absIdx) };
        }
      }
      if (selector.split(',').some((p) => { const t = p.trim().toLowerCase(); return t === 'h2' || t.endsWith(' h2'); })) {
        const fsM = /\bfont-size\s*:\s*([^;]+)/i.exec(decls);
        if (fsM && !/^var\(/i.test(fsM[1].trim())) {
          const maxPx = h2MaxFromVal(fsM[1]);
          if (maxPx >= 54.4 && !screamingH2Hit) {
            const absIdx = baseOffset + bm.index + bm[1].length + 1 + fsM.index;
            screamingH2Hit = { px: maxPx, file, line: lineNumberAt(raw, absIdx), snippet: snippetAt(raw, absIdx) };
          }
        }
      }

      // v7.5 monotonous-card-grid-slop: track uniform 3/4-column grids + boxed cards
      const gtcMatch = /\bgrid-template-columns\s*:\s*([^;]+)/i.exec(decls);
      if (gtcMatch && /\bdisplay\s*:\s*grid\b/i.test(decls)) {
        const trackVal = gtcMatch[1].trim();
        const isTwoCol = /(?:minmax\([^)]+\)|[\d.]+(?:fr|rem|px|%))\s+(?:minmax\([^)]+\)|[\d.]+(?:fr|rem|px|%))/i.test(trackVal) && !/(?:repeat\(|\bauto\b.*\bauto\b)/i.test(trackVal);
        if (isTwoCol) {
          const clsList = selector.match(/\.[a-z0-9_-]+/gi) || [];
          for (const c of clsList) twoColGridClasses.add(c.slice(1).toLowerCase());
        }
        if (/repeat\(\s*[34]\s*,/i.test(trackVal)) {
          const clsList = selector.match(/\.[a-z0-9_-]+/gi) || [];
          for (const c of clsList) cardGridClasses.add(c.slice(1).toLowerCase());
        }
      }
      const hasBoxBorder = /\bborder\s*:\s*[^;]*(?:1px|2px)\s+solid\b/i.test(decls);
      const hasBoxShadow = /\bbox-shadow\s*:\s*(?!none\b)[^;]+/i.test(decls);
      if (hasBoxBorder && hasBoxShadow && /\bcard|tile|feature|panel|box\b/i.test(selector)) {
        const clsList = selector.match(/\.[a-z0-9_-]+/gi) || [];
        for (const c of clsList) boxedCardClasses.add(c.slice(1).toLowerCase());
      }

      const absBlockIdx = baseOffset + bm.index;
      // v7.0 detect light/dark primary ground & dark rounded widget card classes
      const bgMatch = /\bbackground(?:-color)?\s*:\s*([^;]+)/i.exec(decls);
      const bgVal = bgMatch ? bgMatch[1] : '';
      const bgVarMatch = /var\(\s*(--[a-z0-9_-]+)/i.exec(bgVal);
      const isDarkVarBg = Boolean(bgVarMatch && darkCssVars.has(bgVarMatch[1].toLowerCase()));
      const isDarkBgDecl = bgMatch && (isDarkVarBg || /#(?:0[0-9a-f]{5}|1[0-9a-f]{5}|0[0-9a-f]{2}|1[0-9a-f]{2})\b|rgba?\(\s*(?:[0-9]|[12][0-9]|3[0-2])\s*,\s*(?:[0-9]|[12][0-9]|3[0-2])\s*,\s*(?:[0-9]|[12][0-9]|3[0-8])/i.test(bgVal));
      const isLightBgDecl = bgMatch && /#(?:f[0-9a-f]{5}|e[8-9a-f][0-9a-f]{4}|fff|ffffff)\b/i.test(bgVal);
      const hasRadiusDecl = /\bborder-radius\s*:\s*(?!0(?:px|rem|em|%)?\s*(?:;|$))/i.test(decls);

      if (/(?:^|,)\s*(?:html|body)\s*(?:,|$)/i.test(selector)) {
        if (isDarkBgDecl) hasDarkBodyGround = true;
        if (isLightBgDecl) hasLightGroundSignal = true;
      }
      if (/--bg\s*:\s*#(?:f[0-9a-f]{5}|e[8-9a-f][0-9a-f]{4})\b/i.test(decls)) hasLightGroundSignal = true;
      if (/--bg\s*:\s*#(?:0[0-9a-f]{5}|1[0-9a-f]{5})\b/i.test(decls)) hasDarkBodyGround = true;

      if (isDarkBgDecl && hasRadiusDecl) {
        const clsMatches = selector.match(/\.[a-z0-9_-]+/gi) || [];
        for (const c of clsMatches) darkWidgetCardClasses.add(c.slice(1).toLowerCase());
      }

      // v2.0 Rule 62 (CSS): stretched horizontal divider line next to section heading
      if (/(?:heading|title|section-head|spotlight)[^,{]*(?:rule|line|divider|::after)/i.test(selector) && /\bflex\s*:\s*1\b/i.test(decls) && /\bheight\s*:\s*[12]px\b/i.test(decls)) {
        add(
          'starburst-or-heading-rule-slop',
          'warning',
          file,
          lineNumberAt(raw, absBlockIdx),
          `Decorative stretched divider line next to heading ("${selector}"); remove filler rules beside headings and use whitespace or typography alone.`,
          snippetAt(raw, absBlockIdx),
        );
      }

      // v7.0 floating-dock-collision check + v1.1 unconstrained-floating-dock (Rule 51)
      if (/\bposition\s*:\s*fixed\b/i.test(decls) && /\bbottom\s*:\s*(?:0|[0-9]+(?:\.[0-9]+)?(?:px|rem|em)|calc\(|env\()/i.test(decls)) {
        if (/\b(?:dock|bottom-nav|floating-nav|cmd-dock)\b/i.test(selector) && !hasFixedBottomDock) {
          hasFixedBottomDock = { file, line: lineNumberAt(raw, absBlockIdx), selector, snippet: snippetAt(raw, absBlockIdx) };
        }
        if (/\b(?:wayfinder-dock|bottom-nav|floating-nav)\b/i.test(selector) && !/\b(?:max-width|max-inline-size)\s*:|\b(?:width|inline-size)\s*:\s*min\(/i.test(decls)) {
          add(
            'unconstrained-floating-dock',
            'warning',
            file,
            lineNumberAt(raw, absBlockIdx),
            `Fixed floating dock "${selector}" lacks max-width / max-inline-size / width: min(...), risking overflow at 320px.`,
            snippetAt(raw, absBlockIdx),
          );
        }
      }
      if (/--dock-clearance\b/i.test(decls) || (/(?:hero|body|main)/i.test(selector) && /\bpadding-bottom\s*:\s*(?:calc\(|(?:[6-9]\d|\d{3,})(?:\.\d+)?px|(?:[4-9]|\d{2,})(?:\.\d+)?rem)/i.test(decls))) {
        hasDockClearance = true;
      }

      // v1.5 Rule 55: small-mobile-touch-target (explicit <40px width/height on interactive buttons/controls)
      const isDecorativeSel = /\bsvg\b|::before|::after|\.(?:badge|dot|spinner|count|chip-dot|pill-dot|led)\b|\bkbd\b|\bhr\b|\bmeter\b|\bprogress\b/i.test(selector);
      const isInteractiveBtnSel = /\b(?:button|btn|icon)\b|\[data-(?:list|action|toggle|open|close|step)\]/i.test(selector) && !isDecorativeSel;
      if (isInteractiveBtnSel && !/\bmin-(?:width|height)\s*:\s*(?:4[4-9]|[5-9]\d|\d{3,})px\b/i.test(decls)) {
        const sizeRe = /(?:^|;|\s)(width|height)\s*:\s*(\d+(?:\.\d+)?)(px|rem)\b/gi;
        let sm;
        while ((sm = sizeRe.exec(decls)) !== null) {
          const prop = sm[1].toLowerCase();
          const pxVal = sm[3].toLowerCase() === 'rem' ? Number.parseFloat(sm[2]) * 16 : Number.parseFloat(sm[2]);
          if (pxVal > 0 && pxVal < 40) {
            const absSmIdx = absBlockIdx + bm[1].length + 1 + sm.index;
            add(
              'small-mobile-touch-target',
              'warning',
              file,
              lineNumberAt(raw, absSmIdx),
              `Interactive selector "${selector}" sets ${prop}: ${sm[2]}${sm[3]} (< 40px); ensure >= 44x44px hit area on mobile (e.g. min-width/min-height: 44px or touch padding).`,
              snippetAt(raw, absSmIdx),
            );
            break;
          }
        }
      }

      // v1.5 Rule 57: muted-footer-link-contrast (low opacity / low-alpha / muted undecorated footer links)
      if (/\bfooter\b[^,{]*\ba\b/i.test(selector)) {
        const fOp = /(?:^|;|\s)opacity\s*:\s*(0?\.\d+)\b/i.exec(decls);
        const fAlpha = /color\s*:\s*rgba\(\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*(0?\.[0-5]\d*)\s*\)/i.exec(decls);
        const fMutedNoDeco = /\bcolor\s*:\s*var\(\s*--(?:ink-)?muted\s*\)/i.test(decls) && /\btext-decoration\s*:\s*none\b/i.test(decls);
        if ((fOp && Number.parseFloat(fOp[1]) < 0.75) || fAlpha || fMutedNoDeco) {
          add(
            'muted-footer-link-contrast',
            'warning',
            file,
            lineNumberAt(raw, absBlockIdx),
            `Footer link "${selector}" risks failing WCAG contrast / link-in-text-block (low opacity/alpha or muted undecorated var(--muted)). Use >= 4.5:1 ink and underline links inline.`,
            snippetAt(raw, absBlockIdx),
          );
        }
      }

      // v7.0 dimmed-contrast-trap: low opacity (0.08–0.65) on readable content selectors
      const opMatch = /(?:^|;|\s)opacity\s*:\s*(0?\.\d+)\b/i.exec(decls);
      if (opMatch) {
        const opVal = Number.parseFloat(opMatch[1]);
        const isSkippedSel = /:(?:disabled|hover|focus|active)|\[disabled\]|::(?:before|after)|\bsr-only\b|\bvisually-hidden\b|\b(?:grid|line|track|bg|backdrop|overlay|glow|pulse|led|sweep|ring|shadow|divider|rule|hairline|border|decor|skeleton|ghost-bg|watermark|noise|grain|fade-in|reveal|hidden|entering|leaving)\b/i.test(selector);
        const isReadableSel = /\b(?:article|section|p|h[1-6]|li|beat|step|stage|card|item|row|copy|text|caption|inactive|dim|muted|desc|lead|note|body|title|label|span|meta)\b/i.test(selector);
        if (opVal > 0.08 && opVal <= 0.65 && !isSkippedSel && isReadableSel) {
          const absOpIdx = absBlockIdx + bm[1].length + 1 + opMatch.index;
          add(
            'dimmed-contrast-trap',
            'warning',
            file,
            lineNumberAt(raw, absOpIdx),
            `Low opacity (${opVal}) on readable selector "${selector}" risks WCAG < 4.5:1 text contrast; use a verified --ink-dim / --ink-dim-inv token instead.`,
            snippetAt(raw, absOpIdx),
          );
        }
      }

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

    // v7.1 scrollable-region-unfocusable (file-order independent)
  if (hasCmdCodeOverflowX) {
    for (const c of htmlCmdCodeCandidates) {
      add(
        'scrollable-region-unfocusable',
        'error',
        c.file,
        c.line,
        'Horizontally scrollable <code> inside command strip lacks tabindex="0" (triggers axe-core serious scrollable-region-focusable).',
        c.snippet,
      );
    }
  }

  // v7.1 consecutive-split-layout (file-order independent)
  const splitMatches = htmlSplitSectionRecords.filter((rec) => rec.tokens.some((tok) => twoColGridClasses.has(tok)));
  if (splitMatches.length >= 4) {
    const first = splitMatches[0];
    add(
      'consecutive-split-layout',
      'warning',
      first.file,
      first.line,
      `${splitMatches.length} sections reuse 2-column split grids; vary chapter silhouettes (full-bleed band, centered showcase, horizontal ledger).`,
      first.snippet,
    );
  }

  // v7.1 warm-espresso-peach-clone signals
    const espMatch = /#0[89a-f]0[4-8]0[3-7]\b/i.exec(strippedForColors);
    if (espMatch) espressoHits.push({ hex: espMatch[0].toLowerCase(), file, line: lineNumberAt(raw, espMatch.index), snippet: snippetAt(raw, espMatch.index) });
    const peachMatch = /#(?:ffb[0-9a-f][89a-f][0-9a-f]|ffa[a-f][89a-f][0-9a-f])\b/i.exec(strippedForColors);
    if (peachMatch) peachHits.push({ hex: peachMatch[0].toLowerCase(), file, line: lineNumberAt(raw, peachMatch.index), snippet: snippetAt(raw, peachMatch.index) });

    // v7.0 cyan-obsidian-dev-cliche palette signals
    const paleMatches = strippedForColors.match(/#(?:f[0-9a-f][f][0-9a-f]{3}|e[8-f]f[0-9a-f]{3})\b/gi);
    if (paleMatches) paleGroundHits += paleMatches.length;
    const obsMatches = strippedForColors.match(/#(?:0[5-9a-f]1[0-9a-f]{3}|0[6-9a-f]0[a-f]1[0-9a-f]|1[0-4]2[0-9a-f]{3})\b/gi);
    if (obsMatches) obsidianSlateHits += obsMatches.length;
    const cyanMatches = strippedForColors.match(/#(?:38d6e8|22d3ee|06b6d4|00e5ff|6ee7f2|00d4ff|41ead4|2dd4bf)\b/gi);
    if (cyanMatches) neonCyanHits += cyanMatches.length;

    // v7.0 bolted-hardware-metaphor cues (scan non-comment source)
    const hwMatch = /\b(?:click audio|rotary[-_]dial|dial[-_]knob|audio[-_]toggle)\b/i.exec(strippedForColors);
    if (hwMatch) hardwareMetaphorHits.push({ match: hwMatch[0], file, line: lineNumberAt(raw, hwMatch.index), snippet: snippetAt(raw, hwMatch.index) });
    const devMatch = /\b(?:curl|cargo|npm|pip|brew|syscall|ebpf|cli|sdk|kubernetes|docker|dockerfile|monorepo|rustc)\b/i.exec(strippedForColors);
    if (devMatch) devSoftwareHits.push(devMatch[0]);
    const hwProdMatch = /\b(?:synth|synthesizer|preamp|amplifier|speaker|turntable|dac|modular|eurorack|guitar|mixer|headphones|camera|lens)\b/i.exec(strippedForColors);
    if (hwProdMatch) hardwareProductHits.push(hwProdMatch[0]);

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

      // 10. v6.0/v7.0 status-dot-eyebrow (eyebrow pills + LED/pulse dots inside <figure>/<header>/widget bars)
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
      const ledDotRe = /<(?:span|i|div)\b[^>]*class\s*=\s*["'][^"']*\b(?:bus-led|status-led|live-dot|pulse-dot)\b[^"']*["'][^>]*>/gi;
      let ledm;
      while ((ledm = ledDotRe.exec(noComments)) !== null) {
        add('status-dot-eyebrow', 'warning', file, lineNumberAt(raw, ledm.index), 'Decorative LED/pulsing status dot detected inside widget chrome or header; remove fake live indicators.', snippetAt(raw, ledm.index));
      }

      // 11. v6.0/v7.1 disguised-step-prefix (Proof A:, Step 1 of 4, PLATE I, DISCIPLINE II, PL-A, 01 /, or bare 01/02/03 numerals)
      const prefixRe = /(?:^|[\s>])((?:Proof|Step)\s+(?:[A-Z]|\d{1,2})(?:\s+of\s+\d{1,2})?(?::|\b)|(?:PLATE|DISCIPLINE|CHAPTER|PART|PHASE)\s+(?:I{1,3}|IV|V|VI|\d{1,2})(?:\s*\/|\b)|PL-[A-Z]\b|0\d\s*\/)/i;
      const bareNumClassRe = /\b(?:numeral|chapter-num|chapter-numeral|section-num|section-number|step-num|step-number|index-num)\b/i;
      const headingTargets = findNestedElements(
        noComments,
        /<(h[1-6]|div|span|p)\b([^>]*)>/gi,
        (m) => m[1],
      );
      for (const ht of headingTargets) {
        const isHeading = /^h[1-6]$/i.test(ht.match[1]);
        const attrStr = ht.match[2] || '';
        const hasLabelClass = /class\s*=\s*["'][^"']*\b(?:kicker|eyebrow|step|label|meta|tag|tnum|plate|discipline|code)\b/i.test(attrStr);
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
        const scriptBody = ism[1] || '';
        if (/requestAnimationFrame\s*\(|\.animate\s*\(|mountLightField|mountScrollStage|createSpring/i.test(scriptBody)) {
          hasLivingMotion = true;
        }
        const scriptOffset = ism.index + ism[0].indexOf(scriptBody);
        scanJsSpotlightAria(scriptBody, raw, file, scriptOffset, add);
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

      // 23. v7.0 toy-svg-diagram (Mermaid <rect>+arrow flowcharts & flat-bar lane placeholders)
      const svgBlocks = findNestedElements(noComments, /<(svg)\b([^>]*)>/gi, (m) => m[1]);
      for (const sv of svgBlocks) {
        const attrs = sv.match[2] || '';
        if (/\b(?:forge-iso-stage|forge-conveyor|monument-wordmark|forge-pixel-sprite)\b/i.test(attrs)) continue;
        if (/shape-rendering\s*=\s*["']crispEdges["']/i.test(attrs)) continue;
        const wAttr = /\bwidth\s*=\s*["']?(\d+(?:\.\d+)?)(?:px)?["']?/i.exec(attrs);
        if (wAttr && Number.parseFloat(wAttr[1]) <= 64) continue;
        const vbAttr = /\bviewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*["']/i.exec(attrs);
        const vbW = vbAttr ? Number.parseFloat(vbAttr[1]) : 0;
        if (vbAttr && vbW < 220) continue;

        const rectCount = (sv.inner.match(/<rect\b/gi) || []).length;
        const lineCount = (sv.inner.match(/<line\b/gi) || []).length;
        const pathCount = (sv.inner.match(/<path\b/gi) || []).length;
        const textCount = (sv.inner.match(/<text\b/gi) || []).length;
        const hasMarkers = /<marker\b|\bmarker-end\s*=/i.test(sv.inner);

        const isFlowchartSlop = rectCount >= 3 && (hasMarkers || pathCount + lineCount >= 3) && textCount >= 3;
        const isFlatBarSlop = rectCount >= 5 && lineCount >= 3 && textCount <= 12;
        if (isFlowchartSlop || isFlatBarSlop) {
          add(
            'toy-svg-diagram',
            'warning',
            file,
            lineNumberAt(raw, sv.index),
            isFlowchartSlop
              ? `Toy inline-SVG flowchart detected (${rectCount} <rect>, ${pathCount + lineCount} connectors, ${textCount} labels); replace with a real interactive DOM workbench or HiDPI <canvas> stage.`
              : `Toy flat-bar inline-SVG placeholder detected (${rectCount} <rect> bars, ${lineCount} grid/sweep lines); replace with real DOM waterfall rows or HiDPI <canvas> visualization.`,
            snippetAt(raw, sv.index),
          );
        }
      }

      // 24. v7.0 heading-order-skip (h1 -> h3 without h2)
      const htmlNoTemplates = noComments.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, maskKeepNewlines);
      const headingRe = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
      let prevLevel = 0;
      let hm;
      while ((hm = headingRe.exec(htmlNoTemplates)) !== null) {
        const level = Number.parseInt(hm[1], 10);
        if (prevLevel > 0 && level > prevLevel + 1) {
          const hText = hm[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
          add(
            'heading-order-skip',
            'error',
            file,
            lineNumberAt(raw, hm.index),
            `Heading order skipped from <h${prevLevel}> to <h${level}> ("${hText}"); keep headings sequential (h1 -> h2 -> h3).`,
            snippetAt(raw, hm.index),
          );
        }
        prevLevel = level;
      }

      // 25. v7.0/v7.1 staccato-slogan-spam ("X. Zero Y." / short or >=4 period-ended h1/h2 headings)
      const topHeadings = [];
      const h12Re = /<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
      let h12m;
      while ((h12m = h12Re.exec(htmlNoTemplates)) !== null) {
        const txt = h12m[2].replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
        if (txt) topHeadings.push({ txt, index: h12m.index });
      }
      const staccatoHits = topHeadings.filter((h) => /^[A-Z][^.!?\n]{2,40}\.\s+(?:Zero|No)\s+[^.!?\n]{2,30}\.?$/i.test(h.txt));
      const allPeriodHits = topHeadings.filter((h) => /\.$/.test(h.txt));
      const shortPeriodHits = allPeriodHits.filter((h) => h.txt.split(/\s+/).filter(Boolean).length <= 6);
      if (staccatoHits.length >= 2 || allPeriodHits.length >= 4 || (staccatoHits.length >= 1 && shortPeriodHits.length >= 3)) {
        const firstHit = staccatoHits[0] || allPeriodHits[0];
        add(
          'staccato-slogan-spam',
          'warning',
          file,
          lineNumberAt(raw, firstHit.index),
          `Repetitive AI headline cadence detected (${staccatoHits.length} "X. Zero/No Y." pattern(s), ${allPeriodHits.length} period-ended h1/h2 headings). Write natural, varied headlines.`,
          firstHit.txt.slice(0, 80),
        );
      }

      // 27. v7.1 fake-gps-coordinates (decorative °N / °E coordinates on non-map pages)
      if (/\b(?:leaflet|mapbox|maplibre|geojson|terrain|elevation|hiking|weather|flight|maritime)\b/i.test(visible)) {
        hasMapContext = true;
      }
      if (!hasMapContext) {
        const gpsMatch = /\b\d{1,2}\.\d{1,4}\s*°\s*[NS]\b/i.exec(visible);
        if (gpsMatch) {
          add(
            'fake-gps-coordinates',
            'warning',
            file,
            lineNumberAt(raw, gpsMatch.index),
            `Decorative GPS coordinates ("${gpsMatch[0]}") detected on a non-map page; remove synthetic telemetry garnish.`,
            snippetAt(raw, gpsMatch.index),
          );
        }
      }

      // 28. v7.1 invalid-dialog-landmark (<aside|section|nav role="dialog|alertdialog">)
      const dialogRe = /<(aside|section|nav)\b[^>]*\brole\s*=\s*["'](?:alert)?dialog["'][^>]*>/gi;
      let dlm;
      while ((dlm = dialogRe.exec(noComments)) !== null) {
        add(
          'invalid-dialog-landmark',
          'warning',
          file,
          lineNumberAt(raw, dlm.index),
          `role="dialog" on <${dlm[1].toLowerCase()}> triggers axe-core aria-allowed-role; use <div role="dialog"> or native <dialog>.`,
          snippetAt(raw, dlm.index),
        );
      }

      // 29. v7.1 collect cmd-strip <code> candidates (evaluated corpus-wide after CSS pass)
      const cmdBlocks = findNestedElements(noComments, /<([a-z0-9]+)\b[^>]*class\s*=\s*["'][^"']*\b(?:cmd-strip|command-strip|cmd-bar|install-row)\b[^"']*["'][^>]*>/gi, (m) => m[1]);
      for (const cb of cmdBlocks) {
        const codeRe = /<code\b([^>]*)>/gi;
        let cdm;
        while ((cdm = codeRe.exec(cb.inner)) !== null) {
          if (!/\btabindex\s*=/i.test(cdm[1] || '')) {
            const absIdx = cb.index + cb.match[0].length + cdm.index;
            htmlCmdCodeCandidates.push({ file, line: lineNumberAt(raw, absIdx), snippet: snippetAt(raw, absIdx) });
          }
        }
      }

      // 30. v7.1 collect section class tokens (evaluated corpus-wide after CSS pass)
      for (const sb of sectionBlocks) {
        const opening = sb.inner.slice(0, 320);
        const clsMatches = opening.match(/class\s*=\s*["']([^"']*)["']/gi) || [];
        const tokens = [];
        for (const attr of clsMatches) {
          tokens.push(...attr.replace(/^class\s*=\s*["']|["']$/gi, '').toLowerCase().split(/\s+/).filter(Boolean));
        }
        htmlSplitSectionRecords.push({ file, line: lineNumberAt(raw, sb.index), snippet: snippetAt(raw, sb.index), tokens });
      }

      // 26. v7.0 collect widget-card candidates & dock navs for cross-file checks
      const widgetRe = /<(figure|div|pre|aside)\b([^>]*\b(?:class|id)\s*=\s*["'][^"']*["'][^>]*)>/gi;
      let wm;
      while ((wm = widgetRe.exec(noComments)) !== null) {
        const attrs = wm[2] || '';
        const clsMatch = /\bclass\s*=\s*["']([^"']*)["']/i.exec(attrs);
        const idMatch = /\bid\s*=\s*["']([^"']*)["']/i.exec(attrs);
        const tokens = `${clsMatch ? clsMatch[1] : ''} ${idMatch ? idMatch[1] : ''}`.toLowerCase().split(/\s+/).filter(Boolean);
        const matchesWidgetName = tokens.some((t) => /\b(?:syscall-bus|trace-instrument|terminal|console|transcript|install-card|install-panel|code-card|code-panel|cli-box|cli-card|dag-card|command-card)\b/i.test(t));
        if (matchesWidgetName || tokens.length > 0) {
          htmlWidgetCandidates.push({ tokens, matchesWidgetName, file, line: lineNumberAt(raw, wm.index), snippet: snippetAt(raw, wm.index) });
        }
      }

      for (const nb of navBlocks) {
        const openTag = nb.match[0] || '';
        if (/\b(?:dock|bottom-nav|floating-nav|cmd-dock)\b/i.test(openTag)) {
          const linkCount = (nb.inner.match(/<(?:a|button)\b/gi) || []).length;
          const svgCount = (nb.inner.match(/<svg\b/gi) || []).length;
          htmlDockNavs.push({ file, line: lineNumberAt(raw, nb.index), linkCount, svgCount, snippet: snippetAt(raw, nb.index) });
        }
      }

      // 31. v7.5 dead-dummy-control (dead href="#", javascript:void(0), onclick="return false")
      // + 31b. v1.1 inaccessible-range-or-clipboard (Rule 52: unlabeled range inputs)
      const rangeRe = /<input\b([^>]*\btype\s*=\s*["']range["'][^>]*)>/gi;
      let rngm;
      while ((rngm = rangeRe.exec(noComments)) !== null) {
        const attrs = rngm[1] || '';
        const idHit = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
        const hasLabelFor = idHit && new RegExp(`<label\\b[^>]*\\bfor\\s*=\\s*["']${idHit[1]}["']`, 'i').test(noComments);
        if (!/\baria-label(?:ledby)?\s*=/i.test(attrs) && !hasLabelFor) {
          add('inaccessible-range-or-clipboard', 'warning', file, lineNumberAt(raw, rngm.index), 'Range input lacks aria-label, aria-labelledby, or matching <label for="...">.', snippetAt(raw, rngm.index));
        }
      }
      const deadAnchorRe = /<a\b([^>]*\bhref\s*=\s*["'](?:#|javascript:\s*void\(0\))["'][^>]*)>/gi;
      let dam;
      while ((dam = deadAnchorRe.exec(noComments)) !== null) {
        const attrs = dam[1] || '';
        if (/\bhref\s*=\s*["']#["']/i.test(attrs) && (/\bdata-[a-z0-9-]+\b/i.test(attrs) || /\brole\s*=\s*["']button["']/i.test(attrs))) {
          continue;
        }
        add('dead-dummy-control', 'warning', file, lineNumberAt(raw, dam.index), 'Dead placeholder link (href="#" or javascript:void(0)) detected; wire a real action/anchor or remove it.', snippetAt(raw, dam.index));
      }
      const deadClickRe = /<([a-z0-9]+)\b[^>]*\bonclick\s*=\s*["'][^"']*return\s+false[^"']*["'][^>]*>/gi;
      let dclm;
      while ((dclm = deadClickRe.exec(noComments)) !== null) {
        add('dead-dummy-control', 'warning', file, lineNumberAt(raw, dclm.index), 'Dead onclick="return false" control detected; attach a real interactive handler.', snippetAt(raw, dclm.index));
      }

      // 32. v7.5 generic-ai-buzzwords (max 3 per file)
      const buzzRe = /\b(?:next-generation|reimagine|revolutionize|unleash|elevate your|seamless experience|cutting-edge|game-changing|built for the future|empower your|delightful experience|supercharge)\b/gi;
      let bzm;
      let buzzCount = 0;
      while ((bzm = buzzRe.exec(visible)) !== null && buzzCount < 3) {
        buzzCount += 1;
        add('generic-ai-buzzwords', 'warning', file, lineNumberAt(raw, bzm.index), `Generic AI hype phrase ("${bzm[0]}") detected; replace with concrete product facts.`, snippetAt(raw, bzm.index));
      }

      // 53. v1.2 pause-motion-chrome-slop (Pause motion button inside <header> or <nav>)
      const chromeBlocks = [
        ...findNestedElements(noComments, /<(header)\b[^>]*>/gi, (m) => m[1]),
        ...findNestedElements(noComments, /<(nav)\b[^>]*>/gi, (m) => m[1]),
      ];
      const pauseBtnSeen = new Set();
      for (const cb of chromeBlocks) {
        const btnRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
        let bm;
        while ((bm = btnRe.exec(cb.inner)) !== null) {
          const bAttrs = bm[1] || '';
          const bText = bm[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const bAria = /\baria-label\s*=\s*["']([^"']*)["']/i.exec(bAttrs)?.[1] || '';
          if (/\b(?:pause|stop)\s+(?:ambient\s+)?(?:motion|animations?)\b/i.test(`${bText} ${bAria}`)) {
            const key = `${cb.index + bm.index}`;
            if (pauseBtnSeen.has(key)) continue;
            pauseBtnSeen.add(key);
            add(
              'pause-motion-chrome-slop',
              'warning',
              file,
              lineNumberAt(raw, cb.index + bm.index),
              'Header/nav "Pause motion" toggle detected; honor prefers-reduced-motion natively via <picture>/@media instead of polluting navbar chrome with AI-slop pause buttons.',
              snippetAt(raw, cb.index + bm.index),
            );
          }
        }
      }

      // 54. v1.2 hero-telemetry-slop (slash-separated stat bar or schematic arrow caption in hero)
      if (sectionBlocks.length > 0) {
        const heroBlk = sectionBlocks[0];
        const heroVis = heroBlk.inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        const slashStatMatch = /\b\d+\s+[a-z]+\s*\/\s*\d+\s+[a-z]+\s*\/\s*\d+\s+[a-z]+\b/i.exec(heroVis);
        if (slashStatMatch) {
          add(
            'hero-telemetry-slop',
            'warning',
            file,
            lineNumberAt(raw, heroBlk.index + Math.max(0, slashStatMatch.index)),
            `Slash-separated hero telemetry strip ("${slashStatMatch[0]}") detected; remove spec-sheet clutter from the hero and present the product cleanly.`,
            snippetAt(raw, heroBlk.index),
          );
        }
        const flowMatch = /\b(?:input|brief)\b[^<\n]{0,30}(?:→|->)[^<\n]{0,40}(?:→|->)/i.exec(heroVis);
        if (flowMatch) {
          add(
            'hero-telemetry-slop',
            'warning',
            file,
            lineNumberAt(raw, heroBlk.index + Math.max(0, flowMatch.index)),
            `Schematic hero flow caption ("${flowMatch[0].trim().slice(0, 60)}") detected; remove diagram captions that state the obvious.`,
            snippetAt(raw, heroBlk.index),
          );
        }
      }

      // 58. v1.6 spotlight-aria-label-mismatch (WCAG 2.5.3 prefix mismatch on buttons/tabs)
      const htmlNoScripts = noComments.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, maskKeepNewlines);
      const btnOrTabBlocks = findNestedElements(
        htmlNoScripts,
        /<(?:(button)\b([^>]*)|([a-z][a-z0-9-]*)\b([^>]*\brole\s*=\s*["']tab["'][^>]*))>/gi,
        (m) => m[1] || m[3],
      );
      for (const bt of btnOrTabBlocks) {
        const tag = (bt.match[1] || bt.match[3]).toLowerCase();
        const attrs = bt.match[2] ?? bt.match[4] ?? '';
        const ariaMatch = /\baria-label\s*=\s*["']([^"']+)["']/i.exec(attrs);
        if (!ariaMatch) continue;
        const vis = stripMarkupToVisibleText(bt.inner);
        if (checkSpotlightAriaMismatch(ariaMatch[1], vis)) {
          add(
            'spotlight-aria-label-mismatch',
            'warning',
            file,
            lineNumberAt(raw, bt.index),
            `aria-label="${ariaMatch[1].trim()}" on <${tag}> uses a Feature/Spotlight/Select/View/Show prefix while visible text "${vis.slice(0, 40)}" does not (WCAG 2.5.3 label-content-name-mismatch risk). Start aria-label with the visible text verbatim or omit redundant aria-label.`,
            snippetAt(raw, bt.index),
          );
        }
      }

      // 59. v1.6 missing-favicon-link (prevent desktop /favicon.ico 404 console errors)
      const headMatch = /<head\b[^>]*>/i.exec(noComments);
      if (headMatch && !/<link[^>]*\brel\s*=\s*["'][^"']*icon[^"']*["']/i.test(noComments)) {
        add(
          'missing-favicon-link',
          'warning',
          file,
          lineNumberAt(raw, headMatch.index),
          'HTML <head> is missing a <link rel="icon" ...> favicon declaration (prevents desktop /favicon.ico 404 console errors).',
          snippetAt(raw, headMatch.index),
        );
      }

      // 60. v1.7 header-action-aria-mismatch (header/nav button aria-label prefix/mismatch vs visible text)
      const headerMismatchSeen = new Set();
      for (const cb of chromeBlocks) {
        const ctrlRe = /<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
        let cm;
        while ((cm = ctrlRe.exec(cb.inner)) !== null) {
          const attrs = cm[2] || '';
          const ariaMatch = /\baria-label\s*=\s*["']([^"']+)["']/i.exec(attrs);
          if (!ariaMatch) continue;
          const ariaVal = ariaMatch[1].trim();
          const vis = stripMarkupToVisibleText(
            cm[3].replace(/<(?:b|span)\b[^>]*class\s*=\s*["'][^"']*\b(?:badge|count)\b[^"']*["'][^>]*>[\s\S]*?<\/\s*(?:b|span)\s*>/gi, ' ')
              .replace(/<b\b[^>]*>\s*\d+\s*<\/b>/gi, ' ')
          ).replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').trim();
          if (vis.replace(/[^a-z]/gi, '').length < 2) continue;
          const normAria = ariaVal.toLowerCase();
          const normVis = vis.toLowerCase();
          const prefixedVerb = /^(?:open|toggle|show|view)\s+/i.test(normAria) && normAria.includes(normVis);
          const missingVis = !normAria.includes(normVis);
          if (prefixedVerb || missingVis) {
            const absIdx = cb.index + cm.index;
            const ln = lineNumberAt(raw, absIdx);
            const dup = issues.some((it) => it.file === file && it.line === ln && (it.rule === 'label-content-name-mismatch' || it.rule === 'spotlight-aria-label-mismatch'));
            if (dup || headerMismatchSeen.has(ln)) continue;
            headerMismatchSeen.add(ln);
            add(
              'header-action-aria-mismatch',
              'warning',
              file,
              ln,
              `Header/nav <${cm[1].toLowerCase()}> aria-label="${ariaVal}" mismatches or prefixes visible text "${vis}" (WCAG 2.5.3 label-content-name-mismatch). Start aria-label verbatim with "${vis}".`,
              snippetAt(raw, absIdx),
            );
          }
        }
      }

      // 61. v2.0 decorative-index-numbering (>=3 zero-padded 01-09 badges in HTML cards/rails)
      const ordinalRe = /<(?:span|div|b|strong|em|p|small)\b[^>]*>\s*0[1-9]\s*<\/(?:span|div|b|strong|em|p|small)>/gi;
      const ordMatches = htmlNoScripts.match(ordinalRe) || [];
      if (ordMatches.length >= 3) {
        const firstOrd = htmlNoScripts.search(ordinalRe);
        add(
          'decorative-index-numbering',
          'warning',
          file,
          lineNumberAt(raw, Math.max(0, firstOrd)),
          `Detected ${ordMatches.length} zero-padded ordinal badges (01–09); drop decorative index numbering on cards/rails and let hierarchy or imagery lead.`,
          snippetAt(raw, Math.max(0, firstOrd)),
        );
      }

      // 62. v2.0 starburst-or-heading-rule-slop (Claude-like starburst/sparkle or >=6-spoke SVG near h1-h3)
      const headingChunkRe = /<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi;
      let hm62;
      while ((hm62 = headingChunkRe.exec(htmlNoScripts)) !== null) {
        const pre = htmlNoScripts.slice(Math.max(0, hm62.index - 220), hm62.index);
        const hAll = `${pre}${hm62[2]}`;
        const starHit = /[✳✹✦✧✺✴✸❈❊]/.exec(hAll);
        const svgMatch = /<svg\b[^>]*>([\s\S]*?)<\/svg>/gi.exec(hm62[2]) || /<svg\b[^>]*>([\s\S]*?)<\/svg>\s*$/i.exec(pre);
        const spokes = svgMatch ? ((svgMatch[1].match(/<(?:line|path)\b/gi) || []).length) : 0;
        if (starHit || spokes >= 6) {
          add(
            'starburst-or-heading-rule-slop',
            'warning',
            file,
            lineNumberAt(raw, hm62.index),
            starHit
              ? `Decorative starburst glyph ("${starHit[0]}") adjacent to <${hm62[1]}>; remove generic AI ornament.`
              : `Radial ${spokes}-spoke starburst <svg> adjacent to <${hm62[1]}>; remove decorative sunburst ornament beside headings.`,
            snippetAt(raw, hm62.index),
          );
        }
      }

      // 63. v2.0 uniform-metadata-spec-wall (flat <dl> mixing metacritic + release + price/save with no semantic classes)
      const dlRe = /<dl\b[^>]*>([\s\S]*?)<\/dl>/gi;
      let dm63;
      while ((dm63 = dlRe.exec(htmlNoScripts)) !== null) {
        const inner = dm63[1];
        const dtCount = (inner.match(/<dt\b/gi) || []).length;
        const lower = inner.toLowerCase();
        const hasMeta = /\bmetacritic\b/.test(lower);
        const hasRelease = /\brelease\b/.test(lower);
        const hasPriceSave = /\b(?:regular|normal|save|savings)\b/.test(lower);
        const hasSemanticDd = /<dd\b[^>]*class\s*=\s*["'][^"']*(?:save|saving|score|rating|badge|tile|price|strike|date|muted)/i.test(inner);
        if (dtCount >= 4 && hasMeta && hasRelease && hasPriceSave && !hasSemanticDd) {
          add(
            'uniform-metadata-spec-wall',
            'warning',
            file,
            lineNumberAt(raw, dm63.index),
            'Flat <dl> renders Metacritic, Release Date, and Regular Price/Savings uniformly; differentiate savings badges, score tiles, struck prices, and quiet dates visually.',
            snippetAt(raw, dm63.index),
          );
        }
      }

      // 33. v7.5 accumulators for corpus-wide checks
      const h2Matches = htmlNoTemplates.match(/<h2\b/gi);
      if (h2Matches) totalH2Count += h2Matches.length;
      if (/\baria-live\s*=/i.test(noComments)) hasAriaLiveAttr = true;
      if (/<form\b|<input\b|\bdata-wb-filter\b|\bdata-genre\b|\bdata-cart\b|\brole\s*=\s*["']tablist["']/i.test(noComments)) {
        hasInteractiveUxControls = true;
      }
      const metricCellMatches = noComments.match(/\b(?:metric-val|stat-grid|kpi-grid|stat-card|kpi-card)\b/gi);
      if (metricCellMatches && metricCellMatches.length >= 4) hasStatWallSignal = true;
      if (sectionBlocks.length > 0) {
        const lastSec = sectionBlocks[sectionBlocks.length - 1];
        const tabHits = lastSec.inner.match(/\brole\s*=\s*["']tab["']/gi);
        lastSectionTabCount = Math.max(lastSectionTabCount, tabHits ? tabHits.length : 0);
      }
      for (const sb of sectionBlocks) {
        const clsMatches = `${sb.match[0]} ${sb.inner}`.match(/class\s*=\s*["']([^"']*)["']/gi) || [];
        const tokens = [];
        for (const attr of clsMatches) {
          tokens.push(...attr.replace(/^class\s*=\s*["']|["']$/gi, '').toLowerCase().split(/\s+/).filter(Boolean));
        }
        const articleCount = (sb.inner.match(/<article\b/gi) || []).length;
        const cardCount = tokens.filter((t) => /\bcard\b/.test(t)).length;
        htmlCardGridSections.push({ file, line: lineNumberAt(raw, sb.index), snippet: snippetAt(raw, sb.index), tokens, itemCount: Math.max(articleCount, cardCount) });
      }
    }

    if (ext === '.js' || ext === '.mjs') {
      hasAssetFiles = true;
      if (/navigator\.clipboard\.writeText\s*\(/.test(raw) && !/execCommand\s*\(\s*['"]copy['"]|\.select\s*\(/.test(raw)) {
        const idx = raw.indexOf('navigator.clipboard.writeText');
        add(
          'inaccessible-range-or-clipboard',
          'warning',
          file,
          lineNumberAt(raw, idx),
          'Clipboard writeText lacks a selectable textarea/execCommand("copy") fallback for insecure or restricted contexts.',
          snippetAt(raw, idx),
        );
      }
      // v1.5 Rule 56: dynamic-aria-label-mismatch (WCAG 2.5.3 label-content-name-mismatch in JS)
      const dynAriaRe = /(?:setAttribute\(\s*['"]aria-label['"]\s*,\s*`(?:Open|Remove|Toggle|Click|Go to)\s+\$\{[^`]*`|\baria-label\s*=\s*["'](?:Open|Remove)\s+\$\{[^"']*["'])/gi;
      let dam2;
      while ((dam2 = dynAriaRe.exec(raw)) !== null) {
        add(
          'dynamic-aria-label-mismatch',
          'warning',
          file,
          lineNumberAt(raw, dam2.index),
          'Dynamic aria-label prefixed with "Open/Remove ..." can mismatch visible button text (e.g. "Cart", "Wishlist") and trigger WCAG 2.5.3 label-content-name-mismatch. Start aria-label with the visible text verbatim.',
          snippetAt(raw, dam2.index),
        );
      }
      // v1.6 Rule 58: spotlight-aria-label-mismatch in JS template literals & setAttribute
      scanJsSpotlightAria(raw, raw, file, 0, add);
      // v2.0 Rule 61 (JS): zero-padded list/card index numbering via padStart(2, '0') or `0${... + 1}` (skip clock/slide counters)
      const jsOrdRe = /(?:String\([^)]*(?:index|idx|i)\s*\+\s*1[^)]*\)\.padStart\(\s*2\s*,\s*['"]0['"]\s*\)|`0\$\{[^}]*(?:index|idx|i)\s*\+\s*1[^}]*\}`)/gi;
      let jom;
      while ((jom = jsOrdRe.exec(raw)) !== null) {
        const ctx = raw.slice(Math.max(0, jom.index - 60), Math.min(raw.length, jom.index + 120));
        if (/\/\s*0?\d|\b(?:hour|min|sec|clock|timer|time|date|month|day|slideCount|total)\b/i.test(ctx)) continue;
        add(
          'decorative-index-numbering',
          'warning',
          file,
          lineNumberAt(raw, jom.index),
          'Zero-padded list/card ordinal ("01–09") detected in JS template; drop decorative index prefixes on cards and rails.',
          snippetAt(raw, jom.index),
        );
      }
      // v2.0 Rule 62 (JS): starburst glyph inside heading string
      if (/<h[1-3][^>]*>[^<]*[✳✹✦✧✺✴✸❈❊]/i.test(raw)) {
        const idx62 = raw.search(/<h[1-3][^>]*>[^<]*[✳✹✦✧✺✴✸❈❊]/i);
        add(
          'starburst-or-heading-rule-slop',
          'warning',
          file,
          lineNumberAt(raw, idx62),
          'Decorative starburst glyph inside heading string; remove generic AI ornament.',
          snippetAt(raw, idx62),
        );
      }
      // v2.0 Rule 63 (JS): flat <dl> mixing Metacritic + Release + Regular/Save without semantic classes
      const jsDlRe = /<dl\b[^>]*>([\s\S]*?)<\/dl>/gi;
      let jdm;
      while ((jdm = jsDlRe.exec(raw)) !== null) {
        const inner = jdm[1];
        const dtCount = (inner.match(/<dt\b/gi) || []).length;
        const lower = inner.toLowerCase();
        const hasSemanticDd = /<dd\b[^>]*class\s*=\s*["'][^"']*(?:save|saving|score|rating|badge|tile|price|strike|date|muted)/i.test(inner);
        if (dtCount >= 4 && /\bmetacritic\b/.test(lower) && /\brelease\b/.test(lower) && /\b(?:regular|normal|save|savings)\b/.test(lower) && !hasSemanticDd) {
          add(
            'uniform-metadata-spec-wall',
            'warning',
            file,
            lineNumberAt(raw, jdm.index),
            'Flat <dl> renders Metacritic, Release Date, and Regular Price/Savings uniformly; differentiate savings badges, score tiles, struck prices, and quiet dates visually.',
            snippetAt(raw, jdm.index),
          );
        }
      }
      if (/requestAnimationFrame\s*\(|\.animate\s*\(|mountLightField|mountScrollStage|mountChoreoMotion|mountCanvasStage|mountDomWorkbench|createSpring/i.test(raw)) {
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

  // v7.0 bolted-hardware-metaphor
  if (hardwareMetaphorHits.length > 0 && devSoftwareHits.length > 0 && hardwareProductHits.length === 0) {
    const first = hardwareMetaphorHits[0];
    add(
      'bolted-hardware-metaphor',
      'warning',
      first.file,
      first.line,
      `Hardware dial/audio gimmick ("${first.match}") bolted onto a software/CLI/dev-tool page. Reserve rotary controls and click audio for actual hardware/audio products.`,
      first.snippet,
    );
  }

  // v7.0 cyan-obsidian-dev-cliche
  if ((hasLightGroundSignal || paleGroundHits > 0) && obsidianSlateHits > 0 && neonCyanHits >= 3) {
    add(
      'cyan-obsidian-dev-cliche',
      'warning',
      files[0] || absDir,
      1,
      `Pale ground + dark obsidian/slate + neon cyan accent cliché detected (${neonCyanHits} cyan hits). Pick a fresh brief-calibrated hue via kb_forge("palette", { hue }).`,
      'Avoid pale-mint + obsidian + neon-cyan dev-tool uniform.',
    );
  }

  // v7.0 dark-widget-card-stack (>=3 dark rounded widget cards on a light ground)
  if (hasLightGroundSignal && !hasDarkBodyGround) {
    const matchedWidgets = new Set();
    let firstWidget = null;
    for (const cand of htmlWidgetCandidates) {
      const matchedDarkCls = cand.tokens.find((t) => darkWidgetCardClasses.has(t));
      if (matchedDarkCls && (cand.matchesWidgetName || /\b(?:bus|trace|dag|terminal|console|transcript|install|code|cli|instrument|card|panel|box|shell|demo)\b/i.test(matchedDarkCls))) {
        const key = `${cand.file}:${matchedDarkCls}`;
        if (!matchedWidgets.has(key)) {
          matchedWidgets.add(key);
          if (!firstWidget) firstWidget = cand;
        }
      }
    }
    if (matchedWidgets.size >= 3 && firstWidget) {
      add(
        'dark-widget-card-stack',
        'warning',
        firstWidget.file,
        firstWidget.line,
        `${matchedWidgets.size} distinct dark rounded widget/terminal cards stacked on a light ground; commit to surface polarity via hairline paper tables or one full-bleed dark chapter.`,
        firstWidget.snippet,
      );
    }
  }

  // v7.0 floating-dock-collision (fixed bottom dock missing hero clearance or icons)
  if (hasFixedBottomDock) {
    if (!hasDockClearance) {
      add(
        'floating-dock-collision',
        'warning',
        hasFixedBottomDock.file,
        hasFixedBottomDock.line,
        `Fixed bottom dock ("${hasFixedBottomDock.selector}") has no bottom hero/body clearance (add --dock-clearance / padding-bottom >= 4rem so it never overlaps hero content).`,
        hasFixedBottomDock.snippet,
      );
    }
    const iconlessDock = htmlDockNavs.find((d) => d.linkCount >= 2 && d.svgCount === 0);
    if (iconlessDock) {
      add(
        'floating-dock-collision',
        'warning',
        iconlessDock.file,
        iconlessDock.line,
        `Floating bottom dock nav has ${iconlessDock.linkCount} controls with 0 inline SVG icons; add crisp 16-18px icons inside each dock item.`,
        iconlessDock.snippet,
      );
    }
  }

  // v7.1 mobile-grid-clip-trap
  if (hasRootOverflowClip && mobileBareOneFrHit) {
    add(
      'mobile-grid-clip-trap',
      'warning',
      mobileBareOneFrHit.file,
      mobileBareOneFrHit.line,
      'overflow-x: clip paired with bare mobile grid-template-columns: 1fr can silently slice wide children off-screen while faking 0px overflow; use minmax(0, 1fr) + min-width: 0.',
      mobileBareOneFrHit.snippet,
    );
  }

  // v7.1 scrollable-region-unfocusable (file-order independent)
  if (hasCmdCodeOverflowX) {
    for (const c of htmlCmdCodeCandidates) {
      add(
        'scrollable-region-unfocusable',
        'error',
        c.file,
        c.line,
        'Horizontally scrollable <code> inside command strip lacks tabindex="0" (triggers axe-core serious scrollable-region-focusable).',
        c.snippet,
      );
    }
  }

  // v7.1 consecutive-split-layout (file-order independent)
  const splitMatches = htmlSplitSectionRecords.filter((rec) => rec.tokens.some((tok) => twoColGridClasses.has(tok)));
  if (splitMatches.length >= 4) {
    const first = splitMatches[0];
    add(
      'consecutive-split-layout',
      'warning',
      first.file,
      first.line,
      `${splitMatches.length} sections reuse 2-column split grids; vary chapter silhouettes (full-bleed band, centered showcase, horizontal ledger).`,
      first.snippet,
    );
  }

  // v7.1 warm-espresso-peach-clone
  if (espressoHits.length > 0 && peachHits.length > 0) {
    const e = espressoHits[0];
    const p = peachHits[0];
    add(
      'warm-espresso-peach-clone',
      'warning',
      p.file,
      p.line,
      `Dark-espresso + pastel-peach clone palette detected (${e.hex} paired with ${p.hex}). Rotate fresh hues or neutral-tinted grounds via kb_forge("palette", { hue }).`,
      p.snippet,
    );
  }

  // v7.5 screaming-section-headings
  if (totalH2Count >= 4 && screamingH2Hit) {
    add(
      'screaming-section-headings',
      'warning',
      screamingH2Hit.file,
      screamingH2Hit.line,
      `${totalH2Count} <h2> headings paired with a max font-size of ${screamingH2Hit.px.toFixed(1)}px (>= 54.4px / 3.4rem); switch to a calmer whisper or refined type scale.`,
      screamingH2Hit.snippet,
    );
  }

  // v7.5 monotonous-card-grid-slop
  const repeatedBoxedGridSections = htmlCardGridSections.filter(
    (s) => s.itemCount >= 3 && s.tokens.some((t) => cardGridClasses.has(t)) && s.tokens.some((t) => boxedCardClasses.has(t)),
  );
  if (repeatedBoxedGridSections.length >= 2) {
    const first = repeatedBoxedGridSections[0];
    add(
      'monotonous-card-grid-slop',
      'warning',
      first.file,
      first.line,
      `${repeatedBoxedGridSections.length} sections repeat uniform 3/4-column boxed card grids; alternate open hairline rows, editorial splits, or interactive workbenches.`,
      first.snippet,
    );
  }

  // v7.5 missing-ux-feedback
  if (totalSectionCount >= 3 && hasInteractiveUxControls && (!hasFocusVisibleRule || !hasAriaLiveAttr)) {
    const missing = [];
    if (!hasFocusVisibleRule) missing.push(':focus-visible CSS');
    if (!hasAriaLiveAttr) missing.push('aria-live status region');
    add(
      'missing-ux-feedback',
      'warning',
      files[0] || absDir,
      1,
      `Interactive multi-section page is missing ${missing.join(' and ')}; add clear keyboard focus rings and polite status feedback.`,
      'Add :focus-visible outline and <div aria-live="polite">',
    );
  }

  // v7.5 formulaic-funnel-cliche
  if (totalSectionCount >= 4 && hasStatWallSignal && lastSectionTabCount >= 3) {
    add(
      'formulaic-funnel-cliche',
      'warning',
      files[0] || absDir,
      1,
      `Formulaic AI funnel stack detected (${totalSectionCount} sections + 4-cell stat wall + ${lastSectionTabCount}-tab closing CTA box). Vary chapter count and closing pattern via kb_forge("blueprint").`,
      'Break the stacked hero + stat wall + 3-tab footer formula.',
    );
  }

  // Suppress unused flag warning note (pre overflow checked when present inside HTML)
  void hasPreOverflowX;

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
