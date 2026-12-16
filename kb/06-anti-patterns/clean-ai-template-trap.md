---
id: anti-pattern-clean-ai
title: Gen-3 Clean-AI Slop & Template Homogenization
domain: anti-patterns
layer: anti-pattern
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 881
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

1. **Synthetic Punctuation, Quotes & Poetic Prose Tics:** Middle dots (`· `), em dashes in UI copy, titles, or buttons, double slashes (`//`), decorative quotation marks, and formulaic `"X, not Y"` copy signal LLMs immediately. Separate items with whitespace or commas and write direct technical prose.
2. **Exhausted "AI Luxury" Font Bundle:** Pairing `Space Grotesk` or `Inter` with italic `Instrument Serif` spans inside `<h1>`s and `JetBrains Mono` labels has become an AI tell. Use one disciplined grotesque family across scale and weight shifts, or a non-cliché domain pairing.
3. **Generic 4-Band "AI Demo" Skeleton:** Stacking `dark hero + two buttons` -> `preset tabs + flat wave canvas` -> `50/50 image + 4-row accordion` -> `spec table` feels assembly-line synthetic. Invent real layout and interaction: poster-scale typography, pinned scroll chapters, or product-native manipulation.
4. **Micro-Telemetry & Metric Duplication:** Decorative HUD prefixes (`DR`, `FS`, `CH-01`) and repeating metrics across sections pad empty space. Follow the **Single-Mention Fact Rule**: state each quantitative figure once.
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
