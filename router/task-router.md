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

| Task / Archetype | Tier | Load Now (Active Files) |
|---|---|---|
| **Any Build > Tier 0** | All | [design-process.md](../workflows/design-process.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [clean-ai-template-trap.md](../kb/06-anti-patterns/clean-ai-template-trap.md) |
| **Micro Polish** (`micro-polish`) | `micro` | Pick 1–2 targeted docs: [easing-springs-tactility.md](../kb/03-motion-interaction/easing-springs-tactility.md), [micro-details-vs-clutter.md](../kb/03-motion-interaction/micro-details-vs-clutter.md), [typography-systems.md](../kb/01-foundations/typography-systems.md), [color-surfaces-materiality.md](../kb/01-foundations/color-surfaces-materiality.md), [gen1-gen2-ai-slop.md](../kb/06-anti-patterns/gen1-gen2-ai-slop.md), [clean-ai-template-trap.md](../kb/06-anti-patterns/clean-ai-template-trap.md), [copy-and-label-clutter.md](../kb/06-anti-patterns/copy-and-label-clutter.md) |
| **Component / Section** (`component`) | `standard` | [design-process.md](../workflows/design-process.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [motion-choreography.md](../kb/03-motion-interaction/motion-choreography.md), [real-medium-interactive-demos.md](../kb/03-motion-interaction/real-medium-interactive-demos.md), [page-and-layout-transitions.md](../kb/03-motion-interaction/page-and-layout-transitions.md), [modern-css-motion-and-materials.md](../kb/05-engineering/native/modern-css-motion-and-materials.md) |
| **Product / Marketing** (`marketing`) | `deep` | [marketing-product-landing.md](../kb/04-archetypes/marketing-product-landing.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [originality-and-visual-storytelling.md](../kb/02-art-direction/originality-and-visual-storytelling.md), [real-medium-interactive-demos.md](../kb/03-motion-interaction/real-medium-interactive-demos.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [spacing-grids-whitespace.md](../kb/01-foundations/spacing-grids-whitespace.md), [motion-choreography.md](../kb/03-motion-interaction/motion-choreography.md), [scroll-choreography.md](../kb/03-motion-interaction/scroll-choreography.md), [native-vs-library-matrix.md](../kb/05-engineering/native/native-vs-library-matrix.md), [design-review.md](../workflows/design-review.md) |
| **SaaS App / Dashboard** (`saas`, `dashboard`) | `deep` | [saas-dashboard.md](../kb/04-archetypes/saas-dashboard.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [real-medium-interactive-demos.md](../kb/03-motion-interaction/real-medium-interactive-demos.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [typography-systems.md](../kb/01-foundations/typography-systems.md), [color-surfaces-materiality.md](../kb/01-foundations/color-surfaces-materiality.md), [performance-accessibility.md](../kb/01-foundations/performance-accessibility.md), [design-review.md](../workflows/design-review.md) |
| **Portfolio / Studio** (`portfolio`) | `deep` | [portfolio-studio.md](../kb/04-archetypes/portfolio-studio.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [originality-and-visual-storytelling.md](../kb/02-art-direction/originality-and-visual-storytelling.md), [typography-systems.md](../kb/01-foundations/typography-systems.md), [scroll-choreography.md](../kb/03-motion-interaction/scroll-choreography.md), [page-and-layout-transitions.md](../kb/03-motion-interaction/page-and-layout-transitions.md), [design-review.md](../workflows/design-review.md) |
| **E-Commerce Showcase** (`ecommerce`) | `deep` | [ecommerce-showcase.md](../kb/04-archetypes/ecommerce-showcase.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [color-surfaces-materiality.md](../kb/01-foundations/color-surfaces-materiality.md), [visual-hierarchy-composition.md](../kb/01-foundations/visual-hierarchy-composition.md), [easing-springs-tactility.md](../kb/03-motion-interaction/easing-springs-tactility.md), [design-review.md](../workflows/design-review.md) |
| **WebGL / Immersive** (`webgl`, `experimental`) | `deep` | [webgl-immersive.md](../kb/04-archetypes/webgl-immersive.md), [axes-and-creative-brief.md](../kb/02-art-direction/axes-and-creative-brief.md), [performance-accessibility.md](../kb/01-foundations/performance-accessibility.md), [ambient-procedural-and-cursor.md](../kb/03-motion-interaction/ambient-procedural-and-cursor.md), [webgl-canvas-and-shaders.md](../kb/05-engineering/native/webgl-canvas-and-shaders.md), [design-review.md](../workflows/design-review.md) |
| **Visual QA / Critique** (`design-review`) | `standard` | [design-review.md](../workflows/design-review.md), [gen1-gen2-ai-slop.md](../kb/06-anti-patterns/gen1-gen2-ai-slop.md), [clean-ai-template-trap.md](../kb/06-anti-patterns/clean-ai-template-trap.md), [copy-and-label-clutter.md](../kb/06-anti-patterns/copy-and-label-clutter.md), [performance-accessibility.md](../kb/01-foundations/performance-accessibility.md) |
| **Reference Dissection** (`reference-analysis`) | `standard` | [reference-analysis.md](../workflows/reference-analysis.md), [reference-teardown.md](../templates/reference-teardown.md) |
| **KB Authoring / Edits** | `micro` | [contributing.md](../workflows/contributing.md), [maintenance-ops.md](../workflows/maintenance-ops.md) |

## 3. Opt-In Engineering & Stack Guides

Load **only** the stack guide matching technologies explicitly chosen for the active project:
- **Native WebGL / Canvas / GLSL:** [webgl-canvas-and-shaders.md](../kb/05-engineering/native/webgl-canvas-and-shaders.md)
- **React / Next.js / Astro:** [react-nextjs-astro.md](../kb/05-engineering/stack/react-nextjs-astro.md)
- **Tailwind CSS:** [tailwind-craft-tokens.md](../kb/05-engineering/stack/tailwind-craft-tokens.md)
- **Motion (`motion/react`):** [motion-react.md](../kb/05-engineering/stack/motion-react.md)
- **GSAP & Lenis:** [gsap-and-lenis.md](../kb/05-engineering/stack/gsap-and-lenis.md)
- **Three.js & React Three Fiber:** [threejs-and-r3f.md](../kb/05-engineering/stack/threejs-and-r3f.md)

## 4. Optional Reference Teardowns (Study-Only)

Reference insights are already promoted into `kb/01`–`kb/06`. Load teardowns only when explicitly studying visual precedents:
- **Refined Product Systems:** [linear-product-restraint.md](../kb/07-references/linear-product-restraint.md), [stripe-interactive-proof.md](../kb/07-references/stripe-interactive-proof.md), [teenage-engineering-hardware-tactility.md](../kb/07-references/teenage-engineering-hardware-tactility.md)
- **Expressive Studio & WebGL:** [locomotive-editorial-scroll.md](../kb/07-references/locomotive-editorial-scroll.md), [obys-typographic-grid-craft.md](../kb/07-references/obys-typographic-grid-craft.md), [active-theory-resn-webgl-storytelling.md](../kb/07-references/active-theory-resn-webgl-storytelling.md)
- **Local Visual Reference Clusters:** [unslop-before-after-craft.md](../kb/07-references/unslop-before-after-craft.md), [tactile-glass-and-hardware-ui.md](../kb/07-references/tactile-glass-and-hardware-ui.md), [frame-breaking-editorial-composition.md](../kb/07-references/frame-breaking-editorial-composition.md), [adsas-ui-craft-micro-patterns.md](../kb/07-references/adsas-ui-craft-micro-patterns.md), [caveman-world-building-craft.md](../kb/07-references/caveman-world-building-craft.md)

## 5. Auto-Generated Catalog

For the full machine-indexed list of active documents, token counts, and dependencies, see [INDEX.md](./INDEX.md) (generated by `npm run index`).
