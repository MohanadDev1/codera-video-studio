# CODERA Studio — Automated Visual-First Production Workflow (`VIDEO_WORKFLOW.md`)

An automated, cloud-native pipeline turning narration into broadcast-ready **CODERA** videos (`1080×1920`, `9:16`, `60 FPS`, `H.264 + AAC`) with realistic website/app demonstrations, strict zero-generated-text visual storytelling, and minimal professional subtitles.

---

## Automated 8-Stage Pipeline

1. **Narration & Entity Analysis** — Understand the complete narration and list every mentioned website, app, platform, software, AI tool, or company.
2. **Authentic Asset Collection** — Capture real official website/app screenshots and official brand logos via browser automation:
   ```bash
   python3 tools/scripts/capture_web_asset.py <official-url> --slug <slug> --name <asset-name> [--viewport desktop|mobile] [--full-page]
   ```
   Never fabricate UI or expose private account data. Report any inaccessible target and use original conceptual visuals.
3. **Voiceover & Audio Mastering** — Synthesize natural Yemeni Arabic narration via `tools/scripts/gemini_tts_yemeni.py` (`gemini-3.8-flash-tts`, `GEMINI_API_KEY` from env) or clean user-recorded audio, then master to `-14.5 LUFS` & extract `60fps` `audioEnvelope.json`:
   ```bash
   node remotion/scripts/prepare-audio.mjs <raw-audio> <slug> --clean --fps=60 --mood=serenity
   ```
   Do **NOT** add background music unless explicitly requested.
4. **Original Anti-Repetition Storyboard** — Compare against previous projects in `remotion/src/projects/` so every new video has an original artistic concept, unique opening, varied camera choreography, and zero slideshow/card repetition. No `references/` folder required.
5. **Visual-First Scene Animation (ZERO Generated Text)** — Animate authentic screenshots inside `<RealisticWebShowcase />` (cinematic zoom, smooth scroll, cursor clicks, subtle highlight), 3D stages (`ThreeGlassStage`), realistic mockups (`DeviceMockup3D`), and editorial collages (`EditorialCollageStage`). Generate **zero** headlines, floating keywords, text cards, or CTA text. End with `<SnappyStingOutro mode="logo-only" />`.
6. **Minimal Professional Subtitles** — Sync spoken narration with `<CoderaCaptions />` (bottom center, white `Cairo` Medium/SemiBold `38–44px`, max 2 short lines, subtle dark shadow, no box background, no bouncing words, RTL Arabic + `<bdi dir="ltr">` tech terms).
7. **Automated QA & Visual Inspection** — Run `npm run typecheck`, `npm run lint:policy -- <slug>`, and `node scripts/fast-qa-stills.mjs <slug> ../previews/<slug> <frames> --safezones`. Inspect frames visually and fix any overlap, sync, or framing defect.
8. **Broadcast Export & Audit** — Export `1080×1920 @ 60fps` H.264 MP4 (`node scripts/export-video.mjs <slug> --crf=18`) and verify codec/FPS/audio streams via `ffprobe`.
