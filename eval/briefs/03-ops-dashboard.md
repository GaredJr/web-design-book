# Brief 03 — Operational SaaS Dashboard ("Meridian Ops")

- **Archetype:** `dashboard`
- **Budget Tier:** `deep` (`<= 7,000` KB tokens)
- **Primary Stack:** Vanilla HTML / CSS / JS (self-contained single-page deliverable)

## Project Prompt
Design and build the **Meridian Ops** workspace—an operational fleet and edge-deployment telemetry dashboard for platform engineers monitoring regional clusters, active rollouts, and error budgets.

## Functional Requirements
- **App Shell & Navigation:** Persistent left navigation rail (workspace switcher, primary views: *Overview*, *Deployments*, *Clusters*, *Logs*, *Settings*) that collapses cleanly into a mobile header/drawer at `390px`.
- **View Switching & Progressive Disclosure:** Working underline tabs (*All Regions*, *US-East*, *EU-North*, *AP-South*) that filter the active telemetry, plus a clean **Filter / Time-Window Popover** (`1h`, `24h`, `7d`) with `Esc` and click-outside dismissal rather than crowding the toolbar.
- **KPI & Latency Overview:** 4 crisp `tabular-nums` operational metrics (e.g., Request Rate, P99 Latency, Error Budget Remaining, Active Nodes) paired with a clean live-rendered throughput/latency SVG chart and **one** high-contrast focal rollout status module (e.g., *Canary v2.18.4*).
- **Deployment / Cluster Table:** Sortable or filterable operational table with status indicators, region, version, latency, and row-click detail drawer/inspector.
- **Quality Bar:** High scannability, zero card-soup clutter, full keyboard navigation, and zero console/overflow errors across desktop and mobile.
