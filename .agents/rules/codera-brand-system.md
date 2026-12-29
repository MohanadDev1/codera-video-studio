---
description: CODERA v3.0 brand identity, strict zero-generated-text rule, minimal Cairo white subtitles, authentic third-party UI preservation, and logo-only closing animation.
---

# CODERA Brand, Text & Subtitle Rules (v3.0)

1. **Untouched Official Logo:** Always load `assets/brand/codera-logo.jpg` (`staticFile('brand/codera-logo.jpg')`). Never modify its proportions, colors, icon geometry, or lettering. End videos with a professional animation of the untouched original CODERA logo (`<SnappyStingOutro mode="logo-only" />`, zero generated CTA text).
2. **Official CODERA Palette (for original graphic elements/backgrounds — ZERO purple or excessive neon):**
   `#06A3AC`, `#3CDEDE`, `#036C77`, `#042F39`, `#788895`, `#A4B3C0`, `#D8E1E7`, `#F4F7F9`.
   Always **preserve authentic colors, logos, typography, and UI details of third-party websites and applications**.
3. **STRICT Zero Generated On-Screen Text:**
   - Do NOT generate headlines, large typography, floating words, explanatory paragraphs, animated keywords, text cards, decorative text, repeated website names outside their official logos/interfaces, or additional CTA text.
   - Keep authentic text naturally inside real screenshots, software interfaces, code examples, and official logos unchanged.
   - **Only generated text allowed:** synchronized voiceover subtitles (`<CoderaCaptions />`).
4. **Professional Minimal Subtitles (`<CoderaCaptions />`):**
   - Bottom center, `Cairo` Medium (`500`) or SemiBold (`600`), `38–44px` at `1080×1920`, crisp white (`#FFFFFF`), max 2 short lines, center aligned, Arabic RTL (`dir="rtl" lang="ar"`) with `<bdi dir="ltr">` for English tech terms, subtle dark text-shadow only — NO large backgrounds, NO bouncing words, NO oversized or flashy animations.
   - Preserve natural spoken Arabic dialect (including Yemeni Arabic) and English technical terms.
