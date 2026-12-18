---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Frontend Design Knowledge Base

Use this skill to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended — v4.1 3-Stage Creative Loop)
For flagship or full-page builds (`deep`), retrieve incrementally across three creative stages rather than dumping everything before ideation:
1. **Brief Stage (`3 Concepts — Kill #1`):** `kb_route({ task, archetype, stage: "brief" })` + `kb_visual_refs({ mood, archetype })` -> inspect 2–3 moodboard images via `read_file`, sketch 3 divergent spatial concepts and **kill Concept #1** (the safe stacked 2-column widget page), refuse warm-beige/terracotta Gen-4 editorial uniform, and lock 1 non-box centerpiece (imagery, WebGL, or `14vw+` kinetic type) + Hero Density Cap (`<= 6`-word headline).
2. **Build Stage:** `kb_route({ task, archetype, stack, stage: "build" })` + `kb_engine({ name })` -> load archetype/stack craft and plug in parameterized `webgl-light-field`, `kinetic-scroll-stage`, or `tactile-spring-controls` engines, favoring whole-canvas interaction over bordered mini-widget boxes.
3. **Review Stage (Mandatory Playwright + Font QA):** `kb_route({ task, archetype, stage: "review" })` + `kb_checklist({ phase: "review" })`, then execute `node g:/Antigravity/web-design-book/eval/measure.mjs --dir <build-dir> --out <qa-dir>` to verify `0` `axe-core` contrast/ARIA violations, `missingDeclaredFonts: []`, `0` console/network errors, `0 px` overflow, and inspect the rendered PNGs through the **Art-Director Awe Gate**.
*(For quick `micro`/`standard` tasks, single-call `kb_route({ task, budget })` remains fast and self-contained.)*

### 2. If working directly via local files (No MCP)
Follow strict 2-hop Markdown retrieval starting from this repository root:
1. Read [AGENTS.md](./AGENTS.md) for context budgets and the 4-step judgment loop.
2. Read [router/task-router.md](./router/task-router.md) to select the exact 2–6 files for your task tier, then stop retrieving once you have art direction, layout/motion mechanics, and implementation guidance.

## Key Operational Workflows
- Design & build process: [workflows/design-process.md](./workflows/design-process.md)
- Visual QA & critique: [workflows/design-review.md](./workflows/design-review.md)
- Reference dissection: [workflows/reference-analysis.md](./workflows/reference-analysis.md)
- KB maintenance: [workflows/contributing.md](./workflows/contributing.md)

Never scan `lab/`, `eval/` source Markdown, or `engines/` manually during builds—retrieve engines only via `kb_engine` and run `eval/measure.mjs` only as an automated verification CLI command during Review stage. Treat KB code snippets as structural examples only—derive typography, palette, geometry, and centerpiece medium freshly per brief.
