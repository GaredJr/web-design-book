---
id: eng-stack-motion
title: Motion (Framer Motion) Idioms for React
domain: engineering
layer: engineering
applies_to: [all]
stack: [motion, react]
budget_tier: standard
tokens_est: 790
requires: [motion-easing-springs, foundation-perf-a11y]
related: [motion-page-layout-transitions, eng-stack-react-next-astro]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Implementing spring-driven layout morphs, shared `layoutId` active pills, `AnimatePresence` exits, or scroll-linked `MotionValue` transforms in React.
> - **Skip when:** Working in vanilla HTML/JS, Astro without React islands, or simple CSS hover states (`native-vs-library-matrix`).
> - **Core thesis:** `motion/react` shines at spring physics and cross-component `layoutId` continuity—keep heavy timelines off React state using `MotionValue` and wrap apps in `<MotionConfig reducedMotion="user">`.
> - **Key tradeoffs:** Importing the full `motion` component costs ~30KB+ unless paired with `LazyMotion`, so reserve it where layout springs or exit unmounts actually earn it.
> - **Stop reading if:** You already know `layoutId`, `AnimatePresence`, and `LazyMotion` patterns.

# Motion (Framer Motion) Idioms for React

## Core Principles

- **Global Reduced Motion:** Wrap the React root in `<MotionConfig reducedMotion="user">` so transform/layout animations respect OS settings automatically without duplicating media-query checks in every component.
- **Shared Element Continuity (`layoutId`):** Use `layoutId` for sliding active tab underlines, floating dock highlights, and card-to-drawer transitions. Always scope distinct groups with `<LayoutGroup id="...">` so two tab bars never fly indicators across the page to each other.
- **Fix Scale Distortion:** When using `layout` on a container with `border-radius` or child text, apply `borderRadius` via inline `style` and add `layout="position"` on text nodes so FLIP scale transforms never stretch typography.

## Implementation Patterns

```tsx
import { MotionConfig, AnimatePresence, motion } from 'motion/react';

// 1. Snappy tab bar with zero-teleport shared underline
export function TabStrip({ tabs, active, onSelect }) {
  return (
    <div className="relative flex gap-6 border-b border-black/10">
      {tabs.map((tab) => (
        <button key={tab.id} onClick={() => onSelect(tab.id)} className="relative py-2.5">
          {tab.label}
          {active === tab.id && (
            <motion.span
              layoutId="active-tab-rule"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="absolute inset-x-0 -bottom-px h-0.5 bg-current"
            />
          )}
        </button>
      ))}
    </div>
  );
}
```

- **Zero-Re-Render Scroll Links:** Pair `const { scrollYProgress } = useScroll({ target: ref })` with `useTransform(scrollYProgress, [0, 1], [0, -40])` passed directly to `style={{ y }}`—updates happen off React's render cycle.
- **Exit Unmounts:** Keep `AnimatePresence mode="popLayout"` (or `"wait"` for tab content swaps) with a short exit (`140ms`) so outgoing elements never block incoming clicks.

## Tradeoffs & Boundaries

- **Bundle Optimization:** On marketing sites, use `<LazyMotion features={domAnimation} strict>` with `m.*` components to trim runtime size cleanly.

## Related

- [Easing Curves, Springs & Tactile Feedback](../../03-motion-interaction/easing-springs-tactility.md)
- [Page & Layout Transitions](../../03-motion-interaction/page-and-layout-transitions.md)
