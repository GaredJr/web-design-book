---
id: workflow-design-review
title: Adversarial Visual QA & Critique Protocol
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 807
requires: [workflow-design-process]
related: []
status: validated
last_verified: 2026-12-16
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

### Browser Verification Gate (Mandatory Before Handoff)
- [ ] **Runtime hygiene:** `0` console errors, `0` uncaught exceptions, `0` failed network/asset requests.
- [ ] **Layout integrity:** Zero horizontal overflow, clipping, overlapping overlays, or broken responsive breakpoints across `1280×800`, `1440×900`, and `390×844`.
- [ ] **Performance:** Smooth scrolling and transitions (~60fps; no noticeable layout thrash or sub-30fps WebGL stalls).
- [ ] **Accessibility:** Visible keyboard focus indicators, logical tab order, `inert`/`hidden` on closed drawers (no `aria-hidden-focus`), accessible labels on custom progressbars/controls, and `>= 4.5:1` contrast even on muted captions and footer links.
- [ ] **Mandatory Revision Rule:** Explicitly identify the **2 weakest design decisions** visible in the rendered screenshots and fix them before concluding.

## Related

- [4-Step Design Judgment Loop](./design-process.md)
- [Task Router](../router/task-router.md)
