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

# Planck 1.7 Hadron (Global Pointer)

Central KB repository on this machine (formerly \`web-design-book\`; \`frontend-design-kb\` MCP & skill name preserved for compatibility): \`${repoRootPosix}\`

## Hadron Pipeline (Quark -> Neutron -> Proton -> Electron -> Photon)

1. **Quark + Neutron + Proton (4-Mode Adaptive 1-Shot Bundle):** Call \`kb_route({ task, archetype, domain, mode, bundle: true })\` **once** (**1 turn instead of 5**):
   - \`lite\` (\`<=4.5k\` chars): blueprint, \`densityProfile\`, palette, 2 compact docs, 6-pt \`engineeringFloor\`, zero engine dump.
   - \`standard\` (\`<=7.8k\` chars, default): 1-shot bundle + \`densityProfile\`, \`mobileComposition\`, inline \`motionRecipe\`, \`visualEconomy\`, \`finalCritique\`, \`antiOverfit\`, \`retrievalChars\`/\`retrievalTokensEst\`, zero unbundled engine chase (\`recommended_engines: []\`).
   - \`deep\` (\`<=15k\` chars): prioritized docs + full primary engine + \`kb_visual_refs\` pointer.
   - \`audit\` (\`<=4.5k\` chars): review slices + **5 Design-Director Critique Questions** + \`visualEconomy\` + \`finalCritique\`.
   Skip \`kb_visual_refs\` unless \`mode: "deep"\` or explicitly asked.
2. **Proton (Task-Aware Density, Mobile Independence & Anti-Overfit):** Follow \`blueprint.densityProfile\` (explore/compare/read/create/complete), \`blueprint.mobileComposition\` (re-architect \`<640px\` independently — never blind 1-col stack), \`blueprint.wireframeSkeleton\`, \`brandTypography\`, and \`categoryDefaultToBreak\`. Never overfit to one house style. Commercial UX: **1-click Add to cart + Wishlist/Save on catalog cards**, **full catalog visible (\`<=40\` items)**, explicit \`Remove\`/sort labels, inline **SVG favicon**, and 6-pt engineering floor. Turn discipline: **\`<=3\` files**, batched writes, zero redundant API probes, **\`<=12\` turns target**.
3. **Electron (Zero-Token Static Lint — Compact Default):** Call \`kb_lint({ dir })\` (\`60\` static rules + \`5\` workshop detectors = \`65\` checks, \`<70ms\`, \`0\` tokens; compact JSON default). Includes Rules 58–60 (\`spotlight-aria-label-mismatch\`, \`missing-favicon-link\`, \`header-action-aria-mismatch\`). **Clean lint is hygiene only — never proof of strong design.**
4. **Photon (Visual Economy, Final Adversarial Critique & Multi-Viewport QA):** Run \`node "${repoRootPosix}/eval/measure.mjs" --dir <build> --out <qa>\` (**18 \`v7QualityGates\`**, verified \`axe-core\` across \`1280px\`/\`390px\`/\`320px\` + open-dialog \`axe\`, \`>=44x44px\` mobile touch checks). Run the **Visual Economy Review** + **5-point Final Adversarial Critique** (preserve identity, fix meaningful defects only) and list every **Unverified** claim. Use \`node "${repoRootPosix}/eval/bench-blind.mjs"\` for neutral blind A/B evals + retrieval-overhead/USD tracking.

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
