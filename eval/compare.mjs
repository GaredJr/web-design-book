#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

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
  return JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf8'));
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  if (!flags.baseline || !flags.treatment) {
    console.error('Usage: node eval/compare.mjs --baseline <metrics.json> --treatment <metrics.json> [--kb-usage <kb-usage.json>]');
    process.exit(1);
  }

  const base = readJson(flags.baseline);
  const treat = readJson(flags.treatment);
  const kbUsage = typeof flags['kb-usage'] === 'string' && fs.existsSync(flags['kb-usage'])
    ? readJson(flags['kb-usage'])
    : null;

  const rows = [
    ['Console / Page Errors', base.summary.consoleAndPageErrors, treat.summary.consoleAndPageErrors],
    ['Failed Network Requests', base.summary.failedRequests, treat.summary.failedRequests],
    ['Mobile Overflow (px)', base.summary.mobileOverflowPx, treat.summary.mobileOverflowPx],
    ['Axe Violations (Total)', base.summary.axeViolations, treat.summary.axeViolations],
    ['Axe Critical/Serious', base.summary.axeCriticalOrSerious, treat.summary.axeCriticalOrSerious],
    ['CLS', base.summary.cls, treat.summary.cls],
    ['DOM Nodes', base.summary.domNodes, treat.summary.domNodes],
    ['Avg Scroll FPS', base.summary.avgScrollFps, treat.summary.avgScrollFps],
    ['p95 Frame Time (ms)', base.summary.p95FrameMs, treat.summary.p95FrameMs],
    ['Reduced-Motion Visible', base.summary.reducedMotionVisible, treat.summary.reducedMotionVisible],
  ];

  console.log('| Metric | Baseline | Treatment |');
  console.log('|---|---:|---:|');
  for (const [label, bVal, tVal] of rows) {
    console.log(`| ${label} | ${bVal} | ${tVal} |`);
  }
  if (kbUsage) {
    console.log(`\nKB Usage: ${kbUsage.total_tokens_est} est. tokens across ${kbUsage.docs_read?.length ?? 0} reads (budget: ${kbUsage.budget}).`);
  }
}

main();
