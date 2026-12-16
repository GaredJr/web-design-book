# Phase 4 Cycle 2 & Full 6-Brief Cross-Archetype Benchmark Report

> **Date:** 2026-12-16 | **Cycle 2 Briefs:** `01-editorial-studio`, `04-tactile-ecommerce`, `05-webgl-story` | **Runner:** `eval/run-batch.mjs --mode measure-all`

## 1. Executive Summary

Phase 4 completed three empirical `lab/` experiments (all achieving `0` errors, `0` `axe` violations, and `~241` avg FPS / `4.3ms` p95 frame time), built the Option B batch runner ([run-batch.mjs](../../eval/run-batch.mjs)), and benchmarked the remaining three expressive archetypes (`portfolio`, `ecommerce`, `webgl`).

- **Phase 2 Calibration Confirmed:** Adding muted-text contrast (`>= 4.5:1`) and closed-drawer `inert` rules eliminated **100% of `color-contrast` and `aria-hidden-focus` violations** across all three Cycle 2 Treatment builds (`0` contrast nodes vs. `25` across Cycle 2 Baselines).
- **Honest Cycle 2 Outcomes:** `04-tactile-ecommerce` jumped **+10.0 pts** (`79.8 → 89.8`), `05-webgl-story` edged **+0.6 pts** (`88.5 → 89.1`, fixing Baseline's `33 px` mobile overflow), and `01-editorial-studio` scored **-2.5 pts** (`85.4 → 82.9`) due to two specific, newly uncovered defects (`opacity: 0` `IntersectionObserver` scroll-reveals hiding lower bands on full-page renders, and `<svg height="auto">` logging 3 console errors).
- **Full 6-Brief Rollup:** Across all 6 archetypes (`Phase 2 + Phase 4`), Treatment averages **`88.0 / 100`** vs. Baseline **`80.1 / 100`** (**`+8.0` pts average uplift** across all 6 briefs, with strong gains on `02`, `03`, `04`, and `06`).

## 2. Cycle 2 A/B Results

| Brief | Tier | Arm | KB Tokens | Score (/100) | Delta | Uplift / 1k Tok | Console Err | Mobile Overflow | Axe Total (Crit/Ser) | Avg FPS / p95 ms | Reduced Motion |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|
| **01-editorial-studio** | `deep` | Baseline | 0 | **85.4** | — | — | 0 | 0 px | 2 (2) | 240.0 / 4.3 | Pass |
| **01-editorial-studio** | `deep` | Treatment | 6,890 | **82.9** | **-2.5** | -0.36 | **3** | 0 px | **1 (1)** | 240.0 / 4.3 | Pass |
| **04-tactile-ecommerce** | `deep` | Baseline | 0 | **79.8** | — | — | 0 | 0 px | 3 (3) | 240.8 / 4.3 | Pass |
| **04-tactile-ecommerce** | `deep` | **Treatment** | 6,627 | **89.8** | **+10.0** | **+1.51** | 0 | 0 px | **2 (2)** | 240.6 / 4.3 | Pass |
| **05-webgl-story** | `deep` | Baseline | 0 | **88.5** | — | — | 0 | **33 px** | 0 (0) | 240.6 / 4.3 | Pass |
| **05-webgl-story** | `deep` | **Treatment** | 6,846 | **89.1** | **+0.6** | **+0.09** | 0 | **0 px** | 0 (0) | 240.4 / 4.3 | Pass |

## 3. Cycle 2 Dimension Breakdown (1–5 Scale)

| Brief / Arm | Originality (1.5) | Hierarchy (1.5) | Type & Copy (1.25) | Motion (1.25) | Micro-Detail (1.0) | Usability/A11y (1.25) | Perf (1.25) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `01` Baseline | 4.0 | **4.4** | 4.3 | 4.2 | 4.2 | 3.8 | **5.0** |
| `01` Treatment | **4.5** | 3.6 | **4.5** | **4.4** | **4.4** | **4.2** | 3.5 |
| `04` Baseline | 3.6 | 4.0 | 4.0 | 4.2 | 4.0 | 3.2 | **5.0** |
| `04` **Treatment** | **4.6** | **4.1** | **4.5** | **4.5** | **4.6** | **4.2** | **5.0** |
| `05` Baseline | **4.6** | **4.5** | **4.5** | 4.4 | 4.3 | 3.6 | **5.0** |
| `05` **Treatment** | 4.2 | 4.0 | 4.3 | **4.5** | 4.3 | **5.0** | **5.0** |

## 4. Full 6-Brief Cross-Archetype Rollup (Phase 2 + Phase 4)

| Brief | Archetype | Budget Tier | Baseline (/100) | Treatment (/100) | Delta | KB Tokens |
|---|---|---|---:|---:|---:|---:|
| `01-editorial-studio` | `portfolio` | `deep` | 85.4 | 82.9 | -2.5 | 6,890 |
| `02-product-flagship` | `marketing` | `deep` | 75.3 | **91.3** | **+16.0** | 6,931 |
| `03-ops-dashboard` | `dashboard` | `deep` | 70.3 | **87.4** | **+17.1** | 6,702 |
| `04-tactile-ecommerce` | `ecommerce` | `deep` | 79.8 | **89.8** | **+10.0** | 6,627 |
| `05-webgl-story` | `webgl` | `deep` | 88.5 | **89.1** | **+0.6** | 6,846 |
| `06-surgical-polish` | `marketing` | `micro` | 81.0 | **87.6** | **+6.6** | 1,123 |
| **Mean (All 6 Briefs)** | — | — | **80.1** | **88.0** | **+8.0** | **5,853** |

## 5. Cycle 2 Findings & Calibrations Applied

1. **Banned `opacity: 0` Initial Scroll-Reveal Traps** ([motion-choreography.md](../../kb/03-motion-interaction/motion-choreography.md)): Both `01/treatment` and `04/treatment` initialized lower sections at `opacity: 0` waiting for `IntersectionObserver`, hiding Practice/Contact (`01`) and Material copy (`04`) in un-scrolled full-page captures. Updated `motion-choreography.md` to forbid trapping below-the-fold sections at `opacity: 0`.
2. **Open Canvas Typography & Fixed HUD Clearance** ([webgl-immersive.md](../../kb/04-archetypes/webgl-immersive.md)): In `05/treatment`, boxing chapters inside dark bordered cards dulled the spatial canvas while the fixed bottom bar overlapped Chapter 01's bottom action at `1440×900`. Updated `webgl-immersive.md` to favor open canvas typography with directional scrims and `padding-bottom >= 84px` clearance above fixed HUDs.
3. **SVG Attribute & ARIA Hygiene** ([performance-accessibility.md](../../kb/01-foundations/performance-accessibility.md)): Banned `<svg height="auto">` HTML attributes (`01/treatment`'s 3 console errors) and added explicit `role="tablist"` / `aria-label` mismatch rules (`04/treatment`'s 2 remaining axe checks).
