import studioConfigJson from '../../studio.config.json';

export type StudioDirection = 'rtl' | 'ltr';

export interface CoderaColorPalette {
  readonly primaryTurquoise: string;
  readonly brightTurquoise: string;
  readonly darkTurquoise: string;
  readonly darkBackground: string;
  readonly metallicGray: string;
  readonly silver: string;
  readonly lightSilver: string;
  readonly offWhite: string;
}

export interface StudioConfig {
  readonly schemaVersion: string;
  readonly studio: {
    readonly name: string;
    readonly nameAr: string;
    readonly brandName: string;
    readonly brandNameAr: string;
    readonly subtitle: string;
    readonly slugPrefix: string;
    readonly taglineAr: string;
    readonly closingCtaAr: string;
    readonly language: 'ar' | 'en';
    readonly direction: StudioDirection;
    readonly contentType: string;
  };
  readonly brand: {
    readonly logoFile: string;
    readonly logoSourcePath: string;
    readonly showWatermark: boolean;
    readonly watermarkPosition: 'top-right' | 'top-left';
    readonly watermarkHeight: number;
    readonly watermarkOpacity: number;
    readonly showProgressBar: boolean;
    readonly outroEnabled: boolean;
    readonly outroMode: 'logo-only' | 'codera-cta' | 'luminous-float' | 'full';
    readonly outroDurationSec: number;
    readonly colors: CoderaColorPalette;
    readonly forbiddenColors: readonly string[];
  };
  readonly typography: {
    readonly arabicPrimary: string;
    readonly arabicDisplay: string;
    readonly codeMono: string;
    readonly fallbackArabic: string;
    readonly fallbackMono: string;
  };
  readonly voiceover?: {
    readonly provider: string;
    readonly model: string;
    readonly dialect: string;
    readonly defaultVoice?: string;
    readonly defaultVoiceName?: string;
    readonly defaultDeliveryStyle?: string;
    readonly style: string;
    readonly loudnessLufs: number;
    readonly truePeakDbfs: number;
  };
  readonly video: {
    readonly aspectRatio: '9:16' | '16:9' | '1:1' | '4:5';
    readonly width: number;
    readonly height: number;
    readonly fps: number;
    readonly format: 'mp4';
    readonly videoCodec: 'h264';
    readonly audioCodec: 'aac';
    readonly targetDurationSec: { readonly min: number; readonly max: number };
    readonly platforms: readonly string[];
  };
  readonly creativeDirection: {
    readonly preset: string;
    readonly intelligentScriptAnalysis?: boolean;
    readonly contentAdaptiveArtDirection?: boolean;
    readonly contentAdaptiveModes?: readonly string[];
    readonly strictAssetDeduplication?: boolean;
    readonly cartoonCharactersAllowed?: boolean;
    readonly motionGraphicsPriority?: boolean;
    readonly visualBeatIntervalSec?: { readonly min: number; readonly max: number };
    readonly hookWithinFirstTwoSec?: boolean;
    readonly cinematic3dStorytelling?: boolean;
    readonly characterContinuity?: boolean;
    readonly backgroundMusicByDefault: boolean;
    readonly strictZeroGeneratedText?: boolean;
    readonly onlySubtitlesAllowed?: boolean;
    readonly authenticWebDemonstrations?: boolean;
    readonly requireReferencesFolder?: boolean;
    readonly cinematic3D?: {
      readonly enabledByDefault: boolean;
      readonly renderingEngine: string;
      readonly physicsEngine: string;
      readonly pbrRendering: boolean;
      readonly beveledRoundedGeometry: boolean;
      readonly surfaceImperfections: boolean;
      readonly materials: readonly string[];
      readonly cameraChoreography: readonly string[];
      readonly lighting: readonly string[];
      readonly physics: readonly string[];
      readonly qualityBenchmark: {
        readonly referenceProject: string;
        readonly copyBenchmarkObjectsOrStory: boolean;
      };
    };
    readonly visualOnlyComprehension?: boolean;
    readonly avoidUnnecessaryTextAndSubtitles?: boolean;
    readonly preventRepetitiveDesigns?: boolean;
    readonly styleMix: {
      readonly mixedMediaEditorialCollage: number;
      readonly cinematicMotionGraphics: number;
      readonly threeDMotionDesign: number;
      readonly premiumUiUxMotion: number;
      readonly kineticTypography: number;
      readonly technicalExplainerAnimation: number;
    };
  };
  readonly publishing: {
    readonly closingCta: string;
    readonly hashtags: readonly string[];
  };
}

export const CODERA_CONFIG: StudioConfig = studioConfigJson as StudioConfig;
export const STUDIO_CONFIG: StudioConfig = CODERA_CONFIG;

export function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(6, 163, 172, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export interface VisualFlowAnchors {
  readonly forwardFacing: -1 | 1;
  readonly returnFacing: -1 | 1;
  readonly entryX: number;
  readonly centerX: number;
  readonly destinationX: number;
  readonly beforeX: number;
  readonly afterX: number;
}

export function getVisualFlow(direction: StudioDirection = 'rtl', width = 1080): VisualFlowAnchors {
  const isRtl = direction === 'rtl';
  return {
    forwardFacing: isRtl ? -1 : 1,
    returnFacing: isRtl ? 1 : -1,
    entryX: Math.round(width * (isRtl ? 0.72 : 0.28)),
    centerX: Math.round(width * 0.5),
    destinationX: Math.round(width * (isRtl ? 0.28 : 0.72)),
    beforeX: Math.round(width * (isRtl ? 0.67 : 0.33)),
    afterX: Math.round(width * (isRtl ? 0.33 : 0.67)),
  };
}
