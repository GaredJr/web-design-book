---
id: workflow-design-process
title: 4-Step Design Judgment Loop & Art-Direction Axes
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1024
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
1. **Blueprint & 3-Concept Divergence (Kill #1):** Run `kb_forge({ generator: "blueprint", archetype, domain })` for a non-formulaic `compositionArchetype` (incl. **Quiet Void**), `typeVoice` (`whisper`/`refined`/`compact`), `colorWorld`, `motionGrammar`, and `3–5` chapters; discard Concept #1.
2. **Fresh Territory & 90/8/2 Polarity:** Pick 1 world matched to the subject. **Refuse the KB house formula** and pale-mint/obsidian/cyan dev clichés. Commit to 90/8/2 neutral-dominant color worlds (`gallery-bone`, `chalk-klein`, `graphite-tungsten`, `monochrome-void`, `sage-mineral` or `--harmony`). Author a unique mark and rotate fonts.
3. **Lock 6 Axes (`1–10`):** Expressiveness, Motion Temp, Density, Visual-to-Copy, Materiality, Layout Experimentation.
4. **Nav & Silhouette Rotation:** Pick 1 of 5 navs (Split Masthead, Corner-Pinned Chrome, Vertical Index Rail, Bottom Dock with icons + `--dock-clearance`, Icon Toolbar — never stock `[logo | 3 links | dark CTA]`). Rotate silhouettes (max **1** `left-heading + right-block` band) + define Hero→Ch2 handoff.
5. **Ground Visually:** Inspect 2–3 images via `kb_visual_refs`; ban beige/terracotta, espresso/peach clones (`#0b0605`/`#ffb199`), GPS coords (`°N`/`°E`), `PLATE I`/`Step 1 of 4`, LED dots, and `>= 4` period-ended `h1`/`h2`.

### Phase B — Real-Medium Proof, Living Motion & Budgets
- **Real-Medium Proof Matrix:** Software/CLI/SaaS demos MUST use a real DOM workbench (`live-dom-workbench`) or HiDPI `<canvas>` (`canvas-viz-stage`) — **NEVER** toy `<svg><rect>` flowcharts, flat cyan lane bars, bolted rotary knobs (`tactile-spring-controls` is hardware/audio ONLY), or gradient-rect metal fakes. Break `1px` wireframe box monotony; rotate closing patterns.
- **Living Motion (`>= 2` layers):** Mount `choreo-motion.mjs` (never-blank reveals, pointer sheen, scroll progress, scroll-spy) + domain-matched engine. Always paint deferred canvases on IO reveal.
- **Utility Forges, UX & Safety:** Use `blueprint`, `palette --harmony --scheme`, `type-scale --density <whisper|refined|...>`, `layout` (`--dock-clearance` + `minmax(0, 1fr)`), `icons` (`>= 3`). Zero dead `href="#"`, add `:focus-visible` + `aria-live="polite"`, `[hidden] { display: none !important; }`, `tabindex="0"` on scrollable code, `<div role="dialog">`, sequential `h1→h2→h3`, `44px` touch targets.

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
