#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO_ROOT, toPosix } from './lib/kb-core.mjs';

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');
const includeAntigravity = args.has('--antigravity') || args.has('--all') || (!args.has('--codex') && !args.has('--claude'));
const includeCodex = args.has('--codex') || args.has('--all') || (!args.has('--antigravity') && !args.has('--claude'));
const includeClaude = args.has('--claude');

const homeDir = os.homedir();
const mcpScriptPosix = toPosix(path.join(REPO_ROOT, 'tools', 'kb-mcp.mjs'));
const repoRootPosix = toPosix(REPO_ROOT);

function buildPointerSkill() {
  return `---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Planck 1.2 Hadron (Global Pointer)

Central KB repository on this machine (formerly \`web-design-book\`; \`frontend-design-kb\` MCP & skill name preserved for compatibility): \`${repoRootPosix}\`

## Hadron Pipeline (Quark -> Neutron -> Proton -> Electron -> Photon)

1. **Quark + Neutron (Foundation & Compact Route):** Ground decisions in the 50 validated modules, creative catalog (\`tools/data/proverom/\`), and \`primitives/\` (**Quark**). Retrieve O(1) context via \`kb_route({ task, archetype, stack, budget, compact: true })\` + \`kb_read({ ids, mode: "compact" })\` (**Neutron**).
2. **Proton (Blueprint, Forge & Craft Engines):** Call \`kb_forge({ generator: "blueprint", archetype, domain })\` (plus \`catalog\` / \`background\` / \`style\` / \`footer\`, \`palette --preset electric-red\` or \`--id\` w/ \`--surface-ink\`). Rotate \`compositionArchetype\` (incl. **Centered Backdrop** and **Quiet Void**), calm \`typeVoice\` (\`whisper\`/\`refined\`/\`compact\`), **90/8/2 color worlds**, **dual-visitor hero**, **single-source metric math**, **320px-safe auto-tuck docks**, and **preview-before-apply setup**. Prefer **clean 2-up side-by-side comparisons** over range sliders, **presentation over documentation** (no hero stat bars or schematic flow captions), **uncluttered dark chapters** (zero neon aqua on dark ink), and **native \`prefers-reduced-motion: reduce\`** (no navbar \`Pause motion\` toggle chrome). Mount \`choreo-motion\` + domain-matched engine (\`live-dom-workbench\` / \`canvas-viz-stage\` for software/CLI/SaaS; \`glsl-background-blitter\` for multi-canvas procedural backgrounds; \`tactile-spring-controls\` hardware/audio ONLY). Enforce zero dead \`href="#"\`, \`:focus-visible\`, \`aria-live="polite"\`, \`[hidden] { display: none !important; }\`, \`--ink-dim >= 4.5:1\`, \`--dock-clearance\`, \`minmax(0, 1fr)\` mobile grids, \`tabindex="0"\` on scrollable code, \`<div role="dialog">\`, sequential headings (\`h1→h2→h3\`), labeled range inputs, clipboard fallback, and edge-cached live badges (avoid unauthenticated client \`api.github.com\` fetches).
3. **Electron (Static Lint — Hygiene Floor Only):** Call \`kb_lint({ dir })\` (\`54\` rules + \`5\` workshop detectors, \`<70ms\`, \`0\` tokens). **Never treat a clean build + zero-warning lint as proof of strong design.**
4. **Photon (Visual + Perf QA & Honest Handoff):** Consult \`kb_visual_refs\`, run \`node "${repoRootPosix}/eval/measure.mjs" --dir <build> --out <qa>\` (**18 \`v7QualityGates\`** across \`1440px\`, \`1280px\`, \`390px\`, and \`320px\`) + \`kb_checklist({ phase: "review" })\`. Answer **8 questions** (Composition, Hierarchy, Alignment, Section Connection, Living Motion, Anti-Clone Check, Real-Medium Proof Check, Feel/Restraint/UX Flow) separately on rendered viewports + Lighthouse mobile perf. Explicitly list every **Unverified** claim if browser QA or Lighthouse is skipped or delegated.

**Fallback (No MCP):** Run \`node "${repoRootPosix}/tools/kb-cli.mjs" route --task "<task>" --compact\` or read \`${repoRootPosix}/AGENTS.md\` and \`${repoRootPosix}/router/task-router.md\`.

Never copy the KB into project repos and never read \`lab/\` or \`eval/\` source Markdown during project builds.
`;
}

function backupFileIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = `${filePath}.${stamp}.bak`;
  fs.copyFileSync(filePath, backupPath);
  return backupPath;
}

function upsertTomlMcpBlock(existingToml, serverKey, command, scriptPath) {
  const header = `[mcp_servers.${serverKey}]`;
  const block = [
    header,
    `command = ${JSON.stringify(command)}`,
    `args = [${JSON.stringify(scriptPath)}]`,
  ].join('\n');

  const lines = existingToml.replace(/\r\n/g, '\n').split('\n');
  const startIdx = lines.findIndex((l) => l.trim() === header);
  if (startIdx === -1) {
    const trimmed = existingToml.trimEnd();
    return `${trimmed ? `${trimmed}\n\n` : ''}${block}\n`;
  }

  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i += 1) {
    if (/^\s*\[/.test(lines[i])) {
      endIdx = i;
      break;
    }
  }
  const updated = [...lines.slice(0, startIdx), block, ...lines.slice(endIdx)];
  return `${updated.join('\n').trimEnd()}\n`;
}

function planOperations() {
  const ops = [];
  const skillContent = buildPointerSkill();

  if (includeAntigravity) {
    const agySkill = path.join(homeDir, '.gemini', 'config', 'skills', 'frontend-design-kb', 'SKILL.md');
    const agyMcp = path.join(homeDir, '.gemini', 'config', 'mcp_config.json');
    let existingJson = { mcpServers: {} };
    if (fs.existsSync(agyMcp)) {
      const raw = fs.readFileSync(agyMcp, 'utf8').trim();
      if (raw.length > 0) {
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch (err) {
          throw new Error(`Invalid JSON in ${toPosix(agyMcp)}: ${err.message}`);
        }
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          existingJson = parsed;
        }
      }
    }
    if (!existingJson.mcpServers || typeof existingJson.mcpServers !== 'object' || Array.isArray(existingJson.mcpServers)) {
      existingJson.mcpServers = {};
    }
    existingJson.mcpServers['frontend-design-kb'] = {
      command: 'node',
      args: [mcpScriptPosix],
    };
    ops.push({
      label: 'Antigravity Global Skill',
      path: agySkill,
      content: skillContent,
    });
    ops.push({
      label: 'Antigravity MCP Config',
      path: agyMcp,
      content: `${JSON.stringify(existingJson, null, 2)}\n`,
    });
  }

  if (includeCodex) {
    const codexSkill = path.join(homeDir, '.agents', 'skills', 'frontend-design-kb', 'SKILL.md');
    const codexToml = path.join(homeDir, '.codex', 'config.toml');
    const existingToml = fs.existsSync(codexToml) ? fs.readFileSync(codexToml, 'utf8') : '';
    const updatedToml = upsertTomlMcpBlock(existingToml, 'frontend_design_kb', 'node', mcpScriptPosix);
    ops.push({
      label: 'Codex Global Skill',
      path: codexSkill,
      content: skillContent,
    });
    ops.push({
      label: 'Codex MCP Config (config.toml)',
      path: codexToml,
      content: updatedToml,
    });
  }

  if (includeClaude) {
    const claudeSkill = path.join(homeDir, '.claude', 'skills', 'frontend-design-kb', 'SKILL.md');
    ops.push({
      label: 'Claude Code Global Skill',
      path: claudeSkill,
      content: skillContent,
    });
  }

  return ops;
}

function main() {
  const ops = planOperations();
  console.log(`Platform: ${process.platform} (${process.platform === 'win32' ? 'Windows' : 'macOS/POSIX'})`);
  console.log(`Repo Root: ${repoRootPosix}`);
  console.log(`MCP Entry: ${mcpScriptPosix}`);
  console.log(`Mode: ${apply ? 'APPLY (writing changes with backups)' : 'DRY-RUN (preview only; pass --apply to write)'}\n`);

  for (const op of ops) {
    const exists = fs.existsSync(op.path);
    console.log(`[${op.label}] -> ${toPosix(op.path)} (${exists ? 'update' : 'create'})`);
    if (apply) {
      fs.mkdirSync(path.dirname(op.path), { recursive: true });
      const backup = backupFileIfExists(op.path);
      if (backup) console.log(`  backup: ${toPosix(backup)}`);
      fs.writeFileSync(op.path, op.content, 'utf8');
      console.log('  written.');
    }
  }
}

main();
