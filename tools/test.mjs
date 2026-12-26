#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getChecklist } from './lib/kb-core.mjs';
import { listForges } from './design-forge.mjs';
import { getEffectCategories, loadCatalog } from './lib/creative-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function runCli(args, cwd = REPO_ROOT) {
  return execFileSync(process.execPath, [path.join(REPO_ROOT, 'tools', 'kb-cli.mjs'), ...args], {
    cwd,
    encoding: 'utf8',
  });
}

async function testMcpFromForeignDir() {
  const child = spawn(process.execPath, [path.join(REPO_ROOT, 'tools', 'kb-mcp.mjs')], {
    cwd: os.tmpdir(),
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stderr = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (d) => {
    stderr += d;
  });

  const pending = new Map();
  let buf = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let idx;
    while ((idx = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        const resolve = pending.get(msg.id);
        pending.delete(msg.id);
        resolve(msg);
      }
    }
  });

  const request = (id, method, params = {}) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), 5000);
      pending.set(id, (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });

  const notify = (method, params = {}) => {
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`);
  };

  try {
    const init = await request(1, 'initialize', { protocolVersion: '2025-03-26' });
    assert.equal(init.result.serverInfo.name, 'frontend-design-kb');
    assert.equal(init.result.serverInfo.version, '2.0.0');

    notify('notifications/initialized');

    const toolsList = await request(2, 'tools/list');
    const toolNames = toolsList.result.tools.map((t) => t.name);
    assert.deepEqual(toolNames, [
      'kb_route',
      'kb_read',
      'kb_search',
      'kb_checklist',
      'kb_engine',
      'kb_visual_refs',
      'kb_forge',
      'kb_lint',
    ]);

    const briefStageRes = await request(8, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'build showcase landing', archetype: 'marketing', stage: 'brief' },
    });
    assert.ok(!briefStageRes.result.isError);
    const briefStage = JSON.parse(briefStageRes.result.content[0].text);
    assert.equal(briefStage.stage, 'brief');
    assert.ok(briefStage.total_tokens_est <= 2600);
    assert.ok(briefStage.docs.some((d) => d.id === 'art-direction-originality'));

    const buildStageRes = await request(9, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'build hardware showcase', archetype: 'ecommerce', stack: ['native', 'css'], stage: 'build' },
    });
    assert.ok(!buildStageRes.result.isError);
    const buildStage = JSON.parse(buildStageRes.result.content[0].text);
    assert.equal(buildStage.stage, 'build');
    assert.ok(buildStage.total_tokens_est <= 4200);
    assert.ok(Array.isArray(buildStage.recommended_engines) && buildStage.recommended_engines.length >= 1);

    const engineListRes = await request(10, 'tools/call', {
      name: 'kb_engine',
      arguments: {},
    });
    assert.ok(!engineListRes.result.isError);
    const engineList = JSON.parse(engineListRes.result.content[0].text);
    assert.ok(engineList.engines.length >= 7, `Expected >= 7 engines, got ${engineList.engines.length}`);
    assert.ok(engineList.engines.some((e) => e.name === 'choreo-motion'));
    assert.ok(engineList.engines.some((e) => e.name === 'glsl-background-blitter'));

    const engineCodeRes = await request(11, 'tools/call', {
      name: 'kb_engine',
      arguments: { name: 'webgl-light-field' },
    });
    assert.ok(!engineCodeRes.result.isError);
    const engineCode = JSON.parse(engineCodeRes.result.content[0].text);
    assert.ok(engineCode.code.includes('mountLightField'));

    const visualRefsRes = await request(12, 'tools/call', {
      name: 'kb_visual_refs',
      arguments: { mood: 'dark-atmospheric', archetype: 'marketing', limit: 2 },
    });
    assert.ok(!visualRefsRes.result.isError);
    const visualRefs = JSON.parse(visualRefsRes.result.content[0].text);
    assert.ok(typeof visualRefs.count === 'number');

    const routeRes = await request(3, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'design an operational SaaS dashboard', archetype: 'dashboard', budget: 'deep' },
    });
    assert.ok(!routeRes.result.isError);
    const routed = JSON.parse(routeRes.result.content[0].text);
    assert.ok(routed.docs.length >= 2);
    assert.ok(routed.total_tokens_est <= routed.budget_cap);
    assert.ok(routed.docs.some((d) => d.id === 'archetype-saas-dashboard'));
    assert.ok(!routed.docs.some((d) => d.id === 'archetype-marketing-product'));

    const readPrinciplesRes = await request(4, 'tools/call', {
      name: 'kb_read',
      arguments: { ids: ['foundation-hierarchy-composition'], mode: 'principles' },
    });
    assert.ok(!readPrinciplesRes.result.isError);
    assert.ok(readPrinciplesRes.result.content[0].text.includes('## Core Principles'));
    assert.ok(!readPrinciplesRes.result.content[0].text.includes('## Implementation Patterns'));

    const readSummaryRes = await request(5, 'tools/call', {
      name: 'kb_read',
      arguments: { ids: ['anti-pattern-ai-slop'], mode: 'summary' },
    });
    assert.ok(!readSummaryRes.result.isError);
    assert.ok(readSummaryRes.result.content[0].text.includes('Decision Header'));

    const searchRes = await request(6, 'tools/call', {
      name: 'kb_search',
      arguments: { query: 'grain' },
    });
    assert.ok(!searchRes.result.isError);
    const matches = JSON.parse(searchRes.result.content[0].text);
    assert.ok(matches.some((m) => m.id === 'eng-modern-css-materials'));

    const checklistRes = await request(7, 'tools/call', {
      name: 'kb_checklist',
      arguments: { phase: 'review', archetype: 'dashboard' },
    });
    assert.ok(!checklistRes.result.isError);
    const checklist = JSON.parse(checklistRes.result.content[0].text);
    assert.equal(checklist.phase, 'review');
    assert.ok(checklist.items.length >= 4);

    // v5.0 compact route + read via MCP
    const compactRouteRes = await request(13, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'build product flagship site', archetype: 'marketing', budget: 'deep', compact: true },
    });
    assert.ok(!compactRouteRes.result.isError);
    const compactRoute = JSON.parse(compactRouteRes.result.content[0].text);
    assert.equal(compactRoute.compact, true);
    assert.ok(compactRoute.total_tokens_est <= 2600, `MCP compact deep exceeded 2600 tok: ${compactRoute.total_tokens_est}`);
    assert.ok(compactRoute.docs.every((d) => d.recommended_mode === 'compact'));

    const compactReadRes = await request(14, 'tools/call', {
      name: 'kb_read',
      arguments: { ids: ['foundation-perf-a11y'], mode: 'compact' },
    });
    assert.ok(!compactReadRes.result.isError);
    assert.ok(compactReadRes.result.content[0].text.includes('[foundation-perf-a11y]'));
    assert.ok(compactReadRes.result.content[0].text.includes('4.5:1'));

    // v5.0 kb_forge checks (palette, iso-stage, monument, mosaic)
    const forgePalRes = await request(15, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'palette', preset: 'obsidian-lime' },
    });
    assert.ok(!forgePalRes.result.isError);
    const forgePal = JSON.parse(forgePalRes.result.content[0].text);
    assert.equal(forgePal.allPass, true);
    assert.ok(forgePal.css.includes('--ramp-1'));

    const forgeIsoRes = await request(16, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'iso-stage', layers: ['Entry', 'Router', 'Corpus'] },
    });
    assert.ok(!forgeIsoRes.result.isError);
    const forgeIso = JSON.parse(forgeIsoRes.result.content[0].text);
    assert.ok(forgeIso.svg.includes('data-iso-layer="0"'));

    const forgeMonRes = await request(17, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'monument', text: 'KB5' },
    });
    assert.ok(!forgeMonRes.result.isError);
    const forgeMon = JSON.parse(forgeMonRes.result.content[0].text);
    assert.ok(forgeMon.svg.includes('<svg'));

    const forgeMosRes = await request(18, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'mosaic', colorToken: '#c6f24e', seed: 7 },
    });
    assert.ok(!forgeMosRes.result.isError);
    const forgeMos = JSON.parse(forgeMosRes.result.content[0].text);
    assert.ok(forgeMos.css.includes('color-mix('));

    // v5.0 kb_lint check on synthetic dirty fixture
    const dirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-dirty-'));
    try {
      fs.writeFileSync(
        path.join(dirtyDir, 'index.html'),
        '<!doctype html><html><head><style>body{background:#f4f0e6;color:#a82d18;font-family:"Newsreader",serif;}</style></head><body><h1>One — Two · Three 🚀</h1><svg height="auto"></svg></body></html>',
        'utf8'
      );
      const lintRes = await request(19, 'tools/call', {
        name: 'kb_lint',
        arguments: { dir: dirtyDir },
      });
      assert.ok(!lintRes.result.isError);
      const lintReport = JSON.parse(lintRes.result.content[0].text);
      assert.equal(lintReport.ok, false);
      assert.ok(lintReport.errorCount >= 3, `Expected >=3 lint errors, got ${lintReport.errorCount}`);
      assert.ok(lintReport.issues.some((i) => i.rule === 'gen4-beige-terracotta'));
      assert.ok(lintReport.issues.some((i) => i.rule === 'svg-height-auto'));
      assert.ok(lintReport.issues.some((i) => i.rule === 'missing-font'));
    } finally {
      fs.rmSync(dirtyDir, { recursive: true, force: true });
    }

    // v6.3 kb_forge checks (conveyor-stage, icons, sprite, neo-grotesque pairing)
    const forgeConvRes = await request(20, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'conveyor-stage', stations: ['Router', 'Forge', 'Lint', 'QA'], accentHex: '#c6f24e', theme: 'dark' },
    });
    assert.ok(!forgeConvRes.result.isError);
    const forgeConv = JSON.parse(forgeConvRes.result.content[0].text);
    assert.ok(forgeConv.svg.includes('crispEdges') && forgeConv.js.includes('conveyor-stage:change'));

    const forgeIconsRes = await request(21, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'icons', size: 16, strokeWidth: 1.75 },
    });
    assert.ok(!forgeIconsRes.result.isError);
    const forgeIcons = JSON.parse(forgeIconsRes.result.content[0].text);
    assert.equal(forgeIcons.names.length, 18);
    assert.ok(forgeIcons.icons['brand-matrix'].includes('<svg'));

    const forgeSpriteRes = await request(22, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'sprite', role: 'inspector', accentHex: '#c6f24e' },
    });
    assert.ok(!forgeSpriteRes.result.isError);
    const forgeSprite = JSON.parse(forgeSpriteRes.result.content[0].text);
    assert.equal(forgeSprite.role, 'inspector');
    assert.ok(forgeSprite.svg.includes('crispEdges'));

    const forgeNeoRes = await request(23, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'type-scale', pairing: 'neo-grotesque' },
    });
    assert.ok(!forgeNeoRes.result.isError);
    const forgeNeo = JSON.parse(forgeNeoRes.result.content[0].text);
    assert.ok(forgeNeo.googleFontsHref.includes('Inter'));

    // v7.0 kb_forge blueprint + scheme/ink-dim + new engines via MCP
    const bpRes = await request(24, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'blueprint', archetype: 'marketing', domain: 'rust cli build tool', seed: 3 },
    });
    assert.ok(!bpRes.result.isError);
    const bp = JSON.parse(bpRes.result.content[0].text);
    assert.ok(bp.demoMedium.engines.includes('live-dom-workbench'));
    assert.ok(bp.chapters.length >= 3 && bp.chapters.length <= 5);
    assert.ok(bp.compositionArchetype && bp.typeVoice && bp.colorWorld && bp.motionGrammar && Array.isArray(bp.uxPriority));

    const palSchRes = await request(25, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'palette', hue: 226, dark: false, scheme: 'editorial' },
    });
    assert.ok(!palSchRes.result.isError);
    const palSch = JSON.parse(palSchRes.result.content[0].text);
    assert.equal(palSch.allPass, true);
    assert.equal(palSch.scheme, 'editorial');
    assert.ok(palSch.css.includes('--ink-dim:') && palSch.css.includes('--ink-dim-inv:'));

    const cvsEngRes = await request(26, 'tools/call', {
      name: 'kb_engine',
      arguments: { name: 'canvas-viz-stage' },
    });
    assert.ok(!cvsEngRes.result.isError);
    assert.ok(JSON.parse(cvsEngRes.result.content[0].text).code.includes('mountCanvasStage'));

    const wbEngRes = await request(27, 'tools/call', {
      name: 'kb_engine',
      arguments: { name: 'live-dom-workbench' },
    });
    assert.ok(!wbEngRes.result.isError);
    assert.ok(JSON.parse(wbEngRes.result.content[0].text).code.includes('mountDomWorkbench'));

    assert.equal(stderr.trim(), '', `Expected empty MCP stderr, got: ${stderr}`);
  } finally {
    child.stdin.end();
    await new Promise((resolve) => child.on('close', resolve));
  }
}

async function runTests() {
  console.log('1. Testing build-index and validate (50 validated documents + compact-cache.json)...');
  runCli(['build-index']);
  const valOut = runCli(['validate']);
  const catalog = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'router', 'catalog.json'), 'utf8'));
  const compactCache = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'router', 'compact-cache.json'), 'utf8'));
  assert.ok(catalog.doc_count >= 50, `Expected >= 50 documents, got ${catalog.doc_count}`);
  assert.ok(valOut.includes(`Validated ${catalog.doc_count} documents.`), `Unexpected validate output:\n${valOut}`);
  assert.ok(valOut.includes('0 errors, 0 broken links.'), `Unexpected validate output:\n${valOut}`);
  assert.ok(!valOut.includes('Warnings ('), `Unexpected warnings:\n${valOut}`);
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'router', 'catalog.json')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'router', 'INDEX.md')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'router', 'compact-cache.json')));

  assert.equal(compactCache.schema_version, 1);
  assert.equal(Object.keys(compactCache.docs).length, catalog.doc_count);
  assert.equal(catalog.docs.filter((d) => d.status === 'validated').length, 50);
  assert.ok(
    !catalog.docs.some((d) => /^(lab|eval|primitives|engines|router)\//.test(d.path)),
    'Quarantined directories and compact-cache.json must never appear in catalog.json'
  );

  console.log('2. Testing Tier 0 (micro), Tier 1 (standard), and Tier 2 (deep) O(1) scaling + isolation...');
  const microRoute = JSON.parse(
    runCli(['route', '--task', 'fix button hover easing and remove pulsing dot', '--budget', 'micro', '--json'])
  );
  assert.ok(microRoute.total_tokens_est <= 1200, `Micro exceeded 1200 tok: ${microRoute.total_tokens_est}`);
  assert.ok(
    microRoute.docs.some((d) => d.id.startsWith('motion-') || d.id.startsWith('anti-pattern-')),
    'Expected motion or anti-pattern doc for micro polish'
  );
  assert.ok(!microRoute.docs.some((d) => d.layer === 'reference'), 'Routine micro route must exclude references');

  const standardRoute = JSON.parse(
    runCli([
      'route',
      '--task',
      'build hero scroll reveal with frosted glass',
      '--stack',
      'native,css',
      '--budget',
      'standard',
      '--json',
    ])
  );
  assert.ok(standardRoute.total_tokens_est <= 3500, `Standard exceeded 3500 tok: ${standardRoute.total_tokens_est}`);
  assert.ok(
    standardRoute.docs.some((d) => d.id === 'eng-modern-css-materials' || d.id === 'motion-scroll-choreography'),
    'Expected native css or scroll choreography doc'
  );
  assert.ok(!standardRoute.docs.some((d) => d.path.includes('05-engineering/stack/')), 'Native route must exclude stack guides');

  const dashRoute = JSON.parse(
    runCli([
      'route',
      '--task',
      'build operational fleet telemetry dashboard',
      '--archetype',
      'dashboard',
      '--stack',
      'native,css',
      '--budget',
      'deep',
      '--json',
    ])
  );
  assert.ok(dashRoute.total_tokens_est <= 7000, `Deep exceeded 7000 tok: ${dashRoute.total_tokens_est}`);
  assert.ok(dashRoute.docs.some((d) => d.id === 'archetype-saas-dashboard'));
  assert.ok(dashRoute.docs.some((d) => d.id === 'anti-pattern-clean-ai'));
  assert.ok(dashRoute.docs.some((d) => d.id === 'workflow-design-review'));
  assert.ok(!dashRoute.docs.some((d) => d.id === 'archetype-marketing-product'));
  assert.ok(!dashRoute.docs.some((d) => d.id === 'eng-stack-gsap-lenis' || d.id === 'eng-stack-three-r3f'));
  assert.ok(!dashRoute.docs.some((d) => d.layer === 'reference'));

  const mktRoute = JSON.parse(
    runCli(['route', '--task', 'build SaaS product landing page', '--archetype', 'marketing', '--budget', 'deep', '--json'])
  );
  assert.ok(mktRoute.total_tokens_est <= 7000, `Deep exceeded 7000 tok: ${mktRoute.total_tokens_est}`);
  assert.ok(mktRoute.docs.some((d) => d.id === 'archetype-marketing-product'));
  assert.ok(mktRoute.docs.some((d) => d.id === 'anti-pattern-clean-ai'));
  assert.ok(mktRoute.docs.some((d) => d.id === 'art-direction-originality'));
  assert.ok(mktRoute.docs.some((d) => d.id === 'workflow-design-review'));
  assert.ok(!mktRoute.docs.some((d) => d.id === 'archetype-saas-dashboard'));

  const portfolioRoute = JSON.parse(
    runCli(['route', '--task', 'build creative studio portfolio', '--archetype', 'portfolio', '--budget', 'deep', '--json'])
  );
  assert.ok(portfolioRoute.total_tokens_est <= 7000);
  assert.ok(portfolioRoute.docs.some((d) => d.id === 'archetype-portfolio-studio'));
  assert.ok(portfolioRoute.docs.some((d) => d.id === 'anti-pattern-clean-ai'));
  assert.ok(portfolioRoute.docs.some((d) => d.id === 'art-direction-originality'));
  assert.ok(!portfolioRoute.docs.some((d) => d.id === 'archetype-saas-dashboard' || d.id === 'archetype-ecommerce-showcase'));

  const ecomRoute = JSON.parse(
    runCli(['route', '--task', 'build alpine outerwear store', '--archetype', 'ecommerce', '--budget', 'deep', '--json'])
  );
  assert.ok(ecomRoute.total_tokens_est <= 7000);
  assert.ok(ecomRoute.docs.some((d) => d.id === 'archetype-ecommerce-showcase'));
  assert.ok(ecomRoute.docs.some((d) => d.id === 'anti-pattern-clean-ai'));
  assert.ok(ecomRoute.docs.some((d) => d.id === 'art-direction-originality'));
  assert.ok(!ecomRoute.docs.some((d) => d.id === 'archetype-webgl-immersive'));

  const webglRoute = JSON.parse(
    runCli([
      'route',
      '--task',
      'build interactive 3D exhibition',
      '--archetype',
      'webgl',
      '--stack',
      'r3f,threejs,tailwind',
      '--budget',
      'deep',
      '--json',
    ])
  );
  assert.ok(webglRoute.total_tokens_est <= 7000, `WebGL deep exceeded 7000 tok: ${webglRoute.total_tokens_est}`);
  assert.ok(webglRoute.docs.some((d) => d.id === 'archetype-webgl-immersive'));
  assert.ok(webglRoute.docs.some((d) => d.id === 'anti-pattern-clean-ai'));
  assert.ok(webglRoute.docs.some((d) => d.id === 'eng-stack-three-r3f'));
  assert.ok(webglRoute.docs.some((d) => d.id === 'eng-stack-tailwind'));

  console.log('3. Testing explicit reference study routing...');
  const refRoute = JSON.parse(
    runCli(['route', '--task', 'study Linear and Teenage Engineering reference', '--budget', 'standard', '--json'])
  );
  assert.ok(
    refRoute.docs.some((d) => d.id === 'ref-linear-restraint' || d.id === 'ref-teenage-engineering-tactility'),
    'Expected reference teardown when explicitly requested'
  );

  console.log('4. Testing CLI read slices and search...');
  const summarySlice = runCli(['read', 'workflow-design-process', '--mode', 'summary']);
  assert.ok(summarySlice.includes('Decision Header'));
  assert.ok(!summarySlice.includes('## Implementation Patterns'));

  const principlesSlice = runCli(['read', 'foundation-typography', '--mode', 'principles']);
  assert.ok(principlesSlice.includes('## Core Principles'));
  assert.ok(!principlesSlice.includes('## Implementation Patterns'));

  const searchJson = JSON.parse(runCli(['search', 'teardown', '--json']));
  assert.ok(searchJson.some((d) => d.id === 'workflow-reference-analysis'));

  console.log('5. Testing cross-repo stdio MCP server from os.tmpdir()...');
  await testMcpFromForeignDir();

  console.log('6. Testing setup.mjs --dry-run and empty mcp_config.json handling...');
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-setup-test-'));
  try {
    const tmpEnv = { ...process.env, HOME: tmpHome, USERPROFILE: tmpHome };
    const setupOut = execFileSync(process.execPath, [path.join(REPO_ROOT, 'tools', 'setup.mjs')], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: tmpEnv,
    });
    assert.ok(setupOut.includes('DRY-RUN'));
    assert.ok(setupOut.includes('Antigravity Global Skill'));
    assert.ok(setupOut.includes('Codex MCP Config'));

    const tmpGeminiConfigDir = path.join(tmpHome, '.gemini', 'config');
    fs.mkdirSync(tmpGeminiConfigDir, { recursive: true });
    const tmpMcpPath = path.join(tmpGeminiConfigDir, 'mcp_config.json');
    fs.writeFileSync(tmpMcpPath, '', 'utf8');

    const tmpDryOut = execFileSync(process.execPath, [path.join(REPO_ROOT, 'tools', 'setup.mjs')], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: tmpEnv,
    });
    assert.ok(tmpDryOut.includes('DRY-RUN'));
    assert.ok(tmpDryOut.includes('Antigravity MCP Config'));

    execFileSync(process.execPath, [path.join(REPO_ROOT, 'tools', 'setup.mjs'), '--apply'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: tmpEnv,
    });

    const writtenMcp = JSON.parse(fs.readFileSync(tmpMcpPath, 'utf8'));
    assert.ok(writtenMcp.mcpServers && writtenMcp.mcpServers['frontend-design-kb']);
    assert.ok(
      fs.existsSync(path.join(tmpGeminiConfigDir, 'skills', 'frontend-design-kb', 'SKILL.md')),
      'Expected Antigravity SKILL.md to be created in temp HOME'
    );
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }

  console.log('7. Testing corpus audit & headless primitives line cap...');
  const auditJson = JSON.parse(runCli(['audit', '--json']));
  assert.ok(auditJson.doc_count >= 50);
  assert.equal(auditJson.by_status.validated, 50);
  const validatedIds = new Set(catalog.docs.filter((d) => d.status === 'validated').map((d) => d.id));
  const unpromotedValidated = auditJson.unpromoted_references.filter((r) => validatedIds.has(r.id));
  assert.equal(unpromotedValidated.length, 0);
  assert.equal(auditJson.stale_docs.length, 0);

  const cssPath = path.join(REPO_ROOT, 'primitives', 'craft-base.css');
  const mjsPath = path.join(REPO_ROOT, 'primitives', 'motion-runtime.mjs');
  assert.ok(fs.existsSync(cssPath) && fs.existsSync(mjsPath));
  const totalLines =
    fs.readFileSync(cssPath, 'utf8').trimEnd().split('\n').length +
    fs.readFileSync(mjsPath, 'utf8').trimEnd().split('\n').length;
  assert.ok(totalLines <= 250, `Headless primitives exceeded 250-line cap: ${totalLines}`);

  console.log('8. Testing generative craft engines (<= 140 lines) and CLI refs/stage routes...');
  const enginesDir = path.join(REPO_ROOT, 'engines');
  const engineFiles = fs.readdirSync(enginesDir).filter((f) => f.endsWith('.mjs'));
  assert.ok(engineFiles.length >= 7, `Expected >= 7 engines, got ${engineFiles.length}`);
  assert.ok(engineFiles.includes('choreo-motion.mjs'));
  assert.ok(engineFiles.includes('glsl-background-blitter.mjs'));
  for (const ef of engineFiles) {
    const lineCount = fs.readFileSync(path.join(enginesDir, ef), 'utf8').trimEnd().split('\n').length;
    assert.ok(lineCount <= 140, `Engine ${ef} exceeded 140-line cap: ${lineCount}`);
  }
  const revStage = JSON.parse(runCli(['route', '--task', 'review launch page', '--stage', 'review', '--json']));
  assert.equal(revStage.stage, 'review');
  assert.ok(revStage.total_tokens_est <= 2600);

  console.log('9. Testing v5.0 compact routes, read --mode compact, forge & lint CLI...');
  const deepStd = JSON.parse(
    runCli(['route', '--task', 'build SaaS product landing page', '--archetype', 'marketing', '--budget', 'deep', '--json'])
  );
  const deepCompact = JSON.parse(
    runCli(['route', '--task', 'build SaaS product landing page', '--archetype', 'marketing', '--budget', 'deep', '--compact', '--json'])
  );
  assert.equal(deepCompact.compact, true);
  assert.ok(deepCompact.total_tokens_est <= 2600, `Deep compact exceeded 2600 tok: ${deepCompact.total_tokens_est}`);
  assert.ok(
    deepCompact.total_tokens_est < deepStd.total_tokens_est * 0.5,
    `Expected >50% savings vs standard deep (${deepCompact.total_tokens_est} vs ${deepStd.total_tokens_est})`
  );
  assert.ok(
    JSON.parse(runCli(['route', '--task', 'build launch', '--archetype', 'marketing', '--stage', 'brief', '--compact', '--json'])).total_tokens_est <= 900
  );
  assert.ok(
    JSON.parse(runCli(['route', '--task', 'build launch', '--archetype', 'marketing', '--stage', 'build', '--compact', '--json'])).total_tokens_est <= 1800
  );
  assert.ok(
    JSON.parse(runCli(['route', '--task', 'review launch', '--stage', 'review', '--compact', '--json'])).total_tokens_est <= 900
  );
  assert.ok(
    JSON.parse(runCli(['route', '--task', 'fix hover easing', '--budget', 'micro', '--compact', '--json'])).total_tokens_est <= 500
  );
  const compactReadOut = runCli(['read', 'anti-pattern-clean-ai', '--mode', 'compact']);
  assert.ok(compactReadOut.includes('[anti-pattern-clean-ai]'));
  assert.ok(compactReadOut.includes('#f4f0e6'));

  const forgeList = JSON.parse(runCli(['forge', 'list', '--json']));
  assert.ok(Array.isArray(forgeList.forges) && forgeList.forges.length === 16, `Expected 16 forge generators, got ${forgeList.forges?.length}`);
  const forgePalCli = JSON.parse(runCli(['forge', 'palette', '--preset', 'cobalt-print', '--json']));
  assert.equal(forgePalCli.allPass, true);
  const forgeBotanical = JSON.parse(runCli(['forge', 'palette', '--preset', 'botanical-indigo', '--json']));
  assert.equal(forgeBotanical.allPass, true, 'Expected botanical-indigo palette preset to pass all WCAG >= 4.5:1 checks');
  assert.equal(forgeBotanical.palette.bg, '#fff9f5');
  assert.equal(forgeBotanical.palette.ink, '#1e1a42');

  console.log('10. Testing v6.0 forge generators, iso-stage/mosaic fixes, architectural monument & 8 new lint rules...');
  const forgeTypeCli = JSON.parse(runCli(['forge', 'type-scale', '--pairing', 'technical-precision', '--density', 'balanced', '--json']));
  assert.ok(forgeTypeCli.googleFontsHref.includes('Plus+Jakarta+Sans') && forgeTypeCli.googleFontsHref.includes('400'));
  assert.ok(forgeTypeCli.css.includes('--text-body') && forgeTypeCli.css.includes('--text-hero'));

  const forgeLayoutCli = JSON.parse(runCli(['forge', 'layout', '--max-width', '1200', '--nav-height', '72', '--rhythm', 'spacious', '--json']));
  assert.ok(forgeLayoutCli.css.includes('100svh') && forgeLayoutCli.css.includes('scroll-margin-top'));

  const forgeFoundationCli = JSON.parse(runCli(['forge', 'foundation', '--preset', 'obsidian-lime', '--pairing', 'technical-precision', '--json']));
  assert.equal(forgeFoundationCli.allPass, true);
  assert.ok(forgeFoundationCli.css.includes('--ramp-1') && forgeFoundationCli.css.includes('--text-body') && forgeFoundationCli.css.includes('.hero-fold'));

  const forgeIsoV6 = JSON.parse(runCli(['forge', 'iso-stage', '--layers', 'Entry,Router,Corpus,Tooling', '--json']));
  assert.ok(forgeIsoV6.svg.includes('font-size="17"') && forgeIsoV6.svg.includes('viewBox="120 76 620 424"'));
  assert.ok(forgeIsoV6.js.includes('iso-stage:change'));

  const forgeMosaicV6 = JSON.parse(runCli(['forge', 'mosaic', '--color', '#c6f24e', '--seed', '7', '--json']));
  assert.ok(forgeMosaicV6.css.includes('padding-inline: 0;') && !forgeMosaicV6.htmlSnippet.includes('forge-wire-rail'));

  const forgeMonArch = JSON.parse(runCli(['forge', 'monument', '--text', 'DESIGN BOOK', '--style', 'architectural', '--json']));
  assert.equal(forgeMonArch.style, 'architectural');
  assert.ok(forgeMonArch.svg.includes('monument-wordmark--architectural'));

  const forgeMonPix = JSON.parse(runCli(['forge', 'monument', '--text', 'KB6', '--style', 'pixel', '--json']));
  assert.equal(forgeMonPix.style, 'pixel');
  assert.ok(forgeMonPix.svg.includes('monument-front'));

  // Verify deep --compact routes include foundation-typography and stay <= 2600 tok
  assert.ok(deepCompact.docs.some((d) => d.id === 'foundation-typography'), 'Expected deep compact route to include foundation-typography');
  assert.ok(deepStd.total_tokens_est <= 7000, `Expected standard deep <= 7000, got ${deepStd.total_tokens_est}`);

  const cleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-clean-'));
  try {
    fs.writeFileSync(path.join(cleanDir, 'tokens.css'), forgeFoundationCli.css, 'utf8');
    fs.writeFileSync(path.join(cleanDir, 'index.html'), `<!doctype html><html><head><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E">${forgeFoundationCli.googleFontsHtml}<link rel="stylesheet" href="tokens.css"></head><body><h1>Clean Forge</h1></body></html>`, 'utf8');
    const cleanLint = JSON.parse(runCli(['lint', '--dir', cleanDir, '--json']));
    assert.equal(cleanLint.ok, true);
    assert.equal(cleanLint.errorCount, 0);
    assert.equal(cleanLint.warningCount, 0, `Expected 0 warnings on clean v6 foundation, got: ${JSON.stringify(cleanLint.issues)}`);
  } finally {
    fs.rmSync(cleanDir, { recursive: true, force: true });
  }

  // Test all 8 new v6.0 lint rules on synthetic sloppy build
  const v6DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v6-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v6DirtyDir, 'styles.css'),
      `html, body { font-family: "Bricolage Grotesque", sans-serif; }
.tiny-err { font-size: 0.68rem; }
.tiny-warn { font-size: 12.5px; }
.forge-mosaic-band { padding: 2rem 3rem; }`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(v6DirtyDir, 'index.html'),
      `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
</head><body>
<div class="hero__tag"><span class="hero__dot"></span><span>45 docs</span></div>
<div class="kicker">Proof A: Compact Cache</div>
<section class="forge-mosaic-band"><div class="container"><article class="forge-paper-card">
<button data-copy="a">Copy 1</button><button data-copy="b">Copy 2</button><button data-copy="c">Copy 3</button><button data-copy="d">Copy 4</button>
<button>B5</button><button>B6</button><button>B7</button>
</article></div></section>
</body></html>`,
      'utf8'
    );
    let v6DirtyOut = '';
    try {
      v6DirtyOut = runCli(['lint', '--dir', v6DirtyDir, '--json']);
    } catch (err) {
      assert.equal(err.status, 1, 'Expected lint exit code 1 on tiny-font-size error');
      v6DirtyOut = err.stdout;
    }
    const v6DirtyLint = JSON.parse(v6DirtyOut);
    assert.equal(v6DirtyLint.ok, false);
    const rules = new Set(v6DirtyLint.issues.map((i) => i.rule));
    for (const expected of [
      'tiny-font-size',
      'missing-regular-weight',
      'display-font-as-body',
      'status-dot-eyebrow',
      'disguised-step-prefix',
      'control-overload',
      'copy-cta-spam',
      'double-gutter-padding',
    ]) {
      assert.ok(rules.has(expected), `Expected lint rule "${expected}" to fire. Fired: ${Array.from(rules).join(', ')}`);
    }
  } finally {
    fs.rmSync(v6DirtyDir, { recursive: true, force: true });
  }

  console.log('11. Testing v6.3 forge generators (conveyor-stage, icons, sprite, neo-grotesque) & 2 new lint rules...');
  const forgeNeoDefault = JSON.parse(runCli(['forge', 'type-scale', '--json']));
  assert.ok(forgeNeoDefault.googleFontsHref.includes('Inter') && forgeNeoDefault.googleFontsHref.includes('400'));
  const forgeGoogleClean = JSON.parse(runCli(['forge', 'type-scale', '--pairing', 'google-sans-clean', '--json']));
  assert.ok(forgeGoogleClean.googleFontsHref.includes('DM+Sans') && forgeGoogleClean.googleFontsHref.includes('400'));
  const forgeConvCli = JSON.parse(runCli(['forge', 'conveyor-stage', '--stations', 'Router,Forge,Lint,QA', '--accent', '#c6f24e', '--json']));
  assert.ok(forgeConvCli.svg.includes('viewBox="0 0 1120 420"') && forgeConvCli.svg.includes('crispEdges'));
  const forgeIconsCli = JSON.parse(runCli(['forge', 'icons', '--size', '18', '--stroke-width', '1.6', '--json']));
  assert.equal(forgeIconsCli.names.length, 18);
  assert.ok(forgeIconsCli.icons['brand-matrix'] && forgeIconsCli.icons.terminal && forgeIconsCli.icons.alert);
  const forgeSpriteCli = JSON.parse(runCli(['forge', 'sprite', '--role', 'mason', '--accent', '#c6f24e', '--json']));
  assert.equal(forgeSpriteCli.role, 'mason');
  assert.ok(forgeSpriteCli.svg.includes('crispEdges') && forgeSpriteCli.css.includes('prefers-reduced-motion'));

  const v63DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v63-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v63DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>Slop</title></head><body>
<header><span class="brand__mark">wb</span><nav><a href="#a">One</a><a href="#b">Two</a></nav><button class="hamburger" aria-label="Menu">M</button></header>
<section><h1>Simple Headline</h1></section>
<section><button>Filter</button></section>
<section><button>Apply</button></section>
</body></html>`,
      'utf8'
    );
    const v63DirtyLint = JSON.parse(runCli(['lint', '--dir', v63DirtyDir, '--json']));
    assert.equal(v63DirtyLint.ok, true);
    const v63Rules = new Set(v63DirtyLint.issues.map((i) => i.rule));
    assert.ok(v63Rules.has('generic-monogram-badge'), `Expected generic-monogram-badge, got: ${Array.from(v63Rules).join(', ')}`);
    assert.ok(v63Rules.has('missing-ui-icons'), `Expected missing-ui-icons, got: ${Array.from(v63Rules).join(', ')}`);
    const monoHits = v63DirtyLint.issues.filter((i) => i.rule === 'generic-monogram-badge');
    assert.ok(monoHits.length >= 2, `Expected both text monogram and header hamburger warnings, got ${monoHits.length}`);
  } finally {
    fs.rmSync(v63DirtyDir, { recursive: true, force: true });
  }

  const v63CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v63-clean-'));
  try {
    const bm = forgeIconsCli.icons['brand-matrix'];
    const ar = forgeIconsCli.icons['arrow-right'];
    fs.writeFileSync(
      path.join(v63CleanDir, 'index.html'),
      `<!doctype html><html><head><title>Clean</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"></head><body>
<header><span class="brand__mark">${bm}</span><nav><a href="#a">One</a><a href="#b">Two</a></nav><a class="btn" href="#c">${ar}Go</a></header>
<section><h1>Clean Headline</h1></section>
<section><button>Filter</button></section>
<section><button>Apply</button></section>
</body></html>`,
      'utf8'
    );
    const v63CleanLint = JSON.parse(runCli(['lint', '--dir', v63CleanDir, '--json']));
    assert.equal(v63CleanLint.ok, true);
    assert.equal(v63CleanLint.errorCount, 0);
    assert.equal(v63CleanLint.warningCount, 0, `Expected 0 warnings on icon-equipped clean page, got: ${JSON.stringify(v63CleanLint.issues)}`);
  } finally {
    fs.rmSync(v63CleanDir, { recursive: true, force: true });
  }

  console.log('All v6.3 checks passed.');

  console.log('12. Testing v6.4 hygiene-only lint scope, 2 new lint rules, review checklist & setup pointer...');
  const v64DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v64-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v64DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>Template</title></head><body>
<section class="content-band"><span class="section-label">One</span><h2>A</h2></section>
<section class="content-band"><span class="section-label">Two</span><h2>B</h2></section>
<section class="content-band"><span class="section-label">Three</span><h2>C</h2></section>
<section class="content-band"><span class="section-label">Four</span><h2>D</h2></section>
</body></html>`,
      'utf8',
    );
    const v64DirtyLint = JSON.parse(runCli(['lint', '--dir', v64DirtyDir, '--json']));
    assert.equal(v64DirtyLint.ok, true);
    assert.equal(v64DirtyLint.scope, 'hygiene-only');
    assert.ok(typeof v64DirtyLint.advisory === 'string' && v64DirtyLint.advisory.includes('hygiene only'));
    const v64Rules = new Set(v64DirtyLint.issues.map((i) => i.rule));
    assert.ok(v64Rules.has('repeated-section-eyebrow'), `Expected repeated-section-eyebrow, got: ${Array.from(v64Rules).join(', ')}`);
    assert.ok(v64Rules.has('uniform-section-cadence'), `Expected uniform-section-cadence, got: ${Array.from(v64Rules).join(', ')}`);
  } finally {
    fs.rmSync(v64DirtyDir, { recursive: true, force: true });
  }

  const v64CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v64-clean-'));
  try {
    fs.writeFileSync(
      path.join(v64CleanDir, 'index.html'),
      `<!doctype html><html><head><title>Varied</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"></head><body>
<section class="hero-stage"><h1>Bold Title</h1></section>
<section class="band-dark"><h2>A</h2></section>
<section class="band-split"><h2>B</h2></section>
<section class="band-ledger"><h2>C</h2></section>
</body></html>`,
      'utf8',
    );
    const v64CleanLint = JSON.parse(runCli(['lint', '--dir', v64CleanDir, '--json']));
    assert.equal(v64CleanLint.scope, 'hygiene-only');
    assert.equal(v64CleanLint.errorCount, 0);
    assert.equal(v64CleanLint.warningCount, 0, `Expected 0 warnings on varied clean page, got: ${JSON.stringify(v64CleanLint.issues)}`);
  } finally {
    fs.rmSync(v64CleanDir, { recursive: true, force: true });
  }

  const reviewCheck = getChecklist({ phase: 'review' });
  const reviewBlob = reviewCheck.items.join(' ');
  for (const term of ['Composition', 'Hierarchy', 'Alignment', 'Section Connection', 'Unverified', 'hygiene-only']) {
    assert.ok(reviewBlob.includes(term), `Expected review checklist to include "${term}"`);
  }

  const setupSrc = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'setup.mjs'), 'utf8');
  assert.ok(
    setupSrc.includes('Planck') && setupSrc.includes('Nucleus') && setupSrc.includes('bundle: true') && setupSrc.includes('Unverified'),
    'Expected setup.mjs pointer to include Planck, Nucleus, bundle: true, and Unverified',
  );

  console.log('All v6.4 checks passed.');

  console.log('13. Testing v6.5 ARIA generic/tabpanel rules, kb-house-uniform & forge categories...');
  const forges = listForges();
  const byName = new Map(forges.map((f) => [f.name, f]));
  assert.equal(byName.get('foundation')?.category, 'utility');
  assert.equal(byName.get('icons')?.category, 'utility');
  assert.equal(byName.get('palette')?.category, 'utility');
  assert.equal(byName.get('conveyor-stage')?.category, 'optional-workshop');
  assert.equal(byName.get('mosaic')?.category, 'optional-workshop');
  assert.equal(byName.get('monument')?.category, 'optional-workshop');

  const v65DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v65-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v65DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>Uniform</title></head><body>
<div class="forge-conveyor-stage" aria-label="Pipeline"></div>
<article role="tabpanel">Panel</article>
<section class="forge-mosaic-band"><svg class="monument-wordmark"></svg></section>
</body></html>`,
      'utf8',
    );
    let v65DirtyOut = '';
    try {
      v65DirtyOut = runCli(['lint', '--dir', v65DirtyDir, '--json']);
    } catch (err) {
      assert.equal(err.status, 1, 'Expected lint exit code 1 on aria-label-on-generic error');
      v65DirtyOut = err.stdout;
    }
    const v65DirtyLint = JSON.parse(v65DirtyOut);
    assert.equal(v65DirtyLint.ok, false);
    const v65Rules = new Set(v65DirtyLint.issues.map((i) => i.rule));
    assert.ok(v65Rules.has('aria-label-on-generic'), `Expected aria-label-on-generic, got: ${Array.from(v65Rules).join(', ')}`);
    assert.ok(v65Rules.has('invalid-tabpanel-element'), `Expected invalid-tabpanel-element, got: ${Array.from(v65Rules).join(', ')}`);
    assert.ok(v65Rules.has('kb-house-uniform'), `Expected kb-house-uniform, got: ${Array.from(v65Rules).join(', ')}`);
  } finally {
    fs.rmSync(v65DirtyDir, { recursive: true, force: true });
  }

  const v65CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v65-clean-'));
  try {
    fs.writeFileSync(
      path.join(v65CleanDir, 'index.html'),
      `<!doctype html><html><head><title>Clean</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"></head><body>
<div role="region" aria-label="Pipeline"></div>
<div role="tabpanel">Panel</div>
<svg class="monument-wordmark"></svg>
</body></html>`,
      'utf8',
    );
    const v65CleanLint = JSON.parse(runCli(['lint', '--dir', v65CleanDir, '--json']));
    assert.equal(v65CleanLint.ok, true);
    assert.equal(v65CleanLint.errorCount, 0);
    assert.equal(v65CleanLint.warningCount, 0, `Expected 0 warnings on clean v6.5 fixture, got: ${JSON.stringify(v65CleanLint.issues)}`);
  } finally {
    fs.rmSync(v65CleanDir, { recursive: true, force: true });
  }

  const briefBlob = getChecklist({ phase: 'brief' }).items.join(' ');
  assert.ok(briefBlob.includes('blueprint') && briefBlob.includes('live-dom-workbench'));
  const buildBlob = getChecklist({ phase: 'build' }).items.join(' ');
  assert.ok(buildBlob.includes('--dock-clearance') && buildBlob.includes('scrollable-region-focusable'));
  const reviewV65Blob = getChecklist({ phase: 'review' }).items.join(' ');
  assert.ok(reviewV65Blob.includes('Anti-Clone Check') && reviewV65Blob.includes('63 static rules') && reviewV65Blob.includes('18 v7QualityGates') && reviewV65Blob.includes('Feel, Restraint & UX Flow'));

  console.log('All v6.5 checks passed.');

  console.log('14. Testing v6.6 static-dead-page, label-content-name-mismatch, boring-slider-demo, bare numerals & tightened icons...');
  const v66DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v66-dirty-'));
  try {
    fs.writeFileSync(path.join(v66DirtyDir, 'styles.css'), 'body { color: #111; }', 'utf8');
    fs.writeFileSync(
      path.join(v66DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>Dead</title><link rel="stylesheet" href="styles.css"></head><body>
<header><nav><a href="#a">One</a><a href="#b">Two</a><a href="#c">Three</a></nav></header>
<section><span class="chapter-numeral">01</span><h1>Title</h1></section>
<section><div role="tablist"><button role="tab">A</button><button role="tab">B</button><button role="tab">C</button></div><input type="range" min="0" max="10"></section>
<section><button aria-label="Step backward">Prev frame</button><svg width="16" height="16"></svg></section>
</body></html>`,
      'utf8',
    );
    let v66DirtyOut = '';
    try {
      v66DirtyOut = runCli(['lint', '--dir', v66DirtyDir, '--json']);
    } catch (err) {
      assert.equal(err.status, 1, 'Expected lint exit code 1 on label-content-name-mismatch error');
      v66DirtyOut = err.stdout;
    }
    const v66DirtyLint = JSON.parse(v66DirtyOut);
    assert.equal(v66DirtyLint.ok, false);
    const v66Rules = new Set(v66DirtyLint.issues.map((i) => i.rule));
    for (const expected of ['label-content-name-mismatch', 'boring-slider-demo', 'static-dead-page', 'disguised-step-prefix', 'missing-ui-icons']) {
      assert.ok(v66Rules.has(expected), `Expected rule "${expected}", got: ${Array.from(v66Rules).join(', ')}`);
    }
  } finally {
    fs.rmSync(v66DirtyDir, { recursive: true, force: true });
  }

  const v66CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v66-clean-'));
  try {
    const ic = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"></svg>';
    fs.writeFileSync(path.join(v66CleanDir, 'styles.css'), '@keyframes drift { from { opacity: 0.9; } to { opacity: 1; } }', 'utf8');
    fs.writeFileSync(
      path.join(v66CleanDir, 'index.html'),
      `<!doctype html><html><head><title>Alive</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"><link rel="stylesheet" href="styles.css"></head><body>
<header><nav><a href="#a">${ic}One</a><a href="#b">${ic}Two</a><a href="#c">${ic}Three</a></nav></header>
<section><h1>Title</h1></section>
<section><button aria-label="Prev frame (step back)">Prev frame</button></section>
<section><button>Play</button><button>Reset</button></section>
</body></html>`,
      'utf8',
    );
    const v66CleanLint = JSON.parse(runCli(['lint', '--dir', v66CleanDir, '--json']));
    assert.equal(v66CleanLint.ok, true);
    assert.equal(v66CleanLint.errorCount, 0);
    assert.equal(v66CleanLint.warningCount, 0, `Expected 0 warnings on clean v6.6 fixture, got: ${JSON.stringify(v66CleanLint.issues)}`);
  } finally {
    fs.rmSync(v66CleanDir, { recursive: true, force: true });
  }

  console.log('All v6.6 checks passed.');

  console.log('15. Testing v7.0 blueprint, schemes, domain-matched engines, checklist CLI & 8 new lint rules...');
  const cliBuildRoute = JSON.parse(runCli(['route', '--task', 'build rust cli syscall tracer', '--archetype', 'marketing', '--stage', 'build', '--json']));
  assert.ok(cliBuildRoute.recommended_engines.includes('live-dom-workbench') && cliBuildRoute.recommended_engines.includes('canvas-viz-stage'));
  assert.ok(!cliBuildRoute.recommended_engines.includes('tactile-spring-controls'));

  const hwBuildRoute = JSON.parse(runCli(['route', '--task', 'build hardware audio synth showcase', '--archetype', 'ecommerce', '--stage', 'build', '--json']));
  assert.ok(hwBuildRoute.recommended_engines.includes('tactile-spring-controls'));

  const bpCli = JSON.parse(runCli(['forge', 'blueprint', '--archetype', 'marketing', '--domain', 'developer ci tool', '--seed', '5', '--json']));
  assert.ok(bpCli.territory && bpCli.navArchitecture && bpCli.demoMedium.engines.includes('live-dom-workbench'));
  assert.ok(bpCli.bans.some((b) => b.includes('rotary synth knobs')));

  const layoutCli = runCli(['forge', 'layout', '--rhythm', 'balanced']);
  assert.ok(layoutCli.includes('--dock-clearance:') && layoutCli.includes('.has-bottom-dock .hero-fold'));

  const checkCli = JSON.parse(runCli(['checklist', '--phase', 'review', '--json']));
  assert.equal(checkCli.phase, 'review');
  assert.ok(checkCli.items.join(' ').includes('Real-Medium Proof Check'));

  const v7DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v7-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v7DirtyDir, 'app.css'),
      `
body { background: #f3f9f8; color: #0a181c; }
.terminal-card, .dag-card, .install-card { background: #0d161b; border-radius: 12px; color: #38d6e8; }
.accent { color: #38d6e8; border-color: #22d3ee; background: #06b6d4; }
.beat-inactive { opacity: 0.3; }
.bottom-dock { position: fixed; bottom: 16px; }
@keyframes sweep { from { opacity: 0.8; } to { opacity: 1; } }
`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v7DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>V7 Dirty</title><link rel="stylesheet" href="app.css"></head><body>
<nav class="bottom-dock"><a href="#a">Trace</a><a href="#b">Graph</a><a href="#c">Install</a></nav>
<section>
  <h1>Deterministic builds. Zero cloud.</h1>
  <span class="bus-led"></span>
  <svg viewBox="0 0 600 300" width="600" height="300">
    <defs><marker id="m"></marker></defs>
    <rect x="10" y="10" width="100" height="40" rx="4"></rect>
    <rect x="140" y="10" width="100" height="40" rx="4"></rect>
    <rect x="270" y="10" width="100" height="40" rx="4"></rect>
    <path d="M110 30 L140 30" marker-end="url(#m)"></path>
    <path d="M240 30 L270 30" marker-end="url(#m)"></path>
    <text x="20" y="34">Root</text><text x="150" y="34">Seal</text><text x="280" y="34">Ledger</text>
  </svg>
  <button class="rotary-dial">Click audio: off</button>
</section>
<section>
  <h3>Skipped heading</h3>
  <h2>Fast replays. No daemon.</h2>
  <div class="terminal-card">curl -fsSL example.sh | sh</div>
  <div class="dag-card">dag</div>
  <div class="install-card">install</div>
</section>
</body></html>`,
      'utf8',
    );
    let v7DirtyOut = '';
    try {
      v7DirtyOut = runCli(['lint', '--dir', v7DirtyDir, '--json']);
    } catch (err) {
      assert.equal(err.status, 1, 'Expected lint exit code 1 on heading-order-skip error');
      v7DirtyOut = err.stdout;
    }
    const v7DirtyLint = JSON.parse(v7DirtyOut);
    assert.equal(v7DirtyLint.ok, false);
    const v7Rules = new Set(v7DirtyLint.issues.map((i) => i.rule));
    for (const expected of [
      'toy-svg-diagram',
      'bolted-hardware-metaphor',
      'dark-widget-card-stack',
      'cyan-obsidian-dev-cliche',
      'staccato-slogan-spam',
      'heading-order-skip',
      'dimmed-contrast-trap',
      'floating-dock-collision',
      'status-dot-eyebrow',
    ]) {
      assert.ok(v7Rules.has(expected), `Expected v7.0 rule "${expected}", got: ${Array.from(v7Rules).join(', ')}`);
    }
  } finally {
    fs.rmSync(v7DirtyDir, { recursive: true, force: true });
  }

  const v7CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v7-clean-'));
  try {
    const ic = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"></svg>';
    fs.writeFileSync(
      path.join(v7CleanDir, 'app.css'),
      `
:root { --dock-clearance: 5.5rem; }
body { background: #fbfaf8; color: #16181d; }
.has-bottom-dock .hero-fold { padding-bottom: calc(var(--dock-clearance) + 1rem); }
.bottom-dock { position: fixed; bottom: 16px; }
@keyframes drift { from { transform: translateY(0); } to { transform: translateY(-2px); } }
`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v7CleanDir, 'index.html'),
      `<!doctype html><html><head><title>V7 Clean</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"><link rel="stylesheet" href="app.css"></head><body class="has-bottom-dock">
<nav class="bottom-dock"><a href="#a">${ic}Workbench</a><a href="#b">${ic}Benchmarks</a><a href="#c">${ic}Install</a></nav>
<section class="hero-fold"><h1>Trace builds directly on disk</h1><canvas width="640" height="320"></canvas></section>
<section class="workbench-band"><h2>Inspect every syscall row interactively</h2><button>Filter</button></section>
<section class="ledger-band"><h2>Benchmarks across cold and warm caches</h2><h3>Monorepo profile</h3></section>
</body></html>`,
      'utf8',
    );
    const v7CleanLint = JSON.parse(runCli(['lint', '--dir', v7CleanDir, '--json']));
    assert.equal(v7CleanLint.ok, true);
    assert.equal(v7CleanLint.errorCount, 0);
    assert.equal(v7CleanLint.warningCount, 0, `Expected 0 warnings on clean v7.0 fixture, got: ${JSON.stringify(v7CleanLint.issues)}`);
  } finally {
    fs.rmSync(v7CleanDir, { recursive: true, force: true });
  }

  console.log('All v7.0 checks passed.');

  console.log('16. Testing v7.1 warm-hue palette fix, Syne hero scaling, minmax mobile grid, WebGL/canvas engines & 6 new lint rules...');
  const goldPal = JSON.parse(runCli(['forge', 'palette', '--hue', '38', '--dark', '--json']));
  assert.equal(goldPal.allPass, true);
  assert.ok(!/^#ffb/i.test(goldPal.palette.accent), `Expected rich gold/brass accent at hue 38, got pastel peach: ${goldPal.palette.accent}`);
  const crimsonPal = JSON.parse(runCli(['forge', 'palette', '--hue', '14', '--dark', '--json']));
  assert.equal(crimsonPal.allPass, true);
  assert.ok(!/^#ffb/i.test(crimsonPal.palette.accent), `Expected vermilion/crimson accent at hue 14, got pastel peach: ${crimsonPal.palette.accent}`);

  const syneType = JSON.parse(runCli(['forge', 'type-scale', '--pairing', 'editorial-grotesque', '--density', 'editorial', '--json']));
  const syneMaxMatch = /,\s*([0-9.]+)rem\)$/i.exec(syneType.scale.hero);
  assert.ok(syneMaxMatch && Number.parseFloat(syneMaxMatch[1]) < 4.6, `Expected scaled-down Syne hero max < 4.6rem, got ${syneType.scale.hero}`);
  assert.ok(syneType.css.includes('overflow-wrap: break-word') && syneType.css.includes('white-space: nowrap'));

  const layoutV71 = runCli(['forge', 'layout', '--rhythm', 'spacious']);
  assert.ok(layoutV71.includes('grid-template-columns: minmax(0, 1fr);'));
  assert.ok(!/grid-template-columns:\s*1fr\s*;/.test(layoutV71));

  const webglSrc = fs.readFileSync(path.join(REPO_ROOT, 'engines', 'webgl-light-field.mjs'), 'utf8');
  assert.ok(webglSrc.includes('toVec3') && !webglSrc.includes('0.85, 0.36, 0.16'));
  const canvasSrc = fs.readFileSync(path.join(REPO_ROOT, 'engines', 'canvas-viz-stage.mjs'), 'utf8');
  assert.ok(canvasSrc.includes('if (visible) { resize(); renderFrame('));

  const v71DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v71-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v71DirtyDir, 'styles.css'),
      `
html, body { overflow-x: clip; background: #0b0605; color: #f8f0ed; }
.accent { color: #ffb199; }
.cmd-strip > code { overflow-x: auto; }
.split-grid { display: grid; grid-template-columns: minmax(0, 46fr) minmax(0, 54fr); }
@media (max-width: 980px) { .split-grid { grid-template-columns: 1fr; } }
@keyframes drift { from { opacity: 0.9; } to { opacity: 1; } }
`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v71DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>V71 Dirty</title><link rel="stylesheet" href="styles.css"></head><body>
<aside role="dialog" id="bag-drawer">Bag</aside>
<section><div class="split-grid"><h1>One headline sentence that ends with a period.</h1><span>47.00° N, 6.93° E</span><div class="cmd-strip"><code>tool run</code></div></div></section>
<section><div class="split-grid"><span class="meta">Step 1 of 4</span><h2>Second heading sentence ending with a period.</h2></div></section>
<section><div class="split-grid"><span class="meta">PLATE I / FORCE</span><h2>Third heading sentence ending with a period.</h2></div></section>
<section><div class="split-grid"><h2>Fourth heading sentence ending with a period.</h2></div></section>
</body></html>`,
      'utf8',
    );
    let v71DirtyOut = '';
    try {
      v71DirtyOut = runCli(['lint', '--dir', v71DirtyDir, '--json']);
    } catch (err) {
      assert.equal(err.status, 1, 'Expected lint exit code 1 on scrollable-region-unfocusable error');
      v71DirtyOut = err.stdout;
    }
    const v71DirtyLint = JSON.parse(v71DirtyOut);
    assert.equal(v71DirtyLint.ok, false);
    const v71Rules = new Set(v71DirtyLint.issues.map((i) => i.rule));
    for (const expected of [
      'fake-gps-coordinates',
      'scrollable-region-unfocusable',
      'invalid-dialog-landmark',
      'mobile-grid-clip-trap',
      'warm-espresso-peach-clone',
      'consecutive-split-layout',
      'disguised-step-prefix',
      'staccato-slogan-spam',
    ]) {
      assert.ok(v71Rules.has(expected), `Expected v7.1 rule "${expected}", got: ${Array.from(v71Rules).join(', ')}`);
    }
  } finally {
    fs.rmSync(v71DirtyDir, { recursive: true, force: true });
  }

  const v71CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v71-clean-'));
  try {
    fs.writeFileSync(
      path.join(v71CleanDir, 'styles.css'),
      `
html, body { overflow-x: clip; background: #101216; color: #f4f6f9; }
.cmd-strip > code { overflow-x: auto; }
.split-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
@media (max-width: 980px) { .split-grid { grid-template-columns: minmax(0, 1fr); } }
@keyframes drift { from { transform: translateY(0); } to { transform: translateY(-2px); } }
`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v71CleanDir, 'index.html'),
      `<!doctype html><html><head><title>V71 Clean</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"><link rel="stylesheet" href="styles.css"></head><body>
<div role="dialog" id="bag-drawer">Bag</div>
<section><div class="split-grid"><h1>Build graphs inspected live</h1><div class="cmd-strip"><code tabindex="0">tool run</code></div></div></section>
<section class="workbench-band"><h2>Explore every target row</h2></section>
<section class="ledger-band"><h2>Latency across warm runs</h2></section>
</body></html>`,
      'utf8',
    );
    const v71CleanLint = JSON.parse(runCli(['lint', '--dir', v71CleanDir, '--json']));
    assert.equal(v71CleanLint.ok, true);
    assert.equal(v71CleanLint.errorCount, 0);
    assert.equal(v71CleanLint.warningCount, 0, `Expected 0 warnings on clean v7.1 fixture, got: ${JSON.stringify(v71CleanLint.issues)}`);
  } finally {
    fs.rmSync(v71CleanDir, { recursive: true, force: true });
  }

  console.log('All v7.1 checks passed.');

  console.log('17. Testing v7.5 curated color worlds, whisper/refined scales, creative blueprints, choreo-motion, ux-flow & 6 new lint rules...');
  const choreoSrc = fs.readFileSync(path.join(REPO_ROOT, 'engines', 'choreo-motion.mjs'), 'utf8');
  assert.ok(choreoSrc.includes('mountChoreoMotion') && choreoSrc.includes('aria-current'));
  assert.ok(choreoSrc.trimEnd().split('\n').length <= 140, 'choreo-motion.mjs must stay <= 140 lines');

  for (const preset of ['gallery-bone', 'chalk-klein', 'graphite-tungsten', 'monochrome-void', 'sage-mineral']) {
    const p = JSON.parse(runCli(['forge', 'palette', '--preset', preset, '--json']));
    assert.equal(p.allPass, true, `Expected preset ${preset} to pass WCAG >= 4.5:1`);
    assert.equal(p.preset, preset);
  }
  const splitPal = JSON.parse(runCli(['forge', 'palette', '--hue', '220', '--harmony', 'split-temperature', '--dark', '--json']));
  assert.equal(splitPal.allPass, true);
  assert.equal(splitPal.harmony, 'split-temperature');
  const monoPal = JSON.parse(runCli(['forge', 'palette', '--hue', '200', '--harmony', 'monochrome', '--light', '--json']));
  assert.equal(monoPal.allPass, true);
  assert.equal(monoPal.harmony, 'monochrome');

  const whisperScale = JSON.parse(runCli(['forge', 'type-scale', '--density', 'whisper', '--json']));
  const whisperH2Max = /,\s*([0-9.]+)rem\)$/i.exec(whisperScale.scale.h2);
  const whisperHeroMax = /,\s*([0-9.]+)rem\)$/i.exec(whisperScale.scale.hero);
  assert.ok(whisperH2Max && Number.parseFloat(whisperH2Max[1]) <= 2.0, `Expected whisper h2 max <= 2rem, got ${whisperScale.scale.h2}`);
  assert.ok(whisperHeroMax && Number.parseFloat(whisperHeroMax[1]) <= 3.5, `Expected whisper hero max <= 3.5rem, got ${whisperScale.scale.hero}`);
  const refinedScale = JSON.parse(runCli(['forge', 'type-scale', '--density', 'refined', '--json']));
  assert.ok(refinedScale.density === 'refined' && refinedScale.css.includes('font-weight: 600'));

  const seenArch = new Set();
  for (let s = 1; s <= 12; s += 1) {
    const bp75 = JSON.parse(runCli(['forge', 'blueprint', '--archetype', 'marketing', '--domain', `project-${s}`, '--seed', String(s), '--json']));
    assert.ok(bp75.compositionArchetype && bp75.typeVoice && bp75.colorWorld?.preset && bp75.motionGrammar && bp75.uxPriority?.length >= 3);
    seenArch.add(bp75.compositionArchetype);
  }
  assert.ok(seenArch.size >= 3, `Expected >= 3 distinct compositionArchetypes across seeds, got ${seenArch.size}`);

  const uxRoute = JSON.parse(runCli(['route', '--task', 'improve ux flow, search filter feedback and navigation affordance', '--budget', 'standard', '--json']));
  assert.ok(uxRoute.total_tokens_est <= 3500);
  assert.ok(uxRoute.docs.some((d) => d.id === 'foundation-ux-flow'), 'Expected UX route to include foundation-ux-flow');

  const v75DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v75-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v75DirtyDir, 'styles.css'),
      `
:root { --text-h2: clamp(2rem, 4vw, 3.8rem); }
body { background: #ffffff; color: #111111; }
.card-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.feat-card { border: 1px solid #ddd; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
@keyframes pulse { from { opacity: 0.9; } to { opacity: 1; } }
`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v75DirtyDir, 'index.html'),
      `<!doctype html><html><head><title>V75 Dirty</title><link rel="stylesheet" href="styles.css"></head><body>
<section><h1>Unleash your next-generation workflow</h1><a href="#">Dead link</a><input type="search" placeholder="Search"></section>
<section class="card-grid"><h2>First heading</h2><article class="feat-card">A</article><article class="feat-card">B</article><article class="feat-card">C</article></section>
<section class="card-grid"><h2>Second heading</h2><article class="feat-card">D</article><article class="feat-card">E</article><article class="feat-card">F</article></section>
<section><h2>Third heading</h2><div class="metric-val">1</div><div class="metric-val">2</div><div class="metric-val">3</div><div class="metric-val">4</div></section>
<section><h2>Fourth heading</h2><div role="tablist"><button role="tab">npm</button><button role="tab">brew</button><button role="tab">cargo</button></div></section>
</body></html>`,
      'utf8',
    );
    const v75DirtyLint = JSON.parse(runCli(['lint', '--dir', v75DirtyDir, '--json']));
    const v75Rules = new Set(v75DirtyLint.issues.map((i) => i.rule));
    for (const expected of [
      'dead-dummy-control',
      'screaming-section-headings',
      'monotonous-card-grid-slop',
      'missing-ux-feedback',
      'formulaic-funnel-cliche',
      'generic-ai-buzzwords',
    ]) {
      assert.ok(v75Rules.has(expected), `Expected v7.5 rule "${expected}", got: ${Array.from(v75Rules).join(', ')}`);
    }
  } finally {
    fs.rmSync(v75DirtyDir, { recursive: true, force: true });
  }

  const v75CleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v75-clean-'));
  try {
    const ic = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"></svg>';
    fs.writeFileSync(
      path.join(v75CleanDir, 'styles.css'),
      `
:root { --text-h2: clamp(1.375rem, 1.15rem + 0.85vw, 1.95rem); }
body { background: #09090b; color: #f4f4f5; }
:focus-visible { outline: 2px solid #f4f4f5; outline-offset: 2px; }
[hidden] { display: none !important; }
@keyframes drift { from { transform: translateY(0); } to { transform: translateY(-2px); } }
`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v75CleanDir, 'app.js'),
      'import { mountChoreoMotion } from "./choreo-motion.mjs"; mountChoreoMotion(document);',
      'utf8',
    );
    fs.writeFileSync(
      path.join(v75CleanDir, 'index.html'),
      `<!doctype html><html><head><title>Quiet Void</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Crect width=%2716%27 height=%2716%27 fill=%27%23111%27/%3E%3C/svg%3E"><link rel="stylesheet" href="styles.css"></head><body>
<header><nav><a href="#work" data-spy-link>${ic}Work</a><a href="#index" data-spy-link>${ic}Index</a><a href="#contact" data-spy-link>${ic}Contact</a></nav></header>
<section class="hero-fold" data-band><h1>Still objects in quiet light</h1><input type="search" aria-label="Filter archive"></section>
<section id="work" data-band><h2>Selected studies</h2><div aria-live="polite" id="status"></div></section>
<section id="index" data-band><h2>Material archive</h2></section>
<section id="contact" data-band><h2>Studio correspondence</h2></section>
</body></html>`,
      'utf8',
    );
    const v75CleanLint = JSON.parse(runCli(['lint', '--dir', v75CleanDir, '--json']));
    assert.equal(v75CleanLint.ok, true);
    assert.equal(v75CleanLint.errorCount, 0);
    assert.equal(v75CleanLint.warningCount, 0, `Expected 0 warnings on clean v7.5 fixture, got: ${JSON.stringify(v75CleanLint.issues)}`);
  } finally {
    fs.rmSync(v75CleanDir, { recursive: true, force: true });
  }

  console.log('19. Testing creative-catalog counts, forge catalog/background/style/footer & palette --id...');
  const creativeCat = loadCatalog();
  assert.deepEqual(creativeCat.counts, {
    palettes: 37,
    styles: 22,
    backgrounds: 22,
    footers: 8,
    effects: 201,
    effectCategories: 10,
    svgFilters: 4,
    filmGrain: 1,
    svgFiltersTotal: 5,
    fontPairings: 45,
  });
  assert.equal(getEffectCategories().reduce((sum, c) => sum + c.count, 0), 201);
  const catForge = JSON.parse(runCli(['forge', 'catalog', '--json'], os.tmpdir()));
  assert.equal(catForge.counts.effects, 201);
  const palId = JSON.parse(runCli(['forge', 'palette', '--id', 'farge-lido', '--json'], os.tmpdir()));
  assert.equal(palId.allPass, true);
  assert.equal(palId.surfaceInkDecoupled, true);
  const bgId = JSON.parse(runCli(['forge', 'background', '--id', 'bak-filt', '--json'], os.tmpdir()));
  assert.equal(bgId.engine, 'glsl-background-blitter');
  const styleId = JSON.parse(runCli(['forge', 'style', '--id', 'stil-claymorphism', '--json'], os.tmpdir()));
  assert.equal(styleId.svgFilter.id, 'f-leire');
  const fotId = JSON.parse(runCli(['forge', 'footer', '--id', 'fot-lavering', '--json'], os.tmpdir()));
  assert.equal(fotId.columns, 3);
  assert.ok(fotId.css.includes('#FEF5E3') && fotId.css.includes('#14318F'), `Expected fot-lavering CSS to use scrim ground/text colors, got:\n${fotId.css}`);
  const bp79 = JSON.parse(runCli(['forge', 'blueprint', '--archetype', 'marketing', '--domain', 'editorial audio', '--seed', '7', '--json'], os.tmpdir()));
  assert.ok(bp79.catalogHints?.paletteId && bp79.catalogHints?.backgroundId && bp79.catalogHints?.styleId && bp79.catalogHints?.footerId, 'Expected blueprint catalogHints IDs');
  assert.ok(Array.isArray(bp79.catalogHints.lookup) && bp79.catalogHints.lookup.length === 4);

  console.log('20. Testing Planck 2.0 Nucleus subsystem naming, version sync, choreo-motion dock auto-tuck & v1.1 lint rules...');
  for (const docName of ['README.md', 'AGENTS.md', 'SKILL.md']) {
    const docText = fs.readFileSync(path.join(REPO_ROOT, docName), 'utf8');
    for (const term of ['2.0 Nucleus', 'Quark', 'Neutron', 'Proton', 'Electron', 'Photon']) {
      assert.ok(docText.includes(term), `Expected ${docName} to mention "${term}"`);
    }
  }
  const pkgJson = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkgJson.version, '2.0.0');

  const cmSrc = fs.readFileSync(path.join(REPO_ROOT, 'engines', 'choreo-motion.mjs'), 'utf8');
  const cmLines = cmSrc.trimEnd().split(/\r?\n/).length;
  assert.ok(cmLines <= 140, `Expected choreo-motion.mjs <= 140 lines, got ${cmLines}`);
  assert.ok(cmSrc.includes('data-auto-dock') && cmSrc.includes('data-dock-hidden'));

  const v11DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v11-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v11DirtyDir, 'index.html'),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="./s.css"></head><body><input type="range" min="0" max="100"><script src="./a.js"></script></body></html>`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v11DirtyDir, 's.css'),
      `.wayfinder-dock { position: fixed; bottom: 1rem; left: 50%; transform: translateX(-50%); }`,
      'utf8',
    );
    fs.writeFileSync(
      path.join(v11DirtyDir, 'a.js'),
      `export function copy(t) { return navigator.clipboard.writeText(t); }`,
      'utf8',
    );
    const v11Lint = JSON.parse(runCli(['lint', '--dir', v11DirtyDir, '--json']));
    const v11Rules = new Set(v11Lint.issues.map((i) => i.rule));
    assert.ok(v11Rules.has('unconstrained-floating-dock'), `Expected unconstrained-floating-dock, got: ${Array.from(v11Rules).join(', ')}`);
    assert.ok(v11Rules.has('inaccessible-range-or-clipboard'), `Expected inaccessible-range-or-clipboard, got: ${Array.from(v11Rules).join(', ')}`);
  } finally {
    fs.rmSync(v11DirtyDir, { recursive: true, force: true });
  }

  console.log('21. Testing Planck 1.2 Hadron electric-red preset, Centered Backdrop archetype & 2 new restraint lint rules...');
  const forgeEr = JSON.parse(runCli(['forge', 'palette', '--preset', 'electric-red', '--json']));
  assert.equal(forgeEr.allPass, true, 'Expected electric-red preset to pass all WCAG >= 4.5:1 checks');
  assert.equal(forgeEr.palette.bg, '#fafaf6');
  assert.equal(forgeEr.palette.ink, '#101917');
  assert.equal(forgeEr.palette.accent, '#d52b1a');

  const v12DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v12-dirty-'));
  try {
    fs.writeFileSync(
      path.join(v12DirtyDir, 'index.html'),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body><header><button type="button">Pause motion</button></header><section class="hero"><h1>Title</h1><p>50 modules / 52 rules / 18 gates</p><figcaption>Input brief → Assembly → Verified UI</figcaption></section></body></html>`,
      'utf8',
    );
    const v12Lint = JSON.parse(runCli(['lint', '--dir', v12DirtyDir, '--json']));
    const v12Rules = new Set(v12Lint.issues.map((i) => i.rule));
    assert.ok(v12Rules.has('pause-motion-chrome-slop'), `Expected pause-motion-chrome-slop, got: ${Array.from(v12Rules).join(', ')}`);
    assert.ok(v12Rules.has('hero-telemetry-slop'), `Expected hero-telemetry-slop, got: ${Array.from(v12Rules).join(', ')}`);
  } finally {
    fs.rmSync(v12DirtyDir, { recursive: true, force: true });
  }

  console.log('22. Testing Planck 1.6 Hadron 1-shot bundle route (standard/deep/lite), 3-direction blueprint, compact lint & Rules 55-57...');
  // Verify MCP 1-shot bundle route (standard + deep + lite + audit) and compact kb_lint default
  const mcpChild = spawn(process.execPath, [path.join(REPO_ROOT, 'tools', 'kb-mcp.mjs')], {
    cwd: os.tmpdir(),
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  try {
    let mcpBuf = '';
    const mcpPending = new Map();
    mcpChild.stdout.setEncoding('utf8');
    mcpChild.stdout.on('data', (chunk) => {
      mcpBuf += chunk;
      let nl;
      while ((nl = mcpBuf.indexOf('\n')) !== -1) {
        const line = mcpBuf.slice(0, nl).trim();
        mcpBuf = mcpBuf.slice(nl + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        const res = mcpPending.get(msg.id);
        if (res) {
          mcpPending.delete(msg.id);
          res(msg);
        }
      }
    });
    const mcpCall = (id, method, params) => new Promise((resolve) => {
      mcpPending.set(id, resolve);
      mcpChild.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });
    await mcpCall(1, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
    const stdBundleRes = await mcpCall(2, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'PC game deal storefront', archetype: 'ecommerce', mode: 'standard', bundle: true },
    });
    assert.ok(!stdBundleRes.result.isError);
    const stdBundle = JSON.parse(stdBundleRes.result.content[0].text);
    assert.ok(Array.isArray(stdBundle.bundledDocs) && stdBundle.bundledDocs.length > 0);
    assert.ok(stdBundle.blueprint?.selectedDirection?.id);
    assert.notEqual(stdBundle.blueprint?.colorWorld?.preset, 'obsidian-lime', 'obsidian-lime must be retired from blueprint defaults');
    assert.ok(stdBundle.palette?.css && stdBundle.palette?.preset);
    assert.equal(stdBundle.recommended_engines.length, 0, 'standard bundle must have zero unbundled engine chase (recommended_engines.length === 0)');
    assert.equal(stdBundle.engine, undefined, 'standard bundle must use inline motionRecipe instead of full engine dump');
    assert.ok(stdBundle.motionRecipe, 'standard bundle must include inline motionRecipe');
    assert.ok(stdBundleRes.result.content[0].text.length <= 9500, `standard bundle too large: ${stdBundleRes.result.content[0].text.length} chars`);

    const saasDeepRes = await mcpCall(5, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'CLI observability tool', archetype: 'saas', domain: 'CLI observability tool', mode: 'deep', bundle: true },
    });
    assert.ok(!saasDeepRes.result.isError);
    const saasDeep = JSON.parse(saasDeepRes.result.content[0].text);
    assert.equal(saasDeep.engine?.name, 'live-dom-workbench', 'deep saas CLI bundle should pick live-dom-workbench');
    assert.ok(Array.isArray(saasDeep.blueprint?.compositionDirections) && saasDeep.blueprint.compositionDirections.length === 3);

    const liteBundleRes = await mcpCall(3, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'PC game deal storefront', archetype: 'ecommerce', mode: 'lite', bundle: true },
    });
    assert.ok(!liteBundleRes.result.isError);
    const liteBundle = JSON.parse(liteBundleRes.result.content[0].text);
    assert.equal(liteBundle.engine, undefined, 'lite bundle should omit engine code');
    assert.ok(liteBundleRes.result.content[0].text.length <= 4500, `lite bundle too large: ${liteBundleRes.result.content[0].text.length} chars`);
    assert.ok(liteBundleRes.result.content[0].text.length < stdBundleRes.result.content[0].text.length, 'lite bundle must be smaller than standard');

    const v15DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v15-dirty-'));
    try {
      fs.writeFileSync(path.join(v15DirtyDir, 'index.html'), '<!doctype html><html lang="en"><body><footer><a href="https://example.com">Source</a></footer><script src="./a.js"></script></body></html>', 'utf8');
      fs.writeFileSync(path.join(v15DirtyDir, 's.css'), '.icon-btn { width: 32px; height: 36px; }\nfooter a { color: var(--muted); text-decoration: none; }\n', 'utf8');
      fs.writeFileSync(path.join(v15DirtyDir, 'a.js'), 'el.setAttribute(\'aria-label\', `Open ${name}, ${count} games`);\n', 'utf8');
      const compactLintRes = await mcpCall(4, 'tools/call', { name: 'kb_lint', arguments: { dir: v15DirtyDir } });
      assert.ok(!compactLintRes.result.isError);
      const compactLint = JSON.parse(compactLintRes.result.content[0].text);
      assert.equal(typeof compactLint.ok, 'boolean');
      assert.ok(compactLint.issues.length >= 3);
      assert.ok(compactLint.issues.every((i) => !('snippet' in i)), 'compact kb_lint should omit verbose snippet fields');
      const v15Rules = new Set(compactLint.issues.map((i) => i.rule));
      assert.ok(v15Rules.has('small-mobile-touch-target'), `Expected small-mobile-touch-target, got: ${Array.from(v15Rules).join(', ')}`);
      assert.ok(v15Rules.has('dynamic-aria-label-mismatch'), `Expected dynamic-aria-label-mismatch, got: ${Array.from(v15Rules).join(', ')}`);
      assert.ok(v15Rules.has('muted-footer-link-contrast'), `Expected muted-footer-link-contrast, got: ${Array.from(v15Rules).join(', ')}`);
    } finally {
      fs.rmSync(v15DirtyDir, { recursive: true, force: true });
    }

    console.log('23. Testing Planck 1.6 Hadron standard/audit/deep bundle contracts, polarity lock & Rules 58-59...');
    // 23a. Standard storefront contract + opinionated blueprint + polarity lock
    assert.ok(stdBundle.turnDiscipline, 'standard bundle must include turnDiscipline');
    assert.ok(stdBundle.blueprint?.wireframeSkeleton, 'standard blueprint must include wireframeSkeleton');
    assert.ok(stdBundle.blueprint?.brandTypography, 'standard blueprint must include brandTypography');
    assert.ok(stdBundle.blueprint?.categoryDefaultToBreak, 'standard blueprint must include categoryDefaultToBreak');
    assert.ok(stdBundle.blueprint?.commercialUx, 'standard blueprint must include commercialUx');
    assert.equal(
      stdBundle.blueprint?.colorWorld?.polarity,
      stdBundle.blueprint?.selectedDirection?.polarity,
      'colorWorld.polarity must match selectedDirection.polarity'
    );

    // 23b. Audit mode contract + 5 Design-Director Critique Questions
    const auditBundleRes = await mcpCall(6, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'audit storefront', mode: 'audit', bundle: true },
    });
    assert.ok(!auditBundleRes.result.isError);
    const auditText = auditBundleRes.result.content[0].text;
    assert.ok(auditText.length <= 4500, `audit bundle too large: ${auditText.length} chars`);
    const auditBundle = JSON.parse(auditText);
    assert.equal(auditBundle.mode, 'audit');
    assert.equal(auditBundle.recommended_engines.length, 0);
    assert.equal(auditBundle.critiqueQuestions?.length, 5, 'audit bundle must include 5 Design-Director Critique Questions');
    const critBlob = JSON.stringify(auditBundle.critiqueQuestions || []).toLowerCase();
    for (const phrase of ['recognizable without its logo', 'remove', 'eye travel', 'competing product', 'unfinished']) {
      assert.ok(critBlob.includes(phrase), `audit bundle critiqueQuestions missing "${phrase}"`);
    }

    // 23c. Deep SaaS CLI bundle size cap & engine
    const deepText = saasDeepRes.result.content[0].text;
    assert.ok(deepText.length <= 15500, `deep bundle too large: ${deepText.length} chars`);
    assert.equal(saasDeep.engine?.name, 'live-dom-workbench');

    // 23d. Rules 58 (spotlight-aria-label-mismatch) and 59 (missing-favicon-link)
    const v16DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v16-dirty-'));
    try {
      fs.writeFileSync(
        path.join(v16DirtyDir, 'index.html'),
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Dirty 1.6</title></head><body><button type="button" aria-label="Feature Elden Ring">Buy now</button></body></html>',
        'utf8'
      );
      const v16LintRes = await mcpCall(7, 'tools/call', { name: 'kb_lint', arguments: { dir: v16DirtyDir } });
      assert.ok(!v16LintRes.result.isError);
      const v16Lint = JSON.parse(v16LintRes.result.content[0].text);
      const v16Rules = new Set(v16Lint.issues.map((i) => i.rule));
      assert.ok(v16Rules.has('spotlight-aria-label-mismatch'), `Expected spotlight-aria-label-mismatch, got: ${Array.from(v16Rules).join(', ')}`);
      assert.ok(v16Rules.has('missing-favicon-link'), `Expected missing-favicon-link, got: ${Array.from(v16Rules).join(', ')}`);
    } finally {
      fs.rmSync(v16DirtyDir, { recursive: true, force: true });
    }
    console.log('24. Testing Planck 1.7 Hadron densityProfile, mobileComposition, visualEconomy, finalCritique, telemetry & Rule 60...');
    assert.ok(typeof stdBundle.retrievalChars === 'number' && stdBundle.retrievalChars > 0);
    assert.ok(typeof stdBundle.retrievalTokensEst === 'number' && stdBundle.retrievalTokensEst > 0);
    assert.ok(stdBundle.blueprint?.densityProfile?.priority?.toLowerCase().includes('comparison'));
    assert.ok(stdBundle.blueprint?.mobileComposition);
    assert.equal(stdBundle.visualEconomy?.length, 5);
    assert.equal(stdBundle.finalCritique?.length, 5);
    assert.ok(saasDeep.antiOverfit);
    assert.equal(stdBundle.engineeringFloor?.length, 6);
    assert.equal(auditBundle.visualEconomy?.length, 5);
    assert.equal(auditBundle.finalCritique?.length, 5);

    const saasStdRes = await mcpCall(8, 'tools/call', {
      name: 'kb_route',
      arguments: { task: 'workflow workspace app', archetype: 'saas', domain: 'productivity app', mode: 'standard', bundle: true },
    });
    assert.ok(!saasStdRes.result.isError);
    assert.ok(saasStdRes.result.content[0].text.length <= 9500, `saas standard bundle too large: ${saasStdRes.result.content[0].text.length} chars`);
    const saasStd = JSON.parse(saasStdRes.result.content[0].text);
    assert.ok(saasStd.blueprint?.densityProfile?.priority?.toLowerCase().includes('interaction'));

    const v17DirtyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v17-dirty-'));
    try {
      fs.writeFileSync(
        path.join(v17DirtyDir, 'index.html'),
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:image/svg+xml,%3Csvg/%3E"></head><body><header><button type="button" aria-label="Open wishlist, 0 games"><span>Wishlist</span><b>0</b></button></header></body></html>',
        'utf8'
      );
      const v17Dirty = JSON.parse((await mcpCall(9, 'tools/call', { name: 'kb_lint', arguments: { dir: v17DirtyDir } })).result.content[0].text);
      assert.ok(v17Dirty.issues.some((i) => i.rule === 'header-action-aria-mismatch'), `Expected header-action-aria-mismatch, got: ${v17Dirty.issues.map((i) => i.rule).join(', ')}`);

      fs.writeFileSync(
        path.join(v17DirtyDir, 'index.html'),
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:image/svg+xml,%3Csvg/%3E"></head><body><header><button type="button" aria-label="Wishlist, 0 games"><span>Wishlist</span><b>0</b></button></header></body></html>',
        'utf8'
      );
      const v17Clean = JSON.parse((await mcpCall(10, 'tools/call', { name: 'kb_lint', arguments: { dir: v17DirtyDir } })).result.content[0].text);
      assert.ok(!v17Clean.issues.some((i) => i.rule === 'header-action-aria-mismatch'), 'Clean header aria-label must not trigger Rule 60');
    } finally {
      fs.rmSync(v17DirtyDir, { recursive: true, force: true });
    }
    console.log('25. Testing Planck 2.0 Nucleus Procedural Candidate Studio randomization, determinism & Rules 61-63...');
    const studioRun1 = JSON.parse((await mcpCall(11, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'studio', archetype: 'ecommerce', domain: 'PC game store' },
    })).result.content[0].text);
    const studioRun2 = JSON.parse((await mcpCall(12, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'studio', archetype: 'ecommerce', domain: 'PC game store' },
    })).result.content[0].text);
    assert.equal(studioRun1.palettes.length, 20);
    assert.equal(studioRun1.fonts.length, 16);
    assert.equal(studioRun1.layouts.length, 6);
    assert.notEqual(studioRun1.seedUsed, studioRun2.seedUsed, 'Unseeded studio calls must randomize seedUsed');

    const studioDet1 = JSON.parse((await mcpCall(13, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'studio', archetype: 'ecommerce', domain: 'PC game store', seed: 42 },
    })).result.content[0].text);
    const studioDet2 = JSON.parse((await mcpCall(14, 'tools/call', {
      name: 'kb_forge',
      arguments: { generator: 'studio', archetype: 'ecommerce', domain: 'PC game store', seed: 42 },
    })).result.content[0].text);
    assert.deepEqual(studioDet1.palettes, studioDet2.palettes, 'Seeded studio calls must be deterministic');
    assert.deepEqual(studioDet1.fonts, studioDet2.fonts);
    assert.deepEqual(studioDet1.layouts, studioDet2.layouts);

    // Check embedded studio inside standard bundle
    assert.equal(stdBundle.studio?.palettes?.length, 20);
    assert.equal(stdBundle.studio?.fonts?.length, 16);
    assert.equal(stdBundle.studio?.layouts?.length, 6);
    assert.ok(stdBundle.studio?.selectionProtocol);
    assert.ok(stdBundle.studio?.semanticDataDifferentiation);
    assert.equal(stdBundle.recommended_engines.length, 0);

    // Rules 61, 62, 63 dirty & clean fixtures
    const v20Dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-v20-'));
    try {
      fs.writeFileSync(
        path.join(v20Dir, 'index.html'),
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:image/svg+xml,%3Csvg/%3E"><link rel="stylesheet" href="./s.css"></head><body><h2><span>✳</span> Spotlight</h2><div><span>01</span><span>02</span><span>03</span></div><dl><div><dt>Metacritic</dt><dd>97</dd></div><div><dt>Release Date</dt><dd>2021</dd></div><div><dt>Regular Price</dt><dd>$39.99</dd></div><div><dt>You Save</dt><dd>$36.00</dd></div></dl></body></html>',
        'utf8'
      );
      fs.writeFileSync(path.join(v20Dir, 's.css'), '.section-head-line { flex: 1; height: 1px; }\n', 'utf8');
      const v20Dirty = JSON.parse((await mcpCall(15, 'tools/call', { name: 'kb_lint', arguments: { dir: v20Dir } })).result.content[0].text);
      const v20Rules = new Set(v20Dirty.issues.map((i) => i.rule));
      assert.ok(v20Rules.has('decorative-index-numbering'), `Expected decorative-index-numbering, got: ${Array.from(v20Rules).join(', ')}`);
      assert.ok(v20Rules.has('starburst-or-heading-rule-slop'), `Expected starburst-or-heading-rule-slop, got: ${Array.from(v20Rules).join(', ')}`);
      assert.ok(v20Rules.has('uniform-metadata-spec-wall'), `Expected uniform-metadata-spec-wall, got: ${Array.from(v20Rules).join(', ')}`);

      fs.writeFileSync(
        path.join(v20Dir, 'index.html'),
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:image/svg+xml,%3Csvg/%3E"></head><body><h2>Top Deals</h2><dl><div><dt>Metacritic</dt><dd class="score-tile">97</dd></div><div><dt>Release Date</dt><dd class="date-muted">2021</dd></div><div><dt>Regular Price</dt><dd class="price-strike">$39.99</dd></div><div><dt>You Save</dt><dd class="savings-badge">$36.00</dd></div></dl></body></html>',
        'utf8'
      );
      fs.writeFileSync(path.join(v20Dir, 's.css'), 'body { margin: 0; }\n', 'utf8');
      const v20Clean = JSON.parse((await mcpCall(16, 'tools/call', { name: 'kb_lint', arguments: { dir: v20Dir } })).result.content[0].text);
      const v20CleanRules = new Set(v20Clean.issues.map((i) => i.rule));
      assert.ok(!v20CleanRules.has('decorative-index-numbering'));
      assert.ok(!v20CleanRules.has('starburst-or-heading-rule-slop'));
      assert.ok(!v20CleanRules.has('uniform-metadata-spec-wall'));
    } finally {
      fs.rmSync(v20Dir, { recursive: true, force: true });
    }
  } finally {
    mcpChild.kill();
  }

  const benchHelp = execFileSync(process.execPath, [path.join(REPO_ROOT, 'eval', 'bench-blind.mjs'), '--help'], { encoding: 'utf8' });
  assert.ok(benchHelp.includes('bench-blind.mjs') && benchHelp.includes('tokens'));

  console.log('All Planck 2.0 Nucleus checks passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
