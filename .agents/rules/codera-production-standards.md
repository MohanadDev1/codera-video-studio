---
description: CODERA default 9:16 video specs, intelligent engine selection (Remotion, HyperFrames, Video-use, FFmpeg), and mandatory QA checks.
---

# CODERA Video Production & QA Standards

1. **Default Output Specs:** `1080×1920` (9:16), `30fps`, `MP4`, `H.264 (yuv420p, +faststart)`, `AAC 192k`, `30–60s` target duration, Instagram Reels / TikTok / YouTube Shorts safe zones.
2. **Engine Selection Matrix:**
   - **Remotion (`remotion/`):** Multi-scene structured technical explainers, animated code/terminal blocks, architecture diagrams, word-by-word Arabic captions, social covers, reusable React templates.
   - **HyperFrames (`hyperframes/`):** Rapid HTML/CSS/JS kinetic typography, interactive web-native motion clips, editorial visual storytelling.
   - **Video-use + Local Whisper (`tools/video-use/`, `tools/scripts/`):** Raw footage editing, silence/filler removal, repeated/bad take pruning, audio cleanup, local offline transcription (zero paid APIs without explicit permission).
   - **FFmpeg / FFprobe:** Audio normalization (`-14.5 LUFS`), trimming, muxing, safe-zone QA overlays, and output codec auditing.
3. **Mandatory Pre-Delivery QA:**
   - `npm.cmd run typecheck` and `npm.cmd run lint:policy -- <slug>` inside `remotion/`
   - Render safe-zone QA stills (`npm.cmd run qa:stills -- <slug> ../previews/<slug> <frames> --safezones`) and visually inspect them with `read_file`
   - Verify final MP4 streams, resolution, FPS, duration, and audio via `ffprobe`
