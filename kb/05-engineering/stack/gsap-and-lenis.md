---
id: eng-stack-gsap-lenis
title: GSAP, ScrollTrigger & Lenis Integration
domain: engineering
layer: engineering
applies_to: [marketing, portfolio, ecommerce, experimental, webgl]
stack: [gsap, lenis]
budget_tier: standard
tokens_est: 752
requires: [motion-scroll-choreography]
related: [eng-native-vs-library, ref-locomotive-scroll]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Building complex multi-stage pinned timelines, SVG path scrubs, or editorial smooth-scroll narratives powered by GSAP and/or Lenis.
> - **Skip when:** Building dashboards, forms, or simple reveals where native CSS `animation-timeline` suffices (`native-vs-library-matrix`).
> - **Core thesis:** Always scope GSAP animations with `gsap.matchMedia()` for responsive + reduced-motion teardown, synchronize Lenis on GSAP's ticker, and ban inertial scroll hijacking from utility workspaces.
> - **Key tradeoffs:** GSAP + Lenis deliver unmatched editorial timeline control and silky scroll feel, but add bundle weight and break nested scroll containers if configured carelessly.
> - **Stop reading if:** You already have ScrollTrigger + Lenis ticker sync wired cleanly.

# GSAP, ScrollTrigger & Lenis Integration

## Core Principles

- **Scoped Cleanup & Responsive Rules (`gsap.matchMedia`):** Never create naked global `gsap.to()` / `ScrollTrigger.create()` calls in component mounts. Use `gsap.matchMedia()` so animations revert cleanly on React unmount *and* switch automatically across desktop/mobile breakpoints and `(prefers-reduced-motion: reduce)`.
- **Single Ticker Synchronization:** When pairing Lenis with ScrollTrigger, drive Lenis from `gsap.ticker` with `gsap.ticker.lagSmoothing(0)` so scroll coordinates and pinned transforms never drift by 1 frame.
- **Workspace Exclusion Rule:** Never mount Lenis on operational SaaS dashboards, modal-heavy apps, or pages with multiple scrollable sidebars—inertial damping slows fast scanning and traps nested wheel events unless `data-lenis-prevent` is meticulously applied everywhere.

## Implementation Patterns

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initEditorialScroll(scopeEl) {
  const mm = gsap.matchMedia();
  let lenis = null;

  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.to('.parallax-stage', {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: { trigger: '.hero-chapter', start: 'top top', end: 'bottom top', scrub: true },
      });
    }, scopeEl);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  });

  return () => mm.revert();
}
```

## Tradeoffs & Boundaries

- **Dynamic Heights:** Call `ScrollTrigger.refresh()` after async images/fonts settle or accordions toggle height so trigger markers stay accurate.

## Related

- [Scroll-Driven Choreography](../../03-motion-interaction/scroll-choreography.md)
- [Locomotive Editorial Scroll Reference](../../07-references/locomotive-editorial-scroll.md)
