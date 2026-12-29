import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { STUDIO_DEFAULTS } from '../brandTheme';

export interface CaptionWord {
  text: string;
  startSec: number;
  endSec: number;
  /** Optional flag for technical English terms so they render cleanly in `<bdi dir="ltr">` */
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
  /** Vertical placement Y from top in px (defaults to `1410` — bottom center, safely clear of Reels/Shorts UI above `y = 1560`) */
  top?: number;
  /** Font size in px (strictly 38–44px at 1080×1920, default `40`) */
  fontSize?: number;
  /** Cairo subtitle weight (`500` Medium or `600` SemiBold, default `600`) */
  fontWeight?: 500 | 600;
  /** Hide subtitles automatically once the closing CODERA logo animation starts */
  hideAfterFrame?: number;
}

const ASCII_TECH_RE = /^[A-Za-z0-9_./:\-+<>#()]+$/;

/**
 * CODERA Professional Minimal Subtitle System
 * - Bottom center, Cairo Medium (500) or SemiBold (600), 38–44px at 1080×1920, crisp white
 * - Maximum two short lines, center aligned, correct Arabic RTL shaping with `<bdi dir="ltr">` for English tech terms
 * - Subtle dark text-shadow for readability — ZERO large background box, ZERO bouncing words, ZERO excessive animations
 * - Stays visually secondary to the actual video content and respects Reels & YouTube Shorts safe areas
 */
export const CoderaCaptions: React.FC<CoderaCaptionsProps> = ({
  phrases,
  top = STUDIO_DEFAULTS.safeZones.captionY,
  fontSize = STUDIO_DEFAULTS.typography.captionSize,
  fontWeight = 600,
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

  const clampedSize = Math.max(38, Math.min(44, Math.round(fontSize)));
  const fadeSec = Math.max(0.05, Math.min(0.1, (activePhrase.endSec - activePhrase.startSec) * 0.12));

  const fadeIn = interpolate(
    currentSec,
    [activePhrase.startSec, activePhrase.startSec + fadeSec],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const fadeOut = interpolate(
    currentSec,
    [activePhrase.endSec - fadeSec, activePhrase.endSec],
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
        padding: '0 140px',
        pointerEvents: 'none',
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div
        style={{
          maxWidth: 800,
          textAlign: 'center',
          fontFamily: `'Cairo', 'IBM Plex Sans Arabic', sans-serif`,
          fontSize: clampedSize,
          fontWeight,
          lineHeight: 1.42,
          color: '#FFFFFF',
          textShadow:
            '0 2px 8px rgba(0, 0, 0, 0.92), 0 4px 18px rgba(2, 18, 24, 0.78), 0 0 2px rgba(0, 0, 0, 0.95)',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          unicodeBidi: 'plaintext',
        }}
      >
        {(() => {
          const runs: Array<{ text: string; isTech: boolean }> = [];
          for (const w of activePhrase.words) {
            const cleaned = w.text.trim().replace(/[.,!?،؛«»]/g, '');
            const isTech = w.isTechTerm ?? (cleaned.length > 0 && ASCII_TECH_RE.test(cleaned));
            const prev = runs[runs.length - 1];
            if (prev && prev.isTech === isTech) {
              prev.text = `${prev.text} ${w.text}`;
            } else {
              runs.push({ text: w.text, isTech });
            }
          }
          return runs.map((run, idx) => (
            <React.Fragment key={`${activePhrase.id}-r${idx}`}>
              {idx > 0 ? ' ' : ''}
              {run.isTech ? (
                <bdi dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                  {run.text}
                </bdi>
              ) : (
                run.text
              )}
            </React.Fragment>
          ));
        })()}
      </div>
    </div>
  );
};
