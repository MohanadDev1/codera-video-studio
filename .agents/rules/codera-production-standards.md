---
description: CODERA default 9:16 video specs, intelligent engine selection (Remotion, HyperFrames, Video-use, FFmpeg), and mandatory QA checks.
---

# CODERA Video Production & QA Standards

1. **Default Output Specs:** `1080×1920` (9:16), `60fps`, `MP4`, `H.264 (yuv420p, +faststart)`, `AAC 192k`, `30–60s` target duration, Instagram Reels / TikTok / YouTube Shorts safe zones.
2. **Default Creative Preset (`hybrid-motion-design`):** Dynamically mix Mixed-Media Editorial Collage (30%), Cinematic Motion Graphics (20%), 3D Motion Design via Three.js/GLSL (15%), Premium UI/UX 3D Device Mockups & Exploded Views (15%), Kinetic Typography (10%), and Technical Explainers (10%). Alternate dark/light themes; **do not add background music unless explicitly requested**.
3. **Engine Selection Matrix:**
   - **Remotion (`remotion/`) + Three.js (`@remotion/three`) + GLSL:** Multi-scene Hybrid Motion Design, 3D glass/metallic objects, editorial collage (`EditorialCollageStage`, `TornPaperCutout`, `HandDrawnAnnotation`), 3D device mockups (`DeviceMockup3D`), animated code/terminal/architecture, Arabic captions, covers.
   - **HyperFrames (`hyperframes/`):** Rapid HTML/CSS/JS kinetic typography, interactive web-native motion clips, editorial visual storytelling.
   - **Video-use + Local Whisper + `rembg` (`tools/video-use/`, `tools/scripts/`):** Raw footage editing, silence/filler removal, repeated/bad take pruning, audio cleanup, local offline transcription, photographic cutouts (`prep_cutout.py`) — zero paid APIs without explicit permission.
   - **FFmpeg / FFprobe:** Audio normalization (`-14.5 LUFS`), trimming, muxing, safe-zone QA overlays, and output codec auditing.
3. **Mandatory Pre-Delivery QA:**
   - `npm.cmd run typecheck` and `npm.cmd run lint:policy -- <slug>` inside `remotion/`
   - Render safe-zone QA stills (`npm.cmd run qa:stills -- <slug> ../previews/<slug> <frames> --safezones`) and visually inspect them with `read_file`
   - Verify final MP4 streams, resolution, FPS, duration, and audio via `ffprobe`
