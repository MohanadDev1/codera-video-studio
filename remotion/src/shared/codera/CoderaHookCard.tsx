import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface CoderaHookCardProps {
  /** Short technical topic pill (e.g. `REST API` or `هندسة البرمجيات`) */
  badge: string;
  /** Primary Arabic hook headline (renders in bold Cairo RTL) */
  headline: string;
  /** Highlighted keyword or English technical term inside or beneath headline */
  highlightTerm?: string;
  /** Supporting single-line explanation */
  subtitle?: string;
  /** Optional visual icon element rendered cleanly above the headline */
  icon?: React.ReactNode;
  /** Start frame offset inside the scene (default `0` for immediate Frame-0 hook) */
  startFrame?: number;
  /** Visual alignment */
  align?: 'center' | 'right';
}

/**
 * CODERA Animated Hook Component
 * Designed for immediate Frame-0 / first-3-seconds engagement on 9:16 Reels, TikTok & Shorts.
 * Supports crisp Arabic RTL typography with isolated English technical terms (`<bdi dir="ltr">`).
 */
export const CoderaHookCard: React.FC<CoderaHookCardProps> = ({
  badge,
  headline,
  highlightTerm,
  subtitle,
  icon,
  startFrame = 0,
  align = 'center',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  // Instant visual presence from frame 0 (starts at 0.35 opacity/0.94 scale so Frame 0 is never blank)
  const enter = spring({
    frame: f,
    fps,
    config: STUDIO_DEFAULTS.spring.snappy,
  });

  const subEnter = spring({
    frame: Math.max(0, f - 7),
    fps,
    config: STUDIO_DEFAULTS.spring.smooth,
  });

  const lineGrow = Easing.out(Easing.cubic)(
    interpolate(f, [2, 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const translateY = interpolate(enter, [0, 1], [26, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = interpolate(enter, [0, 1], [0.94, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isCenter = align === 'center';

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        width: '100%',
        maxWidth: 760,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: isCenter ? 'center' : 'flex-start',
        textAlign: isCenter ? 'center' : 'right',
        transform: `translateY(${translateY.toFixed(2)}px) scale(${scale.toFixed(4)})`,
        opacity: interpolate(enter, [0, 0.25, 1], [0.42, 0.94, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {icon && (
        <div
          style={{
            marginBottom: 24,
            width: 88,
            height: 88,
            borderRadius: 24,
            background: `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22)}, ${hexToRgba(CODERA_COLORS.surfaceDark, 0.92)})`,
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 16px 36px ${hexToRgba('#011218', 0.5)}`,
          }}
        >
          {icon}
        </div>
      )}

      {/* Technical Category Badge */}
      <div
        dir="ltr"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 24px',
          borderRadius: 999,
          backgroundColor: hexToRgba(CODERA_COLORS.darkTurquoise, 0.45),
          border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.52)}`,
          marginBottom: 26,
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            backgroundColor: CODERA_COLORS.brightTurquoise,
            boxShadow: `0 0 10px ${CODERA_COLORS.brightTurquoise}`,
          }}
        />
        <span
          style={{
            fontFamily: STUDIO_DEFAULTS.typography.codeFont,
            fontSize: 22,
            fontWeight: 700,
            color: CODERA_COLORS.brightTurquoise,
            letterSpacing: '0.06em',
          }}
        >
          {badge}
        </span>
      </div>

      {/* Main Arabic Kinetic Headline */}
      <h1
        style={{
          margin: 0,
          fontFamily: STUDIO_DEFAULTS.typography.displayFont,
          fontSize: 58,
          fontWeight: 800,
          lineHeight: 1.3,
          color: CODERA_COLORS.offWhite,
          textShadow: '0 8px 28px rgba(1, 18, 24, 0.55)',
          unicodeBidi: 'plaintext',
        }}
      >
        {headline}
      </h1>

      {/* Highlighted Technical Term Pill */}
      {highlightTerm && (
        <div
          dir="ltr"
          style={{
            marginTop: 22,
            padding: '10px 30px',
            borderRadius: 16,
            background: `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.26)} 0%, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.36)} 100%)`,
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.65)}`,
          }}
        >
          <span
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 44,
              fontWeight: 700,
              color: CODERA_COLORS.brightTurquoise,
              letterSpacing: '0.04em',
            }}
          >
            {highlightTerm}
          </span>
        </div>
      )}

      {/* Precision Accent Divider */}
      <div
        style={{
          marginTop: 28,
          width: `${Math.round(lineGrow * 220)}px`,
          height: 4,
          borderRadius: 99,
          background: `linear-gradient(90deg, ${CODERA_COLORS.darkTurquoise}, ${CODERA_COLORS.brightTurquoise}, ${CODERA_COLORS.primaryTurquoise})`,
        }}
      />

      {subtitle && (
        <p
          style={{
            margin: '24px 0 0 0',
            fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
            fontSize: 30,
            fontWeight: 500,
            lineHeight: 1.5,
            color: CODERA_COLORS.lightSilver,
            opacity: subEnter,
            transform: `translateY(${interpolate(subEnter, [0, 1], [14, 0]).toFixed(2)}px)`,
            maxWidth: 720,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
