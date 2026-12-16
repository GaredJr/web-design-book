---
id: motion-page-layout-transitions
title: Page, Route & Shared-Element Layout Transitions
domain: motion-interaction
layer: motion
applies_to: [all]
stack: [native, css, motion, astro]
budget_tier: standard
tokens_est: 892
requires: [motion-easing-springs]
related: [eng-stack-motion, eng-stack-react-next-astro, archetype-portfolio-studio]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Transitioning between pages, expanding project cards into detail views, switching tabs, or opening drawers/modals.
> - **Skip when:** Tuning static layout grids or continuous scroll-scrubbed parallax (`motion-scroll-choreography`).
> - **Core thesis:** Transitions exist to preserve spatial orientation—showing *where* an element came from and *where* it went in `180–450ms` without teleporting or blocking navigation.
> - **Key tradeoffs:** Shared-element morphs (`view-transition-name` or `layoutId`) feel extraordinarily cohesive, but introduce aspect-ratio stretch artifacts if mismatched image shapes aren't handled carefully.
> - **Stop reading if:** You already know the continuity rule and need `motion/react` `layoutId` specifics (`motion-react`).

# Page, Route & Shared-Element Layout Transitions

## Core Principles

### Spatial Continuity Without Friction
- **Zero Teleports, Zero Delays:** Hard cuts on drawers, modals, and active tab pills feel abrupt; slow `900ms` full-screen curtain wipes feel sluggish on repeat navigation. Aim for **`180–240ms`** on micro layout shifts (tab pills, popovers, drawers) and **`320–480ms`** on full route/case-study morphs.
- **Shared-Element Anchoring:** When a user clicks a portfolio row or product tile, morphing the shared image container into the destination hero (via native View Transitions or FLIP) eliminates disorienting page flashes while keeping browser history and back-button navigation intact.

### Preventing Morph Artifacts
- **Aspect-Ratio Match or Crossfade:** Morphing a `1:1` thumbnail directly into a `21:9` banner warps pixels unattractively. Keep `object-fit: cover` and crossfade `::view-transition-old` / `::view-transition-new` cleanly over the animating box, or constrain `view-transition-name` to containers with compatible ratios.
- **Never Animate `height: auto` Directly:** Animate `transform` / `clip-path`, CSS Grid `grid-template-rows: 0fr -> 1fr`, or FLIP measurements rather than transitioning `height`/`width` layout properties per frame.

## Implementation Patterns

- **Native Multi-Page & SPA View Transitions:**
  ```css
  /* Cross-document (MPA / Astro) smooth route transitions */
  @view-transition { navigation: auto; }
  .hero-media { view-transition-name: project-cover; }
  ```
  Wrap DOM state mutations in `document.startViewTransition(() => updateDOM())` with a direct fallback when unsupported (`if (!document.startViewTransition) return updateDOM();`).
- **Popover / Drawer Continuity:** Combine `@starting-style` with `transition-behavior: allow-discrete` for native zero-JS enter/exit animations on `<dialog>` and `popover` surfaces (`180–220ms cubic-bezier(0.16, 1, 0.3, 1)`).

## Tradeoffs & Boundaries

- **When to simplify:** In high-frequency multi-tab operational workspaces, keep view transitions crisp (`120–160ms` or instant) so rapid `Cmd+K` / tab switching never lags behind operator input.
- **Accessibility:** Respect `prefers-reduced-motion: reduce` by collapsing `::view-transition-group(*)`, `::view-transition-old(*)`, and `::view-transition-new(*)` to `animation-duration: 0.01ms` (or bypassing `document.startViewTransition`), and ensure translucent pills/badges over imagery hold `>= 72%` tint opacity for `>= 4.5:1` contrast.

## Related

- [Easing Curves, Springs & Tactile Feedback](./easing-springs-tactility.md)
- [Motion for React (`layoutId` & `AnimatePresence`)](../05-engineering/stack/motion-react.md)
- [React, Next.js & Astro Architecture](../05-engineering/stack/react-nextjs-astro.md)
