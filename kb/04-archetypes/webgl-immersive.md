---
id: archetype-webgl-immersive
title: Immersive WebGL & Experimental Experiences
domain: archetypes
layer: archetype
applies_to: [webgl, experimental]
stack: []
budget_tier: standard
tokens_est: 861
requires: [art-direction-axes-brief, foundation-perf-a11y]
related: [eng-native-webgl-shaders, motion-ambient-cursor, ref-active-theory-resn-webgl]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Building an interactive WebGL/Canvas storytelling experience, spatial product exhibition, or expressive experimental microsite.
> - **Skip when:** Building routine SaaS dashboards, standard marketing pages, or forms where 3D adds overhead without narrative value.
> - **Core thesis:** Expressive real-time graphics earn their keep only when locked to 60fps, anchored by razor-sharp HTML typography, and backed by instant progressive entry and reduced-motion fallbacks.
> - **Key tradeoffs:** Full-bleed shaders and camera choreography create unforgettable immersion, but punish poor asset discipline, resize flicker, and low-contrast floating text immediately.
> - **Stop reading if:** You already locked your 3D art direction and need shader/R3F code patterns (`webgl-canvas-and-shaders` or `threejs-and-r3f`).

# Immersive WebGL & Experimental Experiences

## Core Principles

### Target Art-Direction Axis Ranges
| Axis | Recommended Range | Rationale |
|---|---|---|
| Expressiveness ↔ Restraint | `8–10 / 10` | Spatial atmosphere and bespoke interaction lead the identity |
| Motion Temperature | `8–10 / 10` | Continuous ambient life coupled smoothly to scroll & pointer |
| Visual Density | `1–3 / 10` | Full-bleed canvas needs wide quiet breathing room for UI |
| Visual-to-Copy Ratio | `9–10 / 10` | Procedural scene & spatial chapters tell the story |
| Materiality & Texture | `8–10 / 10` | Shaders, volumetric lighting, refraction, film grain |
| Layout Orthodoxy ↔ Experimentation | `7–10 / 10` | Non-linear stages, radial/chapter indices, spatial overlays |

### Category Clichés to Refuse
- **The 6-Second Fake Preloader:** Blocking visitors behind a `0% → 100%` spinner when procedural shaders or progressive assets can render frame 1 immediately.
- **12fps Post-Processing Bloat:** Stacking heavy bloom, SSAO, DOF, and unthrottled pixel ratios (`dpr: 3`) that melt laptop fans.
- **Mystery-Meat Navigation:** Hiding chapter controls or scroll affordances behind cryptic unlabeled dots.

## Implementation Patterns

### Full-Bleed Canvas + HTML Overlay Architecture
- **Stable Viewport Canvas:** Mount the WebGL/Canvas stage `position: fixed; inset: 0` at `100%` edge-to-edge. Place chapter indicators, titles, and inspectors on crisp floating HTML layers so toggling UI never resizes or flickers the WebGL buffer.
- **Typographic Legibility Over Shaders:** Prefer open editorial typography floating directly over the canvas (using soft directional scrims or dark/light ink polarity locks) rather than enclosing every chapter in dark bordered boxes. Always reserve `padding-bottom >= 84px` when a fixed bottom progress HUD is present so chapter actions never overlap the HUD at `1280×800` or `1440×900`.
- **Fluid Camera & Chapter Transitions:** Interpolate camera/shader uniforms smoothly (`0.5–0.9s` cubic ease-in-out) when switching chapters, and cancel automated transitions immediately on user drag or scroll.
- **Mandatory Fallbacks:** Cap `dpr <= 2`, pause `rAF` on `document.hidden`, detect WebGL failure gracefully, and provide a calm static composition under `prefers-reduced-motion: reduce`.

## Related

- [Native WebGL, Canvas & Shaders](../05-engineering/native/webgl-canvas-and-shaders.md)
- [Three.js & React Three Fiber](../05-engineering/stack/threejs-and-r3f.md)
- [Active Theory & Resn Storytelling Reference](../07-references/active-theory-resn-webgl-storytelling.md)
