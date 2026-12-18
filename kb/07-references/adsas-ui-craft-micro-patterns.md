---
id: ref-adsas-ui-craft
title: ADSAS Collection — Practical UI Geometry, Color Ratio & Anti-Vibecode Craft
domain: references
layer: reference
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 973
requires: []
related: [foundation-color-materiality, foundation-spacing-grids, archetype-saas-dashboard, anti-pattern-clean-ai, motion-micro-details]
status: validated
last_verified: 2026-12-17
---

> **Decision Header**
> - **Use when:** Studying compact UI rules from the 26-item `ADSAS` TikTok design collection covering 60-30-10 color balance, concentric corner radii, honest charts, mobile bottom navigation, and AI-vs-human UI tells.
> - **Skip when:** Building routine sites where `color-surfaces-materiality`, `saas-dashboard`, and `clean-ai-template-trap` already cover the implementation details.
> - **Core thesis:** Small geometric and chromatic fixes—concentric nested radii, strict 10% single-CTA accent discipline, zero-baseline bar charts, and stripping vibecoded UI tells—eliminate junior roughness immediately.
> - **Key tradeoffs:** Concentric radii, non-truncated axes, and tinted neutral palettes take deliberate tuning upfront, yet prevent distorted metrics and optical corner pinching.
> - **Stop reading if:** You already applied concentric radii, 60-30-10 accent restraint, and zero-baseline chart scaling.

# ADSAS Collection — Practical UI Geometry, Color Ratio & Anti-Vibecode Craft

*Distilled takeaways across 26 UI/UX, motion, and SaaS dashboard posts (`@designmotionhq`, `@ux_dose`, `@ux_snacks`, `@paulcodes4`).*

## Core Principles

1. **60-30-10 Chromatic Discipline & Tinted Neutrals:** Allocate roughly 60% of the viewport to a tinted neutral canvas, 30% to elevated secondary surfaces, and 10% to one saturated accent reserved for a single primary CTA rather than outlining every card or giving equal visual weight to a third competing hue.
2. **Concentric Nested Border Radii:** Equal corner radii inside padded containers pinch corners optically. Match nested curves using **`outerRadius = innerRadius + padding`** (e.g., `16px` inner card radius + `8px` outer padding = `24px` outer shell radius).
3. **Honest Data Visualization & Clear Formatting:** Start bar-chart Y-axes at `0` so narrow conversion deltas (e.g. `61%` vs `66%`) are never visually exaggerated by truncating the baseline at `60%`. Use unambiguous dates (`2 Jan 2026` or `2026-01-02`, not `01/02/03`) and layout-matched skeletons over generic spinners.
4. **Anti-Vibecode Tells (AI UI vs. Human UI):** Reject purple gradients applied uniformly to cards, emoji prefixes on every heading or feature row, em-dash prose spam, and inflated vague social proof (*"Trusted by 10,000+ innovative teams"*) in favor of clean type and specific verifiable teams.
5. **Navigation & Subtle Glass Tactility:** Pick mobile bottom navigation by intent (minimal underline default, floating pill, pill highlight, or elevated center slot strictly for create-first flows) and keep glass card hover lifts subtle (`translateY(-4px to -5px)`) without turning into low-contrast card-soup.

## Implementation Patterns

- **CSS Concentric Radius Formula:** `border-radius: calc(var(--inner-radius) + var(--pad));` on nested frames and buttons inside padded drawers or cards.
- **Single-CTA 10% Accent Check:** Run a 50% visual blur/squint test; only the primary button and focal state should retain crisp chromatic weight while cards stay inside matte neutral steps.
- **Chart Baseline Rule:** Explicitly pin comparative bar/column chart scales to `min: 0` unless an unbroken zero-line makes no domain sense (never on bar heights).

## Promotion Tracker

- [x] Promoted 60-30-10 accent discipline & hue-tinted neutrals to [Color Systems, Surfaces & Tactile Materiality](../01-foundations/color-surfaces-materiality.md)
- [x] Promoted concentric nested radius formula to [Spacing, Grids & Active Whitespace](../01-foundations/spacing-grids-whitespace.md)
- [x] Promoted zero-baseline charts, unambiguous dates & skeletons to [SaaS Applications & Operational Dashboards](../04-archetypes/saas-dashboard.md)
- [x] Promoted emoji spam & generic social-proof bans to [Gen-3 Clean-AI Slop](../06-anti-patterns/clean-ai-template-trap.md) and [Copy Bloat & Label Clutter](../06-anti-patterns/copy-and-label-clutter.md)
