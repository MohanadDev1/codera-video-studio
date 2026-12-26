# CODERA Studio — Intelligent Video Production Workflow (`VIDEO_WORKFLOW.md`)

An automated, multi-engine pipeline that turns any technical input into a verified, broadcast-ready CODERA video (`1080×1920`, `9:16`, `30 FPS`, `H.264 + AAC`).

---

## Accepted Inputs

Drop source assets into `media/inbox/`, `media/footage/`, or `media/audio/`:
1. **Written Arabic/English script**
2. **Technical topic or concept** (e.g., REST API, Docker, Redis, RAG, SQL indexing)
3. **Recorded voiceover** (`.wav`, `.mp3`, `.m4a`)
4. **Raw camera / screen-capture footage** (`.mp4`, `.mov`)
5. **Screenshots / architecture sketches / code snippets**
6. **Reference videos** (pacing & composition inspiration)
7. **Existing Remotion or HyperFrames projects**

---

## Engine Selection Matrix (Zero Duplicated Work)

| Task | Primary Engine | Why |
|---|---|---|
| Raw footage cutting, silence/filler removal, repeated take pruning | **Video-use (`tools/video-use/`) + FFmpeg** | Fast deterministic cut lists & take cleanup |
| Local speech-to-text & word-level Arabic timestamps | **Local Whisper (`tools/scripts/whisper_transcribe.py`)** | Offline, zero paid API cost, word timestamps |
| Voice cleanup & loudness mastering (`-14.5 LUFS`, RMS envelope) | **FFmpeg (`remotion/scripts/prepare-audio.mjs`)** | Broadcast loudness & audio-reactive motion |
| Reusable technical explainers, code/terminal/architecture, Arabic captions, covers | **Remotion (`remotion/`)** | Component design system, TypeScript safety, deterministic MP4 |
| Web-native HTML/CSS/JS kinetic typography & editorial motion clips | **HyperFrames (`hyperframes/`)** | Rapid standalone HTML compositions & snapshot checks |

---

## 10-Stage Production Pipeline

1. **Script & Content Analysis (`/create-video`)** — Distill the technical takeaway into a tight `30–60s` arc with a sub-3-second hook and closing CTA **`تابع كوديرا`**.
2. **Scene Planning & Storyboard (`/storyboard`)** — Map each beat to a distinct visual composition (avoid repeating templates).
3. **Raw Footage & Voiceover Cleanup (`/edit-video`)** — Remove silences, filler words, and bad/repeated takes via `tools/scripts/auto_edit.py` + `tools/video-use/`, then master audio (`prepare-audio.mjs`).
4. **Visual Concept Selection** — Choose exact components (`CoderaHookCard`, `ArchitectureDiagram`, `AnimatedCodeBlock`, `AnimatedTerminal`, `TechComparisonSplit`, `AnimatedStatCard`) or HyperFrames HTML canvas.
5. **Motion Graphics Production (`/motion-graphics`)** — Assemble scenes with purposeful physics, camera choreography, and clean CODERA transitions.
6. **Animated Arabic RTL Captions (`/captions`)** — Run local Whisper (`whisper_transcribe.py`) to produce synced word-by-word `<CoderaCaptions />` with isolated LTR technical terms.
7. **Sound Design** — Layer the official CODERA Signature SFX Pack (`remotion/public/sfx/codera/` via `BRAND_THEME.assets.coderaSfx`, complemented by `studio/` & `tech/`) using `<FadedSfxTrack />` with zero audio clicks.
8. **Browser Preview (`/preview`)** — Preview interactively via Remotion Studio (`npm.cmd run preview`) or `hyperframes preview`.
9. **Quality Assurance (`/video-qa`)** — Run `typecheck`, `lint:policy`, safe-zone stills inspection (`fast-qa-stills.mjs --safezones`), and visual review for clipping, RTL alignment, and palette compliance.
10. **Final Render & Publish Pack (`/render`)** — Export `renders/<slug>.mp4` (`1080×1920`, `30fps`, `H.264`, `AAC`, `+faststart`), export 9:16 cover PNG (`/create-cover`), verify with `ffprobe`, and generate `renders/<slug>-publish.md`.
