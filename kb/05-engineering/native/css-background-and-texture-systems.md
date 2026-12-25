---
id: eng-css-backgrounds
title: CSS Background, Filter & Procedural Texture Systems
domain: engineering
layer: engineering
applies_to: [all]
stack: [native, css, svg-filters, webgl2, webgpu]
budget_tier: standard
tokens_est: 1315
requires: [foundation-color-materiality]
related: [eng-modern-css-materials, eng-native-webgl-shaders, art-direction-color-territories, ref-proverom-tlbonnerud]
status: validated
last_verified: 2026-12-25
---

> **Decision Header**
> - **Use when:** Adding atmospheric gradients, grain, halftone/dither, SVG surface relief, or multi-canvas procedural shader backdrops.
> - **Skip when:** Building dense data tables or dropping unmotivated neon blobs behind copy.
> - **Core thesis:** Climb the lightest tier that delivers physical atmosphere—CSS `in oklab` + grain first, SVG filters for focal relief, single-context WebGL2 blitting for multi-panel previews, and WebGPU only inside lazy-loaded labs.
> - **Key tradeoffs:** Richer atmosphere trades zero-JS simplicity for GPU cost and reduced-motion handling.
> - **Stop reading if:** Basic grain and glass recipes in `modern-css-motion-and-materials.md` suffice.

# CSS Background, Filter & Procedural Texture Systems

## Core Principles

### 1. The 4-Tier Atmosphere Ladder
1. **Pure CSS (`in oklab` + radials + grain):** Zero JS, compositor-fast. Default for horizon washes, vignettes, and banding-free gradients.
2. **Inline SVG Filters:** Vector-safe procedural relief and organic edges with zero bitmap assets—best for focal headlines, clay/chrome accents, and sketch/brush borders.
3. **Single-Context WebGL2→2D Blitter (`glsl-background-blitter`):** Browsers cap active WebGL contexts (~16). Render visible shaders sequentially on **one offscreen WebGL2 context** and blit via `drawImage()` to 2D canvases.
4. **MIT WebGPU Workbenches (`@shader-effects-inc/shaders` + `typegpu`):** Lazy-load `201` effects across `10` categories (`Textures 55`, `Stylize 31`, `Shape Effects 24`, `Distortions 22`, `Interactive 16`, `Shapes 16`, `Adjustments 14`, `Transitions 13`, `Blurs 9`, `Utilities 1`) only in dedicated shader playgrounds.

### 2. Procedural Background Taxonomy (`22` Archetypes)
Distilled across `13` animated and `8` pointer-reactive studies:
- **Atmospheric fields & domain warp:** `5`-octave fBM (`11`) and nested coordinate warping (`1`) for calm oil/silk/cloud motion.
- **Contours & grids:** `fwidth` anti-aliased iso-lines (`1`) and tiled `fract` grids (`8`) for spatial/engineering craft.
- **Water ripples & pointer fields:** Exponential falloff (`8`) + cursor warp (`8`) damped at `lerp 0.12`.
- **Halftone, Bayer dither & ASCII:** `4×4` ordered dither (`1`) and procedural glyph atlas (`1`) for crisp print/terminal texture.
- **Organic grain:** Deterministic hash noise (`8`) kept subtle (`2–5%` opacity behind text).

### 3. SVG Filter Pipelines (`4` Recipes + Tileable Grain)
- **Clay relief (`f-leire`):** `feGaussianBlur` → `feComponentTransfer` → `feDiffuseLighting` + `feSpecularLighting` (`feDistantLight`) → `feBlend`/`feComposite`.
- **Liquid chrome (`f-krom`):** `feGaussianBlur` → `feDiffuseLighting` → `feComponentTransfer` RGB ramp → `feComposite`.
- **Sketch wobble (`f-riss`):** `feTurbulence` → `feDisplacementMap` (`1.5–4px` scale).
- **Dry brush (`f-pensel`):** `feTurbulence` → `feDisplacementMap` → `feColorMatrix` alpha sharpen → `feComposite`.
- **Grain (`--korn`):** `240×240` `fractalNoise`, `baseFrequency: 0.8`, `numOctaves: 2`, `stitchTiles: "stitch"`, `saturate: 0`, opacity `0.03–0.06` in UIs.

## Implementation Patterns

### Domain → Atmosphere Pairing Matrix
| Domain | Recommended | Avoid |
|---|---|---|
| **SaaS / Dev Tools / CLI** | CSS `in oklab` matte + `2–3%` grain; faint `fwidth` contour or `4×4` dither footer | Neon clouds, noisy animated code beds |
| **Editorial / Architecture** | Paper grain, subtle domain warp, halftone/risograph section band | Chrome blobs, scanlines |
| **Hardware / Audio** | Directional studio falloff, `f-leire`/`f-krom` focal marks, damped pointer sheen | Flat CSS pretending to be steel |
| **Creative / WebGL Gallery** | `glsl-background-blitter` (`<= 6` visible), ripples or ASCII studies | Unthrottled offscreen 60fps shaders |
| **Interactive Shader Lab** | Lazy MIT WebGPU workbench | Bundling WebGPU into first paint |

### Retrieval via `kb_forge` & `kb_engine`
```js
kb_forge({ generator: "catalog", kind: "backgrounds", limit: 12 });
kb_forge({ generator: "catalog", kind: "svg-filters" });
kb_forge({ generator: "catalog", kind: "effects", category: "Textures", limit: 12 });
kb_forge({ generator: "background", mood: "calm", animated: true, accent: "#2f6b7a" });
kb_engine({ name: "glsl-background-blitter" });
```

**Blitter guardrails:** Cap DPR at `1.5`, throttle frames `> 30ms` (~33fps), lerp pointer `0.12` under `(hover: hover) and (pointer: fine)`, gate rendering via `IntersectionObserver` + `visibilitychange`, and freeze `prefers-reduced-motion` at a sharp static frame (`t = 8`).

## Tradeoffs & Boundaries

- Reserve live `feTurbulence`/`feDiffuseLighting` filters for compact focal shapes; bake small tileable URIs for full-bleed grain.
- Guarantee `>= 4.5:1` text contrast across every animated shader peak using directional scrims.
- Author clean-room shaders from math archetypes; never copy proprietary shader files or vendor multi-MB bundles.

## Related

- [Modern Native CSS Motion & Material Recipes](./modern-css-motion-and-materials.md)
- [Native WebGL, Canvas & Shaders](./webgl-canvas-and-shaders.md)
- [Color & Surface Territories](../../02-art-direction/color-and-surface-territories.md)
- [Prøverommet — Creative Building Blocks Catalog](../../07-references/proverom-tlbonnerud.md)
