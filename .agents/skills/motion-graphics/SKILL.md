---
name: motion-graphics
description: Produce standalone CODERA technical motion graphics using Remotion (React/SVG) or HyperFrames (HTML/CSS/JS) strictly adhering to CODERA's brand design system.
---

# `/motion-graphics` — CODERA Technical Motion Graphics

## Engine Selection
- **Use Remotion (`remotion/`)** for reusable component-driven scenes, React/Lucide animations, synchronized SFX tracks, and multi-scene compositions.
- **Use HyperFrames (`hyperframes/`)** for self-contained HTML/CSS/GSAP/Canvas kinetic typography and editorial visual clips (`hyperframes render`).

## Visual Checklist
- Strict CODERA palette (`#06A3AC`, `#3CDEDE`, `#036C77`, `#042F39`, `#788895`, `#A4B3C0`, `#D8E1E7`, `#F4F7F9`) — **ZERO purple**.
- Bundled offline fonts (`IBM Plex Sans Arabic`, `Cairo`, `JetBrains Mono`).
- Purposeful physics (`spring()` / cubic easing) serving comprehension — no random floating clutter or excessive neon bloom.
- Every SVG `<defs>` ID generated via `useId()` (Remotion) or unique prefix (HyperFrames).
