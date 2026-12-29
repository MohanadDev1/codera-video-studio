import React, { useId } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

/* ============================================================================
 * 1. AnimatedMapTimeline — Vector Map Trajectories & Historical Timeline Scrubber
 * ========================================================================== */
export interface MapWaypoint {
  /** Normalized X coordinate on 0..1000 map grid */
  x: number;
  /** Normalized Y coordinate on 0..640 map grid */
  y: number;
  /** Optional authentic historical year marker (kept concise, e.g. '2007') */
  year?: string;
}

export interface AnimatedMapTimelineProps {
  waypoints: readonly MapWaypoint[];
  /** Visual emphasis color (defaults to CODERA brightTurquoise) */
  accentColor?: string;
  enterFrame?: number;
}

/**
 * Genuine animated vector map with curved network trajectories, pulsing coordinate beacons,
 * and a synchronized visual timeline scrubber (zero unnecessary decorative text).
 */
export const AnimatedMapTimeline: React.FC<AnimatedMapTimelineProps> = ({
  waypoints,
  accentColor = CODERA_COLORS.brightTurquoise,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const lineGrad = `map-line-${uid}`;

  const localF = Math.max(0, frame - enterFrame);
  const safeDur = Math.max(2, durationInFrames - enterFrame);
  const progress = Easing.inOut(Easing.cubic)(
    interpolate(localF, [0, safeDur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );

  const enter = spring({ frame: localF, fps, config: STUDIO_DEFAULTS.spring.smooth });
  const activeIdx = Math.min(
    Math.max(0, waypoints.length - 1),
    Math.floor(progress * Math.max(1, waypoints.length))
  );

  return (
    <div
      style={{
        width: 920,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [36, 0]).toFixed(1)}px)`,
      }}
    >
      {/* Stylized Coordinate Map Canvas */}
      <div
        style={{
          width: '100%',
          height: 580,
          borderRadius: 28,
          backgroundColor: hexToRgba('#031D24', 0.88),
          border: `2px solid ${hexToRgba(accentColor, 0.42)}`,
          boxShadow: `0 28px 64px rgba(1, 14, 18, 0.72), inset 0 0 60px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.14)}`,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1000 640">
          <defs>
            <linearGradient id={lineGrad} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={CODERA_COLORS.primaryTurquoise} />
              <stop offset="55%" stopColor={accentColor} />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>

          {/* Latitude / Longitude Architectural Grid */}
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1={0}
              y1={i * 80}
              x2={1000}
              y2={i * 80}
              stroke={hexToRgba(CODERA_COLORS.silver, 0.12)}
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: 13 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 80}
              y1={0}
              x2={i * 80}
              y2={640}
              stroke={hexToRgba(CODERA_COLORS.silver, 0.12)}
              strokeWidth={1}
            />
          ))}

          {/* Abstract Stylized Continents Silhouette Polygons */}
          <g fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.18)} stroke={hexToRgba(accentColor, 0.3)} strokeWidth={1.5}>
            <path d="M 85 150 L 245 120 L 315 210 L 265 315 L 185 330 L 125 260 Z" />
            <path d="M 240 355 L 330 375 L 365 490 L 305 585 L 255 510 Z" />
            <path d="M 435 120 L 580 105 L 620 215 L 540 265 L 445 235 Z" />
            <path d="M 465 280 L 595 290 L 635 425 L 545 535 L 470 430 Z" />
            <path d="M 635 125 L 885 140 L 925 275 L 815 360 L 655 315 Z" />
            <path d="M 765 420 L 895 435 L 915 535 L 795 545 Z" />
          </g>

          {/* Animated Curved Trajectories Connecting Waypoints */}
          {waypoints.slice(0, -1).map((a, idx) => {
            const b = waypoints[idx + 1];
            const segP = interpolate(
              progress * Math.max(1, waypoints.length - 1),
              [idx, idx + 1],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            const midX = (a.x + b.x) / 2;
            const midY = Math.min(a.y, b.y) - 95;
            return (
              <path
                key={`arc-${idx}`}
                d={`M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`}
                fill="none"
                stroke={`url(#${lineGrad})`}
                strokeWidth={4}
                strokeDasharray="1200"
                strokeDashoffset={(1200 * (1 - segP)).toFixed(1)}
                strokeLinecap="round"
              />
            );
          })}

          {/* Pulsing Geographic Coordinate Beacons */}
          {waypoints.map((wp, idx) => {
            const reached = idx <= activeIdx;
            const ripple = ((localF * 1.4 + idx * 14) % 36) / 36;
            return (
              <g key={`wp-${idx}`} transform={`translate(${wp.x}, ${wp.y})`}>
                {reached && (
                  <circle
                    r={12 + ripple * 34}
                    fill="none"
                    stroke={accentColor}
                    strokeWidth={2}
                    opacity={1 - ripple}
                  />
                )}
                <circle
                  r={reached ? 11 : 7}
                  fill={reached ? accentColor : CODERA_COLORS.metallicGray}
                  stroke="#FFFFFF"
                  strokeWidth={reached ? 2.5 : 1}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Synchronized Timeline Scrubber Bar */}
      <div
        style={{
          width: '88%',
          height: 10,
          borderRadius: 999,
          backgroundColor: hexToRgba(CODERA_COLORS.silver, 0.2),
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: `${(progress * 100).toFixed(2)}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${CODERA_COLORS.primaryTurquoise}, ${accentColor})`,
            boxShadow: `0 0 18px ${accentColor}`,
          }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. ExplodedTechAssembly — 3D-Perspective Hardware / Architecture Layer Assembly
 * ========================================================================== */
export interface ExplodedTechAssemblyProps {
  /** Number of translucent technical layers (3..5) */
  layers?: number;
  /** 'explode' separates layers; 'assemble' locks them into a unified core */
  mode?: 'explode' | 'assemble' | 'cycle';
  enterFrame?: number;
}

/**
 * Genuine 3D isometric exploded-view technical stack animation with spring physics,
 * vertical signal conduits, and specular rim reflections (zero decorative text).
 */
export const ExplodedTechAssembly: React.FC<ExplodedTechAssemblyProps> = ({
  layers = 4,
  mode = 'cycle',
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const localF = Math.max(0, frame - enterFrame);
  const safeDur = Math.max(2, durationInFrames - enterFrame);
  const enter = spring({ frame: localF, fps, config: STUDIO_DEFAULTS.spring.smooth });

  const rawT = interpolate(localF, [0, safeDur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const spreadFactor =
    mode === 'explode'
      ? Easing.out(Easing.cubic)(rawT)
      : mode === 'assemble'
        ? 1 - Easing.inOut(Easing.cubic)(rawT)
        : 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(rawT * Math.PI * 2));

  const count = Math.max(3, Math.min(5, layers));
  const spacing = 42 + spreadFactor * 68;
  const orbitY = Math.sin(localF / 34) * 9;

  return (
    <div
      style={{
        width: 780,
        height: 760,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: 1400,
        opacity: enter,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 420,
          height: 420,
          transformStyle: 'preserve-3d',
          transform: `rotateX(56deg) rotateZ(${(-38 + orbitY).toFixed(2)}deg)`,
        }}
      >
        {Array.from({ length: count }).map((_, idx) => {
          const zOffset = (idx - (count - 1) / 2) * spacing;
          const activePulse = Math.floor(localF / 30) % count === idx;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 34,
                background: activePulse
                  ? `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.36)}, ${hexToRgba(CODERA_COLORS.darkBackground, 0.88)})`
                  : `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24)}, ${hexToRgba('#031E26', 0.86)})`,
                border: `2.5px solid ${activePulse ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.42)}`,
                boxShadow: activePulse
                  ? `0 22px 48px rgba(1, 14, 18, 0.65), 0 0 36px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.38)}`
                  : '0 18px 36px rgba(1, 14, 18, 0.55)',
                transform: `translateZ(${zOffset.toFixed(1)}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {/* Precision internal circuit-trace SVG pattern */}
              <svg width="360" height="360" viewBox="0 0 360 360">
                <rect
                  x="28"
                  y="28"
                  width="304"
                  height="304"
                  rx="24"
                  fill="none"
                  stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.28)}
                  strokeWidth="2"
                  strokeDasharray="12 10"
                />
                <path
                  d="M 60 180 H 130 L 155 155 H 205 L 230 180 H 300 M 180 60 V 130 M 180 230 V 300"
                  fill="none"
                  stroke={activePulse ? '#FFFFFF' : CODERA_COLORS.brightTurquoise}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity={activePulse ? 0.92 : 0.48}
                />
                <circle
                  cx="180"
                  cy="180"
                  r={activePulse ? 34 : 26}
                  fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.42)}
                  stroke={CODERA_COLORS.brightTurquoise}
                  strokeWidth="3"
                />
                <circle cx="180" cy="180" r="10" fill="#FFFFFF" />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. KineticDataFlow — Physics-Driven Multi-Node Pipeline & Packet Routing
 * ========================================================================== */
export interface KineticDataFlowProps {
  /** Number of processing stages (3..5) */
  stages?: number;
  /** Layout topology */
  topology?: 'pipeline' | 'hub-spoke' | 'branch-merge';
  enterFrame?: number;
}

/**
 * Animated algorithmic data-flow visualization with spline conduits, traveling light packets,
 * and coordinated node pulses (zero decorative text clutter).
 */
export const KineticDataFlow: React.FC<KineticDataFlowProps> = ({
  stages = 4,
  topology = 'branch-merge',
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const flowGrad = `kdf-grad-${uid}`;

  const localF = Math.max(0, frame - enterFrame);
  const enter = spring({ frame: localF, fps, config: STUDIO_DEFAULTS.spring.smooth });

  const nodes =
    topology === 'pipeline'
      ? Array.from({ length: Math.max(3, Math.min(5, stages)) }).map((_, i, arr) => ({
          x: 130 + (i * 660) / Math.max(1, arr.length - 1),
          y: 260 + Math.sin(i * 1.4) * 55,
        }))
      : topology === 'hub-spoke'
        ? [
            { x: 460, y: 260 },
            { x: 180, y: 120 },
            { x: 740, y: 120 },
            { x: 180, y: 400 },
            { x: 740, y: 400 },
          ]
        : [
            { x: 130, y: 260 },
            { x: 370, y: 130 },
            { x: 370, y: 390 },
            { x: 610, y: 260 },
            { x: 810, y: 260 },
          ];

  const edges: Array<[number, number]> =
    topology === 'pipeline'
      ? nodes.slice(0, -1).map((_, i) => [i, i + 1])
      : topology === 'hub-spoke'
        ? [
            [0, 1],
            [0, 2],
            [0, 3],
            [0, 4],
          ]
        : [
            [0, 1],
            [0, 2],
            [1, 3],
            [2, 3],
            [3, 4],
          ];

  return (
    <div
      style={{
        width: 920,
        height: 520,
        opacity: enter,
        transform: `scale(${interpolate(enter, [0, 1], [0.88, 1]).toFixed(3)})`,
      }}
    >
      <svg width="920" height="520" viewBox="0 0 920 520">
        <defs>
          <linearGradient id={flowGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={CODERA_COLORS.primaryTurquoise} />
            <stop offset="50%" stopColor={CODERA_COLORS.brightTurquoise} />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {edges.map(([ai, bi], idx) => {
          const a = nodes[ai];
          const b = nodes[bi];
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          const t = (localF * 0.024 + idx * 0.21) % 1;
          // Quadratic interpolation for traveling energy packet
          const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
          const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;
          return (
            <g key={`e-${idx}`}>
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke={hexToRgba(CODERA_COLORS.silver, 0.28)}
                strokeWidth={3}
              />
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke={`url(#${flowGrad})`}
                strokeWidth={4}
                strokeDasharray="64 260"
                strokeDashoffset={(-localF * 4.5 - idx * 45).toFixed(1)}
                strokeLinecap="round"
              />
              <circle cx={px.toFixed(1)} cy={py.toFixed(1)} r={8} fill="#FFFFFF" />
              <circle cx={px.toFixed(1)} cy={py.toFixed(1)} r={16} fill={hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)} />
            </g>
          );
        })}

        {nodes.map((n, idx) => {
          const pulse = 0.5 + 0.5 * Math.sin(localF / 12 + idx * 1.3);
          return (
            <g key={`n-${idx}`} transform={`translate(${n.x}, ${n.y})`}>
              <circle
                r={36 + pulse * 6}
                fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24)}
                stroke={CODERA_COLORS.brightTurquoise}
                strokeWidth={3}
              />
              <polygon
                points="0,-16 14,-8 14,8 0,16 -14,8 -14,-8"
                fill="#042F39"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <circle r={5} fill={CODERA_COLORS.brightTurquoise} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 4. MorphingGeometryStage — Smooth Shape Morphing & Volumetric Depth Planes
 * ========================================================================== */
export interface MorphingGeometryStageProps {
  /** Number of vertices (6..12) for smooth star/polygon morphing */
  vertices?: number;
  enterFrame?: number;
}

/**
 * Smooth mathematical SVG shape morphing with multi-layer parallax depth rings
 * and dynamic CODERA turquoise/silver reflections (zero static images or text).
 */
export const MorphingGeometryStage: React.FC<MorphingGeometryStageProps> = ({
  vertices = 8,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const polyGrad = `morph-grad-${uid}`;

  const localF = Math.max(0, frame - enterFrame);
  const enter = spring({ frame: localF, fps, config: STUDIO_DEFAULTS.spring.smooth });

  const n = Math.max(6, Math.min(12, vertices));
  const morphPhase = 0.5 + 0.5 * Math.sin(localF / 28);
  const outerR = 205;
  const innerR = 115 + morphPhase * 78;

  const points: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = (i * Math.PI) / n + localF * 0.012;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = 320 + Math.cos(angle) * r;
    const y = 320 + Math.sin(angle) * r;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <div
      style={{
        width: 640,
        height: 640,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        transform: `scale(${interpolate(enter, [0, 1], [0.76, 1]).toFixed(3)})`,
      }}
    >
      <svg width="640" height="640" viewBox="0 0 640 640">
        <defs>
          <radialGradient id={polyGrad} cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor={CODERA_COLORS.brightTurquoise} stopOpacity="0.65" />
            <stop offset="65%" stopColor={CODERA_COLORS.primaryTurquoise} stopOpacity="0.28" />
            <stop offset="100%" stopColor={CODERA_COLORS.darkBackground} stopOpacity="0.88" />
          </radialGradient>
        </defs>

        <g transform={`rotate(${(-localF * 0.45).toFixed(1)} 320 320)`}>
          <circle
            cx="320"
            cy="320"
            r="278"
            fill="none"
            stroke={hexToRgba(CODERA_COLORS.silver, 0.25)}
            strokeWidth="2"
            strokeDasharray="16 14"
          />
        </g>

        <polygon
          points={points.join(' ')}
          fill={`url(#${polyGrad})`}
          stroke={CODERA_COLORS.brightTurquoise}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        <circle
          cx="320"
          cy="320"
          r={48 + morphPhase * 18}
          fill={hexToRgba('#042F39', 0.85)}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <circle cx="320" cy="320" r="14" fill={CODERA_COLORS.brightTurquoise} />
      </svg>
    </div>
  );
};
