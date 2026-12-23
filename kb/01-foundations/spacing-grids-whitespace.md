---
id: foundation-spacing-grids
title: Spacing, Grids & Active Whitespace
domain: foundations
layer: foundation
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1274
requires: []
related: [foundation-hierarchy-composition, foundation-typography, anti-pattern-ai-slop]
status: validated
last_verified: 2026-12-23
---

> **Decision Header**
> - **Use when:** Designing page rhythm, grid geometry, responsive containers, or fixing layouts that feel cramped or uniformly boxed in.
> - **Skip when:** Adjusting isolated animation curves, shaders, or color contrast.
> - **Core thesis:** Whitespace is an active structural separator—not empty leftover margin—allowing content to group cleanly without wrapping every element in a box.
> - **Key tradeoffs:** Asymmetric and open editorial grids feel unmistakably custom, but require explicit track collapse rules on narrow screens to prevent orphan columns.
> - **Stop reading if:** You only need spacing rhythm and whitespace rules rather than CSS Grid/Subgrid patterns.

# Spacing, Grids & Active Whitespace

## Core Principles

### Whitespace as Structure (Proximity Over Borders)
- **Kill Unnecessary Hairlines:** Wrapping every section, metric, and card in `1px` borders boxes the page in and creates visual fatigue. Use deliberate spacing jumps (`2x–3x` more space *between* groups than *inside* them) to separate regions cleanly without drawing lines around everything.
- **Active Asymmetry:** In editorial and portfolio layouts, an intentional empty column or uneven track (`1fr 2fr`, `5fr 7fr`, `7fr 4fr`, `2fr 3fr`, or full-bleed edge-pinned splits—vary proportions per project instead of repeating one ratio) creates visual tension and directs the eye toward the anchor. Avoid centering every block inside one identical container width.
- **Micro vs. Macro Cadence:** Use a disciplined micro scale (`4px`, `8px`, `12px`, `16px`, `24px`) for component internals, and generous fluid macro spacing (`clamp(5rem, 8.5vw, 8.5rem)`) between major narrative chapters (`kb_forge("layout")`).
- **Single-Gutter Alignment Law:** Full-bleed bands set `padding-block` only (`padding-inline: 0`). The inner `.container` exclusively owns horizontal `--gutter` so every chapter shares `0px` left/right alignment drift.
- **Viewport-Calibrated Fold Framing:** Give desktop heroes `min-height: calc(100svh - var(--nav-h))` so Section 2 never peeks half-sliced at `1440×900`. On mobile (`390×844`), keep top padding compact so the visual centerpiece stays in view.
- **Balanced CTA Geometry & Scroll Ergonomics:** Use `grid-template-columns: minmax(0, 1fr) auto` for horizontal CTA bands to prevent empty half-row voids, and apply `scroll-margin-top: calc(var(--nav-h) + 2rem)` on all anchor `[id]` sections when a sticky header exists.

### Escaping Uniform Grid Monotony
- **Break the 3-Column Reflex:** Repeating identical 3-column feature grids across a landing page signals template thinking immediately. Vary section geometry deliberately: alternate an asymmetric 2-column split, an interactive full-bleed stage, and a tight editorial index list.
- **Hairlines When Earned:** Continuous architectural grid lines (1px full-height column rules in Swiss/cartographic layouts) work when they unify the *entire* canvas into a cohesive typographic poster—not when applied inconsistently as card outlines.

## Implementation Patterns

```css
/* Fluid macro rhythm without media-query staircase jumps */
.section-band {
  padding-block: clamp(4rem, 8vw, 8.5rem);
  padding-inline: clamp(1.25rem, 4vw, 4rem);
}

/* Asymmetric editorial grid that collapses cleanly on mobile */
.editorial-split {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: clamp(2rem, 5vw, 5rem);
  align-items: start;
}

@media (max-width: 820px) {
  .editorial-split {
    grid-template-columns: 1fr;
  }
}
```

- **CSS `subgrid` for Cross-Card Alignment:** When adjacent items share a row (such as pricing tiers or editorial index rows), use `grid-template-rows: subgrid` so titles, descriptions, and actions align horizontally across siblings regardless of copy length.
- **Concentric Nested Radii (When Already Nested):** Compute `border-radius: calc(var(--inner-radius) + var(--padding))` (e.g., `16px` inner + `8px` gap = `24px` outer) **only** when an interactive control or image naturally sits inside an existing padded panel—never add decorative double-bezel outer wrapper shells (`.outer > .inner`) around cards just to show concentric corners.
- **Container Queries (`@container`):** Size reusable components relative to their parent panel rather than the viewport—essential when a component sits inside both a full-bleed preview and a narrow dashboard rail.

## Tradeoffs & Boundaries

- **When to simplify:** Operational dashboards ([SaaS & Dashboard Interfaces](../04-archetypes/saas-dashboard.md)) benefit from tighter macro padding (`24px–32px`) and predictable scanning columns; reserve generous gallery whitespace for marketing, portfolios, and product showcases.
- **Accessibility & Performance:** Ensure touch targets remain at least `44×44px` even in tight layouts; never rely on negative margins that cause horizontal scrollbars (`overflow-x`) on `390px` mobile viewports.

## Related

- [Visual Hierarchy & Frame-Breaking Composition](./visual-hierarchy-composition.md)
- [Gen-1 & Gen-2 AI Slop Anti-Patterns](../06-anti-patterns/gen1-gen2-ai-slop.md)
