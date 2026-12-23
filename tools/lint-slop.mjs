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
  const beigeHits = [];
  const terracottaHits = [];
  let hasSpaceGrotesk = null;
  let hasInstrumentSerifItalic = null;
  let hasTabularNums = false;
  let kpiSignalCount = 0;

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

    // Google Fonts links & @font-face
    for (const f of parseGoogleFontFamilies(raw)) loadedFonts.add(f);
    if (ext === '.css') {
      const cleanCss = stripCssComments(raw);
      for (const f of parseFontFaceFamilies(cleanCss)) loadedFonts.add(f);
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
        for (const f of parseFontFaceFamilies(cleanCss)) loadedFonts.add(f);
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
    }

    if (ext === '.js' || ext === '.mjs') {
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

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const durationMs = Math.round((performance.now() - t0) * 100) / 100;

  return {
    ok: errorCount === 0,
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
