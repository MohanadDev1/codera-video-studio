import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS } from '../brandTheme';
import { ParticleField } from '../ParticleField';
import { hexToRgba } from '../studioConfig';

export interface Cinematic3DStageProps {
  /** High-resolution 9:16 stylized 3D animated story plate */
  plateSrc: string;
  scaleFrom?: number;
  scaleTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  rotateZFrom?: number;
  rotateZTo?: number;
  warmGlowOpacity?: number;
  cyanGlowOpacity?: number;
  particleCount?: number;
  children?: React.ReactNode;
}

/**
 * CODERA Cinematic 3D Storytelling Stage (v3.1 Default)
 * - Smooth cubic Ken Burns camera motion with subtle organic breathing
 * - Volumetric warm tungsten + CODERA teal-cyan atmospheric rim lighting
 * - Built-in bottom vignette scrim so minimal white Cairo subtitles remain crisp without a box
 */
export const Cinematic3DStage: React.FC<Cinematic3DStageProps> = ({
  plateSrc,
  scaleFrom = 1.03,
  scaleTo = 1.13,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -24,
  rotateZFrom = 0,
  rotateZTo = 0,
  warmGlowOpacity = 0.16,
  cyanGlowOpacity = 0.24,
  particleCount = 18,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const t = Easing.inOut(Easing.cubic)(
    interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const scale = scaleFrom + (scaleTo - scaleFrom) * t;
  const tx = panXFrom + (panXTo - panXFrom) * t + Math.sin(frame / 36) * 4;
  const ty = panYFrom + (panYTo - panYFrom) * t + Math.cos(frame / 44) * 3.5;
  const rot = rotateZFrom + (rotateZTo - rotateZFrom) * t;

  return (
    <AbsoluteFill style={{ backgroundColor: '#031920', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`,
          transformOrigin: '50% 48%',
        }}
      >
        <Img
          src={plateSrc}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          backgroundImage: `
            radial-gradient(circle at 22% 18%, rgba(255, 194, 112, ${warmGlowOpacity}) 0%, transparent 48%),
            radial-gradient(circle at 80% 30%, ${hexToRgba(CODERA_COLORS.brightTurquoise, cyanGlowOpacity)} 0%, transparent 52%),
            radial-gradient(ellipse at 50% 48%, transparent 52%, rgba(2, 18, 24, 0.56) 100%)
          `,
          pointerEvents: 'none',
        }}
      />

      {particleCount > 0 && (
        <AbsoluteFill style={{ opacity: 0.28, pointerEvents: 'none' }}>
          <ParticleField count={particleCount} color={CODERA_COLORS.brightTurquoise} />
        </AbsoluteFill>
      )}

      {children}

      {/* Smooth Cinematic Bottom Scrim for Minimal White Cairo Subtitles */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 600,
          background:
            'linear-gradient(180deg, rgba(2, 20, 26, 0) 0%, rgba(2, 20, 26, 0.6) 48%, rgba(2, 16, 22, 0.94) 100%)',
          pointerEvents: 'none',
          zIndex: 40,
        }}
      />
    </AbsoluteFill>
  );
};

export interface BrandCrestProps {
  /** Authentic unmodified official brand logo path */
  src: string;
  size?: number;
  darkBg?: boolean;
  scale?: number;
  opacity?: number;
}

/** Authentic floating official brand logo crest (never recolored or distorted) */
export const BrandCrest: React.FC<BrandCrestProps> = ({
  src,
  size = 128,
  darkBg = false,
  scale = 1,
  opacity = 1,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.26),
      padding: Math.round(size * 0.2),
      backgroundColor: darkBg ? '#0B161C' : '#FFFFFF',
      border: `2.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.72)}`,
      boxShadow: `0 22px 54px rgba(1, 14, 18, 0.72), 0 0 36px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.34)}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity,
      transform: `scale(${scale.toFixed(3)})`,
    }}
  >
    <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
  </div>
);
