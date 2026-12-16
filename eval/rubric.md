# Frontend Quality & Value-per-Token Rubric

This rubric scores rendered websites and interactive apps across **7 craft dimensions** (1–5 scale) plus **Value-per-Token Efficiency** to measure whether the Knowledge Base produces tangible uplift without wasting context budget.

## 1. Scoring Dimensions & Weights

| # | Dimension | Weight | `1` (Poor / Generic) | `3` (Competent) | `5` (Exceptional / Human-Crafted) |
|---|---|---:|---|---|---|
| 1 | **Originality & Anti-Slop** | `1.5` | Obvious template cadence, card-soup, neon glow blobs, pulsing green dots, fake badges | Clean modern layout with minor predictable sections | Distinct visual signature; zero Gen-1 or Gen-2 AI slop; purposeful identity |
| 2 | **Hierarchy, Composition & Whitespace** | `1.5` | Flat visual weight, uniform boxes, cramped margins or dead voids | Clear focal headline and readable sections | Unmistakable focal anchor per viewport, active whitespace, cohesive silhouette |
| 3 | **Typography & Copy Restraint** | `1.25` | Redundant eyebrows, wordy prose walls, poor scale contrast, jittery numbers | Readable hierarchy with occasional filler text | Sharp scale tension, crisp measure/leading, visual-first restraint, `tabular-nums` |
| 4 | **Motion Choreography & Interaction** | `1.25` | No motion, default `ease`, blocking preloaders, or chaotic competing loops | Smooth basic transitions | Sequenced attention, crisp tactile hover/press states, natural easing/springs, zero teleports |
| 5 | **Micro-Detail Craftsmanship** | `1.0` | Sloppy alignment, inconsistent borders, static dead mockups | Consistent spacing and tidy controls | Optical precision, subtle grain/material finish, specular rims, live interactive previews |
| 6 | **Usability, Responsiveness & A11y** | `1.25` | Horizontal overflow on mobile, poor contrast, broken focus, hidden reduced-motion elements | Usable across desktop/mobile with minor axe warnings | Zero overflow, `0` critical/serious axe violations, crisp keyboard focus, clean reduced-motion |
| 7 | **Performance & 60fps Smoothness** | `1.25` | Console/network errors, layout thrash, sub-30fps scroll or high CLS | Clean console, mostly smooth scroll | `0` console/network errors, `CLS < 0.05`, smooth ~60fps scroll/interaction (`p95 <= 20ms`) |

**Max Weighted Score:** `(1.5 + 1.5 + 1.25 + 1.25 + 1.0 + 1.25 + 1.25) × 5 = 45.0` (normalized to `/ 100` via `(weighted_sum / 45.0) * 100`).

### 8. Value-per-Token Efficiency (Treatment Arm)
- **Budget Compliance:** Did the agent stay within its tier cap (`micro <= 1,200`, `standard <= 3,500`, `deep <= 7,000`)?
- **Uplift per 1k Tokens:** `(Treatment_Score_100 - Baseline_Score_100) / (KB_Tokens_Read / 1000)`

## 2. A/B Evaluation Protocol

1. **Isolation:**
   - **Baseline Arm:** Receives *only* the brief (and starter fixture for Tier 0 polish). Must not read `AGENTS.md`, `SKILL.md`, `router/`, `workflows/`, or `kb/`.
   - **Treatment Arm:** Receives the brief and follows the KB retrieval protocol (`kb-cli.mjs route` + `kb-cli.mjs read`), logging exact retrieved doc IDs, read modes, and estimated tokens into `kb-usage.json`.
2. **Automated Telemetry (`eval/measure.mjs`):**
   - Captures `1440×900`, `1280×800`, and `390×844` screenshots, console/network errors, overflow checks, `axe-core` violations, `CLS`, scroll FPS (`p95FrameMs`), and `prefers-reduced-motion` visibility.
3. **Visual Inspection + Scoring:**
   - Inspect rendered desktop fold, full-page, and mobile screenshots directly before scoring—never score from source code alone.
   - Record concrete visual wins and remaining defects so every pilot drives targeted KB calibration.
