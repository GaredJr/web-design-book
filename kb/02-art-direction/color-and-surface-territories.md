---
id: art-direction-color-territories
title: Color & Surface Territories, Polarity Flip & OKLab Blending
domain: art-direction
layer: art-direction
applies_to: [all]
stack: [css, tailwind]
budget_tier: standard
tokens_est: 1225
requires: [foundation-color-materiality]
related: [eng-css-backgrounds, eng-modern-css-materials, eng-stack-tailwind, anti-pattern-clean-ai, ref-proverom-tlbonnerud]
status: validated
last_verified: 2026-12-25
---

> **Decision Header**
> - **Use when:** Picking, remixing, or generating polarity, surface hierarchy, and gradients for a brief.
> - **Skip when:** Auditing a locked design system or tuning only spacing/motion.
> - **Core thesis:** Strong color worlds rely on `42/24/14/10/10` role balance, decoupled `--surface-ink` (`--q`) on flipped surfaces, and `in oklab` gradients—never verbatim preset copies.
> - **Key tradeoffs:** One extra `--surface-ink` token prevents silent contrast failures on inverted cards.
> - **Stop reading if:** Your palette polarity is locked and WCAG-verified.

# Color & Surface Territories, Polarity Flip & OKLab Blending

## Core Principles

### 1. The `42/24/14/10/10` Proportion Contract
Quiet product UIs stay near `90/8/2` (see [Color Systems, Surfaces & Tactile Materiality](../01-foundations/color-surfaces-materiality.md)). Expressive editorial, brand, and campaign palettes balance five roles:
- **Ground (`42%`, `--bg`):** Dominant canvas polarity (dark, light, or mid).
- **Surface (`24%`, `--surface`):** Secondary panels and callouts without border soup.
- **Primary Ink (`14%`, `--ink`):** Headlines and body text on `--bg`.
- **Muted Ink (`10%`, `--ink-muted` / `--ink-dim`):** Secondary copy verified `>= 4.5:1`—never low-opacity text.
- **Accent (`10%`, `--accent` + `--accent-ink`):** Focal triggers paired with dedicated foreground ink.

### 2. Surface-Ink Decoupling (`--surface-ink` / `--q`)
When `--surface` flips polarity against `--bg` (deep panel on sunlit ground, or pale card on navy), reusing `--ink` collapses contrast.
- **Rule:** Emit `--surface-ink` (`--q`) verified `>= 4.5:1` against `--surface` whenever surface lightness crosses the mid-tone boundary relative to ground.
- **Benchmark:** Across `37` reference palettes (`19` dark, `17` light, `1` mid), `6` decouple `--surface-ink`—e.g., deep cobalt ground with pale blue card and dark ink (`5.55:1` vs `2.73:1`), or sage ground with umber card and cream ink (`8.51:1` vs `1.81:1`). All `37` clear `>= 4.69:1` text, `>= 4.51:1` muted, `>= 4.57:1` accent ink, and `>= 4.52:1` decoupled surface ink.

### 3. Perceptually Uniform `in oklab` Gradients
Linear sRGB pulls warm-to-cool ramps (amber → cobalt, coral → teal) through muddy gray midtones. Interpolating `in oklab` preserves lightness and chroma without artificial oversaturation (`4/37` reference palettes use explicit `in oklab` ramps). Keep transitions to two anchor hues plus subtle grain to prevent 8-bit banding.

### 4. Polarity-Grouped Mood Territories
- **Light (`17` palettes, `11` styles):** Paper, sunlit pigment, Swiss, editorial, sketch, clay—quiet shadows, authority from type and spacing.
- **Mid (`1` palette, `3` styles):** Sage, parchment, scrapbook, maximalist, wabi-sabi—matte grain replaces white glare.
- **Dark (`19` palettes, `8` styles):** Deep cobalt, forest, obsidian, glass, ethereal, luxury serif—separate planes with `2–4%` tonal steps and crisp rim light.

## Implementation Patterns

```js
// Browse compact summaries (<500 tok) without reading raw JSON
kb_forge({ generator: "catalog", kind: "palettes", polarity: "dark", limit: 12 });
kb_forge({ generator: "catalog", kind: "styles", polarity: "light", limit: 12 });
kb_forge({ generator: "palette", id: "<curated-id>" }); // emits --surface-ink + WCAG check
kb_forge({ generator: "style", id: "<style-id>" });     // tokens, SVG filter refs, pitfalls
```

```css
:root {
  --bg: oklch(0.96 0.015 88);          /* 42% ground */
  --surface: oklch(0.24 0.03 255);     /* 24% flipped panel */
  --ink: oklch(0.18 0.02 255);         /* 14% ink on --bg */
  --ink-muted: oklch(0.42 0.02 255);   /* 10% >= 4.5:1 */
  --surface-ink: oklch(0.95 0.01 88);  /* decoupled ink on --surface */
  --accent: oklch(0.56 0.16 25);       /* 10% signal */
  --accent-ink: oklch(0.98 0.005 88);  /* >= 4.5:1 on --accent */
}
.wash { background: linear-gradient(135deg in oklab, var(--bg), color-mix(in oklab, var(--accent) 18%, var(--bg))); }
```

**Creative remix rule:** Start from brief polarity, rotate any chosen hue `±15–40°`, cross-pair materiality with a contrasting type voice, and reject `antiCloneWarnings` (warm espresso/terracotta or pale-mint cyan-obsidian clichés).

## Tradeoffs & Boundaries

- Save `42/24/14/10/10` chromatic ratios for brand, editorial, and showcase pages; keep dense dashboards near `90/8/2`.
- Add a plain `linear-gradient(...)` fallback only if supporting legacy browsers without `in oklab`.

## Related

- [Color Systems, Surfaces & Tactile Materiality](../01-foundations/color-surfaces-materiality.md)
- [CSS Background, Filter & Procedural Texture Systems](../05-engineering/native/css-background-and-texture-systems.md)
- [Tailwind CSS Craft, OKLCH Tokens & Anti-Default Discipline](../05-engineering/stack/tailwind-craft-tokens.md)
- [Prøverommet — Creative Building Blocks Catalog](../07-references/proverom-tlbonnerud.md)
