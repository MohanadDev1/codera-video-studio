---
name: create-cover
description: Generate a branded 9:16 CODERA social media cover or thumbnail for Instagram Reels, TikTok, and YouTube Shorts.
---

# `/create-cover` — CODERA Social Media Cover Generator

## Steps
1. Create or reuse a `<CoderaSocialCover />` composition registered in `remotion/src/Root.tsx` (`durationInFrames={1}`, `1080×1920`).
2. Keep the untouched original CODERA logo (`brand/codera-logo.jpg`), bold Arabic title (2–5 words), and highlighted English technical keyword centered inside the `1:1` profile-grid safe crop.
3. Render PNG directly to `renders/<slug>-cover.png`:
   ```powershell
   cd remotion
   node scripts/export-video.mjs <slug>-cover --still=0 --out=../renders/<slug>-cover.png
   ```
4. Inspect the rendered cover image with `read_file` to verify contrast, Arabic shaping, and zero clipping.
