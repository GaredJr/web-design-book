# Generative Craft Engines (v7.5)

Zero-dependency, aesthetic-neutral interactive and rendering engines loaded **on demand** via `kb_engine` (`<= 140` lines each) so flagship sites ship real-medium interactive proof, cohesive page-wide feel, GPU lighting, kinetic scroll choreography, and domain-fit tactile controls without wasting context tokens or reinventing boilerplate.

Quarantined from `router/catalog.json` and `.obsidian/app.json`. Copy or import only the engines matched to the brief's domain during Stage 2 (`stage: "build"`).

| Engine | Best Domain Fit | Role & Built-In Invariants | File |
|---|---|---|---|
| **Choreo Motion** | All multi-section sites, storefronts, editorials, portfolios | Page-wide tactile feel: never-blank `[data-reveal]` observer (`opacity` never trapped at `0`), passive pointer sheen (`--mx`/`--my`), `--page-scroll` / `--band-progress`, and `aria-current="location"` scroll-spy | [choreo-motion.mjs](./choreo-motion.mjs) |
| **Canvas Viz Stage** | Software, CLI, dev tools, telemetry, timelines, interactive data | HiDPI 2D `<canvas>` engine (`dpr <= 2`, `ResizeObserver`, offscreen `IntersectionObserver` + `visibilitychange` sleep, spring-damped pointer scrub, reduced-motion static frame) | [canvas-viz-stage.mjs](./canvas-viz-stage.mjs) |
| **Live DOM Workbench** | SaaS, APIs, developer docs, build tools, dashboards, comparisons | Real clickable/filterable DOM product-proof controller (`Arrow`/Home/End/Enter nav, ARIA `aria-selected`/`hidden`/`aria-live`, sliding `translate3d` indicator) — replaces toy `<svg>` flowcharts | [live-dom-workbench.mjs](./live-dom-workbench.mjs) |
| **WebGL Light Field** | Editorial, brand flagships, portfolios, WebGL stories, hero backdrops | Parameterized GLSL domain-warped fBM caustics, pointer specular drift, scroll uniform & film-grain dither (`dpr <= 2`, offscreen sleep, reduced-motion static frame) | [webgl-light-field.mjs](./webgl-light-field.mjs) |
| **GLSL Background Blitter** | Multi-card galleries, theme/style switchers, multi-band shader backdrops | Single offscreen WebGL2 context blitted to many 2D `<canvas>` elements (`aurora`, `contour`, `ripple`, `grain-mesh`, `halftone`), `dpr <= 1.5`, `>30ms` throttle, pointer lerp `0.12`, offscreen sleep & `t = 8.0` reduced-motion freeze | [glsl-background-blitter.mjs](./glsl-background-blitter.mjs) |
| **Kinetic Scroll Stage** | Multi-chapter editorial, product showcases, studio portfolios | Native-scroll `--stage-progress` & `--item-progress`, bounded `<= 12%` parallax, `clip-path` reveals & sticky chapter tracking (zero wheel hijacking, passive rAF batching) | [kinetic-scroll-stage.mjs](./kinetic-scroll-stage.mjs) |
| **Tactile Spring Controls** | **Hardware, audio, synths, cameras, physical e-commerce ONLY** | Damped spring physics integrator, accessible `role="slider"` rotary dial (`0,5 dB` detents + optional relay click), subtle magnetic pull — do NOT bolt onto software CLIs | [tactile-spring-controls.mjs](./tactile-spring-controls.mjs) |

## Companion Procedural Forge (`tools/design-forge.mjs`)

For zero-WebGL, zero-dependency artifacts — including the v7.5 **`blueprint`** creative-divergence generator (`compositionArchetype`, `typeVoice`, `colorWorld`, `motionGrammar`, `uxPriority`), **curated neutral-dominant OKLCH palettes** with `--harmony` + surface `scheme` + WCAG `>= 4.5:1` dimmed ink tokens (`--ink-dim`, `--ink-dim-inv`), **`layout`** rhythm with `--dock-clearance`, fluid **`type-scale`** (incl. `whisper` & `refined` quiet voices), and inline **`icons`** (plus opt-in workshop generators capped at max 1) — invoke [design-forge.mjs](../tools/design-forge.mjs) directly or via the `kb_forge` MCP tool.
