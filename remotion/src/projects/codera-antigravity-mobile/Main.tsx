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
  Bell,
  Bug,
  Check,
  CheckCircle2,
  Cloud,
  Code2,
  Coffee,
  Cpu,
  FolderGit2,
  Globe,
  GraduationCap,
  Hourglass,
  Laptop,
  Lock,
  MessageCircle,
  Monitor,
  Server,
  Share2,
  Smartphone,
  Sparkles,
  Terminal,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  BRAND_THEME,
  CODERA_COLORS,
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  CoderaSocialCover,
  DeviceMockup3D,
  EditorialCollageStage,
  FadedSfxTrack,
  HandDrawnAnnotation,
  ParticleField,
  STUDIO_DEFAULTS,
  SnappyStingOutro,
  StudioSceneTransition,
  ThreeGlassStage,
  TopCornerSignature,
  TornPaperCutout,
  createRmsLookup,
  hexToRgba,
  paperCutTransition,
  rtlForwardSlideTransition,
  softPushSlideTransition,
  whipPanTransition,
  zoomThroughTransition,
  type AudioEnvelopeData,
  type StudioSfxCue,
} from '../../shared';
import audioEnvelopeRaw from './audioEnvelope.json';
import { CODERA_ANTIGRAVITY_MOBILE_CAPTIONS } from './captions';
import { CODERA_ANTIGRAVITY_MOBILE_CONFIG } from './config';

const getRms = createRmsLookup(audioEnvelopeRaw as AudioEnvelopeData);

const EDITORIAL_PLATES = {
  outdoors: staticFile('inputs/codera-antigravity-mobile/editorial/bw-outdoors.png'),
  office: staticFile('inputs/codera-antigravity-mobile/editorial/bw-office.png'),
  campus: staticFile('inputs/codera-antigravity-mobile/editorial/bw-campus.png'),
} as const;

/* Shared compact editorial tag pill */
const EditorialBadge: React.FC<{
  label: string;
  light?: boolean;
  accent?: string;
}> = ({ label, light = false, accent = CODERA_COLORS.brightTurquoise }) => (
  <div
    dir="ltr"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 22px',
      borderRadius: 999,
      backgroundColor: light
        ? hexToRgba(CODERA_COLORS.darkBackground, 0.08)
        : hexToRgba('#021B22', 0.86),
      border: `1.5px solid ${light ? CODERA_COLORS.primaryTurquoise : hexToRgba(accent, 0.72)}`,
      boxShadow: light ? '0 6px 18px rgba(4, 47, 57, 0.08)' : `0 8px 24px rgba(1, 14, 18, 0.45)`,
    }}
  >
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: light ? CODERA_COLORS.primaryTurquoise : accent,
      }}
    />
    <span
      style={{
        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: '0.1em',
        color: light ? CODERA_COLORS.darkTurquoise : accent,
      }}
    >
      {label}
    </span>
  </div>
);

/* ============================================================================
 * Scene 01 (0.00s - 6.38s): 3D Glass Core + Closing/Locked Laptop Hook
 * "لحظة لحظة! تخيل تخرج من البيت واللابتوب حقك مقفل ومشروعك البرمجي لسه يتطور."
 * Style Mix: 3D Motion Design (ThreeGlassStage + GLSL) + Kinetic Typography
 * ============================================================================ */
const Scene01LockedLaptopHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rms = getRms(frame / Math.max(1, fps));

  // Beat 1 (0..54f / 0..0.90s): Kinetic "لحظة لحظة!" impact hook
  const isBeat1 = frame < 56;
  const hookPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });

  // Beat 2 (56..383f): Laptop lid slams shut & locks at 2.6s (~156f), while 3D crystal core keeps building!
  const beat2Pop = spring({ frame: Math.max(0, frame - 56), fps, config: STUDIO_DEFAULTS.spring.smooth });
  const lidCloseProg = Easing.inOut(Easing.cubic)(
    interpolate(frame, [130, 195], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );
  const lidAngle = interpolate(lidCloseProg, [0, 1], [-88, -6]);
  const isLocked = lidCloseProg > 0.85;
  const lockPop = spring({ frame: Math.max(0, frame - 186), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  // Live evolving project progress keeps surging even after laptop locks!
  const buildPct = Math.round(interpolate(frame, [175, 370], [42, 98], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.deepestNavy, overflow: 'hidden' }}>
      {/* Real Deterministic Three.js + GLSL Ocean-Teal Shader + Floating 3D Glass Core */}
      <div style={{ position: 'absolute', inset: 0, opacity: isBeat1 ? 0.55 : 0.88 }}>
        <ThreeGlassStage objectPreset="crystal-core" showShaderBackdrop />
      </div>

      {/* Top & bottom readability vignettes */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `linear-gradient(180deg, ${hexToRgba('#02161C', 0.78)} 0%, transparent 24%, transparent 64%, ${hexToRgba('#02161C', 0.9)} 100%)`,
        }}
      />

      {isBeat1 ? (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '220px 154px 410px 154px',
          }}
        >
          <div
            style={{
              transform: `scale(${interpolate(hookPop, [0, 1], [0.68, 1 + rms * 0.05]).toFixed(3)})`,
              opacity: hookPop,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              textAlign: 'center',
            }}
          >
            <EditorialBadge label="WAIT A SECOND" />
            <h1
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 108,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
                textShadow: `0 18px 46px rgba(1, 14, 18, 0.85)`,
                lineHeight: 1.12,
              }}
            >
              لحظة <span style={{ color: CODERA_COLORS.brightTurquoise }}>لحظة!</span>
            </h1>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '240px 154px 440px 154px',
            gap: 44,
            opacity: beat2Pop,
            transform: `translateY(${interpolate(beat2Pop, [0, 1], [28, 0]).toFixed(1)}px)`,
          }}
        >
          {/* 3D Perspective Laptop Hinged Slam-Shut + Lock Card */}
          <div
            style={{
              width: 680,
              padding: '34px 34px 38px',
              borderRadius: 30,
              backgroundColor: hexToRgba('#021B22', 0.86),
              border: `2px solid ${isLocked ? hexToRgba(CODERA_COLORS.lightSilver, 0.32) : CODERA_COLORS.brightTurquoise}`,
              boxShadow: '0 28px 66px rgba(1, 14, 18, 0.82)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 26,
            }}
          >
            {/* 3D Hinged Laptop Visualization */}
            <div style={{ perspective: 900, width: 320, height: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
              {/* Hinged Screen Lid */}
              <div
                style={{
                  width: 260,
                  height: 154,
                  borderRadius: '16px 16px 4px 4px',
                  background: `linear-gradient(155deg, ${CODERA_COLORS.surfaceElevated}, #02161C)`,
                  border: `3px solid ${isLocked ? CODERA_COLORS.metallicGray : CODERA_COLORS.brightTurquoise}`,
                  transformOrigin: 'bottom center',
                  transform: `rotateX(${lidAngle.toFixed(1)}deg)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isLocked ? 'none' : `0 0 28px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.4)}`,
                }}
              >
                <Laptop size={56} color={isLocked ? CODERA_COLORS.metallicGray : CODERA_COLORS.brightTurquoise} />
              </div>
              {/* Metallic Base */}
              <div
                style={{
                  width: 310,
                  height: 18,
                  borderRadius: '4px 4px 12px 12px',
                  background: `linear-gradient(90deg, ${CODERA_COLORS.metallicGray}, ${CODERA_COLORS.lightSilver}, ${CODERA_COLORS.metallicGray})`,
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  padding: '8px 20px',
                  borderRadius: 999,
                  backgroundColor: isLocked ? hexToRgba(CODERA_COLORS.statusWarning, 0.16) : hexToRgba(CODERA_COLORS.primaryTurquoise, 0.2),
                  border: `1.5px solid ${isLocked ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  transform: `scale(${isLocked ? interpolate(lockPop, [0, 1], [0.8, 1]).toFixed(3) : '1'})`,
                }}
              >
                <Lock size={22} color={isLocked ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise} />
                <span
                  dir="ltr"
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 20,
                    fontWeight: 800,
                    color: isLocked ? CODERA_COLORS.statusWarning : CODERA_COLORS.brightTurquoise,
                  }}
                >
                  {isLocked ? 'LAPTOP LOCKED · SLEEP' : 'LAPTOP CLOSING...'}
                </span>
              </div>
            </div>
          </div>

          {/* Live Evolving Project Module ("ومشروعك البرمجي لسه يتطور") */}
          {frame >= 220 && (
            <div
              style={{
                width: 680,
                padding: '26px 32px',
                borderRadius: 26,
                background: `linear-gradient(145deg, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.72)}, ${hexToRgba('#021B22', 0.94)})`,
                border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 22px 54px rgba(1, 14, 18, 0.8), 0 0 32px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.34)}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sparkles size={28} color={CODERA_COLORS.statusSuccess} />
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                      fontSize: 30,
                      fontWeight: 800,
                      color: CODERA_COLORS.offWhite,
                    }}
                  >
                    مشروعك البرمجي مستمر بالتطور
                  </span>
                </div>
                <span
                  dir="ltr"
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 24,
                    fontWeight: 800,
                    color: CODERA_COLORS.statusSuccess,
                  }}
                >
                  {buildPct}%
                </span>
              </div>
              <div style={{ height: 12, borderRadius: 99, backgroundColor: hexToRgba('#02161C', 0.9), overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${buildPct}%`,
                    height: '100%',
                    borderRadius: 99,
                    background: `linear-gradient(270deg, ${CODERA_COLORS.statusSuccess}, ${CODERA_COLORS.brightTurquoise})`,
                  }}
                />
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * Scene 02 (6.38s - 12.95s): Light Editorial Collage + Dual 3D Mobile Reveal
 * "جوجل أخيراً نزلت جوجل انتجريتي على الأندرويد والآيفون ووفرت علينا كمبرمجين وقت وجهد كبير"
 * Style Mix: Mixed Media Editorial Collage (Light #F4F7F9) + 3D Device Mockups
 * ============================================================================ */
const Scene02MobileReleaseCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const badgeTimePop = spring({ frame: Math.max(0, frame - 205), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  return (
    <EditorialCollageStage theme="light" grainOpacity={0.055}>
      {/* Background Torn-Paper B&W Architectural Sticker Layer cleanly above headline */}
      <div style={{ position: 'absolute', top: 190, left: -30, opacity: 0.44 }}>
        <TornPaperCutout
          src={EDITORIAL_PLATES.office}
          width={310}
          height={200}
          bwEditorial
          stickerBorder
          rotateDeg={-6}
          blurPx={1.4}
          enterFrame={4}
        />
      </div>

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '250px 130px 410px 130px',
          gap: 30,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            textAlign: 'center',
            opacity: headerPop,
            transform: `translateY(${interpolate(headerPop, [0, 1], [24, 0]).toFixed(1)}px)`,
          }}
        >
          <EditorialBadge label="ANDROID · IPHONE" light />
          <h2
            style={{
              margin: 0,
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 54,
              fontWeight: 900,
              color: CODERA_COLORS.darkBackground,
              lineHeight: 1.24,
            }}
          >
            قوة البرمجة أصبحت في{' '}
            <span style={{ color: CODERA_COLORS.primaryTurquoise }}>جوالك</span>
          </h2>
        </div>

        {/* Dual 3D Perspective Mobile Devices (Android & iPhone) */}
        <div
          dir="ltr"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
            position: 'relative',
          }}
        >
          <DeviceMockup3D
            device="phone"
            width={300}
            height={540}
            rotateYDeg={12}
            rotateXDeg={5}
            enterFrame={16}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: `radial-gradient(circle at 50% 25%, #074351 0%, ${CODERA_COLORS.deepestNavy} 85%)`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 16, fontWeight: 700, color: CODERA_COLORS.brightTurquoise }}>
                  ANDROID
                </span>
                <Smartphone size={22} color={CODERA_COLORS.brightTurquoise} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 92,
                    height: 92,
                    borderRadius: 26,
                    background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                    border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Cpu size={48} color={CODERA_COLORS.offWhite} />
                </div>
                <div style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 19, fontWeight: 700, color: CODERA_COLORS.offWhite }}>
                  Agent Active
                </div>
              </div>
              <div style={{ height: 10, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.25), overflow: 'hidden' }}>
                <div style={{ width: '78%', height: '100%', backgroundColor: CODERA_COLORS.brightTurquoise }} />
              </div>
            </div>
          </DeviceMockup3D>

          <DeviceMockup3D
            device="phone"
            width={300}
            height={540}
            rotateYDeg={-12}
            rotateXDeg={5}
            enterFrame={34}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: `radial-gradient(circle at 50% 25%, #074351 0%, ${CODERA_COLORS.deepestNavy} 85%)`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 16, fontWeight: 700, color: CODERA_COLORS.statusSuccess }}>
                  iPHONE · iOS
                </span>
                <Sparkles size={22} color={CODERA_COLORS.statusSuccess} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {['git sync · OK', 'prompt sent', 'tests 12/12 ✓'].map((line, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      backgroundColor: hexToRgba('#042F39', 0.9),
                      border: `1px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 16,
                      color: i === 2 ? CODERA_COLORS.statusSuccess : CODERA_COLORS.offWhite,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
              <div style={{ height: 10, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.25), overflow: 'hidden' }}>
                <div style={{ width: '92%', height: '100%', backgroundColor: CODERA_COLORS.statusSuccess }} />
              </div>
            </div>
          </DeviceMockup3D>

          {/* Hand-drawn annotation arrow connecting devices cleanly clear of headline */}
          <div style={{ position: 'absolute', top: -38, right: 64 }}>
            <HandDrawnAnnotation variant="arrow" width={116} height={54} color={CODERA_COLORS.darkTurquoise} startFrame={55} durationFrames={36} />
          </div>
        </div>

        {/* Sticker Callout Badge synced to "ووفرت علينا كمبرمجين وقت وجهد كبير" */}
        {frame >= 200 && (
          <div
            style={{
              padding: '16px 36px',
              borderRadius: 20,
              backgroundColor: CODERA_COLORS.darkBackground,
              border: `2.5px solid ${CODERA_COLORS.primaryTurquoise}`,
              boxShadow: '0 18px 40px rgba(4, 47, 57, 0.28)',
              transform: `rotate(-1.5deg) scale(${interpolate(badgeTimePop, [0, 1], [0.7, 1]).toFixed(3)})`,
              opacity: badgeTimePop,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <Zap size={32} color={CODERA_COLORS.brightTurquoise} />
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 34,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
              }}
            >
              توفير وقت وجهد كبير للمبرمجين
            </span>
          </div>
        )}
      </AbsoluteFill>
    </EditorialCollageStage>
  );
};

/* ============================================================================
 * Scene 03 (12.95s - 16.53s): Question Pivot + Live Mobile <-> GitHub Conduit
 * "طيب، إيش تقدر تسوي من جوالك؟ تقدر تربط مشروعك من GitHub"
 * Style Mix: Kinetic Typography + Technical Explainer Animation (Dark #042F39)
 * ============================================================================ */
const Scene03GithubBridge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, '');
  const beamId = `codera-gh-beam-${uid}`;

  const qPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  // GitHub link phrase begins around 14.9s -> local 117f
  const showBridge = frame >= 108;
  const bridgePop = spring({ frame: Math.max(0, frame - 108), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const packetProg = ((frame - 108) % 52) / 52;

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.045} tiltStrength={0.5}>
      <ParticleField count={16} color={CODERA_COLORS.brightTurquoise} speed={0.5} opacityMultiplier={0.35} />
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
        }}
      >
        {!showBridge ? (
          <div
            style={{
              textAlign: 'center',
              opacity: qPop,
              transform: `scale(${interpolate(qPop, [0, 1], [0.8, 1]).toFixed(3)})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <EditorialBadge label="MOBILE CAPABILITIES" />
            <h2
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 72,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
                lineHeight: 1.24,
              }}
            >
              إيش تقدر تسوي من{' '}
              <span style={{ color: CODERA_COLORS.brightTurquoise }}>جوالك؟</span>
            </h2>
          </div>
        ) : (
          <div
            style={{
              width: 760,
              opacity: bridgePop,
              transform: `translateY(${interpolate(bridgePop, [0, 1], [26, 0]).toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 36,
            }}
          >
            <EditorialBadge label="STEP 01 · GITHUB SYNC" />

            <div
              dir="ltr"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '38px 34px',
                borderRadius: 30,
                backgroundColor: hexToRgba('#021B22', 0.92),
                border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 26px 60px rgba(1, 14, 18, 0.78), 0 0 36px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.28)}`,
              }}
            >
              {/* Mobile Node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 124,
                    height: 124,
                    borderRadius: 28,
                    backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22),
                    border: `2.5px solid ${CODERA_COLORS.brightTurquoise}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Smartphone size={56} color={CODERA_COLORS.brightTurquoise} />
                </div>
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 18, fontWeight: 700, color: CODERA_COLORS.offWhite }}>
                  Mobile App
                </span>
              </div>

              {/* Live SVG Repo Packet Flow */}
              <div style={{ position: 'relative', width: 320, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="320" height="60" viewBox="0 0 320 60">
                  <defs>
                    <linearGradient id={beamId} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={CODERA_COLORS.primaryTurquoise} />
                      <stop offset="100%" stopColor={CODERA_COLORS.statusSuccess} />
                    </linearGradient>
                  </defs>
                  <line x1="12" y1="30" x2="308" y2="30" stroke={hexToRgba(CODERA_COLORS.lightSilver, 0.2)} strokeWidth="4" strokeDasharray="10 10" />
                  <line x1="12" y1="30" x2="308" y2="30" stroke={`url(#${beamId})`} strokeWidth="4" opacity="0.65" />
                  <circle cx={12 + packetProg * 296} cy="30" r="10" fill={CODERA_COLORS.brightTurquoise} />
                  <circle cx={308 - packetProg * 296} cy="30" r="8" fill={CODERA_COLORS.statusSuccess} />
                </svg>
                <span
                  style={{
                    position: 'absolute',
                    top: -18,
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 16,
                    fontWeight: 700,
                    color: CODERA_COLORS.statusSuccess,
                  }}
                >
                  git clone · synced ✓
                </span>
              </div>

              {/* GitHub Repo Node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 124,
                    height: 124,
                    borderRadius: 28,
                    backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.16),
                    border: `2.5px solid ${CODERA_COLORS.statusSuccess}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FolderGit2 size={56} color={CODERA_COLORS.statusSuccess} />
                </div>
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 18, fontWeight: 700, color: CODERA_COLORS.offWhite }}>
                  GitHub Repo
                </span>
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 04 (16.53s - 23.73s): Exploded-View 3D Phone (Prompt -> Feature / Fix / Test)
 * "وترسل البرومبتات، وتطلب منه يضيف ميزات جديدة، ويصلح الأخطاء، ويختبر مشروعك"
 * Style Mix: Premium UI/UX Motion Design (Light #F4F7F9 + DeviceMockup3D Exploded)
 * ============================================================================ */
const Scene04ExplodedPromptPhone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exploded view spreads smoothly once prompt is sent (~18.4s -> local 112f)
  const explodedProg = Easing.out(Easing.cubic)(
    interpolate(frame, [95, 175], [0, 0.9], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );

  // Synced card reveals (scene starts at 16.53s):
  // Feature = 19.58s -> local 183f; Bug fix = 20.88s -> local 261f; Tests = 22.32s -> local 347f
  const featPop = spring({ frame: Math.max(0, frame - 115), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const bugPop = spring({ frame: Math.max(0, frame - 235), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const testPop = spring({ frame: Math.max(0, frame - 325), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  const bugFixed = frame >= 278;
  const testPct = Math.round(interpolate(frame, [335, 395], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <EditorialCollageStage theme="light" grainOpacity={0.05}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '210px 100px 410px 100px',
          gap: 26,
        }}
      >
        <EditorialBadge label="PROMPT · BUILD · TEST" light />

        <DeviceMockup3D
          device="phone"
          width={520}
          height={860}
          rotateYDeg={-9}
          rotateXDeg={6}
          explodedProgress={explodedProg}
          floatingLayer={
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                paddingBottom: 38,
                gap: 18,
              }}
            >
              {/* Floating Exploded Layer 1: + New Feature */}
              {frame >= 115 && (
                <div
                  style={{
                    padding: '18px 22px',
                    borderRadius: 20,
                    backgroundColor: hexToRgba('#021B22', 0.96),
                    border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                    opacity: featPop,
                    transform: `translateX(${interpolate(featPop, [0, 1], [-42, 0]).toFixed(1)}px)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Sparkles size={28} color={CODERA_COLORS.brightTurquoise} />
                    <span style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 26, fontWeight: 800, color: CODERA_COLORS.offWhite }}>
                      إضافة ميزات جديدة
                    </span>
                  </div>
                  <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 16, fontWeight: 700, color: CODERA_COLORS.brightTurquoise }}>
                    + FEATURE
                  </span>
                </div>
              )}

              {/* Floating Exploded Layer 2: Bug Fix */}
              {frame >= 235 && (
                <div
                  style={{
                    padding: '18px 22px',
                    borderRadius: 20,
                    backgroundColor: hexToRgba('#021B22', 0.96),
                    border: `2px solid ${bugFixed ? CODERA_COLORS.statusSuccess : CODERA_COLORS.statusError}`,
                    opacity: bugPop,
                    transform: `translateX(${interpolate(bugPop, [0, 1], [42, 0]).toFixed(1)}px)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {bugFixed ? (
                      <CheckCircle2 size={28} color={CODERA_COLORS.statusSuccess} />
                    ) : (
                      <Bug size={28} color={CODERA_COLORS.statusError} />
                    )}
                    <span style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 26, fontWeight: 800, color: CODERA_COLORS.offWhite }}>
                      {bugFixed ? 'تم إصلاح الأخطاء' : 'فحص وإصلاح الأخطاء'}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 16,
                      fontWeight: 700,
                      color: bugFixed ? CODERA_COLORS.statusSuccess : CODERA_COLORS.statusError,
                    }}
                  >
                    {bugFixed ? 'FIXED ✓' : 'DEBUGGING'}
                  </span>
                </div>
              )}

              {/* Floating Exploded Layer 3: Automated Tests */}
              {frame >= 325 && (
                <div
                  style={{
                    padding: '18px 22px',
                    borderRadius: 20,
                    backgroundColor: hexToRgba('#021B22', 0.96),
                    border: `2px solid ${CODERA_COLORS.statusSuccess}`,
                    opacity: testPop,
                    transform: `translateY(${interpolate(testPop, [0, 1], [30, 0]).toFixed(1)}px)`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 26, fontWeight: 800, color: CODERA_COLORS.offWhite }}>
                      اختبار المشروع تلقائياً
                    </span>
                    <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 18, fontWeight: 800, color: CODERA_COLORS.statusSuccess }}>
                      12/12 · {testPct}%
                    </span>
                  </div>
                  <div style={{ height: 9, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.16), overflow: 'hidden' }}>
                    <div style={{ width: `${testPct}%`, height: '100%', backgroundColor: CODERA_COLORS.statusSuccess }} />
                  </div>
                </div>
              )}
            </div>
          }
        >
          {/* Base Screen inside 3D Phone: Prompt Input Composer */}
          <div
            style={{
              width: '100%',
              height: '100%',
              padding: '34px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              background: `linear-gradient(170deg, #073E4B 0%, ${CODERA_COLORS.deepestNavy} 100%)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 26, fontWeight: 800, color: CODERA_COLORS.offWhite }}>
                إرسال برومبت للمساعد
              </span>
              <Terminal size={24} color={CODERA_COLORS.brightTurquoise} />
            </div>
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 18,
                backgroundColor: hexToRgba('#02141A', 0.85),
                border: `1.5px solid ${CODERA_COLORS.brightTurquoise}`,
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 24,
                fontWeight: 600,
                color: CODERA_COLORS.lightSilver,
                lineHeight: 1.45,
              }}
            >
              «أضف ميزة الدفع، أصلح الخطأ في الـ <bdi dir="ltr">API</bdi> وشغّل الاختبارات»
            </div>
          </div>
        </DeviceMockup3D>
      </AbsoluteFill>
    </EditorialCollageStage>
  );
};

/* ============================================================================
 * Scene 05 (23.73s - 34.07s): Live Stream -> Code Diff -> Site Preview -> Push Alert
 * "وتقدر تتابع التنفيذ مباشرة، وتراجع التعديلات على الأكواد، وحتى تشوف معاينة للموقع من جوالك، ولو احتاج منك موافقة أو خلص المهمة، بيوصلك إشعار على طول"
 * Style Mix: Cinematic Motion + Code Diff + UI Mockup (Dark #042F39)
 * ============================================================================ */
const Scene05LiveReviewNotify: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 4 clear micro-beats (~2.5s each — zero static screen > 3s!):
  // 0..124f  : Live Execution Stream
  // 124..242f: Code Diff Review
  // 242..376f: Mobile Site Preview
  // 376..640f: Push Notification Alert + Approve
  const beat = frame < 124 ? 0 : frame < 242 ? 1 : frame < 376 ? 2 : 3;
  const beatStart = beat === 0 ? 0 : beat === 1 ? 124 : beat === 2 ? 242 : 376;
  const beatPop = spring({ frame: frame - beatStart, fps, config: STUDIO_DEFAULTS.spring.snappy });

  const pushSlide = spring({ frame: Math.max(0, frame - 480), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const approved = frame >= 565;

  return (
    <CameraRig theme="dark" zoomFrom={1.01} zoomTo={1.055} tiltStrength={0.6}>
      <ParticleField count={18} color={CODERA_COLORS.brightTurquoise} speed={0.5} opacityMultiplier={0.38} />
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: 720,
            opacity: beatPop,
            transform: `translateY(${interpolate(beatPop, [0, 1], [24, 0]).toFixed(1)}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          {beat === 0 && (
            <>
              <EditorialBadge label="LIVE EXECUTION STREAM" />
              <div
                dir="ltr"
                style={{
                  width: '100%',
                  borderRadius: 26,
                  padding: '28px 30px',
                  backgroundColor: hexToRgba('#021B22', 0.94),
                  border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                  boxShadow: '0 24px 56px rgba(1, 14, 18, 0.78)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 20, fontWeight: 800, color: CODERA_COLORS.brightTurquoise }}>
                    ● AGENT RUNNING LIVE
                  </span>
                  <Terminal size={26} color={CODERA_COLORS.brightTurquoise} />
                </div>
                {[
                  { txt: '> Analyzing src/api/checkout.ts ...', at: 12, c: CODERA_COLORS.lightSilver },
                  { txt: '> Patching validation middleware', at: 38, c: CODERA_COLORS.brightTurquoise },
                  { txt: '> Building bundle · 100% pass ✓', at: 72, c: CODERA_COLORS.statusSuccess },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    style={{
                      opacity: frame >= row.at ? 1 : 0.16,
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 22,
                      color: row.c,
                      padding: '12px 16px',
                      borderRadius: 12,
                      backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.75),
                    }}
                  >
                    {row.txt}
                  </div>
                ))}
              </div>
            </>
          )}

          {beat === 1 && (
            <>
              <EditorialBadge label="CODE DIFF REVIEW" />
              <div
                dir="ltr"
                style={{
                  position: 'relative',
                  width: '100%',
                  borderRadius: 26,
                  padding: '28px',
                  backgroundColor: hexToRgba('#021B22', 0.96),
                  border: `2px solid ${CODERA_COLORS.primaryTurquoise}`,
                  boxShadow: '0 24px 56px rgba(1, 14, 18, 0.78)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 21,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: CODERA_COLORS.silver, marginBottom: 6 }}>
                  <span>src/checkout.ts</span>
                  <Code2 size={24} color={CODERA_COLORS.brightTurquoise} />
                </div>
                <div style={{ padding: '12px 16px', borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.statusError, 0.16), color: '#FCA5A5' }}>
                  - const tax = total * 0.0; // bug
                </div>
                <div style={{ padding: '12px 16px', borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.18), color: CODERA_COLORS.statusSuccess, border: `1px solid ${hexToRgba(CODERA_COLORS.statusSuccess, 0.5)}` }}>
                  + const tax = calcVat(total, region);
                </div>
                <div style={{ padding: '12px 16px', borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.18), color: CODERA_COLORS.statusSuccess }}>
                  + return formatInvoice(total + tax);
                </div>
                <div style={{ position: 'absolute', bottom: 86, left: 168 }}>
                  <HandDrawnAnnotation variant="circle" width={205} height={64} color={CODERA_COLORS.brightTurquoise} startFrame={148} durationFrames={28} />
                </div>
              </div>
            </>
          )}

          {beat === 2 && (
            <>
              <EditorialBadge label="LIVE SITE PREVIEW ON MOBILE" />
              <DeviceMockup3D device="phone" width={420} height={580} rotateYDeg={8} rotateXDeg={5}>
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                    background: `linear-gradient(170deg, ${CODERA_COLORS.offWhite}, ${CODERA_COLORS.lightSilver})`,
                  }}
                >
                  <div
                    dir="ltr"
                    style={{
                      padding: '10px 16px',
                      borderRadius: 12,
                      backgroundColor: CODERA_COLORS.darkBackground,
                      color: CODERA_COLORS.brightTurquoise,
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>https://preview.codera.dev</span>
                    <Globe size={18} color={CODERA_COLORS.statusSuccess} />
                  </div>
                  <div style={{ height: 150, borderRadius: 18, background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkBackground})`, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
                    <div style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 30, fontWeight: 900, color: CODERA_COLORS.offWhite }}>
                      معاينة حية للموقع
                    </div>
                    <div style={{ width: '58%', height: 8, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.7) }} />
                  </div>
                  <div style={{ display: 'flex', gap: 12, flex: 1 }}>
                    <div style={{ flex: 1, borderRadius: 14, backgroundColor: '#FFFFFF', border: `1px solid ${CODERA_COLORS.silver}`, padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.16), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Zap size={18} color={CODERA_COLORS.primaryTurquoise} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 74 }}>
                        {[38, 56, 46, 70].map((bh, bi) => (
                          <div key={bi} style={{ flex: 1, height: bh, borderRadius: 5, backgroundColor: bi === 3 ? CODERA_COLORS.primaryTurquoise : CODERA_COLORS.lightSilver }} />
                        ))}
                      </div>
                      <div style={{ width: '75%', height: 8, borderRadius: 99, backgroundColor: CODERA_COLORS.darkBackground }} />
                    </div>
                    <div style={{ flex: 1, borderRadius: 14, backgroundColor: '#FFFFFF', border: `1px solid ${CODERA_COLORS.silver}`, padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: CODERA_COLORS.statusSuccess }} />
                        <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 12, fontWeight: 800, color: CODERA_COLORS.darkTurquoise }}>200 OK</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ width: '100%', height: 10, borderRadius: 99, backgroundColor: CODERA_COLORS.lightSilver }} />
                        <div style={{ width: '72%', height: 10, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.5) }} />
                        <div style={{ width: '88%', height: 10, borderRadius: 99, backgroundColor: CODERA_COLORS.lightSilver }} />
                      </div>
                      <div style={{ height: 26, borderRadius: 8, backgroundColor: CODERA_COLORS.primaryTurquoise }} />
                    </div>
                  </div>
                </div>
              </DeviceMockup3D>
            </>
          )}

          {beat === 3 && (
            <>
              <EditorialBadge label="APPROVAL & PUSH ALERTS" />
              <div
                style={{
                  width: '100%',
                  borderRadius: 28,
                  padding: '32px',
                  backgroundColor: hexToRgba('#021B22', 0.95),
                  border: `2px solid ${approved ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}`,
                  boxShadow: `0 24px 60px rgba(1, 14, 18, 0.8), 0 0 36px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)}`,
                  transform: `translateY(${interpolate(pushSlide, [0, 1], [-80, 0]).toFixed(1)}px)`,
                  opacity: Math.max(0.2, pushSlide),
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 18,
                        backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.28),
                        border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Bell size={32} color={CODERA_COLORS.brightTurquoise} />
                    </div>
                    <div>
                      <div style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 32, fontWeight: 900, color: CODERA_COLORS.offWhite }}>
                        إشعار فوري على جوالك
                      </div>
                      <div style={{ fontFamily: STUDIO_DEFAULTS.typography.arabicFont, fontSize: 22, color: CODERA_COLORS.silver }}>
                        المهمة جاهزة وتنتظر موافقتك
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '18px 28px',
                    borderRadius: 18,
                    background: approved
                      ? `linear-gradient(135deg, ${CODERA_COLORS.statusSuccess}, ${CODERA_COLORS.primaryTurquoise})`
                      : hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22),
                    border: `2px solid ${approved ? CODERA_COLORS.offWhite : CODERA_COLORS.brightTurquoise}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                  }}
                >
                  <Check size={28} color={CODERA_COLORS.offWhite} />
                  <span style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 28, fontWeight: 800, color: CODERA_COLORS.offWhite }}>
                    {approved ? 'تمت الموافقة والتنفيذ بنجاح ✓' : 'موافقة على التعديل'}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 06 (34.07s - 45.13s): 3D Cloud Servers + Remote PC Control
 * "والميزة الأقوى إنك تقدر تشغل المهام على سيرفرات جوجل السحابية حتى واللابتوب حقك مقفل، أو تربط جوالك بالكمبيوتر وتتحكم بالمهام اللي شغالة عليه عن بعد"
 * Style Mix: 3D Motion Design (ThreeGlassStage metallic-rings) + Technical Diagram
 * ============================================================================ */
const Scene06CloudAndRemote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Remote PC part starts at ~41.0s -> local 416f
  const isRemoteMode = frame >= 412;
  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const remotePop = spring({ frame: Math.max(0, frame - 412), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const cursorX = 120 + Math.sin((frame - 412) * 0.08) * 90;
  const cursorY = 75 + Math.cos((frame - 412) * 0.1) * 36;

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.deepestNavy, overflow: 'hidden' }}>
      {/* Real 3D Metallic Orbital Rings + Custom GLSL Shader Backdrop */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.78 }}>
        <ThreeGlassStage objectPreset="metallic-rings" showShaderBackdrop />
      </div>

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `linear-gradient(180deg, ${hexToRgba('#02161C', 0.75)} 0%, transparent 25%, transparent 64%, ${hexToRgba('#02161C', 0.92)} 100%)`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
        }}
      >
        {!isRemoteMode ? (
          <div
            style={{
              width: 720,
              opacity: enter,
              transform: `scale(${interpolate(enter, [0, 1], [0.88, 1]).toFixed(3)})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 32,
            }}
          >
            <EditorialBadge label="GOOGLE CLOUD SERVERS" />

            {/* Cloud Cluster Active 100% */}
            <div
              style={{
                width: '100%',
                padding: '32px',
                borderRadius: 28,
                backgroundColor: hexToRgba('#021B22', 0.9),
                border: `2.5px solid ${CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 24px 60px rgba(1, 14, 18, 0.8), 0 0 40px ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.35)}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <Cloud size={58} color={CODERA_COLORS.brightTurquoise} />
                <Server size={52} color={CODERA_COLORS.statusSuccess} />
              </div>
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 40,
                  fontWeight: 900,
                  color: CODERA_COLORS.offWhite,
                  textAlign: 'center',
                }}
              >
                تشغيل على سيرفرات جوجل السحابية
              </div>
              <div
                style={{
                  padding: '10px 24px',
                  borderRadius: 999,
                  backgroundColor: hexToRgba(CODERA_COLORS.statusWarning, 0.16),
                  border: `1.5px solid ${CODERA_COLORS.statusWarning}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <Lock size={20} color={CODERA_COLORS.statusWarning} />
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.arabicFont, fontSize: 23, fontWeight: 700, color: CODERA_COLORS.statusWarning }}>
                  حتى واللابتوب حقك مقفل بالكامل
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              width: 720,
              opacity: remotePop,
              transform: `scale(${interpolate(remotePop, [0, 1], [0.88, 1]).toFixed(3)})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
            }}
          >
            <EditorialBadge label="REMOTE PC CONTROL" />

            <div
              dir="ltr"
              style={{
                width: '100%',
                padding: '30px',
                borderRadius: 28,
                backgroundColor: hexToRgba('#021B22', 0.92),
                border: `2.5px solid ${CODERA_COLORS.statusSuccess}`,
                boxShadow: `0 24px 60px rgba(1, 14, 18, 0.8), 0 0 36px ${hexToRgba(CODERA_COLORS.statusSuccess, 0.32)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              {/* Mobile Remote Controller */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 112,
                    height: 186,
                    borderRadius: 24,
                    backgroundColor: CODERA_COLORS.surfaceDark,
                    border: `2.5px solid ${CODERA_COLORS.brightTurquoise}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 14,
                  }}
                >
                  <Smartphone size={44} color={CODERA_COLORS.brightTurquoise} />
                  <Wifi size={26} color={CODERA_COLORS.statusSuccess} />
                </div>
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 16, fontWeight: 700, color: CODERA_COLORS.brightTurquoise }}>
                  REMOTE
                </span>
              </div>

              {/* Wireless Signal Waves */}
              <div style={{ display: 'flex', gap: 10 }}>
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      backgroundColor: CODERA_COLORS.statusSuccess,
                      opacity: Math.abs(Math.sin((frame - 412) * 0.12 - i * 0.6)),
                    }}
                  />
                ))}
              </div>

              {/* Desktop Workstation Screen Controlled Remotely */}
              <div
                style={{
                  position: 'relative',
                  width: 340,
                  height: 220,
                  borderRadius: 22,
                  backgroundColor: '#02141A',
                  border: `2.5px solid ${CODERA_COLORS.lightSilver}`,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Monitor size={26} color={CODERA_COLORS.brightTurquoise} />
                  <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 15, color: CODERA_COLORS.statusSuccess }}>
                    LIVE CONTROL
                  </span>
                </div>
                <div style={{ height: 14, borderRadius: 8, backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35) }} />
                <div style={{ height: 14, width: '74%', borderRadius: 8, backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.45) }} />
                {/* Live Remote Pointer */}
                <div
                  style={{
                    position: 'absolute',
                    left: cursorX,
                    top: cursorY,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    backgroundColor: CODERA_COLORS.brightTurquoise,
                    boxShadow: `0 0 18px ${CODERA_COLORS.brightTurquoise}`,
                    border: `2px solid ${CODERA_COLORS.offWhite}`,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * Scene 07 (45.13s - 55.62s): Freedom Editorial Collage (Waiting -> Anywhere!)
 * "يعني بدل ما تجلس تنتظر قدام اللابتوب لين يخلص البرومبت... تقدر تخرج، تداوم، تروح الجامعة، وتتابع مشروعك من أي مكان."
 * Style Mix: Mixed Media Editorial Collage (Light #F4F7F9 + Torn Paper Stickers + B&W)
 * ============================================================================ */
const Scene07FreedomCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "تقدر تخرج، تداوم، تروح الجامعة..." starts at ~50.75s -> local 337f
  const showFreedom = frame >= 325;
  const waitPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });

  // Sequential sticker entrances (scene starts at 45.13s):
  // تخرج (337f), تداوم (396f), تروح الجامعة (448f)
  const cards = [
    { label: 'تخرج وتستمتع بيومك', tag: 'OUTDOORS', plate: EDITORIAL_PLATES.outdoors, icon: <Coffee size={28} color={CODERA_COLORS.brightTurquoise} />, at: 332, rot: -3.2 },
    { label: 'تداوم وتنجز شغلك', tag: 'AT WORK', plate: EDITORIAL_PLATES.office, icon: <Laptop size={28} color={CODERA_COLORS.brightTurquoise} />, at: 392, rot: 2.6 },
    { label: 'تروح الجامعة بتركيز', tag: 'UNIVERSITY', plate: EDITORIAL_PLATES.campus, icon: <GraduationCap size={28} color={CODERA_COLORS.brightTurquoise} />, at: 446, rot: -2.0 },
  ];

  return (
    <EditorialCollageStage theme="light" grainOpacity={0.06}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '215px 120px 410px 120px',
        }}
      >
        {!showFreedom ? (
          <div
            style={{
              width: 720,
              opacity: waitPop,
              transform: `rotate(-1.5deg) scale(${interpolate(waitPop, [0, 1], [0.85, 1]).toFixed(3)})`,
              padding: '40px 36px',
              borderRadius: 28,
              backgroundColor: CODERA_COLORS.darkBackground,
              border: `3px solid ${CODERA_COLORS.metallicGray}`,
              boxShadow: '0 28px 60px rgba(4, 47, 57, 0.34)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: '50%',
                backgroundColor: hexToRgba(CODERA_COLORS.statusWarning, 0.16),
                border: `2.5px solid ${CODERA_COLORS.statusWarning}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Hourglass size={56} color={CODERA_COLORS.statusWarning} style={{ transform: `rotate(${(frame * 1.4).toFixed(1)}deg)` }} />
            </div>
            <div style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 44, fontWeight: 900, color: CODERA_COLORS.offWhite, lineHeight: 1.3 }}>
              وداعاً للانتظار الطويل قدام اللابتوب
            </div>
            <div style={{ width: '80%', height: 10, borderRadius: 99, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.2) }}>
              <div style={{ width: '36%', height: '100%', borderRadius: 99, backgroundColor: CODERA_COLORS.statusWarning }} />
            </div>
          </div>
        ) : (
          <div
            style={{
              width: 726,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <EditorialBadge label="CODE FROM ANYWHERE" light />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
              {cards.map((c, idx) => {
                const p = spring({ frame: Math.max(0, frame - c.at), fps, config: STUDIO_DEFAULTS.spring.bouncy });
                const active = frame >= c.at;
                return (
                  <div
                    key={idx}
                    style={{
                      opacity: active ? p : 0.12,
                      transform: `rotate(${c.rot}deg) translateY(${interpolate(p, [0, 1], [32, 0]).toFixed(1)}px)`,
                      borderRadius: 24,
                      padding: '16px 22px',
                      backgroundColor: '#FFFFFF',
                      border: `2px solid ${active ? CODERA_COLORS.primaryTurquoise : CODERA_COLORS.lightSilver}`,
                      boxShadow: '0 18px 40px rgba(4, 47, 57, 0.14)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 20,
                    }}
                  >
                    <TornPaperCutout
                      src={c.plate}
                      width={210}
                      height={140}
                      bwEditorial
                      stickerBorder={false}
                      rotateDeg={0}
                      enterFrame={c.at}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                      <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 15, fontWeight: 700, color: CODERA_COLORS.primaryTurquoise }}>
                        {c.tag}
                      </span>
                      <div style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 34, fontWeight: 900, color: CODERA_COLORS.darkBackground }}>
                        {c.label}
                      </div>
                    </div>
                    <div
                      style={{
                        width: 62,
                        height: 62,
                        borderRadius: 18,
                        backgroundColor: CODERA_COLORS.darkBackground,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {c.icon}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </EditorialCollageStage>
  );
};

/* ============================================================================
 * Scene 08 (55.62s - 61.95s): Debate Question & Share Prompt
 * "الآن قل لي: هل تتوقع أننا بنوصل لمرحلة نستغني فيها عن اللابتوب في البرمجة؟ شير الفيديو لأصحابك المبرمجين"
 * Style Mix: Kinetic Typography + Interactive Comparison Split (Dark #042F39)
 * ============================================================================ */
const Scene08DebateShare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const sharePop = spring({ frame: Math.max(0, frame - 265), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.04} tiltStrength={0.45}>
      <ParticleField count={16} color={CODERA_COLORS.brightTurquoise} speed={0.45} opacityMultiplier={0.35} />
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: 720,
            opacity: enter,
            transform: `scale(${interpolate(enter, [0, 1], [0.88, 1]).toFixed(3)})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 30,
            textAlign: 'center',
          }}
        >
          <EditorialBadge label="DEVELOPER DEBATE" />

          <h2
            style={{
              margin: 0,
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 54,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
              lineHeight: 1.28,
            }}
          >
            هل بنوصل لمرحلة{' '}
            <span style={{ color: CODERA_COLORS.brightTurquoise }}>نستغني عن اللابتوب</span>{' '}
            في البرمجة؟
          </h2>

          {/* Visual Phone vs Laptop Duel */}
          <div
            dir="ltr"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 28,
            }}
          >
            <div
              style={{
                flex: 1,
                padding: '26px 18px',
                borderRadius: 24,
                backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22),
                border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Smartphone size={52} color={CODERA_COLORS.brightTurquoise} />
              <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 18, fontWeight: 700, color: CODERA_COLORS.offWhite }}>
                MOBILE + CLOUD
              </span>
            </div>

            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                backgroundColor: '#021B22',
                border: `2px solid ${CODERA_COLORS.lightSilver}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 22,
                fontWeight: 900,
                color: CODERA_COLORS.brightTurquoise,
              }}
            >
              VS
            </div>

            <div
              style={{
                flex: 1,
                padding: '26px 18px',
                borderRadius: 24,
                backgroundColor: hexToRgba('#021B22', 0.85),
                border: `2px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.3)}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Laptop size={52} color={CODERA_COLORS.silver} />
              <span style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 18, fontWeight: 700, color: CODERA_COLORS.silver }}>
                CLASSIC LAPTOP
              </span>
            </div>
          </div>

          {/* Comment & Share Callout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                padding: '16px 26px',
                borderRadius: 18,
                backgroundColor: hexToRgba('#021B22', 0.9),
                border: `1.5px solid ${CODERA_COLORS.brightTurquoise}`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <MessageCircle size={30} color={CODERA_COLORS.brightTurquoise} />
              <span style={{ fontFamily: STUDIO_DEFAULTS.typography.arabicFont, fontSize: 24, fontWeight: 700, color: CODERA_COLORS.offWhite }}>
                شاركنا رأيك بالتعليقات
              </span>
            </div>

            {frame >= 260 && (
              <div
                style={{
                  padding: '16px 24px',
                  borderRadius: 18,
                  background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                  border: `1.5px solid ${CODERA_COLORS.statusSuccess}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  opacity: sharePop,
                  transform: `scale(${interpolate(sharePop, [0, 1], [0.6, 1]).toFixed(3)})`,
                }}
              >
                <Share2 size={28} color={CODERA_COLORS.offWhite} />
                <span style={{ fontFamily: STUDIO_DEFAULTS.typography.displayFont, fontSize: 24, fontWeight: 800, color: CODERA_COLORS.offWhite }}>
                  شير للمبرمجين
                </span>
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Click-Free Voice-Ducked SFX Cues (Official CODERA Signature SFX Pack — NO BGM!)
 * ============================================================================ */
const VERIFIED_SFX_CUES: StudioSfxCue[] = [
  { id: 's01-hook', sec: 0.02, src: BRAND_THEME.assets.coderaSfx.hitSub, durationFrames: 42, volume: 0.2 },
  { id: 's01-lock', sec: 3.1, src: BRAND_THEME.assets.coderaSfx.shutterSnap, durationFrames: 32, volume: 0.17 },
  { id: 's02-tr', sec: 6.32, src: BRAND_THEME.assets.coderaSfx.whooshLock, durationFrames: 48, volume: 0.18 },
  { id: 's02-save', sec: 9.78, src: BRAND_THEME.assets.coderaSfx.chimeBright, durationFrames: 34, volume: 0.16 },
  { id: 's03-tr', sec: 12.88, src: BRAND_THEME.assets.coderaSfx.sweepAir, durationFrames: 44, volume: 0.16 },
  { id: 's03-gh', sec: 14.8, src: BRAND_THEME.assets.coderaSfx.clickDouble, durationFrames: 32, volume: 0.16 },
  { id: 's04-tr', sec: 16.46, src: BRAND_THEME.assets.coderaSfx.whooshCinematic, durationFrames: 48, volume: 0.18 },
  { id: 's04-feat', sec: 18.45, src: BRAND_THEME.assets.coderaSfx.popWarm, durationFrames: 20, volume: 0.16 },
  { id: 's04-bug', sec: 20.85, src: BRAND_THEME.assets.coderaSfx.clickTrio, durationFrames: 26, volume: 0.16 },
  { id: 's04-test', sec: 22.3, src: BRAND_THEME.assets.coderaSfx.uiChord, durationFrames: 30, volume: 0.17 },
  { id: 's05-tr', sec: 23.66, src: BRAND_THEME.assets.coderaSfx.whooshImpact, durationFrames: 48, volume: 0.18 },
  { id: 's05-type', sec: 23.95, src: BRAND_THEME.assets.coderaSfx.typingBurst, durationFrames: 90, volume: 0.11 },
  { id: 's05-notify', sec: 31.72, src: BRAND_THEME.assets.coderaSfx.notifyRing, durationFrames: 34, volume: 0.18 },
  { id: 's06-tr', sec: 34.0, src: BRAND_THEME.assets.coderaSfx.boomSub, durationFrames: 42, volume: 0.2 },
  { id: 's06-remote', sec: 40.95, src: BRAND_THEME.assets.coderaSfx.sweepHigh, durationFrames: 40, volume: 0.17 },
  { id: 's07-tr', sec: 45.05, src: BRAND_THEME.assets.coderaSfx.dropSub, durationFrames: 40, volume: 0.19 },
  { id: 's07-cards', sec: 50.65, src: BRAND_THEME.assets.coderaSfx.popTrioUp, durationFrames: 38, volume: 0.17 },
  { id: 's08-tr', sec: 55.55, src: BRAND_THEME.assets.coderaSfx.bassSwell, durationFrames: 46, volume: 0.17 },
  { id: 's08-share', sec: 60.15, src: BRAND_THEME.assets.coderaSfx.popDeep, durationFrames: 22, volume: 0.17 },
  { id: 's09-outro', sec: 61.85, src: BRAND_THEME.assets.coderaSfx.whooshLock, durationFrames: 42, volume: 0.16 },
];

export const CoderaAntigravityMobileMain: React.FC = () => {
  const { scenes, starts, transitionFrames } = CODERA_ANTIGRAVITY_MOBILE_CONFIG;

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.darkBackground }}>
      <CoderaFonts />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={scenes.hookLockedLaptop}>
          <Scene01LockedLaptopHook />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={paperCutTransition()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.mobileRelease}>
          <Scene02MobileReleaseCollage />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.githubBridge}>
          <Scene03GithubBridge />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={paperCutTransition()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.explodedPrompt}>
          <Scene04ExplodedPromptPhone />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={whipPanTransition({ direction: 'left', accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.liveReviewNotify}>
          <Scene05LiveReviewNotify />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.cloudAndRemote}>
          <Scene06CloudAndRemote />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={paperCutTransition()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.freedomCollage}>
          <Scene07FreedomCollage />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.debateShare}>
          <Scene08DebateShare />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'up' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.outro}>
          <SnappyStingOutro mode="codera-cta" ctaText="تابع كوديرا" soundVolume={0.18} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Studio-Mastered -14.5 LUFS Voiceover (NO Background Music per CODERA Rule!) */}
      <Audio src={staticFile('inputs/codera-antigravity-mobile/voiceover.wav')} volume={1} />

      {/* Click-Free Voice-Ducked CODERA Signature SFX */}
      <FadedSfxTrack cues={VERIFIED_SFX_CUES} getRms={getRms} defaultDuckStrength={0.42} />

      {/* Verbatim Word-by-Word Arabic RTL Captions */}
      <CoderaCaptions phrases={CODERA_ANTIGRAVITY_MOBILE_CAPTIONS} hideAfterFrame={starts.outro - 12} />

      {/* Official Unmodified CODERA Top-Corner Signature + RTL Progress Bar */}
      <TopCornerSignature outroStartFrame={starts.outro} />
    </AbsoluteFill>
  );
};

export const CoderaAntigravityMobileCover: React.FC = () => (
  <CoderaSocialCover
    categoryEn="MOBILE CLOUD CODING"
    titleAr="برمج مشروعك من جوالك واللابتوب"
    highlightEn="LOCKED"
    subtitleAr="تطوير، تعديل أكواد، ومعاينة حية عبر السحابة من أي مكان"
  />
);
