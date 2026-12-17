---
name: edit-video
description: Edit raw footage or voiceovers using Video-use, FFmpeg, and local Whisper to remove silences, filler words, and bad/repeated takes, and normalize audio.
---

# `/edit-video` — Automated Video & Audio Editing (Video-use + FFmpeg + Whisper)

Use this workflow when processing raw recorded footage, screen captures, or voiceover takes.

## Steps
1. **Inspect Source Media:** Run `ffprobe` on files in `media/footage/` or `media/inbox/` to inspect codecs, FPS, resolution, and audio streams.
2. **Local Transcription (Zero Paid APIs):** Run `python tools/scripts/whisper_transcribe.py <input-file> --language ar --output media/captions/<slug>` to produce word-level JSON + SRT using local `faster-whisper`.
3. **Clean Cuts & Take Pruning:**
   - Use `tools/video-use/` helpers and `tools/scripts/auto_edit.py` (FFmpeg `silencedetect` + Whisper transcript review) to remove dead silences, filler pauses, and repeated false starts.
   - Preserve natural breathing cadence (`0.12–0.22s` gaps) so cuts sound crisp, never robotic.
4. **Audio Cleanup & Mastering:** Normalize voice to `-14.5 LUFS` / `-1.5 dBFS` true peak (`node remotion/scripts/prepare-audio.mjs` or FFmpeg `loudnorm` + `afftdn`).
5. **Sync & Export:** Output cleaned clip to `media/footage/<slug>-clean.mp4` or feed directly into Remotion/HyperFrames for motion graphics and Arabic captions.
