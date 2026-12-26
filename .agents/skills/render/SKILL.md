---
name: render
description: Export final broadcast-ready 1080x1920 60fps H.264/AAC MP4 videos from Remotion or HyperFrames and generate the CODERA publishing pack.
---

# `/render` — Final CODERA Broadcast Video Render

## Pre-Render Gate
Always pass `/video-qa` (`typecheck`, `lint:policy`, safe-zone stills) before running a final render.

## Remotion Final MP4 Export
```powershell
cd remotion
node scripts/export-video.mjs <slug> --crf=18 --out=../renders/<slug>.mp4
node scripts/publish-pack.mjs <slug> --title="<العنوان بالعربي>"
```

## HyperFrames Final MP4 Export
```powershell
hyperframes.cmd render hyperframes/projects/<slug> -o renders/<slug>.mp4
```

## Post-Render Verification
Verify codec (`h264`, `yuv420p`), audio (`aac`), resolution (`1080x1920`), FPS (`30`), and duration via `ffprobe`:
```powershell
ffprobe -v error -show_format -show_streams renders/<slug>.mp4
```
