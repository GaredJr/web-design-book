---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Planck 1.6 Hadron

*Formerly **Frontend Design Knowledge Base** — skill name `frontend-design-kb` and repo path `web-design-book` remain unchanged for backwards compatibility.*

Use **Planck** (**Quark** -> **Neutron** -> **Proton** -> **Electron** -> **Photon**) to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — Planck 1.6 Hadron 4-Mode Adaptive Workflow)
Use the 4-step **Planck 1.6 Hadron** particle loop:
1. **Quark + Neutron + Proton (1-Shot Bundle):** Call `kb_route({ task, archetype, domain, stack, mode: "lite"|"standard"|"deep"|"audit", bundle: true })` **once** (**1 turn instead of 5**):
   - `lite` (`<=4.5k` chars): blueprint, palette, 2 compact docs, 6-point `engineeringFloor`, zero engine dump.
   - `standard` (`<=8.5k` chars, default): 1-shot bundle + inline `motionRecipe`, zero unbundled engine chase (`recommended_engines: []`).
   - `deep` (`<=15k` chars): prioritized docs + full primary domain-matched engine + `kb_visual_refs` pointer.
   - `audit` (`<=4.5k` chars): compact anti-pattern/review slices + **5 Design-Director Critique Questions** (`Identity`, `Restraint`, `Hierarchy`, `Originality`, `Polish`).
   Returns 3 structural `compositionDirections` (pick by product goals/density, never color/radius swaps on one grid) and curated non-cliché palette (default `gallery-bone`; `obsidian-lime` retired from defaults). Skip `kb_visual_refs` unless `mode: "deep"` or explicitly asked. Use `kb_forge` only for extra remixes (`catalog` / `background` / `style` / `footer` / `palette --id`).
2. **Proton (Opinionated Visual Divergence, Commercial UX & Turn Discipline):** Follow `blueprint.wireframeSkeleton`, `blueprint.brandTypography`, and `blueprint.categoryDefaultToBreak` strictly (refuse dark rounded-hero + 4-col Steam grid clones; match `colorWorld.polarity` to `selectedDirection.polarity`). **Commercial UX:** ship **1-click buy on catalog cards**, keep the **full catalog visible (`<=40` items)**, use explicit `Remove`/sort labels, include an **inline SVG favicon**, and meet the **6-point engineering floor**. **Turn discipline:** `<=3` files for 1-page apps, batched writes, zero redundant API probe loops, **`<=12` turns target**. Prefer **presentation over documentation** (no hero stat bars, schematic flow captions, brief walls, or decorative navbar `Pause motion` toggles; target lean `<= 600` DOM nodes), **clean 2-up side-by-side paired renders**, **uncluttered dark chapters**, **native `prefers-reduced-motion: reduce`**, and **edge-cached live badges**. In `deep` mode, mount the domain-matched engine (`live-dom-workbench` / `canvas-viz-stage` for software/CLI/SaaS; `glsl-background-blitter` for multi-canvas procedural backgrounds; `tactile-spring-controls` hardware/audio ONLY). Enforce zero dead `href="#"`, `:focus-visible`, `aria-live="polite"`, `[hidden] { display: none !important; }`, `--ink-dim >= 4.5:1`, `--dock-clearance`, `320px`-safe constrained floating docks, `minmax(0, 1fr)` mobile grids, `tabindex="0"` on scrollable code, `<div role="dialog">`, labeled range inputs, clipboard copy fallbacks, sequential headings (`h1→h2→h3`), verbatim-prefixed button `aria-label`s, `>= 44×44px` mobile touch targets, and `>= 4.5:1` underlined footer links.
3. **Electron (Zero-Token Static Lint — Compact Default):** `kb_lint({ dir: "<build-dir>" })` (`<70ms`, `0` LLM tokens, **59 static rules** + `5` workshop detectors = `64` unique checks incl. `spotlight-aria-label-mismatch` [Rule 58], `missing-favicon-link` [Rule 59], `small-mobile-touch-target`, `dynamic-aria-label-mismatch`, `muted-footer-link-contrast`, `pause-motion-chrome-slop`, `hero-telemetry-slop`). Compact JSON default avoids multi-turn truncation (`compact: false` for snippets). **Clean lint is hygiene only — never proof of strong design.**
4. **Photon (Multi-Viewport Visual + Perf QA & Honest Handoff):** Execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` (**18 `v7QualityGates`** with verified `axe-core` across `1280px`, `390px`, `320px` + open-dialog `axe`, `width >= 44 && height >= 44` mobile touch targets, and compact `failures` JSON; missing `axe` resolves to `unverified`, never `0`). Answer the **5 Design-Director Critique Questions** (`Identity`, `Restraint`, `Hierarchy`, `Originality`, `Polish`) and **8 questions** separately on rendered viewports + Lighthouse mobile (`>= 90` target). List every **Unverified** claim explicitly. Use `eval/bench-blind.mjs` for blind A/B comparisons.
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
