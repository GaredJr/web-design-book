---
id: workflow-design-process
title: 4-Step Design Judgment Loop & Art-Direction Axes
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 908
requires: []
related: [workflow-design-review]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Starting any component, landing page, application interface, or flagship experience above Tier 0.
> - **Skip when:** Making an isolated CSS bugfix or single-token tweak with locked layout and motion.
> - **Core thesis:** Exceptional sites emerge from calibrating art direction before code and designing layout and motion as one unified system.
> - **Key tradeoffs:** Spending 5 minutes locking axes and refusing clichés upfront prevents 80% of generic rewrites later.
> - **Stop reading if:** You already have a locked 6-axis creative brief and only need the review checklist.

# 4-Step Design Judgment Loop & Art-Direction Axes

## Core Principles

### Phase A — Art-Direction Lock (Before Writing Code)
1. **Define Identity & Job-to-Be-Done:** State who the site is for, the single primary emotional register, and what the visitor must understand or accomplish within 5 seconds.
2. **Calibrate the 6 Art-Direction Axes (1–10 scale with 1-sentence justifications):**
   - **Expressiveness ↔ Functional Restraint:** `1` = ultra-quiet utility (Linear/Stripe tool view) ↔ `10` = bold sculptural narrative (Resn/Active Theory).
   - **Motion Temperature:** `1` = crisp micro-feedback only ↔ `5` = choreographed section & state transitions ↔ `10` = continuous ambient + procedural motion.
   - **Visual Density:** `1` = gallery whitespace ↔ `5` = balanced editorial rhythm ↔ `10` = high-density operational workspace.
   - **Visual-to-Copy Ratio:** `1` = dense prose/reference ↔ `10` = visual/interactive demonstration replaces explanatory paragraphs.
   - **Materiality & Texture:** `1` = crisp flat ink & paper ↔ `10` = tactile grain, lighting, glass, or fluid shader surfaces.
   - **Layout Orthodoxy ↔ Experimentation:** `1` = predictable scanning grid ↔ `10` = asymmetric editorial or spatial canvas.
3. **Refuse 2–3 Category Clichés:** Explicitly name the predictable patterns for this domain you will *not* build (e.g., generic 3-column icon cards, decorative eyebrow tags, unprompted particle fields).

### Phase B — Unified Layout & Motion Architecture
- **Co-design structure and motion:** Decide how elements enter, respond to scroll/pointer, and transition between states *while* designing the grid. Never treat motion as post-build garnish.
- **Native-First Technology Gate:** Default to semantic HTML, modern CSS (`@layer`, container queries, scroll-driven animations, View Transitions, OKLCH), and native Web APIs. Adopt libraries (Motion, GSAP, Lenis, Three.js/R3F) only when physics, cross-component layout continuity, or 3D scene complexity genuinely demands them.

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
