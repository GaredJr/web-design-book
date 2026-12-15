# Benchmarking & Quality Evaluation (`eval/`)

`eval/` measures whether the knowledge base produces a genuine, measurable uplift in design quality and value-per-token across contrasting website categories.

## Structure

- `eval/briefs/` *(Phase 2)*: Standardized design briefs (`<id>-<slug>.md` + `brief.json`) spanning expressive editorial/WebGL experiences, refined product sites, dense dashboards, e-commerce, and surgical polish tasks.
- `eval/rubric.md` *(Phase 2)*: 8-dimension blind A/B scoring rubric (originality/anti-slop, hierarchy, typography & copy restraint, motion choreography, micro-details, usability/a11y, 60fps performance, value-per-token efficiency).
- `eval/measure.mjs` *(Phase 2)*: Playwright telemetry collector capturing desktop/mobile viewports, console/network errors, `axe-core` checks, CLS/LCP, and frame-time drops.
- `eval/reports/`: Committed Markdown/JSON summary scorecards (`scorecard.json` + summary `.md`). Raw A/B build artifacts and screenshots live in gitignored `.local/eval-runs/`.

`eval/` is strictly excluded from `router/catalog.json` and MCP retrieval so benchmark briefs never leak into real project builds.
