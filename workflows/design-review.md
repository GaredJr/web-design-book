---
id: workflow-design-review
title: Adversarial Visual QA & Critique Protocol
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 903
requires: [workflow-design-process]
related: []
status: validated
last_verified: 2026-12-23
---

> **Decision Header**
> - **Use when:** Reviewing any generated or existing website, component, or prototype before delivery.
> - **Skip when:** Still in Phase A conceptual briefing with no rendered output to inspect.
> - **Core thesis:** Self-critique fails when agents summarize intent instead of inspecting rendered pixels, interaction timing, and AI-slop symptoms adversarially.
> - **Key tradeoffs:** Running a real browser pass costs a few extra tool calls but catches clipping, jank, copy bloat, and generic tropes that code review misses.
> - **Stop reading if:** You have already completed browser inspection and are applying final targeted fixes.

# Adversarial Visual QA & Critique Protocol

## Core Principles

Never judge visual quality from source code alone. Render the running site in a real browser at both desktop (`1440×900` / `1280×800`) and mobile (`390×844`) viewports, and actively test scroll, hover, focus, and state transitions.

### The 5-Axis Critique Audit
1. **Art-Direction Alignment:** Does the rendered result genuinely match the 6-axis brief locked in [design-process.md](./design-process.md), or did it drift back toward a generic SaaS template?
2. **Gen-1 & Gen-2 AI-Slop Scan:**
   - Gen-1: Stacked rounded cards inside gray panels ("card-soup"), arbitrary gradients/glows, uniform 3-column feature grids, predictable hero/features/pricing cadence.
   - Gen-2: Unnecessary section numbering (`01`, `02`), decorative eyebrows, fake coordinate/status pills, repetitive explanatory prose, unprompted floating particles, or heavy scroll-jacking.
3. **Typography, Copy & Hierarchy:** Can a visitor grasp the core idea from visual composition and concise headlines alone? Are numeric values `tabular-nums`, line lengths comfortable, and focal paths unambiguous?
4. **Motion & Tactile Integrity:** Do animations clarify hierarchy and provide crisp feedback without delaying interaction or feeling bolted on? Are compositor-friendly properties (`transform`, `opacity`, `clip-path`) used? Does `prefers-reduced-motion: reduce` degrade gracefully?
5. **Micro-Detail & Craft:** Check optical alignment, border/divider consistency, spacing rhythm, custom icon crispness, and empty/loading/error states.

## Implementation Patterns

### Browser Verification & Art-Director Awe Gate (Mandatory Before Handoff)
- [ ] **Art-Director Awe Gate (Above-the-Fold & Full-Page):** Hide the text mentally on `desktop-1440-fold`—does the centerpiece command silhouette, lighting, and focal magnetism? Zoom out on `desktop-1440-full`—is there clear musical pacing (silent rest vs. monumental peaks) rather than stacked widget boxes or warm-beige/terracotta Gen-4 editorial uniform?
- [ ] **Radical Revision Mandate:** If the result reads like a polite docs datasheet or stacked HTML cards, redesign its spatial metaphor or switch to whole-canvas transformation before delivery.
- [ ] **Automated Browser, Font & v6.0 Telemetry Gate:** Execute `node <kb-root>/eval/measure.mjs --dir <build-dir> --out <qa-dir>` and verify `0` console/network errors, `0 px` horizontal overflow, `0` `axe-core` violations, `missingDeclaredFonts: []`, and all `v6QualityGates` green (`zeroSub13pxText`, `readableBodySize`, `cleanDesktopFold`, `consistentSectionAlignment`, `noEmptyHalfRow`, `noControlOverload`, `noCopySpam`).
- [ ] **Performance & Accessibility:** Smooth ~60fps pacing, visible focus rings, `inert`/`hidden` on closed drawers, accessible ARIA labels, and `>= 4.5:1` contrast even on muted copy.

## Related

- [4-Step Design Judgment Loop](./design-process.md)
- [Task Router](../router/task-router.md)
