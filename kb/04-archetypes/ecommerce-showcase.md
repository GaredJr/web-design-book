---
id: archetype-ecommerce-showcase
title: Tactile E-Commerce & Product Showcases
domain: archetypes
layer: archetype
applies_to: [ecommerce]
stack: []
budget_tier: standard
tokens_est: 757
requires: [art-direction-axes-brief, foundation-color-materiality]
related: [foundation-hierarchy-composition, motion-easing-springs, ref-teenage-engineering-tactility]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Designing a flagship product drop, brand storefront, hardware/apparel showcase, or interactive configurator.
> - **Skip when:** Building an internal admin console or dense B2B analytics workspace (`archetype-saas-dashboard`).
> - **Core thesis:** Great commerce blends editorial desire with zero-friction selection—materiality and visual anatomy build conviction while pricing, variants, and bag feedback stay instantaneous.
> - **Key tradeoffs:** Full-bleed atmospheric lookbooks create strong brand equity, but must never obscure size/color availability, `tabular-nums` pricing, or fast mobile add-to-bag ergonomics.
> - **Stop reading if:** You already have the storefront structure and only need spring feedback or CSS material recipes.

# Tactile E-Commerce & Product Showcases

## Core Principles

### Target Art-Direction Axis Ranges
| Axis | Recommended Range | Rationale |
|---|---|---|
| Expressiveness ↔ Restraint | `5–8 / 10` | Strong material atmosphere balanced with effortless shopping |
| Motion Temperature | `5–7 / 10` | Tactile variant swaps, anatomy reveals, smooth bag drawer |
| Visual Density | `3–5 / 10` | Generous staging around hero SKUs; tidy grid for catalog |
| Visual-to-Copy Ratio | `8–9 / 10` | Garment/hardware detail & spec tags replace marketing essays |
| Materiality & Texture | `7–9 / 10` | Studio light, fabric/anodized texture, specular glass badges |
| Layout Orthodoxy ↔ Experimentation | `4–7 / 10` | Bespoke editorial hero transitioning into predictable catalog scan |

### Category Clichés to Refuse
- **Promo Popups & Urgency Spam:** Blocking newsletter overlays on load, fake countdown timers, or `"14 people viewing now"` badges.
- **Clunky Auto-Carousels:** Unrequested sliding hero banners that yank controls away mid-hover.
- **Flat Spec Walls:** Long paragraphs describing waterproofing or aluminum alloys instead of clean visual anatomy callouts.

## Implementation Patterns

### Product Staging, Variant & Bag Deltas
- **Interactive Hero Stage:** Combine an atmospheric product visual with immediate swatch/size selection (`S / M / L / XL`), `tabular-nums` price, and instant `"Added to bag"` confirmation feedback (`160ms` tactile state transition).
- **Leader-Line Spec Anatomy:** Use architectural callout pins/lines over the hero object to highlight 3–4 engineering specs (`3L Membrane`, `Welded Seams`), collapsing cleanly into an ordered list below `< 768px`.
- **Clean Catalog Filtering:** Use sliding underline or matte pill filters (All / Category / Colorway) that crossfade/reflow cleanly without full page reloads, backed by a lightweight slide-over bag drawer (`Esc` and backdrop dismissal).

## Related

- [Visual Hierarchy & Frame-Breaking Composition](../01-foundations/visual-hierarchy-composition.md)
- [Easing Curves, Springs & Tactile Feedback](../03-motion-interaction/easing-springs-tactility.md)
- [Teenage Engineering Hardware Tactility Reference](../07-references/teenage-engineering-hardware-tactility.md)
