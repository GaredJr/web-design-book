---
id: archetype-marketing-product
title: Marketing & Product Flagship Websites
domain: archetypes
layer: archetype
applies_to: [marketing]
stack: []
budget_tier: standard
tokens_est: 840
requires: [art-direction-axes-brief, foundation-hierarchy-composition]
related: [motion-choreography, anti-pattern-ai-slop, eng-modern-css-materials]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Designing or reviewing a brand landing page, SaaS marketing site, or flagship product launch page.
> - **Skip when:** Building an authenticated workspace, analytics dashboard, or isolated component (`archetype-saas-dashboard`).
> - **Core thesis:** Exceptional marketing sites prove value immediately through a singular heroic visual or live interactive product preview—never via template card grids and filler eyebrows.
> - **Key tradeoffs:** Editorial pacing and generous staging create strong brand authority, but require ruthless copy cutting so visitors understand the product and see the CTA within 5 seconds.
> - **Stop reading if:** You already calibrated the 6 axes and only need CSS/motion implementation modules.

# Marketing & Product Flagship Websites

## Core Principles

### Target Art-Direction Axis Ranges
| Axis | Recommended Range | Rationale |
|---|---|---|
| Expressiveness ↔ Restraint | `5–8 / 10` | Distinct brand mood without sacrificing product clarity |
| Motion Temperature | `5–8 / 10` | Choreographed hero entrance, live product preview, responsive depth |
| Visual Density | `2–5 / 10` | Generous macro breathing room around key proof points |
| Visual-to-Copy Ratio | `7–9 / 10` | Live UI/demos and visual framing carry the explanation |
| Materiality & Texture | `5–8 / 10` | Distinct brief-calibrated surface materiality (monochrome gallery, deep ink, tactile stone, or bold color field) |
| Layout Orthodoxy ↔ Experimentation | `4–8 / 10` | Break 3-column monotony with varied asymmetric section pacing |

### Category Clichés to Refuse
- **The Template Cadence:** Generic centered hero → 6-logo bar → 3-column icon card grid → alternating zigzag → 3-tier glowing pricing table.
- **Redundant Eyebrows & Pulsing Dots:** Delete pill tags above headlines that repeat the headline, and cut pulsing green "live" indicators on static copy.
- **Dead Mockups & Toy SVGs:** Never fake software demos with static screenshots, `<svg><rect>` flowcharts, flat cyan lane bars, or bolted-on rotary synth knobs. Use real interactive DOM workbenches (`live-dom-workbench`) or HiDPI `<canvas>` (`canvas-viz-stage`).
- **Dark-Card Stacking:** Never paste 3+ dark rounded terminal/widget cards down a pale light page; commit to surface polarity via hairline paper tables or one full-bleed inverted chapter.

## Implementation Patterns

### Hero & Section Pacing Deltas
- **Above-the-Fold Authority:** Combine decisive poster scale contrast, one brief value sentence (`<= 20` words), one dominant primary CTA, and a living visual stage (interactive product preview, diegetic viewport, or atmospheric canvas).
- **Headline-Beat Entrance:** Bring the headline in first, pause `120–160ms`, then bring in CTA + live stage per [Motion Choreography](../03-motion-interaction/motion-choreography.md).
- **Vary Section Geometry:** Follow an atmospheric full-bleed hero with a full-bleed edge-to-edge interactive stage or sticky scroll-linked split—never stacking identical `max-width` boxed card stripes or duplicated charts.

## Related

- [Art-Direction Axes & Brief Calibration](../02-art-direction/axes-and-creative-brief.md)
- [Visual Hierarchy & Frame-Breaking Composition](../01-foundations/visual-hierarchy-composition.md)
- [Gen-1 & Gen-2 AI Slop Anti-Patterns](../06-anti-patterns/gen1-gen2-ai-slop.md)
