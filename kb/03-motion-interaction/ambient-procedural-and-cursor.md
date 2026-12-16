---
id: motion-ambient-cursor
title: Continuous Ambient Motion & Cursor-Responsive Craft
domain: motion-interaction
layer: motion
applies_to: [marketing, portfolio, experimental, webgl]
stack: [native, css, webgl]
budget_tier: standard
tokens_est: 861
requires: [foundation-perf-a11y]
related: [motion-choreography, eng-native-webgl-shaders, anti-pattern-ai-slop]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Adding subtle living background motion, localized optical/cursor reveals, or bounded pointer parallax to heroes and interactive showcases.
> - **Skip when:** Building dense data workspaces or mobile-first utility flows where continuous motion distracts focus.
> - **Core thesis:** Ambient and pointer-driven motion should make a surface feel quietly alive—like natural light or water—never hijacking the cursor or sprinkling random particles over readable copy.
> - **Key tradeoffs:** Continuous subtle shaders and pointer tracking create rich atmospheric presence, but burn battery and drop frames if not strictly bounded and paused when hidden.
> - **Stop reading if:** You already decided the ambient mechanic and need WebGL/Canvas implementation code (`webgl-canvas-and-shaders`).

# Continuous Ambient Motion & Cursor-Responsive Craft

## Core Principles

### Subtle Living Atmosphere vs. Visual Noise
- **Low Amplitude, Slow Cadence:** Effective ambient motion operates near the threshold of calm awareness—a gently drifting horizon light, slow topographic wave contour, or living telemetry sparkline. Fast jittering loops compete directly with reading.
- **Single Ambient Focal Plane:** Limit continuous motion to **one** cohesive plane per viewport. Never layer floating particles *over* animated charts *over* pulsing badges.

### Cursor-Responsive Craft Without Gimmicks
- **Keep the Native Cursor Sacred:** Avoid hiding the OS cursor behind laggy custom SVG cursors across normal text/UI. Use native pointer states (`pointer`, `text`, `grab`) and reserve custom pointer-coupled elements for specific interactive canvases (e.g., a localized frosted optical lens or floating project-preview thumbnail on hover).
- **Bounded Magnetic & 3D Tilt Ranges:**
  - *Magnetic button nudge:* Clamp displacement to **`<= 4–6px`** and spring back smoothly (`220ms`) on `mouseleave`—never chase the pointer wildly across the header.
  - *Hero 3D card/preview tilt:* Clamp `rotateX`/`rotateY` to **`<= 4–5deg`** with smooth `lerp` damping so fast mouse sweeps feel weighty rather than twitchy.

## Implementation Patterns

- **Pointer Media Guard:** Wrap cursor-tracking listeners inside `window.matchMedia('(hover: hover) and (pointer: fine)')` so touchscreens and styluses never get stuck with stale hover/tilt transforms.
- **Off-Screen & Background Tab Sleep:** Combine `IntersectionObserver` (pause ambient loops when hero scrolls off-screen) with `document.addEventListener('visibilitychange', ...)` so idle tabs consume `0%` GPU.
- **CSS Custom Property Pointer Bridge:** Update `--mx` / `--my` (`0..1` normalized) inside a single `requestAnimationFrame`-throttled `pointermove` handler to drive subtle radial sheen or parallax without triggering React re-renders.

## Tradeoffs & Boundaries

- **When to simplify:** Disable continuous background shaders and pointer tilt inside operational dashboards, checkout forms, and whenever `prefers-reduced-motion: reduce` is active.
- **Performance:** Keep pointer-driven transforms strictly on `transform` and `opacity` (or WebGL uniforms); never update `top`/`left` or `box-shadow` blur radius on `pointermove`.

## Related

- [Motion Choreography & Pacing](./motion-choreography.md)
- [Native WebGL, Canvas & Shaders](../05-engineering/native/webgl-canvas-and-shaders.md)
- [Gen-1 & Gen-2 AI Slop Anti-Patterns](../06-anti-patterns/gen1-gen2-ai-slop.md)
