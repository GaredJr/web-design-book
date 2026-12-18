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
    };
  });

  let axeSummary = null;
  let scrollPerf = null;

  if (viewport.runDeepChecks) {
    if (fs.existsSync(AXE_PATH)) {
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
        totalViolations: axeRaw.violations.length,
        byImpact,
        rules,
      };
    }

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
      { name: 'desktop-1440', width: 1440, height: 900, captureFull: true, runDeepChecks: false },
      { name: 'desktop-1280', width: 1280, height: 800, captureFull: false, runDeepChecks: true },
      { name: 'mobile-390', width: 390, height: 844, captureFull: true, runDeepChecks: false },
    ];

    const results = [];
    for (const vp of viewports) {
      results.push(await measureViewport(browser, targetUrl, outDir, vp));
    }

    const reducedMotion = await checkReducedMotion(browser, targetUrl);
    const desktop1280 = results.find((r) => r.viewport === 'desktop-1280');
    const mobile390 = results.find((r) => r.viewport === 'mobile-390');

    const totalConsoleErrors = results.reduce((sum, r) => sum + r.consoleErrors.length + r.pageErrors.length, 0);
    const totalFailedRequests = results.reduce((sum, r) => sum + r.failedRequests.length, 0);
    const maxOverflowPx = Math.max(...results.map((r) => r.dom.horizontalOverflowPx));

    const metrics = {
      schema_version: 1,
      id: typeof flags.id === 'string' ? flags.id : path.basename(outDir),
      brief: typeof flags.brief === 'string' ? flags.brief : null,
      arm: typeof flags.arm === 'string' ? flags.arm : null,
      measured_at: new Date().toISOString(),
      source: dir ? path.relative(REPO_ROOT, path.resolve(dir)).split(path.sep).join('/') : targetUrl,
      summary: {
        consoleAndPageErrors: totalConsoleErrors,
        failedRequests: totalFailedRequests,
        maxHorizontalOverflowPx: maxOverflowPx,
        mobileOverflowPx: mobile390?.dom.horizontalOverflowPx ?? 0,
        cls: desktop1280?.dom.cls ?? 0,
        domNodes: desktop1280?.dom.domNodes ?? 0,
        axeViolations: desktop1280?.axe?.totalViolations ?? null,
        axeCriticalOrSerious:
          (desktop1280?.axe?.byImpact?.critical ?? 0) + (desktop1280?.axe?.byImpact?.serious ?? 0),
        avgScrollFps: desktop1280?.scrollPerf?.avgFps ?? null,
        p95FrameMs: desktop1280?.scrollPerf?.p95FrameMs ?? null,
        reducedMotionVisible: reducedMotion.h1Visible && reducedMotion.mainVisible,
        loadedFonts: desktop1280?.dom.loadedFonts ?? [],
        missingDeclaredFonts: desktop1280?.dom.missingDeclaredFonts ?? [],
      },
      reducedMotion,
      viewports: results,
    };

    fs.writeFileSync(path.join(outDir, 'metrics.json'), `${JSON.stringify(metrics, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify(metrics.summary, null, 2));
  } finally {
    await browser.close();
    if (serverHandle) serverHandle.server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
