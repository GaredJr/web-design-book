# KB v2-v3 Calibration & Solvang 04 V1-to-V3 Comparison Report

**Date:** 2026-12-16
**Baseline (V1):** `G:\Antigravity\web-design-book-tests` (left unmodified for side-by-side comparison)
**KB v2 Run (V2):** `.local/eval-runs/solvang-v2/` (gitignored; dark obsidian/aluminum + studio renders)
**KB v3 Run (V3):** `.local/eval-runs/solvang-v3/` (gitignored; Swiss gallery cyclorama poster + sticky 3-plate monograph + rotary attenuator & 840-hole grille matrix)

---

## 1. Root Causes Identified & Fixed (KB v2 + KB v3)

Auditing `G:\Antigravity\web-design-book-tests` and reviewing Solvang V2 surfaced both structural routing gaps and subtler AI-authorship tells:

1. **Router omission on deep builds (KB v2):** `routeTask()` spent the `7,000`-token budget on foundations/motion without guaranteeing `kb/06-anti-patterns/` or `art-direction-originality`. Fixed in `tools/lib/kb-core.mjs` (`maxDocs = 10` on `deep`, slicing secondary foundations/anti-patterns to `principles` mode) so every deep build loads `anti-pattern-clean-ai` (and expressive archetypes load `art-direction-originality`) strictly inside `7,000` tokens.
2. **Global rule lock-in (`C:\Users\garde\.gemini\config\GEMINI.md`):** Scoped `Google Sans`, `#1b2a4a`, `bg-white` panels, and frosted floating glass islands strictly to dashboards, internal tools, and spatial/3D apps while adding an explicit override for brand, editorial, portfolio, and product showcase sites.
3. **Gen-3 Clean-AI Slop & AI-Tell Calibration (KB v2 -> v3):** Created `kb/06-anti-patterns/clean-ai-template-trap.md` (`id: anti-pattern-clean-ai`, `43`rd validated doc) and updated `typography-systems.md`, `copy-and-label-clutter.md`, `originality-and-visual-storytelling.md`, `obys-typographic-grid-craft.md`, and `kb-core.mjs` checklists to eliminate:
   - Middle dots (`· `), em dashes (`—`), slashes, and decorative quotes in UI copy, titles, footers, and buttons.
   - The exhausted `"AI luxury"` font bundle (`Space Grotesk` / `Inter` + italic `Instrument Serif` spans inside `<h1>`s + `JetBrains Mono` labels) in favor of single-family architectural scale/weight contrast (or genuinely domain-grounded pairings).
   - The predictable 4-band `"AI demo"` skeleton (`dark vignette hero + two CTAs` -> `preset pill tabs + 2D sine-wave canvas` -> `50/50 photo accordion` -> `spec ledger`). Replaced with genuine visual invention: monumental poster framing, sticky multi-plate scroll storytelling, and product-native direct manipulation.
   - Micro-telemetry badge spam (`DR/FS/INT`), metric duplication (enforcing the **Single-Mention Fact Rule**), crude `<rect>`/`<circle>` SVG wireframes, fake gray plinth boxes, and pill navbars on brand sites.
4. **De-homogenized KB snippet examples & ARIA fixes:** Parameterized hardcoded warm-paper/amber palette tokens, `"Google Sans"` `@theme` defaults, and fixed `5fr 7fr` ratios, and banned `role="list"` button children (`aria-required-children`) and interactive `<g role="button">` SVG overlaps (`nested-interactive`).

---

## 2. Measured Comparison: V1 vs. V2 vs. V3

Measured using `eval/measure.mjs` (Playwright Chromium + `axe-core`) on desktop (`1440×900`, `1280×800`), mobile (`390×844`), and `prefers-reduced-motion: reduce`:

| Dimension | Solvang A·04 V1 (`web-design-book-tests`) | Solvang A·04 V2 (`.local/eval-runs/solvang-v2`) | Solvang 04 V3 (`.local/eval-runs/solvang-v3`) |
|---|---|---|---|
| **Console / Page Errors** | `0` | `0` | `0` |
| **Failed Network Requests** | `0` | `0` | `0` |
| **`axe-core` Violations** | `2` (`1` critical, `1` serious) | `0` | `0` |
| **Desktop / Mobile Overflow** | `0 px` / `0 px` | `0 px` / `0 px` | `0 px` / `0 px` |
| **CLS / Scroll Perf** | `0.0024` / `240.3 FPS` (`4.3 ms` p95) | `0.036` / `240.5 FPS` (`4.3 ms` p95) | `0.0021` / `240.6 FPS` (`4.3 ms` p95) |
| **DOM Nodes** | `222` | `177` | `164` |
| **Reduced-Motion Visibility** | `true` | `true` | `true` |
| **Typography & Palette** | `Google Sans` + warm paper / navy (`#1b2a4a`) | `Space Grotesk` + italic `Instrument Serif` + `JetBrains Mono` on dark obsidian | Pure single-family **`Archivo`** (`164px` H1 poster scale) on seamless light studio cyclorama (`#dedede`) + matte graphite bench (`#141517`) |
| **AI Punctuation & Copy Tells** | Middle dots, em dash title, repeated `124,8 dB` (3×), `DR/FS/INT`, *"Silence measured, not promised."* | Middle dots, em dash title, italic-serif AI cliché | **`0` middle dots, `0` em dashes, `0` en dashes, `0` curly quotes**, strict Single-Mention Fact Rule |
| **Layout & Interactive Concept** | Pill nav + dark 2D box hero + SVG wireframe diagram + preset wave/noise boxes | Edge hairline nav + dark photo hero + preset wave box + macro 50/50 + noise chart | Swiss poster hero -> sticky 3-plate studio monograph (Macro / Rear XLR / Full Elevation) -> rotatable stepped aluminum dial + 840-hole concentric speaker matrix canvas |

---

## 3. Local Artifacts & Preview Instructions

- **Local Measurement & Capture Directories (gitignored):**
  - V1 audit capture: `.local/eval-runs/user-test-audit/`
  - V2 build & capture: `.local/eval-runs/solvang-v2/`
  - V3 build & capture: `.local/eval-runs/solvang-v3/` (`desktop-1440-fold.png`, `desktop-1440-full.png`, `mobile-390-fold.png`, `metrics.json`)
- **Live Browser Preview (Windows PowerShell):**
  ```powershell
  npx --yes serve .local/eval-runs/solvang-v3 -l 4174
  ```
  Open `http://localhost:4174` alongside V1 (`G:\Antigravity\web-design-book-tests`) and V2 (`npx --yes serve .local/eval-runs/solvang-v2 -l 4173`).
