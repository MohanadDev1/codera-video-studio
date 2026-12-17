import React, { useId } from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BRAND_THEME, CODERA_COLORS } from './brandTheme';
import { hexToRgba } from './studioConfig';

export interface CameraRigProps {
  children: React.ReactNode;
  theme?: 'dark' | 'light';
  zoomFrom?: number;
  zoomTo?: number;
  tiltStrength?: number;
  showGrid?: boolean;
  showWatermark?: boolean;
  driftPhaseOffset?: number;
  style?: React.CSSProperties;
}

/**
 * CODERA Technical Camera Rig
 * Subtle precision engineering dot/grid canvas + gentle 3D camera motion + controlled lighting.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  children,
  theme = 'dark',
  zoomFrom = 1.0,
  zoomTo = 1.035,
  tiltStrength = 0.65,
  showGrid = true,
  showWatermark = false,
  driftPhaseOffset = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height, fps } = useVideoConfig();
  const patternId = `codera-grid-${theme}-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const f60 = (frame / Math.max(1, fps)) * 60;

  const safeDuration = Math.max(2, durationInFrames);
  const scale = interpolate(frame, [0, safeDuration], [zoomFrom, zoomTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const t = f60 * 0.02 + driftPhaseOffset;
  const rotateX = Math.sin(t) * 0.75 * tiltStrength;
  const rotateY = Math.cos(t * 0.78) * 0.9 * tiltStrength;
  const panX = Math.sin(t * 0.65) * 5 * tiltStrength;
  const panY = Math.cos(t * 0.55) * 4 * tiltStrength;

  const glowPulse = 0.5 + 0.5 * Math.sin(f60 * 0.04 + driftPhaseOffset);
  const glowScale = 0.96 + glowPulse * 0.08;

  const isDark = theme === 'dark';
  const baseBg = isDark ? CODERA_COLORS.darkBackground : CODERA_COLORS.offWhite;
  const gridLine = isDark
    ? hexToRgba(CODERA_COLORS.primaryTurquoise, 0.11)
    : hexToRgba(CODERA_COLORS.darkTurquoise, 0.09);
  const gridDot = isDark
    ? hexToRgba(CODERA_COLORS.brightTurquoise, 0.24)
    : hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24);

  return (
    <AbsoluteFill
      dir={BRAND_THEME.direction}
      lang={BRAND_THEME.lang}
      style={{
        backgroundColor: baseBg,
        overflow: 'hidden',
        perspective: 1200,
        ...style,
      }}
    >
      {/* Subtle architectural turquoise depth illumination */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '32%',
            width: Math.max(width, height) * 0.85,
            height: Math.max(width, height) * 0.85,
            transform: `translate(-50%, -50%) scale(${glowScale.toFixed(4)})`,
            borderRadius: '50%',
            background: isDark
              ? `radial-gradient(circle, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.16 + glowPulse * 0.04)} 0%, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.08)} 40%, rgba(4, 47, 57, 0) 70%)`
              : `radial-gradient(circle, ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.16 + glowPulse * 0.04)} 0%, ${hexToRgba(CODERA_COLORS.lightSilver, 0.22)} 45%, rgba(244, 247, 249, 0) 72%)`,
          }}
        />
      </AbsoluteFill>

      {/* Precision engineering grid + calibration nodes */}
      {showGrid && (
        <AbsoluteFill style={{ pointerEvents: 'none', opacity: isDark ? 0.72 : 0.6 }}>
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{ width: '100%', height: '100%' }}
          >
            <defs>
              <pattern
                id={patternId}
                width="96"
                height="96"
                patternUnits="userSpaceOnUse"
                patternTransform={`translate(${(f60 * 0.14) % 96} ${(f60 * 0.09) % 96})`}
              >
                <path d="M 96 0 L 0 0 0 96" fill="none" stroke={gridLine} strokeWidth="1" />
                <circle cx="0" cy="0" r="2.2" fill={gridDot} />
              </pattern>
            </defs>
            <rect width={width} height={height} fill={`url(#${patternId})`} />
          </svg>
        </AbsoluteFill>
      )}

      {/* Living 3D perspective stage */}
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${panX.toFixed(2)}px, ${panY.toFixed(2)}px, 0px) rotateX(${rotateX.toFixed(3)}deg) rotateY(${rotateY.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: isDark
            ? 'radial-gradient(ellipse at center, rgba(4,47,57,0) 56%, rgba(2,24,30,0.62) 100%)'
            : 'radial-gradient(ellipse at center, rgba(244,247,249,0) 64%, rgba(4,47,57,0.10) 100%)',
        }}
      />

      {showWatermark && (
        <div
          style={{
            position: 'absolute',
            top: 44,
            right: 48,
            opacity: 0.82,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              overflow: 'hidden',
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.5)}`,
              boxShadow: '0 6px 16px rgba(2, 24, 30, 0.45)',
            }}
          >
            <Img
              src={BRAND_THEME.assets.logoPath}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
