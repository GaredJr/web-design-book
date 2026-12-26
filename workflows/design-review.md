---
id: workflow-design-review
title: Adversarial Visual QA & Critique Protocol
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 1478
requires: [workflow-design-process]
related: []
status: validated
last_verified: 2026-12-26
---

> **Decision Header**
> - **Use when:** Reviewing any built site, component, or prototype before delivery.
> - **Skip when:** Still in Phase A briefing with no rendered output.
> - **Core thesis:** Self-critique fails when agents summarize intent instead of inspecting rendered pixels, timing, and AI-slop symptoms adversarially.
> - **Key tradeoffs:** Real browser passes catch clipping, jank, copy bloat, and generic tropes missed by code review.
> - **Stop reading if:** Browser inspection is done and only targeted fixes remain.

# Adversarial Visual QA & Critique Protocol

## Core Principles

> **Clean Build + Zero-Warning Lint != Strong Design.** Static linting (`kb_lint`) checks code hygiene only; it cannot verify composition, focal hierarchy, section continuity, visual transitions, rendered label bounds, or mobile performance.

Never judge visual quality from source code alone. Render the running site in a real browser at desktop (`1440×900` / `1280×800`), tablet, mobile (`390×844`), and ultra-narrow (`320×640`) viewports, and actively test scroll, hover, focus, and state transitions.

### The 8 Separate Visual Review Questions
Answer each from rendered pixels:
1. **Composition:** Distinct silhouettes per chapter (no repeated `left-heading + right-block` or 5-band funnel), non-cloned nav, crisp icons, no boring sliders?
2. **Hierarchy:** One primary focal anchor per viewport with calm `typeVoice` (`whisper`/`refined`, not `80px+` headings everywhere)?
3. **Alignment:** Optical alignment across desktop/tablet/mobile, zero clipping or dock overlap?
4. **Section Connection:** Hero hands off naturally; modules share one visual world?
5. **Living Motion Check:** Alive via `choreo-motion`/ambient motion rather than static mockup?
6. **Originality / Anti-Clone Check:** Distinct from KB showcase? Static SVGs visible (no blank IO holes)?
7. **Real-Medium Proof Check:** Real interactive proof (`live-dom-workbench`, `<canvas>`, WebGL — not toy `<svg><rect>` flowcharts or bolted synth knobs)? Genuine paired artifacts + single-source metric math?
8. **Feel, Restraint & UX Flow:** Zero dead `href="#"`, instant + `aria-live` feedback, `:focus-visible`, `Esc` dismiss, `320×640` fit, labeled ranges, clipboard fallback, clean negative space?

### Design-Director Critique Questions
| Question | Lens |
| --- | --- |
| What makes this recognizable without its logo? | Identity |
| What would a professional designer remove? | Restraint |
| Where does the eye travel first, second and third? | Hierarchy |
| Could this layout belong to any competing product? | Originality |
| What feels unfinished at actual viewport size? | Polish |

### Visual Economy & Final Adversarial Critique
- **Visual Economy (5):** Disproportionate space? Less scrolling? Useful repetition? Key actions hidden? Shrink to sharpen hierarchy?
- **Final Adversarial Critique (preserve identity, fix real defects only):** (1) Weakest visual decision. (2) Largest friction. (3) Most wasteful space. (4) Weakest responsive adaptation. (5) Worst a11y/engineering defect.

### The 5-Axis Critique Audit
1. **Art-Direction Alignment:** Does it match the 6-axis brief in [design-process.md](./design-process.md), or drift to a generic SaaS template?
2. **Gen-1 & Gen-2 AI-Slop Scan:**
   - Gen-1: Stacked cards inside gray panels ("card-soup"), arbitrary glows, uniform 3-column grids, formulaic hero/features/pricing cadence.
   - Gen-2: Unnecessary numbering (`01`, `02`), decorative eyebrows, fake status pills, repetitive prose, unprompted particles, or scroll-jacking.
3. **Typography, Copy & Hierarchy:** Can visitors grasp the idea from composition and headlines alone? Check `tabular-nums`, measure, and focal path.
4. **Motion & Tactile Integrity:** Do animations clarify hierarchy using `transform`/`opacity`/`clip-path` and degrade under `prefers-reduced-motion: reduce`?
5. **Micro-Detail & Craft:** Optical alignment, border/divider consistency, spacing rhythm, crisp icons, and empty/loading/error states.

## Implementation Patterns

### Browser Verification & Art-Director Awe Gate (Mandatory Before Handoff)
- [ ] **Art-Director Awe Gate (Above-the-Fold & Full-Page):** Hide the text mentally on `desktop-1440-fold`—does the centerpiece command silhouette, lighting, and focal magnetism? Zoom out on `desktop-1440-full`—is there clear musical pacing (silent rest vs. monumental peaks) rather than stacked widget boxes or warm-beige/terracotta Gen-4 editorial uniform?
- [ ] **Radical Revision Mandate:** If the result reads like a polite docs datasheet or stacked HTML cards, redesign its spatial metaphor or switch to whole-canvas transformation before delivery.
- [ ] **Automated Browser, Font & Planck 1.7 Hadron · Photon Telemetry Gate:** Execute `node <kb-root>/eval/measure.mjs --dir <build-dir> --out <qa-dir>` and verify `0` console/network errors, `0 px` horizontal overflow (incl. `320×640`), `0` `axe-core` violations, `missingDeclaredFonts: []`, and all **18 `v7QualityGates`** green (incl. `uxFocusReady`, `cleanLaptopFold`, `noFixedChromeOverlap`, `noInvisibleVisuals`, `zeroSmallTouchTargets`, `noClippedTextOrElements`, `goodCls`). Run **Electron** (`kb_lint`, 60 rules + 5 workshop detectors = 65 checks, hygiene-only) before **Photon** browser QA.
- [ ] **Performance & Accessibility:** ~60fps pacing, Lighthouse mobile target `>= 90` (rerun after refactors), visible focus rings, `inert`/`hidden` on closed drawers, accessible ARIA labels, and `>= 4.5:1` contrast even on muted copy.
- [ ] **Honest Verification Ledger (Mandatory Handoff):** Separate **Verified** claims (exact tool, viewports, measure/Lighthouse scores) from **Unverified** claims. Explicitly list every skipped/delegated visual, interaction, or Lighthouse check; never imply sign-off from build + lint alone.

## Related

- [4-Step Design Judgment Loop](./design-process.md)
- [Task Router](../router/task-router.md)
