---
id: foundation-perf-a11y
title: 60fps Performance & Inclusive Accessibility
domain: foundations
layer: foundation
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1556
requires: []
related: [motion-choreography, eng-native-vs-library, workflow-design-review]
status: validated
last_verified: 2026-12-24
---

> **Decision Header**
> - **Use when:** Planning or implementing any animated UI, scroll choreography, interactive canvas, WebGL scene, or contrast-sensitive overlay.
> - **Skip when:** Making purely static copy edits with zero layout, color, or motion changes.
> - **Core thesis:** A visually ambitious site running at 12 FPS or failing keyboard/contrast fundamentals is broken craft—performance and accessibility are design constraints, not afterthoughts.
> - **Key tradeoffs:** Restricting motion to compositor properties and capping pixel ratios slightly limits raw shader extravagance, but guarantees crisp 60fps responsiveness across real laptops and phones.
> - **Stop reading if:** You only need the core invariants (`## Core Principles`) and already know reduced-motion and GPU budget patterns.

# 60fps Performance & Inclusive Accessibility

## Core Principles

### The 16.7ms Frame Budget
- **Compositor-Only Motion:** Animate `transform`, `opacity`, and GPU-composited `clip-path` wherever possible. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding` on scroll or hover—layout thrashing drops frames immediately.
- **Blur & Shadow Discipline:** Large dynamic `filter: blur()` animations and overlapping `backdrop-filter` layers stall integrated GPUs. Animate transform/opacity on static blurred layers instead of animating blur radius every frame.
- **WebGL & Canvas Budgets:** Cap device pixel ratio (`Math.min(window.devicePixelRatio, 2)`), pause off-screen `requestAnimationFrame` loops via `IntersectionObserver`, and provide a lightweight static or CSS gradient fallback if WebGL context creation fails or hardware acceleration is unavailable.

### Inclusive Accessibility as Craft
- **Contrast on Muted Labels & Rich Media:** Muted captions, footer links, and placeholders fail WCAG AA (`4.5:1` normal text, `3:1` large display) far more often than primary headlines—especially mid-slate grays on dark obsidian (`#0b0e14`) or pale grays on warm paper (`#f6f5f1`). Never drop secondary UI copy below `>= 4.5:1`, and validate rendered contrast over gradients and frosted glass.
- **Keyboard, Focus & Hidden Drawers:** Every custom toggle, tab, dock item, and drawer must be reachable via `Tab`, operable with `Enter`/`Space`/`Esc`, and display a crisp `:focus-visible` indicator. When mobile drawers or popovers are closed, set `inert` (or `hidden` / `visibility: hidden`) alongside `aria-hidden="true"` so closed controls never receive focus (`aria-hidden-focus`).
- **Accessible Progress, ARIA Roles & SVG Hygiene:** Give every `role="progressbar"` or custom status meter an explicit `aria-label`. Never assign `role="tablist"` unless direct children carry `role="tab"`, never wrap `<button>` children inside `role="list"` without `role="listitem"` (`aria-required-children`), and never nest interactive controls or place clickable `<g role="button">` groups over HTML buttons inside SVGs (`nested-interactive`)—keep inline diagrams `aria-hidden="true"` and wire interaction through separate native `<button>` controls. Never override visible button text with an unrelated `aria-label` (`label-content-name-mismatch`), and never write `<svg height="auto">` in HTML attributes (use numeric `viewBox` + CSS `height: auto`).
- **Reduced Motion Without Dead Screens:** Never solve `prefers-reduced-motion: reduce` by leaving elements invisible at `opacity: 0`. Replace parallax, scroll-scrubbing, and spring overshoots with instant visibility or gentle `150ms` opacity crossfades.

## Implementation Patterns

```css
/* Safe default reduced-motion reset */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Crisp custom focus ring aligned to surface contrast */
:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
```

- **Pause Ambient Loops When Hidden:** Check `document.hidden` (`visibilitychange`) and `window.matchMedia('(prefers-reduced-motion: reduce)')` in JS animation controllers so background tabs burn zero CPU/GPU.
- **Bundle Weight, Artwork Deferral & Mobile Performance (`>= 90` target):** Avoid shipping unused animation or UI libraries (prefer native CSS/WAAPI; keep content/marketing JS lean, e.g. `<= 30 KB` gzipped when WebGL/R3F isn't active). Prioritize LCP hero media (`fetchpriority="high"`, explicit dimensions), render lightweight static SVGs inline (apply `content-visibility: auto` only to heavy offscreen SVG/canvas illustrations, never primary text rows), and reserve scroll-only lazy-mounting strictly for WebGL, heavy `<canvas>`, video, or embeds. Rerun Lighthouse mobile (target `>= 90`) after major refactors.
- **ARIA Generic, Tabpanel, Dialog & Scrollable Focus Guards:** Never place `aria-label` on generic `<div>`/`<span>` without a non-generic `role` (`aria-prohibited-attr`), never put `role="tabpanel"` on `<article>`/`<section>` or `role="dialog"` on `<aside>`/`<section>` (use `<div role="dialog">` or native `<dialog>`), add `tabindex="0"` to horizontally scrollable `overflow-x: auto` code strips (`scrollable-region-focusable`), and match button `aria-label` verbatim.
- **Zero Layout Shift (`CLS <= 0.10`) & Safe Mobile Stacking:** Set explicit `width`/`height` or `aspect-ratio` on images, videos, and canvas stages (and call `renderFrame` on `IntersectionObserver` reveal so deferred canvases never paint blank). Always use `minmax(0, 1fr)` + `min-width: 0` on stacked mobile grids so `overflow-x: clip` never silently slices content.

## Tradeoffs & Boundaries

- **When to simplify:** On mobile (`<= 768px` or coarse pointer), disable pointer-driven 3D tilt/parallax and tone down heavy post-processing shaders to preserve battery and scroll responsiveness.
- **QA Enforcement:** Confirm `0` console errors, `0` failed requests, and smooth frame pacing in a real browser per [Adversarial Visual QA](../../workflows/design-review.md).

## Related

- [Motion Choreography & Pacing](../03-motion-interaction/motion-choreography.md)
- [Native vs. Library Matrix](../05-engineering/native/native-vs-library-matrix.md)
