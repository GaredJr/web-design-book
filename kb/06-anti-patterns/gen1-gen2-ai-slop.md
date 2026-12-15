---
id: anti-pattern-ai-slop
title: Gen-1 & Gen-2 AI Slop Visual & Motion Patterns
domain: anti-patterns
layer: anti-pattern
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 726
requires: []
related: [anti-pattern-copy-clutter, foundation-color-materiality, workflow-design-review]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Auditing a layout, component, or animation system to strip recognizable AI-generated clichés before delivery.
> - **Skip when:** You have already passed visual QA and need specific CSS implementation recipes.
> - **Core thesis:** Avoiding AI slop requires catching both Gen-1 template rigidity (card-soup, neon glows) and Gen-2 synthetic polish (pulsing dots, unmotivated particles, scroll-jacking).
> - **Key tradeoffs:** Stripping familiar decorative props exposes weak hierarchy immediately, forcing real compositional and typographic discipline.
> - **Stop reading if:** You have identified the symptom and need the replacement pattern in `## Implementation Patterns`.

# Gen-1 & Gen-2 AI Slop Visual & Motion Patterns

## Core Principles

### Symptom
- **Gen-1 Slop:** White or dark cards stacked inside gray panels ("card-soup"), `1px` borders boxing every container, generic purple/cyan radial glow blobs behind every section, uniform 3-column icon-in-circle feature grids, and predictable centered hero → features → pricing cadences.
- **Gen-2 Slop:** Animated pulsing green "Live / Available" dots next to static taglines, gratuitous floating Three.js particle fields with zero narrative tie-in, flat smooth radial glows with 8-bit banding, heavy scroll-jacking that fights trackpads, unprompted magnetic/custom cursors, and sub-20fps shader backgrounds.

### Why It Fails
Both generations signal *"assembled from default prompts"* in under two seconds. Enclosing borders box the page in and flatten hierarchy; generic glows muddy contrast; pulsing dots create false urgency; and unmotivated motion exhausts attention while dragging down frame rates.

### When It Actually Works
- **Glows & Gradients:** Work when anchored as directional horizon light or intentional optical refraction paired with subtle grain ([Color & Materiality](../01-foundations/color-surfaces-materiality.md)).
- **3D & Particle Systems:** Work when tied directly to product physics, interactive storytelling, or spatial feedback at a locked 60fps.
- **Borders:** Work as continuous structural grid rules in cohesive editorial systems—never as repetitive card cages.

## Implementation Patterns

### Better Alternatives
- **Replace boxed-in borders with:** Generous spacing jumps (`2x–3x` outer vs. inner padding) and clean tonal surface shifts.
- **Replace pulsing green dots with:** Static typography or crisp real-time telemetry inside an actual live product preview.
- **Replace centered neon blobs with:** Atmospheric directional horizon washes + `2–4%` monochrome film grain.
- **Replace dead static mockups with:** Lightweight animated data curves, state toggles, or bounded cursor parallax (`<= 5deg`).

## Related

- [Copy & Label Clutter Anti-Patterns](./copy-and-label-clutter.md)
- [Unslop Before/After Craft Reference](../07-references/unslop-before-after-craft.md)
