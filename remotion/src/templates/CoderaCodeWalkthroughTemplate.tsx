import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import {
  AnimatedCodeBlock,
  AnimatedTerminal,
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
  TopCornerSignature,
  rtlForwardSlideTransition,
  softPushSlideTransition,
  zoomThroughTransition,
  type CaptionPhrase,
  type CodeLine,
  type StudioSfxCue,
  type TerminalEntry,
} from '../shared';

export interface CoderaCodeWalkthroughTemplateProps {
  badgeEn: string;
  hookHeadlineAr: string;
  highlightTermEn?: string;
  hookSubtitleAr?: string;
  codeTitleAr: string;
  filename: string;
  language: string;
  codeLines: CodeLine[];
  highlightLines?: number[];
  terminalTitleAr: string;
  terminalWindowTitle?: string;
  terminalEntries: TerminalEntry[];
  captions?: CaptionPhrase[];
  sfxCues?: StudioSfxCue[];
  durations?: {
    hook?: number;
    code?: number;
    terminal?: number;
    outro?: number;
    transition?: number;
  };
  outroCtaAr?: string;
}

/**
 * CODERA Reusable Code + Terminal Walkthrough Template (9:16 Vertical, Arabic RTL + LTR Code)
 * Flow: Hook -> Syntax-Highlighted Code Block -> Simulated CLI Terminal -> CODERA Outro
 */
export const CoderaCodeWalkthroughTemplate: React.FC<CoderaCodeWalkthroughTemplateProps> = ({
  badgeEn,
  hookHeadlineAr,
  highlightTermEn,
  hookSubtitleAr,
  codeTitleAr,
  filename,
  language,
  codeLines,
  highlightLines = [1],
  terminalTitleAr,
  terminalWindowTitle = 'codera-shell',
  terminalEntries,
  captions,
  sfxCues,
  durations,
  outroCtaAr = BRAND_THEME.closingCtaAr,
}) => {
  const tr = durations?.transition ?? STUDIO_DEFAULTS.defaultTransitionFrames;
  const hookDur = durations?.hook ?? 144;
  const codeDur = durations?.code ?? 240;
  const terminalDur = durations?.terminal ?? 210;
  const outroDur = durations?.outro ?? STUDIO_DEFAULTS.outroFrames;

  const outroStartFrame = hookDur + codeDur + terminalDur - tr * 3;
  const fps = STUDIO_DEFAULTS.fps;

  const resolvedSfx: StudioSfxCue[] = sfxCues ?? [
    { id: 'cw-hook', sec: 0.05, src: BRAND_THEME.assets.studioSfx.impactSoft, durationFrames: 20, volume: 0.2 },
    { id: 'cw-tr-1', sec: Math.max(0, (hookDur - tr) / fps), src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.18 },
    { id: 'cw-type', sec: Math.max(0, (hookDur - tr + 10) / fps), src: BRAND_THEME.assets.studioSfx.typing, durationFrames: 55, volume: 0.14 },
    { id: 'cw-tr-2', sec: Math.max(0, (hookDur + codeDur - tr * 2) / fps), src: BRAND_THEME.assets.studioSfx.zoomThrough, durationFrames: 24, volume: 0.18 },
    { id: 'cw-outro', sec: Math.max(0, (outroStartFrame - 4) / fps), src: BRAND_THEME.assets.studioSfx.shortRiser, durationFrames: 20, volume: 0.14 },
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

        <TransitionSeries.Sequence durationInFrames={codeDur}>
          <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.03} tiltStrength={0.4}>
            <AbsoluteFill
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                padding: '220px 64px 360px 64px',
                gap: 32,
              }}
            >
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 48,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                  textAlign: 'center',
                }}
              >
                {codeTitleAr}
              </div>
              <AnimatedCodeBlock
                filename={filename}
                language={language}
                lines={codeLines}
                highlightLines={highlightLines}
                width={776}
                fontSize={19}
              />
            </AbsoluteFill>
          </CameraRig>
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: tr })}
        />

        <TransitionSeries.Sequence durationInFrames={terminalDur}>
          <CameraRig theme="dark" zoomFrom={1.025} zoomTo={1.0} tiltStrength={0.4}>
            <AbsoluteFill
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                padding: '220px 64px 360px 64px',
                gap: 32,
              }}
            >
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 46,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                  textAlign: 'center',
                }}
              >
                {terminalTitleAr}
              </div>
              <AnimatedTerminal
                title={terminalWindowTitle}
                entries={terminalEntries}
                width={776}
                fontSize={19}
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
