---
name: video-qa
description: Execute full CODERA quality assurance: TypeScript check, brand policy lint, safe-zone stills rendering, visual frame inspection, and FFprobe stream verification.
---

# `/video-qa` — CODERA Automated & Visual Quality Assurance

## Steps
1. **Static & Brand Policy Audit (Remotion):**
   ```powershell
   cd remotion
   npm.cmd run typecheck
   npm.cmd run lint:policy -- <slug>
   ```
   Confirms `dir="rtl" lang="ar"`, zero purple colors, zero static SVG `<defs>` IDs, zero legacy brand references, and presence of closing CTA **`تابع كوديرا`**.
2. **Safe-Zone Visual Stills:**
   ```powershell
   node scripts/fast-qa-stills.mjs <slug> ../previews/<slug> 15,240,480,690,860,975 --safezones
   ```
3. **HyperFrames Quality Loop (when using HyperFrames):**
   ```powershell
   hyperframes.cmd lint hyperframes/projects/<slug>
   hyperframes.cmd snapshot hyperframes/projects/<slug>
   ```
4. **Visual Inspection:** Open the rendered stills in `previews/<slug>/` using `read_file` and verify:
   - Crisp Arabic RTL shaping & isolated LTR English technical terms
   - No clipped cards, text overlap, or dead-zone UI collision
   - Unmodified CODERA logo & official turquoise/silver palette
   - Readable caption placement & clean Outro CTA **`تابع كوديرا`**
5. **Final MP4 Audit:** Run `ffprobe` on `renders/<slug>.mp4` to confirm `1080×1920`, `30fps`, `h264/yuv420p`, `aac`, non-zero duration, and audio balance.
