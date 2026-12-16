---
id: eng-native-webgl-shaders
title: Native WebGL, Canvas 2D & Procedural Shaders
domain: engineering
layer: engineering
applies_to: [webgl, experimental, marketing, portfolio]
stack: [native, webgl, canvas, glsl]
budget_tier: standard
tokens_est: 985
requires: [foundation-perf-a11y]
related: [archetype-webgl-immersive, motion-ambient-cursor, eng-stack-three-r3f]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Rendering procedural fluid gradients, topographic waves, grain fields, or full-bleed atmospheric canvases without pulling in Three.js.
> - **Skip when:** Building standard DOM/CSS UI or full 3D mesh scenes requiring PBR lighting and OrbitControls (`threejs-and-r3f`).
> - **Core thesis:** A full-screen quad fragment shader or disciplined Canvas 2D loop delivers rich organic materiality in under 3KB of zero-dependency JS at a locked 60fps.
> - **Key tradeoffs:** Raw WebGL avoids library bundle weight and shader compilation overhead, but leaves matrix math, multi-mesh culling, and post-processing pipelines to you.
> - **Stop reading if:** You only need performance caps (`dpr <= 2`, pause rules) and already know WebGL/Canvas setup.

# Native WebGL, Canvas 2D & Procedural Shaders

## Core Principles

- **Choose the Lightest Surface:** If you only need smooth topographic lines, particle ribbons, or atmospheric light washes, Canvas 2D or a single 2-triangle WebGL2 full-screen quad beats shipping a 150KB+ 3D engine.
- **Pixel Budget Discipline:** Clamp `const dpr = Math.min(window.devicePixelRatio || 1, 2);` (or `1.5` for heavy fragment noise on large screens). Rendering a 4K retina fragment shader at `dpr = 3` multiplies pixel work by `2.25x` for invisible detail.
- **Zero-Freeze Lifecycle:** Pause `requestAnimationFrame` whenever `IntersectionObserver` reports off-screen OR `document.hidden` is true, listen for `webglcontextlost`, and keep a CSS horizon/gradient backdrop underneath so frame 1 is never blank.

## Implementation Patterns

```js
// Minimal 60fps DPR-clamped canvas lifecycle with reduced-motion & visibility pause
export function mountAmbientCanvas(canvas, drawFrame) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d', { alpha: true });
  let rafId = 0;
  let visible = true;
  let pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tick(time) {
    if (!visible || document.hidden) return;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    drawFrame(ctx, time * 0.001, pointer);
    if (!prefersReduced) rafId = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(() => { resize(); if (prefersReduced) tick(0); });
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !prefersReduced) rafId = requestAnimationFrame(tick);
    else cancelAnimationFrame(rafId);
  });

  ro.observe(canvas);
  io.observe(canvas);
  resize();
  if (prefersReduced) drawFrame(ctx, 0, pointer);
  else rafId = requestAnimationFrame(tick);

  return () => { cancelAnimationFrame(rafId); ro.disconnect(); io.disconnect(); };
}
```

## Tradeoffs & Boundaries

- **When to upgrade:** Switch to [Three.js & React Three Fiber](../stack/threejs-and-r3f.md) when you need 3D cameras, GLTF models, raycasting, or multi-object scene graphs.
- **Shader Restraint:** Keep fragment FBM loops bounded (`<= 4` octaves paired with `dpr <= 2.0` sustains ~60fps+ comfortably, whereas 6+ octaves at full retina scaling degrade laptop GPUs) and avoid per-frame `texImage2D` uploads. Always mount a CSS atmospheric gradient on `body` behind `<canvas>` so `prefers-reduced-motion` or `webglcontextlost` never exposes a blank frame.

## Related

- [Immersive WebGL & Experimental Experiences](../../04-archetypes/webgl-immersive.md)
- [Three.js & React Three Fiber](../stack/threejs-and-r3f.md)
- [60fps Performance & Inclusive Accessibility](../../01-foundations/performance-accessibility.md)
