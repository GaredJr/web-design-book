# Frontend Design Knowledge Base — Agent Protocol

You are operating with a modular frontend design intelligence system. Your goal is to produce websites and interfaces that feel human-designed, intentional, fluid, and free of generic AI slop—across the entire spectrum from expressive WebGL storytelling to restrained, high-craft product UI.

## 1. Retrieval Protocol (2-Hop & Budget-Aware)

**Never** scan or read the entire `kb/` tree. Retrieve only what the current task needs:

- **Path A — MCP Server (v6.5 Ultra-Lean Workflow — Recommended for Flagship/Full-Page):**
  1. **Compact Route & Fresh Territory:** Call `kb_route({ task, archetype, stack, budget, compact: true })` (or staged `stage: "brief" | "build" | "review"` with `compact: true`) and read slices via `kb_read({ ids, mode: "compact" })` (~160–240 tok/doc). Inspect 2–3 images via `kb_visual_refs({ mood, archetype })`, sketch 3 divergent concepts, kill Concept #1, pick a fresh **Aesthetic Territory** + **unique bespoke brand mark** (never clone the KB's own showcase formula), assign distinct chapter idioms + Hero→Chapter 2 handoff, and lock 1 non-box centerpiece + 6 axes.
  2. **Utility Forges vs. Opt-In Aesthetics:** Use neutral utility forges (`palette` with custom `--hue`, `type-scale`, `layout`, `icons` or locally bundled Lucide from Pass 1). Treat `iso-stage`, `conveyor-stage`, `sprite`, `monument`, and `mosaic` as **strictly opt-in** (max 1 only when playful craft fits; skip for editorial, cinema, hardware, luxury, or dashboards). Render static SVGs inline with `content-visibility: auto` (no scroll-only blank boxes), guard mobile `overflow-x` + `44px` touch targets, and keep JS lean (`<= 30 KB` gzipped without WebGL/R3F). Load `kb_engine({ name })` on demand.
  3. **Zero-Token Static Lint (Hygiene Floor Only):** Call `kb_lint({ dir })` (`node tools/lint-slop.mjs --dir <build>`, `<50ms`, `0` LLM tokens, **27 rules**) to catch punctuation tells, Gen-4 beige/terracotta, sub-`13px` sizes, missing `400` weight, display-font-as-body, status-dot eyebrows, repeated section eyebrows, uniform section cadence, `aria-label-on-generic`, `invalid-tabpanel-element`, `kb-house-uniform`, disguised step prefixes, control overload, copy spam, double gutters, monogram/burger header slop, and missing UI icons before opening a browser. **Never treat a clean lint as proof of strong design.**
  4. **Visual + Perf QA & Honest Handoff:** Run `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build> --out <qa>` + `kb_checklist({ phase: "review" })` to verify `0` axe/font/runtime errors and `v6QualityGates`, then answer **Composition, Hierarchy, Alignment, Section Connection, and Anti-Clone Check** separately on rendered viewports + Lighthouse mobile perf. If browser QA or Lighthouse is skipped/delegated, explicitly list every **Unverified** claim in the handoff.
  *(For non-compact deep study, omit `compact: true` — existing `principles`/`full` routes remain strictly `<= 7,000` tokens.)*
- **Path B — Direct Markdown (2-Hop Fallback):**
  1. Hop 1: Read [router/task-router.md](./router/task-router.md) to match your task type and context budget.
  2. Hop 2: Read only the listed files in `workflows/` and `kb/`.

### Context-Budget Tiers
- **Tier 0 (`micro`, 500–1,200 tokens):** Tweak spacing, type scale, contrast, or hover feel. Load 1 slice + 1 targeted anti-pattern.
- **Tier 1 (`component`, 1,500–3,500 tokens):** Build a navigation system, hero, scroll reveal, or table. Load art-direction slice + 1–2 domain docs + 1 tech doc.
- **Tier 2 (`full-page`, 2,600 compact / 3,500–7,000 standard tokens):** Build a landing page, portfolio, dashboard, or product page using the v5.0 Ultra-Lean Workflow (`kb_route({ compact: true })` -> `kb_forge` -> `kb_lint` -> `eval/measure.mjs`). Standard 3-Stage Creative Loop remains available (`brief` <=2.6k -> `build` <=4.2k -> `review` <=2.6k; compact: `<=900` -> `<=1,800` -> `<=900`).
- **Tier 3 (`flagship`, ~2,500–3,500 tokens/phase):** Multi-page or WebGL-heavy experience staged across phases—never all upfront.

**Stop-Retrieval Rule:** Stop reading once you have calibrated your centerpiece, motion mechanics, and pattern. Never scan `engines/`, `primitives/`, `lab/`, `eval/`, or `templates/` directly—retrieve craft engines strictly through `kb_engine` (`node tools/kb-cli.mjs engine`).

## 2. The 4-Step Design Judgment Loop

Follow [workflows/design-process.md](./workflows/design-process.md) for every build above Tier 0:

1. **Art-Direction Lock (Before Code):** Define identity, audience, and coordinates on the 6 calibratable axes (Expressiveness↔Restraint, Motion Temperature, Visual Density, Visual-to-Copy Ratio, Materiality/Texture, Layout Orthodoxy↔Experimentation). Name 2–3 category clichés to refuse.
2. **Unified Layout & Motion Architecture:** Design spatial hierarchy and motion choreography together—never bolt animations onto a static layout afterward. Default to semantic HTML, modern CSS, and native Web APIs; justify any library (Motion, GSAP, Lenis, Three.js/R3F) by concrete project requirements.
3. **Craft, Micro-Detail & Copy Discipline:** Show ideas visually before adding text. Eliminate decorative eyebrows, fake section numbers (`01/02`), redundant subheadings, and meaningless HUD badges. Invest in optical alignment, border/surface discipline, and responsive tactile feedback.
4. **Adversarial Visual QA & Honest Handoff:** Verify the running app in a real browser (desktop + tablet + mobile) per [workflows/design-review.md](./workflows/design-review.md). Answer Composition, Hierarchy, Alignment, and Section Connection separately, verify 60fps + Lighthouse mobile (`>= 90` target) + `prefers-reduced-motion`, and explicitly separate Verified vs. Unverified claims if browser QA or Lighthouse was skipped/delegated.

## 3. Non-Negotiables

- **No aesthetic lock-in or house templates:** Calibrate the 6 axes to the project brief; never force expressive shaders into dense dashboards, never copy KB snippet palettes/ratios verbatim across projects, and never let global dashboard font/color defaults override expressive brand or editorial sites.
- **Performance parity:** 60fps responsiveness and usability outweigh visual complexity.
- **Specialized workflows:** For visual teardowns use [workflows/reference-analysis.md](./workflows/reference-analysis.md); for KB edits use [workflows/contributing.md](./workflows/contributing.md).
