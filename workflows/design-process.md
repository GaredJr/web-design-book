---
id: workflow-design-process
title: 4-Step Design Judgment Loop & Art-Direction Axes
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 817
requires: []
related: [workflow-design-review]
status: validated
last_verified: 2026-12-23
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
1. **3-Concept Divergence (Kill #1):** Sketch 3 radically different spatial concepts and **discard Concept #1** (always the safe top-nav + stacked 2-column widget page). Commit to one daring emotional register.
2. **Calibrate the 6 Axes (`1–10`):** Expressiveness, Motion Temp, Visual Density, Visual-to-Copy, Materiality, Layout Experimentation.
3. **Refuse Clichés & Ground Visually:** Inspect 2–3 images via `kb_visual_refs` and ban warm-beige/terracotta editorial uniform, uppercase eyebrows, and pill navs on brand sites.
4. **Non-Box Visual Centerpiece:** Commit to seamless imagery, lit GPU WebGL/GLSL (`kb_engine("webgl-light-field")`), or monumental `14vw+` kinetic typography (`kb_engine("kinetic-scroll-stage")`). Never build a hero from flat boxes.

### Phase B — Whole-Canvas Interaction & Budgets
- **Hero & Control Caps:** Hero holds **1** headline (`<= 6` words), **1** crisp line, **1** primary CTA + centerpiece (no floating hero note cards). Cap interactive chapters to **3–5** visible controls.
- **Forges & Anti-Generic Composition:** Build palette + neo-grotesque scale + `100svh` layout via `kb_forge("foundation")`, plus `conveyor-stage`, `icons`, and `sprite` for living stages, `16–18px` SVG micro-icons, and perched sprites. Refuse 2-col hero + twin boxes + 4-col grids; use living stage + proof bar, sticky-rail workbench, open terminal/mosaic split, or hairline ledger. Switches transform the live page (`<= 5` controls/module); proofs default to the revealing problem state.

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
