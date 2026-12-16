---
id: eng-stack-react-next-astro
title: React, Next.js & Astro Frontend Architecture
domain: engineering
layer: engineering
applies_to: [all]
stack: [react, nextjs, astro]
budget_tier: standard
tokens_est: 742
requires: [eng-native-vs-library]
related: [eng-stack-motion, eng-stack-tailwind, motion-page-layout-transitions]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Building a site or web app in React, Next.js, or Astro and deciding server vs. client boundaries, routing transitions, and animation state safety.
> - **Skip when:** Authoring pure HTML/CSS/JS deliverables or tuning isolated visual styling.
> - **Core thesis:** Ship HTML and CSS by default, hydrate only interactive islands, and never drive scroll or pointer animations through React `useState` re-renders.
> - **Key tradeoffs:** Server-first rendering and Astro islands slash JS bundles and LCP, while React client trees excel at stateful dashboards and shared-element transitions when kept strictly decoupled from 60fps loops.
> - **Stop reading if:** You already structured your server/client split and only need `motion/react` or `R3F` patterns.

# React, Next.js & Astro Frontend Architecture

## Core Principles

### Match Framework to Content Cadence
- **Astro (Content, Portfolios, Brand Marketing):** Ships zero JS by default, supports native cross-document View Transitions (`<ClientRouter />` or CSS `@view-transition`), and hydrates isolated React/WebGL islands (`client:visible` / `client:idle`) only where real interactivity lives.
- **Next.js / React (SaaS Apps, Dashboards, Configurators):** Keep layouts, data fetching, and static marketing shells in Server Components; isolate `'use client'` boundaries down to interactive leaves (tabs, popovers, charts, drawers).

### Zero-Re-Render 60fps Rule in React
- **Never put `scrollY`, `mouseX`, or `requestAnimationFrame` ticks into `useState`.** Calling `setState` at 60–120Hz reconciles virtual DOM trees every frame and causes immediate scroll jank.
- Drive continuous motion imperatively via `useRef` + CSS custom properties (`el.style.setProperty('--p', val)`), `MotionValue` (`useMotionValue`), or GSAP `quickTo` inside `useEffect` / `useLayoutEffect`.

## Implementation Patterns

- **Hydration-Safe Reduced Motion:** Initialize static visible markup on the server so SSR never flashes `opacity: 0` before client hydration; inspect `window.matchMedia('(prefers-reduced-motion: reduce)')` inside effects or use `<MotionConfig reducedMotion="user">`.
- **Defer Heavy Islands:** Load 3D/WebGL canvases (`next/dynamic(..., { ssr: false })` or Astro `client:visible`) behind a clean CSS placeholder or poster height so initial page load and LCP stay fast.
- **Font Loading Discipline:** Use `next/font` or preloaded self-hosted WOFF2 with `font-display: swap` and explicit fallback metrics so `CLS` stays near `0`.

## Tradeoffs & Boundaries

- **When to drop down to static HTML:** For a single-page launch site or simple portfolio with 1–2 interactive widgets, Astro or vanilla HTML/CSS outperforms Next.js App Router complexity on both load speed and maintenance.

## Related

- [Native Web APIs vs. Library Matrix](../native/native-vs-library-matrix.md)
- [Motion for React](./motion-react.md)
- [Tailwind Craft & Design Tokens](./tailwind-craft-tokens.md)
