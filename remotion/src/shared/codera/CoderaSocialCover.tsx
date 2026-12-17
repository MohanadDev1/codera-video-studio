import React, { useId } from 'react';
import { AbsoluteFill, Img } from 'remotion';
import { BRAND_THEME, CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { CoderaFonts } from '../CoderaFonts';
import { hexToRgba } from '../studioConfig';

export interface CoderaSocialCoverProps {
  /** Category pill (e.g. `BACKEND ENGINEERING`) */
  categoryEn: string;
  /** Bold Arabic cover title (2–5 impactful words) */
  titleAr: string;
  /** Highlighted English technical keyword (e.g. `API`) */
  highlightEn?: string;
  /** Optional short Arabic subtitle */
  subtitleAr?: string;
  /** Optional custom visual graphic/icon in center */
  visual?: React.ReactNode;
}

/**
 * CODERA 9:16 Social Media Cover / Reels Thumbnail Template
 * Renders a crisp still frame optimized for Instagram Reels, TikTok, and YouTube Shorts grids
 * (key title & untouched CODERA logo sit safely inside the center 1:1 profile grid crop!).
 */
export const CoderaSocialCover: React.FC<CoderaSocialCoverProps> = ({
  categoryEn,
  titleAr,
  highlightEn,
  subtitleAr,
  visual,
}) => {
  const uid = useId().replace(/:/g, '');
  const gridPatternId = `codera-cover-grid-${uid}`;
  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        background: `radial-gradient(ellipse at 50% 34%, #084856 0%, ${CODERA_COLORS.darkBackground} 56%, #021B22 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '160px 80px',
        overflow: 'hidden',
      }}
    >
      <CoderaFonts />

      {/* Precision Blueprint Grid */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, opacity: 0.42, pointerEvents: 'none' }}
      >
        <defs>
          <pattern id={gridPatternId} width="80" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M 80 0 L 0 0 0 80"
              fill="none"
              stroke={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22)}
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="2" fill={hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)} />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill={`url(#${gridPatternId})`} />
      </svg>

      {/* Center 1:1 Profile-Grid-Safe Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 900,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 30,
        }}
      >
        {/* Original CODERA Logo Medallion */}
        <div
          style={{
            width: 170,
            height: 170,
            borderRadius: '50%',
            overflow: 'hidden',
            border: `3px solid ${CODERA_COLORS.lightSilver}`,
            boxShadow: `0 18px 46px rgba(1, 14, 18, 0.65), 0 0 0 6px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.28)}`,
            backgroundColor: CODERA_COLORS.offWhite,
          }}
        >
          <Img
            src={BRAND_THEME.assets.logoPath}
            alt="CODERA"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scale(1.1)',
              display: 'block',
            }}
          />
        </div>

        {/* Category Pill */}
        <div
          dir="ltr"
          style={{
            padding: '10px 26px',
            borderRadius: 999,
            backgroundColor: hexToRgba(CODERA_COLORS.darkTurquoise, 0.52),
            border: `1.5px solid ${CODERA_COLORS.brightTurquoise}`,
            fontFamily: STUDIO_DEFAULTS.typography.codeFont,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: CODERA_COLORS.brightTurquoise,
          }}
        >
          {categoryEn}
        </div>

        {/* Bold Arabic Cover Title */}
        <h1
          style={{
            margin: 0,
            fontFamily: STUDIO_DEFAULTS.typography.displayFont,
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.22,
            color: CODERA_COLORS.offWhite,
            textShadow: '0 10px 32px rgba(1, 16, 22, 0.65)',
          }}
        >
          {titleAr}
        </h1>

        {highlightEn && (
          <div
            dir="ltr"
            style={{
              padding: '14px 44px',
              borderRadius: 20,
              background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
              border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 64,
              fontWeight: 800,
              color: CODERA_COLORS.offWhite,
              letterSpacing: '0.06em',
              boxShadow: `0 16px 36px ${hexToRgba('#011218', 0.55)}`,
            }}
          >
            {highlightEn}
          </div>
        )}

        {visual}

        {subtitleAr && (
          <p
            style={{
              margin: '6px 0 0 0',
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 34,
              fontWeight: 600,
              color: CODERA_COLORS.lightSilver,
              maxWidth: 780,
              lineHeight: 1.45,
            }}
          >
            {subtitleAr}
          </p>
        )}
      </div>
    </AbsoluteFill>
  );
};
