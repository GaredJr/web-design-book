---
id: workflow-maintenance-ops
title: Steady-State Maintenance, Trend Decay & Native Refresh Ops
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 621
requires: []
related: [workflow-contributing, workflow-reference-analysis]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Running periodic KB health audits, retiring stale JS workarounds in favor of Baseline native APIs, or promoting emerging AI-slop patterns.
> - **Skip when:** Building a website or application (`workflow-design-process`).
> - **Core thesis:** Without deliberate anti-entropy maintenance, design knowledge accumulates dead references, stale library habits, and yesterday's clichés.
> - **Key tradeoffs:** Spending 15 minutes per quarter on automated audits and targeted deprecation keeps O(1) retrieval sharp indefinitely.
> - **Stop reading if:** You already know the `npm run audit` and `eval/run-batch.mjs` gates.

# Steady-State Maintenance, Trend Decay & Native Refresh Ops

## Core Principles

1. **Anti-Slop Trend Decay Cadence (Quarterly):**
   - Review recent real-world builds and benchmark failures. Whenever a once-effective trick (e.g., blurred card glow borders, fake coordinate tags, or scroll-linked text fades) becomes recognizable Gen-2/Gen-3 AI slop, promote it into `kb/06-anti-patterns/` with explicit *When It Actually Works* boundaries and cross-link affected docs.
2. **Native Web API Refresh:**
   - Run `npm run audit` (`node tools/kb-cli.mjs audit --stale-days 180`) to surface docs whose `last_verified` date exceeds 180 days. Verify `kb/05-engineering/` guidance whenever CSS/DOM features (`@starting-style`, `animation-timeline`, View Transitions, `popover`, `inert`) expand Baseline support, retiring unnecessary library recommendations.
3. **Zero Unpromoted Reference Debt:**
   - Every teardown in `kb/07-references/` must fold its insights into `kb/01`–`kb/06` with all `## Promotion Tracker` checkboxes marked `[x]`. `npm run audit` flags any teardown still carrying unchecked `- [ ]` items.
4. **Regression Benchmark Gate:**
   - After major edits to core routing, foundations, or art direction, run `node eval/run-batch.mjs --mode measure-all` across representative briefs to verify zero accessibility, performance, or token-budget regressions.

## Implementation Patterns

```bash
# 1. Inspect corpus health, staleness, token distribution & unpromoted teardowns
npm run audit

# 2. Validate frontmatter, relative links, media hygiene & rebuild catalog
node tools/kb-cli.mjs validate --fix-tokens
node tools/kb-cli.mjs build-index
npm test
```

## Related

- [Authoring, Maintenance & Anti-Entropy Standards](./contributing.md)
- [Reference Dissection & Knowledge Promotion Protocol](./reference-analysis.md)
