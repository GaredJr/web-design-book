---
id: foundation-typography
title: Typography Systems & Scale Contrast
domain: foundations
layer: foundation
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1129
requires: []
related: [foundation-hierarchy-composition, foundation-spacing-grids, anti-pattern-copy-clutter]
status: validated
last_verified: 2026-12-16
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
- **Calibrate Voice to Physicality:** Do not default expressive brand, product, or editorial sites to generic corporate UI sans (`Google Sans`, `Inter`) at uniform `500` weight; choose a distinctive display voice (editorial serif, narrow grotesque, or geometric industrial face) matching the subject's world.
- **Single-Family Architectural Authority & Anti-Cliché Pairing:** You do not need two fonts to create drama. One well-chosen grotesque family spanning giant cropped poster headings down to crisp `14px` UI rows creates effortless authority with zero font bloat. Treat the exhausted AI luxury cliché (`Space Grotesk` or `Inter` paired with italic `Instrument Serif` spans inside every `<h1>` plus monospace garnish) as an instant AI tell—pair typefaces only when grounded in distinct brand history.
- **Scale Ratio Tension:** Avoid timid 1.15x–1.25x jumps between body copy and hero display type. Pair comfortable `15px–17px` body copy with decisive display headers (`clamp(2.5rem, 5vw, 5.5rem)`) so hierarchy reads effortlessly at a glance.

### Measure, Leading & Tracking Calibration
- **Comfortable Measure:** Constrain narrative prose to `45ch–70ch`. Wide 100ch paragraphs feel exhausting and signal unedited AI copy.
- **Inverse Tracking & Leading Law:** Large display headlines need tight leading (`0.95–1.1`) and subtle negative tracking (`-0.025em` to `-0.04em`) so word shapes lock together cleanly. Body prose needs open leading (`1.45–1.65`) and neutral tracking (`0` to `-0.005em`). Micro uppercase labels (`11px–12px`) need positive tracking (`+0.06em` to `+0.1em`).
- **Open Cramped Leading:** When a page feels claustrophobic, opening body `line-height` and headline-to-paragraph spacing immediately restores breathing room without shrinking font sizes.

### Numeric Precision (`tabular-nums`)
- Apply `font-variant-numeric: tabular-nums` to **all** KPIs, prices, timestamps, coordinates, tables, and live animated counters. Proportional digits cause horizontal jitter whenever numbers update or stack vertically.

## Implementation Patterns

```css
:root {
  --text-body: clamp(0.95rem, 0.9rem + 0.25vw, 1.0625rem);
  --text-display: clamp(2.5rem, 1.6rem + 4.2vw, 5.25rem);
}

.display-headline {
  font-size: var(--text-display);
  line-height: 1.02;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.prose {
  font-size: var(--text-body);
  line-height: 1.55;
  max-width: 62ch;
  text-wrap: pretty;
}

.metric, table td {
  font-variant-numeric: tabular-nums;
}
```

- **Masked & Cropped Display Numerals:** Giant structural numerals (`01`, index markers, or oversized display words) work cleanly as cropped graphic backdrops or image masks (`background-clip: text` / SVG `<clipPath>`) when kept strictly singular—not repeated as fake section numbering on every card.

## Tradeoffs & Boundaries

- **When to simplify:** In high-density dashboards, keep scale ratios tighter (`1.25–1.5x` between panel titles and body) so display headers don't steal vertical real estate from live data.
- **Accessibility & Performance:** Never drop body prose below `14px` (`0.875rem`) or micro labels below `11px` with low contrast; preload only the primary WOFF2 weights (`400`, `500`, `600`) to avoid FOIT/CLS layout shifts.

## Related

- [Visual Hierarchy & Frame-Breaking Composition](./visual-hierarchy-composition.md)
- [Copy & Label Clutter Anti-Patterns](../06-anti-patterns/copy-and-label-clutter.md)
