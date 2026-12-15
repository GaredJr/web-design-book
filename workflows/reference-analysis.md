---
id: workflow-reference-analysis
title: Reference Dissection & Knowledge Promotion Protocol
domain: workflows
layer: workflow
applies_to: [all]
stack: []
budget_tier: standard
tokens_est: 705
requires: []
related: [workflow-contributing]
status: validated
last_verified: 2026-12-16
---

> **Decision Header**
> - **Use when:** Analyzing a user-provided website URL, screenshot, Pinterest reference, or interaction video.
> - **Skip when:** Building a site from existing knowledge without adding new reference research.
> - **Core thesis:** References must yield domain-neutral, transferable principles promoted into `kb/`—never surface-level style copying or uncurated reference graveyards.
> - **Key tradeoffs:** Deep browser inspection and abstraction take more upfront thought, but compound permanently into every future build.
> - **Stop reading if:** You have already populated the teardown and are ready to promote insights into core modules.

# Reference Dissection & Knowledge Promotion Protocol

## Core Principles

Never describe a reference superficially ("uses big bold type and cool background animation"). Dissect *why* it works, *what* technical mechanisms power it, *where* it breaks down, and *how* its underlying principle applies to an unrelated industry.

### Evidence Discipline
- **Live URLs:** Inspect directly in a browser when possible—measure computed font sizes/line-heights, spacing ratios, color contrast, scroll coupling, easing character, asset payload, and mobile/reduced-motion behavior.
- **Static Images / Pinterest Pins:** Explicitly distinguish **observed visual structure** from **inferred motion/technical behavior** (never fabricate unverified timings or CSS values).
- **Zero Committed Media:** Store raw screenshots, screen recordings, or reference images strictly inside gitignored `.local/references/<slug>/`. Only distilled Markdown teardowns belong in `kb/07-references/<slug>.md`.

## Implementation Patterns

### 4-Step Teardown Workflow
1. **Create Scaffold:** Copy [reference-teardown.md](../templates/reference-teardown.md) to `kb/07-references/<slug>.md` and optionally set `local_media: .local/references/<slug>/`.
2. **Profile & Deconstruct:**
   - Score the reference on the **6 Art-Direction Axes** (see [design-process.md](./design-process.md)).
   - Analyze composition, focal path, whitespace geometry, visual-to-copy ratio, and tactile/motion language.
   - Identify weaknesses: mobile degradation, contrast sacrifices, cognitive load, or emerging clichés.
3. **Extract Transferable Principles:** Rewrite each insight without surface aesthetics (e.g., instead of *"neon dark mode grid"*, extract *"using hairline structural rules to anchor asymmetric editorial media without enclosing boxes"*).
4. **Promote Knowledge (Required):** Fold genuinely new insights into `kb/01-foundations/` through `kb/06-anti-patterns/`, update the teardown's `## Promotion Tracker`, and run `npm run validate` + `npm run index`.

## Related

- [Reference Teardown Template](../templates/reference-teardown.md)
- [Contributing & Maintenance Guide](./contributing.md)
