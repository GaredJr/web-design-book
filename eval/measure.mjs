#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const AXE_PATH = path.join(__dirname, 'node_modules', 'axe-core', 'axe.min.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    }
  }
  return flags;
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const absRoot = path.resolve(rootDir);
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (reqPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      const safeRel = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
      let target = path.join(absRoot, safeRel === '/' || safeRel === '\\' ? 'index.html' : safeRel);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      }
      if (!fs.existsSync(target)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function launchBrowser() {
  const attempts = [
    { channel: 'chrome', headless: true },
    { channel: 'msedge', headless: true },
    { headless: true },
  ];
  let lastErr;
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function measureViewport(browser, url, outDir, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('requestfailed', (req) => {
    failedRequests.push({ url: req.url(), reason: req.failure()?.errorText || 'failed' });
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('favicon.ico')) {
      failedRequests.push({ url: res.url(), status: res.status() });
    }
  });

  await page.addInitScript(() => {
    window.__clsValue = 0;
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__clsValue += entry.value;
        }
      });
      observer.observe({ type: 'layout-shift', buffered: true });
    } catch {
      // Ignore if PerformanceObserver layout-shift unsupported
    }
  });

  await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch(() =>
    page.goto(url, { waitUntil: 'load', timeout: 20000 })
  );
  await page.waitForTimeout(750);

  const foldPath = path.join(outDir, `${viewport.name}-fold.png`);
  await page.screenshot({ path: foldPath, fullPage: false });

  let fullPath = null;
  if (viewport.captureFull) {
    // Scroll-sweep so content-visibility: auto sections paint before full-page capture
    await page.evaluate(async () => {
      const step = Math.max(300, Math.floor((window.innerHeight || 800) * 0.8));
      const maxY = document.documentElement.scrollHeight;
      for (let y = 0; y <= maxY; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 120));
    });
    fullPath = path.join(outDir, `${viewport.name}-full.png`);
    await page.screenshot({ path: fullPath, fullPage: true });
  }

  const domMetrics = await page.evaluate(async () => {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font readiness failures
    }
    const docEl = document.documentElement;
    const body = document.body;
    const h1 = document.querySelector('h1');
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const bodyStyle = body ? getComputedStyle(body) : null;

    const systemFonts = new Set([
      'system-ui', '-apple-system', 'blinkmacsystemfont', 'sans-serif', 'serif', 'monospace',
      'ui-sans-serif', 'ui-serif', 'ui-monospace', 'segoe ui', 'segoe ui variable display',
      'aptos', 'helvetica', 'helvetica neue', 'arial', 'georgia', 'times new roman',
      'consolas', 'cascadia mono', 'iowan old style', 'sf pro display', 'sf pro text',
      'sfmono-regular', 'courier new',
    ]);
    const loadedSet = new Set();
    const loadedFonts = [];
    for (const face of document.fonts) {
      if (face.status === 'loaded') {
        const clean = face.family.replace(/^['"]|['"]$/g, '').trim();
        if (clean && !loadedSet.has(clean.toLowerCase())) {
          loadedSet.add(clean.toLowerCase());
          loadedFonts.push(clean);
        }
      }
    }
    loadedFonts.sort();

    const missingDeclaredFonts = [];
    const seenMissing = new Set();
    for (const sel of ['body', 'h1', 'h2', 'p', 'code']) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const firstFamily = (getComputedStyle(el).fontFamily || '')
        .split(',')[0]
        .replace(/^['"]|['"]$/g, '')
        .trim();
      const lower = firstFamily.toLowerCase();
      if (
        firstFamily &&
        !systemFonts.has(lower) &&
        !lower.startsWith('segoe ui') &&
        !loadedSet.has(lower) &&
        !seenMissing.has(lower)
      ) {
        seenMissing.add(lower);
        missingDeclaredFonts.push(firstFamily);
      }
    }

    const parseFontPx = (el) => {
      if (!el) return 0;
      const v = Number.parseFloat(getComputedStyle(el).fontSize);
      return Number.isFinite(v) ? v : 0;
    };

    const isVisibleEl = (el) => {
      if (!el || el.closest('.sr-only, .visually-hidden, [hidden], svg')) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number.parseFloat(cs.opacity) === 0) return false;
      return true;
    };

    // Typography telemetry
    const bodyFontSizePx = Number(parseFontPx(body).toFixed(2));
    const h1FontSizePx = Number(parseFontPx(h1).toFixed(2));
    const pSizes = Array.from(document.querySelectorAll('main p'))
      .filter((el) => isVisibleEl(el) && (el.innerText || '').trim().length >= 20)
      .map((el) => parseFontPx(el))
      .filter((n) => n > 0)
      .sort((a, b) => a - b);
    const medianParagraphPx = pSizes.length
      ? Number(pSizes[Math.floor(pSizes.length / 2)].toFixed(2))
      : bodyFontSizePx;
    const h1ToBodyRatio = Number((h1FontSizePx / Math.max(1, medianParagraphPx || bodyFontSizePx)).toFixed(2));
    const h2Sizes = Array.from(document.querySelectorAll('main h2, section h2'))
      .filter(isVisibleEl)
      .map((el) => parseFontPx(el))
      .filter((n) => n > 0)
      .sort((a, b) => a - b);
    const medianH2Px = h2Sizes.length
      ? Number(h2Sizes[Math.floor(h2Sizes.length / 2)].toFixed(2))
      : 0;
    const h2ToBodyRatio = medianH2Px
      ? Number((medianH2Px / Math.max(1, medianParagraphPx || bodyFontSizePx)).toFixed(2))
      : 0;

    let minRenderedTextPx = Infinity;
    let sub13pxTextCount = 0;
    const sub13pxSamples = [];
    const textEls = document.querySelectorAll('p, li, a, button, td, th, label, figcaption, code, span');
    for (const el of textEls) {
      if (!isVisibleEl(el)) continue;
      // Only check elements that directly hold non-whitespace text nodes
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.nodeValue || '')
        .join('')
        .trim();
      if (!directText) continue;
      const px = parseFontPx(el);
      if (px <= 0) continue;
      if (px < minRenderedTextPx) minRenderedTextPx = px;
      if (px < 12.95) {
        sub13pxTextCount += 1;
        if (sub13pxSamples.length < 5) {
          const cls = el.className && typeof el.className === 'string'
            ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
            : '';
          sub13pxSamples.push({
            selector: `${el.tagName.toLowerCase()}${cls}`,
            fontSizePx: Number(px.toFixed(2)),
            text: directText.slice(0, 40),
          });
        }
      }
    }

    const familySet = new Set();
    for (const sel of ['h1', 'h2', 'body', 'p', 'button', 'code']) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const firstFam = (getComputedStyle(el).fontFamily || '')
        .split(',')[0]
        .replace(/^['"]|['"]$/g, '')
        .trim();
      if (firstFam) familySet.add(firstFam);
    }

    // Layout telemetry
    const heroEl = document.querySelector('main > section, .hero-fold, .hero');
    const heroHeightPx = heroEl ? Math.round(heroEl.getBoundingClientRect().height) : 0;
    const heroViewportRatio = Number((heroHeightPx / Math.max(1, window.innerHeight)).toFixed(2));

    const sectionLefts = [];
    for (const sec of document.querySelectorAll('main > section')) {
      const target = sec.querySelector('.container') || sec.firstElementChild;
      if (!target || !isVisibleEl(target)) continue;
      const rect = target.getBoundingClientRect();
      if (Math.round(rect.left) <= 2 && rect.width >= window.innerWidth - 4) continue; // full-bleed graphic
      sectionLefts.push(Math.round(rect.left));
    }
    const sectionAlignmentDriftPx = sectionLefts.length >= 2
      ? Math.max(...sectionLefts) - Math.min(...sectionLefts)
      : 0;

    const ctaEl = document.querySelector('.cta-band') || document.querySelector('main > section:last-of-type');
    let ctaContentWidthRatio = 1;
    let emptyHalfRowDetected = false;
    if (ctaEl) {
      const inner = ctaEl.querySelector('.container') || ctaEl;
      const cs = getComputedStyle(inner);
      const padL = Number.parseFloat(cs.paddingLeft) || 0;
      const padR = Number.parseFloat(cs.paddingRight) || 0;
      const innerRect = inner.getBoundingClientRect();
      const contentW = Math.max(1, innerRect.width - padL - padR);
      const wrapper = inner.firstElementChild && getComputedStyle(inner.firstElementChild).display.match(/flex|grid/)
        ? inner.firstElementChild
        : inner;
      const visChildren = Array.from(wrapper.children).filter(isVisibleEl);
      if (visChildren.length >= 2) {
        const minL = Math.min(...visChildren.map((c) => c.getBoundingClientRect().left));
        const maxR = Math.max(...visChildren.map((c) => c.getBoundingClientRect().right));
        ctaContentWidthRatio = Number(Math.min(1, (maxR - minL) / contentW).toFixed(2));
        if (window.innerWidth >= 1200 && ctaContentWidthRatio < 0.55) {
          emptyHalfRowDetected = true;
        }
      }
    }

    // UX telemetry
    let maxButtonsInCard = 0;
    for (const card of document.querySelectorAll('article, [class*="card"]')) {
      if (!isVisibleEl(card)) continue;
      const count = card.querySelectorAll('button').length;
      if (count > maxButtonsInCard) maxButtonsInCard = count;
    }

    const copyBtnSet = new Set();
    for (const el of document.querySelectorAll('[data-copy]')) copyBtnSet.add(el);
    for (const btn of document.querySelectorAll('button')) {
      if (/^copy\b/i.test((btn.innerText || '').trim())) copyBtnSet.add(btn);
    }

    const minTouch = window.innerWidth < 640 ? 44 : 32;
    let smallTouchTargetCount = 0;
    const smallTouchSamples = [];
    for (const el of document.querySelectorAll('main a, main button, header a, header button')) {
      if (!isVisibleEl(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < minTouch || r.height < minTouch) {
        smallTouchTargetCount += 1;
        if (smallTouchSamples.length < 8) {
          const cls = typeof el.className === 'string' && el.className.trim()
            ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}`
            : '';
          smallTouchSamples.push({
            selector: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : cls}`,
            width: Math.round(r.width),
            height: Math.round(r.height),
            minTouch,
          });
        }
      }
    }

    const headerEl = document.querySelector('header');
    const headerPos = headerEl ? getComputedStyle(headerEl).position : '';
    const stickyHeaderPresent = headerPos === 'sticky' || headerPos === 'fixed';
    let anchorsMissingScrollMargin = 0;
    if (stickyHeaderPresent) {
      for (const sec of document.querySelectorAll('section[id]')) {
        if ((Number.parseFloat(getComputedStyle(sec).scrollMarginTop) || 0) <= 0) {
          anchorsMissingScrollMargin += 1;
        }
      }
    }

    // v7.0/v7.1 Fixed-chrome overlap detection at y=0 (skips full-bleed backdrop canvases)
    const prevScrollY = window.scrollY;
    window.scrollTo(0, 0);
    const fixedChromes = Array.from(document.querySelectorAll('header, nav, [class*="dock"]')).filter((el) => {
      if (!isVisibleEl(el)) return false;
      return getComputedStyle(el).position === 'fixed';
    });
    const fixedChromeOverlaps = [];
    const vpArea = Math.max(1, window.innerWidth * window.innerHeight);
    const overlapTargets = Array.from(document.querySelectorAll('h1, h2, h3, p, dl, dd, li, main a[href], main button, main figure, main svg, main canvas')).filter(isVisibleEl);
    for (const chrome of fixedChromes) {
      const cr = chrome.getBoundingClientRect();
      if (cr.width <= 0 || cr.height <= 0) continue;
      for (const tgt of overlapTargets) {
        if (chrome.contains(tgt) || tgt.contains(chrome)) continue;
        const tr = tgt.getBoundingClientRect();
        if (tgt.tagName.toLowerCase() === 'canvas' && (tr.width * tr.height) / vpArea >= 0.75) continue;
        const ox = Math.max(0, Math.min(cr.right, tr.right) - Math.max(cr.left, tr.left));
        const oy = Math.max(0, Math.min(cr.bottom, tr.bottom) - Math.max(cr.top, tr.top));
        const area = Math.round(ox * oy);
        if (area > 24) {
          if (fixedChromeOverlaps.length < 8) {
            const cCls = typeof chrome.className === 'string' && chrome.className.trim() ? `.${chrome.className.trim().split(/\s+/)[0]}` : '';
            const tCls = typeof tgt.className === 'string' && tgt.className.trim() ? `.${tgt.className.trim().split(/\s+/)[0]}` : '';
            fixedChromeOverlaps.push({
              fixedSelector: `${chrome.tagName.toLowerCase()}${cCls}`,
              targetSelector: `${tgt.tagName.toLowerCase()}${tCls}`,
              overlapPx: area,
            });
          }
        }
      }
    }
    window.scrollTo(0, prevScrollY);

    // v7.1 Silent right-edge clipping detector (catches overflow-x: clip hiding real slicing)
    const hasScrollableAncestor = (el) => {
      let cur = el.parentElement;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const ox = getComputedStyle(cur).overflowX;
        if (ox === 'auto' || ox === 'scroll') return true;
        cur = cur.parentElement;
      }
      return false;
    };
    const clippedElements = [];
    let clippedRightEdgeCount = 0;
    const clipTargets = document.querySelectorAll('h1, h2, h3, p, main a, main button, main figure, main svg, main canvas, main pre, main code, main section > .container > *');
    for (const el of clipTargets) {
      if (!isVisibleEl(el) || hasScrollableAncestor(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 2 || r.left < -2) {
        clippedRightEdgeCount += 1;
        if (clippedElements.length < 8) {
          const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : '';
          clippedElements.push({
            selector: `${el.tagName.toLowerCase()}${cls}`,
            rightPx: Math.round(r.right),
            viewportW: window.innerWidth,
          });
        }
      }
    }

    // v7.1 Chopped/overflowing heading detector (e.g. wide Syne H1 sliced at column seam)
    const clippedHeadings = [];
    let clippedHeadingCount = 0;
    for (const h of document.querySelectorAll('h1, h2')) {
      if (!isVisibleEl(h)) continue;
      const hr = h.getBoundingClientRect();
      let isChopped = h.scrollWidth > h.clientWidth + 2;
      let clipReason = isChopped ? `scrollWidth(${h.scrollWidth})>clientWidth(${h.clientWidth})` : '';
      if (!isChopped) {
        let cur = h.parentElement;
        while (cur && cur !== document.documentElement) {
          const cs = getComputedStyle(cur);
          if (cs.overflowX === 'hidden' || cs.overflowX === 'clip') {
            const pr = cur.getBoundingClientRect();
            if (hr.right > pr.right + 2) {
              isChopped = true;
              clipReason = `headingRight(${Math.round(hr.right)})>clipRight(${Math.round(pr.right)})`;
              break;
            }
          }
          cur = cur.parentElement;
        }
      }
      if (isChopped) {
        clippedHeadingCount += 1;
        if (clippedHeadings.length < 5) {
          clippedHeadings.push({
            tag: h.tagName.toLowerCase(),
            text: (h.textContent || '').trim().slice(0, 40),
            reason: clipReason,
          });
        }
      }
    }

    // v7.0 Blank / invisible visual detection (data bars, canvas, large SVGs)
    const parseRgbLum = (str) => {
      const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i.exec(str || '');
      if (!m) return null;
      const a = m[4] === undefined ? 1 : Number.parseFloat(m[4]);
      if (a < 0.05) return null;
      const toLin = (c) => {
        const v = c / 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * toLin(+m[1]) + 0.7152 * toLin(+m[2]) + 0.0722 * toLin(+m[3]);
    };
    const invisibleVisuals = [];
    const barEls = document.querySelectorAll('[class*="bar-fill"], [class*="bar__fill"], [class*="bench-fill"], [class*="progress-fill"], [class*="meter-fill"], [class*="track"] > [class*="fill"], [class*="latency-bar"] > *, td [class*="bar"] > *');
    for (const bar of barEls) {
      if (!bar.parentElement || bar.closest('.sr-only, [hidden]')) continue;
      const r = bar.getBoundingClientRect();
      const cs = getComputedStyle(bar);
      const pcs = getComputedStyle(bar.parentElement);
      const fillLum = parseRgbLum(cs.backgroundColor);
      const trackLum = parseRgbLum(pcs.backgroundColor);
      const op = Number.parseFloat(cs.opacity);
      const tooNarrow = r.width < 2;
      const tooFaint = Number.isFinite(op) && op < 0.15;
      const lowContrast = fillLum !== null && trackLum !== null && Math.abs(fillLum - trackLum) < 0.03;
      const transparentBg = fillLum === null && !cs.backgroundImage.includes('gradient');
      if (tooNarrow || tooFaint || lowContrast || transparentBg) {
        if (invisibleVisuals.length < 8) {
          const bCls = typeof bar.className === 'string' && bar.className.trim() ? `.${bar.className.trim().split(/\s+/)[0]}` : '';
          invisibleVisuals.push({
            type: 'bar',
            selector: `${bar.tagName.toLowerCase()}${bCls}`,
            reason: tooNarrow ? 'width<2px' : tooFaint ? 'opacity<0.15' : lowContrast ? 'low-fill-track-contrast' : 'transparent-fill',
          });
        }
      }
    }
    for (const cvs of document.querySelectorAll('canvas')) {
      if (!isVisibleEl(cvs)) continue;
      const r = cvs.getBoundingClientRect();
      if (r.width < 100 || r.height < 60) continue;
      try {
        const c2d = cvs.getContext('2d');
        if (c2d && cvs.width > 0 && cvs.height > 0) {
          let nonZero = 0;
          for (let gx = 1; gx <= 5; gx += 1) {
            for (let gy = 1; gy <= 5; gy += 1) {
              const px = c2d.getImageData(Math.floor((cvs.width * gx) / 6), Math.floor((cvs.height * gy) / 6), 1, 1).data;
              if (px[3] > 5) nonZero += 1;
            }
          }
          if (nonZero === 0) {
            invisibleVisuals.push({ type: 'canvas', selector: 'canvas', reason: 'blank-alpha-grid' });
          }
        }
      } catch {
        // Ignore WebGL or tainted canvases
      }
    }
    for (const svg of document.querySelectorAll('main svg')) {
      if (!isVisibleEl(svg)) continue;
      const r = svg.getBoundingClientRect();
      if (r.width < 120 || r.height < 80) continue;
      if (svg.querySelectorAll('rect, path, circle, polygon, line, text').length === 0) {
        invisibleVisuals.push({ type: 'svg', selector: 'svg', reason: 'empty-geometry' });
      }
    }

    // v7.5 UX focus & dead-link detection
    let deadLinkCount = 0;
    for (const a of document.querySelectorAll('a[href="#"]')) {
      if (!isVisibleEl(a)) continue;
      const hasDataHook = Array.from(a.attributes).some((attr) => attr.name.startsWith('data-'));
      const isRoleBtn = (a.getAttribute('role') || '').toLowerCase() === 'button';
      if (!hasDataHook && !isRoleBtn) deadLinkCount += 1;
    }
    let accessibleSheetCount = 0;
    let hasFocusVisibleRule = false;
    for (const sheet of Array.from(document.styleSheets || [])) {
      try {
        const rules = sheet.cssRules;
        if (!rules) continue;
        accessibleSheetCount += 1;
        for (const r of Array.from(rules)) {
          if (r.selectorText && /:focus-visible\b/i.test(r.selectorText)) {
            hasFocusVisibleRule = true;
            break;
          }
          if (r.cssRules) {
            for (const sub of Array.from(r.cssRules)) {
              if (sub.selectorText && /:focus-visible\b/i.test(sub.selectorText)) {
                hasFocusVisibleRule = true;
                break;
              }
            }
          }
          if (hasFocusVisibleRule) break;
        }
      } catch {
        // Ignore cross-origin stylesheets (e.g. Google Fonts)
      }
      if (hasFocusVisibleRule) break;
    }
    if (accessibleSheetCount === 0) hasFocusVisibleRule = true;

    return {
      innerWidth: window.innerWidth,
      scrollWidth: docEl.scrollWidth,
      scrollHeight: docEl.scrollHeight,
      horizontalOverflowPx: Math.max(0, docEl.scrollWidth - window.innerWidth),
      domNodes: document.querySelectorAll('*').length,
      cls: Number((window.__clsValue || 0).toFixed(4)),
      h1Text: h1 ? h1.textContent.trim().slice(0, 80) : null,
      h1FontSize: h1Style ? h1Style.fontSize : null,
      bodyFontSize: bodyStyle ? bodyStyle.fontSize : null,
      bodyFontFamily: bodyStyle ? bodyStyle.fontFamily : null,
      loadedFonts,
      missingDeclaredFonts,
      typography: {
        bodyFontSizePx,
        medianParagraphPx,
        h1FontSizePx,
        h1ToBodyRatio,
        medianH2Px,
        h2ToBodyRatio,
        minRenderedTextPx: minRenderedTextPx === Infinity ? 0 : Number(minRenderedTextPx.toFixed(2)),
        sub13pxTextCount,
        sub13pxSamples,
        distinctFontFamilies: Array.from(familySet),
      },
      layout: {
        heroHeightPx,
        heroViewportRatio,
        sectionAlignmentDriftPx,
        ctaContentWidthRatio,
        emptyHalfRowDetected,
        invisibleVisualCount: invisibleVisuals.length,
        invisibleVisuals,
        clippedRightEdgeCount,
        clippedElements,
        clippedHeadingCount,
        clippedHeadings,
      },
      ux: {
        maxButtonsInCard,
        copyButtonCount: copyBtnSet.size,
        smallTouchTargetCount,
        smallTouchSamples,
        stickyHeaderPresent,
        anchorsMissingScrollMargin,
        fixedChromeOverlapCount: fixedChromeOverlaps.length,
        fixedChromeOverlaps,
        deadLinkCount,
        hasFocusVisibleRule,
      },
    };
  });

  let axeSummary = null;
  let modalAxeSummary = null;
  let scrollPerf = null;

  if (viewport.runAxe) {
    if (!fs.existsSync(AXE_PATH)) {
      axeSummary = {
        status: 'unverified',
        reason: 'axe-core bundle missing at eval/node_modules/axe-core/axe.min.js',
        totalViolations: null,
        byImpact: null,
        rules: [],
      };
    } else {
      try {
        await page.addScriptTag({ path: AXE_PATH });
        const axeRaw = await page.evaluate(async () => window.axe.run(document));
        const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
        const rules = [];
        for (const v of axeRaw.violations) {
          if (v.impact && byImpact[v.impact] !== undefined) byImpact[v.impact] += 1;
          rules.push({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.length,
            sampleTargets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
          });
        }
        axeSummary = {
          status: 'verified',
          totalViolations: axeRaw.violations.length,
          byImpact,
          rules,
        };
      } catch (err) {
        axeSummary = {
          status: 'unverified',
          reason: err instanceof Error ? err.message : String(err),
          totalViolations: null,
          byImpact: null,
          rules: [],
        };
      }
    }

    if (viewport.runModalAxe && axeSummary?.status === 'verified') {
      try {
        const trigger = page.locator('button[aria-haspopup="dialog"], button[data-open], button[data-game], button[data-action="cart"]').first();
        const count = await trigger.count();
        if (count > 0 && await trigger.isVisible().catch(() => false)) {
          await trigger.click({ timeout: 2500 });
          await page.waitForTimeout(300);
          const hasOpen = await page.evaluate(() => Boolean(document.querySelector('dialog[open], [role="dialog"]:not([hidden])')));
          if (hasOpen) {
            const mRaw = await page.evaluate(async () => {
              const el = document.querySelector('dialog[open], [role="dialog"]:not([hidden])');
              return el ? window.axe.run(el) : null;
            });
            await page.keyboard.press('Escape');
            await page.waitForTimeout(180);
            const closedOnEsc = await page.evaluate(() => !document.querySelector('dialog[open]'));
            if (mRaw) {
              const mImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
              for (const v of mRaw.violations) {
                if (v.impact && mImpact[v.impact] !== undefined) mImpact[v.impact] += 1;
              }
              modalAxeSummary = {
                status: 'verified',
                totalViolations: mRaw.violations.length,
                byImpact: mImpact,
                closedOnEsc,
                rules: mRaw.violations.map((v) => ({
                  id: v.id,
                  impact: v.impact,
                  nodes: v.nodes.length,
                  sampleTargets: v.nodes.slice(0, 2).map((n) => n.target.join(' ')),
                })),
              };
            }
          } else {
            modalAxeSummary = { status: 'not-applicable', reason: 'trigger did not open dialog' };
          }
        } else {
          modalAxeSummary = { status: 'not-applicable' };
        }
      } catch (err) {
        modalAxeSummary = { status: 'unverified', reason: err instanceof Error ? err.message : String(err) };
      }
    }
  }

  if (viewport.runScrollPerf) {

    scrollPerf = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const deltas = [];
          let last = performance.now();
          const start = last;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const duration = 900;

          function step(now) {
            const dt = now - last;
            if (deltas.length > 0 || dt < 100) deltas.push(dt);
            last = now;
            const t = Math.min(1, (now - start) / duration);
            window.scrollTo(0, maxScroll * t);
            if (t < 1) {
              requestAnimationFrame(step);
            } else {
              window.scrollTo(0, 0);
              const sorted = deltas.slice().sort((a, b) => a - b);
              const avgDelta = sorted.length ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 16.67;
              const p95 = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 16.67;
              const dropped = sorted.filter((d) => d > 20).length;
              resolve({
                framesSampled: sorted.length,
                avgFps: Number((1000 / Math.max(avgDelta, 1)).toFixed(1)),
                p95FrameMs: Number(p95.toFixed(2)),
                droppedFramesOver20ms: dropped,
              });
            }
          }
          requestAnimationFrame(step);
        })
    );
  }

  await context.close();
  return {
    viewport: viewport.name,
    width: viewport.width,
    height: viewport.height,
    screenshots: {
      fold: path.basename(foldPath),
      full: fullPath ? path.basename(fullPath) : null,
    },
    consoleErrors,
    pageErrors,
    failedRequests,
    dom: domMetrics,
    axe: axeSummary,
    modalAxe: modalAxeSummary,
    scrollPerf,
  };
}

async function checkReducedMotion(browser, url) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch(() =>
    page.goto(url, { waitUntil: 'load', timeout: 20000 })
  );
  await page.waitForTimeout(450);

  const check = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const main = document.querySelector('main, section, .wrap') || document.body;
    const h1Opacity = h1 ? Number.parseFloat(getComputedStyle(h1).opacity) : 1;
    const mainOpacity = main ? Number.parseFloat(getComputedStyle(main).opacity) : 1;
    const h1Box = h1 ? h1.getBoundingClientRect() : { width: 1, height: 1 };
    // v7.5 UX focus & dead-link detection
    let deadLinkCount = 0;
    for (const a of document.querySelectorAll('a[href="#"]')) {
      if (!isVisibleEl(a)) continue;
      const hasDataHook = Array.from(a.attributes).some((attr) => attr.name.startsWith('data-'));
      const isRoleBtn = (a.getAttribute('role') || '').toLowerCase() === 'button';
      if (!hasDataHook && !isRoleBtn) deadLinkCount += 1;
    }
    let accessibleSheetCount = 0;
    let hasFocusVisibleRule = false;
    for (const sheet of Array.from(document.styleSheets || [])) {
      try {
        const rules = sheet.cssRules;
        if (!rules) continue;
        accessibleSheetCount += 1;
        for (const r of Array.from(rules)) {
          if (r.selectorText && /:focus-visible\b/i.test(r.selectorText)) {
            hasFocusVisibleRule = true;
            break;
          }
          if (r.cssRules) {
            for (const sub of Array.from(r.cssRules)) {
              if (sub.selectorText && /:focus-visible\b/i.test(sub.selectorText)) {
                hasFocusVisibleRule = true;
                break;
              }
            }
          }
          if (hasFocusVisibleRule) break;
        }
      } catch {
        // Ignore cross-origin stylesheets (e.g. Google Fonts)
      }
      if (hasFocusVisibleRule) break;
    }
    if (accessibleSheetCount === 0) hasFocusVisibleRule = true;

    return {
      h1Visible: h1Opacity > 0.5 && h1Box.width > 0 && h1Box.height > 0,
      mainVisible: mainOpacity > 0.5,
      h1Opacity,
      mainOpacity,
    };
  });

  await context.close();
  return check;
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  const dir = typeof flags.dir === 'string' ? flags.dir : '';
  const urlFlag = typeof flags.url === 'string' ? flags.url : '';
  const outDir = path.resolve(
    typeof flags.out === 'string' ? flags.out : path.join(REPO_ROOT, '.local', 'eval-runs', 'latest')
  );

  if (!dir && !urlFlag) {
    console.error('Usage: node eval/measure.mjs (--dir <folder> | --url <http-url>) [--out <dir>] [--brief <id>] [--arm <baseline|treatment>]');
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });

  let serverHandle = null;
  let targetUrl = urlFlag;
  if (dir) {
    serverHandle = await startStaticServer(dir);
    targetUrl = serverHandle.url;
  }

  const browser = await launchBrowser();
  try {
    const viewports = [
      { name: 'desktop-1440', width: 1440, height: 900, captureFull: true, runAxe: false, runScrollPerf: false, runModalAxe: false },
      { name: 'desktop-1280', width: 1280, height: 800, captureFull: false, runAxe: true, runScrollPerf: true, runModalAxe: true },
      { name: 'mobile-390', width: 390, height: 844, captureFull: true, runAxe: true, runScrollPerf: false, runModalAxe: false },
      { name: 'mobile-320', width: 320, height: 640, captureFull: false, runAxe: true, runScrollPerf: false, runModalAxe: false },
    ];

    const results = [];
    for (const vp of viewports) {
      results.push(await measureViewport(browser, targetUrl, outDir, vp));
    }

    const reducedMotion = await checkReducedMotion(browser, targetUrl);
    const desktop1440 = results.find((r) => r.viewport === 'desktop-1440');
    const desktop1280 = results.find((r) => r.viewport === 'desktop-1280');
    const mobile390 = results.find((r) => r.viewport === 'mobile-390');
    const mobile320 = results.find((r) => r.viewport === 'mobile-320');

    const totalConsoleErrors = results.reduce((sum, r) => sum + r.consoleErrors.length + r.pageErrors.length, 0);
    const totalFailedRequests = results.reduce((sum, r) => sum + r.failedRequests.length, 0);
    const maxOverflowPx = Math.max(...results.map((r) => r.dom.horizontalOverflowPx));

    const gateVp = desktop1440 || desktop1280;
    const axeVps = [desktop1280, mobile390, mobile320].filter(Boolean);
    const allAxeVerified = axeVps.length > 0 && axeVps.every((vp) => vp?.axe?.status === 'verified');
    const totalAxeViolations = allAxeVerified
      ? axeVps.reduce((sum, vp) => sum + vp.axe.totalViolations, 0) +
        (desktop1280?.modalAxe?.status === 'verified' ? desktop1280.modalAxe.totalViolations : 0)
      : null;
    const modalAxeOk =
      !desktop1280?.modalAxe ||
      desktop1280.modalAxe.status === 'not-applicable' ||
      (desktop1280.modalAxe.status === 'verified' && desktop1280.modalAxe.totalViolations === 0);

    const v6QualityGates = {
      zeroSub13pxText: (gateVp?.dom.typography?.sub13pxTextCount ?? 0) === 0,
      readableBodySize: (gateVp?.dom.typography?.medianParagraphPx ?? 0) >= 16,
      cleanDesktopFold:
        (gateVp?.dom.layout?.heroViewportRatio ?? 0) >= 0.72 &&
        (gateVp?.dom.layout?.heroViewportRatio ?? 0) <= 1.25,
      consistentSectionAlignment: (gateVp?.dom.layout?.sectionAlignmentDriftPx ?? 0) <= 4,
      noEmptyHalfRow: !(gateVp?.dom.layout?.emptyHalfRowDetected ?? false),
      noControlOverload: (gateVp?.dom.ux?.maxButtonsInCard ?? 0) <= 6,
      noCopySpam: (gateVp?.dom.ux?.copyButtonCount ?? 0) <= 3,
      zeroAxeViolations: allAxeVerified && totalAxeViolations === 0 && modalAxeOk,
      zeroMissingFonts: (desktop1280?.dom.missingDeclaredFonts?.length ?? 0) === 0,
      zeroOverflow: maxOverflowPx === 0,
      zeroRuntimeErrors: totalConsoleErrors === 0 && totalFailedRequests === 0,
    };

    const fixedChromeOverlapCount =
      (desktop1280?.dom.ux?.fixedChromeOverlapCount ?? 0) +
      (mobile390?.dom.ux?.fixedChromeOverlapCount ?? 0);
    const invisibleVisualCount =
      (desktop1440?.dom.layout?.invisibleVisualCount ?? 0) +
      (desktop1280?.dom.layout?.invisibleVisualCount ?? 0);
    const clippedRightEdgeCount =
      (desktop1440?.dom.layout?.clippedRightEdgeCount ?? 0) +
      (desktop1280?.dom.layout?.clippedRightEdgeCount ?? 0) +
      (mobile390?.dom.layout?.clippedRightEdgeCount ?? 0);
    const clippedHeadingCount =
      (desktop1440?.dom.layout?.clippedHeadingCount ?? 0) +
      (desktop1280?.dom.layout?.clippedHeadingCount ?? 0) +
      (mobile390?.dom.layout?.clippedHeadingCount ?? 0);

    const v7QualityGates = {
      ...v6QualityGates,
      cleanLaptopFold:
        (desktop1280?.dom.layout?.heroViewportRatio ?? 0) >= 0.72 &&
        (desktop1280?.dom.layout?.heroViewportRatio ?? 0) <= 1.2,
      noFixedChromeOverlap: fixedChromeOverlapCount === 0,
      noInvisibleVisuals: invisibleVisualCount === 0,
      zeroSmallTouchTargets:
        (mobile390?.dom.ux?.smallTouchTargetCount ?? 0) === 0 &&
        (desktop1280?.dom.ux?.smallTouchTargetCount ?? 0) === 0,
      noClippedTextOrElements: clippedRightEdgeCount + clippedHeadingCount === 0,
      goodCls: (desktop1280?.dom.cls ?? 0) <= 0.1 && (mobile390?.dom.cls ?? 0) <= 0.1,
      uxFocusReady:
        (desktop1280?.dom.ux?.deadLinkCount ?? 0) === 0 &&
        (desktop1280?.dom.ux?.hasFocusVisibleRule ?? true),
    };

    const failures = [];
    for (const [gate, passed] of Object.entries(v7QualityGates)) {
      if (passed) continue;
      if (gate === 'zeroSmallTouchTargets') {
        const samples = [
          ...(mobile390?.dom.ux?.smallTouchSamples || []).map((s) => ({ ...s, viewport: 390 })),
          ...(desktop1280?.dom.ux?.smallTouchSamples || []).map((s) => ({ ...s, viewport: 1280 })),
        ];
        for (const s of samples.slice(0, 6)) {
          failures.push({ gate, viewport: s.viewport, selector: s.selector, issue: `${s.width}x${s.height} touch target (< ${s.minTouch}px)` });
        }
        if (samples.length === 0) failures.push({ gate, issue: 'touch target below minimum dimensions' });
      } else if (gate === 'zeroAxeViolations') {
        for (const vp of axeVps) {
          if (vp?.axe?.status !== 'verified') {
            failures.push({ gate, viewport: vp.width, issue: `axe unverified: ${vp?.axe?.reason || 'missing'}` });
          } else {
            for (const rule of vp.axe.rules || []) {
              failures.push({ gate, viewport: vp.width, selector: rule.sampleTargets?.[0] || '', issue: `${rule.id} (${rule.impact}, ${rule.nodes} nodes)` });
            }
          }
        }
        if (desktop1280?.modalAxe?.status === 'verified') {
          for (const rule of desktop1280.modalAxe.rules || []) {
            failures.push({ gate, viewport: 1280, selector: rule.sampleTargets?.[0] || '', issue: `modal ${rule.id} (${rule.impact}, ${rule.nodes} nodes)` });
          }
        }
      } else {
        failures.push({ gate, issue: `${gate} failed` });
      }
    }

    const totalGates = Object.keys(v7QualityGates).length;
    const passedGates = Object.values(v7QualityGates).filter(Boolean).length;

    const metrics = {
      schema_version: 4,
      id: typeof flags.id === 'string' ? flags.id : path.basename(outDir),
      brief: typeof flags.brief === 'string' ? flags.brief : null,
      arm: typeof flags.arm === 'string' ? flags.arm : null,
      measured_at: new Date().toISOString(),
      source: dir ? path.relative(REPO_ROOT, path.resolve(dir)).split(path.sep).join('/') : targetUrl,
      summary: {
        gatesPassed: passedGates,
        gatesTotal: totalGates,
        failures,
        consoleAndPageErrors: totalConsoleErrors,
        failedRequests: totalFailedRequests,
        maxHorizontalOverflowPx: maxOverflowPx,
        mobileOverflowPx: mobile390?.dom.horizontalOverflowPx ?? 0,
        mobile320OverflowPx: mobile320?.dom.horizontalOverflowPx ?? 0,
        cls: desktop1280?.dom.cls ?? 0,
        mobileCls: mobile390?.dom.cls ?? 0,
        domNodes: desktop1280?.dom.domNodes ?? 0,
        axeStatus: allAxeVerified ? 'verified' : 'unverified',
        axeViolations: totalAxeViolations,
        axeByViewport: Object.fromEntries(axeVps.map((vp) => [vp.viewport, vp.axe?.status === 'verified' ? vp.axe.totalViolations : vp.axe?.status || 'unverified'])),
        modalAxe: desktop1280?.modalAxe ? { status: desktop1280.modalAxe.status, totalViolations: desktop1280.modalAxe.totalViolations ?? null, closedOnEsc: desktop1280.modalAxe.closedOnEsc ?? null } : null,
        axeCriticalOrSerious: allAxeVerified
          ? axeVps.reduce((sum, vp) => sum + (vp.axe?.byImpact?.critical ?? 0) + (vp.axe?.byImpact?.serious ?? 0), 0)
          : null,
        avgScrollFps: desktop1280?.scrollPerf?.avgFps ?? null,
        p95FrameMs: desktop1280?.scrollPerf?.p95FrameMs ?? null,
        reducedMotionVisible: reducedMotion.h1Visible && reducedMotion.mainVisible,
        loadedFonts: desktop1280?.dom.loadedFonts ?? [],
        missingDeclaredFonts: desktop1280?.dom.missingDeclaredFonts ?? [],
        fixedChromeOverlapCount,
        invisibleVisualCount,
        clippedRightEdgeCount,
        clippedHeadingCount,
        typography: gateVp?.dom.typography ?? null,
        layout: gateVp?.dom.layout ?? null,
        ux: gateVp?.dom.ux ?? null,
        v6QualityGates,
        v7QualityGates,
      },
      v6QualityGates,
      v7QualityGates,
      reducedMotion,
      viewports: results,
    };

    fs.writeFileSync(path.join(outDir, 'metrics.json'), `${JSON.stringify(metrics, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({
      passed: passedGates,
      failed: totalGates - passedGates,
      axeStatus: metrics.summary.axeStatus,
      axeByViewport: metrics.summary.axeByViewport,
      modalAxe: metrics.summary.modalAxe,
      cls: metrics.summary.cls,
      mobileCls: metrics.summary.mobileCls,
      failures: failures.slice(0, 12),
      report: path.join(outDir, 'metrics.json'),
    }, null, 2));
  } finally {
    await browser.close();
    if (serverHandle) serverHandle.server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
