# Lab 02 — WebGL2 FBM Shader `DPR` & Octave Budget

- **Hypothesis:** A full-screen WebGL2 FBM shader quad with `maxDpr <= 2.0`, `octaves = 4`, and a 3% procedural grain term sustains high frame rates while degrading cleanly to a CSS directional horizon gradient under `webglcontextlost` or `prefers-reduced-motion: reduce`.
- **Setup:** Full-bleed WebGL2 quad (`index.html`) with live DPR (`1.0` / `1.5` / `2.0`), FBM octaves (`2` / `4` / `6`), and grain controls, measured via `node eval/measure.mjs`.
- **Measured Result:**
  - WebGL2 rendered cleanly at `1440×900` (`octaves=4`, live shader readout `239.8 FPS`), `0` console/network errors, `0` `axe` violations, `0` mobile overflow, `CLS: 0`, scroll perf `240.7` avg FPS (`4.3 ms` p95).
  - Reduced motion: renders static frame at `t = 0` with full UI legibility (`opacity: 1`).
- **KB Promotion:** Verified `octaves <= 4` + `dpr <= 2` + CSS horizon fallback guidance promoted into `kb/05-engineering/native/webgl-canvas-and-shaders.md`.
