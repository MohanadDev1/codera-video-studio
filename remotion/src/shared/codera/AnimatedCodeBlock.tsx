import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface CodeToken {
  text: string;
  kind?: 'plain' | 'keyword' | 'string' | 'fn' | 'number' | 'comment' | 'key' | 'punctuation';
}

export interface CodeLine {
  tokens: CodeToken[];
  /** Optional Arabic side-badge explaining this specific line when highlighted */
  annotationAr?: string;
}

export interface AnimatedCodeBlockProps {
  filename: string;
  language?: string;
  lines: CodeLine[];
  /** Reveal speed in frames per line (default `6`) */
  framesPerLine?: number;
  /** 1-based line numbers currently spotlighted */
  highlightLines?: number[];
  /** Start frame offset inside current scene */
  startFrame?: number;
  width?: number;
  fontSize?: number;
}

// Strict CODERA Syntax Palette (Turquoise, Bright Turquoise, Silver, Off-White, Amber — ZERO Purple!)
const TOKEN_COLORS: Record<NonNullable<CodeToken['kind']>, string> = {
  plain: CODERA_COLORS.offWhite,
  keyword: CODERA_COLORS.brightTurquoise,
  string: '#7BE8D8',
  fn: '#5CE6E6',
  number: '#F5C451',
  comment: CODERA_COLORS.metallicGray,
  key: CODERA_COLORS.lightSilver,
  punctuation: CODERA_COLORS.silver,
};

/**
 * CODERA Animated Code Editor Component
 * Renders crisp LTR source code with CODERA syntax colors, progressive line entry,
 * active line spotlighting, and optional Arabic callout pill.
 */
export const AnimatedCodeBlock: React.FC<AnimatedCodeBlockProps> = ({
  filename,
  language = 'TypeScript',
  lines,
  framesPerLine = 5,
  highlightLines = [],
  startFrame = 0,
  width = 900,
  fontSize = 23,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - startFrame);

  const cardEnter = spring({
    frame: f,
    fps,
    config: STUDIO_DEFAULTS.spring.smooth,
  });

  const hasHighlights = highlightLines.length > 0;
  const activeAnnotation = lines.find(
    (ln, idx) => ln.annotationAr && highlightLines.includes(idx + 1)
  )?.annotationAr;

  return (
    <div
      style={{
        width,
        margin: '0 auto',
        transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0]).toFixed(2)}px) scale(${interpolate(cardEnter, [0, 1], [0.96, 1]).toFixed(4)})`,
        opacity: interpolate(cardEnter, [0, 0.3, 1], [0.3, 0.95, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {/* Editor Window Shell */}
      <div
        dir="ltr"
        style={{
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: '#021E26',
          border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.45)}`,
          boxShadow: `0 24px 60px ${hexToRgba('#010E12', 0.68)}`,
        }}
      >
        {/* Titlebar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            backgroundColor: '#042A34',
            borderBottom: `1px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.12)}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444', opacity: 0.8 }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B', opacity: 0.8 }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: CODERA_COLORS.primaryTurquoise }} />
            <span
              style={{
                marginLeft: 14,
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 19,
                fontWeight: 600,
                color: CODERA_COLORS.lightSilver,
              }}
            >
              {filename}
            </span>
          </div>
          <span
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 16,
              fontWeight: 700,
              color: CODERA_COLORS.brightTurquoise,
              padding: '4px 12px',
              borderRadius: 8,
              backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.18),
              border: `1px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)}`,
            }}
          >
            {language}
          </span>
        </div>

        {/* Code Body */}
        <div style={{ padding: '22px 0' }}>
          {lines.map((line, idx) => {
            const lineNum = idx + 1;
            const lineDelay = idx * framesPerLine;
            const lineProgress = spring({
              frame: Math.max(0, f - lineDelay),
              fps,
              config: { damping: 20, stiffness: 210, mass: 0.65 },
            });
            const isHighlighted = highlightLines.includes(lineNum);
            const dimFactor = hasHighlights && !isHighlighted ? 0.44 : 1;

            return (
              <div
                key={lineNum}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  padding: '6px 26px',
                  backgroundColor: isHighlighted
                    ? hexToRgba(CODERA_COLORS.primaryTurquoise, 0.18)
                    : 'transparent',
                  borderLeft: isHighlighted
                    ? `4px solid ${CODERA_COLORS.brightTurquoise}`
                    : '4px solid transparent',
                  opacity: lineProgress * dimFactor,
                  transform: `translateX(${interpolate(lineProgress, [0, 1], [-16, 0]).toFixed(2)}px)`,
                }}
              >
                <span
                  style={{
                    width: 42,
                    flexShrink: 0,
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: fontSize - 3,
                    color: isHighlighted ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.metallicGray,
                    userSelect: 'none',
                  }}
                >
                  {lineNum}
                </span>
                <pre
                  style={{
                    margin: 0,
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize,
                    lineHeight: 1.55,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {line.tokens.map((tok, tIdx) => (
                    <span key={tIdx} style={{ color: TOKEN_COLORS[tok.kind ?? 'plain'] }}>
                      {tok.text}
                    </span>
                  ))}
                </pre>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Arabic Line Explanation Callout */}
      {activeAnnotation && (
        <div
          dir="rtl"
          lang="ar"
          style={{
            marginTop: 18,
            padding: '14px 24px',
            borderRadius: 16,
            backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: CODERA_COLORS.brightTurquoise,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 25,
              fontWeight: 600,
              color: CODERA_COLORS.offWhite,
            }}
          >
            {activeAnnotation}
          </span>
        </div>
      )}
    </div>
  );
};
