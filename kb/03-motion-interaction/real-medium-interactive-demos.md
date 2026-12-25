---
id: motion-real-demos
title: Real-Medium Interactive Proof & Anti-Toy-SVG Architecture
domain: motion-interaction
layer: motion
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1632
requires: []
related: [art-direction-originality, anti-pattern-clean-ai, motion-choreography, foundation-color-materiality, ref-proverom-tlbonnerud]
status: validated
last_verified: 2026-12-25
---

> **Decision Header**
> - **Use when:** Designing hero centerpieces, interactive product demos, architecture visuals, benchmarks, or developer-tool proofs.
> - **Skip when:** Tuning isolated text spacing, typography weights, or static footer links with no interactive showcase.
> - **Core thesis:** Visitors spot synthetic LLM sites instantly when demos are drawn as toy 5-box inline SVGs, cyan bar placeholders, or bolted-on gimmick knobs instead of real interactive product media.
> - **Key tradeoffs:** Real DOM workbenches and HiDPI `<canvas>` simulations require real state wiring and data structures, but outperform crude diagrams by an order of magnitude in perceived craft and trust.
> - **Stop reading if:** You already committed to a domain-matched real medium and verified surface polarity, contrast, and dock clearance.

# Real-Medium Interactive Proof & Anti-Toy-SVG Architecture

## Core Principles

### 1. Ban Toy Inline-SVG Diagrams & Flat-Bar Placeholders
Never hand-code a fake product demo as inline `<svg>` rectangles joined by arrow markers (`ksl::root_exec` -> 3 identical `<rect rx="4">` boxes -> output box). Equally weak: four empty swimlanes filled with flat cyan `<rect>` bars and a sweeping vertical laser line masquerading as a live telemetry hero. Small inline SVGs belong to crisp UI icons (`16–24px`), custom brand marks, and clean single-purpose data sparklines—never pretend software screens.

### 2. Domain-to-Medium Proof Matrix
Match the interactive medium to the actual product instead of grabbing generic widgets:
- **Software / Dev Tools / CLI / SaaS / APIs:** Build a **real interactive DOM workspace** (`live-dom-workbench`) with clickable/filterable rows, live diff hunks, expandable stack traces, and keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`), or a **HiDPI 2D `<canvas>` simulation** (`canvas-viz-stage`) with crisp `0.5px`-snapped gridlines and real spring-damped pointer scrubbing.
- **Hardware / Audio / Cameras / Physical E-Commerce:** Pair studio photography or WebGL light fields with tactile physical controls (`tactile-spring-controls`). Never bolt synth rotary dials or `"Click audio: off"` buttons onto software CLIs or build tools.
- **Editorial / Studio / Architecture / Luxury Brand:** Full-bleed imagery, atmospheric WebGL (`webgl-light-field`), material/specimen switchers, and scroll-linked typographic choreography (`kinetic-scroll-stage`).

### 3. Surface Polarity Commitment (Kill Dark-Card Stacking)
Never paste 3 or more dark rounded terminal, diagram, or install widget cards down a pale light page—and refuse the pale-mint + obsidian + neon-cyan dev-tool cliché. Commit to one cohesive polarity per chapter:
- **Light ground:** Use hairline paper tables, subtle tonal elevation, or open borderless typography; reserve dark surfaces for at most one full-bleed structural chapter.
- **Dark ground:** Layer matte obsidian tonal steps (`2–4%` lightness shifts) with subtle `inset 0 1px 0` top rim light rather than floating glowing boxes.

### 4. Safe Contrast on Inactive Beats & Clear Fixed Chrome
- Dim inactive scroll-stage beats using WCAG-verified muted ink tokens (`--ink-dim >= 4.5:1` on primary ground, `--ink-dim-inv >= 4.5:1` on inverted chapters)—never `opacity: 0.25–0.45` over text.
- If using a fixed bottom command dock, enforce hero clearance (`--dock-clearance: 5.5rem` padding bottom so dock chrome never slices hero media or text) and put a crisp `16–18px` inline icon inside every dock control.
- Never skip heading levels (`h1 -> h2 -> h3`).

### 5. Grounded Copy Voice & Beyond-Wireframe Craft
- Avoid repeating `"X. Zero Y."` staccato slogans, `>= 4` period-ended `h1`/`h2` headings, fake GPS coordinates (`°N`/`°E`), `Step N of M` / `PLATE I` / `DISCIPLINE I` prefixes, and robotic CTAs (`Transmit Commission Brief`).
- Break `1px`-bordered white wireframe monotony with borderless typography, tonal chapter polarity shifts, and generous breathing room. Never fake physical hardware/anodized metal with flat CSS linear-gradient rectangles or thin CAD wireframes — use realistic imagery or lit shaders.
- Rotate closing sections instead of cloning 3-tab dark `[Homebrew | Cargo | Shell]` CLI install boxes, and always add `tabindex="0"` on horizontally scrollable `overflow-x: auto` code strips.

## Implementation Patterns

- **Real DOM Waterfall / Diff:** Render actual semantic rows (`<button data-wb-item data-wb-key="...">`) beside a synchronized detail/diff `<div data-wb-panel data-wb-key="...">`, controlled via `mountDomWorkbench(root)`. Keep data bars high-contrast against their track (`>= 3:1` fill-to-track contrast) so bars never appear blank.
- **HiDPI Canvas Stage:** Mount `<canvas>` with `mountCanvasStage(canvas, { draw })` so rendering runs at crisp `dpr <= 2`, pauses automatically offscreen (`IntersectionObserver` + `visibilitychange`), and renders one sharp frame under `prefers-reduced-motion: reduce`.
- **Blueprint Before Code:** Run `kb_forge({ generator: "blueprint", archetype, domain })` to lock territory, non-cloned nav, domain-native proof medium, and 5 non-repeating chapter silhouettes in zero tokens.

### Interactive Specimen & Effect Workbench Pattern
For themeable systems, filters, or shaders, replace passive galleries with a controlled-variable workbench:
- **Invariant subject:** Hold copy and geometry constant across every specimen so reviewers judge craft, contrast, and typography—not differing imagery.
- **Control rhythm:** Pair grouped sliders (`tabular-nums`, localized decimals like `toLocaleString('nb-NO')` → `0,45`) with a **backdrop/polarity switcher** and above-the-fold **code/prompt export CTA** (`aria-live="polite"` confirmation). Preserve scroll midpoint if preview height shifts.

## Tradeoffs & Boundaries

- **When inline SVG is still right:** Crisp logo marks, `16–24px` UI icons, simple directional arrows, or compact charts/sparklines where vector precision beats `<canvas>`.
- **When to keep static fallbacks:** Always render meaningful initial DOM text/metrics before JS hydrates and ensure `prefers-reduced-motion` yields a crisp, complete, high-contrast state.

## Related

- [Originality & Visual-First Storytelling](../02-art-direction/originality-and-visual-storytelling.md)
- [Gen-3 Clean-AI Slop & Template Homogenization](../06-anti-patterns/clean-ai-template-trap.md)
- [Motion Choreography & Interaction Systems](./motion-choreography.md)
- [Color Systems, Surfaces & Tactile Materiality](../01-foundations/color-surfaces-materiality.md)
