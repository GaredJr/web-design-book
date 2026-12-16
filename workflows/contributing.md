---
id: workflow-contributing
title: Authoring, Maintenance & Anti-Entropy Standards
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 658
requires: []
related: [workflow-reference-analysis]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Creating, splitting, updating, promoting, or deprecating any document in `kb/` or `workflows/`.
> - **Skip when:** Consuming the knowledge base to build or review a website.
> - **Core thesis:** Strict modularity, single-source-of-truth linking, and automated validation let the KB scale to hundreds of docs without increasing per-task token cost.
> - **Key tradeoffs:** Enforcing metadata and size caps adds light authoring friction in exchange for deterministic O(1) retrieval.
> - **Stop reading if:** You already know the frontmatter schema and validation commands.

# Authoring, Maintenance & Anti-Entropy Standards

## Core Principles

1. **Single Source of Truth:** Never duplicate foundational guidance across archetype overlays, stack docs, or teardowns. Explain once in the canonical module and link via relative Markdown links (`[Title](../01-foundations/file.md)`).
2. **Modular Token Caps:** Target **800–1,400 tokens** per leaf doc. `npm run validate` flags any doc above **2,000 tokens** as a split candidate.
3. **Progressive Intra-Doc Structure:** Place a 5-line `> **Decision Header**` directly below frontmatter, followed by `## Core Principles` (~350–600 tokens) and `## Implementation Patterns`. This lets `kb_read` serve `summary` and `principles` slices cheaply.
4. **No Media in Git:** Never place `.png`, `.jpg`, `.webp`, `.gif`, `.mp4`, or `.webm` files inside `kb/` or `workflows/`. Put local media in `.local/references/<slug>/`.
5. **Living Anti-Patterns & Native Refresh:** When a visual trick becomes widespread AI slop, add/update an entry in `kb/06-anti-patterns/` and cross-link from affected docs. Periodically update `last_verified` as native CSS/Web APIs supersede older library patterns.

## Implementation Patterns

### Adding or Updating a Document
1. Pick the matching scaffold in `templates/` (`kb-doc.md`, `archetype.md`, `anti-pattern.md`, or `reference-teardown.md`).
2. Use lowercase `kebab-case.md` filenames (no numeric prefixes on leaf files).
3. Set valid YAML frontmatter (`id`, `title`, `domain`, `layer`, `applies_to`, `budget_tier`, `status`, `last_verified`) and a complete Decision Header.
4. Ensure the doc is reachable from [task-router.md](../router/task-router.md) when `status: validated`.
5. Run automated hygiene before committing:
   ```bash
   node tools/kb-cli.mjs validate --fix-tokens
   node tools/kb-cli.mjs build-index
   npm test
   ```

## Related

- [Steady-State Maintenance & Trend Decay Ops](./maintenance-ops.md)
- [Reference Dissection Protocol](./reference-analysis.md)
- [Task Router](../router/task-router.md)
