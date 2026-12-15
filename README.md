# Advanced Frontend Design Knowledge Base

A modular, offline-first design intelligence system for AI agents (Google Antigravity & OpenAI Codex) and human curation in Obsidian. Built to teach genuine design judgment, art-direction calibration, fluid motion choreography, and anti-slop discipline without locking into a single visual style.

## 4-Layer Architecture

1. **Layer 0 — Entry Points (`AGENTS.md`, `SKILL.md`)**: Minimal retrieval protocol, context budgets, and the 4-step design loop.
2. **Layer 1 — Deterministic Router (`router/`)**: `task-router.md` for 2-hop Markdown navigation, plus auto-generated `catalog.json` and `INDEX.md`.
3. **Layer 2 — Modular Corpus (`kb/`, `workflows/`)**: Shared craft foundations, 6 calibratable art-direction axes, motion & interaction, archetype overlays, native-first + stack engineering, anti-patterns, and distilled reference teardowns.
4. **Layer 3 — Zero-Dependency Tooling (`tools/`) + Quarantined `lab/` & `eval/`**: Cross-platform Node.js CLI, local stdio MCP server, global installer (Windows + macOS), and isolated benchmarking/prototyping sandboxes.

## Quickstart

Requires **Node.js ≥ 18** (no external packages needed for core tooling).

```bash
# Validate frontmatter, links, token budgets, and media hygiene
npm run validate

# Rebuild router/catalog.json and router/INDEX.md
npm run index

# Run automated CLI, cross-repo MCP, and dry-run setup tests
npm test

# Preview global Antigravity + Codex integration (safe dry-run)
node tools/setup.mjs

# Apply global Antigravity + Codex integration on this machine
node tools/setup.mjs --apply
```

## Working with References & Obsidian

- **Obsidian**: Open the repository root as a vault. `.obsidian/app.json` enables relative Markdown links and hides `lab/`, `eval/`, `tools/`, `.local/`, and `node_modules/` from the graph.
- **Visual References**: Save raw screenshots, Pinterest images, or interaction recordings inside `.local/references/<slug>/` (gitignored). Distilled transferable teardowns live as pure Markdown in `kb/07-references/<slug>.md`.
- **Quarantine Rule**: `lab/` and `eval/` are strictly excluded from `router/catalog.json` and MCP search results so experiments and benchmark runs never pollute production agent context.
