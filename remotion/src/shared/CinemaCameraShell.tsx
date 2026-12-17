import React, { useEffect } from 'react';
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CODERA_COLORS, MOOD_LIGHTING_PRESETS, type VocalMoodLighting } from './brandTheme';
import { ParticleField } from './ParticleField';

export type CinemaThemeMode = 'dark' | 'deepTeal' | 'slateCode' | 'cleanLight' | 'cyberTerminal';

export interface CinemaCameraState {
  zoom?: number;
  panX?: number;
  panY?: number;
  rotateDeg?: number;
  tiltX?: number;
  tiltY?: number;
  shakeX?: number;
  shakeY?: number;
  /** Set by `computePatternInterruptCamera` / `transitionBetweenShots` to prevent double-stacked handheld wobble */
  hasOwnMotion?: boolean;
}

export interface CinemaCameraShellProps {
  sceneIndex: number;
  sceneStartSec: number;
  getRms?: (globalSec: number) => number;
  themeMode?: CinemaThemeMode;
  /** Vocal-mood-synced lighting preset (`serenity` | `sorrow` | `awe` | `hope` | `comedic` | `neutral`) */
  moodPreset?: VocalMoodLighting;
  skyGradient?: string;
  horizonGlowColor?: string;
  /** Matte painterly / illustrated backdrop plate (relative to public/) rendered with deep 0.24x parallax */
  bgImage?: string;
  bgImageOpacity?: number;
  bgImageFilter?: string;
  bgImageBlendMode?: React.CSSProperties['mixBlendMode'];
  bgImageScale?: number;
  particleColor?: string;
  particleSecondary?: string;
  particleCount?: number;
  particleSpeed?: number;
  /** Optional soft feathered foreground bokeh dust count (`1.35x` parallax, zero CSS blur cost!) */
  foregroundDustCount?: number;
  filmGrainOpacity?: number;
  vignetteStrength?: number;
  showLightShafts?: boolean;
  lightShaftColor?: string;
  /** Disable automatic ambient camera breath completely for rock-steady framing */
  disableAutoBreath?: boolean;
  /** Render function returning camera state + 3 parallax depth planes (background, hero midground, foreground) */
  renderScene: (ctx: {
    frame: number;
    fps: number;
    localSec: number;
    globalSec: number;
    rms: number;
  }) => {
    camera?: CinemaCameraState;
    background?: React.ReactNode;
    midground: React.ReactNode;
    foreground?: React.ReactNode;
    foregroundBlurPx?: number;
    overlay?: React.ReactNode;
    /** Dynamic override for bgImage opacity (e.g. cross-dissolving environments mid-shot) */
    bgImageOpacityOverride?: number;
    /** Optional mid-shot atmospheric color grade / warmth wash (rgba string) */
    moodTint?: string;
    /** Dynamic additive vignette boost for Quick Punch-In / awe / shock moments (`0..0.42`) */
    vignetteBoost?: number;
    /** Optional absolute dynamic vignette strength override (`0..1.35`) */
    vignetteStrengthOverride?: number;
    /** Optional dynamic contrast lift (`0..0.18`) rendered via blend layer (preserves 3D transforms!) */
    contrastBoost?: number;
  };
}

const DEFAULT_THEME_STYLES: Record<
  CinemaThemeMode,
  { sky: string; glow: string; vignette: string; isLight: boolean }
> = {
  dark: {
    sky: 'radial-gradient(ellipse at 50% 28%, #073E4B 0%, #042F39 54%, #021B22 100%)',
    glow: 'rgba(6, 163, 172, 0.22)',
    vignette: 'rgba(2, 20, 26, 0.62)',
    isLight: false,
  },
  deepTeal: {
    sky: 'radial-gradient(ellipse at 50% 24%, #05515E 0%, #033944 52%, #022028 100%)',
    glow: 'rgba(60, 222, 222, 0.22)',
    vignette: 'rgba(2, 22, 28, 0.58)',
    isLight: false,
  },
  slateCode: {
    sky: 'linear-gradient(165deg, #063844 0%, #042F39 48%, #03222B 100%)',
    glow: 'rgba(164, 179, 192, 0.16)',
    vignette: 'rgba(2, 18, 24, 0.60)',
    isLight: false,
  },
  cleanLight: {
    sky: 'radial-gradient(ellipse at 50% 24%, #FFFFFF 0%, #F4F7F9 56%, #D8E1E7 100%)',
    glow: 'rgba(6, 163, 172, 0.16)',
    vignette: 'rgba(4, 47, 57, 0.14)',
    isLight: true,
  },
  cyberTerminal: {
    sky: 'radial-gradient(ellipse at 50% 22%, #053E4A 0%, #032730 58%, #01151B 100%)',
    glow: 'rgba(60, 222, 222, 0.24)',
    vignette: 'rgba(1, 14, 18, 0.68)',
    isLight: false,
  },
};

const FILM_GRAIN_SRC = staticFile('shared/cinema-grain-256.png');
let filmGrainPreloaded = false;

/**
 * CODERA Studio v2.0 Expressive Cinema Camera Shell
 * - True unflattened 3D perspective stage (no root CSS `filter:` breaking `preserve-3d`!)
 * - Depth-coupled multi-plane optical parallax:
 *   plate `0.24x` -> background `0.32x` -> light shafts `0.42x` -> dust `0.58x` -> hero midground `1.0x` -> fg bokeh `1.35x` -> fg `1.55x`
 * - Smart single-source camera breath (zero double-stacked handheld wobble with `computePatternInterruptCamera`)
 * - Unclipped dynamic vignette overdrive (`> 1.0` tightens clear inner ellipse instead of clamping flat!)
 * - `delayRender`-safe preloaded 24fps film grain tile (`1:1` native crispness, zero Frame-0 pop-in)
 */
export const CinemaCameraShell: React.FC<CinemaCameraShellProps> = ({
  sceneIndex,
  sceneStartSec,
  getRms,
  themeMode = 'dark',
  moodPreset,
  skyGradient,
  horizonGlowColor,
  bgImage,
  bgImageOpacity = 0.82,
  bgImageFilter,
  bgImageBlendMode,
  bgImageScale = 1.18,
  particleColor,
  particleSecondary = CODERA_COLORS.primaryTurquoise,
  particleCount = 18,
  particleSpeed = 0.85,
  foregroundDustCount = 0,
  filmGrainOpacity = 0.04,
  vignetteStrength,
  showLightShafts = false,
  lightShaftColor,
  disableAutoBreath = false,
  renderScene,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Preload the 50KB film-grain tile once via native Image.onload (avoids Chromium 158 headless
  // img.decode() deadlocks on culled 2x2 opacity:0.001 <Img> elements while guaranteeing Frame-0 crispness).
  useEffect(() => {
    if (filmGrainOpacity <= 0.005 || filmGrainPreloaded || typeof window === 'undefined') return;
    const handle = delayRender('Preload film grain tile');
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      filmGrainPreloaded = true;
      continueRender(handle);
    };
    const img = new window.Image();
    const fallbackTimer = window.setTimeout(finish, 2500);
    img.onload = finish;
    img.onerror = finish;
    img.src = FILM_GRAIN_SRC;
    if (img.complete && img.naturalWidth > 0) {
      finish();
    }
    return () => {
      window.clearTimeout(fallbackTimer);
      finish();
    };
  }, [filmGrainOpacity]);
  const localSec = frame / fps;
  const globalSec = sceneStartSec + localSec;
  const rms = getRms ? getRms(globalSec) : 0;

  const preset = DEFAULT_THEME_STYLES[themeMode];
  const mood = moodPreset ? MOOD_LIGHTING_PRESETS[moodPreset] : undefined;
  const isLightMode = moodPreset ? Boolean(mood?.isLight) : preset.isLight;
  const resolvedSky = skyGradient ?? mood?.skyGradient ?? preset.sky;
  const resolvedGlow = horizonGlowColor ?? mood?.horizonGlowColor ?? preset.glow;
  const resolvedVignetteColor = mood?.vignetteColor ?? preset.vignette;
  const resolvedParticleColor = particleColor ?? mood?.particleColor ?? CODERA_COLORS.brightTurquoise;
  const resolvedShaft =
    lightShaftColor ??
    mood?.lightShaftColor ??
    (isLightMode ? 'rgba(6, 163, 172, 0.12)' : 'rgba(60, 222, 222, 0.11)');

  const {
    camera = {},
    background,
    midground,
    foreground,
    foregroundBlurPx = 3.5,
    overlay,
    bgImageOpacityOverride,
    moodTint,
    vignetteBoost = 0,
    vignetteStrengthOverride,
    contrastBoost = 0,
  } = renderScene({ frame, fps, localSec, globalSec, rms });

  const resolvedBgOpacity = bgImageOpacityOverride ?? bgImageOpacity;
  const baseVignetteStrength = vignetteStrengthOverride ?? vignetteStrength ?? mood?.vignetteStrength ?? 1;
  const effectiveVignetteStrength = Math.max(0, Math.min(1.35, baseVignetteStrength + vignetteBoost));
  const vignetteOpacity = Math.min(1, effectiveVignetteStrength);
  // Values above 1.0 tighten the clear center ellipse so punch-ins stay dramatic even on dark `awe` preset
  const vignetteOverdrive = Math.max(0, effectiveVignetteStrength - 1);
  const vignetteInnerStop = Math.max(28, 50 - vignetteOverdrive * 52);

  const totalContrast = (mood?.contrastBoost ?? 1.0) + contrastBoost;
  const softContrastAlpha = Math.max(0, Math.min(0.28, (totalContrast - 1.0) * 1.15));

  // Avoid double-stacking handheld wobble when caller already drives choreography
  const breathT = localSec * 1.5 + sceneIndex * 1.7;
  const breathPanFactor = disableAutoBreath || camera.hasOwnMotion ? 0 : 1;
  const breathTiltFactor = disableAutoBreath ? 0 : camera.hasOwnMotion ? 0.35 : 1;

  const baseZoom = camera.zoom ?? 1.0 + localSec * 0.012;
  const panX = (camera.panX ?? 0) + Math.sin(breathT * 0.7) * 5 * breathPanFactor + (camera.shakeX ?? 0);
  const panY = (camera.panY ?? 0) + Math.cos(breathT * 0.6) * 4 * breathPanFactor + (camera.shakeY ?? 0);
  const rotZ = camera.rotateDeg ?? 0;
  const tiltX = (camera.tiltX ?? 0) + Math.sin(breathT) * 0.65 * breathTiltFactor;
  const tiltY = (camera.tiltY ?? 0) + Math.cos(breathT * 0.8) * 0.75 * breathTiltFactor;

  // True 24fps film grain cadence (matches docblock)
  const grainStep = Math.floor(localSec * 24);
  const grainPosX = (grainStep * 73) % 256;
  const grainPosY = (grainStep * 131) % 256;

  const glowScale = 0.96 + rms * 0.15 + Math.sin(localSec * 3.0) * 0.04;
  const beamAngle = Math.sin(localSec * 1.08 + sceneIndex) * 5;

  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        overflow: 'hidden',
        perspective: 1200,
        backgroundColor: isLightMode ? CODERA_COLORS.offWhite : CODERA_COLORS.darkBackground,
      }}
    >
      {/* 0. FULL-BLEED ATMOSPHERIC SKY */}
      <AbsoluteFill style={{ background: resolvedSky, pointerEvents: 'none' }} />

      {/* 0.5. MATTE ENVIRONMENT PLATE (0.24x deep parallax with overscan) */}
      {bgImage && resolvedBgOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: resolvedBgOpacity,
            mixBlendMode: bgImageBlendMode,
            transform: `translate3d(${(panX * 0.24).toFixed(2)}px, ${(panY * 0.24).toFixed(2)}px, 0px) scale(${(bgImageScale + (baseZoom - 1) * 0.28).toFixed(4)}) rotate(${(rotZ * 0.25).toFixed(3)}deg)`,
            transformOrigin: '50% 50%',
            pointerEvents: 'none',
          }}
        >
          <Img
            src={staticFile(bgImage)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: bgImageFilter,
            }}
          />
        </AbsoluteFill>
      )}

      {/* Audio-reactive Volumetric Horizon Glow (0.30x gentle parallax) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          transform: `translate3d(${(panX * 0.3).toFixed(2)}px, ${(panY * 0.3).toFixed(2)}px, 0px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '42%',
            width: 1240,
            height: 1240,
            transform: `translate(-50%, -50%) scale(${glowScale.toFixed(4)})`,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${resolvedGlow} 0%, transparent 70%)`,
          }}
        />
      </AbsoluteFill>

      {/* 1. DEEP BACKGROUND PARALLAX PLANE (0.32x camera movement) */}
      {background && (
        <AbsoluteFill
          style={{
            transform: `translate3d(${(panX * 0.32).toFixed(2)}px, ${(panY * 0.32).toFixed(2)}px, 0px) scale(${(1 + (baseZoom - 1) * 0.38).toFixed(4)}) rotate(${(rotZ * 0.35).toFixed(3)}deg)`,
            transformOrigin: '50% 50%',
            pointerEvents: 'none',
          }}
        >
          {background}
        </AbsoluteFill>
      )}

      {/* 1.25. DEPTH-COUPLED VOLUMETRIC LIGHT SHAFTS (0.42x parallax — zero CSS blur cost!) */}
      {showLightShafts && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            overflow: 'hidden',
            transform: `translate3d(${(panX * 0.42).toFixed(2)}px, ${(panY * 0.42).toFixed(2)}px, 0px) scale(${(1 + (baseZoom - 1) * 0.42).toFixed(4)})`,
            transformOrigin: '50% 10%',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -260,
              left: '50%',
              width: 460,
              height: 1750,
              transform: `translateX(-76%) rotate(${(-11 + beamAngle).toFixed(2)}deg)`,
              background: `linear-gradient(90deg, transparent 0%, ${resolvedShaft} 36%, ${resolvedShaft} 64%, transparent 100%)`,
              WebkitMaskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 92%)',
              maskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 92%)',
              opacity: 0.56 + rms * 0.2,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: -260,
              left: '50%',
              width: 420,
              height: 1750,
              transform: `translateX(-24%) rotate(${(11 + beamAngle * 0.7).toFixed(2)}deg)`,
              background: `linear-gradient(90deg, transparent 0%, ${resolvedShaft} 38%, ${resolvedShaft} 62%, transparent 100%)`,
              WebkitMaskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.58) 45%, rgba(0,0,0,0) 90%)',
              maskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.58) 45%, rgba(0,0,0,0) 90%)',
              opacity: 0.48 + rms * 0.2,
            }}
          />
        </AbsoluteFill>
      )}

      {/* 1.5. AMBIENT ATMOSPHERIC DUST / STARFIELD (0.58x parallax coupled to camera!) */}
      <ParticleField
        color={resolvedParticleColor}
        secondaryColor={particleSecondary}
        count={particleCount}
        speed={particleSpeed}
        seedOffset={sceneIndex * 23 + 5}
        parallaxX={panX * 0.58}
        parallaxY={panY * 0.58}
        depthScale={1 + (baseZoom - 1) * 0.55}
      />

      {/* 2. HERO MIDGROUND STAGE (1.0x full camera choreography, true preserve-3d!) */}
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${panX.toFixed(2)}px, ${panY.toFixed(2)}px, 0px) rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg) rotateZ(${rotZ.toFixed(3)}deg) scale(${baseZoom.toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        {midground}
      </AbsoluteFill>

      {/* 2.5. OPTIONAL SOFT FOREGROUND BOKEH DUST (1.35x parallax, radial gradient — zero blur filter!) */}
      {foregroundDustCount > 0 && (
        <ParticleField
          color={resolvedParticleColor}
          secondaryColor={particleSecondary}
          count={foregroundDustCount}
          speed={particleSpeed * 1.25}
          seedOffset={sceneIndex * 41 + 19}
          parallaxX={panX * 1.35}
          parallaxY={panY * 1.35}
          depthScale={1 + (baseZoom - 1) * 1.22}
          softBokeh
        />
      )}

      {/* 3. FOREGROUND PARALLAX PLANE (1.55x speed + optical Depth-of-Field lens blur) */}
      {foreground && (
        <AbsoluteFill
          style={{
            transform: `translate3d(${(panX * 1.55).toFixed(2)}px, ${(panY * 1.55).toFixed(2)}px, 0px) scale(${(1 + (baseZoom - 1) * 1.35).toFixed(4)}) rotate(${(rotZ * 1.2).toFixed(3)}deg)`,
            transformOrigin: '50% 50%',
            filter: foregroundBlurPx > 0.2 ? `blur(${foregroundBlurPx}px)` : undefined,
            pointerEvents: 'none',
          }}
        >
          {foreground}
        </AbsoluteFill>
      )}

      {/* Optional Mid-Shot Atmospheric Color Tint */}
      {moodTint && (
        <AbsoluteFill style={{ backgroundColor: moodTint, pointerEvents: 'none' }} />
      )}

      {/* Non-flattening Tonal Contrast Lift (replaces root CSS `filter: contrast(...)`) */}
      {softContrastAlpha > 0.008 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            mixBlendMode: 'soft-light',
            opacity: softContrastAlpha,
            background:
              'radial-gradient(ellipse at 50% 38%, rgba(255,255,255,0.65) 0%, rgba(128,128,128,0) 54%, rgba(0,0,0,0.85) 100%)',
          }}
        />
      )}

      {/* 4. CINEMATIC VIGNETTE (Unclipped overdrive tightens inner stop on dramatic punch-ins!) */}
      {effectiveVignetteStrength > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `radial-gradient(ellipse at 50% 48%, transparent ${vignetteInnerStop.toFixed(1)}%, ${resolvedVignetteColor} 100%)`,
            opacity: vignetteOpacity,
          }}
        />
      )}

      {/* 5. SCREEN-SPACE OVERLAYS (light flashes, atmospheric fades — crisp above vignette!) */}
      {overlay}

      {/* 6. ULTRA-FAST TACTILE 24fps FILM GRAIN TEXTURE (preloaded via hidden Img above!) */}
      {filmGrainOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            opacity: filmGrainOpacity,
            mixBlendMode: isLightMode ? 'multiply' : 'overlay',
            backgroundImage: `url(${FILM_GRAIN_SRC})`,
            backgroundRepeat: 'repeat',
            backgroundSize: '256px 256px',
            backgroundPosition: `${grainPosX}px ${grainPosY}px`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
