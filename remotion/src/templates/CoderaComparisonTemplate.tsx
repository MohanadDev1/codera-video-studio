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
  TechComparisonSplit,
  TopCornerSignature,
  rtlForwardSlideTransition,
  softPushSlideTransition,
  type CaptionPhrase,
  type ComparisonColumn,
  type StatMetricItem,
  type StudioSfxCue,
} from '../shared';

export interface CoderaComparisonTemplateProps {
  badgeEn: string;
  hookHeadlineAr: string;
  highlightTermEn?: string;
  hookSubtitleAr?: string;
  comparisonTitleAr: string;
  leftOption: ComparisonColumn;
  rightOption: ComparisonColumn;
  verdictTitleAr: string;
  verdictSubtitleAr?: string;
  metrics: StatMetricItem[];
  captions?: CaptionPhrase[];
  sfxCues?: StudioSfxCue[];
  durations?: {
    hook?: number;
    compare?: number;
    verdict?: number;
    outro?: number;
    transition?: number;
  };
  outroCtaAr?: string;
}

/**
 * CODERA Reusable Technology Comparison Template (`X vs Y`, 9:16 Vertical, Arabic RTL)
 * Flow: Hook -> Structured Side-by-Side Comparison -> Verdict Metrics -> CODERA Outro
 */
export const CoderaComparisonTemplate: React.FC<CoderaComparisonTemplateProps> = ({
  badgeEn,
  hookHeadlineAr,
  highlightTermEn,
  hookSubtitleAr,
  comparisonTitleAr,
  leftOption,
  rightOption,
  verdictTitleAr,
  verdictSubtitleAr,
  metrics,
  captions,
  sfxCues,
  durations,
  outroCtaAr = BRAND_THEME.closingCtaAr,
}) => {
  const tr = durations?.transition ?? STUDIO_DEFAULTS.defaultTransitionFrames;
  const hookDur = durations?.hook ?? 144;
  const compareDur = durations?.compare ?? 282;
  const verdictDur = durations?.verdict ?? 220;
  const outroDur = durations?.outro ?? STUDIO_DEFAULTS.outroFrames;

  const outroStartFrame = hookDur + compareDur + verdictDur - tr * 3;
  const fps = STUDIO_DEFAULTS.fps;

  const resolvedSfx: StudioSfxCue[] = sfxCues ?? [
    { id: 'cmp-hook', sec: 0.05, src: BRAND_THEME.assets.studioSfx.impactSoft, durationFrames: 20, volume: 0.2 },
    { id: 'cmp-tr-1', sec: Math.max(0, (hookDur - tr) / fps), src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.18 },
    { id: 'cmp-tr-2', sec: Math.max(0, (hookDur + compareDur - tr * 2) / fps), src: BRAND_THEME.assets.studioSfx.swipe, durationFrames: 22, volume: 0.18 },
    { id: 'cmp-outro', sec: Math.max(0, (outroStartFrame - 4) / fps), src: BRAND_THEME.assets.studioSfx.shortRiser, durationFrames: 20, volume: 0.14 },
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

        <TransitionSeries.Sequence durationInFrames={compareDur}>
          <CameraRig theme="dark" zoomFrom={1.015} zoomTo={1.0} tiltStrength={0.35}>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '220px 64px 360px 64px' }}>
              <TechComparisonSplit
                headingAr={comparisonTitleAr}
                left={leftOption}
                right={rightOption}
              />
            </AbsoluteFill>
          </CameraRig>
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: tr })}
        />

        <TransitionSeries.Sequence durationInFrames={verdictDur}>
          <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.03} tiltStrength={0.4}>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '220px 64px 360px 64px' }}>
              <AnimatedStatCard
                titleAr={verdictTitleAr}
                subtitleAr={verdictSubtitleAr}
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
