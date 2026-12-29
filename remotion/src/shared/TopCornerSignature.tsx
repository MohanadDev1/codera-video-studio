import React from 'react';
import { Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND_THEME, CODERA_COLORS, STUDIO_DEFAULTS } from './brandTheme';
import { CODERA_CONFIG, hexToRgba } from './studioConfig';

export interface TopCornerSignatureProps {
  outroStartFrame: number;
  /** Vertical offset from top (defaults to `150` on vertical 9:16 to clear Reels/TikTok/Shorts chrome) */
  top?: number;
  /** Circular logo badge size in px (defaults to `64`) */
  logoHeight?: number;
  /** Watermark opacity (defaults to `0.9`) */
  watermarkOpacity?: number;
  /** Subtle progress bar filling Right -> Left in RTL */
  showProgressThread?: boolean;
  /** Show compact `CODERA` brand label beside the emblem */
  showLabel?: boolean;
  /** Corner for the brand emblem */
  logoSide?: 'right' | 'left';
  /** Optional custom logo URL override (defaults to untouched original CODERA logo) */
  logoSrc?: string;
  enabled?: boolean;
}

/**
 * CODERA Brand Top-Corner Signature
 * Displays the original unmodified CODERA logo framed inside a clean circular metallic-turquoise bezel
 * plus an RTL turquoise progress bar within social media safe zones.
 */
export const TopCornerSignature: React.FC<TopCornerSignatureProps> = ({
  outroStartFrame,
  top,
  logoHeight = CODERA_CONFIG.brand.watermarkHeight,
  watermarkOpacity = CODERA_CONFIG.brand.watermarkOpacity,
  showProgressThread = CODERA_CONFIG.brand.showProgressBar,
  showLabel = false,
  logoSide = CODERA_CONFIG.brand.watermarkPosition === 'top-left' ? 'left' : 'right',
  logoSrc = BRAND_THEME.assets.logoPath,
  enabled = CODERA_CONFIG.brand.showWatermark,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  if (!enabled) return null;

  const isPortraitTall = height > width * 1.4;
  const resolvedTop = top ?? (isPortraitTall ? STUDIO_DEFAULTS.safeZones.topWatermarkTop : 44);

  const fadeLead = Math.max(4, Math.round(fps * 0.25));
  const fadeTail = Math.max(2, Math.round(fps * 0.08));
  const outroFade = interpolate(
    frame,
    [outroStartFrame - fadeLead, outroStartFrame + fadeTail],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = watermarkOpacity * outroFade;
  if (opacity <= 0.005) return null;

  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, outroStartFrame)) * 100));
  const isRtl = BRAND_THEME.direction === 'rtl';
  const flexDirection = isRtl
    ? logoSide === 'left'
      ? 'row-reverse'
      : 'row'
    : logoSide === 'right'
      ? 'row-reverse'
      : 'row';
  const gradientAngle = isRtl ? '270deg' : '90deg';

  return (
    <div
      dir={BRAND_THEME.direction}
      lang={BRAND_THEME.lang}
      style={{
        position: 'absolute',
        top: resolvedTop,
        left: 56,
        right: 56,
        zIndex: 45,
        display: 'flex',
        flexDirection,
        alignItems: 'center',
        justifyContent: 'space-between',
        pointerEvents: 'none',
        opacity,
      }}
    >
      {/* Original CODERA Logo in a clean circular bezel (preserves exact shape/proportions/colors) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '6px 14px 6px 10px',
          borderRadius: 999,
          backgroundColor: hexToRgba(CODERA_COLORS.darkBackground, 0.72),
          border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.42)}`,
          boxShadow: '0 8px 24px rgba(2, 20, 26, 0.45)',
        }}
      >
        <div
          style={{
            width: logoHeight,
            height: logoHeight,
            borderRadius: '50%',
            overflow: 'hidden',
            flexShrink: 0,
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.6)}`,
            backgroundColor: CODERA_COLORS.offWhite,
          }}
        >
          <Img
            src={logoSrc}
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
        {showLabel && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }} dir="ltr">
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: CODERA_COLORS.offWhite,
                lineHeight: 1.1,
              }}
            >
              CODERA
            </span>
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 13,
                fontWeight: 500,
                color: CODERA_COLORS.brightTurquoise,
                lineHeight: 1.25,
                marginTop: 2,
              }}
            >
              كوديرا
            </span>
          </div>
        )}
      </div>

      {/* Crisp RTL Progress Bar */}
      {showProgressThread && (
        <div
          dir={BRAND_THEME.direction}
          style={{
            width: 148,
            height: 5,
            borderRadius: 99,
            backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.2),
            border: `1px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.28)}`,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'flex-start',
            boxShadow: '0 2px 10px rgba(2, 20, 26, 0.45)',
          }}
        >
          <div
            style={{
              width: `${progressPct.toFixed(2)}%`,
              height: '100%',
              background: `linear-gradient(${gradientAngle}, ${CODERA_COLORS.darkTurquoise}, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.brightTurquoise})`,
              borderRadius: 99,
            }}
          />
        </div>
      )}
    </div>
  );
};
