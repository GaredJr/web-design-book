# Planck 2.0 Nucleus

*Formerly `web-design-book` / **Frontend Design Knowledge Base** — repo path (`web-design-book`), CLI commands, and the `frontend-design-kb` MCP server & skill ID are preserved unchanged for 100% backwards compatibility.*

A modular, offline-first design intelligence system for **Google Antigravity**, **OpenAI Codex**, and **Obsidian**. Engineered to teach genuine art direction, real-medium interactive proof, calm typographic restraint, curated 90/8/2 color worlds, fluid motion choreography, deep UX flow, and anti-slop judgment across **50 validated Markdown modules** (`0` external runtime dependencies), backed by **telegraphic compact routing** (`router/compact-cache.json`), **4-mode adaptive 1-shot bundling** (`lite` / `standard` / `deep` / `audit`), **15-generator deterministic asset, blueprint & creative-catalog forging** ([design-forge.mjs](tools/design-forge.mjs)), a **license-safe creative element library** (`37` WCAG-verified palettes, `22` styles, `22` procedural backgrounds, `8` editorial footers, `201` MIT WebGPU shader effects, `4+1` SVG filter recipes, `45` font classifications), **63-rule zero-token static anti-slop linting** ([lint-slop.mjs](tools/lint-slop.mjs), + `5` workshop detectors = `68` checks), **7 domain-matched generative craft engines**, **18 automated browser `v7QualityGates`**, and **multimodal local moodboard routing**.

---

## 5-Subsystem Particle Architecture

Planck organizes its entire workflow into five permanent particle subsystems forming one deterministic pipeline:

```text
Quark -> Neutron -> Proton -> Electron -> Photon
```

| Subsystem | Role | Repository Surface & Capabilities |
|---|---|---|
| **Quark** | Foundation & Creative Catalog | `kb/` (**50** validated modules), `tools/data/proverom/` (`398.5 KB`: `37` WCAG palettes w/ `42/24/14/10/10` ratios & `--surface-ink`, `22` styles, `22` procedural backgrounds, `8` editorial footers, `4+1` SVG filters, `45` font classifications, `201` MIT WebGPU shader effects), and `primitives/`. Indivisible design ingredients. |
| **Neutron** | Token Cutter & Compact Router | `router/` (`task-router.md`, `catalog.json`, `compact-cache.json`), [kb-core.mjs](tools/lib/kb-core.mjs), `kb_route`, `kb_read`. 4-mode adaptive 1-shot bundling (`lite` `<=4.5k`, `standard` `<=9.5k` w/ randomized studio, `deep` `<=15.5k`, `audit` `<=4.5k` chars) with `retrievalChars`/`retrievalTokensEst`, `turnDiscipline`, inline `motionRecipe`, and O(1) retrieval (**65–99%** context savings). |
| **Proton** | Designer, Forge & Craft Engines | [design-forge.mjs](tools/design-forge.mjs) (**16** generators incl. **Procedural Candidate Studio**: 20 randomized WCAG palettes, 16 domain-tagged font pairings, 6 procedural layouts + `blueprint` with `densityProfile`, `mobileComposition`, `commercialUx`, `antiOverfit`) and [engines/](engines/README.md) (**7** engines `<= 140` lines each). |
| **Electron** | Deslopper / Static Linter | [lint-slop.mjs](tools/lint-slop.mjs) and `kb_lint` (**63** zero-token static rules + `5` workshop detectors = `68` checks in `<70ms`). Rejects AI slop, `01–05` index numbering, starburst/heading-divider ornaments, flat uniform `<dl>` spec walls, ARIA mismatches, missing favicons, small touch targets, and contrast traps before render. |
| **Photon** | Analyzer & Visual QA | [measure.mjs](eval/measure.mjs) (**18** `v7QualityGates`, Playwright + `axe-core`), `kb_visual_refs`, `kb_checklist({ phase: "review" })`, and [design-review.md](workflows/design-review.md) (`5` Design-Director Critique Questions + `8` review questions + Honest Verification Ledger). Real rendered light & browser truth. |

---

## Release Milestones (Scale of Matter)

| Milestone | Status / Focus | Scope |
|---|---|---|
| **1.7 Hadron** | Shipped — `1.7.0` (Checkpoint `b9f57a0`) | Task-aware `densityProfile`, independent `mobileComposition`, `VISUAL_ECONOMY_CHECKS`, `ADVERSARIAL_CRITIQUE`, `antiOverfit`, retrieval telemetry, and Rule 60 (`87/100` vs `82/100`, mobile height `-50%`, transfer `-60%`, UX `19/20`). |
| **2.0 Nucleus** | **Current Release — `2.0.0` (Planck 2.0 Nucleus)** | **Procedural Candidate Studio** (`crypto.randomInt` entropy: **20 WCAG palettes** [10 curated + 10 fresh OKLCH], **16 domain-tagged font pairings**, **6 procedural layouts**), art-director selection protocol, semantic metadata differentiation, anti-ornament rules, and `63`-rule lint (Rules 61–63). |
| **3.0 Atom** | Planned — **Proton** focus | Deeper generative forging, richer blueprint-to-catalog synthesis, upgraded craft engines. |
| **4.0 Molecule** | Planned — **Electron** focus | AST/CSS-aware multi-file deslopping and cross-page system coherence. |
| **5.0 Crystal** | Planned — **Photon** focus | Automated visual critique, motion telemetry, self-healing multi-viewport QA. |

---

## Token Efficiency & O(1) Scaling

Without progressive routing, an agent loading the full 45-document corpus before starting work would spend **`41,086` tokens** of context. Using [`kb_route`](tools/lib/kb-core.mjs) keeps retrieval strictly **O(1)**—and **v5.0 `compact: true` mode** (`router/compact-cache.json`, mean `212` tok/doc, min `160` / max `239`, `65.4%` smaller than `principles`) cuts routed context by another **64%–75%**:

| Retrieval Tier / Workload | Full Corpus | Standard Route | Compact Route (`compact: true`) | Savings vs Standard | Savings vs Full Corpus |
|---|---:|---:|---:|---:|---:|
| **Tier 0 (`micro`)** — Hover easing polish (`2` docs, cap `500`) | `41,086` | `1,165` | **`423`** | `63.7%` | **`99.0%`** |
| **Tier 1 (`standard`)** — Hero scroll reveal (`5` docs, cap `1,400`) | `41,086` | `3,473` | **`1,110`** | `68.0%` | **`97.3%`** |
| **Stage 1 (`stage: "brief"`)** — Creative lock (`3` docs, cap `900`) | `41,086` | `2,013` | **`682`** | `66.1%` | **`98.3%`** |
| **Stage 2 (`stage: "build"`)** — E-Commerce + engines (`6` docs, cap `1,800`) | `41,086` | `4,069` | **`1,332`** | `67.3%` | **`96.8%`** |
| **Stage 3 (`stage: "review"`)** — Awe & QA gate (`3` docs, cap `900`) | `41,086` | `2,497` | **`630`** | `74.8%` | **`98.5%`** |
| **Tier 2 (`deep`)** — Ops Dashboard (`10` docs, cap `2,600`) | `41,086` | `6,880` | **`2,176`** | `68.4%` | **`94.7%`** |
| **Tier 2 (`deep`)** — Marketing Landing (`10` docs, cap `2,600`) | `41,086` | `6,914` | **`2,239`** | `67.6%` | **`94.6%`** |
| **Tier 2 (`deep`)** — Hardware / E-Commerce (`10` docs, cap `2,600`) | `41,086` | `6,949` | **`2,179`** | `68.6%` | **`94.7%`** |
| **Tier 2 (`deep`)** — 3D Exhibition (`10` docs, cap `2,600`) | `41,086` | `6,965` | **`2,041`** | `70.7%` | **`95.0%`** |
| **Full Corpus (`45` docs)** | `41,086` | `27,577` (`principles`) | **`9,523`** (`compact`) | `65.5%` | **`76.8%`** |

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
2. **Layer 1 — Deterministic Router (`router/`)**: [task-router.md](router/task-router.md) for Markdown navigation, plus auto-generated [catalog.json](router/catalog.json), [INDEX.md](router/INDEX.md), and [compact-cache.json](router/compact-cache.json) (**50 validated documents**, pre-compiled telegraphic slices excluded from `doc_count`).
3. **Layer 2 — Modular Corpus (`kb/`, `workflows/`)**:
   - `01-foundations/`: Hierarchy, typography, color/materiality, spacing/grids, 60fps performance & WCAG accessibility.
   - `02-art-direction/`: 6 calibratable art-direction axes, originality, visual medium gate, anti-demo architecture.
   - `03-motion-interaction/`: Motion choreography, easing/springs, scroll-driven pinning, View Transitions, ambient shaders & cursors, craft micro-details.
   - `04-archetypes/`: Marketing/product, SaaS/dashboard, portfolio/studio, tactile e-commerce, immersive WebGL.
   - `05-engineering/`: Native Web APIs (`modern-css-motion-and-materials`, `webgl-canvas-and-shaders`, library matrix) + isolated `stack/` guides (`React/Next/Astro`, `Tailwind`, `Motion`, `GSAP/Lenis`, `Three.js/R3F`).
   - `06-anti-patterns/`: Gen-1/2 AI slop, copy/punctuation clutter, and [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md) (Gen-3 Clean-AI homogenization).
   - `07-references/`: Distilled teardowns (Linear, Stripe, Teenage Engineering, Locomotive, Obys, Active Theory & Resn, [caveman-world-building-craft.md](kb/07-references/caveman-world-building-craft.md), plus local visual clusters).
   - `workflows/`: Design process, adversarial visual QA ([design-review.md](workflows/design-review.md)), reference dissection, contribution rules, and steady-state maintenance ([maintenance-ops.md](workflows/maintenance-ops.md)).
4. **Layer 3 — Tooling, Generative Craft Engines & Quarantined Sandbox (`tools/`, `engines/`, `lab/`, `eval/`, `primitives/`)**:
   - `tools/`: Zero-dependency CLI ([kb-cli.mjs](tools/kb-cli.mjs)), cross-repo stdio MCP server **Planck 1.6 Hadron (`1.6.0`)** ([kb-mcp.mjs](tools/kb-mcp.mjs): **8 tools** — **Neutron** `kb_route`/`kb_read`/`kb_search`, **Proton** `kb_forge`/`kb_engine`, **Electron** `kb_lint`, **Photon** `kb_visual_refs`/`kb_checklist`), deterministic 15-generator asset, blueprint & creative-catalog forge ([design-forge.mjs](tools/design-forge.mjs)) backed by **Quark** catalog `tools/data/proverom/` (`398.5 KB`, MIT + clean-room distilled specs), zero-token 59-rule static anti-slop linter (+ `5` workshop detectors = `64` checks, [lint-slop.mjs](tools/lint-slop.mjs)), Windows/macOS global installer ([setup.mjs](tools/setup.mjs)), and automated suite ([test.mjs](tools/test.mjs)).
   - `engines/`: 7 parameterized generative engines (`<= 140` lines each, loaded on demand via `kb_engine`): [choreo-motion.mjs](engines/choreo-motion.mjs), [canvas-viz-stage.mjs](engines/canvas-viz-stage.mjs), [live-dom-workbench.mjs](engines/live-dom-workbench.mjs), [webgl-light-field.mjs](engines/webgl-light-field.mjs), [glsl-background-blitter.mjs](engines/glsl-background-blitter.mjs), [kinetic-scroll-stage.mjs](engines/kinetic-scroll-stage.mjs), and [tactile-spring-controls.mjs](engines/tactile-spring-controls.mjs) ([engines/README.md](engines/README.md)).
   - `lab/`: 3 empirical CSS Scroll-Driven, WebGL DPR, and View Transitions studies (`~241 FPS` / `4.3 ms` p95).
   - `eval/`: 6 benchmark briefs, scoring rubric, Playwright + `axe-core` runner (`measure.mjs`), Option B batch runner (`run-batch.mjs`), and A/B reports.
   - `primitives/`: Opt-in, aesthetic-neutral [craft-base.css](primitives/craft-base.css) + [motion-runtime.mjs](primitives/motion-runtime.mjs) (`<= 250` lines combined, zero runtime dependencies, excluded from `catalog.json`).

---

## Quickstart & Operations

Requires **Node.js >= 18** (`0` dependencies for all core tooling).

```bash
# Validate frontmatter, relative links, token estimates, and media hygiene
npm run validate

# Rebuild router/catalog.json, router/INDEX.md, and router/compact-cache.json
npm run index

# v5.0 Ultra-Lean compact routing & reading (~160-240 tok/doc)
node tools/kb-cli.mjs route --task "build product flagship" --archetype marketing --budget deep --compact --json
node tools/kb-cli.mjs read anti-pattern-clean-ai --mode compact

# Route across 3 creative stages (append --compact for <=900 / <=1,800 / <=900 tok caps)
node tools/kb-cli.mjs route --task "build hardware launch page" --archetype ecommerce --stage brief --compact --json
node tools/kb-cli.mjs route --task "build hardware launch page" --archetype ecommerce --stack native,css --stage build --compact --json

# Generate zero-dependency design artifacts & explore the creative catalog (15 generators)
node tools/kb-cli.mjs forge blueprint --archetype marketing --domain "editorial audio" --json
node tools/kb-cli.mjs forge catalog --query glass
node tools/kb-cli.mjs forge catalog --type effects --category Blurs --limit 5
node tools/kb-cli.mjs forge palette --id farge-lido
node tools/kb-cli.mjs forge background --id bak-filt
node tools/kb-cli.mjs forge style --id stil-claymorphism
node tools/kb-cli.mjs forge footer --id fot-lavering
node tools/design-forge.mjs foundation --preset obsidian-lime --pairing neo-grotesque --density balanced --out foundation.css
node tools/design-forge.mjs palette --preset obsidian-lime --out tokens.css
node tools/design-forge.mjs type-scale --pairing google-sans-clean --density editorial --json
node tools/design-forge.mjs layout --max-width 1200 --nav-height 72 --rhythm spacious --out layout.css
node tools/kb-cli.mjs forge iso-stage --layers Entry,Router,Corpus,Tooling --json
node tools/kb-cli.mjs forge conveyor-stage --stations Router,Forge,Lint,QA --accent "#c6f24e" --json
node tools/kb-cli.mjs forge icons --size 18 --stroke-width 1.6 --json
node tools/kb-cli.mjs forge sprite --role inspector --accent "#c6f24e" --json
node tools/kb-cli.mjs forge monument --text "DESIGN BOOK" --style pixel --depth 8 --json
node tools/kb-cli.mjs forge mosaic --color "#c6f24e" --seed 7 --json

# Run zero-token static anti-slop linter (<50ms, exit 1 on errors)
node tools/lint-slop.mjs --dir ./dist --json
node tools/kb-cli.mjs lint --dir ./dist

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

### Planck 2.0 Nucleus (2026-12-26)
- **Built from the `1.7 Hadron` blind Kestrel audit (`87/100` vs `82/100`, mobile height `-50%`, transfer `-60%`, UX `19/20`) and direct visual review of remaining `seed=1` repetition & ornament slop:**
  - **Procedural Candidate Studio (`design-forge.mjs`, `kb-mcp.mjs`, `kb-cli.mjs`):** Added `forgeCandidateStudio()` (`generator: "studio"` + auto-embedded in `kb_route({ bundle: true })`) using runtime `crypto.randomInt` entropy when `seed` is omitted. Emits **20 WCAG-verified palettes** (10 curated + 10 fresh OKLCH avoiding dark+lime, cyan-obsidian, and beige/terracotta), **16 domain-tagged Google Font pairings** (grotesque, condensed, geometric, editorial-serif explicitly tagged *editorial only*, technical), and **6 procedurally composed layout recipes** (orthogonal Hero × Nav × Rhythm × Mobile, zero hero duplication or `01–05` badges). Also removed fixed `seed: 1` default from `forgeBriefBlueprint`.
  - **Semantic Metadata Differentiation & Anti-Ornament (`kb-core.mjs`, `visual-hierarchy-composition.md`, `ux-interaction-and-flow.md`):** Enforces bold savings badges + dollars saved, color-coded score tiles/mini bars, struck/recessed regular prices, and quiet inline release dates instead of flat identical `<dl>` rows. Bans `01–05` ordinal prefixes, starburst/Claude glyphs or radial heading SVGs, stretched heading divider lines, and duplicate hero bands below the spotlight.
  - **Electron Lint (`60 → 63` static rules + `5` workshop detectors = `68` checks):** Added Rule 61 (`decorative-index-numbering`), Rule 62 (`starburst-or-heading-rule-slop`), and Rule 63 (`uniform-metadata-spec-wall`).

### Planck 1.7 Hadron (2026-12-26)
- **Follow-up to the verified Planck 1.6 Hadron blind Kestrel A/B win (`gpt-6.3-astra`):**
  | Metric | Vanilla | Planck 1.6 Hadron | Delta |
  |---|---:|---:|---:|
  | Quality score | `80/100` | **`86/100`** | **`+6`** |
  | Visual Identity | `16/20` | **`18/20`** | **`+2`** |
  | Engineering & A11y | `12/20` | **`18/20`** | **`+6`** |
  | Mobile `axe` serious | `31` | **`0`** | **`-31`** |
  | Turns / Cost | `13` / `\$1.2832` | **`12`** / `\$1.3205` | **`+\$0.0373` (`+2.91%`)** |
  | Quality / `\$1.00` | `62.34` | **`65.13`** | **`+4.46%`** |
  | Quality / 100k tok | `14.56` | **`15.27`** | **`+4.88%`** |
- **Key 1.7 Hadron additions (sharper judgment, zero house-style overfitting):**
  - **Task-Aware Information Density (`design-forge.mjs`, `visual-hierarchy-composition.md`):** Added 6 intent-driven `densityProfile`s (*Marketing*, *Dashboard*, *Marketplace*, *Docs*, *Portfolio*, *Productivity*) + explicit `antiOverfit` guard.
  - **Independent Mobile Composition (`design-forge.mjs`):** Added `mobileComposition` to every direction (re-architect sidebars/rails into strips, drawers, or summaries on `<640px` instead of blind 1-col stacking).
  - **Visual Economy & Final Adversarial Critique (`kb-core.mjs`, `workflows/design-review.md`):** Added `VISUAL_ECONOMY_CHECKS` (5 checks) and `ADVERSARIAL_CRITIQUE` (5 targets, fix meaningful defects without redesigning identity).
  - **Retrieval Telemetry & Leaner `standard` Bundle (`kb-mcp.mjs`, `eval/bench-blind.mjs`):** Trimmed `standard` bundle target to `<=7,800` chars, added `retrievalChars`/`retrievalTokensEst` to every bundle, and extended `eval/bench-blind.mjs tokens` to count MCP retrieval calls/tokens separately.
  - **Electron Rule 60 (`59 → 60` static rules + `5` workshop detectors = `65` checks):** Added `header-action-aria-mismatch` catching header/nav buttons whose `aria-label` prefixes or mismatches visible text.

### Planck 1.6 Hadron (2026-12-26)
- **Root-cause fixes from the 1.5 Hadron blind A/B benchmark (`86` vs `80`, `$1.73` vs `$1.28`, `16` vs `16` originality, `21` turns):**
  - **Neutron 4-Mode Adaptive Bundle Routing (`kb-mcp.mjs`, `kb-core.mjs`, `kb-cli.mjs`):** Added `mode: "lite" | "standard" | "deep" | "audit"` so `lite` (`<=4.5k` chars) ships 2 compact docs + 6-point `engineeringFloor`, `standard` (`<=8.5k` chars) replaces unbundled full engine dumps with an inline `motionRecipe` (`recommended_engines: []`, zero engine chase), `deep` (`<=15k` chars) loads prioritized docs + full primary engine + `kb_visual_refs` pointer, and `audit` (`<=4.5k` chars) returns compact review slices + the **5 Design-Director Critique Questions** (`Identity`, `Restraint`, `Hierarchy`, `Originality`, `Polish`). Attached `turnDiscipline` (`<=3` files for 1-page apps, batched writes, zero redundant API probe loops, `<=12` turns target) to every bundle.
  - **Proton Opinionated Visual Divergence (`design-forge.mjs`):** Replaced generic storefront `compositionDirections` with `daylight-editorial-catalog` (light: `gallery-bone`/`electric-red`), `sidebar-ledger-market` (light: `chalk-klein`/`cobalt-print`), and `split-cinema-showcase` (dark: `graphite-tungsten`/`monochrome-void`), each carrying explicit `wireframeSkeleton` and `brandTypography`. Strictly locked `colorWorld.polarity`/preset to `selectedDirection.polarity`, and added top-level `categoryDefaultToBreak` (explicit Steam-clone refusal) and `commercialUx`.
  - **Commercial UX & 6-Point Engineering Floor (`kb/01-foundations/ux-interaction-and-flow.md`):** Codified 1-click buy/card actions, full catalog visibility (`<=40` items), explicit `Remove`/sort labels, inline SVG favicon, and the 6-point engineering stability floor.
  - **Electron Lint (`57 → 59` static rules + `5` workshop detectors = `64` checks):** Added Rule 58 (`spotlight-aria-label-mismatch`) covering HTML/inline JS/JS template literal `aria-label` prefixes (`Feature `, `Spotlight`, `Select `, `View `, `Show `) and Rule 59 (`missing-favicon-link`) flagging `<head>` documents missing `<link rel="...icon...">`.
  - **Photon Critique Framework (`workflows/design-review.md`):** Added the 5-row **Design-Director Critique Questions** table (`Identity`, `Restraint`, `Hierarchy`, `Originality`, `Polish`).

### Planck 1.5 Hadron (2026-12-26)
- **Root-cause fixes from the Kestrel blind A/B benchmark (6.3 Astra: `85/100` With vs `76/100` Without, `$1.5258` vs `$1.2832`, `15 vs 15` Visual Identity):**
  - **Neutron 1-Shot Adaptive Bundle Routing (`kb-mcp.mjs`, `kb-core.mjs`):** Added `mode: "lite"|"standard"|"deep"` and `bundle: true` to `kb_route` so routed compact docs, 3-direction blueprint, palette tokens, and single domain-matched engine return in **1 MCP turn instead of 5** (skipping `kb_visual_refs` unless `deep` mode or requested). Separated `ecommerce` from `isHardware` in `recommendedEnginesFor` so storefronts get `['choreo-motion', 'live-dom-workbench']` instead of rotary dials/WebGL.
  - **Proton 3-Direction Composition Lock (`design-forge.mjs`):** Retired `obsidian-lime` from default fallbacks (kept only when explicitly passed) and switched defaults to `gallery-bone` / `electric-red` / `cobalt-print`. Added 3 genuinely distinct structural `compositionDirections` + `selectedDirection` (for storefronts: *Editorial Print Catalog*, *Curated Magazine Merchandising*, *Dense Discovery Ledger*), tailored storefront chapters, and an anti-Steam-clone ban.
  - **Electron Compact Lint (`54 → 57` rules + `5` workshop detectors = `62` checks):** Defaulted `kb_lint` to compact JSON (omitting verbose `snippet` fields unless `compact: false`) to eliminate multi-turn truncation. Added Rule 55 (`small-mobile-touch-target`), Rule 56 (`dynamic-aria-label-mismatch`), and Rule 57 (`muted-footer-link-contrast`).
  - **Photon Multi-Viewport & Dialog QA (`eval/measure.mjs`):** Upgraded touch target checks to verify both `width` and `height` (`>= 44×44` mobile, `>= 32×32` desktop), enabled `axe-core` on `1280px`, `390px`, and `320px` plus open-dialog/drawer `axe` + `Esc` verification, replaced silent `null -> 0` coercion with explicit `status: "unverified"`, and emitted compact `failures` JSON alongside on-disk `metrics.json`.
  - **Neutral Blind Benchmark Helper ([eval/bench-blind.mjs](eval/bench-blind.mjs)):** Zero-dependency CLI to randomize/copy blinded `candidate-a`/`candidate-b` folders (stripping identifying comments and writing the key outside the blind dir) and parse exact Codex rollout token/USD usage.

### Planck 1.2 Hadron (2026-12-26)
- **Presentation Over Documentation (3 validated KB modules updated):** Updated [ux-interaction-and-flow.md](kb/01-foundations/ux-interaction-and-flow.md), [visual-hierarchy-composition.md](kb/01-foundations/visual-hierarchy-composition.md), and [copy-and-label-clutter.md](kb/06-anti-patterns/copy-and-label-clutter.md) to codify clean **2-up side-by-side paired comparisons** (no range-slider widgets or brief walls), **Centered Backdrop Staging** over unboxed living artwork, **uncluttered dark chapters** (zero neon aqua on dark ink), **native `prefers-reduced-motion: reduce`** (no navbar `Pause motion` toggle slop), lean DOM targets (`<= 600` nodes), and **edge-cached live badges** (same-origin `/api/stars` instead of unauthenticated client `api.github.com` fetches).
- **Proton Forge upgrades ([design-forge.mjs](tools/design-forge.mjs)):** Added the WCAG-verified **`electric-red`** palette preset (`#fafaf6` Ghost White, `#101917` Jet Black, `#d52b1a` Action Red, `#ff3824` Electric Red, `#61736d` Grey Olive) and the **`Centered Backdrop`** composition archetype + chapter deck.
- **Electron static linter (`52 → 54` rules + `5` workshop detectors = `59` checks):** Expanded neon cyan/aqua detection to flag `#41ead4` and `#2dd4bf` on dark ink, and added Rule 53 (`pause-motion-chrome-slop`) and Rule 54 (`hero-telemetry-slop`).
- **Carries forward Planck 1.1 Hadron tooling:** `choreo-motion.mjs` bottom-of-page scroll-spy fallback + `[data-auto-dock]` auto-tuck/reveal, `eval/measure.mjs` `mobile-320` (`320×640`) overflow gate, Rule 51 (`unconstrained-floating-dock`), and Rule 52 (`inaccessible-range-or-clipboard`).
- Synced `package.json` (`1.2.0`), `kb-mcp.mjs`, `AGENTS.md`, `SKILL.md`, `tools/setup.mjs`, `tools/lib/kb-core.mjs`, [engines/README.md](engines/README.md), [workflows/design-review.md](workflows/design-review.md), and [test.mjs](tools/test.mjs) (21 test blocks).

### Planck 1.5 Hadron (2026-12-25)
- **Introduced Planck 1.0 Hadron (`1.0.0`):** Unifies the `v7.5`/`v7.9` craft spine, 50-doc foundation, creative element catalog, 15 forge generators, 7 craft engines, 50 static lint rules (+ 5 workshop detectors), 18 browser `v7QualityGates`, and 8 MCP tools under the **5-subsystem particle architecture**: **Quark -> Neutron -> Proton -> Electron -> Photon**.
- **Established the Scale of Matter milestone roadmap:** **1.0 Hadron** (current unified foundation) -> **2.0 Nucleus** (Neutron / adaptive token cutting) -> **3.0 Atom** (Proton / deeper forging & craft engines) -> **4.0 Molecule** (Electron / AST/CSS-aware multi-file deslopping) -> **5.0 Crystal** (Photon / automated visual critique & self-healing QA).
- **100% backwards compatible:** Repository path (`web-design-book`), CLI commands (`tools/kb-cli.mjs`, `tools/design-forge.mjs`, `tools/lint-slop.mjs`, `eval/measure.mjs`), MCP tool names, and skill ID (`frontend-design-kb`) remain unchanged.
- Rebranded documentation across `README.md`, `AGENTS.md`, `SKILL.md`, [engines/README.md](engines/README.md), and [workflows/design-review.md](workflows/design-review.md) (`last_verified: 2026-12-25`).

### `v7.9.0` (2026-12-25) — Creative Element Catalog, GLSL Background Blitter & Unified v7.5 Release
- **Unified `v7.5` art-direction upgrades + creative asset library** into one clean release (**50 validated docs**, **15 forge generators**, **7 craft engines**, **50 static lint rules**, **18 browser quality gates**, **8 MCP tools**).
- **License-safe creative element catalog** (`tools/data/proverom/`, `398.5 KB` total) loaded from foreign working directories via [creative-catalog.mjs](tools/lib/creative-catalog.mjs): **`37` WCAG-verified palettes** (`42/24/14/10/10` swatch ratios, `in oklab` gradients, `--surface-ink` polarity-flip decoupling), **`22` style recipes** (structured tokens, pitfalls & slop risk), **`22` procedural background specs**, **`8` editorial footer compositions**, **`4+1` SVG filter recipes** (`f-leire`, `f-krom`, `f-riss`, `f-pensel` + film grain), **`45` font classifications**, and **`201` MIT-licensed WebGPU shader effects** (`@shader-effects-inc/shaders` / `typegpu`, `1,881` controls across `10` categories). Zero raw `.frag`, `.woff2`, images, or bundled `effekter.js` committed; MIT vs clean-room attribution tracked in [LICENSE-ATTRIBUTION.md](tools/data/proverom/LICENSE-ATTRIBUTION.md).
- **7th zero-dependency craft engine:** Added [glsl-background-blitter.mjs](engines/glsl-background-blitter.mjs) (`133` lines, `<= 140` cap) — clean-room single offscreen WebGL2 → 2D multi-canvas blitter (`aurora`, `contour`, `ripple`, `grain-mesh`, `halftone`), DPR `<= 1.5`, `>30ms` throttle, pointer lerp `0.12`, offscreen sleep, and `t = 8.0` reduced-motion freeze.
- **Expanded [design-forge.mjs](tools/design-forge.mjs) from `11` to `15` generators + blueprint integration:** Added `catalog`, `background`, `style`, and `footer`, extended `palette` with `--id` (`--surface-ink` decoupling & WCAG checks), and enriched `forgeBriefBlueprint` with polarity-matched `catalogHints` (`paletteId`, `backgroundId`, `styleId`, `footerId`) so every blueprint pairs v7.5 art direction with concrete remixable specimens.
- **Added 3 validated KB guides (`47 → 50` docs):** [color-and-surface-territories.md](kb/02-art-direction/color-and-surface-territories.md), [css-background-and-texture-systems.md](kb/05-engineering/native/css-background-and-texture-systems.md), and element-focused [proverom-tlbonnerud.md](kb/07-references/proverom-tlbonnerud.md), plus additive updates to [tailwind-craft-tokens.md](kb/05-engineering/stack/tailwind-craft-tokens.md) and [real-medium-interactive-demos.md](kb/03-motion-interaction/real-medium-interactive-demos.md).
- **Fixed `forgeFooter` color shape bug:** Mapped `scrimColors: { ground, text }` properly so all `8` footers emit WCAG `>= 4.5:1` contrast (e.g. `fot-lavering` `#FEF5E3`/`#14318F` at `10.39:1`).
- Synced `package.json`, `kb-mcp.mjs`, `AGENTS.md`, `SKILL.md`, `setup.mjs`, `engines/README.md`, `workflows/design-review.md`, and [test.mjs](tools/test.mjs) to **`v7.9.0`**.

### `v7.5.0` (2026-12-25) — Curated Color Worlds, Quiet Type Voices, Non-Formulaic Compositions, Choreo Motion, UX Flow & 50-Rule Lint
- **Broke the 5-band marketing funnel formula:** Upgraded `forgeBriefBlueprint` in [design-forge.mjs](tools/design-forge.mjs) with **6 `compositionArchetype`s** (incl. **Quiet Void** centered title over living atmospheric backdrop, Living Stage First, Editorial Magazine Spread, Panoramic Horizon, Direct Workspace / Storefront, Swiss Monograph), `typeVoice`, `colorWorld`, `motionGrammar`, `uxPriority`, and **`3–5` varied chapters**.
- **Curated 90/8/2 color worlds & harmony modes:** Added 5 neutral-dominant presets (`gallery-bone`, `chalk-klein`, `graphite-tungsten`, `monochrome-void`, `sage-mineral`) plus `--harmony <neutral-signal|monochrome|split-temperature|saturated-block>` on custom hues.
- **Restrained typographic scale voices:** Added `whisper` (`h1` ~`34–54px`, `h2` ~`22–31px`, weight `600`) and `refined` (`h1` ~`40–64px`, `h2` ~`26–38px`) densities; moderated `balanced`/`editorial` `h2` ceilings to eliminate screaming massive headings on every screen.
- **6th zero-dependency craft engine:** Added [choreo-motion.mjs](engines/choreo-motion.mjs) (`<= 140` lines) delivering never-blank `[data-reveal]` observers, passive pointer sheen (`--mx`/`--my`), `--page-scroll` / `--band-progress`, and `aria-current="location"` scroll-spy.
- **47th validated KB doc & deep UX focus:** Added [ux-interaction-and-flow.md](kb/01-foundations/ux-interaction-and-flow.md) (`foundation-ux-flow`), **8th visual review question** (`Feel, Restraint & UX Flow`), and **18th `v7QualityGates` check** (`uxFocusReady`) in [measure.mjs](eval/measure.mjs) with `cleanDesktopFold` relaxed to `0.72..1.25` for Quiet Void / calm heroes.
- **Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `44` to `50` zero-token static rules:** added `dead-dummy-control`, `screaming-section-headings`, `monotonous-card-grid-slop`, `missing-ux-feedback`, `formulaic-funnel-cliche`, and `generic-ai-buzzwords`.
- Synced `kb-mcp.mjs`, `kb-cli.mjs`, `package.json`, `AGENTS.md`, `SKILL.md`, `setup.mjs` global pointer, and [test.mjs](tools/test.mjs) (17 test groups) to **`v7.5.0`**.

### `v7.1.0` (2026-12-24) — Zero Palette Clones, Zero Clipping, Bulletproof Canvas, 44-Rule Lint & 17 Browser Gates
- Hardened the KB after auditing the 4-site `v7.0.0` blind stress-test batch (`p08` Sieve CLI, `p0801` Calibre V-04 watch, `p0802` KOREN M1 audio preamp, `p0803` HALIDE studio):
  - **Fixed dark warm-hue pastel-peach clone bug** in [design-forge.mjs](tools/design-forge.mjs) (`forgePalette` now emits neutral-tinted dark grounds + burnished gold/vermilion instead of gamut-clipped `#ffb199` peach across `p0801`–`p0803`) and replaced amber-brown fog in [webgl-light-field.mjs](engines/webgl-light-field.mjs) with neutral silver-slate optical refraction + `#hex` `toVec3()` palette support.
  - **Fixed blank deferred `<canvas>`** in [canvas-viz-stage.mjs](engines/canvas-viz-stage.mjs) (forces `resize()` + `renderFrame()` immediately on `IntersectionObserver` reveal, preventing `p0801`'s empty black Chapter 3 box).
  - **Fixed wide-font hero clipping & silent mobile `1fr` slicing** in [design-forge.mjs](tools/design-forge.mjs): added per-pairing `heroScale` (`Syne`: `0.76`, `Bricolage`: `0.90`, `Fraunces`: `0.94`), `overflow-wrap: break-word`, `white-space: nowrap` metrics, and `minmax(0, 1fr)` + `min-width: 0` on mobile grids. Added `closingPattern` rotation to `forgeBriefBlueprint`.
  - **Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `38` to `44` zero-token static rules**: added `fake-gps-coordinates`, `scrollable-region-unfocusable` (error), `invalid-dialog-landmark`, `mobile-grid-clip-trap`, `warm-espresso-peach-clone`, and `consecutive-split-layout`. Tightened `disguised-step-prefix` (`Step N of M`, `PLATE I`, `DISCIPLINE I`, `PL-A`) and `staccato-slogan-spam` (`>= 4` period-ended `h1`/`h2` regardless of word count).
  - **Upgraded [measure.mjs](eval/measure.mjs) from `15` to `17` `v7QualityGates`**: added `noClippedTextOrElements` (silent `overflow-x: clip` right-edge slicing + chopped `h1`/`h2` detection) and `goodCls` (`<= 0.10`), plus smart full-bleed backdrop `<canvas>` skipping on `fixedChromeOverlaps` while catching foreground `<p>`/`<dl>`/`<dd>` dock overlap (`p0803`).
  - Synced `kb-mcp.mjs`, `kb-cli.mjs`, `package.json`, `AGENTS.md`, `SKILL.md`, `setup.mjs` global pointer, and [test.mjs](tools/test.mjs) (16 test groups) to **`v7.1.0`**.

### `v7.0.0` (2026-12-24) — Real-Medium Interactive Proof, Blueprint Divergence, 5 Engines, 38-Rule Lint & 15 Browser Gates
- Major architectural leap eliminating the visual AI-slop ceiling exposed by the `p07` (`kestrel`) blind stress-test: toy 5-box `<svg><rect>` flowcharts, chunky flat cyan hero bars, bolted-on rotary synth knobs on software CLIs, 4 stacked dark rounded widget cards on pale mint/cyan grounds, staccato `"X. Zero Y."` slogans, dimmed-beat WCAG contrast failures, skipped heading levels (`h1→h3`), fixed bottom-dock hero collisions, and faint/invisible benchmark bars.
- Added **2 new zero-dependency craft engines** (`3 -> 5` total, [engines/README.md](engines/README.md)): [canvas-viz-stage.mjs](engines/canvas-viz-stage.mjs) (HiDPI 2D `<canvas>` interactive stage with `dpr <= 2`, offscreen sleep, spring-damped pointer scrub, reduced-motion static frame) and [live-dom-workbench.mjs](engines/live-dom-workbench.mjs) (real clickable/filterable DOM product-proof controller with keyboard nav, ARIA states, and sliding `translate3d` indicator). Upgraded `routeTask()` `recommendedEnginesFor()` to match engines strictly to domain (`live-dom-workbench`/`canvas-viz-stage` for software/CLI/SaaS; `tactile-spring-controls` reserved for hardware/audio ONLY).
- Added **46th validated KB module** [real-medium-interactive-demos.md](kb/03-motion-interaction/real-medium-interactive-demos.md) (`motion-real-demos`) codifying the Domain-to-Medium Proof Matrix, anti-toy-SVG bans, surface polarity commitment, safe `--ink-dim` contrast, dock clearance, and grounded headline voice.
- Upgraded [design-forge.mjs](tools/design-forge.mjs) (`10 -> 11` generators): added **`blueprint`** zero-token creative-divergence generator (territory, non-cloned nav, domain-matched demo medium, 5 unique chapters, safe hue/scheme, and brief-specific bans); added **`--scheme`** (`minimal | editorial | darkroom | hardware | swiss`) + WCAG-verified **`--ink-dim`**, **`--inv-bg`**, and **`--ink-dim-inv`** (`>= 4.5:1` checked in `allPass`) to `palette`; added **`--dock-clearance: 5.5rem`** and laptop-fold media rules to `layout`.
- Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `30` to **`38` zero-token static rules** (+ tightened `status-dot-eyebrow` for widget LED dots): added **`toy-svg-diagram`**, **`bolted-hardware-metaphor`**, **`dark-widget-card-stack`**, **`cyan-obsidian-dev-cliche`**, **`staccato-slogan-spam`**, **`heading-order-skip`** (error), **`dimmed-contrast-trap`**, and **`floating-dock-collision`**.
- Upgraded [measure.mjs](eval/measure.mjs) to **`schema_version: 3`** with **`15` `v7QualityGates`** (retaining all 11 `v6QualityGates` + **`cleanLaptopFold`**, **`noFixedChromeOverlap`**, **`noInvisibleVisuals`**, and **`zeroSmallTouchTargets`**).
- Exposed `checklist` and `forge blueprint` in [kb-cli.mjs](tools/kb-cli.mjs), bumped [kb-mcp.mjs](tools/kb-mcp.mjs), `package.json`, `AGENTS.md`, `SKILL.md`, `setup.mjs` global pointer, and [test.mjs](tools/test.mjs) (15 test groups) to **`v7.0.0`**.

### `v6.6.0` (2026-12-24) — Living Motion Budget, Nav/Silhouette Variety, 30-Rule Lint & Scroll-Sweep QA
- Hardened the skill after the `p06` (`vernier`) stress-test caught zero ambient motion, cloned `[logo | 3 links | dark CTA]` navbars, repeated `left-heading + right-block` sections, boring `<input type="range">` + 3-tab slider demos, bare `01/02/03` numerals, mismatched button `aria-label`s, and `content-visibility: auto` blank rows during full-page Playwright captures.
- Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `27` to **`30` zero-token static rules**: added **`static-dead-page`** (warning when multi-section sites with CSS/JS have `0` `@keyframes`, `0` `animation-timeline`, and `0` JS animation hooks), **`label-content-name-mismatch`** (error matching `axe-core`), and **`boring-slider-demo`** (warning for `<input type="range">` paired with preset tabs). Expanded `disguised-step-prefix` to catch bare `01`–`09` numeral spans and tightened `missing-ui-icons` to `>= 3` inline UI SVG icons on `>= 6`-control pages.
- Added a scroll-sweep before `fullPage: true` screenshot capture in [measure.mjs](eval/measure.mjs) so `content-visibility: auto` sections paint during automated QA.
- Updated [design-process.md](workflows/design-process.md), [design-review.md](workflows/design-review.md), [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md), [motion-choreography.md](kb/03-motion-interaction/motion-choreography.md), [performance-accessibility.md](kb/01-foundations/performance-accessibility.md), [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), `getChecklist()`, `kb-mcp.mjs`, `kb-cli.mjs`, `package.json`, `AGENTS.md`, `SKILL.md`, `setup.mjs` global pointer, and [test.mjs](tools/test.mjs) (14 test groups) to **`v6.6.0`**.

### `v6.5.0` (2026-12-24) — Anti-Clone Originality, 27-Rule Lint (ARIA + House Uniform), Anti-Blank-SVG & Mobile Guards
- Fixed the **Gen-5 "KB Forge-Uniform" cloning** caught in the `p05` blind stress-test (unrelated projects stacking `brand-matrix` + CLI hero + `conveyor-stage` + `0 4px 0` paper card + `mosaic` + pixel `monument`). Split [design-forge.mjs](tools/design-forge.mjs) `listForges()` and `kb_forge` into **`utility`** (`palette`, `type-scale`, `layout`, `foundation`, `icons`) vs. **`optional-workshop`** (`iso-stage`, `conveyor-stage`, `sprite`, `monument`, `mosaic` — max 1 only when playful craft fits), and mandated a fresh **Aesthetic Territory** + **unique bespoke brand mark** per project.
- Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `24` to **`27` zero-token static rules**: added **`aria-label-on-generic`** (error: flags `aria-label` on `<div>`/`<span>` without a non-generic `role`), **`invalid-tabpanel-element`** (warning: flags `role="tabpanel"` on semantic `<article>`/`<section>`), and **`kb-house-uniform`** (warning: flags `>= 3` optional KB workshop generators stacked together).
- Updated [performance-accessibility.md](kb/01-foundations/performance-accessibility.md), [design-process.md](workflows/design-process.md), [design-review.md](workflows/design-review.md), [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md), [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), and `getChecklist()`: render static SVGs inline with `content-visibility: auto` (no scroll-only blank `IntersectionObserver` holes), enforce mobile `overflow-x` + `44px` touch targets, and run the **Anti-Clone Check** alongside the 4 separate visual review questions.
- Bumped `kb-mcp.mjs`, `kb-cli.mjs`, `package.json`, `AGENTS.md`, `SKILL.md`, `setup.mjs` global pointer, and [test.mjs](tools/test.mjs) (13 test groups) to **`v6.5.0`**.

### `v6.4.0` (2026-12-24) — Honest QA, Separate Visual Review Questions, Pass-1 Perf & Cross-Agent Sync
- Hardened the skill against real-world multi-pass failure modes (treating clean build + static lint as strong design, disconnected Hero→Chapter 2 framing, repeated colored section labels/uniform cadences, equal-weight map pins, improvised ad-hoc SVG icons, bloated unused animation bundles, un-rerun Lighthouse scores, and silent unverified handoffs).
- Upgraded [lint-slop.mjs](tools/lint-slop.mjs) from `22` to **`24` zero-token static rules**: added `repeated-section-eyebrow` (`>= 3` sections opening with repeated eyebrow/kicker/section-label tags) and `uniform-section-cadence` (`>= 4` sections sharing the exact same non-empty layout class). Added explicit `scope: "hygiene-only"` + `advisory` metadata and CLI warning noting lint cannot verify composition, hierarchy, continuity, transitions, or mobile performance.
- Updated [design-review.md](workflows/design-review.md), [design-process.md](workflows/design-process.md), [visual-hierarchy-composition.md](kb/01-foundations/visual-hierarchy-composition.md), [performance-accessibility.md](kb/01-foundations/performance-accessibility.md), [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), and `getChecklist()` in [kb-core.mjs](tools/lib/kb-core.mjs) with the **4 Separate Visual Review Questions** (**Composition, Hierarchy, Alignment, Section Connection**), **Marker/Pin Hierarchy**, **Pass-1 Icon & Bundle Budgets** (`<= 30 KB` gzipped JS target for content sites, deferred offscreen heavy media/canvas, Lighthouse mobile `>= 90` target), and the mandatory **Verified vs. Unverified Handoff Ledger**.
- Upgraded `buildPointerSkill()` in [setup.mjs](tools/setup.mjs) from the outdated pre-v5 pointer to the full **v6.4 Ultra-Lean Global Pointer** and bumped `kb-mcp.mjs`, `package.json`, `AGENTS.md`, `SKILL.md`, and [test.mjs](tools/test.mjs) (12 test groups) to **`v6.4.0`**.

### `v6.3.0` (2026-12-23) — Living Conveyor Stage, Neo-Grotesque Scale, Inline Icon Kit & Anti-Generic Linting
- Expanded [design-forge.mjs](tools/design-forge.mjs) from `7` to **`10` deterministic generators**: added `conveyor-stage` (animated isometric V-shaped conveyor assembly line with gliding artifact cubes, glowing station arches, exact `aria-label` matching, and 4 animated `crispEdges` pixel craft workers), `icons` (18 crisp inline SVG UI icons including bespoke `brand-matrix` emblem), and `sprite` (standalone animated pixel craft sprites for card/footer ledges: `inspector`, `mason`, `builder`, `surveyor`).
- Added neutral neo-grotesque pairings to `forgeTypeScale` and `forgeFoundationBundle`: **`neo-grotesque`** (`Inter` `400;500;600;700;800` + `JetBrains Mono`) as the new default and **`google-sans-clean`** (`DM Sans` `400;500;600;700` + `JetBrains Mono`), while keeping all 6 existing pairings intact.
- Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `20` to **`22` zero-token static rules**: added `generic-monogram-badge` (flags 1–2 letter non-SVG brand marks and header hamburger/burger-icon controls) and `missing-ui-icons` (flags multi-section pages with `>= 3` `<section>` tags and `>= 4` nav/button controls that lack small inline SVG UI icons).
- Updated [typography-systems.md](kb/01-foundations/typography-systems.md), [visual-hierarchy-composition.md](kb/01-foundations/visual-hierarchy-composition.md), [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md), [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), [design-process.md](workflows/design-process.md), and `getChecklist()` in [kb-core.mjs](tools/lib/kb-core.mjs) to codify living mechanical storytelling, crisp micro-iconography, and non-generic page composition.
- Wired all `10` forges and `22` lint rules into `kb-mcp.mjs`, `kb-cli.mjs`, `package.json`, `AGENTS.md`, `SKILL.md`, and [test.mjs](tools/test.mjs) at **`v6.3.0`**.

### `v6.0.0` (2026-12-23) — Readability Scale, Spatial Proportion, Architectural Forge & UX Telemetry
- Expanded [design-forge.mjs](tools/design-forge.mjs) from `4` to **`7` deterministic generators**: added `type-scale` (`6` non-cliché Google Fonts pairings with mandatory weight `400` on body and strict display/body separation + `7`-step fluid readability scale), `layout` (single-gutter `.container`, `100svh` desktop `.hero-fold`, band cadence, asymmetric splits, balanced `.cta-grid`, `scroll-margin-top`), and combined single-call `foundation` bundle.
- Fixed `forgeMosaicSurface` (`padding-inline: 0` eliminates double-gutter indentation; removed floating wire rail), tightened `forgeIsometricStage` (`viewBox="120 76 620 424"`, `17px`/`13.5px` callouts, `iso-stage:change` event), and added optional `style: "architectural"` extruded wordmark to `forgeMonumentWordmark` (keeping `style: "pixel"` 5×5 block sculpture as default).
- Expanded [lint-slop.mjs](tools/lint-slop.mjs) from `12` to **`20` zero-token static rules**: added `tiny-font-size`, `missing-regular-weight`, `display-font-as-body`, `status-dot-eyebrow`, `disguised-step-prefix`, `control-overload`, `copy-cta-spam`, and `double-gutter-padding`.
- Upgraded [measure.mjs](eval/measure.mjs) (`schema_version: 2`) with automated `typography`, `layout`, and `ux` telemetry plus `v6QualityGates` (`zeroSub13pxText`, `readableBodySize`, `cleanDesktopFold`, `consistentSectionAlignment`, `noEmptyHalfRow`, `noControlOverload`, `noCopySpam`).
- Updated [typography-systems.md](kb/01-foundations/typography-systems.md), [spacing-grids-whitespace.md](kb/01-foundations/spacing-grids-whitespace.md), [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md), [clean-ai-template-trap.md](kb/06-anti-patterns/clean-ai-template-trap.md), [copy-and-label-clutter.md](kb/06-anti-patterns/copy-and-label-clutter.md), [design-process.md](workflows/design-process.md), [design-review.md](workflows/design-review.md), and `routeTask()` priority boosts (`foundation-typography` / `foundation-spacing-grids` in `deep` and `build`).
- Bumped `kb-mcp.mjs`, `package.json`, `AGENTS.md`, and `SKILL.md` to **`v6.0.0`**.

### `v5.0.0` (2026-12-23) — Ultra-Lean Compact Routing, Deterministic Design Forge & Zero-Token Linter
- Added **deterministic telegraphic compression** (`compressDocument()` / `mode: "compact"`) and pre-compiled [compact-cache.json](router/compact-cache.json) (`45` docs, `9,523` total compact tokens vs `27,577` `principles` / `41,086` full; mean `212` tok/doc, min `160` / max `239`), shrinking deep routes from `~6.9k` to `2,041–2,239` tokens (`67.6%–70.7%` vs standard, `94.6%–95.0%` vs full corpus) and micro/brief/review routes under `500`/`900` tokens while preserving hard bans and exact numeric invariants.
- Added **two zero-dependency scripts** wired into `kb-mcp.mjs` (`v5.0.0`, **`8` tools**: added `kb_forge` and `kb_lint`) and `kb-cli.mjs` (`forge`, `lint`, `route --compact`, `read --mode compact`):
  - [design-forge.mjs](tools/design-forge.mjs): WCAG-checked OKLCH 6-stop palette generator (`5` non-beige presets + custom hue, `--ledge: 0 4px 0`), accessible isometric SVG stage with click/hover spotlighting, 3D extruded 5×5 pixel-block footer monument wordmark, and `color-mix()` mosaic/paper-card surface CSS.
  - [lint-slop.mjs](tools/lint-slop.mjs): `<50ms`, `0`-LLM-token static scanner covering 12 anti-slop rules (middle dots, em dashes, emojis, antithesis slogans, Gen-4 warm-beige/terracotta uniform, `Space Grotesk` + italic `Instrument Serif`, double bezels, missing fonts, `role="list"` + `<button>`, `<svg height="auto">`, hero `<h1>` length, missing `tabular-nums`).
- Added [caveman-world-building-craft.md](kb/07-references/caveman-world-building-craft.md) (**45th validated doc**, `0` unpromoted items), promoting world-building physicality / real-artifact demos into [originality-and-visual-storytelling.md](kb/02-art-direction/originality-and-visual-storytelling.md) and 6-stop thematic ramps + physical ledge shadows into [color-surfaces-materiality.md](kb/01-foundations/color-surfaces-materiality.md).
- Updated [AGENTS.md](AGENTS.md), [SKILL.md](SKILL.md), and [test.mjs](tools/test.mjs) to codify and verify the v5.0 Ultra-Lean Workflow (`kb_route({ compact: true }) -> kb_forge -> kb_lint -> eval/measure.mjs`).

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
