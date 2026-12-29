export {
  CODERA_CONFIG,
  STUDIO_CONFIG,
  getVisualFlow,
  hexToRgba,
} from './studioConfig';
export type {
  CoderaColorPalette,
  StudioConfig,
  StudioDirection,
  VisualFlowAnchors,
} from './studioConfig';

export {
  BRAND_THEME,
  CODERA_COLORS,
  MOOD_LIGHTING_PRESETS,
  STUDIO_DEFAULTS,
  VISUAL_STYLE_TOKENS,
  secToFrames,
} from './brandTheme';
export type {
  BrandTheme,
  TechMoodPreset,
  VocalMoodLighting,
} from './brandTheme';

export { CoderaFonts } from './CoderaFonts';
export { CameraRig } from './CameraRig';
export type { CameraRigProps } from './CameraRig';

export {
  SHOT_PRESETS,
  computePatternInterruptCamera,
  computeQuickPunchIn,
  transitionBetweenShots,
} from './CameraChoreography';
export type {
  CameraPunchBeat,
  PatternInterruptCameraOptions,
  PatternInterruptCameraResult,
  ShotFrameSpec,
  ShotPresetName,
  ShotTransitionOptions,
} from './CameraChoreography';

export { CinemaCameraShell } from './CinemaCameraShell';
export type {
  CinemaCameraShellProps,
  CinemaCameraState,
  CinemaThemeMode,
} from './CinemaCameraShell';

export { ParticleField, wrapParticleCoord } from './ParticleField';
export type { ParticleFieldProps } from './ParticleField';

export { TopCornerSignature } from './TopCornerSignature';
export type { TopCornerSignatureProps } from './TopCornerSignature';

export { SnappyStingOutro } from './SnappyStingOutro';
export type { SnappyStingOutroProps } from './SnappyStingOutro';

export {
  DuckedAtmosphereBed,
  FadedSfxTrack,
  buildTransitionSfxCues,
  computeSfxEnvelope,
  createRmsLookup,
  createTransitionSfxCue,
  resolveTransitionSfxAsset,
} from './AudioEngine';
export type {
  AudioEnvelopeData,
  DuckedAtmosphereBedProps,
  FadedSfxTrackProps,
  StudioSfxCue,
  TransitionSfxSpec,
} from './AudioEngine';

export {
  StudioSceneTransition,
  computeMaskRevealMetrics,
  dipToDarkTealTransition,
  glitchTearTransition,
  irisSilhouetteTransition,
  maskRevealTransition,
  rtlBackSlideTransition,
  rtlForwardSlideTransition,
  sliceTransition,
  softPushSlideTransition,
  staggerTransition,
  warmLightWashTransition,
  whipPanTransition,
  zoomThroughTransition,
  OFFICIAL_TRANSITION_CATALOG,
  OFFICIAL_TRANSITIONS_BY_ID,
  OFFICIAL_TRANSITIONS_BY_SLUG,
  getOfficialTransitionMeta,
  recommendTransitionsForMood,
  createOfficialTransition,
  walkInTransition,
  runningMatchTransition,
  doorwayTransition,
  storyRevealTransition,
  lookAndRevealTransition,
  punchZoomTransition,
  zoomOutTransition,
  whipPanOfficialTransition,
  trackingTransition,
  tiltRevealTransition,
  morphTransition,
  shapeWipeTransition,
  drawOnTransition,
  paperCutTransition,
  particleTransformationTransition,
  foregroundWipeTransition,
  dayToNightTransition,
  parallaxTransition,
  irisTransition,
  environmentalSweepTransition,
  flashTransition,
  shadowRevealTransition,
  motionBlurTransition,
  silhouetteFadeTransition,
  splitScreenTransition,
  rotation3dTransition,
  pageFlipTransition,
  speedRampTransition,
  flyThroughTransition,
  graphicMatchCutTransition,
} from './StudioTransitions';
export type {
  DipToDarkTealProps,
  GlitchTearProps,
  MaskRevealTransitionProps,
  SliceProps,
  SoftPushSlideProps,
  StaggerProps,
  WarmLightWashProps,
  WhipPanProps,
  ZoomThroughProps,
  TransitionSfxRef,
  OfficialTransitionId,
  OfficialTransitionKey,
  OfficialTransitionMeta,
  OfficialTransitionSlug,
  TransitionCategory,
  TransitionFlowDirection,
  TransitionIntensity,
} from './StudioTransitions';

// CODERA Reusable Technical Video Design System Components
export {
  CoderaHookCard,
  AnimatedCodeBlock,
  AnimatedTerminal,
  ArchitectureDiagram,
  TechComparisonSplit,
  AnimatedStatCard,
  CoderaCaptions,
  TechConceptCard,
  CoderaSocialCover,
  CoderaIntroSting,
  EditorialCollageStage,
  TornPaperCutout,
  HandDrawnAnnotation,
  DeviceMockup3D,
  ThreeGlassStage,
  RealisticWebShowcase,
  Cinematic3DStage,
  BrandCrest,
  AnimatedMapTimeline,
  ExplodedTechAssembly,
  KineticDataFlow,
  MorphingGeometryStage,
} from './codera';
export type {
  CoderaHookCardProps,
  AnimatedCodeBlockProps,
  CodeLine,
  CodeToken,
  AnimatedTerminalProps,
  TerminalEntry,
  ArchNode,
  ArchitectureDiagramProps,
  PacketFlowStep,
  ComparisonColumn,
  TechComparisonSplitProps,
  AnimatedStatCardProps,
  StatMetricItem,
  CaptionPhrase,
  CaptionWord,
  CoderaCaptionsProps,
  ConceptBullet,
  TechConceptCardProps,
  CoderaSocialCoverProps,
  CoderaIntroStingProps,
  EditorialCollageStageProps,
  TornPaperCutoutProps,
  HandDrawnAnnotationProps,
  DeviceMockup3DProps,
  ThreeGlassStageProps,
  CursorWaypoint,
  HighlightRect,
  RealisticWebShowcaseProps,
  Cinematic3DStageProps,
  BrandCrestProps,
  MapWaypoint,
  AnimatedMapTimelineProps,
  ExplodedTechAssemblyProps,
  KineticDataFlowProps,
  MorphingGeometryStageProps,
} from './codera';
