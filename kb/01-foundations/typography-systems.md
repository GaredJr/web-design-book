---
id: foundation-typography
title: Typography Systems & Scale Contrast
domain: foundations
layer: foundation
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1224
requires: []
related: [foundation-hierarchy-composition, foundation-spacing-grids, anti-pattern-copy-clutter]
status: validated
last_verified: 2026-12-23
---

> **Decision Header**
> - **Use when:** Selecting typefaces, establishing scale ratios, calibrating line-height/tracking, or formatting numeric UI data.
> - **Skip when:** Working strictly on shader math, color contrast, or motion easing curves with locked typography.
> - **Core thesis:** Typographic authority comes from sharp scale contrast, disciplined measure, and optical tracking/leading calibration—not font count or decorative labels.
> - **Key tradeoffs:** Expressive condensed or high-contrast display serifs inject instant editorial character, but collapse legibility if pushed down into dense body copy or small controls.
> - **Stop reading if:** You only need pairing, scale, and `tabular-nums` principles without CSS token formulas.

# Typography Systems & Scale Contrast

## Core Principles

### Contrast & Pairing Discipline
- **Maximum Two Families:** One crisp functional sans/grotesque handles UI, labels, and body prose; an optional second voice (high-contrast editorial serif, compressed display, or technical mono) carries headlines or deliberate tabular metadata.
- **Default Neo-Grotesque (Product/Tech):** Use neutral neo-grotesque sans (`Inter`, `DM Sans`, `Archivo`) via `kb_forge("type-scale", { pairing: "neo-grotesque" })`. Skip sci-fi/quirky display faces unless brand-justified.
- **Display vs. Body Separation:** Keep expressive display fonts (`Bricolage Grotesque`, `Syne`, `Fraunces`, `Anton`, `Unbounded`) on headlines only; pair with weight-`400` body sans (`Inter`, `DM Sans`, `Archivo`, `Manrope`).
- **Typographic World Unity:** Keep SVG callouts and UI labels in the page voice. For footer monuments, use 5×5 extruded pixel blocks (`monument --style pixel`) or `--style architectural` mirroring the display font.
- **Fluid Scale (`>= 13px` Floor):** Keep body copy `16px–20px` and UI/meta `>= 13px` via `kb_forge("type-scale")`.
- **Restrained Scale Voices (`whisper` & `refined`):** Avoid screaming `84–92px` `h1` and `54–60px` `h2` headings on every screen. Use `density: "whisper"` (`h1` ~`34–54px`, `h2` ~`22–31px`, weight `600`) for Quiet Void, luxury, or gallery moods; use `density: "refined"` (`h1` ~`40–64px`, `h2` ~`26–38px`) for calm product sites.
- **Single-Family Authority:** One grotesque from headings to `14px` UI beats bloated stacks. Refuse `Space Grotesk`/`Inter` + italic `Instrument Serif` clichés.

### Measure, Leading & Tracking Calibration
- **Comfortable Measure:** Constrain narrative prose to `45ch–70ch`. Wide 100ch paragraphs feel exhausting and signal unedited AI copy.
- **Inverse Tracking & Leading Law:** Large display headlines need tight leading (`0.95–1.1`) and subtle negative tracking (`-0.025em` to `-0.04em`) so word shapes lock together cleanly. Body prose needs open leading (`1.45–1.65`) and neutral tracking (`0` to `-0.005em`). Micro uppercase labels (`11px–12px`) need positive tracking (`+0.06em` to `+0.1em`).
- **Open Cramped Leading:** When a page feels claustrophobic, opening body `line-height` and headline-to-paragraph spacing immediately restores breathing room without shrinking font sizes.

### Numeric Precision (`tabular-nums`)
- Apply `font-variant-numeric: tabular-nums` to **all** KPIs, prices, timestamps, coordinates, tables, and live animated counters. Proportional digits cause horizontal jitter whenever numbers update or stack vertically.

## Implementation Patterns

```css
:root {
  --text-meta: clamp(0.875rem, 0.84rem + 0.12vw, 0.9375rem);
  --text-ui: clamp(0.9375rem, 0.9rem + 0.15vw, 1.03125rem);
  --text-body: clamp(1.0625rem, 1rem + 0.28vw, 1.21875rem);
  --text-hero: clamp(3rem, 2.1rem + 4vw, 5.25rem);
}

.display-headline {
  font-size: var(--text-hero);
  line-height: 0.98;
  letter-spacing: -0.04em;
  text-wrap: balance;
}

.prose {
  font-size: var(--text-body);
  line-height: 1.6;
  max-width: 60ch;
  text-wrap: pretty;
}

.metric, table td {
  font-variant-numeric: tabular-nums;
}
```

- **Masked & Cropped Display Numerals:** Giant structural numerals (`01`, index markers, or oversized display words) work cleanly as cropped graphic backdrops or image masks (`background-clip: text` / SVG `<clipPath>`) when kept strictly singular—not repeated as fake section numbering on every card.

## Tradeoffs & Boundaries

- **When to simplify:** In high-density dashboards, keep scale ratios tighter (`1.25–1.5x` between panel titles and body) so display headers don't steal vertical real estate from live data.
- **Accessibility & Performance:** Hard floor **`>= 13px`** (`0.8125rem`) for metadata/captions and **`>= 16px–17px`** for body prose; never drop text below `13px` or omit weight `400` on body fonts. Preload only the primary WOFF2 weights (`400`, `500`, `600`, `700`).

## Related

- [Visual Hierarchy & Frame-Breaking Composition](./visual-hierarchy-composition.md)
- [Copy & Label Clutter Anti-Patterns](../06-anti-patterns/copy-and-label-clutter.md)
