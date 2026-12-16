---
id: eng-stack-three-r3f
title: Three.js & React Three Fiber (R3F) Craft Patterns
domain: engineering
layer: engineering
applies_to: [webgl, experimental, portfolio, ecommerce]
stack: [threejs, r3f]
budget_tier: standard
tokens_est: 775
requires: [foundation-perf-a11y, eng-native-webgl-shaders]
related: [archetype-webgl-immersive, ref-active-theory-resn-webgl]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Building interactive 3D scenes, spatial product showcases, or shader-driven worlds with Three.js or React Three Fiber.
> - **Skip when:** A 2D canvas, CSS 3D transform, or lightweight single-quad shader suffices (`webgl-canvas-and-shaders`).
> - **Core thesis:** Great R3F apps mount one full-bleed `dpr={[1, 2]}` canvas under floating HTML overlays, interpolate cameras smoothly with immediate user-drag cancellation, and strictly budget GPU passes for 60fps.
> - **Key tradeoffs:** R3F integrates declarative React UI with Three.js cleanly, but triggers costly re-renders or memory leaks if per-frame mutations touch React state or skip disposal.
> - **Stop reading if:** You already have your `<Canvas>` architecture, smooth camera flight, and `frameloop` budget set.

# Three.js & React Three Fiber (R3F) Craft Patterns

## Core Principles

- **Full-Bleed Canvas, Zero Resize Flicker:** Keep `<Canvas dpr={[1, 2]}>` `position: fixed; inset: 0` at `100%` viewport size. Mount navigation, inspectors, and chapter controls on floating HTML glass islands (`pointer-events-auto`) so toggling panels never resizes the WebGL drawing buffer.
- **Smooth Camera Flights (Zero Teleports):** Never snap `camera.position` or OrbitControls `target` instantaneously on preset clicks. Interpolate both position and target over `0.45–0.95s` with cubic ease-in-out inside `useFrame`, and cancel the automated flight immediately on `pointerdown` / `wheel` so user input always wins.
- **Demand vs. Continuous Rendering:** Use `frameloop="demand"` (calling `invalidate()` on pointer/camera controls) for product configurators and spatial maps; reserve `frameloop="always"` strictly for active ambient shaders, pausing automatically under `document.hidden` and `prefers-reduced-motion: reduce`.

## Implementation Patterns

```tsx
// Smooth cubic camera transition cancelled immediately on user interaction
useFrame((_, delta) => {
  if (!flight.active) return;
  flight.t = Math.min(1, flight.t + delta / flight.duration);
  const k = flight.t < 0.5
    ? 4 * flight.t ** 3
    : 1 - Math.pow(-2 * flight.t + 2, 3) / 2;
  camera.position.lerpVectors(flight.fromPos, flight.toPos, k);
  controlsRef.current?.target.lerpVectors(flight.fromTarget, flight.toTarget, k);
  controlsRef.current?.update();
  if (flight.t >= 1) flight.active = false;
});
```

- **Memory & GPU Discipline:** Dispose procedural geometries/materials/textures on unmount, keep post-processing to at most 1–2 lightweight passes (avoid heavy multi-pass bloom + DOF stacks on laptops), and wrap `<Canvas>` in an ErrorBoundary with a crisp CSS gradient/image fallback.

## Tradeoffs & Boundaries

- **React Isolation:** Mutate meshes/uniforms directly via `ref.current` inside `useFrame`—never `setState` inside `useFrame`.

## Related

- [Immersive WebGL & Experimental Experiences](../../04-archetypes/webgl-immersive.md)
- [Native WebGL, Canvas & Shaders](../native/webgl-canvas-and-shaders.md)
- [Active Theory & Resn Storytelling Reference](../../07-references/active-theory-resn-webgl-storytelling.md)
