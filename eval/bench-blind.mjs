#!/usr/bin/env node
/**
 * bench-blind.mjs — Neutral blind A/B benchmark helper (zero dependencies).
 *
 * Subcommands:
 *   blind  --a <dirA> --b <dirB> --out <blindDir> [--seed <n>]
 *   tokens --log-a <jsonl> --log-b <jsonl> [--rate-in 8 --rate-cache 0.4 --rate-out 40]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) flags[k] = true;
      else {
        flags[k] = next;
        i += 1;
      }
    }
  }
  return flags;
}

function copyBlind(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyBlind(src, dst);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (['.js', '.mjs', '.css', '.html'].includes(ext)) {
      const raw = fs.readFileSync(src, 'utf8');
      const cleaned = raw
        .replace(/^\s*\/\/[^\n]*\b(?:planck|frontend-design-kb)\b[^\n]*$/gim, '// [redacted]')
        .replace(/\/\*[\s\S]*?\b(?:planck|frontend-design-kb)\b[\s\S]*?\*\//gi, '/* [redacted] */')
        .replace(/<!--[\s\S]*?\b(?:planck|frontend-design-kb)\b[\s\S]*?-->/gi, '<!-- [redacted] -->');
      fs.writeFileSync(dst, cleaned, 'utf8');
    } else {
      fs.copyFileSync(src, dst);
    }
  }
}

function parseCodexLog(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').trim().split(/\r?\n/);
  let maxTurnIn = 0;
  let lastTotal = null;
  let model = null;
  let mcpRetrievalCalls = 0;
  let retrievalChars = 0;
  for (const line of lines) {
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      continue;
    }
    if (o.type === 'turn_context' && o.payload?.model) model = o.payload.model;
    if (o.type === 'event_msg' && o.payload?.type === 'token_count' && o.payload.info) {
      const lu = o.payload.info.last_token_usage;
      if (lu?.input_tokens > maxTurnIn) maxTurnIn = lu.input_tokens;
      if (o.payload.info.total_token_usage) lastTotal = o.payload.info.total_token_usage;
    }
    if (o.type === 'response_item' && (o.payload?.type === 'function_call' || o.payload?.type === 'custom_tool_call')) {
      const callStr = `${o.payload.name || ''} ${o.payload.input || ''} ${o.payload.arguments || ''}`;
      const hits = callStr.match(/mcp__frontend_design_kb__kb_(?:route|read|forge|lint|engine|checklist|search|visual_refs)/g);
      if (hits) mcpRetrievalCalls += hits.length;
    }
    if (o.type === 'response_item' && (o.payload?.type === 'function_call_output' || o.payload?.type === 'custom_tool_call_output')) {
      const outStr = typeof o.payload.output === 'string' ? o.payload.output : JSON.stringify(o.payload.output || '');
      if (/"retrievalChars"\s*:\s*(\d+)/.test(outStr)) {
        const m = /"retrievalChars"\s*:\s*(\d+)/.exec(outStr);
        retrievalChars += Number(m[1]);
      } else if (/"bundledDocs"|"compactCache"|"compositionDirections"/.test(outStr)) {
        retrievalChars += outStr.length;
      }
    }
  }
  if (!lastTotal) throw new Error(`No token_count records found in ${filePath}`);
  const uncachedIn = (lastTotal.input_tokens || 0) - (lastTotal.cached_input_tokens || 0);
  const cachedIn = lastTotal.cached_input_tokens || 0;
  const out = lastTotal.output_tokens || 0;
  return {
    model,
    maxTurnIn,
    over272k: maxTurnIn > 272000,
    uncachedIn,
    cachedIn,
    output: out,
    reasoningOut: lastTotal.reasoning_output_tokens || 0,
    nonCached: uncachedIn + out,
    totalTokens: lastTotal.total_tokens || (lastTotal.input_tokens || 0) + out,
    mcpRetrievalCalls,
    estimatedRetrievalTokens: Math.ceil(retrievalChars / 4),
  };
}

function priceTokens(usage, rIn, rCache, rOut) {
  const costIn = (usage.uncachedIn * rIn) / 1e6;
  const costCache = (usage.cachedIn * rCache) / 1e6;
  const costOut = (usage.output * rOut) / 1e6;
  return {
    costIn: Number(costIn.toFixed(4)),
    costCache: Number(costCache.toFixed(4)),
    costOut: Number(costOut.toFixed(4)),
    totalCostUSD: Number((costIn + costCache + costOut).toFixed(4)),
  };
}

function printHelp() {
  console.log(`Usage:
  node eval/bench-blind.mjs blind  --a <dirA> --b <dirB> --out <blindDir> [--seed <n>]
  node eval/bench-blind.mjs tokens --log-a <jsonl> --log-b <jsonl> [--rate-in 8 --rate-cache 0.4 --rate-out 40]`);
}

const [cmd, ...rest] = process.argv.slice(2);
if (!cmd || cmd === '--help' || cmd === '-h') {
  printHelp();
  process.exit(0);
}
const flags = parseArgs(rest);

if (cmd === 'blind') {
  if (!flags.a || !flags.b || !flags.out) {
    console.error('Error: --a, --b, and --out are required.');
    process.exit(1);
  }
  const absOut = path.resolve(String(flags.out));
  const flip = flags.seed !== undefined
    ? (Number(flags.seed) % 2) === 1
    : crypto.randomInt(0, 2) === 1;
  const mapping = flip
    ? { 'candidate-a': path.resolve(String(flags.b)), 'candidate-b': path.resolve(String(flags.a)) }
    : { 'candidate-a': path.resolve(String(flags.a)), 'candidate-b': path.resolve(String(flags.b)) };
  fs.mkdirSync(absOut, { recursive: true });
  copyBlind(mapping['candidate-a'], path.join(absOut, 'candidate-a'));
  copyBlind(mapping['candidate-b'], path.join(absOut, 'candidate-b'));
  const keyPath = `${absOut}-key.json`;
  fs.writeFileSync(keyPath, `${JSON.stringify({ createdAt: new Date().toISOString(), mapping }, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ blindDir: absOut, privateKey: keyPath, candidates: ['candidate-a', 'candidate-b'] }, null, 2));
} else if (cmd === 'tokens') {
  if (!flags['log-a'] || !flags['log-b']) {
    console.error('Error: --log-a and --log-b are required.');
    process.exit(1);
  }
  const rIn = flags['rate-in'] !== undefined ? Number(flags['rate-in']) : 8.0;
  const rCache = flags['rate-cache'] !== undefined ? Number(flags['rate-cache']) : 0.4;
  const rOut = flags['rate-out'] !== undefined ? Number(flags['rate-out']) : 40.0;
  const a = parseCodexLog(String(flags['log-a']));
  const b = parseCodexLog(String(flags['log-b']));
  const costA = priceTokens(a, rIn, rCache, rOut);
  const costB = priceTokens(b, rIn, rCache, rOut);
  console.log(JSON.stringify({
    ratesPer1M: { uncachedIn: rIn, cachedIn: rCache, output: rOut },
    a: { ...a, ...costA },
    b: { ...b, ...costB },
    deltaBMinusA: {
      totalTokens: b.totalTokens - a.totalTokens,
      nonCached: b.nonCached - a.nonCached,
      totalCostUSD: Number((costB.totalCostUSD - costA.totalCostUSD).toFixed(4)),
    },
  }, null, 2));
} else {
  printHelp();
  process.exit(1);
}
