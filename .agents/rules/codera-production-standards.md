---
description: CODERA v4.0 script-driven motion graphics, content-adaptive art direction, perceptual asset deduplication, zero cartoon characters, Yemeni Voice #1, 60fps cloud rendering, and mandatory QC standards.
---

# CODERA Video Production & QA Standards (v4.0)

1. **Script-Driven Content-Adaptive Art Direction:** Run `tools/scripts/analyze_script.py --slug <slug> --file <script.txt>` before building any video to generate a unique timestamped `storyboard.json` + `storyboard.md` tailored to the script (`historical-tech`, `programming-explainer`, `ai-tool-tutorial`, `intro-promo`, or `tech-concept`).
2. **Strict Anti-Repetition & Deduplication:** Never reuse static images across scenes or recycle images from previous videos (including cropped/rotated/zoomed variants). Intentional reuse is allowed ONLY for official logos (`logos/`), CODERA branding (`brand/`), or explicit continuity. Enforce via `tools/scripts/asset_registry.py --audit <slug>`.
3. **Genuine Motion Graphics & Zero Cartoon Characters:** Prioritize `<AnimatedMapTimeline />`, `<ExplodedTechAssembly />`, `<KineticDataFlow />`, `<MorphingGeometryStage />`, `<RealisticWebShowcase />`, `<AnimatedCodeBlock />`, `<ArchitectureDiagram />`, and `<ThreeGlassStage />` with a visual hook in the first 2 seconds and meaningful visual progression every 2–4 seconds. **NEVER** create, generate, rig, or animate cartoon characters, mascots, avatars, or virtual presenters.
4. **Preserved Brand, Voice, Subtitles & Export Specs:** Untouched `codera-logo.jpg`, official turquoise/silver palette (zero purple), approved Voice #1 (`voice_5n0j9opd1v04`, `-14.5 LUFS`, no background music unless requested), minimal white `Cairo SemiBold 40px` bottom-center subtitles (zero other generated text), `1080×1920 @ 60fps` H.264 MP4, and `logo-only` outro.
5. **Mandatory Pre-Export QC:** `npm run typecheck`, `npm run lint:policy -- <slug> --strict-v4`, `asset_registry.py --audit <slug>`, safe-zone QA stills inspection, `ffprobe` audit, and **never push videos to GitHub**.
