import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface StatMetricItem {
  labelAr: string;
  value: number;
  suffix?: string;
  prefix?: string;
  /** Optional bar fill percentage `0..100` for visual comparison */
  barPercent?: number;
  highlight?: boolean;
}

export interface AnimatedStatCardProps {
  titleAr: string;
  subtitleAr?: string;
  metrics: StatMetricItem[];
  startFrame?: number;
}

/**
 * CODERA Animated Data & Statistics Visualization
 * Smooth numerical roll-up + calibrated turquoise progress bars.
 */
export const AnimatedStatCard: React.FC<AnimatedStatCardProps> = ({
  titleAr,
  subtitleAr,
  metrics,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  const cardIn = spring({ frame: f, fps, config: STUDIO_DEFAULTS.spring.smooth });

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        width: 770,
        margin: '0 auto',
        borderRadius: 26,
        padding: '30px 32px',
        background: `linear-gradient(155deg, ${hexToRgba(CODERA_COLORS.surfaceElevated, 0.94)}, ${hexToRgba(CODERA_COLORS.darkBackground, 0.96)})`,
        border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.5)}`,
        boxShadow: `0 24px 56px ${hexToRgba('#010F14', 0.62)}`,
        opacity: cardIn,
        transform: `translateY(${interpolate(cardIn, [0, 1], [24, 0]).toFixed(2)}px)`,
      }}
    >
      <div style={{ marginBottom: 28 }}>
        <h3
          style={{
            margin: 0,
            fontFamily: STUDIO_DEFAULTS.typography.displayFont,
            fontSize: 42,
            fontWeight: 800,
            color: CODERA_COLORS.offWhite,
          }}
        >
          {titleAr}
        </h3>
        {subtitleAr && (
          <p
            style={{
              margin: '8px 0 0 0',
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 24,
              color: CODERA_COLORS.silver,
            }}
          >
            {subtitleAr}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {metrics.map((m, idx) => {
          const delay = 6 + idx * 7;
          const t = Easing.out(Easing.cubic)(
            interpolate(f - delay, [0, 26], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          );
          const currentVal = Number.isInteger(m.value)
            ? Math.round(m.value * t)
            : Number((m.value * t).toFixed(1));
          const barPct = Math.max(0, Math.min(100, (m.barPercent ?? 100) * t));

          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                    fontSize: 28,
                    fontWeight: 600,
                    color: m.highlight ? CODERA_COLORS.offWhite : CODERA_COLORS.lightSilver,
                  }}
                >
                  {m.labelAr}
                </span>
                <span
                  dir="ltr"
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 38,
                    fontWeight: 700,
                    color: m.highlight ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.primaryTurquoise,
                  }}
                >
                  {m.prefix ?? ''}
                  {currentVal}
                  {m.suffix ?? ''}
                </span>
              </div>

              {m.barPercent !== undefined && (
                <div
                  style={{
                    width: '100%',
                    height: 14,
                    borderRadius: 999,
                    backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.14),
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${barPct.toFixed(2)}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: m.highlight
                        ? `linear-gradient(270deg, ${CODERA_COLORS.brightTurquoise}, ${CODERA_COLORS.primaryTurquoise})`
                        : `linear-gradient(270deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
