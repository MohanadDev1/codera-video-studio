# CODERA Studio v4.0 — Intelligent Script-Driven Motion Graphics Workflow (`VIDEO_WORKFLOW.md`)

An automated, cloud-native pipeline turning any Arabic/English narration into broadcast-ready **CODERA** videos (`1080×1920`, `9:16`, `60 FPS`, `H.264 + AAC`) with script-driven art direction, genuine motion graphics, strict perceptual asset deduplication, and zero cartoon characters.

---

## Automated 8-Stage Cloud Pipeline

1. **Intelligent Script Analysis & Storyboard Generation** — Analyze every sentence/phrase, classify Content-Adaptive Art Direction (`historical-tech`, `programming-explainer`, `ai-tool-tutorial`, `intro-promo`, `tech-concept`), and generate timestamped 2–4s visual beats:
   ```bash
   python3 tools/scripts/analyze_script.py --slug <slug> --file <script.txt>
   ```
2. **Voiceover Synthesis & Mastering (Preserved Approved Voice #1)** — Synthesize with `voice_5n0j9opd1v04` via `tools/scripts/gemini_tts_yemeni.py` (`GEMINI_API_KEY` from env), then master to `-14.5 LUFS` & extract `60fps` `audioEnvelope.json`:
   ```bash
   node remotion/scripts/prepare-audio.mjs <raw-audio> <slug> --clean --fps=60 --mood=serenity
   ```
   Do **NOT** add background music unless explicitly requested.
3. **Fresh Authentic Asset Collection (Zero Recycling)** — Capture real official logos and verified public website/archival pages via `tools/scripts/capture_web_asset.py`. Never recycle images from previous videos or repeat static images across scenes. Never generate cartoon characters, mascots, avatars, or virtual presenters.
4. **Genuine Motion Graphics Scene Production** — Build dynamic multi-element scenes using `<AnimatedMapTimeline />`, `<ExplodedTechAssembly />`, `<KineticDataFlow />`, `<MorphingGeometryStage />`, `<RealisticWebShowcase />`, `<AnimatedCodeBlock />`, `<AnimatedTerminal />`, `<ArchitectureDiagram />`, `<DeviceMockup3D />`, and `<ThreeGlassStage />`. Deliver a strong animated hook in the first 2 seconds and meaningful visual progression every 2–4 seconds. End with `<SnappyStingOutro mode="logo-only" />`.
5. **Minimal Synchronized Subtitles** — Sync spoken narration to exact acoustic islands with `<CoderaCaptions />` (white `Cairo SemiBold 40px`, bottom center, max 2 short lines, RTL Arabic + grouped `<bdi dir="ltr">` English terms, zero other generated on-screen text).
6. **Mandatory Pre-Export Quality Control** — Run automated checks & fix any failure before rendering:
   ```bash
   npm --prefix remotion run typecheck
   npm --prefix remotion run lint:policy -- <slug> --strict-v4
   python3 tools/scripts/asset_registry.py --audit <slug>
   node remotion/scripts/fast-qa-stills.mjs <slug> previews/<slug> <frames> --safezones
   ```
7. **Cloud Broadcast Export & Audit** — Render `1080×1920 @ 60fps` H.264 MP4 (`export-video.mjs` or chunked frame ranges) and verify via `ffprobe`.
8. **Registry Update & GitHub Policy** — Register finalized visual assets (`python3 tools/scripts/asset_registry.py --register <slug>`) so future videos never recycle them. **Never push rendered videos or individual video productions to GitHub.**
