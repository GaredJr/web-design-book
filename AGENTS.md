# Planck 1.2 Hadron — Agent Protocol

*Formerly **Frontend Design Knowledge Base** — MCP server and skill ID `frontend-design-kb` and repo path `web-design-book` remain unchanged for backwards compatibility.*

You are operating **Planck 1.2 Hadron** (`1.2.0`), a modular frontend design intelligence system composed of five particle subsystems (**Quark** -> **Neutron** -> **Proton** -> **Electron** -> **Photon**). Your goal is to produce websites and interfaces that feel human-designed, intentional, fluid, and free of generic AI slop—across the entire spectrum from expressive WebGL storytelling to restrained, high-craft product UI.

## 1. Retrieval Protocol (2-Hop & Budget-Aware)

**Never** scan or read the entire `kb/` tree. Retrieve only what the current task needs:

- **Path A — MCP Server (Planck 1.2 Hadron Ultra-Lean Workflow — Recommended for Flagship/Full-Page):**
  1. **Quark + Neutron + Proton (`blueprint` & compact route):** Call `kb_forge({ generator: "blueprint", archetype, domain })` (**Proton** + **Quark** catalog) + `kb_route({ task, archetype, stack, budget, compact: true })` (or `stage: "brief" | "build" | "review"`) + `kb_read({ ids, mode: "compact" })` (~160–240 tok/doc, **Neutron**) + `kb_visual_refs` (**Photon** moodboards). Rotate `compositionArchetype` (incl. **Centered Backdrop** and **Quiet Void**), calm `typeVoice` (`whisper`/`refined`/`compact` — stop screaming `80px+` headings), **90/8/2 curated color worlds** (`--harmony`, incl. `electric-red`) or remix **Quark** blocks via `kb_forge({ generator: "catalog" | "background" | "style" | "footer" })` (`palette --id` adds `--surface-ink`), **unique mark**, **dual-visitor hero**, **single-source metric math**, and `3–5` varied chapters.
  2. **Proton (Real-Medium Proof, Living Feel & UX Craft):** Prefer **presentation over documentation** (cut hero stat bars, schematic flow captions, brief walls, and decorative navbar `Pause motion` toggles; target lean `<= 600` DOM nodes). Prefer **clean 2-up side-by-side paired renders** over range-slider widgets, **uncluttered dark chapters** (zero neon aqua `#41ead4`/`#22d3ee` on dark ink), **native `prefers-reduced-motion: reduce`** (`<picture>` still fallback + CSS), and **edge-cached live badges** (avoid unauthenticated client `api.github.com` fetches). Mount `choreo-motion` + domain-matched engine (`live-dom-workbench` / `canvas-viz-stage` for software/CLI/SaaS; `glsl-background-blitter` for multi-canvas procedural backgrounds; `tactile-spring-controls` hardware/audio ONLY). Enforce zero dead `href="#"`, `:focus-visible`, `aria-live="polite"`, `[hidden] { display: none !important; }`, `--ink-dim >= 4.5:1`, `--dock-clearance`, `320px`-safe constrained floating docks, `minmax(0, 1fr)` mobile grids, `tabindex="0"` on scrollable code, `<div role="dialog">`, labeled `<input type="range">`, clipboard copy fallbacks, sequential headings (`h1→h2→h3`), and `>= 3` UI icons.
  3. **Electron (Zero-Token Static Lint — Hygiene Floor Only):** Call `kb_lint({ dir })` (`node tools/lint-slop.mjs --dir <build>`, `<70ms`, `0` LLM tokens, **54 rules** + `5` workshop detectors = `59` unique checks incl. `pause-motion-chrome-slop`, `hero-telemetry-slop`, `unconstrained-floating-dock`, `inaccessible-range-or-clipboard`, `dead-dummy-control`, `screaming-section-headings`, `monotonous-card-grid-slop`, `missing-ux-feedback`, `formulaic-funnel-cliche`, `generic-ai-buzzwords` + all v7.1/v7.0 rules). **Clean lint is hygiene only — never proof of strong design.**
  4. **Photon (Visual + Perf QA & Honest Handoff):** Run `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build> --out <qa>` (**18 `v7QualityGates`** across `1440px`, `1280px`, `390px`, and `320px`) + `kb_checklist({ phase: "review" })`. Answer **8 questions** (Composition, Hierarchy, Alignment, Section Connection, Living Motion, Anti-Clone Check, Real-Medium Proof Check, Feel/Restraint/UX Flow) separately on rendered viewports + Lighthouse mobile perf. List every **Unverified** claim explicitly if browser QA or Lighthouse is skipped/delegated.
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
