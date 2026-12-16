---
id: eng-modern-css-materials
title: Modern Native CSS Motion & Material Recipes
domain: engineering
layer: engineering
applies_to: [all]
stack: [native, css]
budget_tier: standard
tokens_est: 1011
requires: [foundation-color-materiality, foundation-perf-a11y]
related: [eng-native-vs-library, motion-easing-springs]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Implementing film grain, OKLCH horizon gradients, specular frosted glass, or native scroll-driven motion without adding JS dependencies.
> - **Skip when:** Authoring conceptual art direction (`art-direction-axes-brief`) or using GSAP/Three.js shaders.
> - **Core thesis:** Modern native CSS (`OKLCH`, inline SVG noise, directional specular rims, `@starting-style`, `animation-timeline`) delivers tactile materiality and fluid motion at zero JS cost.
> - **Key tradeoffs:** Native scroll-driven timelines and `@starting-style` simplify code dramatically, but require `@supports` and `prefers-reduced-motion` progressive fallbacks.
> - **Stop reading if:** You only need the conceptual rules in `color-surfaces-materiality` and don't need CSS snippets.

# Modern Native CSS Motion & Material Recipes

## Core Principles

Native CSS handles atmospheric surface finish, optical glass refraction cues, entry/exit transitions, and basic scroll reveals cleanly on the compositor thread. Pair every material layer with subtle opacity discipline (`2%–5%` grain, restrained blur) so texture supports legibility instead of clouding it.

## Implementation Patterns

### 1. Subtle Monochrome Film Grain Overlay (Zero Image Assets)
Eliminates flat digital gradients and 8-bit color banding using an inline SVG `feTurbulence` data URI:
```css
.grain-surface {
  position: relative;
  isolation: isolate;
}
.grain-surface::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.035;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
```

### 2. Atmospheric Horizon Wash (Parameterized OKLCH)
Grounds dark or light surfaces without centered neon AI blobs—calibrate hues and temperatures to each brief rather than reusing one signature amber/navy pairing:
```css
/* Define --wash-color, --surface-top, and --surface-bottom per brief */
.horizon-backdrop {
  background:
    radial-gradient(120% 75% at 50% 105%, var(--wash-color, oklch(0.62 0.14 230 / 0.28)), transparent 65%),
    linear-gradient(180deg, var(--surface-top, oklch(0.14 0.01 250)) 0%, var(--surface-bottom, oklch(0.10 0.01 250)) 100%);
}
```

### 3. Specular Frosted Glass Panel
Pairs blur + saturation with a directional top-edge highlight so glass catches light cleanly:
```css
.specular-glass {
  background: oklch(0.98 0 0 / 0.08);
  backdrop-filter: blur(18px) saturate(140%);
  border: 1px solid oklch(1 0 0 / 0.14);
  box-shadow:
    inset 0 1px 0 oklch(1 0 0 / 0.28),
    0 18px 40px -16px oklch(0 0 0 / 0.45);
}
```

### 4. Progressive CSS Scroll Reveal (With Reduced-Motion Guard)
```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .scroll-reveal {
      animation: rise-in linear both;
      animation-timeline: view();
      animation-range: entry 5% cover 28%;
    }
  }
}
@keyframes rise-in {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
```

## Tradeoffs & Boundaries

- **When to simplify:** Remove `mix-blend-mode: overlay` and `backdrop-filter` on scrolling data tables where overdraw hurts frame pacing on integrated GPUs.
- **Browser Fallback:** Always ensure `.scroll-reveal` defaults to `opacity: 1` outside the `@supports (animation-timeline: view())` block so unsupported browsers never leave content invisible.
- **Optional Starter Primitives:** For aesthetic-neutral `@layer craft-base` CSS tokens and `.craft-grain` / `prefers-reduced-motion` helpers, see `primitives/craft-base.css` at the repo root.

## Related

- [Color Systems, Surfaces & Tactile Materiality](../../01-foundations/color-surfaces-materiality.md)
- [Native vs. Library Selection Matrix](./native-vs-library-matrix.md)
