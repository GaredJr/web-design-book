# Lab 03 — Native View Transitions & Specular Glass Contrast Budget

- **Hypothesis:** Pairing `document.startViewTransition()` with specular top-rim glass badges (`>= 72%` dark tint + `inset 0 1px 0` rim) preserves `0` WCAG contrast violations and `4.3ms` frame pacing when glass layers are kept restrained (`<= 3–6` per viewport).
- **Setup:** 3-to-6 card gallery with shared `view-transition-name` morphing into detail view (`index.html`), measured via `node eval/measure.mjs`.
- **Measured Result:**
  - Console / network errors: `0` | Mobile overflow: `0 px` | `CLS`: `0` | `axe` violations: `0`
  - Scroll perf: `241.0` avg FPS (`4.3 ms` p95 frame time)
  - Reduced motion: view transitions collapse to `0.01ms` without hiding content (`opacity: 1`).
- **KB Promotion:** Verified `>= 72%` tinted glass backing for `0` axe contrast failures and `0.01ms` `::view-transition-*` reduced-motion guard promoted into `kb/03-motion-interaction/page-and-layout-transitions.md`.
