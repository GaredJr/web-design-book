---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Frontend Design Knowledge Base

Use this skill to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — v7.1 Ultra-Lean Workflow)
Use the 4-step v7.1 loop to guarantee real-medium interactive proof, palette diversity, zero hidden clipping, bulletproof canvases, crisp iconography, and zero AI/wireframe slop:
1. **Zero-Token Blueprint & Compact Route:** `kb_forge({ generator: "blueprint", archetype, domain })` + `kb_route({ task, archetype, stack, budget, compact: true })` (or `stage: "brief" | "build" | "review"`) + `kb_read({ ids, mode: "compact" })` + `kb_visual_refs`. Sketch 3 concepts, **kill #1**, pick a fresh **Aesthetic Territory**, **unique bespoke brand mark**, **non-cloned nav & closing pattern**, vary splits (`< 4`), and rotate fonts.
2. **Real-Medium Proof, Polarity & Safety:** Software/CLI/SaaS demos use **real DOM workbenches** (`live-dom-workbench`) or **HiDPI `<canvas>`** (`canvas-viz-stage`, instant paint on IO reveal) — **NEVER** toy `<svg><rect>` flowcharts, gradient-rect hardware fakes, or bolted-on rotary synth knobs (`tactile-spring-controls` is hardware/audio ONLY). Commit to surface polarity (no 3+ dark cards on pale ground; no cyan-on-obsidian or espresso/peach clones). Ship `>= 2` motion layers, `--ink-dim >= 4.5:1`, `--dock-clearance`, `minmax(0, 1fr)` mobile grids, `tabindex="0"` on scrollable code, `<div role="dialog">`, sequential headings (`h1→h2→h3`), and `>= 3` UI icons.
3. **Zero-Token Static Lint (Hygiene Floor Only):** `kb_lint({ dir: "<build-dir>" })` (`<65ms`, `0` LLM tokens, **44 rules** incl. `fake-gps-coordinates`, `scrollable-region-unfocusable`, `invalid-dialog-landmark`, `mobile-grid-clip-trap`, `warm-espresso-peach-clone`, `consecutive-split-layout` + all v7.0 rules). **Clean lint is hygiene only — never proof of strong design.**
4. **Visual + Perf QA & Honest Handoff:** Execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` (**17 `v7QualityGates`** incl. `noClippedTextOrElements`, `goodCls`, `cleanLaptopFold`, `noFixedChromeOverlap`, `noInvisibleVisuals`, `zeroSmallTouchTargets`) + `kb_checklist({ phase: "review" })`. Answer **Composition, Hierarchy, Alignment, Section Connection, Living Motion, Anti-Clone Check, and Real-Medium Proof Check** separately on rendered viewports + Lighthouse mobile (`>= 90` target). List every **Unverified** claim explicitly if browser testing or Lighthouse is skipped/delegated.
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
