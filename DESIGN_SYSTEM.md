# CODERA Studio — Visual Design System (`DESIGN_SYSTEM.md`)

Official reusable video design system for **CODERA — Software Engineering Team** (`كوديرا`).

---

## 1. Brand Identity & Logo Integrity

- **Brand Asset (Untouched Original):**
  - Master file: `assets/brand/codera-logo.jpg`
  - Remotion static file: `remotion/public/brand/codera-logo.jpg`
- **Protection Policy:** Never distort, recolor, crop off lettering, or alter the shape/proportions of the CODERA emblem. Present it cleanly inside a circular metallic-turquoise medallion or uncropped frame.
- **Closing Animation:** Every future CODERA video finishes with a professional animation of the untouched original CODERA logo (`SnappyStingOutro mode="logo-only"` — zero generated CTA text).

---

## 2. Official Color Palette (Strict — Zero Purple)

| Token | Hex | Usage |
|---|---|---|
| `primaryTurquoise` | `#06A3AC` | Primary accent, interactive borders, progress fills |
| `brightTurquoise` | `#3CDEDE` | Subtle highlights, focus accents, live packet glow |
| `darkTurquoise` | `#036C77` | Secondary gradients, structural contrast |
| `darkBackground` | `#042F39` | Primary video canvas background & studio depth stage |
| `metallicGray` | `#788895` | Subtle structural chrome & inactive indicators |
| `silver` | `#A4B3C0` | Metallic frames, subtle outlines |
| `lightSilver` | `#D8E1E7` | Bezel rings, light surface dividers |
| `offWhite` | `#F4F7F9` | Light editorial canvas mode & clean surfaces |

> **Third-Party Authenticity:** Always preserve authentic original colors, logos, typography, and interface details of third-party websites and applications.
> **Forbidden Colors:** Purple, violet, magenta, excessive neon, and legacy non-CODERA palettes are blocked by `remotion/scripts/lint-policy.mjs`.

---

## 3. Strict Zero-Generated-Text & Minimal Subtitle Typography

Bundled **100% offline** in `assets/fonts/` and `remotion/public/fonts/` (loaded deterministically via `<CoderaFonts />`):

- **Voiceover Subtitles (`CoderaCaptions` — the ONLY generated on-screen text allowed):** `Cairo` Medium (`500`) or SemiBold (`600`), `38–44px` at `1080×1920`, crisp white (`#FFFFFF`), max 2 short lines, center aligned at bottom center, subtle dark `text-shadow` only — **NO large background box, NO bouncing words, NO oversized animations**.
- **Authentic Interface / Code Text:** Preserve text naturally appearing inside real screenshots, software interfaces, code examples, and official logos unchanged. Do **NOT** generate headlines, text cards, floating keywords, explanatory paragraphs, or CTA text.

### Bi-Directional Rules
- Set `dir="rtl" lang="ar"` on every scene root and subtitle container.
- Isolate English technical terms (`API`, `GitHub`, `ChatGPT`, `SQL`) inside `<bdi dir="ltr">` while preserving natural spoken Arabic dialect (including Yemeni Arabic).

---

## 4. Safe Zones (`1080 × 1920`, `9:16` Vertical)

Calibrated simultaneously for **Instagram Reels**, **TikTok**, and **YouTube Shorts**:

- **Top Safe Margin:** `>= 150px` (`TopCornerSignature` emblem-only sits at `top: 150px`)
- **Primary Visual Demonstration Band:** `y ∈ [220px, 1380px]`
- **Minimal Subtitle Band:** `top: 1410px`, `maxWidth: 800px` (keeps max 2 short white Cairo lines cleanly above bottom UI strip at `y >= 1560px` without covering interfaces)
- **Side Margins:** `64–80px` padding (`150px` caution rail on lower-right/lower-left engagement columns)

---

## 5. Reusable Component Library (`remotion/src/shared/`)

| Component | Purpose |
|---|---|
| `CoderaFonts` | Deterministic offline font preloader (`Cairo` 500/600/700+, `IBM Plex Sans Arabic`, `JetBrains Mono`) |
| `RealisticWebShowcase` | **Primary v3.0 demo stage:** real captured screenshots + official brand logos + cinematic zoom, scroll, spotlight, and realistic cursor clicks |
| `CameraRig` & `CinemaCameraShell` | Subtle 3D perspective stage, precision dot-grid canvas, controlled lighting & parallax |
| `EditorialCollageStage` / `TornPaperCutout` / `HandDrawnAnnotation` | Mixed-media editorial collage, alternating light/dark stages, B&W photo cutouts, torn paper/stickers, film grain, hand-drawn callouts |
| `DeviceMockup3D` | 3D-perspective phone/browser mockups with glass reflections & exploded-view layer stack |
| `ThreeGlassStage` | Deterministic `@remotion/three` + GLSL shader stage with floating 3D glass & metallic objects |
| `ArchitectureDiagram` | Animated visual node-and-packet technical flow diagrams |
| `AnimatedCodeBlock` / `AnimatedTerminal` | Authentic syntax-highlighted code & CLI demonstrations |
| `CoderaCaptions` | Minimal white `Cairo` Medium/SemiBold (`38–44px`, max 2 lines) synced Arabic RTL + LTR voiceover subtitles |
| `TopCornerSignature` | Unmodified circular CODERA emblem (emblem-only default, zero decorative text) + RTL turquoise progress bar |
| `SnappyStingOutro` | Professional closing animation of the untouched original CODERA logo (`mode="logo-only"` default) |
| `StudioTransitions` & `transitions/` | 30+ single-mount cinematic transitions re-themed to CODERA turquoise/dark |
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
