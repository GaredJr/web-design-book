# Phase 2 A/B Benchmark Pilot Report

> **Date:** 2026-12-16 | **Briefs Tested:** `02-product-flagship`, `03-ops-dashboard`, `06-surgical-polish` | **Arms:** Isolated Baseline (no KB) vs. Treatment (KB CLI retrieval)

## 1. Executive Summary

Across all three contrasting briefs, the Phase 1 MVI Knowledge Base delivered consistent, measurable visual and structural uplift (**+6.6 to +17.1 points** on the 100-point rubric) while staying strictly within each task's token budget (`1,123` tokens on Tier 0 `micro`; `6,702–6,931` tokens on Tier 2 `deep`).

- **Biggest Wins:** Treatment builds cleanly eliminated Gen-1/Gen-2 AI slop (pulsing green status dots, card-soup boxes inside boxes, repeating eyebrows, fake HUD badges) and established cohesive art-directed silhouettes (warm daylight paper + obsidian instrument contrast on Helios Grid; matte stone rail + hairline KPI strip + dark focal canary panel on Meridian Ops; unboxed directional horizon + 3.2% film grain on PulseCloud).
- **Biggest Weaknesses Surfaced:** Automated `axe-core` telemetry caught serious `color-contrast` violations on muted secondary labels across all three Treatment builds (`5`, `2`, and `7` nodes), plus `aria-hidden-focus` and `aria-progressbar-name` on `03-ops-dashboard`, and deep routing filled its `7,000`-token budget before reaching `workflow-design-review`. All four findings have been calibrated directly into `kb/` and `tools/lib/kb-core.mjs`.

## 2. Quantitative A/B Results

| Brief | Tier | Arm | KB Tokens | Score (/100) | Delta | Uplift / 1k Tok | Console Err | Mobile Overflow | Axe Total (Crit/Ser) | Avg FPS / p95 ms | Reduced Motion |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|
| **02-product-flagship** | `deep` | Baseline | 0 | **75.3** | — | — | 0 | 0 px | 1 (0/1) | 240.7 / 4.3 | Pass |
| **02-product-flagship** | `deep` | **Treatment** | 6,931 | **91.3** | **+16.0** | **+2.31** | 0 | 0 px | 1 (0/1) | 240.3 / 4.3 | Pass |
| **03-ops-dashboard** | `deep` | Baseline | 0 | **70.3** | — | — | 0 | 0 px | 4 (0/3) | 240.7 / 4.3 | Pass |
| **03-ops-dashboard** | `deep` | **Treatment** | 6,702 | **87.4** | **+17.1** | **+2.55** | 0 | 0 px | 3 (0/3) | 240.6 / 4.3 | Pass |
| **06-surgical-polish** | `micro` | Baseline | 0 | **81.0** | — | — | 0 | 0 px | 0 (0/0) | 240.8 / 4.3 | Pass |
| **06-surgical-polish** | `micro` | **Treatment** | 1,123 | **87.6** | **+6.6** | **+5.88** | 0 | 0 px | 1 (0/1) | 241.5 / 4.3 | Pass |

## 3. Dimension Breakdown (1–5 Scale)

| Brief / Arm | Originality (1.5) | Hierarchy (1.5) | Type & Copy (1.25) | Motion (1.25) | Micro-Detail (1.0) | Usability/A11y (1.25) | Perf (1.25) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `02` Baseline | 3.0 | 3.5 | 3.5 | 4.0 | 3.5 | 4.0 | 5.0 |
| `02` **Treatment** | **4.7** | **4.7** | **4.5** | **4.5** | **4.5** | 4.0 | 5.0 |
| `03` Baseline | 2.5 | 3.5 | 3.5 | 4.0 | 3.0 | 3.2 | 5.0 |
| `03` **Treatment** | **4.5** | **4.3** | **4.3** | **4.5** | **4.5** | **3.5** | 5.0 |
| `06` Baseline | 3.0 | 3.8 | **4.2** | 4.0 | 3.5 | **5.0** | 5.0 |
| `06` **Treatment** | **4.3** | **4.5** | 4.0 | **4.3** | **4.6** | 4.0 | 5.0 |

## 4. Visual & Telemetry Observations

### Brief 02 — Helios Grid (`marketing`, `deep`)
- **Baseline:** Functional chart and controls, but opened with a pulsing green status dot pill above `<h1>`, wrapped pipeline layers in uniform `1px` boxes, used an `ARCHITECTURE` eyebrow label, and let the chart hover tooltip overlap the top-left corner of the curve.
- **Treatment:** Established a distinct daylight warm-paper (`#f6f5f1`) + dark control-room (`#0d1218`) identity with subtle directional horizon warmth, upright + italic serif `*48 hours*` headline emphasis, hairline interactive stage selector paired with an inline SVG signal flow, and crisp `tabular-nums` telemetry. Remaining gap: `color-contrast` violation across 5 muted-text nodes.

### Brief 03 — Meridian Ops (`dashboard`, `deep`)
- **Baseline:** Pulsing green `Live · 3s` badge beside the page title plus excessive pill-badge spam in KPI cards and table rows, boxed card-soup, and `4` `axe-core` violations (`15` contrast nodes, `12` `label-content-name-mismatch`, `aria-hidden-focus`).
- **Treatment:** Clean matte stone left rail (`#f1f2f0`) + crisp white workspace with hairline-separated 4-KPI bar + inline sparklines and a single high-contrast obsidian `Canary v2.18.4` rollout focal panel. Remaining gaps: `15.5px` workspace `<h1>` was slightly timid against `14px` body copy, and closed mobile drawer / progressbar missed `inert` and `aria-label` (`3` `axe-core` violations).

### Brief 06 — PulseCloud (`marketing`, `micro`)
- **Baseline:** Upgraded typography and copy cleanly (`0` `axe-core` violations), yet still kept boxed nav, a boxed pulsing green dot pill above `<h1>`, boxed KPI cards inside a boxed preview, and 3 separate boxed capability cards.
- **Treatment (`1,123` tokens):** Stripped the pulsing green dot, unboxed the hero and navigation, unified metrics and capabilities into continuous hairline grids, added 3.2% film grain + directional horizon lighting + specular rims + sliding pill tabs. Remaining gaps: retained a quiet eyebrow label above `<h1>` / `<h2>` and hit `1` `color-contrast` violation (`7` muted-gray nodes).

## 5. Calibrations Applied

1. **Muted Text Contrast, Hidden Drawers & Progressbars** ([performance-accessibility.md](../../kb/01-foundations/performance-accessibility.md), [design-review.md](../../workflows/design-review.md)): Added explicit `>= 4.5:1` guidance for muted captions/placeholders/footer links, `inert`/`hidden` enforcement on closed mobile drawers (`aria-hidden-focus`), and `aria-label` rules on custom `role="progressbar"` elements.
2. **Dashboard Title Authority** ([saas-dashboard.md](../../kb/04-archetypes/saas-dashboard.md)): Specified keeping workspace `<h1>` view titles crisply above body copy (`18px–22px` vs. `14px` body).
3. **Budget-Aware `deep` & `micro` Routing** ([kb-core.mjs](../../tools/lib/kb-core.mjs)): Updated `routeTask()` to slice secondary foundation docs in `principles` mode during `deep` builds so `workflow-design-review` isn't starved of budget, and boosted `anti-pattern-copy-clutter` on `unslop`/`polish` micro tasks.
