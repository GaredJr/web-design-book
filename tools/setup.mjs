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

# Planck 1.6 Hadron (Global Pointer)

Central KB repository on this machine (formerly \`web-design-book\`; \`frontend-design-kb\` MCP & skill name preserved for compatibility): \`${repoRootPosix}\`

## Hadron Pipeline (Quark -> Neutron -> Proton -> Electron -> Photon)

1. **Quark + Neutron + Proton (4-Mode Adaptive 1-Shot Bundle):** Call \`kb_route({ task, archetype, domain, mode, bundle: true })\` **once** (**1 turn instead of 5**):
   - \`lite\` (\`<=4.5k\` chars): blueprint, palette, 2 compact docs, 6-point \`engineeringFloor\`, zero engine dump.
   - \`standard\` (\`<=8.5k\` chars, default): 1-shot bundle + inline \`motionRecipe\`, zero unbundled engine chase (\`recommended_engines: []\`).
   - \`deep\` (\`<=15k\` chars): prioritized docs + full primary domain-matched engine + \`kb_visual_refs\` pointer.
   - \`audit\` (\`<=4.5k\` chars): compact anti-pattern/review slices + **5 Design-Director Critique Questions** (\`Identity\`, \`Restraint\`, \`Hierarchy\`, \`Originality\`, \`Polish\`).
   Skip \`kb_visual_refs\` unless \`mode: "deep"\` or explicitly asked. Use \`kb_forge\` only for extra catalog remixes (\`catalog\` / \`background\` / \`style\` / \`footer\` / \`palette --id\`).
2. **Proton (Opinionated Visual Divergence, Commercial UX & Turn Discipline):** Follow \`blueprint.wireframeSkeleton\`, \`blueprint.brandTypography\`, and \`blueprint.categoryDefaultToBreak\` strictly (refuse dark rounded-hero + 4-col Steam grid clones; match \`colorWorld.polarity\` to \`selectedDirection.polarity\`). Commercial UX: **1-click buy on catalog cards**, **full catalog visible (\`<=40\` items)**, explicit \`Remove\`/sort labels, inline **SVG favicon**, and the **6-point engineering floor**. Turn discipline: **\`<=3\` files for 1-page apps**, batched writes, zero redundant API probe loops, **\`<=12\` turns target**. Prefer presentation over documentation (no hero stat bars, schematic captions, brief walls, or navbar \`Pause motion\` toggles; \`<=600\` DOM nodes), native \`prefers-reduced-motion: reduce\`, zero dead \`href="#"\`, \`:focus-visible\`, \`aria-live="polite"\`, \`[hidden] { display: none !important; }\`, \`--ink-dim >= 4.5:1\`, \`--dock-clearance\`, \`320px\`-safe docks, \`minmax(0, 1fr)\` mobile grids, \`tabindex="0"\` scrollable code, \`<div role="dialog">\`, sequential headings (\`h1→h2→h3\`), verbatim-prefixed button \`aria-label\`s, \`>=44x44px\` mobile touch targets, and \`>=4.5:1\` underlined footer links.
3. **Electron (Zero-Token Static Lint — Compact Default):** Call \`kb_lint({ dir })\` (\`59\` static rules + \`5\` workshop detectors = \`64\` checks, \`<70ms\`, \`0\` tokens; compact JSON default avoids truncation — pass \`compact: false\` for full snippets). Includes Rules 58 (\`spotlight-aria-label-mismatch\`) and 59 (\`missing-favicon-link\`). **Never treat a clean build + zero-warning lint as proof of strong design.**
4. **Photon (Multi-Viewport Visual + Perf QA & Honest Handoff):** Run \`node "${repoRootPosix}/eval/measure.mjs" --dir <build> --out <qa>\` (**18 \`v7QualityGates\`** with verified \`axe-core\` across \`1280px\`, \`390px\`, \`320px\` + open-dialog \`axe\`, \`width>=44 && height>=44\` mobile touch checks, and compact \`failures\` JSON; missing \`axe\` resolves to \`unverified\`, never \`0\`). Answer the **5 Design-Director Critique Questions** (\`Identity\`, \`Restraint\`, \`Hierarchy\`, \`Originality\`, \`Polish\`) and **8 QA checks** separately on rendered viewports + Lighthouse mobile perf. Explicitly list every **Unverified** claim. Use \`node "${repoRootPosix}/eval/bench-blind.mjs"\` for neutral blind A/B evaluations and exact token/USD tracking.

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
