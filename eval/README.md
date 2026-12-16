# Benchmarking & Quality Evaluation (`eval/`)

`eval/` measures whether the knowledge base produces a genuine, measurable uplift in design quality and value-per-token across contrasting website categories.

## Structure

- `eval/briefs/`: 6 standardized design briefs (`01-editorial-studio.md` through `06-surgical-polish.md`) plus machine-readable `briefs.json`.
- `eval/fixtures/`: Starting codebases for surgical upgrade tasks (`06-slop-starter/index.html`).
- `eval/rubric.md`: 8-dimension A/B scoring rubric (7 weighted craft dimensions + Value-per-Token Efficiency).
- `eval/measure.mjs`: Isolated Playwright + `axe-core` telemetry collector capturing `1440×900`, `1280×800`, and `390×844` screenshots, console/network errors, overflow checks, `CLS`, scroll FPS (`p95FrameMs`), and `prefers-reduced-motion` visibility.
- `eval/run-batch.mjs`: Option B batch runner supporting `--mode measure-all`, `--mode export-prompts`, and pluggable `--mode exec` cross-agent runs (`codex` / `antigravity`).
- `eval/compare.mjs`: CLI summary table generator comparing Baseline vs. Treatment `metrics.json` and `kb-usage.json`.
- `eval/reports/`: Committed scorecards (`phase2-pilot.md`, `phase4-cycle2.md`, and JSON summaries). Raw A/B build artifacts and screenshots live in gitignored `.local/eval-runs/`.

## Quick Commands

```bash
# Install isolated Playwright + axe-core runner dependencies (once per machine)
cd eval && npm install

# Measure any static build directory
node eval/measure.mjs --dir path/to/build --out .local/eval-runs/my-run --brief 02-product-flagship --arm treatment

# Compare Baseline vs Treatment metrics
node eval/compare.mjs --baseline path/to/base/metrics.json --treatment path/to/treat/metrics.json --kb-usage path/to/treat/kb-usage.json
```

`eval/` is strictly excluded from `router/catalog.json` and MCP retrieval so benchmark briefs never leak into real project builds.
