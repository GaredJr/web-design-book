---
id: ref-caveman-world-building
title: Caveman — Isometric World-Building & Real-Artifact Proof
domain: references
layer: reference
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1650
requires: []
related: [art-direction-originality, foundation-color-materiality, anti-pattern-copy-clutter, archetype-marketing-product]
status: validated
last_verified: 2026-12-23
---

> **Decision Header**
> - **Use when:** Designing technical products, developer tools, or documentation flagships that want tactile physical world-building and instant artifact proof without heavy WebGL overhead.
> - **Skip when:** Executing routine builds where promoted principles in `01`–`02` already suffice.
> - **Core thesis:** A cohesive obsidian-and-bone canvas, crisp inline isometric SVGs, thematic chapter color ramps, and runnable before/after artifact demos outperform abstract hype and bloated 3D bundles.
> - **Key tradeoffs:** Hand-crafted isometric SVG diagrams and real client-side reducers take tighter upfront curation than generic card grids, and pixel-block wordmarks or mascots must stay restrained so technical authority holds.
> - **Stop reading if:** You only need the promoted world-building, ledge-elevation, and ramp rules rather than the full site breakdown.

# Caveman — Isometric World-Building & Real-Artifact Proof

*Live structural teardown of [caveman.so](https://caveman.so/), distilled into transferable spatial, chromatic, SVG, and engineering-copy patterns.*

## Core Principles

### Art-Direction Profile (6 Axes)
- **Expressiveness ↔ Restraint:** `7 / 10` — Disciplined obsidian engineering shell energized by electric thematic ramps and playful pixel-art ledge punctuation.
- **Motion Temperature:** `6 / 10` — Crisp mechanical circuit pulses (`wire-run`), spotlight dimming, and stateful sticky chapter flips rather than floaty parallax.
- **Visual Density:** `6 / 10` — Information-dense terminal/code artifacts balanced inside generous dark negative space and masked grid floors.
- **Visual-to-Copy Ratio:** `8 / 10` — Live pass/fail gates, token counters, and browser-side log reducers carry the argument with minimal prose.
- **Materiality & Texture:** `7 / 10` — Layered matte obsidian, warm bone ink, crisp paper simulation cards with physical `0 4px 0` ledges, and subtle pixel mosaic framing.
- **Layout Orthodoxy ↔ Experimentation:** `7 / 10` — Structured chapter progression anchored by an interactive isometric machine conveyor and a 3D extruded pixel-block footer monument.

### Why the Composition Works
- **Obsidian + Bone + Paper Polarity:** Primary canvas `#08080b`, surface `#0f0f13`, and raised `#17171c` hold warm bone primary ink (`#f6f2ea`) and muted bone (`#b0aaa0`). Simulation cards invert crisply to `#fffdf8` paper with a hard physical ledge shadow (`0 4px 0 rgba(13,9,20,0.3)`), giving proof artifacts immediate tactile separation without soft ambient blur soup.
- **Six-Stop Thematic Chapter Ramps:** Stack layers and scroll chapters each bind to a dedicated high-chroma identity stop alongside the dark/bone anchor: electric lime (`#c6f24e`), jade (`#1fcf9f`), lapis (`#3d6bff`), amethyst (`#a078ff`), and sand (`#dcc894`). Readers orient vertically by hue shift before reading a heading.
- **Zero WebGL/Canvas Bloat:** The main page ships **159 crisp inline SVGs** instead of a GPU-heavy Three.js bundle: isometric SVG grid floors faded through radial masks, an interactive isometric 3D machine conveyor where clicking spotlights one unit and dims the rest, animated dashed SVG circuit wires (`wire-run` keyframes), a full-width 3D extruded pixel-block footer wordmark sculpture, and tiny pixel-art mascots perched physically on UI ledges.
- **Concrete Real-Artifact Proof:** Abstract marketing claims are replaced by verifiable artifacts:
  - Interactive `01`–`05` sticky chapter cards where toggling `"A good change"` vs `"A worse one"` flips real output from `GATE PASSED exit 0` to `GATE FAILED exit 5`.
  - Side-by-side live token comparison (`72 -> 21` tokens).
  - Real browser-side `trim-1` log reducer compressing `10,061 -> 228` tokens while keeping exact stack trace lines intact.
- **Terse Anti-Hype Copy Voice:** Claims stay declarative, concrete, and unembellished: *"An agent, in 12 lines of Markdown."* and *"The lines stay exact."*

### Transferable Principles
1. Build an architectural/isometric SVG world with radial-masked grid floors, dashed signal wires, and spotlight selection when clean vector geometry outperforms WebGL download weight.
2. Map each chapter or architectural layer to one stop of a curated 6-stop color ramp so hue tracks mental model.
3. Separate live proof artifacts from dark chrome using crisp inverted paper cards with hard vertical ledge shadows (`0 4px 0`), reserving soft blur shadows strictly for floating overlays.
4. Prove claims with interactive state flips (`exit 0` vs `exit 5`) and client-side before/after reducers rather than marketing adjectives.
5. Subset display/wordmark webfonts via `unicode-range` to exact brand glyphs and inline critical CSS to eliminate render-blocking requests.

## Implementation Patterns

### Technical Blueprint
- **Surface & Ledge Tokens:** `#08080b` canvas, `#0f0f13` surface, `#17171c` raised; `#f6f2ea` primary ink, `#b0aaa0` muted ink; `#fffdf8` paper card elevated with `box-shadow: 0 4px 0 rgba(13,9,20,0.3)`.
- **Chapter Color Ramp:** `#c6f24e` (lime), `#1fcf9f` (jade), `#3d6bff` (lapis), `#a078ff` (amethyst), `#dcc894` (sand) paired with the obsidian/bone anchor.
- **Isometric Vector Mechanics:** Inline SVGs (`159` total on main page) using isometric grid lines under radial CSS/SVG masks, `stroke-dasharray` circuit paths driven by CSS `@keyframes wire-run`, click/focus state that dims unselected machine layers, extruded pixel-block SVG geometry for the footer monument, and ledge-anchored pixel sprites.
- **Delivery Optimization:** Aggressive `unicode-range` font subsetting targeting only the unique glyphs rendered in the wordmark, combined with inlined CSS to remove render-blocking stylesheet round-trips.

### Weaknesses & Do-Not-Use Boundaries
- Do not copy the mascot motifs, cave theme, or exact hex sequence verbatim onto unrelated brands; transfer the structural contrast, ramp mapping, SVG efficiency, and artifact-proof rigor.
- Keep `wire-run` stroke motion paused under `prefers-reduced-motion: reduce`.
- Avoid exceeding comfortable SVG DOM counts on low-end mobile devices if paths become heavily filtered or animated simultaneously.

## Promotion Tracker
- [x] Promoted isometric world-building, real-artifact proof demos, and terse engineering copy to [Originality & Visual-First Storytelling](../02-art-direction/originality-and-visual-storytelling.md)
- [x] Promoted 6-stop thematic chapter ramps, obsidian/bone/paper polarity, physical `0 4px 0` ledge elevation, and subtle pixelated mosaic framing to [Color Systems, Surfaces & Tactile Materiality](../01-foundations/color-surfaces-materiality.md)
