import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface ComparisonColumn {
  title: string;
  tagEn?: string;
  points: string[];
  /** Highlight this option as recommended/preferred */
  recommended?: boolean;
  icon?: React.ReactNode;
}

export interface TechComparisonSplitProps {
  headingAr: string;
  left: ComparisonColumn;
  right: ComparisonColumn;
  startFrame?: number;
}

/**
 * CODERA Technology Comparison Component
 * Clean stacked or side-by-side comparison optimized for 9:16 mobile clarity (zero visual clutter).
 */
export const TechComparisonSplit: React.FC<TechComparisonSplitProps> = ({
  headingAr,
  left,
  right,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  const titleIn = spring({ frame: f, fps, config: STUDIO_DEFAULTS.spring.snappy });

  const renderCard = (col: ComparisonColumn, delay: number) => {
    const enter = spring({
      frame: Math.max(0, f - delay),
      fps,
      config: STUDIO_DEFAULTS.spring.smooth,
    });
    const borderColor = col.recommended
      ? CODERA_COLORS.brightTurquoise
      : hexToRgba(CODERA_COLORS.silver, 0.35);

    return (
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          padding: '28px 30px',
          background: col.recommended
            ? `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.surfaceElevated, 0.96)}, ${hexToRgba(CODERA_COLORS.surfaceDark, 0.94)})`
            : hexToRgba(CODERA_COLORS.surfaceDark, 0.82),
          border: `2px solid ${borderColor}`,
          boxShadow: col.recommended
            ? `0 18px 42px ${hexToRgba('#011218', 0.6)}`
            : `0 12px 28px ${hexToRgba('#011218', 0.4)}`,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [26, 0]).toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {col.icon && (
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: hexToRgba(
                    col.recommended ? CODERA_COLORS.primaryTurquoise : CODERA_COLORS.metallicGray,
                    0.22
                  ),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: col.recommended ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.lightSilver,
                }}
              >
                {col.icon}
              </div>
            )}
            <div>
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 34,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                {col.title}
              </div>
              {col.tagEn && (
                <div
                  dir="ltr"
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 18,
                    color: col.recommended ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.silver,
                    textAlign: 'right',
                    marginTop: 2,
                  }}
                >
                  {col.tagEn}
                </div>
              )}
            </div>
          </div>

          {col.recommended && (
            <span
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.28),
                border: `1px solid ${CODERA_COLORS.brightTurquoise}`,
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 19,
                fontWeight: 700,
                color: CODERA_COLORS.brightTurquoise,
              }}
            >
              الأمثل
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {col.points.map((pt, i) => {
            const ptIn = spring({
              frame: Math.max(0, f - delay - 8 - i * 5),
              fps,
              config: STUDIO_DEFAULTS.spring.snappy,
            });
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  opacity: ptIn,
                  transform: `translateX(${interpolate(ptIn, [0, 1], [16, 0]).toFixed(1)}px)`,
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: col.recommended
                      ? CODERA_COLORS.brightTurquoise
                      : CODERA_COLORS.silver,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                    fontSize: 26,
                    fontWeight: 500,
                    color: CODERA_COLORS.lightSilver,
                    lineHeight: 1.4,
                  }}
                >
                  {pt}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        width: 880,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <h2
        style={{
          margin: '0 0 8px 0',
          textAlign: 'center',
          fontFamily: STUDIO_DEFAULTS.typography.displayFont,
          fontSize: 48,
          fontWeight: 800,
          color: CODERA_COLORS.offWhite,
          opacity: titleIn,
          transform: `translateY(${interpolate(titleIn, [0, 1], [18, 0]).toFixed(2)}px)`,
        }}
      >
        {headingAr}
      </h2>

      {renderCard(right, 4)}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ flex: 1, height: 1.5, backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35) }} />
        <span
          dir="ltr"
          style={{
            padding: '6px 18px',
            borderRadius: 999,
            backgroundColor: CODERA_COLORS.darkTurquoise,
            border: `1.5px solid ${CODERA_COLORS.brightTurquoise}`,
            fontFamily: STUDIO_DEFAULTS.typography.codeFont,
            fontSize: 20,
            fontWeight: 700,
            color: CODERA_COLORS.offWhite,
          }}
        >
          VS
        </span>
        <div style={{ flex: 1, height: 1.5, backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35) }} />
      </div>

      {renderCard(left, 14)}
    </div>
  );
};
