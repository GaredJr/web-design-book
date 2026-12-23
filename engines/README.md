# Generative Craft Engines (v4.0)

Zero-dependency, aesthetic-neutral interactive and shader engines loaded **on demand** via `kb_engine` (`833–1,388` tokens each, `<= 140` lines) so flagship sites achieve real GPU lighting, kinetic scroll choreography, and tactile spring physics without wasting context tokens or reinventing boilerplate.

Quarantined from `router/catalog.json` and `.obsidian/app.json`. Copy or import only the engine selected during Stage 2 (`stage: "build"`).

| Engine | Role | Built-In Invariants | File |
|---|---|---|---|
| **WebGL Light Field** | Parameterized GLSL domain-warped fBM caustics, pointer specular drift, scroll uniform & film-grain dither | `dpr <= 2`, `ResizeObserver`, offscreen `IntersectionObserver` + `visibilitychange` sleep, reduced-motion single static frame | [webgl-light-field.mjs](./webgl-light-field.mjs) |
| **Kinetic Scroll Stage** | Native-scroll `--stage-progress` & `--item-progress`, bounded `<= 12%` parallax, `clip-path` reveals & sticky chapter tracking | Zero wheel hijacking, passive rAF batching, instant readable collapse under `prefers-reduced-motion` | [kinetic-scroll-stage.mjs](./kinetic-scroll-stage.mjs) |
| **Tactile Spring Controls** | Damped spring physics integrator, accessible `role="slider"` rotary dial (`0,5 dB` detents + optional relay click), subtle magnetic pull | Zero layout thrash (`translate3d`), automatic disable on `(pointer: coarse)` and `prefers-reduced-motion` | [tactile-spring-controls.mjs](./tactile-spring-controls.mjs) |

## Companion Procedural Forge (`tools/design-forge.mjs`)

For zero-WebGL, zero-dependency static visual artifacts (6-stop OKLCH palettes with automatic WCAG `>= 4.5:1` verification, interactive isometric SVG stack stages, 3D extruded pixel-block monument wordmarks, and deterministic CSS `color-mix()` mosaic paper cards), invoke [design-forge.mjs](../tools/design-forge.mjs) directly or via the `kb_forge` MCP tool.
