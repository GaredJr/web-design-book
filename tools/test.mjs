#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
    assert.equal(init.result.serverInfo.version, '5.0.0');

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
    assert.equal(engineList.engines.length, 3);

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

    assert.equal(stderr.trim(), '', `Expected empty MCP stderr, got: ${stderr}`);
  } finally {
    child.stdin.end();
    await new Promise((resolve) => child.on('close', resolve));
  }
}

async function runTests() {
  console.log('1. Testing build-index and validate (45 documents + compact-cache.json)...');
  runCli(['build-index']);
  const valOut = runCli(['validate']);
  assert.ok(valOut.includes('Validated 45 documents.'), `Unexpected validate output:\n${valOut}`);
  assert.ok(valOut.includes('0 errors, 0 broken links.'), `Unexpected validate output:\n${valOut}`);
  assert.ok(!valOut.includes('Warnings ('), `Unexpected warnings:\n${valOut}`);
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'router', 'catalog.json')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'router', 'INDEX.md')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'router', 'compact-cache.json')));

  const catalog = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'router', 'catalog.json'), 'utf8'));
  assert.equal(catalog.doc_count, 45);
  const compactCache = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'router', 'compact-cache.json'), 'utf8'));
  assert.equal(compactCache.schema_version, 1);
  assert.equal(Object.keys(compactCache.docs).length, 45);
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
  assert.equal(auditJson.doc_count, 45);
  assert.equal(auditJson.unpromoted_references.length, 0);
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
  assert.equal(engineFiles.length, 3);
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
  assert.ok(Array.isArray(forgeList.forges) && forgeList.forges.length === 4);
  const forgePalCli = JSON.parse(runCli(['forge', 'palette', '--preset', 'cobalt-print', '--json']));
  assert.equal(forgePalCli.allPass, true);

  const cleanDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-lint-clean-'));
  try {
    fs.writeFileSync(path.join(cleanDir, 'tokens.css'), forgePalCli.css, 'utf8');
    fs.writeFileSync(path.join(cleanDir, 'index.html'), '<!doctype html><html><head><link rel="stylesheet" href="tokens.css"></head><body><h1>Clean Forge</h1></body></html>', 'utf8');
    const cleanLint = JSON.parse(runCli(['lint', '--dir', cleanDir, '--json']));
    assert.equal(cleanLint.ok, true);
    assert.equal(cleanLint.errorCount, 0);
  } finally {
    fs.rmSync(cleanDir, { recursive: true, force: true });
  }

  console.log('All v5.0 checks passed.');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
