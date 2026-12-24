---
id: anti-pattern-clean-ai
title: Gen-3 Clean-AI Slop & Template Homogenization
domain: anti-patterns
layer: anti-pattern
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 1577
requires: []
related: [anti-pattern-ai-slop, anti-pattern-copy-clutter, art-direction-originality, foundation-hierarchy-composition]
status: validated
last_verified: 2026-12-24
---

> **Decision Header**
> - **Use when:** Reviewing or building any website to catch Gen-3 AI tells: synthetic punctuation, cliché font pairings, crude SVG schematics, floating pill navs, and generic 4-band demo templates.
> - **Skip when:** Auditing only Gen-1/Gen-2 visual bloat (`gen1-gen2-ai-slop`) or isolated headline verbosity (`copy-and-label-clutter`).
> - **Core thesis:** Clean AI slop hides behind predictable punctuation tics, stock luxury font mixes, alternating preset-chart sections, and simplistic schematics instead of genuine visual invention.
> - **Key tradeoffs:** Dropping stock widgets and safe font bundles forces real composition, scroll choreography, or product-native interaction, but removes every giveaway of AI authorship.
> - **Stop reading if:** You already eliminated all Gen-3 Clean-AI tells below.

# Gen-3 Clean-AI Slop & Template Homogenization

## Core Principles

Eliminating neon glow blobs and card-soup is no longer enough. Modern AI sites still expose themselves through subtle visual, typographic, and structural tells:

1. **Synthetic Punctuation, Emoji & Hype Copy:** Middle dots (`· `), em dashes in UI copy/titles, emoji prefixes on headings/bullets, decorative quotes, `"X, not Y"` antithesis slogans, and generic hype proof (*"10,000+ innovative teams"*) signal LLMs immediately. Separate items with whitespace or commas and write grounded copy.
2. **Gen-4 "Editorial AI Slop" Uniform & Cliché Fonts:** Warm cream/beige (`#f4f0e6`/`#f5f3ec`) + charcoal (`#141517`) + burnt terracotta (`#a82d18`) + uppercase colored eyebrows (`SYSTEM TOPOLOGY`)—or pairing `Space Grotesk`/`Inter` with italic `Instrument Serif`—is the new default AI template. Commit to fresh chromatic territories (pure `#000`/`#fff` + electric pigment, deep pitch-black chrome, saturated color blocking, or atmospheric photography).
3. **Stacked HTML Widget Boxes, Repeated Labels & Double Bezels:** Cramping sliders beside dummy preview cards inside bordered boxes, repeating identical colored section eyebrows atop passive boxed grids, presenting equal-weight hero map pins, bolting on standalone boxed calculators, nesting `.outer > .inner` double bezels, or locking every section inside `1240px` stripes reads as a docs infographic. Transform the **entire viewport or stage** directly, vary chapter idioms, and connect adjacent sections.
4. **Telemetry, Control Overload, Tiny Labels & Lint Fallacy:** Decorative status-dot hero eyebrows (`● live / 45 docs`), disguised sequence prefixes (`Proof A`, `Step A`, `01 /`), Copy-CLI CTA spam (`> 2–3` copy buttons), `> 5–6` buttons in one card, repeating metrics across bands, sub-`13px` squint text, and treating a zero-warning static lint as proof of strong design all degrade craft. Enforce the **Single-Mention Rule**, **`>= 13px` readability floor**, and **separate rendered visual QA**.
5. **Wireframe SVGs, Header Monograms & Boxed Stacks:** Ban flat `<rect>`/`<circle>` hardware wireframes, static stacked-slab "burger" cubes, fake offset plinths, 2-letter rounded-square header badges (`[wb]`), unmotivated header burger icons, `999px` brand pill docks, and alternating centered-box layouts. Use bespoke SVG marks, photography, living stages, or Swiss type.
6. **Gen-5 "KB Forge-Uniform" Cloning:** Reusing the KB's own showcase formula (`brand-matrix` 3×3 logo + CLI copy bar + `conveyor-stage` + `0 4px 0` paper card + `mosaic` band + pixel `monument` footer) across unrelated projects turns the KB itself into a recognizable template. Treat optional stylistic forges as rare ingredients (max 1, only when the brief fits), never a default starter kit.
7. **Static Dead Pages, Cloned Navbars & Boring Slider Demos:** Zero ambient/scroll motion, stock `[logo | 3 links | dark CTA]` topbars, repeated `left-heading + right-block` chapters, bare `01`/`02`/`03` numerals, icon-starved controls, and `<input type="range">` + 3-tab simulator widgets read instantly as generated templates.
8. **Gen-6 Toy-SVG Demos, Dark-Card Stacking, Cyan-Obsidian Cliché & Bolted Knobs:** Hand-coded 3–6 box `<svg><rect>` + `<marker>` flowcharts, flat cyan swimlane hero bars, pulsing LED dots inside widget headers, bolted-on rotary synth knobs or `"Click audio: off"` on software CLIs, 3+ dark rounded terminal/widget cards stacked down a pale-mint ground, repetitive `"X. Zero Y."` or `>= 4` period-ended `h1`/`h2` headings, low-opacity dimmed scroll beats (`< 4.5:1`), skipped heading levels (`h1→h3`), and un-cleared fixed bottom docks scream AI generation. Use real DOM workbenches (`live-dom-workbench`) or HiDPI `<canvas>` (`canvas-viz-stage`).
9. **v7.1 Palette Clones, Wireframe Monotony & Hidden Clipping:** Avoid dark-espresso + pastel-peach clone palettes (`#0b0605` + `#ffb199`), fake GPS coordinates (`°N`/`°E`) on non-map sites, `Step N of M` / `PLATE I` / `DISCIPLINE I` / `PL-A` prefixes, robotic CTAs (`Transmit Commission Brief`), flat CSS gradient rectangles masquerading as physical metal/hardware, `1px`-bordered white wireframe monotony, cloned 3-tab dark CLI install footers, unfocusable `overflow-x: auto` code strips (add `tabindex="0"`), `<aside role="dialog">`, and bare mobile `grid-template-columns: 1fr` under `overflow-x: clip` (use `minmax(0, 1fr)`).

## Implementation Patterns

- **AI-Tell Punctuation Scan:** Search built HTML and JS strings for middle dots, em dashes, slashes, and decorative quotes before review; replace with layout spacing, colons, or plain periods.
- **Native Interaction Audit:** Replace any generic chart box or horizontal preset tab strip with an interaction physically belonging to the subject (e.g., turning a stepped aluminum dial or modulating an acoustic speaker grille).

## Tradeoffs & Boundaries

- **When to keep restrained conventions:** Compact monospace/tabular readouts and floating frosted pill docks still fit functional spatial canvases, audio utilities, and operational dashboards where rapid scanning beats visual novelty.

## Related

- [Gen-1 & Gen-2 AI Slop Anti-Patterns](./gen1-gen2-ai-slop.md)
- [Copy & Label Clutter Anti-Patterns](./copy-and-label-clutter.md)
- [Originality & Visual-First Storytelling](../02-art-direction/originality-and-visual-storytelling.md)
- [Visual Hierarchy & Frame-Breaking Composition](../01-foundations/visual-hierarchy-composition.md)
