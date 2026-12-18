---
id: art-direction-axes-brief
title: Art-Direction Axes & Creative Brief Calibration
domain: art-direction
layer: art-direction
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 937
requires: [workflow-design-process]
related: [art-direction-originality, archetype-marketing-product, archetype-saas-dashboard]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Locking the creative direction of any component or full site before writing layout or styling code.
> - **Skip when:** Executing a Tier 0 micro-polish inside an already-established design system.
> - **Core thesis:** Calibrating six explicit axes prevents aesthetic lock-in and lets the same KB produce either Linear-grade restraint or Resn-grade expressiveness with equal craft.
> - **Key tradeoffs:** Writing a 4-line axis lock upfront feels slower than jumping straight to HTML, but prevents generic template drift and mid-build identity crisis.
> - **Stop reading if:** You already have locked 1–10 coordinates and only need category archetype guidance.

# Art-Direction Axes & Creative Brief Calibration

## Core Principles

Never begin coding with a vague mood ("modern, clean, sleek"). Before creating components, set explicit `1–10` coordinates across the 6 axes defined in [4-Step Design Judgment Loop](../../workflows/design-process.md) and commit to one clear conceptual metaphor.

### Worked Calibration Profiles Across the Spectrum

| Axis (`1` → `10`) | Refined Product Flagship (Linear / Stripe) | Expressive Studio / Story (Resn / Active Theory) | Tactile Industrial Workspace | Atmospheric Editorial Storefront |
|---|---|---|---|---|
| **Expressiveness ↔ Restraint** | `4` (disciplined authority) | `9` (sculptural & daring) | `3` (utilitarian precision) | `7` (cinematic mood) |
| **Motion Temperature** | `5` (crisp UI & live previews) | `9` (continuous ambient + scroll) | `3` (snappy tactile feedback) | `7` (fluid gallery transitions) |
| **Visual Density** | `5` (balanced cadence) | `2` (gallery breathing room) | `8` (scannable data hierarchy) | `3` (generous staging) |
| **Visual-to-Copy Ratio** | `8` (live UI proves claims) | `9` (motion & image lead) | `7` (structured metrics) | `9` (material & form lead) |
| **Materiality & Texture** | `5` (subtle grain + horizon) | `9` (shaders, lighting, grain) | `6` (matte anodized surfaces) | `8` (specular glass + fabric) |
| **Layout Orthodoxy ↔ Experimentation** | `4` (structured bento/splits) | `9` (spatial/organic canvas) | `2` (predictable scanning) | `7` (frame-breaking editorial) |

### Anti-Drift Guardrail
- **Reject Both Extremes of Failure:** Low expressiveness (`2–4`) must still achieve tactile craft, optical precision, and micro-detail—never bare unstyled HTML. High expressiveness (`8–10`) must still protect legibility, 60fps fluidity, and effortless navigation—never chaotic visual noise.

## Implementation Patterns

### 60-Second Pre-Code Brief Template
Write these 4 lines in your working plan before writing CSS or JSX:
1. **Identity & Tension:** `<Who this is for + distinct emotional contrast, spanning architectural stone/ink, editorial monochrome, vibrant pigment, or dark WebGL>`.
2. **Axis Lock:** `Expressiveness X | Motion Y | Density Z | Visual/Copy W | Materiality M | Layout L`.
3. **Conceptual Anchor:** `<Single primary spatial device, e.g. "Edge-to-edge poster stage, sticky multi-plate scroll, or live shader lens">`.
4. **Refused Clichés (3):** `<e.g. "No double-bezel cards, no uniform centered stripe stacks, no abstract dummy wireframes">`.

## Tradeoffs & Boundaries

- **When to override:** If user requirements conflict with an archetype's typical density (e.g., an expressive creative developer's portfolio vs. a quiet technical CV), honor the project's brief and adjust axes deliberately rather than following archetype defaults blindly.

## Related

- [Originality & Visual Storytelling](./originality-and-visual-storytelling.md)
- [Marketing & Product Landing Overlay](../04-archetypes/marketing-product-landing.md)
- [SaaS & Dashboard Overlay](../04-archetypes/saas-dashboard.md)
