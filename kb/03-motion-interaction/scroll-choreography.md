---
id: motion-scroll-choreography
title: Scroll-Driven Choreography & Narrative Pacing
domain: motion-interaction
layer: motion
applies_to: [marketing, portfolio, ecommerce, experimental, webgl]
stack: [native, css, gsap, lenis]
budget_tier: standard
tokens_est: 828
requires: [foundation-perf-a11y]
related: [motion-choreography, eng-stack-gsap-lenis, eng-modern-css-materials]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Coupling section reveals, sticky chapter sequences, parallax depth, or shader progress directly to vertical scroll.
> - **Skip when:** Building an operational SaaS dashboard or isolated micro-interaction where scroll animations slow task flow.
> - **Core thesis:** Great scroll choreography rewards user agency with continuous, proportional visual response—never hijacking wheel inertia or locking visitors inside slow animations.
> - **Key tradeoffs:** Scroll-linked pinning and scrub timelines create cinematic storytelling on editorial sites, but easily break sticky offsets, keyboard jumping, and mobile touch ergonomics if overused.
> - **Stop reading if:** You already chose your scroll narrative structure and only need GSAP/Lenis or CSS `animation-timeline` syntax.

# Scroll-Driven Choreography & Narrative Pacing

## Core Principles

### Proportional Agency Over Scroll-Jacking
- **Never Hijack Native Scroll Geometry:** Forcing discrete "one wheel tick = jump whole screen" locks or rewriting scrollbar physics aggressively irritates trackpad and keyboard (`Space` / `PageDown`) users.
- **Scrub vs. Trigger:**
  - Use **scrubbed motion** (`animation-timeline: view()` or GSAP `scrub`) for continuous spatial shifts—parallax layers, progress indicators, subtle scale/clip expansions, and 3D camera progress.
  - Use **triggered one-shot entrances** (`IntersectionObserver` / `once: true`) for headlines and readable copy so text arrives cleanly and stays legible if the user scrolls back up.

### Pacing Sticky Narrative Chapters
- **Sticky Stage Rule:** Pinning a visual stage (`position: sticky; top: 0; height: 100svh`) beside scrolling editorial chapters works best for **3–4 chapters max**. Give each chapter generous scroll runway (`>= 60vh`) so transitions never feel frantic.
- **Depth Parallax Bounds:** Keep opposing background/foreground parallax deltas restrained (`±6%` to `±14%` translateY). Extreme parallax offsets detach captions from their images and induce motion fatigue.

## Implementation Patterns

- **Native First (`animation-timeline: view()`):** Prefer CSS Scroll-Driven Animations for section progress bars, parallax `translate3d`, and `clip-path` image reveals—they run off the main thread at full refresh rate (`~4.3ms` p95 frame time across 12 parallax stages in testing) with zero JS listeners.
- **Sticky + `overflow: clip`:** Never set `overflow: hidden` on ancestors of `position: sticky` elements (it silently breaks pinning); use `overflow-x: clip` instead.
- **Mobile Parity:** On narrow viewports (`<= 768px`), unpin side-by-side sticky stages into clean vertical chapters with subtle `opacity`/`translateY` reveals rather than cramped split pins.

## Tradeoffs & Boundaries

- **When to simplify:** Skip scroll-scrubbing on dense text documentation, pricing tables, and dashboards—instant native scrolling wins.
- **Accessibility:** Under `prefers-reduced-motion: reduce`, disable parallax and pinning transformations completely so every chapter stacks cleanly with `opacity: 1`.

## Related

- [Motion Choreography & Pacing](./motion-choreography.md)
- [GSAP & Lenis Scroll Integration](../05-engineering/stack/gsap-and-lenis.md)
- [Locomotive Editorial Scroll Reference](../07-references/locomotive-editorial-scroll.md)
