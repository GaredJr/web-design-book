# Advanced Frontend Design Knowledge Base

A modular, offline-first design intelligence system for **Google Antigravity**, **OpenAI Codex**, and **Obsidian**. Engineered to teach genuine art direction, hierarchy calibration, fluid motion choreography, native-first + modern stack engineering, and anti-slop judgment across **44 validated Markdown modules** (`39,082` corpus tokens total, `0` external runtime dependencies), backed by **3 zero-dependency generative craft engines** and **multimodal local moodboard routing**.

---

## Token Efficiency & O(1) Scaling

Without progressive routing, an agent loading the full 44-document corpus before starting work would spend **`39,082` tokens** of context. Using [`kb_route`](tools/lib/kb-core.mjs) + progressive `principles` slicing keeps retrieval strictly **O(1)**—even after growing `2.32x` from `19` MVI seed documents to `44` validated modules, per-task context stays flat inside hard `1,200` / `3,500` / `7,000` token ceilings (or split cleanly across v4.0's **3-Stage Creative Loop**: `brief <= 2.6k` -> `build <= 4.2k` -> `review <= 2.6k`):

| Retrieval Tier / Workload | Baseline (Full Corpus) | Routed KB Cost | Token Reduction | Docs Loaded (`principles` / `full`) |
|---|---:|---:|---:|---|
| **Tier 0 (`micro`)** — Hover easing polish | `39,082` | **`1,184`** | **`97.0%`** | 2 targeted modules |
| **Tier 1 (`standard`)** — Hero scroll reveal | `39,082` | **`3,306`** | **`91.5%`** | Art direction + motion + native CSS |
| **Stage 1 (`stage: "brief"`)** — Creative lock | `39,082` | **`1,853`** | **`95.3%`** | Process, 6 axes, originality (+ `kb_visual_refs`) |
| **Stage 2 (`stage: "build"`)** — Archetype + motion | `39,082` | **`3,980`** | **`89.8%`** | Archetype, stack, motion (+ `kb_engine`) |
| **Stage 3 (`stage: "review"`)** — Awe & QA gate | `39,082` | **`2,497`** | **`93.6%`** | Review protocol, Clean-AI, Perf & A11y |
| **Tier 2 (`deep`)** — Ops Dashboard (`native,css`) | `39,082` | **`6,742`** | **`82.7%`** | Process, archetype, anti-slop, a11y, review |
| **Tier 2 (`deep`)** — Hardware / E-Commerce (`native,css`) | `39,082` | **`6,966`** | **`82.2%`** | Process, originality, archetype, anti-slop, scroll, review |
| **Tier 2 (`deep`)** — 3D Exhibition (`r3f,threejs,tailwind`) | `39,082` | **`6,805`** | **`82.6%`** | Isolated stack + WebGL + anti-slop + review |
| **6-Brief A/B Benchmark Mean** | `39,082` | **`5,853`** | **`85.0%`** | Tier 0 + Tier 2 mix across 6 archetypes |

- **Zero cross-stack / reference bleed:** Unselected stack guides (`gsap`, `lenis`, `threejs`, `tailwind`, `motion`), unrelated archetypes, and study-only teardowns (`kb/07-references/`) stay completely out of routine build routes.
- **High efficiency per token:** On targeted micro tasks (`06-surgical-polish`), **`1,123` tokens** produced a **`+6.6 pt`** quality jump (**`+5.88` pts per 1,000 tokens**).

---

## Benchmarks: With Skill vs. Without Skill

Isolated A/B evaluations compared identical briefs built **without the KB (Baseline)** against builds using **routed KB retrieval (Treatment)**, scored against [eval/rubric.md](eval/rubric.md) and verified with headless Chromium + `axe-core` ([phase2-pilot.md](eval/reports/phase2-pilot.md), [phase4-cycle2.md](eval/reports/phase4-cycle2.md)):

| Brief | Archetype | Tier | Baseline (/100) | Treatment (/100) | Score Delta | KB Tokens | Uplift / 1k Tok | Key Telemetry Outcome |
|---|---|---|---:|---:|---:|---:|---:|---|
| `01-editorial-studio` | `portfolio` | `deep` | `85.4` | `82.9` | `-2.5` | `6,890` | `-0.36` | Caught `opacity: 0` scroll trap + `<svg height="auto">`, immediately fixed in KB |
| `02-product-flagship` | `marketing` | `deep` | `75.3` | **`91.3`** | **`+16.0`** | `6,931` | `+2.31` | Stripped status-dot/eyebrow/card-box slop; cohesive editorial identity |
| `03-ops-dashboard` | `dashboard` | `deep` | `70.3` | **`87.4`** | **`+17.1`** | `6,702` | `+2.55` | Replaced pill-badge card-soup with hairline KPI strip & obsidian focal panel |
| `04-tactile-ecommerce` | `ecommerce` | `deep` | `79.8` | **`89.8`** | **`+10.0`** | `6,627` | `+1.51` | `+10.0` gain; `0` contrast violations after Phase 2 a11y calibration |
| `05-webgl-story` | `webgl` | `deep` | `88.5` | **`89.1`** | **`+0.6`** | `6,846` | `+0.09` | Fixed Baseline's `33 px` mobile horizontal overflow (`0 px` on Treatment) |
| `06-surgical-polish` | `marketing` | `micro` | `81.0` | **`87.6`** | **`+6.6`** | `1,123` | **`+5.88`** | High ROI surgical unslop inside `1,123` tokens |
| **Mean (All 6 Briefs)** | — | — | **`80.1`** | **`88.0`** | **`+8.0`** | **`5,853`** | **`+1.37`** | **60fps pacing (`240+ FPS` / `4.3 ms` p95) & `prefers-reduced-motion` pass** |

### Empirical Calibration Proof
- **Contrast Violations Eliminated (`100%` reduction):** Phase 2 flagged muted-text contrast issues on Treatment builds; after updating [performance-accessibility.md](kb/01-foundations/performance-accessibility.md), all Cycle 2 Treatment builds hit **`0` color-contrast nodes** vs. **`25`** across Cycle 2 Baselines.
- **Solvang Hardware Benchmark Progression ([kb-v2-solvang-comparison.md](eval/reports/kb-v2-solvang-comparison.md)):** Iterative auditing caught Gen-3 "Clean-AI" tells (pill navs on brand sites, duplicated specs, wireframes, middle dots, em dashes, and cliché `Space Grotesk` + italic `Instrument Serif` pairings) and produced three progressive benchmarks:
  - **V1 (pre-KB v2):** `2` `axe-core` violations (`1` critical, `1` serious), `Google Sans` + navy/amber twin template, flat box/SVG wireframe schematic.
  - **V2 (KB v2):** **`0`** `axe-core` violations, bespoke studio hardware renders, single-mention specs.
  - **V3 (KB v3):** **`0`** `axe-core` violations, **`0`** console/network errors, **`CLS 0.0021`**, **`240.6 FPS` avg (`4.3 ms` p95)**, **`0` middle dots / em dashes / curly quotes**, pure `Archivo` Swiss gallery poster + sticky 3-plate studio monograph + live stepped aluminum rotary attenuator driving an 840-hole acoustic matrix.

---

## 4-Layer Architecture

1. **Layer 0 — Entry Points ([AGENTS.md](AGENTS.md), [SKILL.md](SKILL.md))**: Minimal 2-hop retrieval protocol, context-budget tiers, and the 4-step design judgment loop ([design-process.md](workflows/design-process.md)).
2. **Layer 1 — Deterministic Router (`router/`)**: [task-router.md](router/task-router.md) for Markdown navigation, plus auto-generated [catalog.json](router/catalog.json) and [INDEX.md](router/INDEX.md) (**44 validated documents**).
3. **Layer 2 — Modular Corpus (`kb/`, `workflows/`)**:
   - `01-foundations/`: Hierarchy, typography, color/materiality, spacing/grids, 60fps performance & WCAG accessibility.
   - `02-art-direction/`: 6 calibratable art-direction axes, originality, visual medium gate, anti-demo architecture.
   - `03-motion-interaction/`: Motion choreography, easing/springs, scroll-driven pinning, View Transitions, ambient shaders & cursors, craft micro-details.
   - `04-archetypes/`: Marketing/product, SaaS/dashboard, portfolio/studio, tactile e-commerce, immersive WebGL.
   - `05-engineering/`: Native Web APIs (`modern-css-motion-and-materials`, `webgl-canvas-and-shaders`, library matrix) + isolated `stack/` guides (`React/Next/Astro`, `Tailwind`, `Motion`, `GSAP/Lenis`, `Three.js/R3F`).
   - `06-anti-patterns/`: Gen-1/2 AI slop, copy/punctuation clutter, and [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md) (Gen-3 Clean-AI homogenization).
   - `07-references/`: Distilled teardowns (Linear, Stripe, Teenage Engineering, Locomotive, Obys, Active Theory & Resn, plus local visual clusters).
   - `workflows/`: Design process, adversarial visual QA ([design-review.md](workflows/design-review.md)), reference dissection, contribution rules, and steady-state maintenance ([maintenance-ops.md](workflows/maintenance-ops.md)).
4. **Layer 3 — Tooling, Generative Craft Engines & Quarantined Sandbox (`tools/`, `engines/`, `lab/`, `eval/`, `primitives/`)**:
   - `tools/`: Zero-dependency CLI (`kb-cli.mjs`), cross-repo stdio MCP server v4.0 (`kb-mcp.mjs`: `kb_route`, `kb_read`, `kb_search`, `kb_checklist`, `kb_engine`, `kb_visual_refs`), Windows/macOS global installer (`setup.mjs`), and automated suite (`test.mjs`).
   - `engines/`: 3 parameterized generative engines (`<= 140` lines each, `833–1,388` tok on demand via `kb_engine`): [webgl-light-field.mjs](engines/webgl-light-field.mjs), [kinetic-scroll-stage.mjs](engines/kinetic-scroll-stage.mjs), and [tactile-spring-controls.mjs](engines/tactile-spring-controls.mjs) ([engines/README.md](engines/README.md)).
   - `lab/`: 3 empirical CSS Scroll-Driven, WebGL DPR, and View Transitions studies (`~241 FPS` / `4.3 ms` p95).
   - `eval/`: 6 benchmark briefs, scoring rubric, Playwright + `axe-core` runner (`measure.mjs`), Option B batch runner (`run-batch.mjs`), and A/B reports.
   - `primitives/`: Opt-in, aesthetic-neutral [craft-base.css](primitives/craft-base.css) + [motion-runtime.mjs](primitives/motion-runtime.mjs) (`<= 250` lines combined, zero runtime dependencies, excluded from `catalog.json`).

---

## Quickstart & Operations

Requires **Node.js >= 18** (`0` dependencies for all core tooling).

```bash
# Validate frontmatter, relative links, token estimates, and media hygiene
npm run validate

# Rebuild router/catalog.json and router/INDEX.md
npm run index

# Route a task across 3 creative stages (or single deep budget)
node tools/kb-cli.mjs route --task "build hardware launch page" --archetype ecommerce --stage brief --json
node tools/kb-cli.mjs route --task "build hardware launch page" --archetype ecommerce --stack native,css --stage build --json

# Inspect local moodboard references or load a generative craft engine
node tools/kb-cli.mjs refs --mood dark-atmospheric --archetype marketing --json
node tools/kb-cli.mjs engine webgl-light-field

# Check corpus health, staleness (>180d), and unpromoted reference items
npm run audit

# Run full CLI, routing isolation, MCP server, setup dry-run, and primitives tests
npm test

# Preview or install global Antigravity + Codex MCP/skill configuration
node tools/setup.mjs
node tools/setup.mjs --apply
```

- **Benchmark Runner (`eval/`):**
  ```bash
  cd eval && npm install && cd ..
  node eval/run-batch.mjs --mode measure-all --runs-dir .local/eval-runs/my-cycle
  ```
- **Visual References & Obsidian:** Store raw screenshots or videos inside gitignored `.local/references/<slug>/`. Open the repo root in Obsidian (`.obsidian/app.json` hides `lab/`, `eval/`, `tools/`, `primitives/`, `.local/`, and `node_modules/` from the graph).

---

## Version Log

### `v4.1.0` (2026-12-18) — Ban Gen-4 Editorial AI Slop, 3-Concept Divergence & Font/Axe CLI Gate
- Diagnosed the "warm-beige + charcoal + terracotta + uppercase eyebrow + HTML widget-box" attractor across external builds (`p01`–`p03`) and codified it as **Gen-4 Editorial AI Slop** in [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md), and [design-process.md](workflows/design-process.md).
- Added the **3-Concept Divergence (Kill #1)** brief rule and **Whole-Canvas Playability** mandate (prefer whole-page/stage transformations over bordered slider+card boxes).
- Upgraded [measure.mjs](eval/measure.mjs) with `document.fonts` load verification (`missingDeclaredFonts`) and exact failing `axe-core` CSS selectors (`sampleTargets`), exposed directly in [SKILL.md](SKILL.md) and [design-review.md](workflows/design-review.md).

### `v4.0.0` (2026-12-18) — Generative Craft Engines, Multimodal Visual Refs & 3-Stage Creative Loop
- Added **3 zero-dependency generative craft engines** in [engines/](engines/README.md) (`<= 140` lines each, `833–1,388` tok via `kb_engine`): [webgl-light-field.mjs](engines/webgl-light-field.mjs) (GLSL fBM caustics + dithering), [kinetic-scroll-stage.mjs](engines/kinetic-scroll-stage.mjs) (`--stage-progress` + parallax + `clip-path` reveals + sticky chapters), and [tactile-spring-controls.mjs](engines/tactile-spring-controls.mjs) (damped spring integrator, accessible rotary dial, bounded magnetic pull).
- Added **`kb_visual_refs`** (`.local/references/manifest.json` curated moodboard index) and **3-Stage Staged Routing** (`stage: "brief" | "build" | "review"`) to `kb_route`, `kb-mcp.mjs` (`v4.0.0`, `6` tools), and `kb-cli.mjs`.
- Updated [design-process.md](workflows/design-process.md), [design-review.md](workflows/design-review.md), [AGENTS.md](AGENTS.md), and [SKILL.md](SKILL.md) with the **Non-Box Visual Centerpiece Gate**, **Hero/Chapter Density Budgets** (`<= 6`-word hero, `3–5` visible controls), and the **Art-Director Awe Gate** (3-second text-hidden silhouette + musical pacing audit).

### `v3.2.0` (2026-12-17) — Spatial Boldness, Anti-Double-Bezel & Cold-Run Calibration
- Calibrated after auditing the external cold-run presentation build (`web-design-book-works/p01`: `0` console/network/axe errors, `0` AI punctuation tells, `240.2 FPS`, but flagged for decorative `.outer > .inner` double bezels, centered 6-stripe predictability, repeated chart data, and abstract dummy rectangles).
- Added explicit anti-double-bezel boundaries to concentric radii in [spacing-grids-whitespace.md](kb/01-foundations/spacing-grids-whitespace.md), enforced full-bleed structural variety and single-mention visuals in [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md) and [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md), and stripped remaining warm-paper/`5fr 7fr` defaults from [axes-and-creative-brief.md](kb/02-art-direction/axes-and-creative-brief.md) and [marketing-product-landing.md](kb/04-archetypes/marketing-product-landing.md).

### `v3.1.0` (2026-12-17) — ADSAS UI Geometry, Color Ratio & Anti-Vibecode Promotions
- Distilled the 26-item TikTok `ADSAS` UI/UX collection into [adsas-ui-craft-micro-patterns.md](kb/07-references/adsas-ui-craft-micro-patterns.md) (**44th validated doc**, `0` unpromoted items).
- Promoted **60-30-10 chromatic restraint + hue-tinted neutrals** into [color-surfaces-materiality.md](kb/01-foundations/color-surfaces-materiality.md), **concentric nested border radii** (`outer = inner + padding`) into [spacing-grids-whitespace.md](kb/01-foundations/spacing-grids-whitespace.md), **zero-baseline bar charts + unambiguous dates + skeleton loading** into [saas-dashboard.md](kb/04-archetypes/saas-dashboard.md), and **emoji title/bullet spam + vague hype proof bans** into [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md) and [copy-and-label-clutter.md](kb/06-anti-patterns/copy-and-label-clutter.md).

### `v3.0.0` (2026-12-16) — Anti-AI-Tell Calibration & Direct Manipulation Standard
- Banned subtle LLM giveaways across [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), [copy-and-label-clutter.md](kb/06-anti-patterns/copy-and-label-clutter.md), and [typography-systems.md](kb/01-foundations/typography-systems.md): middle dots (`· `), em dashes (`—`) in UI prose/titles, slashes (`//`), decorative quotes, and the exhausted `Space Grotesk`/`Inter` + italic `Instrument Serif` cliché.
- Updated [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md) and `getChecklist()` in `kb-core.mjs` to reject generic 4-band AI-demo templates (preset pill tabs + flat waveform boxes) in favor of poster framing, sticky multi-plate scroll narratives, and product-native direct manipulation.
- Verified via **Solvang 04 V3**: `0` AI punctuation tells, pure `Archivo` typography, `0` `axe-core` violations, `CLS 0.0021`, `240.6 FPS` / `4.3 ms` p95.

### `v2.0.0` (2026-12-16) — Gen-3 Clean-AI Guardrails & Router Guarantee
- Created `anti-pattern-clean-ai` (**43rd validated doc**) addressing Gen-3 "Clean-AI" homogenization (micro-telemetry badge spam, metric duplication, crude `<rect>`/`<circle>` SVG wireframes, fake gray plinths, `999px` pill navbars on brand sites, and cross-project house-template cloning).
- Updated `routeTask()` (`maxDocs = 10`, secondary `principles` slicing on `deep`) so every `deep` route automatically loads `anti-pattern-clean-ai` (and expressive archetypes load `art-direction-originality`) within `<= 7,000` tokens.
- Added Visual Centerpiece Medium Gate, Single-Mention Fact Rule, parameter-driven CSS/Tailwind examples, and ARIA guards against `aria-required-children` and SVG `nested-interactive` defects; verified on **Solvang V2** (`0` `axe` violations, down from `2` on V1).

### `v1.0.0` (2026-12-16) — Toolkit ROI Gate & Steady-State Ops (Phase 5)
- Audited recurring patterns across all 6 Treatment builds ([phase5-toolkit-roi.md](eval/reports/phase5-toolkit-roi.md)): issued **No-Go** on styled CSS frameworks (preserving aesthetic range) and **Go** on `<= 250`-line headless `primitives/` (`craft-base.css` + `motion-runtime.mjs`).
- Added [maintenance-ops.md](workflows/maintenance-ops.md) and `npm run audit` corpus health telemetry.

### `v0.5.0` (2026-12-16) — Lab Experiments, Batch Runner & 6-Archetype Benchmark (Phase 4)
- Completed 3 empirical `lab/` studies (`01-css-scroll-vs-raf-parallax`, `02-webgl-shader-dpr-budget`, `03-view-transitions-and-glass`; all `0` errors / `0` `axe` violations / `~241 FPS` avg / `4.3 ms` p95) and promoted findings into `kb/`.
- Built `eval/run-batch.mjs` and completed the 6-brief A/B suite (`80.1` -> `88.0`, `+8.0` pts mean uplift; `0` contrast violations on Cycle 2 Treatments); banned `opacity: 0` scroll-reveal traps and `<svg height="auto">`.

### `v0.4.0` (2026-12-16) — Full Corpus Breadth & O(1) Isolation (Phase 3)
- Expanded corpus from `19` to `41` documents covering `portfolio`, `ecommerce`, and `webgl` archetypes, scroll/transition/procedural motion, native WebGL/GLSL, 5 opt-in `stack/` guides, and 6 studio teardowns.
- Enforced strict stack and archetype isolation in `kb-core.mjs` (`O(1)` scaling verified across `micro`, `standard`, and `deep`).

### `v0.3.0` (2026-12-16) — Eval Harness & First A/B Pilot (Phase 2)
- Built isolated Playwright + `axe-core` runner (`eval/measure.mjs`), 6 standardized briefs, and `eval/rubric.md`.
- Ran initial 3-brief A/B pilot (`02`, `03`, `06`: `+6.6` to `+17.1` pts uplift); calibrated muted-text contrast (`>= 4.5:1`), `inert` closed drawers, dashboard `<h1>` scale, and routing stop-words.

### `v0.2.0` (2026-12-16) — MVI Seed Corpus (Phase 1)
- Authored 19 foundational, art-direction, motion, marketing/dashboard archetype, engineering, anti-pattern, and distilled `.local/references/` documents (`0` broken links, `0` warnings).

### `v0.1.0` (2026-12-16) — Core Architecture & Zero-Dep Tooling (Phase 0)
- Established Git/Obsidian layout, YAML frontmatter schema + Decision Headers, CLI (`kb-cli.mjs`), local stdio MCP server (`kb-mcp.mjs`), Windows/macOS global installer (`setup.mjs`), and automated test suite (`test.mjs`).
