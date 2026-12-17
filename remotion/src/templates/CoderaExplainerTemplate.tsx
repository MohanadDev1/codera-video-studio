import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import {
  AnimatedStatCard,
  BRAND_THEME,
  CODERA_COLORS,
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  CoderaHookCard,
  FadedSfxTrack,
  STUDIO_DEFAULTS,
  SnappyStingOutro,
  StudioSceneTransition,
  TechConceptCard,
  TopCornerSignature,
  rtlForwardSlideTransition,
  softPushSlideTransition,
  type CaptionPhrase,
  type ConceptBullet,
  type StatMetricItem,
  type StudioSfxCue,
} from '../shared';

export interface CoderaExplainerTemplateProps {
  /** English technical category pill (e.g. `SYSTEM DESIGN · BACKEND`) */
  badgeEn: string;
  /** Opening Arabic hook headline */
  hookHeadlineAr: string;
  /** Highlighted English keyword (e.g. `Redis`) */
  highlightTermEn?: string;
  /** Supporting Arabic hook subtitle */
  hookSubtitleAr?: string;
  /** Core concept explanation title & step bullets */
  conceptTitleAr: string;
  conceptSubtitleAr?: string;
  conceptBullets: ConceptBullet[];
  /** Performance / impact summary metrics */
  statsTitleAr: string;
  statsSubtitleAr?: string;
  metrics: StatMetricItem[];
  /** Optional word-by-word Arabic RTL captions */
  captions?: CaptionPhrase[];
  /** Optional custom SFX cues (falls back to calibrated CODERA transition SFX) */
  sfxCues?: StudioSfxCue[];
  /** Scene durations in frames (30fps defaults total 24s = 720f) */
  durations?: {
    hook?: number;
    concept?: number;
    stats?: number;
    outro?: number;
    transition?: number;
  };
  /** Closing Arabic CTA (defaults to official `تابع كوديرا`) */
  outroCtaAr?: string;
}

/**
 * CODERA Reusable Technical Explainer Template (9:16 Vertical, 30fps, Arabic RTL)
 * Flow: Hook -> Structured Concept Breakdown -> Impact Metrics -> CODERA Outro (`تابع كوديرا`)
 */
export const CoderaExplainerTemplate: React.FC<CoderaExplainerTemplateProps> = ({
  badgeEn,
  hookHeadlineAr,
  highlightTermEn,
  hookSubtitleAr,
  conceptTitleAr,
  conceptSubtitleAr,
  conceptBullets,
  statsTitleAr,
  statsSubtitleAr,
  metrics,
  captions,
  sfxCues,
  durations,
  outroCtaAr = BRAND_THEME.closingCtaAr,
}) => {
  const tr = durations?.transition ?? STUDIO_DEFAULTS.defaultTransitionFrames;
  const hookDur = durations?.hook ?? 150;
  const conceptDur = durations?.concept ?? 270;
  const statsDur = durations?.stats ?? 246;
  const outroDur = durations?.outro ?? STUDIO_DEFAULTS.outroFrames;

  const outroStartFrame = hookDur + conceptDur + statsDur - tr * 3;
  const fps = STUDIO_DEFAULTS.fps;

  const resolvedSfx: StudioSfxCue[] = sfxCues ?? [
    { id: 'tpl-hook-in', sec: 0.05, src: BRAND_THEME.assets.studioSfx.impactSoft, durationFrames: 22, volume: 0.2 },
    { id: 'tpl-tr-1', sec: Math.max(0, (hookDur - tr) / fps), src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.18 },
    { id: 'tpl-tr-2', sec: Math.max(0, (hookDur + conceptDur - tr * 2) / fps), src: BRAND_THEME.assets.studioSfx.swipe, durationFrames: 22, volume: 0.18 },
    { id: 'tpl-outro', sec: Math.max(0, (outroStartFrame - 4) / fps), src: BRAND_THEME.assets.studioSfx.shortRiser, durationFrames: 20, volume: 0.14 },
  ];

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.darkBackground }}>
      <CoderaFonts />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={hookDur}>
          <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.04} tiltStrength={0.5}>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '220px 80px 360px 80px' }}>
              <CoderaHookCard
                badge={badgeEn}
                headline={hookHeadlineAr}
                highlightTerm={highlightTermEn}
                subtitle={hookSubtitleAr}
              />
            </AbsoluteFill>
          </CameraRig>
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: tr })}
        />

        <TransitionSeries.Sequence durationInFrames={conceptDur}>
          <CameraRig theme="dark" zoomFrom={1.02} zoomTo={1.0} tiltStrength={0.4}>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '220px 64px 360px 64px' }}>
              <TechConceptCard
                stepNumber={badgeEn}
                titleAr={conceptTitleAr}
                subtitleAr={conceptSubtitleAr}
                bullets={conceptBullets}
              />
            </AbsoluteFill>
          </CameraRig>
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: tr })}
        />

        <TransitionSeries.Sequence durationInFrames={statsDur}>
          <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.03} tiltStrength={0.4}>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '220px 64px 360px 64px' }}>
              <AnimatedStatCard
                titleAr={statsTitleAr}
                subtitleAr={statsSubtitleAr}
                metrics={metrics}
              />
            </AbsoluteFill>
          </CameraRig>
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'up' })}
          timing={linearTiming({ durationInFrames: tr })}
        />

        <TransitionSeries.Sequence durationInFrames={outroDur}>
          <SnappyStingOutro mode="codera-cta" ctaText={outroCtaAr} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {captions && captions.length > 0 && (
        <CoderaCaptions phrases={captions} hideAfterFrame={outroStartFrame - 6} />
      )}
      <TopCornerSignature outroStartFrame={outroStartFrame} />
      <FadedSfxTrack cues={resolvedSfx} />
    </AbsoluteFill>
  );
};
