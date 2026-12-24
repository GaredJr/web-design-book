# Generative Craft Engines (v7.0)

Zero-dependency, aesthetic-neutral interactive and rendering engines loaded **on demand** via `kb_engine` (`<= 145` lines each) so flagship sites ship real-medium interactive proof, GPU lighting, kinetic scroll choreography, and domain-fit tactile controls without wasting context tokens or reinventing boilerplate.

Quarantined from `router/catalog.json` and `.obsidian/app.json`. Copy or import only the engines matched to the brief's domain during Stage 2 (`stage: "build"`).

| Engine | Best Domain Fit | Role & Built-In Invariants | File |
|---|---|---|---|
| **Canvas Viz Stage** | Software, CLI, dev tools, telemetry, timelines, interactive data | HiDPI 2D `<canvas>` engine (`dpr <= 2`, `ResizeObserver`, offscreen `IntersectionObserver` + `visibilitychange` sleep, spring-damped pointer scrub, reduced-motion static frame) | [canvas-viz-stage.mjs](./canvas-viz-stage.mjs) |
| **Live DOM Workbench** | SaaS, APIs, developer docs, build tools, dashboards, comparisons | Real clickable/filterable DOM product-proof controller (`Arrow`/Home/End/Enter nav, ARIA `aria-selected`/`hidden`/`aria-live`, sliding `translate3d` indicator) — replaces toy `<svg>` flowcharts | [live-dom-workbench.mjs](./live-dom-workbench.mjs) |
| **WebGL Light Field** | Editorial, brand flagships, portfolios, WebGL stories, hero backdrops | Parameterized GLSL domain-warped fBM caustics, pointer specular drift, scroll uniform & film-grain dither (`dpr <= 2`, offscreen sleep, reduced-motion static frame) | [webgl-light-field.mjs](./webgl-light-field.mjs) |
| **Kinetic Scroll Stage** | Multi-chapter editorial, product showcases, studio portfolios | Native-scroll `--stage-progress` & `--item-progress`, bounded `<= 12%` parallax, `clip-path` reveals & sticky chapter tracking (zero wheel hijacking, passive rAF batching) | [kinetic-scroll-stage.mjs](./kinetic-scroll-stage.mjs) |
| **Tactile Spring Controls** | **Hardware, audio, synths, cameras, physical e-commerce ONLY** | Damped spring physics integrator, accessible `role="slider"` rotary dial (`0,5 dB` detents + optional relay click), subtle magnetic pull — do NOT bolt onto software CLIs | [tactile-spring-controls.mjs](./tactile-spring-controls.mjs) |

## Companion Procedural Forge (`tools/design-forge.mjs`)

For zero-WebGL, zero-dependency artifacts — including the v7.0 **`blueprint`** creative-divergence generator, **6-stop OKLCH palettes** with surface `scheme` + WCAG `>= 4.5:1` dimmed ink tokens (`--ink-dim`, `--ink-dim-inv`), **`layout`** rhythm with `--dock-clearance`, fluid **`type-scale`**, and inline **`icons`** (plus opt-in workshop generators capped at max 1) — invoke [design-forge.mjs](../tools/design-forge.mjs) directly or via the `kb_forge` MCP tool.
