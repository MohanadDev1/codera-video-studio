---
name: captions
description: Generate accurate local Whisper transcripts and animated word-by-word Arabic RTL captions with isolated English technical terms.
---

# `/captions` — Local Whisper & Animated Arabic RTL Captions

## Steps
1. **Transcribe Locally (Free/Offline):**
   ```powershell
   python tools/scripts/whisper_transcribe.py <audio-or-video-path> --language ar --output media/captions/<slug>
   ```
   Generates:
   - `media/captions/<slug>.srt` (standard subtitles)
   - `media/captions/<slug>.captions.json` (word-level phrases formatted directly for `<CoderaCaptions />`)
2. **Verify Arabic RTL & Technical Terms:**
   - Ensure Arabic words keep proper letter shaping and right-to-left sequence.
   - Ensure English terms (`API`, `JSON`, `SQL`, `Docker`, `HTTP`, `200 OK`) have `"isTechTerm": true` so `<CoderaCaptions />` wraps them in `<bdi dir="ltr">`.
3. **Verify Placement:**
   - Keep captions at `top={1370}` (`maxWidth: 772`) inside the 9:16 social media safe zone so 1–2 line captions clear `y >= 1560`, and pass `hideAfterFrame={starts.outro - 6}` so captions never collide with the CODERA Outro.
