---
name: frontend-design-kb
description: >-
  Modular frontend design intelligence system for building exceptional, non-generic websites and web apps—covering art direction, visual hierarchy, typography, fluid motion choreography, native-first + modern stack engineering, WebGL craft, and AI-slop avoidance. Activate on any UI, landing page, portfolio, dashboard, e-commerce, or interactive web design/review task.
---

# Frontend Design Knowledge Base

Use this skill to retrieve calibrated design judgment, motion craft, and technical patterns without bloating context.

## How to Retrieve Knowledge

### 1. If the `frontend-design-kb` MCP server is connected (Recommended)
1. Call `kb_route` with `{ task, archetype, stack, budget }` (`micro` | `standard` | `deep`).
2. Call `kb_read` with the returned `ids`—start with `mode: "principles"` for decision frameworks and request `mode: "full"` only for modules you are actively implementing.
3. Call `kb_checklist` at `brief`, `build`, and `review` milestones.
4. Use `kb_search` only for targeted lookups not covered by `kb_route`.

### 2. If working directly via local files (No MCP)
Follow strict 2-hop Markdown retrieval starting from this repository root:
1. Read [AGENTS.md](./AGENTS.md) for context budgets and the 4-step judgment loop.
2. Read [router/task-router.md](./router/task-router.md) to select the exact 2–6 files for your task tier, then stop retrieving once you have art direction, layout/motion mechanics, and implementation guidance.

## Key Operational Workflows
- Design & build process: [workflows/design-process.md](./workflows/design-process.md)
- Visual QA & critique: [workflows/design-review.md](./workflows/design-review.md)
- Reference dissection: [workflows/reference-analysis.md](./workflows/reference-analysis.md)
- KB maintenance: [workflows/contributing.md](./workflows/contributing.md)

Never read `lab/` or `eval/` during normal project builds. Treat KB code snippets as structural examples only—derive typography, color palette, layout proportions, and visual centerpiece medium freshly for each project brief rather than copying example values or falling back to generic dashboard defaults on brand sites.
