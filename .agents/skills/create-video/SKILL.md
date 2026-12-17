---
name: create-video
description: End-to-end CODERA technical video production pipeline from script, topic, voiceover, screenshots, or raw footage to verified 9:16 MP4.
---

# `/create-video` — CODERA End-to-End Video Production

Follow the CODERA 10-stage intelligent workflow defined in `VIDEO_WORKFLOW.md` and `DESIGN_SYSTEM.md`.

## Steps
1. **Analyze Input:** Detect whether the user provided a topic, Arabic/English script, voiceover (`media/audio/`), screenshots (`media/inbox/`), reference video, or raw footage (`media/footage/`).
2. **Route Engines:**
   - Raw talking-head / screen-recording footage -> clean & cut first via `/edit-video` (Video-use + FFmpeg + local Whisper).
   - Technical explainer / code / terminal / architecture / stats -> Remotion (`remotion/src/projects/<slug>/`).
   - Fast HTML/CSS kinetic typography -> HyperFrames (`hyperframes/projects/<slug>/`).
3. **Storyboard:** Run `/storyboard` to write `storyboard.md` with an engaging first-3-second hook, varied visual compositions per scene (zero cookie-cutter repetition), and closing CTA **`تابع كوديرا`**.
4. **Audio & Captions:** If a voiceover exists, run `node remotion/scripts/prepare-audio.mjs` to master `-14.5 LUFS` and extract `audioEnvelope.json`, then run `/captions` (local Whisper) to generate synced word-by-word Arabic RTL captions (`CoderaCaptions`).
5. **Scaffold & Build:** Run `node remotion/scripts/new-project.mjs <slug> --title="<العنوان>"` and build bespoke scenes using CODERA components (`CoderaHookCard`, `ArchitectureDiagram`, `AnimatedCodeBlock`, `AnimatedTerminal`, `TechComparisonSplit`, `AnimatedStatCard`, `SnappyStingOutro`, `TopCornerSignature`, `FadedSfxTrack`).
6. **QA & Render:** Run `/video-qa` (typecheck, policy lint, safe-zone stills inspection) and `/render` to export `renders/<slug>.mp4` + publishing sheet.
