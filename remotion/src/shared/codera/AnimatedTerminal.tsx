import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface TerminalEntry {
  kind: 'command' | 'output' | 'success' | 'info' | 'json';
  text: string;
  /** Frame when this entry begins appearing (relative to terminal startFrame) */
  atFrame: number;
  /** Typing speed in chars per frame for `command` entries (default `2.2`) */
  charsPerFrame?: number;
}

export interface AnimatedTerminalProps {
  title?: string;
  prompt?: string;
  entries: TerminalEntry[];
  startFrame?: number;
  width?: number;
  fontSize?: number;
}

/**
 * CODERA Animated Terminal Interface
 * Simulates real CLI execution, HTTP curl calls, and structured server responses with crisp monospace rendering.
 */
export const AnimatedTerminal: React.FC<AnimatedTerminalProps> = ({
  title = 'codera-cli — bash',
  prompt = '$',
  entries,
  startFrame = 0,
  width = 900,
  fontSize = 22,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  const shellPop = spring({
    frame: f,
    fps,
    config: STUDIO_DEFAULTS.spring.smooth,
  });

  const cursorBlink = Math.floor(f / 10) % 2 === 0 ? 1 : 0;

  return (
    <div
      dir="ltr"
      style={{
        width,
        margin: '0 auto',
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: '#021920',
        border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.5)}`,
        boxShadow: `0 22px 54px ${hexToRgba('#010E12', 0.65)}`,
        transform: `translateY(${interpolate(shellPop, [0, 1], [22, 0]).toFixed(2)}px)`,
        opacity: interpolate(shellPop, [0, 0.3, 1], [0.35, 0.96, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 22px',
          backgroundColor: '#042731',
          borderBottom: `1px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.12)}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: CODERA_COLORS.metallicGray }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: CODERA_COLORS.primaryTurquoise }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: CODERA_COLORS.brightTurquoise }} />
        </div>
        <span
          style={{
            fontFamily: STUDIO_DEFAULTS.typography.codeFont,
            fontSize: 18,
            color: CODERA_COLORS.silver,
            fontWeight: 600,
          }}
        >
          {title}
        </span>
        <div style={{ width: 42 }} />
      </div>

      {/* Terminal Output */}
      <div
        style={{
          padding: '22px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          minHeight: 240,
          fontFamily: STUDIO_DEFAULTS.typography.codeFont,
          fontSize,
          lineHeight: 1.55,
        }}
      >
        {entries.map((entry, idx) => {
          if (f < entry.atFrame) return null;
          const localF = f - entry.atFrame;

          if (entry.kind === 'command') {
            const speed = entry.charsPerFrame ?? 2.4;
            const visibleCount = Math.min(entry.text.length, Math.max(1, Math.floor(localF * speed)));
            const isTyping = visibleCount < entry.text.length;
            const shown = entry.text.slice(0, visibleCount);
            return (
              <div key={idx} style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <span style={{ color: CODERA_COLORS.brightTurquoise, fontWeight: 700 }}>{prompt}</span>
                <span style={{ color: CODERA_COLORS.offWhite }}>
                  {shown}
                  {isTyping && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: 11,
                        height: fontSize,
                        backgroundColor: CODERA_COLORS.brightTurquoise,
                        marginLeft: 4,
                        verticalAlign: 'middle',
                        opacity: cursorBlink,
                      }}
                    />
                  )}
                </span>
              </div>
            );
          }

          const lineIn = interpolate(localF, [0, 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const color =
            entry.kind === 'success'
              ? CODERA_COLORS.statusSuccess
              : entry.kind === 'info'
                ? CODERA_COLORS.brightTurquoise
                : entry.kind === 'json'
                  ? CODERA_COLORS.lightSilver
                  : CODERA_COLORS.silver;

          return (
            <pre
              key={idx}
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: entry.kind === 'json' ? fontSize - 1 : fontSize,
                color,
                opacity: lineIn,
                transform: `translateY(${interpolate(lineIn, [0, 1], [8, 0]).toFixed(1)}px)`,
                whiteSpace: 'pre-wrap',
                paddingLeft: entry.kind === 'json' ? 14 : 0,
                borderLeft:
                  entry.kind === 'json'
                    ? `2px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.55)}`
                    : undefined,
              }}
            >
              {entry.text}
            </pre>
          );
        })}
      </div>
    </div>
  );
};
