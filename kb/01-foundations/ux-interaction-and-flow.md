---
id: foundation-ux-flow
title: "UX Interaction, Affordances & Calm Flow"
domain: foundations
layer: foundation
applies_to: [all]
stack: [native, css, js]
budget_tier: standard
tokens_est: 1464
requires: []
related:
  - foundation-hierarchy-composition
  - foundation-perf-a11y
  - motion-choreography
status: validated
last_verified: 2026-12-26
---

> **Decision Header**
> - **Use when:** Designing navigation, interactive controls, filters, drawers, forms, storefronts, dashboards, or any multi-section page users actually operate.
> - **Skip when:** Auditing isolated shader math or raw typography ratios without interactive controls.
> - **Core thesis:** Craft feels effortless when every control works, every action gives calm instant feedback, and each viewport serves one clear job without cognitive clutter.
> - **Key tradeoffs:** Progressive disclosure keeps interfaces quiet and focused, but hiding primary actions behind nested menus adds friction for repeat users.
> - **Stop reading if:** You only need the interaction invariants and not the CSS/ARIA reference patterns below.

# UX Interaction, Affordances & Calm Flow

## Core Principles

### Zero Dead Controls & Honest Affordances
- **Every Control Works or Vanishes:** Never ship decorative `<a href="#">` links, fake search inputs, or non-functional filter pills. Remove placeholder controls until wired.
- **Visual Honesty:** Interactive triggers look clearly clickable via consistent hover lift, underline, or tonal shift. Static metadata tags never mimic button borders or cursor styles.
- **Clear Icon Labels:** Pair icon-only actions with descriptive `aria-label` attributes and hover tooltips or visible short labels when space allows.

### Immediate Feedback & Calm Micro-States
- **Confirm Every Action:** Filters, search, toggles, copy buttons, cart updates, and form submits respond immediately (`< 100ms`) with a crisp visual shift plus a polite `aria-live="polite"` status message.
- **Design Empty & Reset States:** When filters or search match zero items, explain why briefly and provide a one-click reset button instead of a blank void.
- **Bulletproof Hidden Surfaces:** Define `[hidden] { display: none !important; }` globally so `display: flex` or `display: grid` utility classes never leak closed drawers, popovers, or modals open.

### Effortless Wayfinding & Keyboard Flow
- **Active Scroll-Spy:** Keep navigation links synchronized with the active section via `aria-current="location"` (handled cleanly by `engines/choreo-motion.mjs`).
- **320px-Safe Floating Chrome & Smart Auto-Tuck:** Constrain fixed floating docks (`width: min(calc(100% - 1rem), ...)`), hide dock icons before shrinking labels below `13px`, auto-tuck on sustained downward scroll (`data-auto-dock`), and immediately reveal on upward scroll or `:focus-within` (never hide focused controls).
- **Crisp Focus & Escape Dismissal:** Style `:focus-visible` with a visible `>= 2px` outline (`>= 3:1` contrast) on every interactive element. Support `Esc` and click-outside dismissal on overlays, returning focus to the trigger.
- **Predictable Targets & Rhythm:** Maintain `>= 44px` minimum touch targets on mobile, `scroll-margin-top` matching sticky headers + `--dock-clearance`, `Arrow` navigation in tablists/lists, labeled `<input type="range">` controls, clipboard copy fallbacks (`textarea.select()` + `execCommand('copy')`), and `55–68ch` reading measure.

### Cognitive Breathing Room & Restraint
- **Dual-Visitor Hero & Eyebrows:** Give evaluators a direct proof link and returning users a direct setup link; drop repeated version eyebrows.
- **Single-Source Metric Math:** Derive totals, percentages (`100 * (1 - selected / baseline)`), linear bar widths, and CLI strings from one state object; keep comparison rows stable.
- **Clean 2-Up Paired Evidence:** Show real matched before/after renders side-by-side (`Without` vs `With`, minimal score delta, `<div role="dialog">` lightbox, mobile toggle `<= 680px`). Skip range-slider widgets and brief walls; distinguish eval scores from live perf and context savings.
- **Native Reduced Motion (No Navbar Pause Slop):** Honor `prefers-reduced-motion: reduce` via `<picture>` still fallbacks and `@media`. Reserve pause buttons for full-screen autoplay video—never clutter navbars with `Pause motion` toggles.
- **Edge-Cached Live Badges:** Render initial counts in HTML; refresh via same-origin cached endpoint (`/api/stars`, 1h TTL, fallback) instead of unauthenticated client `api.github.com` fetches.
- **Preview-Before-Apply Setup:** Separate prerequisites from runtime deps; show dry-run preview before apply.

## Implementation Patterns

```css
[hidden] {
  display: none !important;
}

:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

[id] {
  scroll-margin-top: calc(var(--nav-h, 72px) + 1.5rem);
}

button, [role="button"], .nav-link {
  min-height: 44px;
}
```

```html
<div class="sr-only" aria-live="polite" id="ux-status"></div>
<button type="button" data-reset-filters>Reset filters</button>
```

- **State Reset Guard:** Whenever a drawer/modal opens, store `document.activeElement`, move focus inside the dialog, trap or manage `Tab`, and restore focus on `Esc` close.
- **Pointer Sheen & Quiet Tactility:** Use `engines/choreo-motion.mjs` (`[data-sheen]`, `[data-spy-link]`, `[data-reveal]`) so hover light, scroll progress, and section wayfinding feel unified across the whole page.

## Tradeoffs & Failure Modes

- **Over-Disclosure vs. Clutter:** Never hide primary CTAs, checkout buttons, or core navigation behind hover-only menus or collapsed drawers on desktop.
- **Feedback Fatigue:** Use calm inline transitions and one quiet status line rather than loud toast stacks that cover content.
- **Focus Suppression Trap:** Never write `outline: none` without a higher-contrast `:focus-visible` replacement.

## Related

- [Visual Hierarchy & Frame-Breaking Composition](./visual-hierarchy-composition.md)
- [60fps Performance & Inclusive Accessibility](./performance-accessibility.md)
- [Motion Choreography, Stagger & Living Interfaces](../03-motion-interaction/motion-choreography.md)
