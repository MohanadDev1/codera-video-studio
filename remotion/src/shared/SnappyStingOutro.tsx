import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BRAND_THEME, CODERA_COLORS, STUDIO_DEFAULTS } from './brandTheme';
import { CameraRig } from './CameraRig';
import { CODERA_CONFIG, hexToRgba } from './studioConfig';

export interface SnappyStingOutroProps {
  /** Scale multiplier for the central CODERA emblem (default `1`) */
  logoScale?: number;
  /** Optional logo override (defaults to untouched original CODERA logo) */
  logoSrc?: string;
  /** Optional legacy closing CTA line (omitted in default `logo-only` mode per zero-text rules) */
  ctaText?: string;
  /** Optional legacy subtitle (omitted in default `logo-only` mode) */
  subText?: string;
  /** Presentation mode (`logo-only` is the permanent default — pure animated untouched CODERA logo, zero extra CTA text) */
  mode?: 'logo-only' | 'codera-cta' | 'luminous-float' | 'overlay' | 'full';
  /** Vertical center anchor in percent (default `48`) */
  anchorYPercent?: number;
  /** Optional custom closing SFX */
  soundSrc?: string;
  soundVolume?: number;
  muteSound?: boolean;
  enabled?: boolean;
}

/**
 * CODERA Official Brand Outro
 * Features a professional cinematic animation of the untouched original CODERA logo
 * with precision metallic-turquoise orbital rings. Default mode (`logo-only`) adds
 * zero generated CTA text to comply strictly with CODERA zero-on-screen-text rules.
 */
export const SnappyStingOutro: React.FC<SnappyStingOutroProps> = ({
  logoScale = 1,
  logoSrc = BRAND_THEME.assets.logoPath,
  ctaText,
  subText,
  mode = 'logo-only',
  anchorYPercent = 48,
  soundSrc,
  soundVolume = 0.28,
  muteSound = false,
  enabled = CODERA_CONFIG.brand.outroEnabled,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  if (!enabled) return null;

  const tSec = frame / Math.max(1, fps);
  const resolvedSoundSrc = soundSrc !== undefined ? soundSrc : BRAND_THEME.assets.techSfx.logoBloom;

  const logoPop = spring({
    frame,
    fps,
    config: STUDIO_DEFAULTS.spring.snappy,
  });

  const ctaPop = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.22)),
    fps,
    config: STUDIO_DEFAULTS.spring.smooth,
  });

  const badgeScale =
    interpolate(logoPop, [0, 1], [0.84, 1.0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * logoScale;

  const ringProgress = Easing.out(Easing.cubic)(
    interpolate(tSec, [0.02, 0.72], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const ctaTranslateY = interpolate(ctaPop, [0, 1], [28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scrimFade = Easing.out(Easing.cubic)(
    interpolate(tSec, [0, 0.25], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const soundDur = Math.min(durationInFrames, Math.max(1, Math.round(fps * 1.1)));
  const fadeOutFrames = Math.min(6, Math.max(2, Math.floor(soundDur * 0.2)));

  const audioNode =
    !muteSound && soundVolume > 0 && resolvedSoundSrc ? (
      <Sequence from={0} durationInFrames={soundDur}>
        <Audio
          src={resolvedSoundSrc}
          volume={(f) => {
            const fadeIn = Math.min(1, f / 2);
            const fadeOut =
              f >= soundDur - fadeOutFrames
                ? Math.max(0, (soundDur - f) / Math.max(1, fadeOutFrames))
                : 1;
            return soundVolume * fadeIn * fadeOut;
          }}
        />
      </Sequence>
    ) : null;

  const centerpiece = (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: 'absolute',
        left: '50%',
        top: `${anchorYPercent}%`,
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: 820,
      }}
    >
      {/* Emblem Stage with Precision Geometric Rings */}
      <div
        style={{
          position: 'relative',
          width: 420,
          height: 420,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${badgeScale.toFixed(4)})`,
          opacity: interpolate(logoPop, [0, 0.35, 1], [0.1, 0.95, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {/* Subtle controlled turquoise radial aura (never excessive glow) */}
        <div
          style={{
            position: 'absolute',
            width: 560,
            height: 560,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24)} 0%, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.1)} 42%, rgba(4, 47, 57, 0) 72%)`,
            pointerEvents: 'none',
          }}
        />

        {/* Expanding precision ring */}
        <div
          style={{
            position: 'absolute',
            width: 340,
            height: 340,
            borderRadius: '50%',
            border: `2px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.65)}`,
            transform: `scale(${(0.86 + ringProgress * 0.34).toFixed(4)})`,
            opacity: (1 - ringProgress) * 0.65,
            pointerEvents: 'none',
          }}
        />

        {/* Dual calibrated technical arcs */}
        <svg
          width="420"
          height="420"
          viewBox="0 0 420 420"
          style={{ position: 'absolute', pointerEvents: 'none' }}
        >
          <circle
            cx="210"
            cy="210"
            r="192"
            fill="none"
            stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.42)}
            strokeWidth="1.8"
            strokeDasharray="24 14"
            strokeDashoffset={-tSec * 64}
          />
          <circle
            cx="210"
            cy="210"
            r="174"
            fill="none"
            stroke={hexToRgba(CODERA_COLORS.silver, 0.34)}
            strokeWidth="1.2"
            strokeDasharray="10 12"
            strokeDashoffset={tSec * 46}
          />
        </svg>

        {/* Original unmodified CODERA logo cleanly framed in circular medallion */}
        <div
          style={{
            width: 296,
            height: 296,
            borderRadius: '50%',
            overflow: 'hidden',
            border: `3px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.85)}`,
            boxShadow: `0 20px 56px rgba(2, 18, 24, 0.72), 0 0 0 6px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.26)}`,
            backgroundColor: CODERA_COLORS.offWhite,
          }}
        >
          <Img
            src={logoSrc}
            alt="CODERA"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scale(1.1)',
              display: 'block',
            }}
          />
        </div>
      </div>

      {/* Optional legacy CTA block (disabled in default `logo-only` mode per zero-text rules) */}
      {mode !== 'logo-only' && (ctaText || subText) && (
        <div
          style={{
            marginTop: 42,
            transform: `translateY(${ctaTranslateY.toFixed(2)}px)`,
            opacity: ctaPop,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {ctaText && (
            <div
              style={{
                padding: '18px 54px',
                borderRadius: 18,
                background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise} 0%, ${CODERA_COLORS.darkTurquoise} 100%)`,
                border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.75)}`,
                boxShadow: `0 14px 36px ${hexToRgba('#011218', 0.55)}`,
              }}
            >
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 52,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                  letterSpacing: '0.01em',
                  display: 'block',
                  lineHeight: 1.2,
                }}
              >
                {ctaText}
              </span>
            </div>
          )}

          {subText && (
            <div
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 26,
                fontWeight: 500,
                color: CODERA_COLORS.lightSilver,
                opacity: 0.9,
                textAlign: 'center',
              }}
            >
              {subText}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (mode === 'luminous-float' || mode === 'overlay') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 60 }}>
        <AbsoluteFill
          style={{
            opacity: scrimFade,
            background: `radial-gradient(ellipse at 50% ${anchorYPercent}%, ${hexToRgba(CODERA_COLORS.darkBackground, 0.92)} 0%, ${hexToRgba('#021B22', 0.96)} 100%)`,
          }}
        />
        {audioNode}
        {centerpiece}
      </AbsoluteFill>
    );
  }

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.03} tiltStrength={0.45}>
      {audioNode}
      {centerpiece}
    </CameraRig>
  );
};
