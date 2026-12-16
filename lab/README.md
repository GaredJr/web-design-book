# Experimentation Sandbox (`lab/`)

`lab/` holds small, self-contained runnable prototypes used to empirically verify motion idioms, CSS capabilities, shader budgets, and browser behavior before encoding them into `kb/`.

## Rules

1. **Quarantined from Retrieval:** `router/catalog.json`, `router/INDEX.md`, MCP search, and Obsidian's default graph ignore `lab/`. Never reference `lab/` files from `kb/` docs.
2. **Minimal Footprint:** Prefer zero-build HTML/CSS/JS or tiny Vite sandboxes. `node_modules/` and `dist/` inside `lab/` are gitignored. Never commit heavy video/image assets.
3. **Mandatory Close-Out:** Every experiment folder `lab/<slug>/` must include a short `README.md` documenting:
   - **Hypothesis:** What design or technical question is being tested.
   - **Setup:** Browser/device conditions and minimal steps to run.
   - **Measured Result:** Frame times (FPS), UX feel, browser support, or failure modes.
   - **KB Promotion:** Link to the `kb/` or `workflows/` doc updated with the distilled insight.

## Active Experiments & Promotion Log

- `lab/01-css-scroll-vs-raf-parallax/` — Native `animation-timeline: view()` vs. `rAF` parallax (`241.4` avg FPS, `4.3ms` p95, `0` axe violations) → promoted to `kb/03-motion-interaction/scroll-choreography.md`.
- `lab/02-webgl-shader-dpr-budget/` — WebGL2 FBM shader `dpr <= 2` & `octaves = 4` budget (`240.7` avg FPS, `4.3ms` p95, `0` axe violations) → promoted to `kb/05-engineering/native/webgl-canvas-and-shaders.md`.
- `lab/03-view-transitions-and-glass/` — `document.startViewTransition()` + `>= 72%` specular glass (`241.0` avg FPS, `0` axe violations) → promoted to `kb/03-motion-interaction/page-and-layout-transitions.md`.
