import React, { useId } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface ArchNode {
  id: string;
  labelAr: string;
  sublabelEn: string;
  /** Icon badge glyph or ReactNode */
  icon: React.ReactNode;
  accent?: string;
}

export interface PacketFlowStep {
  fromIndex: number;
  toIndex: number;
  label: string;
  startFrame: number;
  durationFrames: number;
  color?: string;
}

export interface ArchitectureDiagramProps {
  nodes: ArchNode[];
  flows: PacketFlowStep[];
  /** Vertical layout works naturally for 9:16 Reels/Shorts */
  layout?: 'vertical' | 'horizontal';
  startFrame?: number;
}

/**
 * CODERA Animated Architecture & Request/Response Flow Diagram
 * Built for explaining APIs, microservices, databases, queues, and AI pipelines visually.
 */
export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  nodes,
  flows,
  layout = 'vertical',
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = Math.max(0, frame - startFrame);

  if (layout === 'vertical') {
    const svgW = 860;
    const nodeH = 148;
    const gapY = 128;
    const padTop = 24;
    const totalH = padTop * 2 + nodes.length * nodeH + Math.max(0, nodes.length - 1) * gapY;
    const centerX = svgW / 2;

    const getNodeCenterY = (index: number) => padTop + index * (nodeH + gapY) + nodeH / 2;

    return (
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: 'relative',
          width: svgW,
          height: totalH,
          margin: '0 auto',
        }}
      >
        {/* Base Connection Rails (behind node cards) */}
        <svg
          width={svgW}
          height={totalH}
          viewBox={`0 0 ${svgW} ${totalH}`}
          style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={`rail-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={CODERA_COLORS.primaryTurquoise} stopOpacity="0.8" />
              <stop offset="100%" stopColor={CODERA_COLORS.brightTurquoise} stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Base Rails Between Consecutive Nodes */}
          {nodes.slice(0, -1).map((_, idx) => {
            const y1 = padTop + idx * (nodeH + gapY) + nodeH;
            const y2 = padTop + (idx + 1) * (nodeH + gapY);
            const railReveal = interpolate(f, [idx * 8 + 4, idx * 8 + 20], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <g key={`rail-${idx}`}>
                {/* Outbound rail (right lane) */}
                <line
                  x1={centerX + 54}
                  y1={y1}
                  x2={centerX + 54}
                  y2={y1 + (y2 - y1) * railReveal}
                  stroke={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.42)}
                  strokeWidth={3}
                  strokeDasharray="8 8"
                />
                {/* Return rail (left lane) */}
                <line
                  x1={centerX - 54}
                  y1={y1}
                  x2={centerX - 54}
                  y2={y1 + (y2 - y1) * railReveal}
                  stroke={hexToRgba(CODERA_COLORS.silver, 0.34)}
                  strokeWidth={3}
                  strokeDasharray="8 8"
                />
              </g>
            );
          })}
        </svg>

        {/* Animated Data Packets Overlay (strictly above node cards, traveling cleanly inside gap corridor) */}
        <svg
          width={svgW}
          height={totalH}
          viewBox={`0 0 ${svgW} ${totalH}`}
          style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none', overflow: 'visible' }}
        >
          {flows.map((flow, idx) => {
            if (f < flow.startFrame || f > flow.startFrame + flow.durationFrames + 12) return null;
            const rawT = (f - flow.startFrame) / Math.max(1, flow.durationFrames);
            const t = Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, rawT)));
            const isForward = flow.toIndex > flow.fromIndex;
            const laneX = isForward ? centerX + 54 : centerX - 54;
            const yStart =
              getNodeCenterY(flow.fromIndex) + (isForward ? nodeH / 2 + 24 : -(nodeH / 2 + 24));
            const yEnd =
              getNodeCenterY(flow.toIndex) + (isForward ? -(nodeH / 2 + 24) : nodeH / 2 + 24);
            const py = yStart + (yEnd - yStart) * t;
            const packetColor = flow.color ?? (isForward ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.statusSuccess);
            const fade =
              interpolate(rawT, [0, 0.14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
              interpolate(f, [flow.startFrame + flow.durationFrames, flow.startFrame + flow.durationFrames + 10], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });

            const pillX = isForward ? laneX + 24 : laneX - 244;

            return (
              <g key={`flow-${idx}`} opacity={fade}>
                <circle cx={laneX} cy={py} r={16} fill={hexToRgba(packetColor, 0.28)} />
                <circle cx={laneX} cy={py} r={8.5} fill={packetColor} />
                <rect
                  x={pillX}
                  y={py - 21}
                  width={220}
                  height={42}
                  rx={11}
                  fill="#022029"
                  stroke={packetColor}
                  strokeWidth={1.8}
                />
                <text
                  x={pillX + 110}
                  y={py + 6}
                  textAnchor="middle"
                  fill={CODERA_COLORS.offWhite}
                  fontFamily={STUDIO_DEFAULTS.typography.codeFont}
                  fontSize="17"
                  fontWeight="700"
                >
                  {flow.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Architecture Node Cards */}
        {nodes.map((node, idx) => {
          const top = padTop + idx * (nodeH + gapY);
          const nodeIn = spring({
            frame: Math.max(0, f - idx * 7),
            fps,
            config: STUDIO_DEFAULTS.spring.snappy,
          });

          const isActive = flows.some(
            (fl) =>
              f >= fl.startFrame &&
              f <= fl.startFrame + fl.durationFrames + 8 &&
              (fl.fromIndex === idx || fl.toIndex === idx)
          );
          const accent = node.accent ?? CODERA_COLORS.primaryTurquoise;

          return (
            <div
              key={node.id}
              style={{
                position: 'absolute',
                zIndex: 3,
                top,
                left: 110,
                width: 640,
                height: nodeH,
                borderRadius: 24,
                padding: '0 30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: isActive
                  ? `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.surfaceElevated, 0.96)}, ${hexToRgba(CODERA_COLORS.surfaceDark, 0.96)})`
                  : hexToRgba(CODERA_COLORS.surfaceDark, 0.9),
                border: `2px solid ${isActive ? CODERA_COLORS.brightTurquoise : hexToRgba(accent, 0.45)}`,
                boxShadow: isActive
                  ? `0 18px 42px ${hexToRgba('#011218', 0.65)}, 0 0 0 4px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.16)}`
                  : `0 14px 32px ${hexToRgba('#011218', 0.45)}`,
                transform: `scale(${interpolate(nodeIn, [0, 1], [0.9, 1]).toFixed(4)})`,
                opacity: nodeIn,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                <div
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 20,
                    backgroundColor: hexToRgba(accent, 0.2),
                    border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: CODERA_COLORS.brightTurquoise,
                    flexShrink: 0,
                  }}
                >
                  {node.icon}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                      fontSize: 34,
                      fontWeight: 800,
                      color: CODERA_COLORS.offWhite,
                      lineHeight: 1.2,
                    }}
                  >
                    {node.labelAr}
                  </span>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 20,
                      fontWeight: 600,
                      color: CODERA_COLORS.brightTurquoise,
                      textAlign: 'right',
                    }}
                  >
                    {node.sublabelEn}
                  </span>
                </div>
              </div>

              {/* Status Indicator Dot */}
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: isActive ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.metallicGray,
                  boxShadow: isActive ? `0 0 14px ${CODERA_COLORS.brightTurquoise}` : 'none',
                }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  // Compact horizontal strip mode (for 16:9 or inline diagrams)
  return (
    <div
      dir="ltr"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        width: '100%',
      }}
    >
      {nodes.map((node, idx) => {
        const nodeIn = spring({
          frame: Math.max(0, f - idx * 6),
          fps,
          config: STUDIO_DEFAULTS.spring.snappy,
        });
        return (
          <React.Fragment key={node.id}>
            <div
              style={{
                width: 240,
                padding: '22px 18px',
                borderRadius: 20,
                backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
                border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.55)}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                opacity: nodeIn,
                transform: `scale(${interpolate(nodeIn, [0, 1], [0.9, 1]).toFixed(4)})`,
              }}
            >
              <div style={{ color: CODERA_COLORS.brightTurquoise }}>{node.icon}</div>
              <div
                dir="rtl"
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 24,
                  fontWeight: 700,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                {node.labelAr}
              </div>
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 16,
                  color: CODERA_COLORS.silver,
                }}
              >
                {node.sublabelEn}
              </div>
            </div>
            {idx < nodes.length - 1 && (
              <div
                style={{
                  width: 36,
                  height: 3,
                  backgroundColor: CODERA_COLORS.brightTurquoise,
                  borderRadius: 99,
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
