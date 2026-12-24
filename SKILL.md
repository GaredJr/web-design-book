---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Frontend Design Knowledge Base

Use this skill to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — v6.6 Ultra-Lean Workflow)
Use the 4-step ultra-lean loop to cut context and QA tokens while guaranteeing living motion, original composition, non-cloned navbars, lean bundles, and crisp iconography:
1. **Compact Route, Territory & Nav Variety:** `kb_route({ task, archetype, stack, budget, compact: true })` (or `stage: "brief" | "build" | "review"`) + `kb_read({ ids, mode: "compact" })` + `kb_visual_refs`. Sketch 3 concepts, **kill #1**, pick a fresh **Aesthetic Territory**, **unique bespoke brand mark**, **non-cloned nav architecture** (Split Masthead / Corner-Pinned / Vertical Rail / Bottom Dock / Icon Toolbar), rotate chapter silhouettes (max 1 `left-heading + right-block`), rotate fonts (don't default to `Sora`+`Plus Jakarta Sans`), and define Hero→Ch2 handoff.
2. **Living Motion, Utility Forges & Budgets:** Lean JS (`<= 30 KB` gzipped without WebGL/R3F) NEVER means zero motion — ship **`>= 2` lightweight layers** (ambient centerpiece + scroll choreography or tactile spring/pointer response). Use utility forges (`palette --hue`, `type-scale`, `layout`, `icons` / bundled Lucide, `>= 3` UI icons); treat `iso-stage`/`conveyor-stage`/`sprite`/`monument`/`mosaic` as **opt-in (max 1)**. Ban `<input type="range">` + 3-tab slider demos. Render static SVGs inline (never scroll-only blank boxes); guard mobile `overflow-x` + `44px` touch targets. Load `kb_engine` on demand.
3. **Zero-Token Static Lint (Hygiene Floor Only):** `kb_lint({ dir: "<build-dir>" })` (`<50ms`, `0` LLM tokens, **30 rules** incl. `static-dead-page`, `boring-slider-demo`, `label-content-name-mismatch`, bare `01/02` numerals, `aria-label-on-generic`, `invalid-tabpanel-element`, `kb-house-uniform`, tightened `missing-ui-icons`). **Clean lint is hygiene only — never proof of strong design.**
4. **Visual + Perf QA & Honest Handoff:** Execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` (scroll-sweeps before full-page capture) + `kb_checklist({ phase: "review" })`. Answer **Composition, Hierarchy, Alignment, Section Connection, Living Motion, and Anti-Clone Check** separately on rendered viewports + Lighthouse mobile (`>= 90` target). If browser testing or Lighthouse is skipped/delegated, list every **Unverified** claim explicitly.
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
