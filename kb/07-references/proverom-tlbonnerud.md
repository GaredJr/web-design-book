---
id: ref-proverom-tlbonnerud
title: Prøverommet — Creative Building Blocks & Remix Catalog
domain: references
layer: reference
applies_to: [portfolio-studio, marketing-product-landing, webgl-immersive, saas-dashboard]
stack: [vanilla-css, svg-filters, webgl2, webgpu]
budget_tier: standard
tokens_est: 1360
requires: []
related: [art-direction-color-territories, eng-css-backgrounds, eng-stack-tailwind, motion-real-demos]
local_media: .local/references/proverom-tlbonnerud/
status: validated
last_verified: 2026-12-25
---

> **Decision Header**
> - **Use when:** Finding reusable creative ingredients—palettes, surface styles, SVG filters, procedural backdrop archetypes, footer grids, fonts, or MIT WebGPU effects—to remix into fresh builds.
> - **Skip when:** Looking for a site critique of the showroom page itself (this catalogs the **reusable elements**).
> - **Core thesis:** Original craft emerges from cross-pollinating atomic ingredients—polarity-safe palettes, tactile filters, math backdrops, and footer grids—across new brand briefs.
> - **Key tradeoffs:** Only compact metadata lives in `tools/data/proverom/`; binaries, proprietary shaders, and multi-MB bundles stay excluded.
> - **Stop reading if:** You already queried `kb_forge({ generator: "catalog" })`.

# Prøverommet — Creative Building Blocks & Remix Catalog

Reusable creative building blocks distilled from `proverom.tlbonnerud.com` for zero-bloat lookup via `tools/data/proverom/` and `kb_forge`.

## Core Principles

### Catalog Inventory
| Ingredient | Count | Summary | Lookup |
|---|---|---|---|
| **Palettes** | `37` | `19` dark, `17` light, `1` mid; `42/24/14/10/10` ratio; all WCAG AA (`>= 4.69:1` text, `>= 4.51:1` muted, `>= 4.57:1` accent ink); `6` decouple `--surface-ink` (`--q`); `4` use `in oklab` gradients. | `catalog` (`palettes`) / `palette --id` |
| **Styles** | `22` | `11` light, `3` mid, `8` dark across clay, chrome, neobrutalism, Swiss, editorial, luxury, glass, wabi-sabi, synthwave, pixel, sketch, bento, ethereal—with pitfall notes. | `catalog` (`styles`) / `style --id` |
| **SVG Filters + Grain** | `4 + 1` | `f-leire` (clay), `f-krom` (chrome), `f-riss` (sketch wobble), `f-pensel` (dry brush), plus tileable `240×240` `--korn` noise token. | `catalog` (`svg-filters`) |
| **Backdrops** | `22` | `13` animated, `8` pointer-reactive: `5`-octave fBM (`11`), `fract` grids (`8`), cursor warp (`8`), falloff (`8`), hash noise (`8`), `fwidth` contours (`1`), domain warp (`1`), `4×4` Bayer dither (`1`), ASCII atlas (`1`). | `catalog` (`backgrounds`) / `background` |
| **Footers** | `8` | `7` × 3-column and `1` × 4-column megafooter grids with contrast-verified scrim polarity. | `catalog` (`footers`) / `footer` |
| **WebGPU Effects** | `201` | MIT metadata across `10` categories (`Textures 55`, `Stylize 31`, `Shape Effects 24`, `Distortions 22`, `Interactive 16`, `Shapes 16`, `Adjustments 14`, `Transitions 13`, `Blurs 9`, `Utilities 1`) with parameter schemas. | `catalog` (`effects`) |
| **Font Families** | `45` | `45` families (`46` `@font-face` faces) classified by neo-grotesk, humanist, Didone, editorial serif, display, coding/typewriter/pixel/terminal mono. | `catalog` (`fonts`) |

### Attribution & License Split
- **MIT Open Source:** The `201` WebGPU effect schemas come from `@shader-effects-inc/shaders` (© 2026 Shader Effects Inc.), with `typegpu`/`tinyest` (© 2025 Software Mansion) and `typed-binary` (© 2026 Iwo Plaza). Metadata only—no multi-MB runtime bundle in git.
- **Clean-Room Distillation:** Hex values, ratios, column layouts, and math techniques are recorded neutrally. Zero raw shader source files, font binaries, screenshots, AI images, minified runtime bundles, or verbatim Norwegian prose exist in tracked paths. See `tools/data/proverom/LICENSE-ATTRIBUTION.md`.

## Implementation Patterns

### How to Imagine & Remix Fresh Pairs
Cross-pollinate across lanes instead of picking matching cliché sets:
- **Architectural SaaS / Docs:** Light palette (+20° hue shift) + Swiss hairlines + `2–3%` `--korn` grain + static `fwidth` contour + 4-column megafooter + neo-grotesk & coding mono.
- **Craft / Consumer Object:** Mid-tone palette with decoupled `--surface-ink` + wabi-sabi texture + `f-riss` on stamp marks + gentle domain warp + 3-column footer + flared serif & humanist sans.
- **Optical / Audio Tool:** Nocturnal cobalt/forest palette (skip cyan-obsidian) + `glsl-background-blitter` (`2–3` muted ripple/dither tiles) + `f-krom` micro-badge + localized slider workbench.
- **Cultural Campaign:** Two-hue `in oklab` wash + editorial Didone display + halftone/Bayer transition band + 3-column accent footer.

Retrieve the clean-room WebGL2→2D blitter solely via `kb_engine({ name: "glsl-background-blitter" })` (`DPR <= 1.5`, `> 30ms` throttle, `lerp 0.12`, reduced-motion freeze `t = 8`).

## Promotion Tracker
- [x] `kb/02-art-direction/color-and-surface-territories.md`: `42/24/14/10/10` ratio, `--surface-ink`, `in oklab`, mood territories.
- [x] `kb/05-engineering/native/css-background-and-texture-systems.md`: backdrop taxonomy, SVG filters + `--korn`, pairing matrix.
- [x] `kb/05-engineering/stack/tailwind-craft-tokens.md`: `[data-theme]` switching + midpoint scroll preservation.
- [x] `kb/03-motion-interaction/real-medium-interactive-demos.md`: invariant comparison subject + localized export workbench.
- [x] `tools/data/proverom/` & `kb_forge` (`catalog`, `palette --id`, `style`, `background`, `footer`).
- [x] `engines/glsl-background-blitter.mjs`.

## Related

- [Color & Surface Territories](../02-art-direction/color-and-surface-territories.md)
- [CSS Background, Filter & Procedural Texture Systems](../05-engineering/native/css-background-and-texture-systems.md)
- [Tailwind CSS Craft, OKLCH Tokens & Anti-Default Discipline](../05-engineering/stack/tailwind-craft-tokens.md)
- [Real-Medium Interactive Proof & Anti-Toy-SVG Architecture](../03-motion-interaction/real-medium-interactive-demos.md)
