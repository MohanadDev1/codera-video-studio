# CODERA Studio — Automated Cinematic 3D Storytelling Workflow (`VIDEO_WORKFLOW.md`)

An automated, cloud-native pipeline turning narration into broadcast-ready **CODERA** videos (`1080×1920`, `9:16`, `60 FPS`, `H.264 + AAC`) built on **Cinematic 3D Storytelling**, authentic official website/historical demonstrations, strict zero-generated-text visual storytelling, and minimal professional subtitles.

---

## Automated 8-Stage Pipeline

1. **Story Arc & Entity Analysis** — Understand the complete narration as a cinematic story (hook, turning point, emotional arc, resolution) and list every mentioned website, app, platform, software, AI tool, or company.
2. **3D Story Plates & Authentic Web Asset Collection** —
   - Generate cohesive, Pixar/Blender-grade 9:16 3D character & environment story plates with strict character continuity (referencing prior character plates, zero embedded text, zero purple colors, CODERA teal + warm atmospheric lighting), optimized to crisp `1080×1920` JPEGs under `remotion/public/inputs/<slug>/plates/`.
   - Capture real official logos and verified public website/historical pages via browser automation:
     ```bash
     python3 tools/scripts/capture_web_asset.py <official-url> --slug <slug> --name <asset-name> [--viewport desktop|mobile] [--full-page]
     ```
     Never fabricate UI or present stylized 3D reconstructions as genuine historical footage. Report any inaccessible target.
3. **Voiceover & Audio Mastering (Approved Voice #1)** — Synthesize natural everyday Yemeni Arabic narration with approved Voice #1 (`voice_5n0j9opd1v04`, `studio.config.json`) via `tools/scripts/gemini_tts_yemeni.py` (`gemini-3.8-flash-tts`, `GEMINI_API_KEY` from env), then master to `-14.5 LUFS` & extract `60fps` `audioEnvelope.json`:
   ```bash
   node remotion/scripts/prepare-audio.mjs <raw-audio> <slug> --clean --fps=60 --mood=serenity
   ```
   Do **NOT** add background music unless explicitly requested.
4. **Original Anti-Repetition Storyboard** — Compare against previous projects in `remotion/src/projects/` so every new video has an original artistic concept, unique opening, varied camera choreography, and zero slideshow/card repetition. No `references/` folder required.
5. **Cinematic 3D Scene Animation (ZERO Generated Text)** — Animate 3D story plates inside `<Cinematic3DStage />` (Ken Burns dolly/crane motion, volumetric rim lighting, live holographic SVG/3D overlays, `<BrandCrest />` official logos) seamlessly interleaved with verified real screenshots inside `<RealisticWebShowcase />` (smooth zoom, scroll, cursor clicks, subtle spotlight). Generate **zero** headlines, floating keywords, text cards, or CTA text. End with `<SnappyStingOutro mode="logo-only" />`.
6. **Minimal Professional Subtitles** — Sync spoken narration to exact acoustic islands with `<CoderaCaptions />` (bottom center, white `Cairo` Medium/SemiBold `38–44px`, max 2 short lines, subtle dark shadow, no box background, no bouncing words, RTL Arabic + grouped `<bdi dir="ltr">` tech terms).
7. **Automated QA & Visual Inspection** — Run `npm run typecheck`, `npm run lint:policy -- <slug>`, and `node scripts/fast-qa-stills.mjs <slug> ../previews/<slug> <frames> --safezones`. Inspect frames visually across every scene and fix any overlap, sync, BiDi, or framing defect.
8. **Broadcast Export & Policy Audit** — Export `1080×1920 @ 60fps` H.264 MP4 (`node scripts/export-video.mjs <slug> --crf=18` or chunked frame ranges for long 60fps renders) and verify codec/FPS/audio streams via `ffprobe`. **Never push rendered videos or individual video productions to GitHub** (only push shared design-system/config updates when modified).
