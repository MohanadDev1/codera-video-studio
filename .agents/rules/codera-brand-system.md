---
description: CODERA brand identity, official turquoise/silver color palette, untouched logo protection, and Arabic RTL typography rules.
---

# CODERA Brand & Typography Rules

1. **Untouched Official Logo:** Always load `assets/brand/codera-logo.jpg` (or `remotion/public/brand/codera-logo.jpg` via `staticFile('brand/codera-logo.jpg')`). Never modify its proportions, colors, icon geometry, or lettering.
2. **Strict Color Palette:**
   - Primary Turquoise `#06A3AC`
   - Bright Turquoise `#3CDEDE`
   - Dark Turquoise `#036C77`
   - Dark Background `#042F39`
   - Metallic Gray `#788895`
   - Silver `#A4B3C0`
   - Light Silver `#D8E1E7`
   - Off-White `#F4F7F9`
   - **Forbidden:** Purple, violet, magenta, or unrelated creator palettes.
3. **Arabic RTL + Mixed English Technical Terms:**
   - Always set `dir="rtl" lang="ar"` on Arabic containers.
   - Wrap English technical tokens (`API`, `JSON`, `HTTP`, `SQL`, `Docker`, `git`) inside `<bdi dir="ltr">` or `dir="ltr"` elements.
   - Always load bundled offline fonts (`IBM Plex Sans Arabic`, `Cairo`, `JetBrains Mono`) from `assets/fonts/` / `remotion/public/fonts/`.
4. **Closing CTA:** Always end CODERA videos with `SnappyStingOutro` displaying the official logo and Arabic CTA **`تابع كوديرا`**.
