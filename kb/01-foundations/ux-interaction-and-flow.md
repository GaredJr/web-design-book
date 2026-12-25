---
id: foundation-ux-flow
title: "UX Interaction, Affordances & Calm Flow"
domain: foundations
layer: foundation
applies_to: [all]
stack: [native, css, js]
budget_tier: standard
tokens_est: 1135
requires: []
related:
  - foundation-hierarchy-composition
  - foundation-perf-a11y
  - motion-choreography
status: validated
last_verified: 2026-12-25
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
- **Crisp Focus & Escape Dismissal:** Style `:focus-visible` with a visible `>= 2px` outline (`>= 3:1` contrast) on every interactive element. Support `Esc` and click-outside dismissal on overlays, returning focus to the trigger.
- **Predictable Targets & Rhythm:** Maintain `>= 44px` minimum touch targets on mobile, `scroll-margin-top` matching sticky headers, `Arrow` navigation in tablists/lists, and `55–68ch` reading measure.

### Cognitive Breathing Room & Restraint
- **One Primary Job Per Viewport:** Give each screen one unmistakable focal point or primary action rather than competing widgets, toolbars, and banners.
- **Progressive Disclosure:** Tuck secondary sliders, filters, and advanced options behind calm popovers or collapsible rows instead of crowding the top bar.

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
