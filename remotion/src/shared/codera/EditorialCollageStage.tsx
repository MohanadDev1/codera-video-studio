import React, { useId } from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BRAND_THEME, CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface EditorialCollageStageProps {
  children: React.ReactNode;
  /** Alternating light (#F4F7F9) and dark (#042F39) editorial compositions */
  theme?: 'dark' | 'light';
  /** Subtle animated film grain intensity (0..0.16, default 0.06) */
  grainOpacity?: number;
  /** Subtle blueprint / editorial grid lines */
  showEditorialGrid?: boolean;
  style?: React.CSSProperties;
}

/**
 * CODERA Mixed-Media Editorial Collage Stage
 * Supports alternating dark (#042F39) and light (#F4F7F9) compositions,
 * deterministic film grain, subtle textures, and layered depth.
 */
export const EditorialCollageStage: React.FC<EditorialCollageStageProps> = ({
  children,
  theme = 'dark',
  grainOpacity = 0.06,
  showEditorialGrid = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const gridId = `codera-editorial-grid-${uid}`;
  const isDark = theme === 'dark';

  const bg = isDark
    ? `radial-gradient(ellipse at 50% 30%, #073E4B 0%, ${CODERA_COLORS.darkBackground} 58%, #021B22 100%)`
    : `radial-gradient(ellipse at 50% 26%, #FFFFFF 0%, ${CODERA_COLORS.offWhite} 62%, ${CODERA_COLORS.lightSilver} 100%)`;

  // Deterministic subtle grain jitter without flicker
  const gx = ((frame * 37) % 128) - 64;
  const gy = ((frame * 53) % 128) - 64;

  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        background: bg,
        overflow: 'hidden',
        ...style,
      }}
    >
      {showEditorialGrid && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0, opacity: isDark ? 0.34 : 0.45, pointerEvents: 'none' }}
        >
          <defs>
            <pattern id={gridId} width="90" height="90" patternUnits="userSpaceOnUse">
              <path
                d="M 90 0 L 0 0 0 90"
                fill="none"
                stroke={hexToRgba(isDark ? CODERA_COLORS.primaryTurquoise : CODERA_COLORS.darkTurquoise, 0.14)}
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill={`url(#${gridId})`} />
        </svg>
      )}

      {children}

      {/* Deterministic Film Grain Overlay */}
      {grainOpacity > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            opacity: grainOpacity,
            mixBlendMode: isDark ? 'screen' : 'multiply',
            backgroundImage: `url(${BRAND_THEME.assets.filmGrainPath})`,
            backgroundRepeat: 'repeat',
            backgroundPosition: `${gx}px ${gy}px`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export interface TornPaperCutoutProps {
  /** Image URL (staticFile or external) */
  src: string;
  width: number;
  height: number;
  /** High-contrast B&W editorial photography with optional CODERA teal accent */
  bwEditorial?: boolean;
  /** Adds a crisp sticker contour border */
  stickerBorder?: boolean;
  /** Slight organic editorial tilt in degrees */
  rotateDeg?: number;
  /** Depth-of-field blur in px (0 = razor sharp) */
  blurPx?: number;
  /** Entrance delay in frames */
  enterFrame?: number;
  style?: React.CSSProperties;
}

/**
 * Torn-Paper & Sticker Photographic Cutout Card
 * Uses deterministic React `useId()` SVG `<clipPath>` for jagged torn-paper edges,
 * B&W editorial grading, realistic cast shadows, and spring entrance physics.
 */
export const TornPaperCutout: React.FC<TornPaperCutoutProps> = ({
  src,
  width,
  height,
  bwEditorial = true,
  stickerBorder = true,
  rotateDeg = -2.2,
  blurPx = 0,
  enterFrame = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const clipId = `codera-torn-${uid}`;

  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: STUDIO_DEFAULTS.spring.snappy,
  });

  const scale = interpolate(pop, [0, 1], [0.86, 1]);
  const floatY = Math.sin((frame - enterFrame) * 0.04) * 4;

  // Deterministic jagged torn-paper polygon in 0..1 objectBoundingBox coordinates
  const tornPolygon =
    '0.02,0.03 0.14,0.01 0.26,0.04 0.39,0.01 0.52,0.03 0.66,0.01 0.79,0.04 0.91,0.01 0.98,0.04 ' +
    '0.99,0.18 0.97,0.34 0.99,0.51 0.97,0.68 0.99,0.85 0.97,0.97 ' +
    '0.86,0.99 0.73,0.96 0.60,0.99 0.46,0.96 0.32,0.99 0.18,0.97 0.04,0.99 ' +
    '0.01,0.84 0.03,0.66 0.01,0.49 0.03,0.31 0.01,0.15';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: pop,
        transform: `translateY(${floatY.toFixed(2)}px) rotate(${rotateDeg}deg) scale(${scale.toFixed(3)})`,
        filter: [
          'drop-shadow(0 22px 34px rgba(2, 20, 26, 0.58))',
          blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : '',
        ]
          .filter(Boolean)
          .join(' '),
        ...style,
      }}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <polygon points={tornPolygon} />
          </clipPath>
        </defs>
      </svg>

      {stickerBorder && (
        <div
          style={{
            position: 'absolute',
            inset: -8,
            backgroundColor: CODERA_COLORS.offWhite,
            clipPath: `url(#${clipId})`,
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          clipPath: `url(#${clipId})`,
          backgroundColor: CODERA_COLORS.darkBackground,
        }}
      >
        <Img
          src={src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: bwEditorial ? 'grayscale(100%) contrast(1.22)' : 'contrast(1.06)',
          }}
        />
        {bwEditorial && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24)} 0%, transparent 55%)`,
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};

export interface HandDrawnAnnotationProps {
  variant?: 'arrow' | 'underline' | 'circle';
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  startFrame?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}

/**
 * Animated Hand-Drawn Editorial Annotation (arrows, underlines, callout circles)
 */
export const HandDrawnAnnotation: React.FC<HandDrawnAnnotationProps> = ({
  variant = 'arrow',
  width = 180,
  height = 90,
  color = CODERA_COLORS.brightTurquoise,
  strokeWidth = 5,
  startFrame = 0,
  durationFrames = 24,
  style,
}) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [startFrame, startFrame + Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const path =
    variant === 'underline'
      ? 'M 10 56 Q 90 36 170 52'
      : variant === 'circle'
        ? 'M 90 12 C 150 10, 172 48, 154 70 C 134 90, 44 88, 22 64 C 4 42, 34 12, 96 14'
        : 'M 14 70 Q 82 14 156 32 M 136 14 L 160 33 L 134 50';

  const len = 460;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 180 90"
      style={{ overflow: 'visible', pointerEvents: 'none', ...style }}
    >
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - draw)}
      />
    </svg>
  );
};
