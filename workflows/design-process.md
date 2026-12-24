---
id: workflow-design-process
title: 4-Step Design Judgment Loop & Art-Direction Axes
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1051
requires: []
related: [workflow-design-review]
status: validated
last_verified: 2026-12-24
---

> **Decision Header**
> - **Use when:** Starting any component, landing page, application interface, or flagship experience above Tier 0.
> - **Skip when:** Making an isolated CSS bugfix or single-token tweak with locked layout and motion.
> - **Core thesis:** Exceptional sites emerge from calibrating art direction before code and designing layout and motion as one unified system.
> - **Key tradeoffs:** Spending 5 minutes locking axes and refusing clichés upfront prevents 80% of generic rewrites later.
> - **Stop reading if:** You already have a locked 6-axis creative brief and only need the review checklist.

# 4-Step Design Judgment Loop & Art-Direction Axes

## Core Principles

### Phase A — Art-Direction Lock & Divergence (Before Coding)
1. **3-Concept Divergence (Kill #1):** Sketch 3 spatial concepts; discard Concept #1 (safe stacked widget page).
2. **Fresh Aesthetic Territory (Anti-Clone):** Pick 1 world matched to the subject (Swiss Poster, Darkroom/WebGL, Tactile Hardware, Editorial Monograph, Color-Block, or Isometric Workshop only if playful craft fits). **Refuse the KB house formula** (`brand-matrix` + conveyor + paper card + mosaic + pixel monument). Author a **unique bespoke brand mark** and rotate font pairings (don't default to `Sora` + `Plus Jakarta Sans`).
3. **Lock 6 Axes (`1–10`):** Expressiveness, Motion Temp, Density, Visual-to-Copy, Materiality, Layout Experimentation.
4. **Creative Nav & Silhouette Rotation:** Pick 1 of 5 navs (Split Masthead, Corner-Pinned Chrome, Vertical Index Rail, Bottom Command Dock, Icon Toolbar — refuse stock `[logo | 3 links | dark CTA]`). Rotate chapter silhouettes (max **1** `left-heading + right-block` band per page; vary full-bleed hero, edge-to-edge stage, poster stat wall, horizontal track) + define Hero→Ch2 handoff.
5. **Ground Visually:** Inspect 2–3 images via `kb_visual_refs`; ban beige/terracotta uniform, uppercase eyebrows, bare `01/02` numerals, and pill navs on brand sites.

### Phase B — Living Motion, Icons & Budgets
- **Caps & Anti-Slider Rule:** Hero = 1 headline (`<= 6` words), 1 line, 1 primary CTA + centerpiece. Max `3–5` controls/module. Ban generic `<input type="range">` + 3-tab slider demos — use direct canvas manipulation, scroll-scrubbing, or live animated playback.
- **Living Motion Budget (`>= 2` lightweight layers):** Lean JS NEVER means zero motion. Ship at least 2 pure-CSS/WAAPI/lightweight-JS layers: (1) continuous subtle ambient centerpiece life (never a frozen hero SVG), (2) scroll-linked choreography, (3) tactile pointer/spring micro-interactions + sliding indicators.
- **Utility vs. Opt-In Forges & Icons:** Use utilities (`palette --hue`, `type-scale`, `layout`, `icons` or bundled Lucide — `>= 3` inline UI icons across nav/CTAs/tabs). Treat `iso-stage`, `conveyor-stage`, `sprite`, `monument`, `mosaic` as **opt-in (max 1)** only when brief fits.
- **Mobile & Perf:** Give CLI/code/diagram blocks `min-width: 0; max-width: 100%; overflow-x: auto;` (`<= 640px`), short tab IDs `white-space: nowrap`, nav/tabs `min-height: 44px`. Native CSS/WAAPI first (`<= 30 KB` gzipped JS without WebGL/R3F). Render static SVGs inline (lazy-mount WebGL/canvas/video only).

## Implementation Patterns

### Phase C — Craft, Copy Discipline & Micro-Detail Execution
- **Visual-first communication:** Replace paragraphs with interactive previews, annotated UI states, diagrams, or spatial composition whenever possible.
- **Zero decorative noise:** Cut fake section numbering (`01 / 02`), meaningless telemetry badges, redundant subheadings, and bloated eyebrow labels.
- **Invest in real craft:** Optical alignment, deliberate spacing cadence, consistent border/surface treatment, subtle responsive hover/press feedback, custom iconography, and unified easing curves.
- **Invariants:** Target 60fps on integrated GPUs, respect `prefers-reduced-motion`, and maintain WCAG contrast and full keyboard navigation.

### Phase D — Adversarial Visual QA
Before finishing, render the live experience across desktop and mobile and execute [design-review.md](./design-review.md).

## Related

- [Adversarial Design Review & Visual QA](./design-review.md)
- [Task Router](../router/task-router.md)
