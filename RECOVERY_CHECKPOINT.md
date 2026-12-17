# CODERA Studio — Local Recovery Checkpoint

- **Date:** 2026-12-17
- **Status:** READY FOR PRODUCTION (All engines, skills, templates, previews, audio sync, local Whisper, and broadcast MP4 exports verified)

---

## 1. Verified Toolchain & Runtime Stack

| Component | Version / Status | Verification |
|---|---|---|
| Node.js / npm / npx | `v22.24.0` / `10.9.9` | Verified |
| Python / pip | `3.12.10` / `26.3.1` | Verified |
| FFmpeg / FFprobe | `N-130073` (on PATH) | Verified |
| Git | `2.56.1` | Local checkpoint commit created (no remote push) |
| Remotion | `4.0.550` (`remotion/`) | `typecheck` (0 errors), `lint:policy --all` (0 errors/warnings), live Studio preview (`localhost:3055`) PASS, BT.709 MP4 render PASS |
| HyperFrames | `0.10.46` (`hyperframes.cmd`) | `doctor` PASS, `lint` (0 errors/warnings across project & 2 templates), live Studio preview (`localhost:3056`) PASS, MP4 render PASS |
| Video-use | `0.1.0` editable (`tools/video-use/`) | `26/26` unit tests PASS |
| Local Offline Whisper | `faster-whisper 1.2.1` + `ctranslate2 4.9.3` (`tiny` cached) | End-to-end offline transcription (`whisper_transcribe.py` -> `.srt` + `.captions.json`) PASS |

---

## 2. Recovered & Fixed Items

1. **Completed Interrupted Dependency Installation:** Installed `faster-whisper 1.2.1` and dependencies (`ctranslate2`, `onnxruntime`, `av`, `tokenizers`, `huggingface-hub`), and cached `faster-whisper-tiny` locally.
2. **Fixed `whisper_transcribe.py` Windows & PyAV 19 Bugs:**
   - Added FFmpeg direct 16kHz mono float32 PCM decoding (`decode_audio_ffmpeg`) so transcription is immune to `av==19.1.0` breaking `av.open(..., metadata_errors="ignore")` in `faster-whisper 1.2.1`.
   - Set `HF_HUB_DISABLE_XET=1`, `HF_HUB_DOWNLOAD_TIMEOUT=60`, and `HF_HUB_DISABLE_SYMLINKS_WARNING=1` to eliminate Windows HuggingFace Xet download hangs.
3. **Purged Remaining Legacy Creator Branding & UTF-8 Mojibake:**
   - Restored clean UTF-8 (removed BOM + double-encoded mojibake) across 6 Remotion files (`prepare-audio.mjs`, `StudioTransitions.tsx`, `transitions/catalog.ts`, `groupActionCamera.tsx`, `groupEditorial.tsx`, `groupMaterialAtmosphere.tsx`).
   - Removed all remaining `Sabeel`/`Halal`/`halalFoley`/`espresso`/`sermon`/`Quran` references across shared modules, audio prep, and `public/sfx/studio/CREDITS.txt`.
   - Harmonized transition colors to strict CODERA palette (eliminating forbidden plum `#33243B` and legacy espresso/amber hexes).
   - Fixed static SVG `<pattern id>` in `CoderaSocialCover.tsx` to use React `useId()`.
   - Hardened `remotion/scripts/lint-policy.mjs` (`--all` and `--shared`) to audit shared components, templates, projects, mojibake, legacy refs, purple hexes, and static SVG IDs.
4. **Fixed Broadcast Export, 2-Line Caption Safe Zones & Auto-Editor:**
   - Added `colorSpace: 'bt709'` in `remotion/scripts/export-video.mjs` and `Config.setColorSpace('bt709')` in `remotion/remotion.config.ts` so Remotion exports true broadcast `yuv420p / tv / bt709` (instead of `yuvj420p / pc / bt470bg`).
   - Adjusted `STUDIO_DEFAULTS.safeZones.captionY` from `1410` to `1370` so 2-line Arabic RTL captions maintain clean clearance above the `y = 1560` bottom social-UI dead zone.
   - Fixed `tools/scripts/auto_edit.py` so `--normalize` applies `-14.5 LUFS` on video tracks as well as audio-only tracks, with standard `48000 Hz` AAC output and BT.709 video tags.
5. **Completed Reusable Templates & Zero-Warning HyperFrames Build:**
   - Added `remotion/src/templates/` (`CoderaExplainerTemplate`, `CoderaComparisonTemplate`, `CoderaCodeWalkthroughTemplate`).
   - Added `hyperframes/templates/` (`codera-motion-card/`, `codera-explainer-vertical/`) passing `hyperframes.cmd lint` with `0 errors, 0 warnings`.
   - Refactored `hyperframes/projects/codera-api-card` to proper sub-composition architecture (`compositions/card.html`), reducing `hyperframes.cmd lint` from 6 warnings to `0 errors, 0 warnings`.

---

## 3. Verified Sample Outputs (Not Committed — Ignored via `.gitignore`)

- `renders/codera-api-demo.mp4` — `1080×1920`, `30fps`, `34.005s`, `H.264 (yuv420p, tv, bt709, +faststart)`, `AAC 48kHz stereo`, `12.96 MB`
- `renders/codera-api-demo-cover.png` — `1080×1920` 9:16 social cover
- `renders/codera-api-demo-publish.md` — Multi-platform publishing pack (Reels, TikTok, Shorts)
- `renders/codera-api-card-hf.mp4` — `1080×1920`, `30fps`, `4.000s`, `H.264 (yuv420p, tv, bt709)`, `572 KB`
- `previews/codera-api-demo/f{0030,0260,0480,0685,0840,0975}-safezones.jpg` — Safe-zone QA stills visually inspected and passed
