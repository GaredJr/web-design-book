---
id: anti-pattern-clean-ai
title: Gen-3 Clean-AI Slop & Template Homogenization
domain: anti-patterns
layer: anti-pattern
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 967
requires: []
related: [anti-pattern-ai-slop, anti-pattern-copy-clutter, art-direction-originality, foundation-hierarchy-composition]
status: validated
last_verified: 2026-12-16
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
3. **Stacked HTML Widget Boxes & Double Bezels:** Cramping sliders beside dummy preview cards inside bordered boxes, nesting `.outer > .inner` double bezels, repeating items across adjacent lists, or locking every section inside `1240px` stripes reads as a docs infographic. Transform the **entire viewport or WebGL stage** directly and break edge-to-edge on multiple chapters.
4. **Telemetry, Duplicated Charts & Tiny Labels:** Decorative HUD tags (`DR`, `FS`), repeating metrics or the same dataset/chart across consecutive bands, and sub-`11px` leading-zero canvas ticks (`05`, `FND`) clutter the page. Enforce the **Single-Mention Rule** for both facts and visualizations.
5. **Wireframe SVGs, Fake Plinths & Pill Navs:** Never draw hardware with flat `<rect>`/`<circle>` strokes, fake cutouts with offset gray plinth boxes, or drop `999px` pill docks onto brand sites. Use cohesive photography, lit WebGL/Canvas, or sculptural Swiss typography.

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
