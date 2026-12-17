import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND_THEME, CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface CoderaIntroStingProps {
  /** Short technical topic label appearing cleanly beside the emblem */
  topicAr?: string;
}

/**
 * CODERA Compact Intro Bumper (optional 1.0–1.5s opener when a branded sting is desired)
 */
export const CoderaIntroSting: React.FC<CoderaIntroStingProps> = ({ topicAr }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const textIn = spring({ frame: Math.max(0, frame - 6), fps, config: STUDIO_DEFAULTS.spring.smooth });

  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        background: `radial-gradient(ellipse at 50% 44%, #074452 0%, ${CODERA_COLORS.darkBackground} 58%, #021A20 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <div
        style={{
          width: 240,
          height: 240,
          borderRadius: '50%',
          overflow: 'hidden',
          border: `3px solid ${CODERA_COLORS.lightSilver}`,
          boxShadow: `0 20px 50px rgba(1, 14, 18, 0.7), 0 0 0 6px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.25)}`,
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1]).toFixed(4)})`,
          opacity: pop,
          backgroundColor: CODERA_COLORS.offWhite,
        }}
      >
        <Img
          src={BRAND_THEME.assets.logoPath}
          alt="CODERA"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>

      {topicAr && (
        <div
          style={{
            fontFamily: STUDIO_DEFAULTS.typography.displayFont,
            fontSize: 42,
            fontWeight: 800,
            color: CODERA_COLORS.offWhite,
            opacity: textIn,
            transform: `translateY(${interpolate(textIn, [0, 1], [16, 0]).toFixed(2)}px)`,
          }}
        >
          {topicAr}
        </div>
      )}
    </AbsoluteFill>
  );
};
