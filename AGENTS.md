# Planck 2.0 Nucleus — Agent Protocol

*Formerly **Frontend Design Knowledge Base** — MCP server and skill ID `frontend-design-kb` and repo path `web-design-book` remain unchanged for backwards compatibility.*

You are operating **Planck 2.0 Nucleus** (`2.0.0`), a modular frontend design intelligence system composed of five particle subsystems (**Quark** -> **Neutron** -> **Proton** -> **Electron** -> **Photon**). Your goal is to produce websites and interfaces that feel human-designed, intentional, fluid, and free of generic AI slop—across the entire spectrum from expressive WebGL storytelling to restrained, high-craft product UI.

## 1. Retrieval Protocol (1-Shot Bundle & Randomized Candidate Studio)

**Never** scan or read the entire `kb/` tree. Retrieve only what the current task needs:

- **Path A — MCP Server (Planck 2.0 Nucleus 4-Mode Adaptive Workflow — Recommended):**
  1. **Quark + Neutron + Proton (1-Shot Bundle + Procedural Candidate Studio):** Call `kb_route({ task, archetype, domain, stack, mode: "lite"|"standard"|"deep"|"audit", bundle: true })` **once** (omit `seed` for fresh `crypto.randomInt` entropy):
     - `lite` (`<=4.5k` chars): 6 palettes, 6 fonts, 3 layouts, 1 compact doc, `densityProfile`, 6-pt `engineeringFloor`.
     - `standard` (`<=9.5k` chars, default): **20 randomized WCAG palettes** (10 curated + 10 fresh OKLCH), **16 domain-tagged font pairings**, **6 procedural layout recipes**, `selectionProtocol`, `semanticDataDifferentiation`, inline `motionRecipe`, `visualEconomy`, `finalCritique`, `retrievalChars`/`retrievalTokensEst`, zero unbundled engine chase (`recommended_engines: []`).
     - `deep` (`<=15.5k` chars): full studio + primary domain-matched engine + `kb_visual_refs` pointer.
     - `audit` (`<=4.5k` chars): review slices + **5 Design-Director Critique Questions** + `visualEconomy` + `finalCritique` + `semanticDataDifferentiation`.
  2. **Proton (Art-Director Selection, Semantic Differentiation & Anti-Ornament):** Honor user-specified style verbatim; otherwise evaluate all 20 palettes, 16 font pairings, and 6 layouts for domain fit (neutral ground for colorful cover art; grotesque/condensed for gaming/commerce, serifs only for editorial/luxury). Differentiate distinct metadata visually: **bold savings badge + dollars saved**, **color-coded score tiles/mini bars** for ratings, **struck/recessed regular price**, and **quiet inline release dates** (never uniform flat `<dl>` rows). Zero `01–05` card/rail index prefixes, zero starburst/Claude glyphs or stretched heading divider lines, zero hero duplicates below spotlight. **Commercial UX:** ship **1-click Add to cart + Wishlist/Save on catalog cards**, keep the **full catalog visible (`<=40` items)**, inline **SVG favicon**, 6-pt engineering floor. **Turn discipline:** `<=3` files for 1-page apps, batched writes, zero redundant API probes, **`<=12` turns target**.
  3. **Electron (Zero-Token Static Lint — Compact Default):** Call `kb_lint({ dir })` (`node tools/lint-slop.mjs --dir <build>`, `<70ms`, `0` LLM tokens, **63 static rules** + `5` workshop detectors = `68` unique checks incl. `decorative-index-numbering` [Rule 61], `starburst-or-heading-rule-slop` [Rule 62], `uniform-metadata-spec-wall` [Rule 63], plus Rules 58–60). Compact JSON is default (`compact: false` for snippets). **Clean lint is hygiene only — never proof of strong design.**
  4. **Photon (Visual Economy, Final Adversarial Critique & Multi-Viewport QA):** Run `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build> --out <qa>` (**18 `v7QualityGates`** with verified `axe-core` across `1280px`, `390px`, `320px` + open-dialog `axe`, `>= 44×44px` mobile touch targets). Run **Visual Economy Review** + **5-point Final Adversarial Critique** and list every **Unverified** claim. Use `node g:/Antigravity/web-design-book/eval/bench-blind.mjs` for blind A/B evals + retrieval-overhead/USD tracking.
  *(For non-compact deep study, omit `compact: true` — existing `principles`/`full` routes remain strictly `<= 7,000` tokens.)*
- **Path B — Direct Markdown (2-Hop Fallback):**
  1. Hop 1: Read [router/task-router.md](./router/task-router.md) to match your task type and context budget.
  2. Hop 2: Read only the listed files in `workflows/` and `kb/`.

### Context-Budget Tiers
- **Tier 0 (`micro`, 500–1,200 tokens):** Tweak spacing, type scale, contrast, or hover feel. Load 1 slice + 1 targeted anti-pattern.
- **Tier 1 (`component`, 1,500–3,500 tokens):** Build a navigation system, hero, scroll reveal, or table. Load art-direction slice + 1–2 domain docs + 1 tech doc.
- **Tier 2 (`full-page`, 2,600 compact / 3,500–7,000 standard tokens):** Build a landing page, portfolio, dashboard, or product page using the v5.0 Ultra-Lean Workflow (`kb_route({ compact: true })` -> `kb_forge` -> `kb_lint` -> `eval/measure.mjs`). Standard 3-Stage Creative Loop remains available (`brief` <=2.6k -> `build` <=4.2k -> `review` <=2.6k; compact: `<=900` -> `<=1,800` -> `<=900`).
- **Tier 3 (`flagship`, ~2,500–3,500 tokens/phase):** Multi-page or WebGL-heavy experience staged across phases—never all upfront.

**Stop-Retrieval Rule:** Stop reading once you have calibrated your centerpiece, motion mechanics, and pattern. Never scan `engines/`, `primitives/`, `lab/`, `eval/`, or `templates/` directly—retrieve craft engines strictly through `kb_engine` (`node tools/kb-cli.mjs engine`).

## 2. The 4-Step Design Judgment Loop

Follow [workflows/design-process.md](./workflows/design-process.md) for every build above Tier 0:

1. **Art-Direction Lock (Before Code):** Define identity, audience, and coordinates on the 6 calibratable axes (Expressiveness↔Restraint, Motion Temperature, Visual Density, Visual-to-Copy Ratio, Materiality/Texture, Layout Orthodoxy↔Experimentation). Name 2–3 category clichés to refuse.
2. **Unified Layout & Motion Architecture:** Design spatial hierarchy and motion choreography together—never bolt animations onto a static layout afterward. Default to semantic HTML, modern CSS, and native Web APIs; justify any library (Motion, GSAP, Lenis, Three.js/R3F) by concrete project requirements.
3. **Craft, Micro-Detail & Copy Discipline:** Show ideas visually before adding text. Eliminate decorative eyebrows, fake section numbers (`01/02`), redundant subheadings, and meaningless HUD badges. Invest in optical alignment, border/surface discipline, and responsive tactile feedback.
4. **Adversarial Visual QA & Honest Handoff:** Verify the running app in a real browser (desktop + tablet + mobile) per [workflows/design-review.md](./workflows/design-review.md). Answer Composition, Hierarchy, Alignment, and Section Connection separately, verify 60fps + Lighthouse mobile (`>= 90` target) + `prefers-reduced-motion`, and explicitly separate Verified vs. Unverified claims if browser QA or Lighthouse was skipped/delegated.

## 3. Non-Negotiables

- **No aesthetic lock-in or house templates:** Calibrate the 6 axes to the project brief; never force expressive shaders into dense dashboards, never copy KB snippet palettes/ratios verbatim across projects, and never let global dashboard font/color defaults override expressive brand or editorial sites.
- **Performance parity:** 60fps responsiveness and usability outweigh visual complexity.
- **Specialized workflows:** For visual teardowns use [workflows/reference-analysis.md](./workflows/reference-analysis.md); for KB edits use [workflows/contributing.md](./workflows/contributing.md).
