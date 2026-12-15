---
id: motion-easing-springs
title: Easing Curves, Springs & Tactile Feedback
domain: motion-interaction
layer: motion
applies_to: [all]
stack: []
budget_tier: micro
tokens_est: 845
requires: []
related: [motion-choreography, foundation-perf-a11y]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Selecting transition curves, spring parameters, hover/press states, or subtle cursor-responsive 3D parallax depth.
> - **Skip when:** Architecting full-page scroll narratives or multi-step page transitions (`motion-choreography`).
> - **Core thesis:** Natural interfaces never use linear or default `ease` curves—they pair fast, decisive starts with smooth settling and immediate tactile feedback on every pointer contact.
> - **Key tradeoffs:** Bouncy springs feel playful on floating docks and toggles, but feel sloppy on serious editorial typography or dense tabular controls.
> - **Stop reading if:** You already have your curve tokens and hover rules.

# Easing Curves, Springs & Tactile Feedback

## Core Principles

### Purposeful Easing Over Browser Defaults
- **Never ship generic CSS `ease` or `linear` for UI motion** (reserve `linear` strictly for continuous scroll-scrubbing or infinite rotation).
- **Primary Entrance & Drawer Curve:** `cubic-bezier(0.16, 1, 0.3, 1)` (exponential out)—fast initial response that glides to an effortless stop (`180–260ms` for popovers/tabs, `450–650ms` for panels/heroes).
- **State-Change / Morph Curve:** `cubic-bezier(0.22, 1, 0.36, 1)` or critically damped springs (zero or minimal overshoot) for layout shifts, shared-element active pills, and dock magnification.
- **Exit Curve:** Shorter and slightly sharper (`140–180ms`, `cubic-bezier(0.4, 0, 1, 1)`) so closing UI never lingers in the user's way.

### Tactile Hover, Press & Cursor Depth
- **Acknowledge Contact Immediately:** Buttons, links, and interactive tiles should respond within `<= 120ms` using subtle scale (`scale(0.98)` on `:active`), crisp background/border shift, or arrow translation (`translateX(3px)`).
- **Cursor-Responsive 3D Parallax (Bounded):** Giving a hero product preview subtle perspective tilt (`rotateX` / `rotateY`) tied to pointer position creates immediate physical depth—provided rotation stays restrained (`<= 4–6deg`), interpolates smoothly (`lerp` or `transition: transform 180ms ease-out`), and disables automatically on touch devices.

### Zero Teleports
- Never snap drawers, active tab underlines, or camera/viewport focuses instantaneously when spatial continuity helps the user track what moved.

## Implementation Patterns

```css
:root {
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-smooth: cubic-bezier(0.65, 0, 0.35, 1);
}

.interactive-btn {
  transition:
    transform 160ms var(--ease-out-expo),
    background-color 160ms ease,
    border-color 160ms ease;
}
.interactive-btn:active {
  transform: scale(0.975);
}
```

- **Spring Equivalents (for Motion / JS):**
  - *Crisp UI / Tabs / Popovers:* `{ type: "spring", stiffness: 420, damping: 32, mass: 0.8 }`
  - *Fluid Dock / Floating Glass Morph:* `{ type: "spring", stiffness: 280, damping: 24 }`

## Tradeoffs & Boundaries

- **When to avoid:** Skip spring overshoot on text reveals and skip cursor parallax inside dense forms/dashboards where moving targets hurt pointer accuracy.
- **Accessibility:** Keep `:active` and hover transforms strictly on `transform`/`opacity` and suppress pointer tilt under `@media (hover: none)` or `prefers-reduced-motion: reduce`.

## Related

- [Motion Choreography & Pacing](./motion-choreography.md)
- [Micro-Details vs. Superficial Clutter](./micro-details-vs-clutter.md)
