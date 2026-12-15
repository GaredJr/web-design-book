---
id: eng-native-vs-library
title: Native Web APIs vs. Library Selection Matrix
domain: engineering
layer: engineering
applies_to: [all]
stack: [native, css, react, nextjs, astro, tailwind, motion, gsap, lenis, threejs, r3f]
budget_tier: standard
tokens_est: 897
requires: []
related: [eng-modern-css-materials, foundation-perf-a11y, motion-choreography]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Choosing the frontend architecture, CSS strategy, animation runtime, or 3D stack at the start of a project.
> - **Skip when:** Working inside a codebase with locked dependencies and looking only for CSS recipes (`eng-modern-css-materials`).
> - **Core thesis:** Default to HTML, modern CSS, and native browser APIs; introduce libraries only when physics continuity, complex timelines, or 3D scenes genuinely earn the bundle cost.
> - **Key tradeoffs:** Native APIs yield near-zero bundle weight and effortless 60fps compositor performance, whereas specialized libraries solve cross-DOM layout morphs and intricate choreography faster.
> - **Stop reading if:** You only need the decision matrix (`## Core Principles`) rather than integration caveats.

# Native Web APIs vs. Library Selection Matrix

## Core Principles

Technology choices must follow project requirements—never habit. A sharp editorial landing page needs zero React state hydration, and a dashboard needs zero Lenis smooth-scrolling.

### Animation, Scroll & Rendering Decision Matrix

| Capability Needed | Use Native Web First | Upgrade to Library When... |
|---|---|---|
| **Hover, focus, drawers, popovers** | CSS transitions + `@starting-style` + `popover` API | React state unmounts require spring-driven exit choreography (`Motion`) |
| **Scroll-linked parallax & progress** | CSS `animation-timeline: view()` / `scroll()` | Complex multi-target pinned timelines or SVG morph scrubbing (`GSAP ScrollTrigger`) |
| **Shared-element layout morphs** | View Transitions API (`document.startViewTransition`) | Interactive gesture-driven springs or dynamic list reordering (`Motion layout`) |
| **Smooth inertial page scroll** | Native CSS/browser scroll (respects accessibility & trackpads) | Expressive editorial/WebGL narrative where custom scroll damping unifies shaders (`Lenis`) |
| **Interactive 3D & fluid shaders** | CSS 3D perspective + lightweight Canvas 2D / raw WebGL quad | Real 3D camera choreography, PBR materials, or scene graphs (`Three.js` / `R3F`) |

### Framework Selection Gate
- **Vanilla HTML/CSS/JS or Astro:** Default choice for portfolios, editorial sites, and marketing pages—maximal load speed, zero hydration jank, clean View Transitions.
- **React / Next.js:** Choose for stateful web apps, interactive dashboards, complex configurators, or R3F 3D apps.
- **Tailwind CSS:** Ideal when paired with custom CSS design tokens (`@theme` / CSS variables) for typography, OKLCH surfaces, and easing—never let utility defaults dictate generic rounded-card aesthetics.

## Implementation Patterns

- **Avoid Competing Timelines:** Never run CSS `transition`, Motion springs, and GSAP tweens simultaneously on the same DOM transform property. Assign one owner per element.
- **Lenis + Native Scroll Caution:** Never enable inertial smooth-scrolling inside dense SaaS apps or dashboards—it breaks `Cmd+F` feel, nested scroll containers, and operator speed.
- **R3F Frame Discipline:** Use `frameloop="demand"` whenever a 3D scene only updates on user interaction or camera movement, switching to continuous `always` only for active ambient shaders.

## Tradeoffs & Boundaries

- **Bundle Budget Check:** If an animation library exceeds the total JavaScript weight of the rest of a marketing page just to fade in headings, rip it out and use native CSS + `IntersectionObserver`.

## Related

- [Modern CSS Motion & Materials](./modern-css-motion-and-materials.md)
- [60fps Performance & Inclusive Accessibility](../../01-foundations/performance-accessibility.md)
