import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface CaptionWord {
  text: string;
  startSec: number;
  endSec: number;
  /** Optional flag for technical English terms so they render in clean monospace `<bdi dir="ltr">` */
  isTechTerm?: boolean;
}

export interface CaptionPhrase {
  id: string;
  startSec: number;
  endSec: number;
  words: CaptionWord[];
}

export interface CoderaCaptionsProps {
  phrases: CaptionPhrase[];
  /** Vertical placement Y from top in px (defaults to `1370` — cleanly keeps 1–2 line captions above `y = 1560` bottom safe zone!) */
  top?: number;
  /** Hide captions automatically once outro starts */
  hideAfterFrame?: number;
}

const ASCII_TECH_RE = /^[A-Za-z0-9_./:\-+<>#()]+$/;

/**
 * CODERA Animated Word-by-Word Arabic RTL Captions
 * - Proper Arabic RTL text flow with automatic `<bdi dir="ltr">` isolation for English technical terms (API, JSON, HTTP, SQL...)
 * - Zero reversed text, zero disconnected Arabic letters, zero caption overlap
 * - Anchored strictly inside Instagram Reels / TikTok / YouTube Shorts safe zone (`top=1370`, `maxWidth=772`, clear of `y >= 1560` bottom UI even on 2-line wraps)
 */
export const CoderaCaptions: React.FC<CoderaCaptionsProps> = ({
  phrases,
  top = STUDIO_DEFAULTS.safeZones.captionY,
  hideAfterFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (hideAfterFrame !== undefined && frame >= hideAfterFrame) {
    return null;
  }

  const currentSec = frame / Math.max(1, fps);
  const activePhrase = phrases.find((p) => currentSec >= p.startSec && currentSec < p.endSec);
  if (!activePhrase) return null;

  const phraseFrame = Math.max(0, Math.round((currentSec - activePhrase.startSec) * fps));
  const phraseEnter = spring({
    frame: phraseFrame,
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.55 },
  });

  const fadeOutSec = Math.max(0.08, Math.min(0.18, (activePhrase.endSec - activePhrase.startSec) * 0.15));
  const phraseExit = interpolate(
    currentSec,
    [activePhrase.endSec - fadeOutSec, activePhrase.endSec],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        zIndex: 55,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 154px',
        pointerEvents: 'none',
        opacity: Math.min(phraseEnter, phraseExit),
        transform: `translateY(${interpolate(phraseEnter, [0, 1], [14, 0]).toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 772,
          padding: '14px 26px',
          borderRadius: 20,
          backgroundColor: hexToRgba('#021B22', 0.88),
          border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.52)}`,
          boxShadow: `0 14px 36px ${hexToRgba('#010E12', 0.65)}`,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px 12px',
          textAlign: 'center',
        }}
      >
        {activePhrase.words.map((w, idx) => {
          const isCurrent = currentSec >= w.startSec && currentSec <= w.endSec;
          const isSpoken = currentSec > w.endSec;
          const isTech = w.isTechTerm ?? ASCII_TECH_RE.test(w.text.trim());
          const wordFrame = Math.max(0, Math.round((currentSec - w.startSec) * fps));
          const pop = isCurrent
            ? spring({ frame: wordFrame, fps, config: { damping: 14, stiffness: 290, mass: 0.5 } })
            : 0;
          const scale = isCurrent ? 1 + pop * 0.06 : 1;

          return (
            <bdi
              key={`${activePhrase.id}-${idx}`}
              dir={isTech ? 'ltr' : 'rtl'}
              style={{
                display: 'inline-block',
                fontFamily: isTech
                  ? STUDIO_DEFAULTS.typography.codeFont
                  : STUDIO_DEFAULTS.typography.displayFont,
                fontSize: isTech ? 32 : 36,
                fontWeight: isCurrent ? 800 : 700,
                lineHeight: 1.35,
                padding: isCurrent ? '2px 10px' : '2px 4px',
                borderRadius: 10,
                backgroundColor: isCurrent
                  ? hexToRgba(CODERA_COLORS.primaryTurquoise, 0.32)
                  : 'transparent',
                color: isCurrent
                  ? CODERA_COLORS.brightTurquoise
                  : isSpoken
                    ? CODERA_COLORS.offWhite
                    : CODERA_COLORS.lightSilver,
                transform: `scale(${scale.toFixed(3)})`,
                transition: 'color 80ms linear',
              }}
            >
              {w.text}
            </bdi>
          );
        })}
      </div>
    </div>
  );
};
