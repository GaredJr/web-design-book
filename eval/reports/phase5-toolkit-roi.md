# Phase 5 Toolkit ROI Gate Decision

> **Date:** 2026-12-16 | **Sample Audited:** All 6 Phase 2 + Phase 4 Treatment builds (`01`–`06`)

## 1. Empirical Boilerplate Audit

Inspecting recurring CSS, accessibility, and motion lifecycle patterns across all six benchmarked Treatment builds:

| Primitive / Pattern | Incidence Across Builds | Failure Mode When Omitted or Hand-Rolled |
|---|---:|---|
| `prefers-reduced-motion` safety | `6 / 6` (100%) | Elements trapped at `opacity: 0` or dizzying parallax |
| `tabular-nums` alignment | `6 / 6` (100%) | Horizontal digit jitter on live metrics and tables |
| `cubic-bezier(0.16, 1, 0.3, 1)` easing | `6 / 6` (100%) | Sluggish browser-default `ease` transitions |
| `:focus-visible` focus rings | `6 / 6` (100%) | Inaccessible custom controls |
| `clamp()` fluid sizing | `5 / 6` (83%) | Staircase media-query jumps |
| `IntersectionObserver` + `visibilitychange` loop sleep | `4 / 6` (67%) | Background GPU/battery burn on `<canvas>` / WebGL |
| Inline SVG `feTurbulence` film grain | `3 / 6` (50%) | 8-bit gradient banding on dark/atmospheric backdrops |
| `devicePixelRatio` clamp (`<= 2`) | `3 / 6` (50%) | 15fps retina shader overdraw |
| `inert` closed-drawer / modal sync | `2 / 6` (33%) | `aria-hidden-focus` axe violations (`03`, `04` early runs) |

## 2. Go / No-Go Verdict

- **NO-GO — Custom Aesthetic CSS Framework or Styled Component Library:**
  - *Why:* The Phase 2 + Phase 4 benchmarks succeeded (`88.0 / 100` mean) precisely because each brief calibrated a distinct identity (warm daylight paper + obsidian instrument, matte stone ops rail, carbon Swiss grid, obsidian alpine showcase). A shared visual framework introduces aesthetic sameness and maintenance debt.
- **GO — Minimal Aesthetic-Neutral Headless Primitives (`primitives/`):**
  - *Why:* Extracting **only** the universal non-visual mechanics (`@layer craft-base` easing/a11y/grain CSS + zero-dependency lifecycle/overlay/parallax ESM) eliminates recurring `aria-hidden-focus`, `dpr`, and `visibilitychange` bugs while keeping zero visual opinions.

## 3. Hard Governance Guardrails

1. **Zero Visual Opinions:** No colors, fonts, shadows, radii, or styled components inside `primitives/`.
2. **Hard Size Cap (`<= 250` lines total):** Combined `craft-base.css` + `motion-runtime.mjs` must stay `<= 250` lines (zero npm dependencies, zero build step).
3. **Quarantined from Retrieval:** Excluded from `router/catalog.json` and `.obsidian/app.json` graph; opt-in copy-or-import only.
