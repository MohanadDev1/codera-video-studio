import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface ConceptBullet {
  titleAr: string;
  tagEn?: string;
  descAr: string;
  icon?: React.ReactNode;
}

export interface TechConceptCardProps {
  stepNumber?: string;
  titleAr: string;
  subtitleAr?: string;
  bullets: ConceptBullet[];
  startFrame?: number;
}

/**
 * CODERA Technical Concept Explanation Card
 * Structured step-by-step Arabic/English explanation with clean hierarchy and purposeful motion.
 */
export const TechConceptCard: React.FC<TechConceptCardProps> = ({
  stepNumber,
  titleAr,
  subtitleAr,
  bullets,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  const headerIn = spring({ frame: f, fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        width: 880,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 10,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [18, 0]).toFixed(2)}px)`,
        }}
      >
        {stepNumber && (
          <span
            dir="ltr"
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 20,
              fontWeight: 700,
              color: CODERA_COLORS.brightTurquoise,
              padding: '6px 16px',
              borderRadius: 10,
              backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.2),
              border: `1px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
            }}
          >
            {stepNumber}
          </span>
        )}
        <h2
          style={{
            margin: 0,
            fontFamily: STUDIO_DEFAULTS.typography.displayFont,
            fontSize: 50,
            fontWeight: 800,
            color: CODERA_COLORS.offWhite,
            lineHeight: 1.25,
          }}
        >
          {titleAr}
        </h2>
        {subtitleAr && (
          <p
            style={{
              margin: 0,
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 28,
              color: CODERA_COLORS.silver,
              lineHeight: 1.45,
            }}
          >
            {subtitleAr}
          </p>
        )}
      </div>

      {/* Bullet Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {bullets.map((b, idx) => {
          const itemIn = spring({
            frame: Math.max(0, f - 6 - idx * 7),
            fps,
            config: STUDIO_DEFAULTS.spring.smooth,
          });
          return (
            <div
              key={idx}
              style={{
                borderRadius: 22,
                padding: '24px 28px',
                backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
                border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.42)}`,
                boxShadow: `0 14px 32px ${hexToRgba('#011218', 0.48)}`,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                opacity: itemIn,
                transform: `translateX(${interpolate(itemIn, [0, 1], [28, 0]).toFixed(2)}px)`,
              }}
            >
              {b.icon && (
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 18,
                    backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.2),
                    border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.42)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: CODERA_COLORS.brightTurquoise,
                    flexShrink: 0,
                  }}
                >
                  {b.icon}
                </div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                      fontSize: 32,
                      fontWeight: 700,
                      color: CODERA_COLORS.offWhite,
                    }}
                  >
                    {b.titleAr}
                  </span>
                  {b.tagEn && (
                    <bdi
                      dir="ltr"
                      style={{
                        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                        fontSize: 18,
                        fontWeight: 700,
                        color: CODERA_COLORS.brightTurquoise,
                        padding: '4px 12px',
                        borderRadius: 8,
                        backgroundColor: hexToRgba(CODERA_COLORS.darkTurquoise, 0.45),
                      }}
                    >
                      {b.tagEn}
                    </bdi>
                  )}
                </div>
                <p
                  style={{
                    margin: '8px 0 0 0',
                    fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                    fontSize: 25,
                    color: CODERA_COLORS.lightSilver,
                    lineHeight: 1.45,
                  }}
                >
                  {b.descAr}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
