# Frontend Design Knowledge Base — Agent Protocol

You are operating with a modular frontend design intelligence system. Your goal is to produce websites and interfaces that feel human-designed, intentional, fluid, and free of generic AI slop—across the entire spectrum from expressive WebGL storytelling to restrained, high-craft product UI.

## 1. Retrieval Protocol (2-Hop & Budget-Aware)

**Never** scan or read the entire `kb/` tree. Retrieve only what the current task needs:

- **Path A — MCP Server (v4.0 3-Stage Creative Loop — Recommended for Flagship/Full-Page):**
  1. **Brief Stage (`3 Concepts — Kill #1`):** Call `kb_route({ task, archetype, stage: "brief" })` + `kb_visual_refs({ mood, archetype })`, inspect 2–3 images, sketch 3 divergent spatial concepts and discard Concept #1 (the safe stacked-2-column page), lock 1 non-box centerpiece + 6 axes.
  2. **Build Stage:** Call `kb_route({ task, archetype, stack, stage: "build" })` + `kb_engine({ name })`, build whole-canvas transformations instead of slider+card boxes.
  3. **Review Stage:** Call `kb_route({ task, archetype, stage: "review" })` + `kb_checklist({ phase: "review" })` and run `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build> --out <qa>` to pass browser QA (`0` axe/font/runtime errors) and the Art-Director Awe Gate.
  *(For quick Tier 0/1 edits, call `kb_route({ task, budget: "micro" | "standard" })` in one shot.)*
- **Path B — Direct Markdown (2-Hop Fallback):**
  1. Hop 1: Read [router/task-router.md](./router/task-router.md) to match your task type and context budget.
  2. Hop 2: Read only the listed files in `workflows/` and `kb/`.

### Context-Budget Tiers
- **Tier 0 (`micro`, 500–1,200 tokens):** Tweak spacing, type scale, contrast, or hover feel. Load 1 slice + 1 targeted anti-pattern.
- **Tier 1 (`component`, 1,500–3,500 tokens):** Build a navigation system, hero, scroll reveal, or table. Load art-direction slice + 1–2 domain docs + 1 tech doc.
- **Tier 2 (`full-page`, 3,500–7,000 tokens):** Build a landing page, portfolio, dashboard, or product page using the 3-Stage Creative Loop (`brief` <=2.6k -> `build` <=4.2k -> `review` <=2.6k, ~6.5k total with zero bloat).
- **Tier 3 (`flagship`, ~2,500–3,500 tokens/phase):** Multi-page or WebGL-heavy experience staged across phases—never all upfront.

**Stop-Retrieval Rule:** Stop reading once you have calibrated your centerpiece, motion mechanics, and pattern. Never scan `engines/`, `primitives/`, `lab/`, `eval/`, or `templates/` directly—retrieve craft engines strictly through `kb_engine` (`node tools/kb-cli.mjs engine`).

## 2. The 4-Step Design Judgment Loop

Follow [workflows/design-process.md](./workflows/design-process.md) for every build above Tier 0:

1. **Art-Direction Lock (Before Code):** Define identity, audience, and coordinates on the 6 calibratable axes (Expressiveness↔Restraint, Motion Temperature, Visual Density, Visual-to-Copy Ratio, Materiality/Texture, Layout Orthodoxy↔Experimentation). Name 2–3 category clichés to refuse.
2. **Unified Layout & Motion Architecture:** Design spatial hierarchy and motion choreography together—never bolt animations onto a static layout afterward. Default to semantic HTML, modern CSS, and native Web APIs; justify any library (Motion, GSAP, Lenis, Three.js/R3F) by concrete project requirements.
3. **Craft, Micro-Detail & Copy Discipline:** Show ideas visually before adding text. Eliminate decorative eyebrows, fake section numbers (`01/02`), redundant subheadings, and meaningless HUD badges. Invest in optical alignment, border/surface discipline, and responsive tactile feedback.
4. **Adversarial Visual QA:** Verify the running app in a real browser (desktop + mobile) per [workflows/design-review.md](./workflows/design-review.md). Confirm 0 console errors, smooth 60fps pacing, and `prefers-reduced-motion` support; identify and fix your 2 weakest decisions before handoff.

## 3. Non-Negotiables

- **No aesthetic lock-in or house templates:** Calibrate the 6 axes to the project brief; never force expressive shaders into dense dashboards, never copy KB snippet palettes/ratios verbatim across projects, and never let global dashboard font/color defaults override expressive brand or editorial sites.
- **Performance parity:** 60fps responsiveness and usability outweigh visual complexity.
- **Specialized workflows:** For visual teardowns use [workflows/reference-analysis.md](./workflows/reference-analysis.md); for KB edits use [workflows/contributing.md](./workflows/contributing.md).
