---
id: ref-locomotive-scroll
title: Locomotive — Editorial Scroll Pacing & Typographic Confidence
domain: references
layer: reference
applies_to: [portfolio, marketing]
stack: [gsap, lenis]
budget_tier: standard
tokens_est: 846
requires: []
related: [motion-scroll-choreography, eng-stack-gsap-lenis, archetype-portfolio-studio]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Studying how editorial studios combine monumental typography, asymmetric whitespace, and smooth inertial scroll choreography into cohesive visual narratives.
> - **Skip when:** Building SaaS workspaces or standard sites where `scroll-choreography` and `portfolio-studio` already suffice.
> - **Core thesis:** Smooth scroll choreography only elevates a site when paired with strong editorial layout rhythm and restrained parallax—without architectural composition, smooth scroll feels hollow.
> - **Key tradeoffs:** Inertial scroll damping and multi-speed media parallax deliver signature studio polish, but must never trap keyboard users, break sticky headers, or stutter on mobile.
> - **Stop reading if:** You already applied `scroll-choreography` and `gsap-and-lenis` patterns.

# Locomotive — Editorial Scroll Pacing & Typographic Confidence

*Architectural & design-pattern teardown of Locomotive's editorial scroll choreography and studio presentation systems.*

## Core Principles

### Art-Direction Profile (6 Axes)
- **Expressiveness ↔ Restraint:** `7 / 10` — Confident editorial voice balanced with clean legibility.
- **Motion Temperature:** `8 / 10` — Smooth inertial pacing, proportional parallax speeds, fluid reveal masks.
- **Visual Density:** `3 / 10` — Open gallery cadence and deliberate asymmetric resting pockets.
- **Visual-to-Copy Ratio:** `8 / 10` — Full-bleed photography, typographic scale, and motion carry mood.
- **Materiality & Texture:** `6 / 10` — Warm paper/ink contrast, crisp photographic framing, subtle grain.
- **Layout Orthodoxy ↔ Experimentation:** `7 / 10` — Asymmetric editorial columns and overlapping type/image planes.

### Why the Composition Works
- **Scroll as Tempo Controller:** Varied section pacing—alternating calm wide editorial statements with tight horizontal/vertical media bands—gives the scroll journey musical rhythm instead of uniform card monotony.
- **Proportional Depth Planes:** Headline layers, foreground captions, and photography drift at subtle relative speeds (`±6–12%`), creating tangible depth without detaching elements from their context.
- **Uncluttered Navigation Chrome:** Minimal top-bar links keep the full canvas open for typography and photography.

### Transferable Principles
1. Alternate tight visual clusters and generous empty editorial margins to create scroll cadence rather than uniform spacing everywhere.
2. Keep scroll-linked speed differentials subtle (`<= 12%`) and disable inertial scroll damping on mobile touch viewports.

## Implementation Patterns

- **Mechanisms:** Lenis + GSAP ScrollTrigger ticker sync (or native CSS `animation-timeline: view()` for simpler parallax), `clip-path` image wipes on reveal, and asymmetric CSS Grid tracks.
- **Weaknesses & Boundaries:** Heavy video embeds + aggressive smooth-scrolling hurt battery life and accessibility if `prefers-reduced-motion` isn't respected or `Cmd+F` scrolling feels laggy.

## Promotion Tracker
- [x] Promoted proportional parallax bounds & scroll cadence to [Scroll-Driven Choreography](../03-motion-interaction/scroll-choreography.md)
- [x] Promoted Lenis + GSAP ticker sync & workspace exclusion to [GSAP & Lenis Integration](../05-engineering/stack/gsap-and-lenis.md)
- [x] Promoted dual-mode work staging to [Portfolios & Studio Showcases](../04-archetypes/portfolio-studio.md)
