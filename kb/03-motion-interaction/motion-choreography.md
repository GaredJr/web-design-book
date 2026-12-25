---
id: motion-choreography
title: Motion Choreography, Stagger & Living Interfaces
domain: motion-interaction
layer: motion
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1161
requires: [foundation-perf-a11y]
related: [motion-easing-springs, motion-micro-details, eng-modern-css-materials]
status: validated
last_verified: 2026-12-24
---

> **Decision Header**
> - **Use when:** Orchestrating page entrances, scroll reveals, staggered lists, ambient motion, or live animated product previews.
> - **Skip when:** Tuning a single hover transition or static layout spacing (`motion-easing-springs` is cheaper for micro tweaks).
> - **Core thesis:** Choreographed motion sequences attention—leading with the focal statement, pausing briefly for emphasis, and keeping surfaces subtly alive without overwhelming the user.
> - **Key tradeoffs:** Staggered and ambient animations create unmistakable polish, but slow timings (>700ms) or competing loops quickly turn exhausting and hurt usability.
> - **Stop reading if:** You already have the timing structure and only need easing curves or CSS scroll-driven syntax.

# Motion Choreography, Stagger & Living Interfaces

## Core Principles

### Sequence Attention (Never Load Everything Flat)
- **The Headline Beat / Deliberate Stall:** When a hero enters, don't pop headline, subcopy, CTA, and preview onto screen simultaneously—and don't run a robotic uniform `50ms` cascade across everything. Bring the primary headline in first, **pause briefly (`120–180ms`)** so the reader absorbs the thesis, then reveal CTA and supporting preview together.
- **Choreographic Restraint:** Never make a user wait more than `600–850ms` before interactive controls are visible and clickable. Entrance choreography should feel swift and intentional, never like a blocking preloader.

### Subtle Ambient Life Without Chaos
- **Cohesive Feel Engine (`choreo-motion.mjs`):** Mount `mountChoreoMotion()` from `engines/choreo-motion.mjs` for unified page-wide tactility: never-blank `[data-reveal]` observer (`opacity` never trapped at `0`), passive pointer sheen (`--mx`/`--my`), `--page-scroll` / `--band-progress`, and `aria-current="location"` scroll-spy.
- **Anti-Dead-Page Mandate:** Lean JS (`<= 30 KB` gzipped) NEVER means zero motion. Ship at least **2** pure-CSS/WAAPI/lightweight-JS layers: continuous subtle ambient centerpiece life plus scroll choreography or tactile pointer/spring micro-interactions.
- **Animate the Data, Not the Chrome:** Static mocked dashboard screenshots look dead. Subtle, low-frequency motion inside a hero product preview (a gently breathing forecast curve, smoothly updating metric ticks, or subtle specular sheen) makes the product feel real while leaving surrounding navigation completely calm.
- **One Ambient Layer Per Viewport:** Combine at most *one* continuous ambient system (e.g., slow shader drift or subtle chart pulse) with *reactive* scroll/pointer transitions. Two or three unrelated background loops create instant visual noise.

### Combining Multiple Motion Systems Cleanly
- Assign each motion layer a distinct role:
  1. **Ambient (low-amplitude, slow):** atmospheric light or live data pulse.
  2. **Scroll-linked (continuous scrub):** subtle parallax or reveal tied directly to scroll progress.
  3. **State/UI (snappy, immediate):** hover, tab indicators, popovers (`160–220ms`).
- Never let a slow scroll scrub fight a fast state transition on the same element.

## Implementation Patterns

- **Stagger Budget:** Cap sibling list staggers at `35–60ms` per item and clamp total stagger delay at `<= 320ms` (`Math.min(index * 45, 320)ms`) so the 10th card never arrives 2 seconds late.
- **Scroll Trigger Discipline (Never Trap Sections at `opacity: 0`):** Never initialize major below-the-fold sections at `opacity: 0` waiting on JavaScript `IntersectionObserver`—jump-links, fast scrolling, and full-page screenshot audits will render blank lower bands. Prefer `transform`-only subtle lift (`translateY(14px) -> 0` or `opacity: 0.92 -> 1`), or native `@supports (animation-timeline: view())` where un-scrolled/unsupported states stay `opacity: 1`.
- **Kinetic Metric Updates:** When transitioning numeric claims (e.g., `293 MB -> 34 MB`), pair a crisp strikethrough or crossfade with `tabular-nums` count interpolation (`350–450ms`).

## Tradeoffs & Boundaries

- **When to simplify:** High-frequency operational dashboards should skip decorative entrance staggers on data views—users opening a tool ten times a day want instant zero-delay readiness.
- **Accessibility & Performance:** Every entrance and ambient loop must flatten cleanly under `prefers-reduced-motion: reduce` without trapping elements at `opacity: 0`.

## Related

- [Easing, Springs & Tactile Feedback](./easing-springs-tactility.md)
- [60fps Performance & Inclusive Accessibility](../01-foundations/performance-accessibility.md)
- [Modern CSS Motion & Materials](../05-engineering/native/modern-css-motion-and-materials.md)
