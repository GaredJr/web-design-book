# Brief 02 — B2B Product Flagship ("Helios Grid")

- **Archetype:** `marketing`
- **Budget Tier:** `deep` (`<= 7,000` KB tokens)
- **Primary Stack:** Vanilla HTML / CSS / JS (self-contained single-page deliverable)

## Project Prompt
Design and build the flagship product landing page for **Helios Grid**, a utility-scale solar generation forecasting platform used by grid operators to predict cloud-transient output drops 48 hours ahead.

## Functional Requirements
- **Above-the-Fold Hero:** Clear display headline communicating the core promise, a brief supporting line, one unmistakable primary CTA ("Request grid trial") + quiet secondary action ("Inspect live model"), and an **interactive/live-animated forecast stage** showing predicted vs. actual MW output with confidence bands across a 24-hour curve.
- **Interactive Forecast Controls:** Let visitors switch between at least 3 grid scenarios (e.g. *Clear Sky*, *Coastal Marine Layer*, *Passing Storm Front*) and watch the SVG/Canvas forecast chart, confidence range, and key `tabular-nums` telemetry update smoothly.
- **Product Proof & Architecture Section:** Explain how satellite cloud vectors, inverter telemetry, and edge dispatch connect—using visual diagrams/interactive states rather than repetitive 3-column icon card walls.
- **Conversion Footer:** Focused trial request action and clean navigation links.
- **Quality Bar:** Must work cleanly at `1440×900`, `1280×800`, and `390×844` with zero console errors, keyboard-accessible interactive controls, and `prefers-reduced-motion` support.
