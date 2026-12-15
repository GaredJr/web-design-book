# Task & Context-Budget Router

Use this router for **2-hop retrieval** when MCP tools (`kb_route`, `kb_read`, `kb_checklist`) are unavailable. Match your task type and budget tier, load **only** the listed active documents, and stop retrieving once you have art-direction calibration, layout/motion mechanics, and implementation guidance.

## 1. Context-Budget Tiers

| Tier | Token Budget | Retrieval Depth | Stop Rule |
|---|---|---|---|
| **Tier 0 — `micro`** | 500 – 1,200 | 1 `principles` slice + 1 anti-pattern | Stop as soon as the targeted rule is clear |
| **Tier 1 — `component`** | 1,500 – 3,500 | Art-direction slice + 1–2 domain docs + 1 tech doc | Stop once interaction, hierarchy, and code pattern are chosen |
| **Tier 2 — `full-page`** | 3,500 – 7,000 | Design process + archetype overlay + 2–3 core docs + stack guide + QA | Do not load unrelated archetypes or unchosen stack guides |
| **Tier 3 — `flagship`** | ~2,500–3,500 / phase | Staged across Brief → Motion/Architecture → Build/WebGL → QA | Load only the current phase's modules |

## 2. Task Routing Matrix

| Task / Archetype | Tier | Load Now (Active Files) | Planned (`kb/`, Phase 3+) |
|---|---|---|---|
| **Any Build > Tier 0** | All | [design-process.md](../workflows/design-process.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md) | — |
| **Micro Polish** (`micro-polish`) | `micro` | Pick 1–2 targeted docs: [easing-springs-tactility.md](../kb/03-motion-interaction/easing-springs-tactility.md), [micro-details-vs-clutter.md](../kb/03-motion-interaction/micro-details-vs-clutter.md), [typography-systems.md](../kb/01-foundations/typography-systems.md), [color-surfaces-materiality.md](../kb/01-foundations/color-surfaces-materiality.md), [gen1-gen2-ai-slop.md](../kb/06-anti-patterns/gen1-gen2-ai-slop.md), [copy-and-label-clutter.md](../kb/06-anti-patterns/copy-and-label-clutter.md) | — |
| **Component / Section** (`component`) | `standard` | [design-process.md](../workflows/design-process.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [motion-choreography.md](../kb/03-motion-interaction/motion-choreography.md), [modern-css-motion-and-materials.md](../kb/05-engineering/native/modern-css-motion-and-materials.md) | `05-engineering/stack/*` |
| **Product / Marketing** (`marketing`) | `deep` | [marketing-product-landing.md](../kb/04-archetypes/marketing-product-landing.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [originality-and-visual-storytelling.md](../kb/02-art-direction/originality-and-visual-storytelling.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [spacing-grids-whitespace.md](../kb/01-foundations/spacing-grids-whitespace.md), [motion-choreography.md](../kb/03-motion-interaction/motion-choreography.md), [native-vs-library-matrix.md](../kb/05-engineering/native/native-vs-library-matrix.md), [design-review.md](../workflows/design-review.md) | `05-engineering/stack/*` |
| **SaaS App / Dashboard** (`saas`, `dashboard`) | `deep` | [saas-dashboard.md](../kb/04-archetypes/saas-dashboard.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [typography-systems.md](../kb/01-foundations/typography-systems.md), [color-surfaces-materiality.md](../kb/01-foundations/color-surfaces-materiality.md), [performance-accessibility.md](../kb/01-foundations/performance-accessibility.md), [design-review.md](../workflows/design-review.md) | `05-engineering/stack/react-and-nextjs` |
| **Visual QA / Critique** (`design-review`) | `standard` | [design-review.md](../workflows/design-review.md), [gen1-gen2-ai-slop.md](../kb/06-anti-patterns/gen1-gen2-ai-slop.md), [copy-and-label-clutter.md](../kb/06-anti-patterns/copy-and-label-clutter.md), [performance-accessibility.md](../kb/01-foundations/performance-accessibility.md) | — |
| **Reference Dissection** (`reference-analysis`) | `standard` | [reference-analysis.md](../workflows/reference-analysis.md), [reference-teardown.md](../templates/reference-teardown.md) | New teardown in `07-references/` |
| **KB Authoring / Edits** | `micro` | [contributing.md](../workflows/contributing.md) | Matching scaffold in `templates/` |
| **Portfolio / Studio** (`portfolio`) | `deep` | [design-process.md](../workflows/design-process.md), [originality-and-visual-storytelling.md](../kb/02-art-direction/originality-and-visual-storytelling.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md) | `04-archetypes/portfolio-studio` |
| **E-Commerce Showcase** (`ecommerce`) | `deep` | [design-process.md](../workflows/design-process.md), [color-surfaces-materiality.md](../kb/01-foundations/color-surfaces-materiality.md), [motion-easing-springs.md](../kb/03-motion-interaction/easing-springs-tactility.md) | `04-archetypes/ecommerce-showcase` |
| **WebGL / Immersive** (`webgl`) | `deep` | [design-process.md](../workflows/design-process.md), [performance-accessibility.md](../kb/01-foundations/performance-accessibility.md), [native-vs-library-matrix.md](../kb/05-engineering/native/native-vs-library-matrix.md) | `04-archetypes/webgl-immersive` |

## 3. Optional Reference Teardowns (Study-Only)

Reference insights are already promoted into `kb/01`–`kb/06`. Load teardowns only when explicitly studying visual precedents:
- [unslop-before-after-craft.md](../kb/07-references/unslop-before-after-craft.md)
- [tactile-glass-and-hardware-ui.md](../kb/07-references/tactile-glass-and-hardware-ui.md)
- [frame-breaking-editorial-composition.md](../kb/07-references/frame-breaking-editorial-composition.md)

## 4. Auto-Generated Catalog

For the full machine-indexed list of active documents, token counts, and dependencies, see [INDEX.md](./INDEX.md) (generated by `npm run index`).
