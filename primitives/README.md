# Aesthetic-Neutral Headless Primitives (`primitives/`)

Opt-in, zero-dependency, unstyled engineering primitives distilled from Phase 2 & Phase 4 benchmarks (see [phase5-toolkit-roi.md](../eval/reports/phase5-toolkit-roi.md)).

- **`craft-base.css`:** `@layer craft-base` easing tokens (`--ease-out-expo`), `.tabular-nums`, `.sr-only`, `:focus-visible`, `.craft-grain`, and `prefers-reduced-motion` guard. Zero colors, fonts, or component styles.
- **`motion-runtime.mjs`:** Pure browser ESM helpers for DPR-capped & visibility-paused canvas/WebGL loops (`createManagedLoop`), `inert` + `Esc` + focus-restoring overlays (`bindDismissibleOverlay`), and fine-pointer-only bounded 3D tilt (`bindBoundedParallax`).

Copy directly into standalone HTML builds or import into Vite/Astro/Next.js projects. Combined source stays strictly `<= 250` lines.
