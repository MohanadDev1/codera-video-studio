import React, { useId } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import {
  AlertTriangle,
  Briefcase,
  Check,
  Code2,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  HelpCircle,
  Layers,
  MessageCircle,
  PenTool,
  Radio,
  Rocket,
  ScrollText,
  Share2,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  BRAND_THEME,
  CODERA_COLORS,
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  CoderaSocialCover,
  DuckedAtmosphereBed,
  FadedSfxTrack,
  ParticleField,
  STUDIO_DEFAULTS,
  SnappyStingOutro,
  StudioSceneTransition,
  TopCornerSignature,
  createRmsLookup,
  hexToRgba,
  rtlForwardSlideTransition,
  softPushSlideTransition,
  zoomThroughTransition,
  type AudioEnvelopeData,
  type StudioSfxCue,
} from '../../shared';
import audioEnvelopeRaw from './audioEnvelope.json';
import { CODERA_AI_FUTURE_JOBS_CAPTIONS } from './captions';
import { CODERA_AI_FUTURE_JOBS_CONFIG } from './config';

const getRms = createRmsLookup(audioEnvelopeRaw as AudioEnvelopeData);

/* ============================================================================
 * Shared Pure Motion-Graphics Stage Wrapper (Zero Images — Pure CODERA Studio)
 * Provides living 3D perspective grid, voice-reactive radial depth illumination,
 * floating crisp turquoise tech particles, and safe-zone visual centering.
 * ============================================================================ */
const MotionStage: React.FC<{
  sceneStartSec: number;
  zoomFrom?: number;
  zoomTo?: number;
  tiltStrength?: number;
  accentColor?: string;
  particleCount?: number;
  seed?: number;
  children: React.ReactNode;
}> = ({
  sceneStartSec,
  zoomFrom = 1.0,
  zoomTo = 1.045,
  tiltStrength = 0.55,
  accentColor = CODERA_COLORS.brightTurquoise,
  particleCount = 18,
  seed = 11,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rms = getRms(sceneStartSec + frame / Math.max(1, fps));

  return (
    <CameraRig
      theme="dark"
      zoomFrom={zoomFrom}
      zoomTo={zoomTo}
      tiltStrength={tiltStrength}
      driftPhaseOffset={seed * 0.4}
    >
      {/* Voice-reactive architectural core aura */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(ellipse at 50% 42%, ${hexToRgba(
            accentColor,
            0.09 + rms * 0.14
          )} 0%, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.08)} 42%, rgba(2, 24, 30, 0) 74%)`,
        }}
      />

      {/* Precision floating micro-particles */}
      <ParticleField
        count={particleCount}
        color={accentColor}
        secondaryColor={CODERA_COLORS.primaryTurquoise}
        speed={0.55}
        opacityMultiplier={0.45}
        seedOffset={seed}
        softBokeh
      />

      {/* Safe-Zone Focal Motion Canvas (y ∈ [230, 1340], x ∈ [154, 926]) */}
      <AbsoluteFill
        style={{
          padding: '230px 154px 580px 154px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 01 (0.00s - 6.85s): 4-Year Academic Ladder -> Shifting Future Job Rig
 * "أنت الآن تدرس أربع سنوات عشان تتوظف، بس قد سألت نفسك إذا وظيفتك بتجلس زي ما هي ما بتتغيرش؟"
 * ============================================================================ */
const Scene01FourYearShift: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const beamGradId = `codera-s01-beam-${uid}`;

  // Phase 1 (0..86f): 4 years climb cleanly up to graduation cap -> job briefcase
  // Phase 2 (90..216f): Question pivot — briefcase morphs & glitches inside spinning time-rings
  const isPivot = frame >= 88;
  const pivotSpring = spring({ frame: Math.max(0, frame - 88), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const glitchNow = frame >= 168 && frame <= 206;
  const glitchJitter = glitchNow ? Math.sin(frame * 3.1) * 7 : 0;

  const years = [
    { label: 'Y1', h: 110, at: 6 },
    { label: 'Y2', h: 165, at: 20 },
    { label: 'Y3', h: 220, at: 34 },
    { label: 'Y4', h: 278, at: 48 },
  ];

  const capPop = spring({ frame: Math.max(0, frame - 52), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const jobPop = spring({ frame: Math.max(0, frame - 64), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const beamDraw = interpolate(frame, [56, 78], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <MotionStage
      sceneStartSec={0}
      zoomFrom={1.0}
      zoomTo={1.055}
      accentColor={glitchNow ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise}
      seed={101}
    >
      <div
        style={{
          position: 'relative',
          width: 760,
          height: 760,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Phase 1: 4-Year Architectural Step Tower -> Briefcase Target */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 44,
            opacity: isPivot ? interpolate(pivotSpring, [0, 1], [1, 0]) : 1,
            transform: `scale(${isPivot ? interpolate(pivotSpring, [0, 1], [1, 0.86]).toFixed(3) : '1'})`,
          }}
        >
          {/* Floating Graduation Cap + Glowing Briefcase Target Connected by Energy Beam */}
          <div
            dir="ltr"
            style={{
              width: 640,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
            }}
          >
            {/* Graduation Cap Node */}
            <div
              style={{
                width: 148,
                height: 148,
                borderRadius: 34,
                background: `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.surfaceElevated, 0.96)}, ${hexToRgba('#021B22', 0.96)})`,
                border: `2.5px solid ${CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 20px 50px rgba(1, 14, 18, 0.7), 0 0 36px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${interpolate(capPop, [0, 1], [0.55, 1]).toFixed(3)})`,
                opacity: capPop,
              }}
            >
              <GraduationCap size={72} color={CODERA_COLORS.brightTurquoise} strokeWidth={1.9} />
            </div>

            {/* Animated SVG Energy Conduit */}
            <svg width="310" height="44" viewBox="0 0 310 44" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id={beamGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={CODERA_COLORS.primaryTurquoise} />
                  <stop offset="100%" stopColor={CODERA_COLORS.brightTurquoise} />
                </linearGradient>
              </defs>
              <line
                x1="10"
                y1="22"
                x2="300"
                y2="22"
                stroke={hexToRgba(CODERA_COLORS.lightSilver, 0.16)}
                strokeWidth="4"
                strokeDasharray="10 10"
              />
              <line
                x1="10"
                y1="22"
                x2={10 + 290 * beamDraw}
                y2="22"
                stroke={`url(#${beamGradId})`}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {beamDraw > 0.05 && (
                <circle cx={10 + 290 * beamDraw} cy="22" r="8" fill={CODERA_COLORS.offWhite} />
              )}
            </svg>

            {/* Target Job Briefcase Node */}
            <div
              style={{
                width: 148,
                height: 148,
                borderRadius: 34,
                background: `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.72)}, ${hexToRgba('#021B22', 0.96)})`,
                border: `2.5px solid ${CODERA_COLORS.statusSuccess}`,
                boxShadow: `0 20px 50px rgba(1, 14, 18, 0.7), 0 0 36px ${hexToRgba(CODERA_COLORS.statusSuccess, 0.35)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${interpolate(jobPop, [0, 1], [0.55, 1]).toFixed(3)})`,
                opacity: jobPop,
              }}
            >
              <Briefcase size={68} color={CODERA_COLORS.statusSuccess} strokeWidth={1.9} />
            </div>
          </div>

          {/* 4 Ascending Architectural Year Columns (Y1 -> Y4) */}
          <div
            dir="ltr"
            style={{
              width: 640,
              height: 320,
              padding: '24px 36px',
              borderRadius: 28,
              backgroundColor: hexToRgba('#021C23', 0.86),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.45)}`,
              boxShadow: '0 26px 60px rgba(1, 14, 18, 0.72)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            {years.map((yr, idx) => {
              const p = spring({ frame: Math.max(0, frame - yr.at), fps, config: STUDIO_DEFAULTS.spring.snappy });
              const curH = yr.h * p;
              const isLast = idx === 3;
              return (
                <div
                  key={yr.label}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: Math.max(8, curH),
                      borderRadius: '18px 18px 10px 10px',
                      background: isLast
                        ? `linear-gradient(180deg, ${CODERA_COLORS.brightTurquoise}, ${CODERA_COLORS.primaryTurquoise})`
                        : `linear-gradient(180deg, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.82)}, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.55)})`,
                      border: `1.5px solid ${isLast ? CODERA_COLORS.offWhite : hexToRgba(CODERA_COLORS.brightTurquoise, 0.6)}`,
                      boxShadow: isLast
                        ? `0 0 32px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.48)}`
                        : 'none',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Crisp architectural inner tick lines */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 10,
                        borderTop: `2px solid ${hexToRgba(CODERA_COLORS.offWhite, 0.35)}`,
                        borderRadius: 10,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 26,
                      fontWeight: 800,
                      color: isLast ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.lightSilver,
                    }}
                  >
                    {yr.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Phase 2: Morphing Briefcase + Spinning Orbital Clock Rings + Holographic "?" */}
        {isPivot && (
          <div
            style={{
              position: 'relative',
              width: 600,
              height: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pivotSpring,
              transform: `translateX(${glitchJitter.toFixed(1)}px) scale(${interpolate(pivotSpring, [0, 1], [0.76, 1]).toFixed(3)})`,
            }}
          >
            {/* Triple precision rotating time/shift orbital arcs */}
            <svg width="580" height="580" viewBox="0 0 580 580" style={{ position: 'absolute' }}>
              <circle
                cx="290"
                cy="290"
                r="262"
                fill="none"
                stroke={hexToRgba(glitchNow ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise, 0.55)}
                strokeWidth="3"
                strokeDasharray="36 20 12 20"
                strokeDashoffset={-frame * 3.4}
              />
              <circle
                cx="290"
                cy="290"
                r="214"
                fill="none"
                stroke={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.45)}
                strokeWidth="2"
                strokeDasharray="16 14"
                strokeDashoffset={frame * 2.5}
              />
              <circle
                cx="290"
                cy="290"
                r="166"
                fill={hexToRgba('#021B22', 0.88)}
                stroke={glitchNow ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise}
                strokeWidth="3.5"
              />
              {/* Accelerating clock hand */}
              <line
                x1="290"
                y1="290"
                x2={290 + Math.cos((frame - 88) * 0.14 - Math.PI / 2) * 140}
                y2={290 + Math.sin((frame - 88) * 0.14 - Math.PI / 2) * 140}
                stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>

            {/* Morphing core: Briefcase fading behind bold animated "?" */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
              }}
            >
              <HelpCircle
                size={134}
                strokeWidth={2.2}
                color={glitchNow ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise}
              />
              <Briefcase
                size={46}
                color={hexToRgba(CODERA_COLORS.lightSilver, 0.65)}
                style={{
                  transform: `translateX(${(Math.sin(frame * 0.4) * (glitchNow ? 8 : 2)).toFixed(1)}px)`,
                }}
              />
            </div>

            {/* 4 Orbiting Shifting Geometric Nodes */}
            {[0, 1, 2, 3].map((i) => {
              const ang = (i / 4) * Math.PI * 2 + (frame - 88) * 0.032;
              const x = 290 + Math.cos(ang) * 262 - 34;
              const y = 290 + Math.sin(ang) * 262 - 34;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: y,
                    width: 68,
                    height: 68,
                    borderRadius: i % 2 === 0 ? '50%' : 18,
                    backgroundColor: hexToRgba('#021C23', 0.94),
                    border: `2px solid ${glitchNow && i % 2 === 1 ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise}`,
                    boxShadow: `0 0 24px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {i === 0 ? (
                    <Code2 size={30} color={CODERA_COLORS.brightTurquoise} />
                  ) : i === 1 ? (
                    <Cpu size={30} color={CODERA_COLORS.offWhite} />
                  ) : i === 2 ? (
                    <PenTool size={28} color={CODERA_COLORS.brightTurquoise} />
                  ) : (
                    <TrendingUp size={30} color={CODERA_COLORS.statusSuccess} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 02 (6.85s - 16.35s): Live AI Studio Hub (4 Live Mini-Apps -> 04:00 to 00:02)
 * "اليوم الذكاء الاصطناعي يكتب لك أكواد، ويصمم الصور، ويحلل البيانات، ويترجم النصوص، وينجز مهام كانت تحتاج ساعات من العمل خلال دقائق فقط"
 * ============================================================================ */
const Scene02AiStudioEngine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const chartGradId = `codera-s02-chart-${uid}`;

  // Exact local frames synced to spoken words (scene starts at 6.85s):
  const codeAt = 42; // 8.25s ("يكتب لك أكواد")
  const artAt = 68; // 9.12s ("ويصمم الصور")
  const dataAt = 95; // 10.02s ("ويحلل البيانات")
  const transAt = 132; // 11.25s ("ويترجم النصوص")
  const timerAt = 200; // 13.52s ("ساعات من العمل خلال دقائق فقط")

  const showTimer = frame >= timerAt;
  const timerSpring = spring({ frame: Math.max(0, frame - timerAt), fps, config: STUDIO_DEFAULTS.spring.snappy });

  const speedMorph = Easing.inOut(Easing.cubic)(
    interpolate(frame, [212, 270], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );
  const totalMinutes = Math.round(interpolate(speedMorph, [0, 1], [240, 2]));
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const secs = speedMorph < 0.97 ? Math.floor((frame * 19) % 60) : 0;
  const clockDisplay = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const isDone = speedMorph > 0.88;
  const shock = interpolate(frame, [264, 290], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const c1 = spring({ frame: Math.max(0, frame - codeAt), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const c2 = spring({ frame: Math.max(0, frame - artAt), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const c3 = spring({ frame: Math.max(0, frame - dataAt), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const c4 = spring({ frame: Math.max(0, frame - transAt), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  const gridOpacity = showTimer ? interpolate(timerSpring, [0, 1], [1, 0]) : 1;

  return (
    <MotionStage
      sceneStartSec={6.85}
      zoomFrom={1.01}
      zoomTo={1.06}
      accentColor={isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
      seed={202}
      particleCount={24}
    >
      <div
        style={{
          position: 'relative',
          width: 760,
          height: 820,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Phase 1: Central AI Neural Hub + 4 Live Interactive Mini-App Windows */}
        <div
          dir="ltr"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
            gap: 28,
            padding: '44px 0',
            opacity: gridOpacity,
            transform: `scale(${showTimer ? interpolate(timerSpring, [0, 1], [1, 0.84]).toFixed(3) : '1'})`,
          }}
        >
          {/* Card 1: Live Auto-Coding IDE Window */}
          <div
            style={{
              borderRadius: 26,
              backgroundColor: hexToRgba('#021B22', 0.94),
              border: `2px solid ${frame >= codeAt ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
              boxShadow: frame >= codeAt ? `0 20px 48px rgba(1, 14, 18, 0.72), 0 0 28px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.3)}` : 'none',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              opacity: frame >= codeAt ? Math.max(0.15, c1) : 0.18,
              transform: `scale(${frame >= codeAt ? interpolate(c1, [0, 1], [0.76, 1]).toFixed(3) : '0.92'})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 7 }}>
                <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: CODERA_COLORS.statusError }} />
                <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: CODERA_COLORS.statusWarning }} />
                <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: CODERA_COLORS.statusSuccess }} />
              </div>
              <Code2 size={28} color={CODERA_COLORS.brightTurquoise} />
            </div>
            {/* Animated streaming syntax bars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
              {[
                { w: 72, indent: 0, c: CODERA_COLORS.brightTurquoise },
                { w: 88, indent: 22, c: CODERA_COLORS.offWhite },
                { w: 62, indent: 22, c: CODERA_COLORS.primaryTurquoise },
                { w: 84, indent: 42, c: CODERA_COLORS.statusSuccess },
                { w: 54, indent: 22, c: CODERA_COLORS.lightSilver },
                { w: 40, indent: 0, c: CODERA_COLORS.brightTurquoise },
              ].map((line, li) => {
                const prog = interpolate(frame, [codeAt + li * 4, codeAt + 14 + li * 4], [0, line.w], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return (
                  <div
                    key={li}
                    style={{
                      marginLeft: line.indent,
                      width: `${prog.toFixed(1)}%`,
                      height: 12,
                      borderRadius: 6,
                      backgroundColor: line.c,
                      opacity: prog > 2 ? 0.92 : 0,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Card 2: Live Generative Visual Design Canvas */}
          <div
            style={{
              borderRadius: 26,
              backgroundColor: hexToRgba('#021B22', 0.94),
              border: `2px solid ${frame >= artAt ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
              boxShadow: frame >= artAt ? `0 20px 48px rgba(1, 14, 18, 0.72), 0 0 28px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.3)}` : 'none',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              opacity: frame >= artAt ? Math.max(0.15, c2) : 0.18,
              transform: `scale(${frame >= artAt ? interpolate(c2, [0, 1], [0.76, 1]).toFixed(3) : '0.92'})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Sparkles size={24} color={CODERA_COLORS.statusWarning} />
              <PenTool size={26} color={CODERA_COLORS.brightTurquoise} />
            </div>
            {/* Animated blooming geometric artwork inside selection frame */}
            <div
              style={{
                flex: 1,
                borderRadius: 18,
                backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.85),
                border: `1.5px dashed ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}`,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="260" height="200" viewBox="0 0 260 200">
                {/* Rising sun orb */}
                <circle
                  cx="188"
                  cy={interpolate(frame, [artAt, artAt + 28], [130, 56], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
                  r="26"
                  fill={CODERA_COLORS.brightTurquoise}
                  opacity="0.9"
                />
                {/* Layered geometric mountain / crystal polygons */}
                <polygon
                  points="18,186 105,64 192,186"
                  fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.78)}
                  stroke={CODERA_COLORS.brightTurquoise}
                  strokeWidth="2.5"
                />
                <polygon
                  points="110,186 178,94 246,186"
                  fill={hexToRgba(CODERA_COLORS.darkTurquoise, 0.92)}
                  stroke={CODERA_COLORS.lightSilver}
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>

          {/* Card 3: Live Data Analytics Dashboard */}
          <div
            style={{
              borderRadius: 26,
              backgroundColor: hexToRgba('#021B22', 0.94),
              border: `2px solid ${frame >= dataAt ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
              boxShadow: frame >= dataAt ? `0 20px 48px rgba(1, 14, 18, 0.72), 0 0 28px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.3)}` : 'none',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: frame >= dataAt ? Math.max(0.15, c3) : 0.18,
              transform: `scale(${frame >= dataAt ? interpolate(c3, [0, 1], [0.76, 1]).toFixed(3) : '0.92'})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <TrendingUp size={28} color={CODERA_COLORS.statusSuccess} />
              <div style={{ width: 64, height: 10, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.4) }} />
            </div>
            <svg width="290" height="200" viewBox="0 0 290 200">
              <defs>
                <linearGradient id={chartGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={CODERA_COLORS.brightTurquoise} />
                  <stop offset="100%" stopColor={CODERA_COLORS.darkTurquoise} />
                </linearGradient>
              </defs>
              {[58, 96, 74, 134, 166].map((h, bi) => {
                const animH = interpolate(frame, [dataAt + bi * 4, dataAt + 20 + bi * 4], [8, h], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return (
                  <rect
                    key={bi}
                    x={18 + bi * 54}
                    y={184 - animH}
                    width="34"
                    height={animH}
                    rx="8"
                    fill={`url(#${chartGradId})`}
                  />
                );
              })}
              {/* Rising trend line */}
              <polyline
                points="35,134 89,96 143,114 197,56 251,24"
                fill="none"
                stroke={CODERA_COLORS.statusSuccess}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="340"
                strokeDashoffset={340 * (1 - interpolate(frame, [dataAt + 8, dataAt + 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))}
              />
            </svg>
          </div>

          {/* Card 4: Live Neural Global Translation Stream */}
          <div
            style={{
              borderRadius: 26,
              backgroundColor: hexToRgba('#021B22', 0.94),
              border: `2px solid ${frame >= transAt ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
              boxShadow: frame >= transAt ? `0 20px 48px rgba(1, 14, 18, 0.72), 0 0 28px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.3)}` : 'none',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: frame >= transAt ? Math.max(0.15, c4) : 0.18,
              transform: `scale(${frame >= transAt ? interpolate(c4, [0, 1], [0.76, 1]).toFixed(3) : '0.92'})`,
            }}
          >
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Globe size={28} color={CODERA_COLORS.brightTurquoise} />
              <div style={{ display: 'flex', gap: 6 }}>
                <span style={{ width: 22, height: 8, borderRadius: 4, backgroundColor: CODERA_COLORS.brightTurquoise }} />
                <span style={{ width: 22, height: 8, borderRadius: 4, backgroundColor: CODERA_COLORS.statusSuccess }} />
              </div>
            </div>
            {/* Animated translating voice/text wave ribbons */}
            <svg width="280" height="170" viewBox="0 0 280 170">
              {Array.from({ length: 18 }).map((_, wi) => {
                const amp = 18 + Math.abs(Math.sin(wi * 0.65 + frame * 0.18)) * 68;
                const isRight = wi >= 9;
                return (
                  <rect
                    key={wi}
                    x={12 + wi * 14.5}
                    y={85 - amp / 2}
                    width="8"
                    height={amp}
                    rx="4"
                    fill={isRight ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
                    opacity={frame >= transAt ? 0.92 : 0.25}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Central Pulsing Neural Core Badge Floating over Grid Center */}
        {!showTimer && (
          <div
            style={{
              position: 'relative',
              zIndex: 4,
              width: 126,
              height: 126,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${CODERA_COLORS.primaryTurquoise} 0%, #021B22 76%)`,
              border: `3px solid ${CODERA_COLORS.brightTurquoise}`,
              boxShadow: `0 0 50px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.65)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${(1 + Math.sin(frame * 0.15) * 0.05).toFixed(3)})`,
            }}
          >
            <Cpu size={58} color={CODERA_COLORS.offWhite} />
          </div>
        )}

        {/* Phase 2: Giant Hyperspeed Chronometer (04:00:00 -> 00:02:00) */}
        {showTimer && (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 32,
              opacity: timerSpring,
              transform: `scale(${interpolate(timerSpring, [0, 1], [0.74, 1]).toFixed(3)})`,
            }}
          >
            {shock > 0 && (
              <div
                style={{
                  position: 'absolute',
                  width: 440,
                  height: 440,
                  borderRadius: '50%',
                  border: `4px solid ${CODERA_COLORS.statusSuccess}`,
                  transform: `scale(${(0.85 + shock * 0.8).toFixed(3)})`,
                  opacity: (1 - shock) * 0.85,
                }}
              />
            )}

            {/* Giant Kinetic Analog Dial */}
            <svg width="390" height="390" viewBox="0 0 390 390">
              <circle
                cx="195"
                cy="195"
                r="174"
                fill={hexToRgba('#021B22', 0.92)}
                stroke={isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
                strokeWidth="5"
              />
              <circle
                cx="195"
                cy="195"
                r="152"
                fill="none"
                stroke={hexToRgba(CODERA_COLORS.lightSilver, 0.2)}
                strokeWidth="8"
              />
              <circle
                cx="195"
                cy="195"
                r="152"
                fill="none"
                stroke={isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 152}
                strokeDashoffset={2 * Math.PI * 152 * speedMorph * 0.94}
                transform="rotate(-90 195 195)"
              />
              {/* Spinning kinetic stopwatch needle */}
              <line
                x1="195"
                y1="195"
                x2={195 + Math.cos(-Math.PI / 2 - speedMorph * Math.PI * 6) * 124}
                y2={195 + Math.sin(-Math.PI / 2 - speedMorph * Math.PI * 6) * 124}
                stroke={isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.offWhite}
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="195" cy="195" r="12" fill={CODERA_COLORS.brightTurquoise} />
            </svg>

            {/* Crisp Digital Readout */}
            <div
              dir="ltr"
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '24px 48px',
                borderRadius: 26,
                backgroundColor: hexToRgba('#021B22', 0.95),
                border: `2.5px solid ${isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 22px 54px rgba(1, 14, 18, 0.8), 0 0 38px ${hexToRgba(
                  isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise,
                  0.45
                )}`,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <Timer size={48} color={isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise} />
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 64,
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  color: isDone ? CODERA_COLORS.statusSuccess : CODERA_COLORS.offWhite,
                }}
              >
                {clockDisplay}
              </span>
              <Zap size={44} color={isDone ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.statusWarning} />
            </div>
          </div>
        )}
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 03 (16.35s - 23.00s): Shield Against Extinction -> Morphing Skill Evolution
 * "وهذا مش معناه إن تخصصك بيختفي.. لا، معناه إن طبيعة الوظائف والمهارات المطلوبة بتتغير مع الوقت"
 * ============================================================================ */
const Scene03ShieldAndEvolution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "لا!" shield impact at local ~64f (18.48s)
  const shieldAt = 60;
  const evolveAt = 96;
  const shieldPop = spring({ frame: Math.max(0, frame - shieldAt), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const evolveProg = Easing.inOut(Easing.cubic)(
    interpolate(frame, [evolveAt, 168], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );
  const dangerPhase = frame < shieldAt;

  return (
    <MotionStage
      sceneStartSec={16.35}
      zoomFrom={1.03}
      zoomTo={1.0}
      accentColor={dangerPhase ? CODERA_COLORS.statusError : CODERA_COLORS.brightTurquoise}
      seed={303}
    >
      <div
        style={{
          position: 'relative',
          width: 720,
          height: 720,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Outer Evolving Constellation SVG (Gears transforming into Neural Hex Nodes!) */}
        <svg width="700" height="700" viewBox="0 0 700 700" style={{ position: 'absolute' }}>
          {/* Danger dashed ring before "لا!" */}
          {dangerPhase && (
            <circle
              cx="350"
              cy="350"
              r={220 - frame * 0.9}
              fill="none"
              stroke={hexToRgba(CODERA_COLORS.statusError, 0.72)}
              strokeWidth="4"
              strokeDasharray="18 14"
              strokeDashoffset={frame * 3}
            />
          )}

          {/* Expanding Cyan Shockwave on "لا!" */}
          {frame >= shieldAt && (
            <circle
              cx="350"
              cy="350"
              r={120 + shieldPop * 210}
              fill="none"
              stroke={CODERA_COLORS.brightTurquoise}
              strokeWidth={4 * (1 - shieldPop * 0.75)}
              opacity={Math.max(0, 1 - (frame - shieldAt) / 34)}
            />
          )}

          {/* Interlocking Evolving Skill Nodes expanding outward after frame 96 */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2 - Math.PI / 2 + frame * 0.012;
            const dist = 110 + evolveProg * 158;
            const nx = 350 + Math.cos(ang) * dist;
            const ny = 350 + Math.sin(ang) * dist;
            return (
              <g key={i} opacity={evolveProg}>
                <line
                  x1="350"
                  y1="350"
                  x2={nx}
                  y2={ny}
                  stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}
                  strokeWidth="2.5"
                  strokeDasharray="8 8"
                  strokeDashoffset={-frame * 1.4}
                />
                <circle
                  cx={nx}
                  cy={ny}
                  r="34"
                  fill={hexToRgba('#021B22', 0.95)}
                  stroke={i % 2 === 0 ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.statusSuccess}
                  strokeWidth="3"
                />
                <circle
                  cx={nx}
                  cy={ny}
                  r="10"
                  fill={i % 2 === 0 ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.statusSuccess}
                />
              </g>
            );
          })}

          {/* Rotating precision outer frame */}
          <circle
            cx="350"
            cy="350"
            r="268"
            fill="none"
            stroke={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35 + evolveProg * 0.35)}
            strokeWidth="2"
            strokeDasharray="24 18"
            strokeDashoffset={-frame * 1.8}
          />
        </svg>

        {/* Central Career Core -> Shielded -> Upgraded */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(
              dangerPhase ? CODERA_COLORS.statusError : CODERA_COLORS.primaryTurquoise,
              0.32
            )} 0%, ${hexToRgba('#021B22', 0.96)} 74%)`,
            border: `3.5px solid ${dangerPhase ? CODERA_COLORS.statusError : CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 24px 60px rgba(1, 14, 18, 0.8), 0 0 44px ${hexToRgba(
              dangerPhase ? CODERA_COLORS.statusError : CODERA_COLORS.brightTurquoise,
              0.46
            )}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${
              dangerPhase
                ? (1 - Math.sin(frame * 0.3) * 0.04).toFixed(3)
                : (0.9 + shieldPop * 0.14).toFixed(3)
            })`,
          }}
        >
          {dangerPhase ? (
            <Briefcase size={92} color={CODERA_COLORS.silver} style={{ opacity: 0.55 + Math.sin(frame * 0.5) * 0.25 }} />
          ) : evolveProg < 0.45 ? (
            <ShieldCheck size={108} color={CODERA_COLORS.brightTurquoise} strokeWidth={2} />
          ) : (
            <Sparkles size={104} color={CODERA_COLORS.brightTurquoise} strokeWidth={2} />
          )}
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 04a (23.00s - 27.05s): Programmer + AI Turbo IDE (1x vs 10x Live Race)
 * "المبرمج اللي يعرف يستخدم الذكاء الاصطناعي ممكن ينجز أسرع"
 * ============================================================================ */
const Scene04aProgrammerVelocity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const slowPct = interpolate(frame, [10, 120], [6, 26], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const aiT = Easing.out(Easing.cubic)(
    interpolate(frame, [18, 102], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );
  const aiPct = 8 + aiT * 92;
  const mult = Math.round(1 + (aiPct / 100) * 9);
  const arcLen = Math.PI * 98;

  return (
    <MotionStage sceneStartSec={23.0} zoomFrom={1.04} zoomTo={1.0} seed={401} particleCount={28}>
      {/* Vector kinetic horizontal velocity lines */}
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: 0.22 }}>
        {[280, 420, 560, 740, 920, 1140, 1260].map((y, idx) => {
          const x = ((frame * (26 + idx * 5) + idx * 170) % 1300) - 200;
          return (
            <line
              key={idx}
              x1={x}
              y1={y}
              x2={x + 180}
              y2={y}
              stroke={CODERA_COLORS.brightTurquoise}
              strokeWidth={idx % 2 === 0 ? 3 : 1.5}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <div
        dir="ltr"
        style={{
          width: 750,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
          opacity: enter,
          transform: `perspective(1100px) rotateY(-4deg) translateY(${interpolate(enter, [0, 1], [30, 0]).toFixed(1)}px)`,
        }}
      >
        {/* Top Turbo 10x Speedometer Dial */}
        <div
          style={{
            padding: '22px 44px',
            borderRadius: 28,
            backgroundColor: hexToRgba('#021B22', 0.94),
            border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 20px 50px rgba(1, 14, 18, 0.75), 0 0 36px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.34)}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <svg width="232" height="130" viewBox="0 0 232 130">
            <path
              d="M 18 116 A 98 98 0 0 1 214 116"
              fill="none"
              stroke={hexToRgba(CODERA_COLORS.lightSilver, 0.16)}
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M 18 116 A 98 98 0 0 1 214 116"
              fill="none"
              stroke={CODERA_COLORS.brightTurquoise}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={arcLen}
              strokeDashoffset={arcLen * (1 - aiPct / 100)}
            />
          </svg>
          <div
            style={{
              marginTop: -56,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 52,
              fontWeight: 900,
              color: CODERA_COLORS.brightTurquoise,
            }}
          >
            <Zap size={38} color={CODERA_COLORS.brightTurquoise} />
            {mult}x
          </div>
        </div>

        {/* Realistic Glass IDE Window with Live Code Completion + Dual Velocity Bars */}
        <div
          style={{
            width: '100%',
            borderRadius: 28,
            backgroundColor: hexToRgba('#021A21', 0.96),
            border: `2px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.72)}`,
            boxShadow: '0 28px 68px rgba(1, 12, 16, 0.85)',
            padding: 30,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Code2 size={32} color={CODERA_COLORS.brightTurquoise} />
              <div style={{ width: 120, height: 10, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.25) }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {[0, 1, 2].map((ci) => {
                const done = aiPct >= (ci + 1) * 32;
                return (
                  <div
                    key={ci}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      backgroundColor: done ? hexToRgba(CODERA_COLORS.statusSuccess, 0.24) : hexToRgba('#042F39', 0.8),
                      border: `1.5px solid ${done ? CODERA_COLORS.statusSuccess : hexToRgba(CODERA_COLORS.silver, 0.25)}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={20} color={done ? CODERA_COLORS.statusSuccess : CODERA_COLORS.metallicGray} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rapidly generating syntax lines */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 4px' }}>
            {[
              { w: 78, ind: 0, col: CODERA_COLORS.brightTurquoise },
              { w: 92, ind: 28, col: CODERA_COLORS.offWhite },
              { w: 68, ind: 28, col: CODERA_COLORS.primaryTurquoise },
              { w: 88, ind: 56, col: CODERA_COLORS.statusSuccess },
              { w: 58, ind: 28, col: CODERA_COLORS.lightSilver },
            ].map((row, ri) => {
              const p = interpolate(frame, [10 + ri * 7, 26 + ri * 7], [0, row.w], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={ri}
                  style={{
                    marginLeft: row.ind,
                    width: `${p.toFixed(1)}%`,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: row.col,
                  }}
                />
              );
            })}
          </div>

          {/* Live Velocity Comparison Bars (1x vs AI 10x) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
            <div style={{ height: 18, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.12), overflow: 'hidden' }}>
              <div style={{ width: `${slowPct.toFixed(1)}%`, height: '100%', borderRadius: 99, backgroundColor: CODERA_COLORS.metallicGray }} />
            </div>
            <div style={{ height: 24, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.12), overflow: 'hidden' }}>
              <div
                style={{
                  width: `${aiPct.toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.brightTurquoise}, ${CODERA_COLORS.statusSuccess})`,
                  boxShadow: `0 0 24px ${CODERA_COLORS.brightTurquoise}`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 04b (27.05s - 30.10s): Designer + AI Tools Multiplying Visual Output
 * "والمصمم اللي يتقن أدواته ممكن ينتج أكثر"
 * ============================================================================ */
const Scene04bDesignerMultiply: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawProg = interpolate(frame, [4, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const burstSpring = spring({ frame: Math.max(0, frame - 32), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  // 6 radiating artboards fanning out cleanly from center
  const cards = [
    { dx: -215, dy: -185, rot: -9, accent: CODERA_COLORS.brightTurquoise },
    { dx: 0, dy: -215, rot: 0, accent: CODERA_COLORS.statusSuccess },
    { dx: 215, dy: -185, rot: 9, accent: CODERA_COLORS.primaryTurquoise },
    { dx: -215, dy: 185, rot: 8, accent: CODERA_COLORS.primaryTurquoise },
    { dx: 0, dy: 215, rot: 0, accent: CODERA_COLORS.brightTurquoise },
    { dx: 215, dy: 185, rot: -8, accent: CODERA_COLORS.statusSuccess },
  ];

  return (
    <MotionStage sceneStartSec={27.05} zoomFrom={1.0} zoomTo={1.06} seed={402} particleCount={22}>
      <div
        style={{
          position: 'relative',
          width: 740,
          height: 740,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 6 Multiplying Design Artboards Bursting Outward */}
        {cards.map((card, idx) => {
          const tx = card.dx * burstSpring;
          const ty = card.dy * burstSpring;
          const sc = interpolate(burstSpring, [0, 1], [0.45, 1]);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 196,
                height: 228,
                borderRadius: 24,
                backgroundColor: hexToRgba('#021B22', 0.93),
                border: `2px solid ${hexToRgba(card.accent, 0.78)}`,
                boxShadow: `0 20px 44px rgba(1, 14, 18, 0.75), 0 0 24px ${hexToRgba(card.accent, 0.26)}`,
                transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${(card.rot * burstSpring).toFixed(1)}deg) scale(${sc.toFixed(3)})`,
                opacity: burstSpring,
                padding: 18,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Unique minimalist geometric graphic inside each generated artboard */}
              <div
                style={{
                  flex: 1,
                  borderRadius: 14,
                  background: `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.surfaceElevated, 0.75)}, ${hexToRgba('#02161C', 0.9)})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="110" height="110" viewBox="0 0 110 110">
                  {idx % 3 === 0 ? (
                    <>
                      <polygon points="55,14 94,86 16,86" fill={hexToRgba(card.accent, 0.32)} stroke={card.accent} strokeWidth="3" />
                      <circle cx="55" cy="58" r="14" fill={CODERA_COLORS.offWhite} />
                    </>
                  ) : idx % 3 === 1 ? (
                    <>
                      <rect x="20" y="20" width="70" height="70" rx="18" fill={hexToRgba(card.accent, 0.28)} stroke={card.accent} strokeWidth="3" />
                      <circle cx="55" cy="55" r="20" fill="none" stroke={CODERA_COLORS.offWhite} strokeWidth="3" />
                    </>
                  ) : (
                    <>
                      <circle cx="44" cy="55" r="28" fill={hexToRgba(card.accent, 0.35)} stroke={card.accent} strokeWidth="2.5" />
                      <circle cx="68" cy="55" r="28" fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.25)} stroke={CODERA_COLORS.offWhite} strokeWidth="2.5" />
                    </>
                  )}
                </svg>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <span style={{ flex: 1, height: 8, borderRadius: 99, backgroundColor: card.accent }} />
                <span style={{ width: 28, height: 8, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.35) }} />
              </div>
            </div>
          );
        })}

        {/* Central Master Vector Canvas with Live Drawing Bezier Curve + Pen Tool */}
        <div
          style={{
            position: 'relative',
            zIndex: 4,
            width: 244,
            height: 244,
            borderRadius: 36,
            background: `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.85)}, ${hexToRgba('#021B22', 0.98)})`,
            border: `3px solid ${CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 26px 64px rgba(1, 14, 18, 0.85), 0 0 46px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.5)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="180" height="180" viewBox="0 0 180 180" style={{ position: 'absolute' }}>
            <path
              d="M 28 134 C 52 34, 128 34, 152 134"
              fill="none"
              stroke={CODERA_COLORS.brightTurquoise}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="240"
              strokeDashoffset={240 * (1 - drawProg)}
            />
            <circle cx="28" cy="134" r="6" fill={CODERA_COLORS.offWhite} />
            <circle cx="152" cy="134" r="6" fill={CODERA_COLORS.offWhite} />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <PenTool size={58} color={CODERA_COLORS.offWhite} />
            <Layers size={30} color={CODERA_COLORS.brightTurquoise} />
          </div>
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 04c (30.10s - 34.55s): Engineer + Isometric CAD Complex Problem Solver
 * "والمهندس اللي يواكب التكنولوجيا ممكن يحل مشاكل أكثر تعقيداً"
 * ============================================================================ */
const Scene04cEngineerCadSolver: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  // 3 complex system nodes lock & solve sequentially right as speaker says "يحل مشاكل أكثر تعقيداً"
  const s1 = frame >= 52;
  const s2 = frame >= 76;
  const s3 = frame >= 98;
  const allSolved = s3;

  const nodes = [
    { x: 165, y: 205, solved: s1 },
    { x: 535, y: 205, solved: s2 },
    { x: 350, y: 525, solved: s3 },
    { x: 165, y: 455, solved: s1 },
    { x: 535, y: 455, solved: s2 },
    { x: 350, y: 145, solved: s3 },
  ];

  const edges: Array<[number, number]> = [
    [0, 5],
    [5, 1],
    [1, 4],
    [4, 2],
    [2, 3],
    [3, 0],
    [0, 4],
    [1, 3],
    [5, 2],
  ];

  return (
    <MotionStage
      sceneStartSec={30.1}
      zoomFrom={1.0}
      zoomTo={1.05}
      accentColor={allSolved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
      seed={403}
    >
      <div
        style={{
          position: 'relative',
          width: 700,
          height: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.84, 1]).toFixed(3)})`,
        }}
      >
        <svg width="700" height="700" viewBox="0 0 700 700">
          {/* Outer Rotating CAD Target Calibration Rings */}
          <circle
            cx="350"
            cy="335"
            r="292"
            fill="none"
            stroke={hexToRgba(allSolved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise, 0.42)}
            strokeWidth="2.5"
            strokeDasharray="32 16 10 16"
            strokeDashoffset={-frame * 2.2}
          />
          <circle
            cx="350"
            cy="335"
            r="248"
            fill="none"
            stroke={hexToRgba(CODERA_COLORS.silver, 0.25)}
            strokeWidth="1.5"
            strokeDasharray="10 14"
            strokeDashoffset={frame * 1.8}
          />

          {/* Interconnected System Topology Edges */}
          {edges.map(([a, b], ei) => {
            const na = nodes[a];
            const nb = nodes[b];
            const solvedEdge = na.solved && nb.solved;
            return (
              <line
                key={ei}
                x1={na.x}
                y1={na.y}
                x2={nb.x}
                y2={nb.y}
                stroke={solvedEdge ? CODERA_COLORS.statusSuccess : hexToRgba(CODERA_COLORS.statusWarning, 0.55)}
                strokeWidth={solvedEdge ? 4 : 2.5}
                strokeDasharray={solvedEdge ? 'none' : '10 10'}
                strokeDashoffset={solvedEdge ? 0 : -frame * 1.8}
              />
            );
          })}

          {/* Central Rotating Isometric Engineering Core */}
          <g transform={`translate(350 335) rotate(${(frame * 0.8).toFixed(1)})`}>
            <polygon
              points="0,-96 84,-48 84,48 0,96 -84,48 -84,-48"
              fill={hexToRgba('#021B22', 0.94)}
              stroke={allSolved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
              strokeWidth="4"
            />
            <polygon
              points="0,-58 50,-29 50,29 0,58 -50,29 -50,-29"
              fill={hexToRgba(allSolved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.primaryTurquoise, 0.26)}
              stroke={CODERA_COLORS.offWhite}
              strokeWidth="2"
            />
          </g>

          {/* Animated System Nodes Snapping from Amber -> Solved Green */}
          {nodes.map((n, ni) => (
            <g key={ni}>
              <circle
                cx={n.x}
                cy={n.y}
                r={n.solved ? 30 : 24}
                fill={hexToRgba('#021B22', 0.96)}
                stroke={n.solved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.statusWarning}
                strokeWidth="3.5"
              />
              <circle
                cx={n.x}
                cy={n.y}
                r="9"
                fill={n.solved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.statusWarning}
              />
            </g>
          ))}
        </svg>

        {/* Center Status Icon */}
        <div style={{ position: 'absolute', top: '48%', left: '50%', transform: 'translate(-50%, -50%)' }}>
          {allSolved ? (
            <Check size={64} strokeWidth={3} color={CODERA_COLORS.statusSuccess} />
          ) : (
            <Cpu size={58} color={CODERA_COLORS.brightTurquoise} />
          )}
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 05 (34.55s - 38.65s): Pivot Question -> Don't Rely on Paper Degree Alone
 * "طيب، إيش المطلوب منك الآن؟ لا تعتمدش على الشهادة وحدها"
 * ============================================================================ */
const Scene05BeyondDegree: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "لا تعتمدش على الشهادة وحدها" begins at local ~52f (36.3s)
  const dismissAt = 50;
  const isDismiss = frame >= dismissAt;
  const radarPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const xPop = spring({ frame: Math.max(0, frame - dismissAt), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const expandPortal = spring({ frame: Math.max(0, frame - 74), fps, config: STUDIO_DEFAULTS.spring.smooth });

  return (
    <MotionStage
      sceneStartSec={34.55}
      zoomFrom={1.01}
      zoomTo={1.055}
      accentColor={isDismiss ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.primaryTurquoise}
      seed={505}
    >
      <div
        style={{
          position: 'relative',
          width: 740,
          height: 740,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Phase 1: Radar Lock Target ("طيب، إيش المطلوب منك الآن؟") */}
        {!isDismiss && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: radarPop,
              transform: `scale(${interpolate(radarPop, [0, 1], [0.72, 1]).toFixed(3)})`,
            }}
          >
            <svg width="480" height="480" viewBox="0 0 480 480" style={{ position: 'absolute' }}>
              {[120, 175, 225].map((r, ri) => (
                <circle
                  key={ri}
                  cx="240"
                  cy="240"
                  r={r}
                  fill="none"
                  stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.55 - ri * 0.14)}
                  strokeWidth="2.5"
                  strokeDasharray="24 18"
                  strokeDashoffset={(ri % 2 === 0 ? -1 : 1) * frame * (2.6 - ri * 0.5)}
                />
              ))}
            </svg>
            <div
              style={{
                width: 190,
                height: 190,
                borderRadius: '50%',
                backgroundColor: hexToRgba('#021B22', 0.94),
                border: `3px solid ${CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 0 54px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.5)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Compass size={96} color={CODERA_COLORS.brightTurquoise} style={{ transform: `rotate(${(frame * 2.2).toFixed(1)}deg)` }} />
            </div>
          </div>
        )}

        {/* Phase 2: Paper Diploma Dismissed (Left) vs Radiant Multi-Skill Orbit (Right) */}
        {isDismiss && (
          <div
            dir="ltr"
            style={{
              width: 720,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
            }}
          >
            {/* Paper Diploma Scroll with Animated Red X Dismiss */}
            <div
              style={{
                position: 'relative',
                width: 240,
                height: 290,
                borderRadius: 28,
                backgroundColor: hexToRgba('#021B22', 0.88),
                border: `2.5px solid ${hexToRgba(CODERA_COLORS.statusError, 0.78)}`,
                boxShadow: `0 18px 46px rgba(1, 14, 18, 0.75), 0 0 30px ${hexToRgba(CODERA_COLORS.statusError, 0.25)}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                opacity: interpolate(expandPortal, [0, 1], [1, 0.7]),
                transform: `scale(${interpolate(expandPortal, [0, 1], [1.04, 0.92]).toFixed(3)})`,
              }}
            >
              <ScrollText size={108} color={hexToRgba(CODERA_COLORS.silver, 0.52)} />
              <div style={{ width: 120, height: 8, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.silver, 0.25) }} />
              {/* Crisp Red Slash Ring */}
              <div
                style={{
                  position: 'absolute',
                  width: 140,
                  height: 140,
                  borderRadius: '50%',
                  backgroundColor: hexToRgba('#02141A', 0.72),
                  border: `4px solid ${CODERA_COLORS.statusError}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${interpolate(xPop, [0, 1], [0.4, 1]).toFixed(3)})`,
                  opacity: xPop,
                }}
              >
                <X size={84} strokeWidth={3.4} color={CODERA_COLORS.statusError} />
              </div>
            </div>

            {/* Expanding Luminous Multi-Skill Portal Constellation */}
            <div
              style={{
                position: 'relative',
                width: 340,
                height: 340,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: expandPortal,
                transform: `scale(${interpolate(expandPortal, [0, 1], [0.65, 1]).toFixed(3)})`,
              }}
            >
              <svg width="340" height="340" viewBox="0 0 340 340" style={{ position: 'absolute' }}>
                <circle
                  cx="170"
                  cy="170"
                  r="152"
                  fill="none"
                  stroke={CODERA_COLORS.brightTurquoise}
                  strokeWidth="3"
                  strokeDasharray="28 16"
                  strokeDashoffset={-frame * 3.2}
                />
                <circle
                  cx="170"
                  cy="170"
                  r="116"
                  fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.16)}
                  stroke={CODERA_COLORS.statusSuccess}
                  strokeWidth="2"
                />
              </svg>
              <div
                style={{
                  width: 144,
                  height: 144,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${CODERA_COLORS.brightTurquoise} 0%, ${CODERA_COLORS.darkTurquoise} 78%)`,
                  boxShadow: `0 0 54px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.65)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Rocket size={72} color={CODERA_COLORS.offWhite} />
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 06 (38.65s - 47.55s): 4-Module Animated PCB Action Grid
 * "تعلّم مهارات خارج تخصصك، وواكب التكنولوجيا، واشتغل على مشاريع حقيقية، وتعلّم كيف تستخدم الذكاء الاصطناعي في مجالك"
 * ============================================================================ */
const Scene06ModularActionHub: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exact synced activations (scene starts at 38.65s):
  const m1At = 6; // مهارات خارج تخصصك
  const m2At = 66; // واكب التكنولوجيا
  const m3At = 104; // مشاريع حقيقية
  const m4At = 168; // الذكاء الاصطناعي في مجالك

  const s1 = spring({ frame: Math.max(0, frame - m1At), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const s2 = spring({ frame: Math.max(0, frame - m2At), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const s3 = spring({ frame: Math.max(0, frame - m3At), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const s4 = spring({ frame: Math.max(0, frame - m4At), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  const allLit = frame >= m4At;

  const boxStyle = (active: boolean, sp: number, finalBoost = false): React.CSSProperties => ({
    borderRadius: 28,
    backgroundColor: hexToRgba('#021B22', active ? 0.94 : 0.56),
    border: `2.5px solid ${
      finalBoost
        ? CODERA_COLORS.statusSuccess
        : active
          ? CODERA_COLORS.brightTurquoise
          : hexToRgba(CODERA_COLORS.lightSilver, 0.16)
    }`,
    boxShadow: active
      ? `0 22px 52px rgba(1, 14, 18, 0.78), 0 0 32px ${hexToRgba(
          finalBoost ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise,
          0.34
        )}`
      : 'none',
    padding: 24,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    opacity: active ? Math.max(0.2, sp) : 0.26,
    transform: `scale(${active ? interpolate(sp, [0, 1], [0.8, 1]).toFixed(3) : '0.93'})`,
  });

  return (
    <MotionStage
      sceneStartSec={38.65}
      zoomFrom={1.0}
      zoomTo={1.05}
      accentColor={allLit ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
      seed={606}
    >
      <div
        dir="ltr"
        style={{
          position: 'relative',
          width: 740,
          height: 740,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 32,
        }}
      >
        {/* Module 1: Cross-Disciplinary Skills (Expanding Interlocking Venn Circles) */}
        <div style={boxStyle(frame >= m1At, s1)}>
          <svg width="240" height="220" viewBox="0 0 240 220">
            <circle cx="120" cy="84" r="54" fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.25)} stroke={CODERA_COLORS.brightTurquoise} strokeWidth="3" />
            <circle
              cx={120 - 38 * s1}
              cy={138}
              r="50"
              fill={hexToRgba(CODERA_COLORS.brightTurquoise, 0.18)}
              stroke={CODERA_COLORS.offWhite}
              strokeWidth="2.5"
            />
            <circle
              cx={120 + 38 * s1}
              cy={138}
              r="50"
              fill={hexToRgba(CODERA_COLORS.statusSuccess, 0.2)}
              stroke={CODERA_COLORS.statusSuccess}
              strokeWidth="2.5"
            />
          </svg>
          <Compass size={42} color={CODERA_COLORS.offWhite} style={{ position: 'absolute' }} />
        </div>

        {/* Module 2: Track Technology (Live Sweeping Tech Radar + Signal Waves) */}
        <div style={boxStyle(frame >= m2At, s2)}>
          <svg width="240" height="220" viewBox="0 0 240 220">
            <circle cx="120" cy="110" r="88" fill="none" stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)} strokeWidth="2" />
            <circle cx="120" cy="110" r="58" fill="none" stroke={hexToRgba(CODERA_COLORS.brightTurquoise, 0.5)} strokeWidth="2" />
            <circle cx="120" cy="110" r="28" fill={hexToRgba(CODERA_COLORS.primaryTurquoise, 0.3)} stroke={CODERA_COLORS.brightTurquoise} strokeWidth="2.5" />
            {/* Sweeping radar line */}
            <line
              x1="120"
              y1="110"
              x2={120 + Math.cos(frame * 0.1) * 88}
              y2={110 + Math.sin(frame * 0.1) * 88}
              stroke={CODERA_COLORS.brightTurquoise}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Radar ping dots */}
            <circle cx="164" cy="76" r="7" fill={CODERA_COLORS.statusSuccess} opacity={0.45 + 0.55 * Math.sin(frame * 0.2)} />
            <circle cx="82" cy="146" r="6" fill={CODERA_COLORS.brightTurquoise} opacity={0.45 + 0.55 * Math.cos(frame * 0.18)} />
          </svg>
          <Radio size={38} color={CODERA_COLORS.offWhite} style={{ position: 'absolute' }} />
        </div>

        {/* Module 3: Build Real Projects (Live App Window Assembling Layer by Layer + Rocket) */}
        <div style={boxStyle(frame >= m3At, s3)}>
          <div
            style={{
              width: 238,
              height: 204,
              borderRadius: 18,
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.85),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}`,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: CODERA_COLORS.statusSuccess }} />
                <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: CODERA_COLORS.brightTurquoise }} />
              </div>
              <Rocket size={28} color={CODERA_COLORS.brightTurquoise} />
            </div>
            <div style={{ height: 42, borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35), border: `1px solid ${CODERA_COLORS.brightTurquoise}` }} />
            <div style={{ flex: 1, display: 'flex', gap: 10 }}>
              <div style={{ flex: 1, borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.14) }} />
              <div style={{ flex: 1, borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.26), border: `1px solid ${CODERA_COLORS.statusSuccess}` }} />
            </div>
          </div>
        </div>

        {/* Module 4: Integrate AI into Your Field (Radiant AI Core Powering Connected Nodes) */}
        <div style={boxStyle(frame >= m4At, s4, allLit)}>
          <svg width="240" height="220" viewBox="0 0 240 220">
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const ang = (i / 6) * Math.PI * 2 + frame * 0.03;
              const x = 120 + Math.cos(ang) * 78;
              const y = 110 + Math.sin(ang) * 78;
              return (
                <g key={i}>
                  <line x1="120" y1="110" x2={x} y2={y} stroke={CODERA_COLORS.statusSuccess} strokeWidth="2.5" />
                  <circle cx={x} cy={y} r="10" fill={CODERA_COLORS.brightTurquoise} />
                </g>
              );
            })}
            <circle cx="120" cy="110" r="42" fill={hexToRgba('#021B22', 0.96)} stroke={CODERA_COLORS.statusSuccess} strokeWidth="3.5" />
          </svg>
          <Sparkles size={46} color={CODERA_COLORS.statusSuccess} style={{ position: 'absolute' }} />
        </div>

        {/* Central Power Bridge Hub Linking All 4 Modules */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 82,
            height: 82,
            borderRadius: '50%',
            backgroundColor: '#021B22',
            border: `3px solid ${allLit ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 0 36px ${hexToRgba(allLit ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise, 0.65)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 5,
          }}
        >
          <Zap size={38} color={allLit ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise} />
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 07 (47.55s - 53.35s): Dynamic Job Market Wave vs Static Knowledge Gap
 * "لأن سوق العمل مش ثابت، والمعلومات اللي تتعلمها اليوم ممكن ما تكون كافية بعد أربع سنوات"
 * ============================================================================ */
const Scene07MarketGapWave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const areaGradId = `codera-s07-area-${uid}`;
  const lineGradId = `codera-s07-line-${uid}`;

  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  // Morph year 2026 -> 2030 right on "اليوم ... بعد أربع سنوات" (~50.8s -> local 96f)
  const yearProg = interpolate(frame, [88, 158], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const yearDisplay = Math.round(2026 + yearProg * 4);

  // Live surging oscillating market demand curve
  const { curvePath, areaPath, lastX, lastY } = React.useMemo(() => {
    const pts: Array<[number, number]> = [];
    const steps = 40;
    const progressEnd = interpolate(frame, [0, 150], [0.35, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const count = Math.max(4, Math.round(steps * progressEnd));
    for (let i = 0; i <= count; i++) {
      const t = i / steps;
      const x = 36 + t * 648;
      // Market climbs steeply while oscillating dynamically
      const trendY = 390 - t * 265;
      const wave = Math.sin(t * 14 - frame * 0.14) * 26 + Math.cos(t * 7 + frame * 0.08) * 14;
      const y = Math.max(62, Math.min(430, trendY + wave));
      pts.push([x, y]);
    }
    const line = pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const last = pts[pts.length - 1];
    const area = `${line} L ${last[0].toFixed(1)} 450 L 36 450 Z`;
    return { curvePath: line, areaPath: area, lastX: last[0], lastY: last[1] };
  }, [frame]);

  return (
    <MotionStage sceneStartSec={47.55} zoomFrom={1.0} zoomTo={1.055} seed={707}>
      <div
        dir="ltr"
        style={{
          width: 740,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 30,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [26, 0]).toFixed(1)}px)`,
        }}
      >
        {/* Dynamic Year Counter Capsule (2026 -> 2030) */}
        <div
          style={{
            padding: '14px 44px',
            borderRadius: 999,
            backgroundColor: hexToRgba('#021B22', 0.94),
            border: `2.5px solid ${yearDisplay >= 2030 ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 0 38px ${hexToRgba(yearDisplay >= 2030 ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise, 0.45)}`,
            fontFamily: STUDIO_DEFAULTS.typography.codeFont,
            fontSize: 54,
            fontWeight: 900,
            letterSpacing: '0.12em',
            color: yearDisplay >= 2030 ? CODERA_COLORS.statusWarning : CODERA_COLORS.offWhite,
          }}
        >
          {yearDisplay}
        </div>

        {/* High-Craft Glass Telemetry Chart: Surging Market Wave vs Flat Outdated Knowledge */}
        <div
          style={{
            width: 740,
            height: 500,
            borderRadius: 30,
            backgroundColor: hexToRgba('#021B22', 0.94),
            border: `2px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.65)}`,
            boxShadow: '0 28px 66px rgba(1, 14, 18, 0.82)',
            padding: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="720" height="480" viewBox="0 0 720 480">
            <defs>
              <linearGradient id={areaGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={CODERA_COLORS.brightTurquoise} stopOpacity="0.4" />
                <stop offset="100%" stopColor={CODERA_COLORS.darkTurquoise} stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id={lineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={CODERA_COLORS.primaryTurquoise} />
                <stop offset="100%" stopColor={CODERA_COLORS.brightTurquoise} />
              </linearGradient>
            </defs>

            {/* Horizontal subtle reference lines */}
            {[110, 210, 310, 410].map((gy) => (
              <line key={gy} x1="36" y1={gy} x2="684" y2={gy} stroke={hexToRgba(CODERA_COLORS.lightSilver, 0.1)} strokeWidth="1.5" />
            ))}

            {/* Flat Dashed Line: Static Old Knowledge */}
            <line
              x1="36"
              y1="382"
              x2="684"
              y2="382"
              stroke={hexToRgba(CODERA_COLORS.statusWarning, 0.72)}
              strokeWidth="4"
              strokeDasharray="14 12"
            />

            {/* Vertical Gap Indicator Brace once market outpaces static line */}
            {lastX > 320 && (
              <g opacity={yearProg}>
                <line
                  x1={lastX}
                  y1={lastY + 14}
                  x2={lastX}
                  y2={376}
                  stroke={CODERA_COLORS.statusWarning}
                  strokeWidth="3.5"
                  strokeDasharray="6 6"
                />
                <circle cx={lastX} cy="382" r="8" fill={CODERA_COLORS.statusWarning} />
              </g>
            )}

            {/* Live Surging Market Curve + Glowing Area Fill */}
            <path d={areaPath} fill={`url(#${areaGradId})`} />
            <path d={curvePath} fill="none" stroke={`url(#${lineGradId})`} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

            {/* Leading Live Pulse Beacon */}
            <circle cx={lastX} cy={lastY} r="18" fill={hexToRgba(CODERA_COLORS.brightTurquoise, 0.3)} />
            <circle cx={lastX} cy={lastY} r="9" fill={CODERA_COLORS.offWhite} stroke={CODERA_COLORS.brightTurquoise} strokeWidth="3" />
          </svg>
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 08 (53.35s - 58.60s): Climax — Break Out of Static Box -> Future Ascent
 * "لا تدرس عشان تتخرج فقط، ادرس عشان تكون قادر تتكيف مع المستقبل"
 * ============================================================================ */
const Scene08FutureAscent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pivot to Future Ascent at local 58f (55.3s: "ادرس عشان تكون قادر تتكيف مع المستقبل")
  const pivotAt = 56;
  const isSoaring = frame >= pivotAt;
  const soarSpring = spring({ frame: Math.max(0, frame - pivotAt), fps, config: STUDIO_DEFAULTS.spring.smooth });
  const boxPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <MotionStage
      sceneStartSec={53.35}
      zoomFrom={1.0}
      zoomTo={1.07}
      accentColor={isSoaring ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.metallicGray}
      seed={808}
      particleCount={30}
    >
      <div
        style={{
          position: 'relative',
          width: 720,
          height: 760,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Phase 1: Static Graduation Cap Trapped Inside Rigid Dim Box */}
        {!isSoaring && (
          <div
            style={{
              width: 310,
              height: 310,
              borderRadius: 28,
              backgroundColor: hexToRgba('#02181E', 0.92),
              border: `3px dashed ${hexToRgba(CODERA_COLORS.metallicGray, 0.72)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: boxPop,
              transform: `scale(${interpolate(boxPop, [0, 1], [0.8, 1]).toFixed(3)})`,
            }}
          >
            <GraduationCap size={126} color={CODERA_COLORS.silver} strokeWidth={1.7} />
          </div>
        )}

        {/* Phase 2: Shattered Boundaries -> Radiant Ascending Future Horizon & Delta Rocket */}
        {isSoaring && (
          <div
            style={{
              position: 'relative',
              width: 700,
              height: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Concentric Future Horizon Portal Rings */}
            <svg width="680" height="680" viewBox="0 0 680 680" style={{ position: 'absolute' }}>
              {[130, 195, 260, 318].map((r, ri) => (
                <circle
                  key={ri}
                  cx="340"
                  cy="340"
                  r={r * (0.65 + soarSpring * 0.35)}
                  fill="none"
                  stroke={hexToRgba(
                    ri === 0 ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise,
                    0.65 - ri * 0.13
                  )}
                  strokeWidth={3.5 - ri * 0.5}
                  strokeDasharray={ri % 2 === 0 ? '36 18' : '14 14'}
                  strokeDashoffset={(ri % 2 === 0 ? -1 : 1) * frame * (3.2 - ri * 0.5)}
                />
              ))}

              {/* Ascending Kinetic Energy Exhaust Trail */}
              <polygon
                points="340,380 286,620 394,620"
                fill={hexToRgba(CODERA_COLORS.brightTurquoise, 0.28 * soarSpring)}
              />
            </svg>

            {/* Soaring Radiant Future Core */}
            <div
              style={{
                width: 224,
                height: 224,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${CODERA_COLORS.brightTurquoise} 0%, ${CODERA_COLORS.primaryTurquoise} 52%, #021B22 100%)`,
                border: `4px solid ${CODERA_COLORS.offWhite}`,
                boxShadow: `0 0 80px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.72)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${interpolate(soarSpring, [0, 1], [110, -28]).toFixed(1)}px) scale(${interpolate(soarSpring, [0, 1], [0.6, 1.08]).toFixed(3)})`,
              }}
            >
              <Rocket size={108} color={CODERA_COLORS.offWhite} strokeWidth={2} />
            </div>
          </div>
        )}
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Scene 09 (58.60s - 65.50s): Interactive Dual-Force Scale + Comment & Share UI
 * "الآن اكتب لي بالتعليقات: هل تتوقع إن الذكاء الاصطناعي بيهدده أو بيطوره؟ شير الفيديو لأصحابك"
 * ============================================================================ */
const Scene09InteractiveDebate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const threatActive = frame >= 106 && frame < 146; // "بيهدده"
  const upgradeActive = frame >= 146; // "أو بيطوره؟"
  const sharePop = spring({ frame: Math.max(0, frame - 168), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  const tiltDeg = threatActive
    ? interpolate(frame, [106, 122], [0, -12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : upgradeActive
      ? interpolate(frame, [146, 162], [-12, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : Math.sin(frame * 0.08) * 3;

  return (
    <MotionStage
      sceneStartSec={58.6}
      zoomFrom={1.0}
      zoomTo={1.05}
      accentColor={threatActive ? CODERA_COLORS.statusError : CODERA_COLORS.brightTurquoise}
      seed={909}
    >
      <div
        style={{
          width: 740,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 58,
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.85, 1]).toFixed(3)})`,
        }}
      >
        {/* Interactive Mechanical Fulcrum Balance Beam (Threat VS Evolution) */}
        <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            dir="ltr"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
              transform: `rotate(${tiltDeg.toFixed(2)}deg)`,
            }}
          >
            {/* Beam bar behind orbs */}
            <div
              style={{
                position: 'absolute',
                left: 120,
                right: 120,
                top: '50%',
                height: 6,
                borderRadius: 99,
                background: `linear-gradient(90deg, ${CODERA_COLORS.statusError}, ${CODERA_COLORS.lightSilver}, ${CODERA_COLORS.brightTurquoise})`,
                opacity: 0.72,
              }}
            />

            {/* Left Orb: THREAT */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 248,
                height: 248,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${hexToRgba(CODERA_COLORS.statusError, threatActive ? 0.42 : 0.18)} 0%, ${hexToRgba('#021B22', 0.96)} 74%)`,
                border: `3.5px solid ${threatActive ? CODERA_COLORS.statusError : hexToRgba(CODERA_COLORS.statusError, 0.55)}`,
                boxShadow: threatActive
                  ? `0 0 64px ${hexToRgba(CODERA_COLORS.statusError, 0.7)}`
                  : '0 18px 42px rgba(1, 14, 18, 0.72)',
                transform: `scale(${threatActive ? 1.12 : 0.95})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={104} strokeWidth={2.2} color={CODERA_COLORS.statusError} />
            </div>

            {/* Center Fulcrum VS Hub */}
            <div
              style={{
                position: 'relative',
                zIndex: 3,
                width: 96,
                height: 96,
                borderRadius: '50%',
                backgroundColor: '#021B22',
                border: `3px solid ${CODERA_COLORS.lightSilver}`,
                boxShadow: '0 12px 30px rgba(1, 14, 18, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 32,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
              }}
            >
              VS
            </div>

            {/* Right Orb: UPGRADE / EVOLUTION */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 248,
                height: 248,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${hexToRgba(CODERA_COLORS.brightTurquoise, upgradeActive ? 0.44 : 0.18)} 0%, ${hexToRgba('#021B22', 0.96)} 74%)`,
                border: `3.5px solid ${upgradeActive ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}`,
                boxShadow: upgradeActive
                  ? `0 0 68px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.74)}`
                  : '0 18px 42px rgba(1, 14, 18, 0.72)',
                transform: `scale(${upgradeActive ? 1.14 : 0.95})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Rocket size={104} strokeWidth={2.2} color={CODERA_COLORS.brightTurquoise} />
            </div>
          </div>

          {/* Fulcrum Pedestal Triangle */}
          <div
            style={{
              marginTop: 14,
              width: 0,
              height: 0,
              borderLeft: '28px solid transparent',
              borderRight: '28px solid transparent',
              borderBottom: `34px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.65)}`,
            }}
          />
        </div>

        {/* Interactive Animated Comment Bubble (with pulsing dots) & Share Icon */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <div
            style={{
              padding: '22px 34px',
              borderRadius: 30,
              backgroundColor: hexToRgba('#021B22', 0.94),
              border: `2.5px solid ${CODERA_COLORS.brightTurquoise}`,
              boxShadow: `0 16px 40px rgba(1, 14, 18, 0.72), 0 0 32px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.4)}`,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              transform: `translateY(${(Math.sin(frame * 0.15) * 6).toFixed(1)}px)`,
            }}
          >
            <MessageCircle size={54} color={CODERA_COLORS.brightTurquoise} />
            {/* Animated typing dots */}
            <div style={{ display: 'flex', gap: 8 }}>
              {[0, 1, 2].map((di) => (
                <span
                  key={di}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: CODERA_COLORS.brightTurquoise,
                    transform: `translateY(${(Math.sin(frame * 0.24 - di * 0.9) * 5).toFixed(1)}px)`,
                  }}
                />
              ))}
            </div>
          </div>

          {frame >= 166 && (
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: 30,
                background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                border: `2.5px solid ${CODERA_COLORS.statusSuccess}`,
                boxShadow: `0 0 42px ${hexToRgba(CODERA_COLORS.statusSuccess, 0.62)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: sharePop,
                transform: `scale(${interpolate(sharePop, [0, 1], [0.5, 1.06]).toFixed(3)})`,
              }}
            >
              <Share2 size={54} color={CODERA_COLORS.offWhite} />
            </div>
          )}
        </div>
      </div>
    </MotionStage>
  );
};

/* ============================================================================
 * Click-Free Voice-Ducked Studio SFX Cues (Official CODERA Signature SFX Pack)
 * ============================================================================ */
const SFX_CUES: StudioSfxCue[] = [
  { id: 's01-in', sec: 0.02, src: BRAND_THEME.assets.coderaSfx.hitSub, durationFrames: 24, volume: 0.2 },
  { id: 's01-q', sec: 2.95, src: BRAND_THEME.assets.coderaSfx.chimeBright, durationFrames: 18, volume: 0.16 },
  { id: 's02-tr', sec: 6.78, src: BRAND_THEME.assets.coderaSfx.whooshLock, durationFrames: 28, volume: 0.18 },
  { id: 's02-p1', sec: 8.28, src: BRAND_THEME.assets.coderaSfx.popSnappy, durationFrames: 8, volume: 0.16 },
  { id: 's02-p2', sec: 9.15, src: BRAND_THEME.assets.coderaSfx.popWarm, durationFrames: 10, volume: 0.16 },
  { id: 's02-p3', sec: 10.02, src: BRAND_THEME.assets.coderaSfx.tapUi, durationFrames: 6, volume: 0.16 },
  { id: 's02-p4', sec: 11.25, src: BRAND_THEME.assets.coderaSfx.uiChord, durationFrames: 16, volume: 0.16 },
  { id: 's02-timer', sec: 15.55, src: BRAND_THEME.assets.coderaSfx.notifyRing, durationFrames: 18, volume: 0.17 },
  { id: 's03-tr', sec: 16.28, src: BRAND_THEME.assets.coderaSfx.sweepAir, durationFrames: 28, volume: 0.16 },
  { id: 's03-no', sec: 18.42, src: BRAND_THEME.assets.coderaSfx.boomSub, durationFrames: 22, volume: 0.2 },
  { id: 's04a-tr', sec: 22.92, src: BRAND_THEME.assets.coderaSfx.whooshCinematic, durationFrames: 26, volume: 0.18 },
  { id: 's04a-type', sec: 23.45, src: BRAND_THEME.assets.coderaSfx.typingBurst, durationFrames: 60, volume: 0.12 },
  { id: 's04b-tr', sec: 26.98, src: BRAND_THEME.assets.coderaSfx.sweepHigh, durationFrames: 22, volume: 0.17 },
  { id: 's04c-tr', sec: 30.02, src: BRAND_THEME.assets.coderaSfx.shutterSnap, durationFrames: 18, volume: 0.18 },
  { id: 's05-tr', sec: 34.48, src: BRAND_THEME.assets.coderaSfx.dropSub, durationFrames: 22, volume: 0.2 },
  { id: 's06-tr', sec: 38.58, src: BRAND_THEME.assets.coderaSfx.whooshImpact, durationFrames: 28, volume: 0.18 },
  { id: 's06-n2', sec: 40.88, src: BRAND_THEME.assets.coderaSfx.clickDouble, durationFrames: 18, volume: 0.16 },
  { id: 's06-n3', sec: 42.1, src: BRAND_THEME.assets.coderaSfx.clickTrio, durationFrames: 14, volume: 0.16 },
  { id: 's06-n4', sec: 44.28, src: BRAND_THEME.assets.coderaSfx.shimmerCascade, durationFrames: 26, volume: 0.15 },
  { id: 's07-tr', sec: 47.48, src: BRAND_THEME.assets.coderaSfx.bassSwell, durationFrames: 28, volume: 0.18 },
  { id: 's08-tr', sec: 53.28, src: BRAND_THEME.assets.coderaSfx.sweepAir, durationFrames: 28, volume: 0.16 },
  { id: 's08-soar', sec: 55.25, src: BRAND_THEME.assets.coderaSfx.chimeBright, durationFrames: 18, volume: 0.16 },
  { id: 's09-tr', sec: 58.52, src: BRAND_THEME.assets.coderaSfx.popTrioUp, durationFrames: 20, volume: 0.16 },
  { id: 's09-share', sec: 64.25, src: BRAND_THEME.assets.coderaSfx.popDeep, durationFrames: 12, volume: 0.17 },
  { id: 's10-outro', sec: 65.4, src: BRAND_THEME.assets.coderaSfx.whooshLock, durationFrames: 24, volume: 0.16 },
];

export const CoderaAiFutureJobsMain: React.FC = () => {
  const { scenes, starts, transitionFrames, totalDurationInFrames } = CODERA_AI_FUTURE_JOBS_CONFIG;

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.darkBackground }}>
      <CoderaFonts />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={scenes.hook}>
          <Scene01FourYearShift />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.aiTasks}>
          <Scene02AiStudioEngine />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.evolution}>
          <Scene03ShieldAndEvolution />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.programmer}>
          <Scene04aProgrammerVelocity />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.primaryTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.designer}>
          <Scene04bDesignerMultiply />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.engineer}>
          <Scene04cEngineerCadSolver />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.pivotDegree}>
          <Scene05BeyondDegree />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.actionPlan}>
          <Scene06ModularActionHub />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.marketWave}>
          <Scene07MarketGapWave />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.futureMindset}>
          <Scene08FutureAscent />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.threatOrUpgrade}>
          <Scene09InteractiveDebate />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'up' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.outro}>
          <SnappyStingOutro mode="codera-cta" ctaText="تابع كوديرا" soundVolume={0.18} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Studio-Microphone Mastered Voiceover (-14.5 LUFS, denoised, exact frame-0 alignment) */}
      <Audio src={staticFile('inputs/codera-ai-future-jobs/voiceover.wav')} volume={1} />

      {/* Subtle Voice-Ducked Ambient Atmospheric Bed */}
      <DuckedAtmosphereBed
        src="inputs/codera-ai-future-jobs/sfx/atmosphere-bed.wav"
        durationInFrames={totalDurationInFrames}
        baseVolume={0.03}
        getRms={getRms}
        duckStrength={0.5}
      />

      {/* Click-Free Voice-Ducked Transition & Visual-Beat SFX */}
      <FadedSfxTrack cues={SFX_CUES} getRms={getRms} defaultDuckStrength={0.38} />

      {/* Verbatim Word-by-Word Arabic RTL Captions (ONLY text on screen; hidden cleanly before Outro) */}
      <CoderaCaptions phrases={CODERA_AI_FUTURE_JOBS_CAPTIONS} hideAfterFrame={starts.outro - 6} />

      {/* Official Unmodified CODERA Top-Corner Signature + RTL Progress Bar */}
      <TopCornerSignature outroStartFrame={starts.outro} />
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 9:16 Pure CODERA Engineering Cover (Zero Anime Images — 1:1 Profile Grid Safe!)
 * ============================================================================ */
export const CoderaAiFutureJobsCover: React.FC = () => (
  <CoderaSocialCover
    categoryEn="AI & FUTURE CAREERS"
    titleAr="هل وظيفتك في أمان مع"
    highlightEn="AI"
    subtitleAr="كيف تتكيف مع مستقبل سوق العمل بالمهارات والمشاريع الحقيقية"
  />
);
