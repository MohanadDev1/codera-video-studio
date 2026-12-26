# CODERA Studio — Visual Design System (`DESIGN_SYSTEM.md`)

Official reusable video design system for **CODERA — Software Engineering Team** (`كوديرا`).

---

## 1. Brand Identity & Logo Integrity

- **Brand Asset (Untouched Original):**
  - Master file: `assets/brand/codera-logo.jpg`
  - Remotion static file: `remotion/public/brand/codera-logo.jpg`
- **Protection Policy:** Never distort, recolor, crop off lettering, or alter the shape/proportions of the CODERA emblem. Present it cleanly inside a circular metallic-turquoise medallion or uncropped frame.
- **Closing Call-to-Action:** Every CODERA video finishes with **`تابع كوديرا`**.

---

## 2. Official Color Palette (Strict — Zero Purple)

| Token | Hex | Usage |
|---|---|---|
| `primaryTurquoise` | `#06A3AC` | Primary accent, interactive borders, progress fills, CTA gradients |
| `brightTurquoise` | `#3CDEDE` | Active highlights, code keywords, active caption word, live packet glow |
| `darkTurquoise` | `#036C77` | Secondary gradients, badge backgrounds, structural contrast |
| `darkBackground` | `#042F39` | Primary video canvas background & studio depth stage |
| `metallicGray` | `#788895` | Code comments, inactive indicators, secondary UI chrome |
| `silver` | `#A4B3C0` | Supporting copy, subtle outlines, secondary labels |
| `lightSilver` | `#D8E1E7` | Primary body descriptions, border accents, bezel rings |
| `offWhite` | `#F4F7F9` | Primary headlines, crisp readable Arabic text, light canvas mode |

> **Forbidden Colors:** Purple, violet, magenta, and legacy non-CODERA palettes are blocked by `remotion/scripts/lint-policy.mjs`.

---

## 3. Arabic RTL & Mixed Technical Typography

Bundled **100% offline** in `assets/fonts/` and `remotion/public/fonts/` (loaded deterministically via `<CoderaFonts />` or `@font-face`):

- **Arabic Display Headlines:** `Cairo` (700–900)
- **Arabic Body & Captions:** `IBM Plex Sans Arabic` (400–700)
- **Code, Terminal & Technical Badges:** `JetBrains Mono` (400–700)

### Bi-Directional Rules
- Set `dir="rtl" lang="ar"` on every scene root and Arabic container.
- Isolate English technical terms, endpoints, commands, and status codes (`API`, `JSON`, `GET /v1/users`, `200 OK`) inside `<bdi dir="ltr">` or `dir="ltr"` containers.
- Keep code editors (`AnimatedCodeBlock`) and terminals (`AnimatedTerminal`) strictly `dir="ltr"` while placing Arabic explanation callouts below in `dir="rtl"`.

---

## 4. Safe Zones (`1080 × 1920`, `9:16` Vertical)

Calibrated simultaneously for **Instagram Reels**, **TikTok**, and **YouTube Shorts** (Arabic RTL + English LTR UI):

- **Top Safe Margin:** `>= 150px` (`TopCornerSignature` sits at `top: 150px`)
- **Primary Content Band:** `y ∈ [220px, 1380px]`
- **Caption Band:** `top: 1370px`, `maxWidth: 772px` (keeps 1–2 line captions cleanly above bottom UI strip at `y >= 1560px`)
- **Side Margins:** `64–80px` padding (`150px` caution rail on lower-right/lower-left engagement columns)

---

## 5. Reusable Component Library (`remotion/src/shared/`)

| Component | Purpose |
|---|---|
| `CoderaFonts` | Deterministic offline font preloader (`IBM Plex Sans Arabic`, `Cairo`, `JetBrains Mono`) |
| `CameraRig` & `CinemaCameraShell` | Subtle 3D perspective stage, precision dot-grid canvas, controlled lighting & parallax |
| `EditorialCollageStage` / `TornPaperCutout` / `HandDrawnAnnotation` | Mixed-media editorial collage, alternating light/dark stages, B&W photo + teal accent, torn paper/stickers, film grain, hand-drawn callouts |
| `DeviceMockup3D` | 3D-perspective phone/browser mockups with glass reflections & exploded-view layer stack |
| `ThreeGlassStage` | Deterministic `@remotion/three` + GLSL shader stage with floating 3D glass & metallic objects |
| `CoderaHookCard` | Immediate Frame-0 hook with category pill, kinetic Arabic headline, highlighted tech term |
| `ArchitectureDiagram` | Animated multi-node request/response flow with moving data packets & active state glow |
| `AnimatedCodeBlock` | Progressive syntax-highlighted code editor (CODERA turquoise/silver syntax) + Arabic line callouts |
| `AnimatedTerminal` | Simulated CLI shell typing commands & streaming structured HTTP/JSON output |
| `TechComparisonSplit` | Structured `VS` technology comparison cards with animated bullet reveals |
| `TechConceptCard` | Step-by-step technical concept explanation cards with English badges |
| `AnimatedStatCard` | Animated numeric counters & calibrated horizontal performance bars |
| `CoderaCaptions` | Word-by-word animated Arabic RTL captions with automatic `<bdi dir="ltr">` tech term isolation |
| `TopCornerSignature` | Unmodified circular CODERA emblem + RTL turquoise progress bar |
| `CoderaIntroSting` / `SnappyStingOutro` | Fast branded intro bumper & official closing sting with **`تابع كوديرا`** |
| `CoderaSocialCover` | 9:16 Reels/TikTok/Shorts cover template safe for 1:1 profile grid crops |
| `StudioTransitions` & `transitions/` | 30+ single-mount transitions re-themed to CODERA turquoise/dark |
| `FadedSfxTrack` & `DuckedAtmosphereBed` | Click-free raised-cosine SFX & voice-ducked audio mixing |

### Reusable Multi-Scene Templates
- **Remotion (`remotion/src/templates/`):**
  - `CoderaExplainerTemplate` — Hook -> Concept Breakdown -> Impact Metrics -> Outro
  - `CoderaComparisonTemplate` — Hook -> `X vs Y` Comparison Split -> Verdict Metrics -> Outro
  - `CoderaCodeWalkthroughTemplate` — Hook -> Syntax-Highlighted Code -> Live Terminal -> Outro
- **HyperFrames (`hyperframes/templates/`):**
  - `codera-motion-card/` — 9:16 single-card kinetic motion graphic (variable-driven, 0 lint warnings)
  - `codera-explainer-vertical/` — 9:16 3-scene vertical explainer (`hook` -> `insight` -> `outro`, 0 lint warnings)

---

## 6. Motion Principles

1. **Purpose Over Decoration:** Every animation clarifies sequence, state change, or hierarchy.
2. **Controlled Lighting:** Subtle depth gradients and crisp hairline borders—never chaotic neon glow.
3. **Bespoke Composition Per Scene:** Vary visual structure across scenes (Hook -> Diagram -> Code -> Terminal -> Metrics -> Outro) so videos stay engaging and never look repetitive.
