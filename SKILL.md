---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Planck 2.0 Nucleus

*Formerly **Frontend Design Knowledge Base** — skill name `frontend-design-kb` and repo path `web-design-book` remain unchanged for backwards compatibility.*

Use **Planck** (**Quark** -> **Neutron** -> **Proton** -> **Electron** -> **Photon**) to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — Planck 2.0 Nucleus 4-Mode Adaptive Workflow)
Use the 4-step **Planck 2.0 Nucleus** particle loop:
1. **Quark + Neutron + Proton (1-Shot Bundle + Procedural Candidate Studio):** Call `kb_route({ task, archetype, domain, stack, mode: "lite"|"standard"|"deep"|"audit", bundle: true })` **once** (omit `seed` for fresh `crypto.randomInt` entropy):
   - `lite` (`<=4.5k` chars): 6 palettes, 6 fonts, 3 layouts, 1 compact doc, `densityProfile`, 6-pt `engineeringFloor`.
   - `standard` (`<=9.5k` chars, default): **20 randomized WCAG palettes** (10 curated + 10 OKLCH), **16 domain-tagged font pairings**, **6 procedural layout recipes**, `selectionProtocol`, `semanticDataDifferentiation`, inline `motionRecipe`, `visualEconomy`, `finalCritique`, `retrievalChars`/`retrievalTokensEst`, zero unbundled engine chase (`recommended_engines: []`).
   - `deep` (`<=15.5k` chars): full studio + primary domain-matched engine + `kb_visual_refs` pointer.
   - `audit` (`<=4.5k` chars): review slices + **5 Design-Director Critique Questions** + `visualEconomy` + `finalCritique` + `semanticDataDifferentiation`.
2. **Proton (Art-Director Selection, Semantic Differentiation & Anti-Ornament):** Honor user-specified style verbatim; otherwise evaluate all 20 palettes, 16 font pairings, and 6 layouts for domain fit (neutral ground for colorful covers; grotesque/condensed for gaming/commerce, serifs only for editorial/luxury). Differentiate metadata visually (**bold savings badge + $ saved**, **score tile/bar** for ratings, **struck regular price**, **quiet inline date** — never flat identical `<dl>` rows). Zero `01–05` card numbering, zero starburst/Claude glyphs or stretched heading divider lines, zero hero duplicates below spotlight. **Commercial UX:** **1-click Add to cart + Wishlist/Save on cards**, **full catalog (`<=40`)**, inline **SVG favicon**, **`<=3` files**, **`<=12` turns target**.
3. **Electron (Zero-Token Static Lint — Compact Default):** `kb_lint({ dir: "<build-dir>" })` (`<70ms`, `0` LLM tokens, **63 static rules** + `5` workshop detectors = `68` checks incl. `decorative-index-numbering` [Rule 61], `starburst-or-heading-rule-slop` [Rule 62], `uniform-metadata-spec-wall` [Rule 63]). **Clean lint is hygiene only — never proof of strong design.**
4. **Photon (Visual Economy, Adversarial Critique & QA):** Run `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` (**18 `v7QualityGates`**, verified `axe-core` across `1280px`/`390px`/`320px` + open-dialog `axe`, `>= 44×44px` mobile touch targets). Run **Visual Economy Review** + **5-point Final Adversarial Critique** and list every **Unverified** claim. Use `eval/bench-blind.mjs` for blind A/B evals + retrieval-overhead/USD tracking.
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
