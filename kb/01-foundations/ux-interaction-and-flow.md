---
id: foundation-ux-flow
title: "UX Interaction, Affordances & Calm Flow"
domain: foundations
layer: foundation
applies_to: [all]
stack: [native, css, js]
budget_tier: standard
tokens_est: 1409
requires: []
related:
  - foundation-hierarchy-composition
  - foundation-perf-a11y
  - motion-choreography
status: validated
last_verified: 2026-12-26
---

> **Decision Header**
> - **Use when:** Designing navigation, interactive controls, filters, drawers, forms, storefronts, or dashboards.
> - **Skip when:** Auditing isolated shader math or raw typography ratios without controls.
> - **Core thesis:** Craft feels effortless when every control works, feedback is calm and instant, and each viewport serves one clear job.
> - **Key tradeoffs:** Progressive disclosure reduces clutter, but hiding primary buying or nav actions adds friction for repeat users.
> - **Stop reading if:** You only need the invariants and not the CSS/ARIA snippets below.

# UX Interaction, Affordances & Calm Flow

## Core Principles

### Zero Dead Controls & Honest Affordances
- **Work or Vanish:** Never ship decorative `<a href="#">` links, fake search inputs, or unwired filter pills. Remove placeholders until wired.
- **Visual Honesty:** Interactive triggers show consistent hover lift, underline, or tonal shift; static tags never mimic buttons.
- **Icon Labels:** Pair icon-only actions with descriptive `aria-label` attributes and visible short labels or tooltips where space allows.

### Immediate Feedback & Calm Micro-States
- **Confirm Actions:** Filters, search, toggles, copy buttons, cart updates, and forms respond `< 100ms` with a crisp visual shift and polite `aria-live="polite"` status text.
- **Empty & Reset States:** When filters match zero items, explain briefly and offer a one-click reset instead of a blank void.
- **Hidden Safety:** Set `[hidden] { display: none !important; }` globally so flex/grid utilities never leak closed drawers or modals.

### Effortless Wayfinding & Keyboard Flow
- **Scroll-Spy:** Sync nav links with active sections via `aria-current="location"` (`engines/choreo-motion.mjs`).
- **320px-Safe Chrome:** Constrain docks (`width: min(calc(100% - 1rem), ...)`), keep labels `>= 13px`, auto-tuck downward (`data-auto-dock`), reveal on upward scroll or `:focus-within`.
- **Focus & Escape:** Style `:focus-visible` (`>= 2px` outline, `>= 3:1`). Dismiss overlays with `Esc`/outside-click and restore trigger focus.
- **Targets & Rhythm:** Keep `>= 44×44px` mobile targets, `scroll-margin-top` with `--dock-clearance`, `Arrow` tablist nav, labeled range inputs, clipboard fallback (`execCommand('copy')`), and `55–68ch` measure.

### Commercial UX & Conversion Flow
- **Direct 1-Click Actions:** Put primary `Add to cart` / `Save` buttons directly on every catalog card—never gate buying behind a quick-view modal.
- **Full Catalog Visibility:** Render all fetched items immediately when `<= 40` items; skip artificial `Load more` gates.
- **Explicit Copy & Sort Labels:** Use unambiguous destructive labels (`"Remove"` in cart, never bare `×`) and distinct sort options (`Highest Rated` vs `Most Reviewed`).
- **Inline SVG Favicon:** Ship `<link rel="icon" href="data:image/svg+xml,...">` to eliminate `/favicon.ico` console 404s.
- **6-Point Floor:** Reserved skeleton (`CLS<=0.05`), `>=44×44px` touch, keyboard/`Esc`, `prefers-reduced-motion`, Retry outage state, zero console 404s.
- **Semantic Encoding:** Bold savings badge + $ saved, score tile/bar, struck regular price, quiet inline date (no identical `<dl>` rows).

### Cognitive Breathing Room & Restraint
- **Dual-Visitor Hero:** Give evaluators proof and returning users setup; drop repeated version eyebrows.
- **Single-Source Metrics:** Derive totals, percentages (`100 * (1 - selected / baseline)`), bar widths, and CLI strings from one state object.
- **Clean 2-Up Evidence:** Show matched `Without` vs `With` renders side-by-side (`<div role="dialog">` lightbox, mobile toggle `<= 680px`); skip range-slider gimmicks.
- **Reduced Motion (No Pause Slop):** Use `<picture>` stills and `@media (prefers-reduced-motion: reduce)`. Reserve pause controls for full-screen autoplay video—no navbar `Pause motion` toggles.
- **Edge-Cached Badges:** Render initial counts in HTML and refresh via same-origin cache (`/api/stars`, 1h TTL) rather than client `api.github.com` fetches.

## Implementation Patterns

```css
[hidden] { display: none !important; }
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
[id] { scroll-margin-top: calc(var(--nav-h, 72px) + 1.5rem); }
button, [role="button"], .nav-link { min-height: 44px; min-width: 44px; }
```

```html
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23141413'/%3E%3C/svg%3E">
<div class="sr-only" aria-live="polite" id="ux-status"></div>
<button type="button" data-reset-filters>Reset filters</button>
```

- **State Reset Guard:** On dialog open, store `document.activeElement`, move focus inside, manage `Tab`, and restore focus on `Esc`.
- **Pointer Sheen:** Use `engines/choreo-motion.mjs` (`[data-sheen]`, `[data-spy-link]`, `[data-reveal]`) for unified hover light and scroll-spy.

## Tradeoffs & Failure Modes

- **Over-Disclosure:** Never hide primary CTAs, Add-to-cart buttons, or core nav behind hover menus or collapsed drawers on desktop.
- **Feedback Fatigue:** Use calm inline transitions and one quiet status line rather than loud toast stacks.
- **Focus Trap:** Never write `outline: none` without a higher-contrast `:focus-visible` replacement.

## Related

- [Visual Hierarchy & Frame-Breaking Composition](./visual-hierarchy-composition.md)
- [60fps Performance & Inclusive Accessibility](./performance-accessibility.md)
- [Motion Choreography, Stagger & Living Interfaces](../03-motion-interaction/motion-choreography.md)
