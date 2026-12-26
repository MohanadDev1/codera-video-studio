import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface DeviceMockup3DProps {
  /** Device form factor */
  device?: 'phone' | 'browser';
  /** Width in px */
  width?: number;
  /** Height in px */
  height?: number;
  /** 3D perspective Y rotation in degrees */
  rotateYDeg?: number;
  /** 3D perspective X tilt in degrees */
  rotateXDeg?: number;
  /** Exploded-view layer separation (0 = assembled, 1 = exploded 3D stack) */
  explodedProgress?: number;
  /** Main screen UI content */
  children: React.ReactNode;
  /** Optional floating exploded layer above screen */
  floatingLayer?: React.ReactNode;
  enterFrame?: number;
}

/**
 * CODERA Premium 3D Device Mockup & Exploded-View UI Component
 * Features metallic silver bezel, animated glass sheen reflection,
 * realistic ground shadow, and optional 3D exploded-view layer separation.
 */
export const DeviceMockup3D: React.FC<DeviceMockup3DProps> = ({
  device = 'phone',
  width = 460,
  height = 840,
  rotateYDeg = -10,
  rotateXDeg = 6,
  explodedProgress = 0,
  children,
  floatingLayer,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: STUDIO_DEFAULTS.spring.smooth,
  });

  const sheenX = interpolate((frame % 150) / 150, [0, 1], [-140, 160]);
  const zSep = Math.max(0, Math.min(1, explodedProgress));
  const radius = device === 'phone' ? 46 : 26;

  return (
    <div
      style={{
        perspective: 1400,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [36, 0]).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width,
          height,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotateYDeg}deg) rotateX(${rotateXDeg}deg)`,
        }}
      >
        {/* Metallic Backplate Layer (separates in Exploded View) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: radius,
            background: `linear-gradient(145deg, ${CODERA_COLORS.metallicGray}, ${CODERA_COLORS.darkBackground})`,
            border: `2px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.45)}`,
            boxShadow: '0 36px 80px rgba(1, 14, 18, 0.72)',
            transform: `translateZ(${(-44 * zSep).toFixed(1)}px)`,
          }}
        />

        {/* Primary Glass Screen Container */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: radius,
            padding: device === 'phone' ? 14 : 10,
            background: `linear-gradient(160deg, ${CODERA_COLORS.silver}, ${CODERA_COLORS.surfaceDark})`,
            border: `2px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}`,
            boxShadow: '0 24px 56px rgba(1, 16, 22, 0.75)',
            transform: `translateZ(${(24 * zSep).toFixed(1)}px)`,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: radius - 10,
              backgroundColor: CODERA_COLORS.deepestNavy,
              overflow: 'hidden',
            }}
          >
            {children}

            {/* Realistic Diagonal Glass Reflection Sheen */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background: `linear-gradient(115deg, transparent ${sheenX - 24}%, rgba(244, 247, 249, 0.14) ${sheenX}%, transparent ${sheenX + 24}%)`,
              }}
            />
          </div>
        </div>

        {/* Optional Floating UI/HUD Exploded Layer */}
        {floatingLayer && (
          <div
            style={{
              position: 'absolute',
              inset: 28,
              pointerEvents: 'none',
              transform: `translateZ(${(96 * zSep + 18).toFixed(1)}px)`,
              filter: 'drop-shadow(0 18px 28px rgba(1, 14, 18, 0.65))',
            }}
          >
            {floatingLayer}
          </div>
        )}
      </div>
    </div>
  );
};
