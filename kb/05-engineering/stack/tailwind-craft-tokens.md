---
id: eng-stack-tailwind
title: Tailwind CSS Craft, OKLCH Tokens & Anti-Default Discipline
domain: engineering
layer: engineering
applies_to: [all]
stack: [tailwind, css]
budget_tier: micro
tokens_est: 1067
requires: []
related: [foundation-color-materiality, art-direction-color-territories, eng-stack-react-next-astro, foundation-typography, anti-pattern-ai-slop]
status: validated
last_verified: 2026-12-25
---

> **Decision Header**
> - **Use when:** Styling a Tailwind CSS project so it looks bespoke and human-crafted rather than default Tailwind slate/indigo template output.
> - **Skip when:** Writing vanilla CSS without Tailwind or tuning 3D shaders.
> - **Core thesis:** Default Tailwind utility habits (`bg-slate-900 rounded-xl shadow-lg p-6`) produce instant Gen-1 AI slop—override palette, easing, and type tokens upfront in `@theme` and replace stacked cards with hairlines.
> - **Key tradeoffs:** Defining project-specific CSS tokens takes 3 minutes upfront, but eliminates repetitive class soup and keeps every surface cohesive.
> - **Stop reading if:** You already configured custom `@theme` tokens and only need layout or motion rules.

# Tailwind CSS Craft, OKLCH Tokens & Anti-Default Discipline

## Core Principles

### Break Default Tailwind Reflexes
- **Never ship raw default gray/indigo combinations** (`bg-gray-950`, `bg-slate-900`, `text-indigo-400`, `border-slate-800`). Define warm paper, anodized stone, or tinted obsidian surfaces in `oklch(...)` inside `@theme` / CSS variables so the project owns its temperature.
- **Stop Wrapping Every Block in `rounded-xl border shadow-md`:** Use `divide-y divide-ink/10`, subtle tonal surface shifts, and generous spacing utilities (`py-20 md:py-32`) instead of card-soup.
- **Enforce `tabular-nums` & Optical Scale:** Add `tabular-nums` on every metric, price, coordinate, and table column, and pair `tracking-[-0.03em] leading-[1.02] text-balance` on display headings.

## Implementation Patterns

```css
/* Tailwind v4 @theme calibration template — replace fonts and OKLCH hues per brief */
@theme {
  --font-display: "<BriefDisplayFont>", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "<BriefBodyFont>", ui-sans-serif, system-ui, sans-serif;
  --color-canvas: oklch(var(--canvas-lch));
  --color-ink: oklch(var(--ink-lch));
  --color-accent: oklch(var(--accent-lch));
  --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
}
```

- **Frosted Floating Islands:** `bg-white/90 backdrop-blur-xl ring-1 ring-slate-900/[0.08]` paired with a subtle top inset rim (`shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]`).
- **Crisp Micro-Transitions:** `transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]` — avoid `transition-all`!

### Multi-Theme Polarity Switching & Scroll-Anchor Preservation
When letting users swap palettes, light/dark modes, or specimen views without jarring layout jumps:
- **Bind `@theme` to semantic `[data-theme]` custom properties** and include a dedicated `--color-surface-ink` (`--surface-ink`) token so flipped cards keep `>= 4.5:1` contrast (see [Color & Surface Territories](../../02-art-direction/color-and-surface-territories.md)):
```css
@theme inline {
  --color-canvas: var(--bg);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-surface-ink: var(--surface-ink);
  --color-accent: var(--accent);
}
[data-theme="midnight"] {
  --bg: oklch(0.16 0.03 255);
  --surface: oklch(0.70 0.07 235);
  --ink: oklch(0.95 0.01 255);
  --surface-ink: oklch(0.18 0.03 255); /* flipped light panel keeps dark ink */
}
```
- **Preserve the viewport midpoint across mode toggles:** If switching modes changes section heights (e.g., expanding reference frames or dense tables), capture the element at the viewport center before mutating state and compensate instantaneously:
```js
function toggleThemeWithAnchor(applyChange) {
  const mid = innerHeight / 2;
  const anchor = document.elementFromPoint(innerWidth / 2, mid);
  const before = anchor?.getBoundingClientRect().top ?? 0;
  applyChange();
  if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
}
```

## Tradeoffs & Boundaries

- **When to use raw CSS alongside Tailwind:** Keep complex multi-stop OKLCH gradients, inline SVG grain overlays, `@starting-style`, and `@supports (animation-timeline: view())` rules in clean semantic CSS classes rather than unreadable 200-character arbitrary `[...]` class strings.

## Related

- [Color Systems, Surfaces & Tactile Materiality](../../01-foundations/color-surfaces-materiality.md)
- [Gen-1 & Gen-2 AI Slop Anti-Patterns](../../06-anti-patterns/gen1-gen2-ai-slop.md)
