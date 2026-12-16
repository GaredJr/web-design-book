#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const BRIEFS_MANIFEST = path.join(__dirname, 'briefs', 'briefs.json');
const MEASURE_SCRIPT = path.join(__dirname, 'measure.mjs');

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

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function loadManifest() {
  return readJson(BRIEFS_MANIFEST).briefs;
}

function runMeasureAll(runsDir, outDir, skipExisting = false) {
  const absRuns = path.resolve(runsDir);
  if (!fs.existsSync(absRuns)) {
    console.error(`Runs directory not found: ${absRuns}`);
    process.exit(1);
  }
  const absOut = path.resolve(outDir || absRuns);
  fs.mkdirSync(absOut, { recursive: true });

  const briefDirs = fs
    .readdirSync(absRuns, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const records = [];
  for (const briefId of briefDirs) {
    const entry = { brief: briefId, baseline: null, treatment: null, kb_usage: null };
    for (const arm of ['baseline', 'treatment']) {
      const armDir = path.join(absRuns, briefId, arm);
      const indexFile = path.join(armDir, 'index.html');
      if (!fs.existsSync(indexFile)) continue;
      const captureDir = path.join(armDir, 'capture');
      const metricsPath = path.join(captureDir, 'metrics.json');

      if (!skipExisting || !fs.existsSync(metricsPath)) {
        console.log(`Measuring ${briefId} [${arm}]...`);
        execFileSync(
          process.execPath,
          [MEASURE_SCRIPT, '--dir', armDir, '--out', captureDir, '--brief', briefId, '--arm', arm],
          { cwd: REPO_ROOT, stdio: 'inherit' }
        );
      }

      if (fs.existsSync(metricsPath)) {
        entry[arm] = readJson(metricsPath).summary;
      }
      if (arm === 'treatment') {
        const kbPath = path.join(armDir, 'kb-usage.json');
        if (fs.existsSync(kbPath)) {
          entry.kb_usage = readJson(kbPath);
        }
      }
    }
    if (entry.baseline || entry.treatment) {
      records.push(entry);
    }
  }

  const lines = [
    '# Batch Telemetry Summary',
    '',
    '| Brief | Arm | KB Tokens | Console Err | Mobile Overflow | Axe (Crit/Ser) | CLS | Avg FPS | p95 ms | Reduced Motion |',
    '|---|---|---:|---:|---:|---|---:|---:|---:|---|',
  ];

  for (const r of records) {
    for (const arm of ['baseline', 'treatment']) {
      const s = r[arm];
      if (!s) continue;
      const tok = arm === 'treatment' && r.kb_usage ? r.kb_usage.total_tokens_est : 0;
      lines.push(
        `| ${r.brief} | ${arm} | ${tok} | ${s.consoleAndPageErrors} | ${s.mobileOverflowPx} px | ${s.axeViolations} (${s.axeCriticalOrSerious}) | ${s.cls} | ${s.avgScrollFps} | ${s.p95FrameMs} | ${s.reducedMotionVisible ? 'Pass' : 'Fail'} |`
      );
    }
  }

  const summaryJsonPath = path.join(absOut, 'batch-summary.json');
  const summaryMdPath = path.join(absOut, 'batch-summary.md');
  fs.writeFileSync(
    summaryJsonPath,
    `${JSON.stringify({ schema_version: 1, runs_dir: toPosix(path.relative(REPO_ROOT, absRuns)), results: records }, null, 2)}\n`,
    'utf8'
  );
  fs.writeFileSync(summaryMdPath, `${lines.join('\n')}\n`, 'utf8');

  console.log(`\nWrote ${toPosix(path.relative(REPO_ROOT, summaryJsonPath))} and batch-summary.md.`);
  console.log(lines.join('\n'));
  return records;
}

function buildPrompts(agent, outDir, filterIds) {
  const briefs = loadManifest().filter((b) => !filterIds || filterIds.has(b.id));
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const generated = [];

  for (const brief of briefs) {
    const briefContent = fs.readFileSync(path.join(REPO_ROOT, brief.brief_path), 'utf8').trim();
    const fixtureNote = brief.fixture_path
      ? `\nStarting Fixture:\nRead ${toPosix(path.join(REPO_ROOT, brief.fixture_path))} and upgrade it directly.\n`
      : '';

    const baselinePrompt = `You are assigned to the BASELINE arm for ${brief.id} (${agent} benchmark).
STRICT ISOLATION RULE: Do NOT read AGENTS.md, SKILL.md, router/, workflows/, or kb/. Do NOT call kb_route/kb_read or kb-cli.mjs.
${fixtureNote}
Brief:
${briefContent}

Build a self-contained single-file HTML/CSS/JS deliverable at <TARGET_DIR>/index.html with zero console errors, zero offline asset failures, responsive 1440x900 / 1280x800 / 390x844 layout, and prefers-reduced-motion compliance.`;

    const treatmentPrompt = `You are assigned to the TREATMENT arm for ${brief.id} (${agent} benchmark).
Follow the Knowledge Base protocol within budget tier "${brief.budget_tier}":
1. Route via \`node tools/kb-cli.mjs route --task "${brief.title}" --archetype ${brief.archetype} --budget ${brief.budget_tier} --json\` (or MCP \`kb_route\`).
2. Read the routed documents via \`kb-cli.mjs read\` (or MCP \`kb_read\`), staying strictly within the ${brief.budget_tier} token budget.
3. Log exact documents read into \`<TARGET_DIR>/kb-usage.json\` as \`{ "budget": "${brief.budget_tier}", "total_tokens_est": <n>, "docs_read": [...] }\`.
${fixtureNote}
Brief:
${briefContent}

Apply the 4-Step Design Judgment Loop and build a self-contained single-file HTML/CSS/JS deliverable at <TARGET_DIR>/index.html with zero console errors, zero offline asset failures, responsive 1440x900 / 1280x800 / 390x844 layout, >=4.5:1 muted text contrast, and prefers-reduced-motion compliance.`;

    const baseFile = path.join(absOut, `${brief.id}.baseline.prompt.txt`);
    const treatFile = path.join(absOut, `${brief.id}.treatment.prompt.txt`);
    fs.writeFileSync(baseFile, `${baselinePrompt}\n`, 'utf8');
    fs.writeFileSync(treatFile, `${treatmentPrompt}\n`, 'utf8');
    generated.push({ brief: brief.id, baselinePrompt: baseFile, treatmentPrompt: treatFile });
  }

  console.log(`Exported ${generated.length * 2} isolated prompts for ${agent} to ${toPosix(path.relative(REPO_ROOT, absOut))}.`);
  return generated;
}

function runExec(runsDir, execTemplate, agent, filterIds) {
  if (!execTemplate) {
    console.error('Provide --exec-cmd with {prompt_file} and {out_dir} placeholders.');
    process.exit(1);
  }
  const promptDir = path.join(path.resolve(runsDir), '_prompts');
  const pairs = buildPrompts(agent, promptDir, filterIds);

  for (const item of pairs) {
    for (const [arm, promptFile] of [['baseline', item.baselinePrompt], ['treatment', item.treatmentPrompt]]) {
      const targetDir = path.join(path.resolve(runsDir), item.brief, arm);
      fs.mkdirSync(targetDir, { recursive: true });
      const cmd = execTemplate
        .replaceAll('{prompt_file}', promptFile)
        .replaceAll('{out_dir}', targetDir);
      console.log(`Executing ${item.brief} [${arm}]: ${cmd}`);
      execFileSync(cmd, { cwd: REPO_ROOT, shell: true, stdio: 'inherit' });
    }
  }
  runMeasureAll(runsDir, runsDir, false);
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  const mode = typeof flags.mode === 'string' ? flags.mode : 'measure-all';
  const agent = typeof flags.agent === 'string' ? flags.agent : 'codex';
  const filterIds = typeof flags.briefs === 'string'
    ? new Set(flags.briefs.split(',').map((s) => s.trim()).filter(Boolean))
    : null;

  if (mode === 'measure-all') {
    const runsDir = typeof flags['runs-dir'] === 'string' ? flags['runs-dir'] : '';
    if (!runsDir) {
      console.error('Usage: node eval/run-batch.mjs --mode measure-all --runs-dir <dir> [--out <dir>] [--skip-existing]');
      process.exit(1);
    }
    runMeasureAll(runsDir, typeof flags.out === 'string' ? flags.out : runsDir, Boolean(flags['skip-existing']));
    return;
  }

  if (mode === 'export-prompts') {
    const outDir = typeof flags.out === 'string' ? flags.out : '.local/eval-runs/prompts';
    buildPrompts(agent, outDir, filterIds);
    return;
  }

  if (mode === 'exec') {
    const runsDir = typeof flags['runs-dir'] === 'string' ? flags['runs-dir'] : '';
    if (!runsDir) {
      console.error('Usage: node eval/run-batch.mjs --mode exec --runs-dir <dir> --exec-cmd "<cmd>" [--agent codex|antigravity]');
      process.exit(1);
    }
    runExec(runsDir, typeof flags['exec-cmd'] === 'string' ? flags['exec-cmd'] : '', agent, filterIds);
    return;
  }

  console.error(`Unknown mode "${mode}". Use measure-all, export-prompts, or exec.`);
  process.exit(1);
}

main();
