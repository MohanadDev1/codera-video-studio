import { staticFile } from 'remotion';
import { CODERA_CONFIG, hexToRgba } from './studioConfig';

/**
 * CODERA Studio — Official Brand Colors (Strict Palette — ZERO Purple / Violet)
 */
export const CODERA_COLORS = {
  primaryTurquoise: '#06A3AC',
  brightTurquoise: '#3CDEDE',
  darkTurquoise: '#036C77',
  darkBackground: '#042F39',
  deepestNavy: '#021C23',
  surfaceDark: '#073B47',
  surfaceElevated: '#0B4A58',
  metallicGray: '#788895',
  silver: '#A4B3C0',
  lightSilver: '#D8E1E7',
  offWhite: '#F4F7F9',
  pureWhite: '#FFFFFF',
  // Semantic technical status colors (harmonized with turquoise/steel — zero purple)
  statusSuccess: '#22C59E',
  statusWarning: '#F59E0B',
  statusError: '#EF4444',
  statusInfo: '#3CDEDE',
} as const;

export type TechMoodPreset =
  | 'midnight'
  | 'deepTeal'
  | 'slateCode'
  | 'cleanLight'
  | 'alertContrast'
  | 'cyberTerminal';

/** Alias kept for smooth interoperability with shared transition catalog */
export type VocalMoodLighting =
  | TechMoodPreset
  | 'serenity'
  | 'sorrow'
  | 'awe'
  | 'hope'
  | 'comedic'
  | 'neutral';

export const STUDIO_DEFAULTS = {
  version: '2.0',
  codename: 'CODERA Technical Motion Engine',
  fps: CODERA_CONFIG.video.fps,
  width: CODERA_CONFIG.video.width,
  height: CODERA_CONFIG.video.height,
  outroFrames: Math.round(CODERA_CONFIG.brand.outroDurationSec * CODERA_CONFIG.video.fps), // 90f (3.0s)
  fastOutroFrames: 75, // 2.5s @ 30fps
  outroOverlapFrames: 12,
  defaultTransitionFrames: 12, // 0.40s @ 30fps
  maxStaticCameraSec: 3.0,
  /**
   * Dual-UI Safe Zones for 1080×1920 (Instagram Reels, TikTok, YouTube Shorts — Arabic RTL & English LTR)
   */
  safeZones: {
    topWatermarkTop: 150,
    topWatermarkRight: 48,
    topSafeY: 220,
    upperThirdTop: 250,
    upperThirdBottom: 620,
    leftButtonsInset: 150,
    rightButtonsInset: 150,
    centerSafeLeft: 100,
    centerSafeRight: 980,
    /** Strict dual-platform button-clear zone for focal widgets */
    strictSafeLeft: 164,
    strictSafeRight: 916,
    leftMargin: 64,
    rightMargin: 64,
    bottomUiInset: 360,
    bottomSafeY: 1560,
    captionY: 1410,
  },
  typography: {
    arabicFont: CODERA_CONFIG.typography.fallbackArabic,
    displayFont: `'Cairo', ${CODERA_CONFIG.typography.fallbackArabic}`,
    codeFont: CODERA_CONFIG.typography.fallbackMono,
    hookTitleSize: 66,
    sectionTitleSize: 52,
    bodySize: 34,
    captionSize: 40,
    codeSize: 24,
  },
  spring: {
    snappy: { damping: 18, stiffness: 220, mass: 0.7 },
    smooth: { damping: 22, stiffness: 140, mass: 0.9 },
    bouncy: { damping: 13, stiffness: 180, mass: 0.75 },
    heavy: { damping: 24, stiffness: 110, mass: 1.2 },
  },
} as const;

export function secToFrames(sec: number, fps: number = STUDIO_DEFAULTS.fps): number {
  return Math.max(0, Math.round(sec * fps));
}

export const MOOD_LIGHTING_PRESETS: Record<
  VocalMoodLighting,
  {
    skyGradient: string;
    horizonGlowColor: string;
    lightShaftColor: string;
    vignetteColor: string;
    vignetteStrength: number;
    contrastBoost: number;
    shadowColor: string;
    shadowIntensity: number;
    accentColor: string;
    particleColor: string;
    isLight?: boolean;
  }
> = {
  midnight: {
    skyGradient: 'radial-gradient(ellipse at 50% 28%, #073E4B 0%, #042F39 54%, #021B22 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22),
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.1),
    vignetteColor: 'rgba(2, 20, 26, 0.64)',
    vignetteStrength: 0.58,
    contrastBoost: 1.0,
    shadowColor: '#02151B',
    shadowIntensity: 0.55,
    accentColor: CODERA_COLORS.brightTurquoise,
    particleColor: CODERA_COLORS.brightTurquoise,
  },
  deepTeal: {
    skyGradient: 'radial-gradient(ellipse at 50% 24%, #05515E 0%, #033944 52%, #022028 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.24),
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.12),
    vignetteColor: 'rgba(2, 24, 30, 0.58)',
    vignetteStrength: 0.52,
    contrastBoost: 1.02,
    shadowColor: '#021920',
    shadowIntensity: 0.5,
    accentColor: CODERA_COLORS.brightTurquoise,
    particleColor: CODERA_COLORS.primaryTurquoise,
  },
  slateCode: {
    skyGradient: 'linear-gradient(165deg, #063844 0%, #042F39 48%, #03222B 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.16),
    lightShaftColor: hexToRgba(CODERA_COLORS.silver, 0.08),
    vignetteColor: 'rgba(2, 18, 24, 0.62)',
    vignetteStrength: 0.55,
    contrastBoost: 1.0,
    shadowColor: '#02141A',
    shadowIntensity: 0.52,
    accentColor: CODERA_COLORS.primaryTurquoise,
    particleColor: CODERA_COLORS.silver,
  },
  cleanLight: {
    skyGradient: 'radial-gradient(ellipse at 50% 24%, #FFFFFF 0%, #F4F7F9 56%, #D8E1E7 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.16),
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.12),
    vignetteColor: 'rgba(4, 47, 57, 0.16)',
    vignetteStrength: 0.28,
    contrastBoost: 1.0,
    shadowColor: '#042F39',
    shadowIntensity: 0.18,
    accentColor: CODERA_COLORS.darkTurquoise,
    particleColor: CODERA_COLORS.primaryTurquoise,
    isLight: true,
  },
  alertContrast: {
    skyGradient: 'radial-gradient(ellipse at 50% 34%, #0B3A47 0%, #04242D 55%, #021318 100%)',
    horizonGlowColor: 'rgba(239, 68, 68, 0.16)',
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.12),
    vignetteColor: 'rgba(2, 14, 18, 0.74)',
    vignetteStrength: 0.72,
    contrastBoost: 1.05,
    shadowColor: '#020F14',
    shadowIntensity: 0.65,
    accentColor: CODERA_COLORS.statusError,
    particleColor: CODERA_COLORS.brightTurquoise,
  },
  cyberTerminal: {
    skyGradient: 'radial-gradient(ellipse at 50% 22%, #053E4A 0%, #032730 58%, #01151B 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.25),
    lightShaftColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.14),
    vignetteColor: 'rgba(1, 14, 18, 0.68)',
    vignetteStrength: 0.62,
    contrastBoost: 1.03,
    shadowColor: '#011217',
    shadowIntensity: 0.58,
    accentColor: CODERA_COLORS.brightTurquoise,
    particleColor: CODERA_COLORS.brightTurquoise,
  },
  // Legacy mood aliases mapped cleanly to CODERA technical presets
  serenity: {
    skyGradient: 'radial-gradient(ellipse at 50% 28%, #073E4B 0%, #042F39 54%, #021B22 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22),
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.1),
    vignetteColor: 'rgba(2, 20, 26, 0.62)',
    vignetteStrength: 0.56,
    contrastBoost: 1.0,
    shadowColor: '#02151B',
    shadowIntensity: 0.52,
    accentColor: CODERA_COLORS.brightTurquoise,
    particleColor: CODERA_COLORS.brightTurquoise,
  },
  sorrow: {
    skyGradient: 'linear-gradient(165deg, #063844 0%, #042F39 48%, #03222B 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.metallicGray, 0.22),
    lightShaftColor: hexToRgba(CODERA_COLORS.silver, 0.09),
    vignetteColor: 'rgba(2, 18, 24, 0.68)',
    vignetteStrength: 0.64,
    contrastBoost: 1.02,
    shadowColor: '#02141A',
    shadowIntensity: 0.56,
    accentColor: CODERA_COLORS.silver,
    particleColor: CODERA_COLORS.silver,
  },
  awe: {
    skyGradient: 'radial-gradient(ellipse at 50% 24%, #05515E 0%, #033944 52%, #022028 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.26),
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.14),
    vignetteColor: 'rgba(2, 20, 26, 0.72)',
    vignetteStrength: 0.66,
    contrastBoost: 1.04,
    shadowColor: '#01141A',
    shadowIntensity: 0.6,
    accentColor: CODERA_COLORS.brightTurquoise,
    particleColor: CODERA_COLORS.brightTurquoise,
  },
  hope: {
    skyGradient: 'radial-gradient(ellipse at 50% 24%, #FFFFFF 0%, #F4F7F9 56%, #D8E1E7 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.18),
    lightShaftColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.14),
    vignetteColor: 'rgba(4, 47, 57, 0.16)',
    vignetteStrength: 0.28,
    contrastBoost: 1.0,
    shadowColor: '#042F39',
    shadowIntensity: 0.2,
    accentColor: CODERA_COLORS.darkTurquoise,
    particleColor: CODERA_COLORS.primaryTurquoise,
    isLight: true,
  },
  comedic: {
    skyGradient: 'radial-gradient(ellipse at 50% 28%, #074957 0%, #042F39 58%, #021F26 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.24),
    lightShaftColor: hexToRgba(CODERA_COLORS.lightSilver, 0.1),
    vignetteColor: 'rgba(2, 22, 28, 0.54)',
    vignetteStrength: 0.48,
    contrastBoost: 1.0,
    shadowColor: '#02181F',
    shadowIntensity: 0.48,
    accentColor: CODERA_COLORS.brightTurquoise,
    particleColor: CODERA_COLORS.lightSilver,
  },
  neutral: {
    skyGradient: 'radial-gradient(ellipse at 50% 28%, #073E4B 0%, #042F39 54%, #021B22 100%)',
    horizonGlowColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.2),
    lightShaftColor: hexToRgba(CODERA_COLORS.silver, 0.1),
    vignetteColor: 'rgba(2, 20, 26, 0.60)',
    vignetteStrength: 0.54,
    contrastBoost: 1.0,
    shadowColor: '#02151B',
    shadowIntensity: 0.5,
    accentColor: CODERA_COLORS.primaryTurquoise,
    particleColor: CODERA_COLORS.silver,
  },
};

export const VISUAL_STYLE_TOKENS = {
  transitionSfxDefaults: {
    preLapSec: 0.05,
    duckStrength: 0.25,
    subtleVolume: 0.14,
    mediumVolume: 0.18,
    dynamicVolume: 0.22,
    hardCutVolume: 0.11,
  },
} as const;

export const BRAND_THEME = {
  brandName: CODERA_CONFIG.studio.brandName,
  brandNameAr: CODERA_CONFIG.studio.brandNameAr,
  subtitle: CODERA_CONFIG.studio.subtitle,
  closingCtaAr: CODERA_CONFIG.studio.closingCtaAr,
  direction: CODERA_CONFIG.studio.direction,
  lang: CODERA_CONFIG.studio.language,
  colors: {
    primary: CODERA_COLORS.primaryTurquoise,
    bright: CODERA_COLORS.brightTurquoise,
    darkAccent: CODERA_COLORS.darkTurquoise,
    accentGold: CODERA_COLORS.brightTurquoise, // Compatibility token mapped to CODERA Bright Turquoise
    glow: CODERA_COLORS.brightTurquoise,
    backgroundDark: CODERA_COLORS.darkBackground,
    surfaceDark: CODERA_COLORS.surfaceDark,
    surfaceElevated: CODERA_COLORS.surfaceElevated,
    metallicGray: CODERA_COLORS.metallicGray,
    silver: CODERA_COLORS.silver,
    lightSilver: CODERA_COLORS.lightSilver,
    backgroundLight: CODERA_COLORS.offWhite,
    textOnDark: CODERA_COLORS.offWhite,
    textMutedOnDark: CODERA_COLORS.silver,
    textOnLight: CODERA_COLORS.darkBackground,
    textMutedOnLight: CODERA_COLORS.metallicGray,
    borderSubtle: hexToRgba(CODERA_COLORS.lightSilver, 0.16),
    borderActive: hexToRgba(CODERA_COLORS.brightTurquoise, 0.55),
  },
  assets: {
    logoPath: staticFile(CODERA_CONFIG.brand.logoFile),
    filmGrainPath: staticFile('shared/cinema-grain-256.png'),
    fonts: {
      ibmPlexRegular: staticFile('fonts/IBMPlexSansArabic-Regular.ttf'),
      ibmPlexMedium: staticFile('fonts/IBMPlexSansArabic-Medium.ttf'),
      ibmPlexSemiBold: staticFile('fonts/IBMPlexSansArabic-SemiBold.ttf'),
      ibmPlexBold: staticFile('fonts/IBMPlexSansArabic-Bold.ttf'),
      cairoMedium: staticFile('fonts/Cairo-Medium.ttf'),
      cairoSemiBold: staticFile('fonts/Cairo-SemiBold.ttf'),
      cairoBold: staticFile('fonts/Cairo-Bold.ttf'),
      jetbrainsMono: staticFile('fonts/JetBrainsMono-Regular.ttf'),
    },
    techSfx: {
      keyboardWork: staticFile('sfx/tech/laptop-keyboard-work.wav'),
      logoBloom: staticFile('sfx/tech/logo-silk-bloom.wav'),
      clockTick: staticFile('sfx/tech/clock-ticking-steady.wav'),
    },
    /** Official CODERA Custom Signature SFX Pack (extracted & mastered @ 48kHz stereo) */
    coderaSfx: {
      popWarm: staticFile('sfx/codera/pop-warm.wav'),
      popSnappy: staticFile('sfx/codera/pop-snappy.wav'),
      popDeep: staticFile('sfx/codera/pop-deep.wav'),
      popTrioUp: staticFile('sfx/codera/pop-trio-up.wav'),
      chimeBright: staticFile('sfx/codera/chime-bright.wav'),
      shimmerCascade: staticFile('sfx/codera/shimmer-cascade.wav'),
      clickDouble: staticFile('sfx/codera/click-double.wav'),
      clickTrio: staticFile('sfx/codera/click-trio.wav'),
      tickCrisp: staticFile('sfx/codera/tick-crisp.wav'),
      tapUi: staticFile('sfx/codera/tap-ui.wav'),
      notifyRing: staticFile('sfx/codera/notify-ring.wav'),
      uiChord: staticFile('sfx/codera/ui-chord.wav'),
      shutterSnap: staticFile('sfx/codera/shutter-snap.wav'),
      scrollTicks: staticFile('sfx/codera/scroll-ticks.wav'),
      typingBurst: staticFile('sfx/codera/typing-burst.wav'),
      boomSub: staticFile('sfx/codera/boom-sub.wav'),
      dropSub: staticFile('sfx/codera/drop-sub.wav'),
      hitSub: staticFile('sfx/codera/hit-sub.wav'),
      bassSwell: staticFile('sfx/codera/bass-swell.wav'),
      whooshLock: staticFile('sfx/codera/whoosh-lock.wav'),
      whooshCinematic: staticFile('sfx/codera/whoosh-cinematic.wav'),
      whooshImpact: staticFile('sfx/codera/whoosh-impact.wav'),
      sweepAir: staticFile('sfx/codera/sweep-air.wav'),
      sweepHigh: staticFile('sfx/codera/sweep-high.wav'),
    },
    studioSfx: {
      click: staticFile('sfx/studio/click.wav'),
      clothWhoosh: staticFile('sfx/studio/cloth-whoosh.wav'),
      ding: staticFile('sfx/studio/ding.wav'),
      glassChime: staticFile('sfx/studio/glass-chime.wav'),
      glitchTrans: staticFile('sfx/studio/glitch-trans.wav'),
      heavyThud: staticFile('sfx/studio/heavy-thud.wav'),
      impactDeep: staticFile('sfx/studio/impact-deep.wav'),
      impactHit: staticFile('sfx/studio/impact-hit.wav'),
      impactSoft: staticFile('sfx/studio/impact-soft.wav'),
      phoneNotify: staticFile('sfx/studio/phone-notify.wav'),
      phoneScroll: staticFile('sfx/studio/phone-scroll.wav'),
      pop: staticFile('sfx/studio/pop.wav'),
      rewindErase: staticFile('sfx/studio/rewind-erase.wav'),
      riser: staticFile('sfx/studio/riser.wav'),
      shortRiser: staticFile('sfx/studio/short-riser.wav'),
      sliceChop: staticFile('sfx/studio/slice-chop.wav'),
      swipe: staticFile('sfx/studio/swipe.wav'),
      switchClick: staticFile('sfx/studio/switch-click.wav'),
      swooshShort: staticFile('sfx/studio/swoosh-short.wav'),
      tick: staticFile('sfx/studio/tick.wav'),
      typing: staticFile('sfx/studio/typing.wav'),
      waterDrop: staticFile('sfx/studio/water-drop.wav'),
      whipPan: staticFile('sfx/studio/whip-pan.wav'),
      zoomThrough: staticFile('sfx/studio/zoom-through.wav'),
    },
  },
} as const;

export type BrandTheme = typeof BRAND_THEME;
