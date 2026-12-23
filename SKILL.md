---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Frontend Design Knowledge Base

Use this skill to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — v6.3 Ultra-Lean Workflow)
Use the 4-step ultra-lean loop to cut context and QA tokens dramatically while guaranteeing readable typography, clean fold/gutter geometry, living non-generic composition, and crisp iconography:
1. **Compact Route:** `kb_route({ task, archetype, stack, budget, compact: true })` (or staged `stage: "brief" | "build" | "review"` with `compact: true`) + `kb_read({ ids, mode: "compact" })` (~160–240 tok/doc; deep `<= 2,600`, build `<= 1,800`, brief/review `<= 900`, micro `<= 500`). Pair with `kb_visual_refs({ mood, archetype })` to inspect 2–3 moodboard images, sketch 3 divergent concepts, **kill Concept #1**, and lock 1 non-box centerpiece + Hero Density Cap (`<= 6`-word headline).
2. **Deterministic Asset Forge (`10` generators):** `kb_forge({ generator: "foundation" | "palette" | "type-scale" | "layout" | "iso-stage" | "conveyor-stage" | "icons" | "sprite" | "monument" | "mosaic", ... })` emits WCAG-checked OKLCH 6-stop ramps, neutral neo-grotesque readability type scales (`Inter` / `DM Sans` default, `>=17px` body, `>=13px` floor, weight `400`), single-gutter `100svh` layout CSS, animated isometric conveyor stages with 4 pixel craft workers, 18 crisp inline SVG UI icons (`brand-matrix` emblem), animated pixel ledge sprites, interactive isometric SVG stacks (`17px` callouts), extruded pixel (default) or architectural footer wordmarks, and `color-mix()` mosaic surfaces (`padding-inline: 0`). Load `kb_engine({ name })` for WebGL, scroll-stage, or spring physics engines.
3. **Zero-Token Static Lint:** `kb_lint({ dir: "<build-dir>" })` (`<50ms`, `0` LLM tokens, **22 rules**) catches punctuation tells, Gen-4 beige/terracotta, cliché fonts, sub-`13px` sizes, missing `400` weight, display-font-as-body, status-dot eyebrows, disguised step prefixes, control overload, copy-CTA spam, double gutters, monogram-box/burger header slop, missing UI icons, double bezels, missing fonts, and SVG/ARIA bugs before opening a browser.
4. **Browser QA Gate:** Execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` + `kb_checklist({ phase: "review" })` to verify `0` `axe-core` violations, `missingDeclaredFonts: []`, `0` console/network errors, `0 px` overflow, all `v6QualityGates` green, and pass the **Art-Director Awe Gate**.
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
