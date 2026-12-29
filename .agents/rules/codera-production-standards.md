---
description: CODERA v3.0 realistic website/app demonstrations, anti-repetition creative direction, Yemeni Gemini TTS voiceover, 60fps cloud rendering, and QA standards.
---

# CODERA Video Production & QA Standards (v3.0)

1. **Default Export Specs:** `1080×1920` (9:16), `60 FPS`, high-quality `MP4` (`H.264 yuv420p bt709 +faststart`, `AAC 192k`), respecting Instagram Reels & YouTube Shorts safe zones.
2. **Realistic Website & App Demonstrations:**
   - Whenever narration mentions any website, app, platform, software, AI tool, or company, capture authentic screenshots & official logos via `tools/scripts/capture_web_asset.py` and animate them via `<RealisticWebShowcase />` (smooth zoom, scroll, cursor, subtle spotlight).
   - Never fabricate UI, buttons, or screenshots; never expose private data/credentials. If capture is blocked, use original conceptual visuals and report the limitation.
3. **Prevent Repetitive Designs:**
   - Create an independent artistic concept and unique opening sequence for every video based on its narration. Compare new storyboards against previous projects in `remotion/src/projects/`.
   - Avoid generic geometric boxes, repetitive cards, glowing circles, and slideshow layouts. Do not require reference videos or a `references/` folder.
4. **Voiceover & Audio:**
   - Default voiceover: natural everyday Yemeni Arabic (`tools/scripts/gemini_tts_yemeni.py` via `gemini-3.8-flash-tts`, reading `GEMINI_API_KEY` from env), mastered to `-14.5 LUFS` via `remotion/scripts/prepare-audio.mjs --clean --fps=60`.
   - Layer official `coderaSfx` via `<FadedSfxTrack />` with RMS sidechain ducking. **Do NOT add background music unless explicitly requested.**
5. **Mandatory Pre-Delivery QA:**
   - `npm run typecheck` and `npm run lint:policy -- <slug>` inside `remotion/`
   - Render safe-zone QA stills (`node scripts/fast-qa-stills.mjs <slug> ../previews/<slug> <frames> --safezones`) and visually inspect every scene
   - Audit final MP4 via `ffprobe`
