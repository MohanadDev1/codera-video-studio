import React, { useId } from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CODERA_COLORS, STUDIO_DEFAULTS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';

export interface CursorWaypoint {
  /** Frame relative to this component's sequence start */
  frame: number;
  /** X coordinate in percent (0..100) inside the viewport */
  xPct: number;
  /** Y coordinate in percent (0..100) inside the viewport */
  yPct: number;
  /** Trigger realistic click ripple at this waypoint */
  click?: boolean;
}

export interface HighlightRect {
  /** Left % (0..100) */
  xPct: number;
  /** Top % (0..100) */
  yPct: number;
  /** Width % (0..100) */
  wPct: number;
  /** Height % (0..100) */
  hPct: number;
  startFrame?: number;
  endFrame?: number;
}

export interface RealisticWebShowcaseProps {
  /** Authentic captured screenshot path (e.g. `staticFile('inputs/<slug>/screenshots/github.png')`) */
  screenshotSrc: string;
  /** Optional authentic official brand logo image (never recolored or distorted) */
  brandLogoSrc?: string;
  /** Presentation framing */
  presentation?: 'desktop' | 'phone' | 'fullscreen';
  /** Smooth camera zoom start -> end */
  zoomFrom?: number;
  zoomTo?: number;
  /** Zoom focal point in percent (default center 50, 50) */
  focusXPct?: number;
  focusYPct?: number;
  /** Smooth vertical page scroll in pixels (for full-page authentic captures) */
  scrollFromPx?: number;
  scrollToPx?: number;
  /** Optional 3D perspective tilt in degrees */
  rotateYDeg?: number;
  rotateXDeg?: number;
  /** Optional subtle highlight box calling attention to an authentic UI area (zero fake text) */
  highlight?: HighlightRect;
  /** Optional realistic cursor interaction waypoints */
  cursorPath?: readonly CursorWaypoint[];
  /** Optional dim scrim around highlight (0..0.55) */
  spotlightDim?: number;
  enterFrame?: number;
}

/**
 * CODERA Realistic Website & Application Demonstration Stage
 * - Preserves authentic third-party website colors, typography, logos, and real interface details
 * - Supports cinematic zooms, smooth scrolling, 3D device framing, subtle UI highlights, and realistic cursor clicks
 * - ZERO generated decorative text or fabricated UI overlays
 */
export const RealisticWebShowcase: React.FC<RealisticWebShowcaseProps> = ({
  screenshotSrc,
  brandLogoSrc,
  presentation = 'desktop',
  zoomFrom = 1.0,
  zoomTo = 1.14,
  focusXPct = 50,
  focusYPct = 38,
  scrollFromPx = 0,
  scrollToPx = 0,
  rotateYDeg = 0,
  rotateXDeg = 0,
  highlight,
  cursorPath,
  spotlightDim = 0.28,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const maskId = `codera-spot-${uid}`;

  const localF = Math.max(0, frame - enterFrame);
  const safeDur = Math.max(2, durationInFrames - enterFrame);

  const enter = spring({
    frame: localF,
    fps,
    config: STUDIO_DEFAULTS.spring.smooth,
  });

  const progress = Easing.inOut(Easing.cubic)(
    interpolate(localF, [0, safeDur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );

  const zoom = zoomFrom + (zoomTo - zoomFrom) * progress;
  const scrollY = scrollFromPx + (scrollToPx - scrollFromPx) * progress;

  // Compute cursor position & click ripple if waypoints provided
  let cursorX: number | null = null;
  let cursorY: number | null = null;
  let clickRipple = 0;

  if (cursorPath && cursorPath.length > 0) {
    const first = cursorPath[0];
    const last = cursorPath[cursorPath.length - 1];
    if (localF <= first.frame) {
      cursorX = first.xPct;
      cursorY = first.yPct;
    } else if (localF >= last.frame) {
      cursorX = last.xPct;
      cursorY = last.yPct;
    } else {
      for (let i = 0; i < cursorPath.length - 1; i++) {
        const a = cursorPath[i];
        const b = cursorPath[i + 1];
        if (localF >= a.frame && localF <= b.frame) {
          const u = Easing.inOut(Easing.cubic)(
            (localF - a.frame) / Math.max(1, b.frame - a.frame)
          );
          cursorX = a.xPct + (b.xPct - a.xPct) * u;
          cursorY = a.yPct + (b.yPct - a.yPct) * u;
          break;
        }
      }
    }
    for (const wp of cursorPath) {
      if (wp.click && localF >= wp.frame && localF <= wp.frame + Math.round(fps * 0.45)) {
        clickRipple = (localF - wp.frame) / Math.max(1, Math.round(fps * 0.45));
      }
    }
  }

  // Highlight opacity envelope
  let hlOpacity = 0;
  if (highlight) {
    const hs = highlight.startFrame ?? 12;
    const he = highlight.endFrame ?? safeDur;
    const fadeIn = interpolate(localF, [hs, hs + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const fadeOut = interpolate(localF, [he - 10, he], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    hlOpacity = Math.min(fadeIn, fadeOut);
  }

  const viewportContent = (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#0A0F14',
      }}
    >
      {/* Authentic Unaltered Screenshot with Smooth Zoom & Vertical Scroll */}
      <div
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: `${focusXPct}% ${focusYPct}%`,
          transform: `scale(${zoom.toFixed(4)})`,
        }}
      >
        <Img
          src={screenshotSrc}
          style={{
            width: '100%',
            height: scrollToPx !== scrollFromPx ? 'auto' : '100%',
            minHeight: '100%',
            objectFit: scrollToPx !== scrollFromPx ? 'cover' : 'cover',
            objectPosition: 'top center',
            transform: `translateY(${(-scrollY).toFixed(2)}px)`,
            display: 'block',
          }}
        />
      </div>

      {/* Subtle Spotlight Cutout Highlight (No Fake Text) */}
      {highlight && hlOpacity > 0.01 && (
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: hlOpacity }}
        >
          <defs>
            <mask id={maskId}>
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <rect
                x={highlight.xPct}
                y={highlight.yPct}
                width={highlight.wPct}
                height={highlight.hPct}
                rx="1.8"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill={`rgba(2, 18, 24, ${spotlightDim})`}
            mask={`url(#${maskId})`}
          />
          <rect
            x={highlight.xPct}
            y={highlight.yPct}
            width={highlight.wPct}
            height={highlight.hPct}
            rx="1.8"
            fill="none"
            stroke={CODERA_COLORS.brightTurquoise}
            strokeWidth="0.6"
          />
        </svg>
      )}

      {/* Realistic Pointer Cursor & Click Ripple */}
      {cursorX !== null && cursorY !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${cursorX.toFixed(2)}%`,
            top: `${cursorY.toFixed(2)}%`,
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          {clickRipple > 0 && (
            <div
              style={{
                position: 'absolute',
                left: -26,
                top: -26,
                width: 52,
                height: 52,
                borderRadius: '50%',
                border: `3px solid ${CODERA_COLORS.brightTurquoise}`,
                transform: `scale(${(0.35 + clickRipple * 1.15).toFixed(3)})`,
                opacity: 1 - clickRipple,
              }}
            />
          )}
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            style={{ filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.55))' }}
          >
            <path
              d="M4 2 L4 19 L9.2 14.5 L12.5 21.2 L15.2 19.9 L11.9 13.3 L18.5 13.3 Z"
              fill="#FFFFFF"
              stroke="#0A0F14"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );

  const logoBadge = brandLogoSrc ? (
    <div
      style={{
        position: 'absolute',
        top: presentation === 'fullscreen' ? 230 : -38,
        right: presentation === 'fullscreen' ? 64 : 28,
        zIndex: 25,
        width: 84,
        height: 84,
        borderRadius: 22,
        padding: 12,
        backgroundColor: '#FFFFFF',
        border: `2px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.85)}`,
        boxShadow: '0 14px 36px rgba(2, 18, 24, 0.48)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        transform: `scale(${interpolate(enter, [0, 1], [0.78, 1]).toFixed(3)})`,
      }}
    >
      <Img
        src={brandLogoSrc}
        style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
      />
    </div>
  ) : null;

  if (presentation === 'fullscreen') {
    return (
      <AbsoluteFill style={{ opacity: enter }}>
        {viewportContent}
        {logoBadge}
      </AbsoluteFill>
    );
  }

  const isPhone = presentation === 'phone';
  const frameW = isPhone ? 520 : 880;
  const frameH = isPhone ? 1020 : 620;
  const radius = isPhone ? 48 : 24;

  return (
    <div
      style={{
        perspective: 1400,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [34, 0]).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: frameW,
          height: frameH,
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotateYDeg}deg) rotateX(${rotateXDeg}deg)`,
        }}
      >
        {logoBadge}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: radius,
            padding: isPhone ? 14 : 12,
            background: `linear-gradient(155deg, ${CODERA_COLORS.silver}, ${CODERA_COLORS.surfaceDark})`,
            border: `2px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.45)}`,
            boxShadow: '0 32px 76px rgba(1, 14, 18, 0.72)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Minimal realistic browser chrome dots for desktop frames (zero fake URL text) */}
          {!isPhone && (
            <div
              dir="ltr"
              style={{
                height: 28,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                backgroundColor: '#121820',
                borderRadius: '14px 14px 0 0',
                flexShrink: 0,
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#EF4444' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
              <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#22C59E' }} />
            </div>
          )}

          <div
            style={{
              flex: 1,
              width: '100%',
              borderRadius: isPhone ? radius - 10 : '0 0 14px 14px',
              overflow: 'hidden',
            }}
          >
            {viewportContent}
          </div>
        </div>
      </div>
    </div>
  );
};
