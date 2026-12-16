# Lab 01 — CSS Scroll-Driven (`animation-timeline: view()`) vs. JS `rAF` Parallax

- **Hypothesis:** Native CSS `animation-timeline: view()` delivers smooth compositor-thread parallax across 12 media stages with zero scroll listeners, matching or beating JS `requestAnimationFrame` scrub without layout shift.
- **Setup:** Self-contained 12-band editorial grid (`index.html`), measured via `node eval/measure.mjs` on headless Chrome (`1440×900`, `1280×800`, `390×844`).
- **Measured Result:**
  - `animation-timeline: view()`: natively supported in Chrome.
  - Console / network errors: `0` | Mobile overflow: `0 px` | `CLS`: `0` | `axe` violations: `0`
  - Scroll perf: `241.4` avg FPS (`4.3 ms` p95 frame time, `0` dropped frames `> 20ms`)
  - Reduced motion (`prefers-reduced-motion: reduce`): `h1` & `main` visible (`opacity: 1`)
- **KB Promotion:** Verified off-main-thread CSS scroll-driven parallax + `overflow-x: clip` sticky safety promoted into `kb/03-motion-interaction/scroll-choreography.md`.
