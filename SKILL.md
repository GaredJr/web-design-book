---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Frontend Design Knowledge Base

Use this skill to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — v6.5 Ultra-Lean Workflow)
Use the 4-step ultra-lean loop to cut context and QA tokens while enforcing genuine aesthetic originality, clean fold/gutter geometry, distinct connected sections, lean bundles, and crisp iconography:
1. **Compact Route & Fresh Territory:** `kb_route({ task, archetype, stack, budget, compact: true })` (or staged `stage: "brief" | "build" | "review"` with `compact: true`) + `kb_read({ ids, mode: "compact" })`. Pair with `kb_visual_refs({ mood, archetype })`, sketch 3 divergent concepts, **kill Concept #1**, pick a fresh **Aesthetic Territory** + **unique bespoke brand mark** (never clone the KB's own showcase formula), assign distinct chapter idioms + Hero→Chapter 2 handoff, and keep 1 focal anchor per viewport (incl. maps/pins).
2. **Utility Forges vs. Opt-In Aesthetics:** Use neutral utility forges (`palette` with custom `--hue`, `type-scale`, `layout`, `icons` or locally bundled Lucide from Pass 1). Treat `iso-stage`, `conveyor-stage`, `sprite`, `monument`, and `mosaic` as **strictly opt-in** (max 1 only when playful craft fits; skip for editorial, cinema, hardware, luxury, or dashboards). Render lightweight SVGs inline with `content-visibility: auto` (never scroll-only blank boxes), guard mobile `overflow-x` + `44px` touch targets, and keep JS lean (`<= 30 KB` gzipped without WebGL/R3F). Load `kb_engine({ name })` on demand.
3. **Zero-Token Static Lint (Hygiene Floor Only):** `kb_lint({ dir: "<build-dir>" })` (`<50ms`, `0` LLM tokens, **27 rules**) catches punctuation tells, Gen-4 beige/terracotta, cliché fonts, sub-`13px` sizes, missing `400` weight, display-font-as-body, status-dot eyebrows, repeated section eyebrows, uniform section cadence, `aria-label-on-generic`, `invalid-tabpanel-element`, `kb-house-uniform`, disguised step prefixes, control overload, copy-CTA spam, double gutters, monogram/burger header slop, missing UI icons, double bezels, missing fonts, and SVG/ARIA bugs before opening a browser. **Clean lint is hygiene only — never proof of strong design.**
4. **Visual + Perf QA & Honest Handoff:** Execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` + `kb_checklist({ phase: "review" })` to verify `0` `axe-core` violations, `missingDeclaredFonts: []`, `0` console/network errors, `0 px` overflow, and `v6QualityGates`. Answer **Composition, Hierarchy, Alignment, Section Connection, and Anti-Clone Check** separately on rendered desktop/tablet/mobile viewports + check Lighthouse mobile (`>= 90` target). If browser testing or Lighthouse is skipped/delegated, list every **Unverified** visual, interaction, and performance claim explicitly.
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
