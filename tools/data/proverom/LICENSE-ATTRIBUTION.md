# Creative Catalog — License & Attribution Notice

This directory (`tools/data/proverom/`) contains structured creative-design metadata distilled for `frontend-design-kb`. It intentionally separates **MIT open-source software metadata** from **clean-room distilled design tokens and original implementation recipes**.

## 1. MIT-Licensed Shader Effect Metadata (`effects.json`)

The 201 WebGPU shader effect names, categories, descriptions, and control schemas in `effects.json` are cataloged from the MIT-licensed package **Shaders** (`@shader-effects-inc/shaders`). No minified runtime bundle (`effekter.js`, 3.76 MB) is vendored into this repository.

Upstream repository: <https://github.com/shader-effects-inc/shaders>

```text
MIT License

Copyright (c) 2026 Shader Effects Inc.
typegpu   — Copyright (c) 2025 Software Mansion <swmansion.com>
tinyest   — Copyright (c) 2025 Software Mansion <swmansion.com>
typed-binary — Copyright (c) 2026 Iwo Plaza

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 2. Clean-Room Distilled Design Specs (No Copied Source Assets)

The remaining catalog files (`palettes.json`, `styles.json`, `backgrounds.json`, `footers.json`, `svg-filters.json`, and `font-pairings.json`) contain **non-copyrightable facts, numeric tokens, classifications, and original English creative recipes** inspired by public design specimens (including `proverom.tlbonnerud.com` and community creator studies it credits such as `@7deptdesign`, `@charles.unemployed`, and Yasir Noori).

Because `tlbonnerud.com` carries no explicit open-source license header on its own page code, artwork, GLSL, or prose, **none** of the following are stored or redistributed here:

- Zero raw `.frag` / GLSL shader source files
- Zero verbatim `.k-*` CSS rule blocks
- Zero verbatim SVG filter XML markup or `--korn` data-URI strings
- Zero verbatim Norwegian critique paragraphs or editorial prose
- Zero `.woff2` binary font files (only family names, weights, and classifications)
- Zero screenshots, reference images, or AI-generated images

All `cleanRoomRecipe`, `pitfalls`, `slopRisk`, `mood`, `visualEffect`, `focalPattern`, and `useCases` strings in these files are newly written original English summaries.

## 3. Font Licensing Reminder

Font family names listed in `font-pairings.json` and referenced by `palettes.json`, `styles.json`, and `footers.json` are classifications only. When loading any font in production, fetch from an authorized source (e.g., Google Fonts) and verify its individual license (typically SIL OFL 1.1 or Apache 2.0).
