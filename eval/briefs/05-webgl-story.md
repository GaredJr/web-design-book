# Brief 05 — Interactive WebGL Storytelling ("Drift Field")

- **Archetype:** `webgl`
- **Budget Tier:** `deep` (`<= 7,000` KB tokens)
- **Primary Stack:** Vanilla HTML / CSS / JS + WebGL/Canvas 2D (no heavy external assets required)

## Project Prompt
Design and build **Drift Field**, an interactive ambient digital exhibition exploring acoustic wind patterns and sculptural terrain waves across three chapters (*01 Quiet Front*, *02 Shear Zone*, *03 Harmonic Equilibrium*).

## Functional Requirements
- **Full-Bleed Interactive Canvas:** Real-time procedural wave/topographic shader or high-craft Canvas 2D field that responds smoothly to pointer movement and scroll progress at a locked ~60fps (`devicePixelRatio <= 2`).
- **Editorial Chapter Progression:** Crisp, high-contrast typography layered over the field with clear chapter switching and optical balance.
- **Graceful Fallbacks:** Immediate static/CSS fallback if WebGL is unavailable, `visibilitychange` pause when tab is hidden, and full `prefers-reduced-motion` support (renders calm static composition without freezing or hiding text).
