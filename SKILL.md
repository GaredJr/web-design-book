---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Planck 1.7 Hadron

*Formerly **Frontend Design Knowledge Base** — skill name `frontend-design-kb` and repo path `web-design-book` remain unchanged for backwards compatibility.*

Use **Planck** (**Quark** -> **Neutron** -> **Proton** -> **Electron** -> **Photon**) to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — Planck 1.7 Hadron 4-Mode Adaptive Workflow)
Use the 4-step **Planck 1.7 Hadron** particle loop:
1. **Quark + Neutron + Proton (1-Shot Bundle):** Call `kb_route({ task, archetype, domain, stack, mode: "lite"|"standard"|"deep"|"audit", bundle: true })` **once** (**1 turn instead of 5**):
   - `lite` (`<=4.5k` chars): blueprint, `densityProfile`, palette, 2 compact docs, 6-pt `engineeringFloor`, zero engine dump.
   - `standard` (`<=7.8k` chars, default): 1-shot bundle + `densityProfile`, `mobileComposition`, inline `motionRecipe`, `visualEconomy`, `finalCritique`, `antiOverfit`, `retrievalChars`/`retrievalTokensEst`, zero unbundled engine chase (`recommended_engines: []`).
   - `deep` (`<=15k` chars): prioritized docs + full primary domain-matched engine + `kb_visual_refs` pointer.
   - `audit` (`<=4.5k` chars): review slices + **5 Design-Director Critique Questions** + `visualEconomy` + `finalCritique`.
   Skip `kb_visual_refs` unless `mode: "deep"` or explicitly asked. Use `kb_forge` only for extra remixes.
2. **Proton (Task-Aware Density, Mobile Independence & Anti-Overfit):** Follow `blueprint.densityProfile` (explore/compare/read/create/complete), `blueprint.mobileComposition` (re-architect `<640px` independently — never blind single-column stack), `blueprint.wireframeSkeleton`, `brandTypography`, and `categoryDefaultToBreak`. Never overfit to one house style. **Commercial UX:** ship **1-click Add to cart + Wishlist/Save on catalog cards**, keep the **full catalog visible (`<=40` items)**, use explicit `Remove`/sort labels, include an **inline SVG favicon**, and meet the **6-point engineering floor**. **Turn discipline:** `<=3` files for 1-page apps, batched writes, zero redundant API probe loops, **`<=12` turns target**.
3. **Electron (Zero-Token Static Lint — Compact Default):** `kb_lint({ dir: "<build-dir>" })` (`<70ms`, `0` LLM tokens, **60 static rules** + `5` workshop detectors = `65` checks incl. `spotlight-aria-label-mismatch` [Rule 58], `missing-favicon-link` [Rule 59], `header-action-aria-mismatch` [Rule 60]). Compact JSON default (`compact: false` for snippets). **Clean lint is hygiene only — never proof of strong design.**
4. **Photon (Visual Economy, Final Adversarial Critique & Multi-Viewport QA):** Execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` (**18 `v7QualityGates`** with verified `axe-core` across `1280px`, `390px`, `320px` + open-dialog `axe`, `width >= 44 && height >= 44` mobile touch targets). Run **Visual Economy Review** + **5-point Final Adversarial Critique** (preserve identity, fix meaningful defects only) and list every **Unverified** claim. Use `eval/bench-blind.mjs` for blind A/B evals + retrieval-overhead/USD tracking.
*(Omit `compact: true` or pass `mode: "principles" | "full"` whenever deeper prose examples are needed.)*

### 2. If working directly via local files (No MCP)
Follow strict 2-hop Markdown retrieval starting from this repository root:
1. Read [AGENTS.md](./AGENTS.md) for context budgets and the 4-step judgment loop.
2. Read [router/task-router.md](./router/task-router.md) to select the exact 2–6 files for your task tier, then stop retrieving once you have art direction, layout/motion mechanics, and implementation guidance.

## Key Operational Workflows
- Design & build process: [workflows/design-process.md](./workflows/design-process.md)
- Visual QA & critique: [workflows/design-review.md](./workflows/design-review.md)
- Reference dissection: [workflows/reference-analysis.md](./workflows/reference-analysis.md)
- KB maintenance: [workflows/contributing.md](./workflows/contributing.md)

Never scan `lab/`, `eval/` source Markdown, or `engines/` manually during builds—retrieve engines only via `kb_engine` and run `eval/measure.mjs` only as an automated verification CLI command during Review stage. Treat KB code snippets as structural examples only—derive typography, palette, geometry, and centerpiece medium freshly per brief.
