# CODERA Studio

AI-powered technical video production studio dedicated to **CODERA — Software Engineering Team** (`كوديرا`).

Built around a unified multi-engine stack (**Remotion 4** + **HyperFrames** + **Video-use** + **Local Whisper** + **FFmpeg**) with an original CODERA turquoise/metallic visual design system and native Arabic RTL + mixed English technical typography.

---

## Workspace Structure

```text
.
├── GEMINI.md                  # Permanent CODERA Antigravity studio rules
├── AGENTS.md                  # Agent discovery & standards index
├── DESIGN_SYSTEM.md           # Official colors, fonts, safe zones & components
├── VIDEO_WORKFLOW.md          # 10-stage intelligent production pipeline
├── .agents/
│   ├── rules/                 # CODERA brand & production standard rules
│   └── skills/                # Antigravity skills (HyperFrames, Remotion, Video-use + CODERA slash workflows)
├── assets/
│   ├── brand/                 # Untouched original CODERA logo (codera-logo.jpg)
│   └── fonts/                 # Bundled offline fonts (IBM Plex Sans Arabic, Cairo, JetBrains Mono)
├── media/
│   ├── inbox/                 # Incoming scripts, screenshots & assets
│   ├── footage/               # Raw & edited video clips
│   ├── audio/                 # Voiceovers & mastered tracks
│   ├── captions/              # Local Whisper transcripts & SRT/JSON captions
│   └── archive/               # Pre-transformation backup & archived sources
├── remotion/                  # Remotion 4 React/TypeScript video engine & design system
├── hyperframes/               # HyperFrames HTML/CSS/JS templates & projects
├── tools/
│   ├── video-use/             # browser-use/video-use editing toolkit
│   └── scripts/               # Local Whisper captioner, auto-editor & QA utilities
├── previews/                  # Safe-zone QA stills & browser preview captures
└── renders/                   # Final 1080×1920 30fps H.264/AAC MP4 exports & covers
```

---

## Available Slash Workflows

- `/create-video` — End-to-end CODERA technical video production
- `/edit-video` — Silence/filler/bad-take removal & audio cleanup
- `/storyboard` — Technical script breakdown & bespoke scene planning
- `/motion-graphics` — Standalone Remotion or HyperFrames motion scenes
- `/captions` — Local offline Whisper transcription & Arabic RTL word captions
- `/create-cover` — 9:16 Reels / TikTok / Shorts cover generation
- `/preview` — Live Remotion Studio or HyperFrames browser preview
- `/render` — Final broadcast MP4 render & multi-platform publish sheet
- `/video-qa` — TypeScript check, brand lint, safe-zone stills & FFprobe audit

---

## Quick Commands (Windows PowerShell)

```powershell
# Preview in Remotion Studio
cd remotion
npm.cmd run preview

# Typecheck & CODERA Policy Lint (shared, templates & projects)
npm.cmd run typecheck
npm.cmd run lint:policy -- --all

# Render Safe-Zone QA Stills
node scripts/fast-qa-stills.mjs codera-api-demo ../previews/codera-api-demo 15,240,480,690,860,975 --safezones

# Render Final 1080x1920 30fps H.264/AAC MP4
node scripts/export-video.mjs codera-api-demo --out=../renders/codera-api-demo.mp4

# Render 9:16 Social Cover
node scripts/export-video.mjs codera-api-demo-cover --still=0 --out=../renders/codera-api-demo-cover.png

# HyperFrames HTML Motion Lint, Preview & Render (use hyperframes.cmd in Windows PowerShell)
hyperframes.cmd lint hyperframes/projects/codera-api-card
hyperframes.cmd preview hyperframes/projects/codera-api-card
hyperframes.cmd render hyperframes/projects/codera-api-card -o renders/codera-api-card-hf.mp4

# Local Offline Whisper Transcription (Arabic + Technical English, zero paid APIs)
python tools/scripts/whisper_transcribe.py media/audio/sample.wav --language ar --output media/captions/sample

# Automated Silence Removal & Loudness Normalization (-14.5 LUFS)
python tools/scripts/auto_edit.py media/footage/raw.mp4 --output media/footage/clean.mp4 --normalize
```
