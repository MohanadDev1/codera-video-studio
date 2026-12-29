import React, { useId } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  GitPullRequest,
  Layers,
  ListChecks,
  Lock,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  BRAND_THEME,
  CODERA_COLORS,
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  CoderaSocialCover,
  FadedSfxTrack,
  HandDrawnAnnotation,
  STUDIO_DEFAULTS,
  SnappyStingOutro,
  ThreeGlassStage,
  TopCornerSignature,
  createRmsLookup,
  hexToRgba,
  rtlForwardSlideTransition,
  secToFrames,
  whipPanTransition,
  type AudioEnvelopeData,
  type StudioSfxCue,
} from '../../shared';
import audioEnvelopeRaw from './audioEnvelope.json';
import { CODERA_ANTIGRAVITY_TOOLS_CAPTIONS } from './captions';
import { CODERA_ANTIGRAVITY_TOOLS_CONFIG } from './config';

const getRms = createRmsLookup(audioEnvelopeRaw as AudioEnvelopeData);
const { scenes, fps, transitionFrames, startsSec, outroStartFrame } = CODERA_ANTIGRAVITY_TOOLS_CONFIG;

/* Shared compact CODERA numbered tool badge */
const ToolHeaderBadge: React.FC<{
  num: string;
  nameEn: string;
  categoryAr: string;
  light?: boolean;
}> = ({ num, nameEn, categoryAr, light = false }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <span
        dir="ltr"
        style={{
          padding: '6px 18px',
          borderRadius: 999,
          background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
          fontFamily: STUDIO_DEFAULTS.typography.codeFont,
          fontSize: 22,
          fontWeight: 800,
          color: CODERA_COLORS.offWhite,
          letterSpacing: '0.08em',
        }}
      >
        #{num}
      </span>
      <span
        style={{
          padding: '6px 20px',
          borderRadius: 999,
          backgroundColor: light
            ? hexToRgba(CODERA_COLORS.darkBackground, 0.08)
            : hexToRgba(CODERA_COLORS.surfaceElevated, 0.72),
          border: `1.5px solid ${hexToRgba(light ? CODERA_COLORS.darkTurquoise : CODERA_COLORS.brightTurquoise, 0.5)}`,
          fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
          fontSize: 21,
          fontWeight: 700,
          color: light ? CODERA_COLORS.darkTurquoise : CODERA_COLORS.brightTurquoise,
        }}
      >
        {categoryAr}
      </span>
    </div>
    <bdi
      dir="ltr"
      style={{
        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
        fontSize: 56,
        fontWeight: 800,
        color: light ? CODERA_COLORS.darkBackground : CODERA_COLORS.offWhite,
        letterSpacing: '0.02em',
        lineHeight: 1.15,
        textShadow: light ? 'none' : '0 10px 28px rgba(2, 20, 26, 0.65)',
      }}
    >
      {nameEn}
    </bdi>
  </div>
);

/* ============================================================================
 * SCENE 01 (0.00s - 7.85s): 3D Glass Core + Antigravity Default Power Gauge Hook
 * "لو أنت تستخدم Google Antigravity بالإعدادات الافتراضية، فأنت ممكن تكون ما تستفيد من كامل إمكانياته!"
 * ============================================================================ */
const Scene01AntigravityHook: React.FC = () => {
  const frame = useCurrentFrame();
  const tSec = frame / fps;
  const rms = getRms(tSec);

  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const gaugeEnter = spring({ frame: Math.max(0, frame - 24), fps, config: STUDIO_DEFAULTS.spring.smooth });
  const warnPop = spring({ frame: Math.max(0, frame - secToFrames(3.8, fps)), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  const powerPct = Math.round(
    interpolate(frame, [30, 140], [0, 28], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.deepestNavy, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.62 }}>
        <ThreeGlassStage objectPreset="crystal-core" showShaderBackdrop />
      </div>
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `linear-gradient(180deg, ${hexToRgba('#02161C', 0.8)} 0%, ${hexToRgba('#042F39', 0.42)} 42%, ${hexToRgba('#02161C', 0.92)} 100%)`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            opacity: enter,
            transform: `scale(${(interpolate(enter, [0, 1], [0.9, 1]) + rms * 0.025).toFixed(3)})`,
          }}
        >
          {/* Google Antigravity Pill */}
          <div
            dir="ltr"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 26px',
              borderRadius: 999,
              backgroundColor: hexToRgba(CODERA_COLORS.darkTurquoise, 0.55),
              border: `1.8px solid ${CODERA_COLORS.brightTurquoise}`,
              boxShadow: `0 10px 28px ${hexToRgba('#011218', 0.6)}`,
            }}
          >
            <Settings size={22} color={CODERA_COLORS.brightTurquoise} />
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 24,
                fontWeight: 800,
                color: CODERA_COLORS.brightTurquoise,
                letterSpacing: '0.04em',
              }}
            >
              Google Antigravity
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              textAlign: 'center',
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.28,
              color: CODERA_COLORS.offWhite,
              textShadow: '0 10px 30px rgba(1, 16, 22, 0.72)',
            }}
          >
            الإعدادات الافتراضية
            <br />
            <span style={{ color: CODERA_COLORS.brightTurquoise }}>تخفي أغلب قوته!</span>
          </h1>

          {/* Power Utilization Diagnostic Panel */}
          <div
            style={{
              width: '100%',
              borderRadius: 24,
              padding: '26px 28px',
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.9),
              border: `1.8px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.55)}`,
              boxShadow: '0 22px 54px rgba(1, 14, 18, 0.68)',
              opacity: gaugeEnter,
              transform: `translateY(${interpolate(gaugeEnter, [0, 1], [24, 0]).toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 25,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                نسبة الاستفادة الحالية
              </span>
              <bdi
                dir="ltr"
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 32,
                  fontWeight: 800,
                  color: CODERA_COLORS.statusWarning,
                }}
              >
                {powerPct}%
              </bdi>
            </div>

            {/* Meter Track */}
            <div
              dir="ltr"
              style={{
                width: '100%',
                height: 22,
                borderRadius: 99,
                backgroundColor: hexToRgba(CODERA_COLORS.deepestNavy, 0.85),
                border: `1px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.22)}`,
                overflow: 'hidden',
                display: 'flex',
              }}
            >
              <div
                style={{
                  width: `${powerPct}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.brightTurquoise})`,
                  borderRadius: 99,
                }}
              />
            </div>

            {/* Locked 72% Warning Strip */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                borderRadius: 14,
                backgroundColor: hexToRgba(CODERA_COLORS.statusWarning, 0.14),
                border: `1.5px solid ${hexToRgba(CODERA_COLORS.statusWarning, 0.55)}`,
                opacity: warnPop,
                transform: `scale(${interpolate(warnPop, [0, 1], [0.92, 1]).toFixed(3)})`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Lock size={22} color={CODERA_COLORS.statusWarning} />
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                    fontSize: 22,
                    fontWeight: 800,
                    color: CODERA_COLORS.offWhite,
                  }}
                >
                  إمكانيات غير مفعّلة بدون إضافات
                </span>
              </div>
              <bdi
                dir="ltr"
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 20,
                  fontWeight: 800,
                  color: CODERA_COLORS.statusWarning,
                }}
              >
                72% LOCKED
              </bdi>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 02 (7.85s - 15.00s): Clean Light Contrast — 4 AI Tools Overview Grid
 * "اليوم بعرفك على أربع إضافات وأدوات ممكن تغير طريقة شغلك بالذكاء الاصطناعي!"
 * ============================================================================ */
const Scene02FourToolsOverview: React.FC = () => {
  const frame = useCurrentFrame();
  const headPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });

  const tools = [
    { num: '01', name: 'Get Shit Done', role: 'التخطيط وتنظيم السياق', Icon: ListChecks, delay: 18 },
    { num: '02', name: 'Roo Code', role: 'التنقل بين النماذج', Icon: Cpu, delay: 32 },
    { num: '03', name: 'Ralph Loop', role: 'التنفيذ والاختبار الذاتي', Icon: RefreshCw, delay: 46 },
    { num: '04', name: 'CodeRabbit', role: 'مراجعة الكود والأمان', Icon: ShieldCheck, delay: 60 },
  ];

  return (
    <CameraRig theme="light">
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              opacity: headPop,
              transform: `translateY(${interpolate(headPop, [0, 1], [18, 0]).toFixed(1)}px)`,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                padding: '7px 22px',
                borderRadius: 999,
                backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.14),
                border: `1.5px solid ${CODERA_COLORS.primaryTurquoise}`,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 22,
                fontWeight: 800,
                color: CODERA_COLORS.darkTurquoise,
                marginBottom: 12,
              }}
            >
              ترقية بيئة التطوير بالذكاء الاصطناعي
            </span>
            <h2
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 52,
                fontWeight: 900,
                color: CODERA_COLORS.darkBackground,
                lineHeight: 1.24,
              }}
            >
              ٤ إضافات تغيّر طريقة شغلك
            </h2>
          </div>

          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
            }}
          >
            {tools.map((t) => {
              const pop = spring({ frame: Math.max(0, frame - t.delay), fps, config: STUDIO_DEFAULTS.spring.snappy });
              const IconComp = t.Icon;
              return (
                <div
                  key={t.num}
                  style={{
                    borderRadius: 22,
                    padding: '22px 20px',
                    backgroundColor: CODERA_COLORS.pureWhite,
                    border: `2px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.45)}`,
                    boxShadow: '0 16px 38px rgba(4, 47, 57, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    opacity: pop,
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0]).toFixed(1)}px) scale(${interpolate(pop, [0, 1], [0.92, 1]).toFixed(3)})`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 14,
                        background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconComp size={26} color={CODERA_COLORS.offWhite} />
                    </div>
                    <bdi
                      dir="ltr"
                      style={{
                        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                        fontSize: 22,
                        fontWeight: 800,
                        color: CODERA_COLORS.primaryTurquoise,
                      }}
                    >
                      {t.num}
                    </bdi>
                  </div>
                  <bdi
                    dir="ltr"
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 24,
                      fontWeight: 800,
                      color: CODERA_COLORS.darkBackground,
                      textAlign: 'left',
                    }}
                  >
                    {t.name}
                  </bdi>
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                      fontSize: 20,
                      fontWeight: 600,
                      color: CODERA_COLORS.metallicGray,
                    }}
                  >
                    {t.role}
                  </span>
                </div>
              );
            })}
          </div>

          <HandDrawnAnnotation
            variant="underline"
            width={240}
            height={42}
            color={CODERA_COLORS.primaryTurquoise}
            strokeWidth={6}
            startFrame={75}
            durationFrames={30}
          />
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 03 (15.00s - 30.65s): Tool #01 — Get Shit Done
 * "الأولى، Get Shit Done. تساعدك تقسم المهام البرمجية الكبيرة إلى مراحل صغيرة،
 *  وتخلي الذكاء الاصطناعي يخطط وينفذ ويتحقق من النتائج، وتنظم سياق العمل في المشاريع الطويلة."
 * ============================================================================ */
const Scene03GetShitDone: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / fps;

  // Synced beats inside Scene 03 (startsSec.s3Gsd = 15.00s):
  // 2.9s: split monolith into small phases
  // 9.0s: Plan -> 9.8s: Execute -> 10.5s: Verify
  // 12.3s: Context Memory Organizer
  const headerPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const splitPop = spring({ frame: Math.max(0, frame - secToFrames(2.9, fps)), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const planActive = localSec >= 9.0;
  const execActive = localSec >= 9.75;
  const verifyActive = localSec >= 10.45;
  const ctxPop = spring({ frame: Math.max(0, frame - secToFrames(12.2, fps)), fps, config: STUDIO_DEFAULTS.spring.bouncy });

  return (
    <CameraRig theme="dark">
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div style={{ opacity: headerPop, transform: `scale(${interpolate(headerPop, [0, 1], [0.9, 1]).toFixed(3)})` }}>
            <ToolHeaderBadge num="01" nameEn="Get Shit Done" categoryAr="تقسيم المهام وتنظيم السياق" />
          </div>

          {/* Step 1: Large Task -> 3 Small Phases */}
          <div
            style={{
              width: '100%',
              borderRadius: 24,
              padding: '22px 24px',
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.9),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.5)}`,
              opacity: splitPop,
              transform: `translateY(${interpolate(splitPop, [0, 1], [22, 0]).toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 24,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                تقسيم المهمة الكبيرة إلى مراحل صغيرة
              </span>
              <Layers size={24} color={CODERA_COLORS.brightTurquoise} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                { en: 'PHASE 01', ar: 'تحليل المتطلبات' },
                { en: 'PHASE 02', ar: 'بناء الوحدات' },
                { en: 'PHASE 03', ar: 'الدمج والفحص' },
              ].map((ph, i) => (
                <div
                  key={ph.en}
                  style={{
                    padding: '14px 12px',
                    borderRadius: 16,
                    backgroundColor: hexToRgba(CODERA_COLORS.deepestNavy, 0.78),
                    border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
                    textAlign: 'center',
                  }}
                >
                  <bdi
                    dir="ltr"
                    style={{
                      display: 'block',
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 15,
                      fontWeight: 800,
                      color: CODERA_COLORS.brightTurquoise,
                    }}
                  >
                    {ph.en}
                  </bdi>
                  <span
                    style={{
                      display: 'block',
                      marginTop: 6,
                      fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                      fontSize: 18,
                      fontWeight: 700,
                      color: CODERA_COLORS.offWhite,
                    }}
                  >
                    {ph.ar}
                  </span>
                  <div
                    style={{
                      marginTop: 8,
                      height: 4,
                      borderRadius: 99,
                      backgroundColor: CODERA_COLORS.primaryTurquoise,
                      opacity: i === 2 ? 0.85 : 1,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Plan -> Execute -> Verify Pipeline */}
          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {[
              { label: 'يخطط', en: 'PLAN', active: planActive },
              { label: 'ينفّذ', en: 'EXECUTE', active: execActive },
              { label: 'يتحقق', en: 'VERIFY ✓', active: verifyActive },
            ].map((node) => (
              <div
                key={node.en}
                style={{
                  borderRadius: 20,
                  padding: '20px 14px',
                  textAlign: 'center',
                  background: node.active
                    ? `linear-gradient(145deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`
                    : hexToRgba(CODERA_COLORS.surfaceDark, 0.6),
                  border: `2px solid ${node.active ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.silver, 0.2)}`,
                  boxShadow: node.active ? `0 14px 32px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35)}` : 'none',
                  transform: `scale(${node.active ? 1.03 : 0.96})`,
                }}
              >
                <bdi
                  dir="ltr"
                  style={{
                    display: 'block',
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 16,
                    fontWeight: 800,
                    color: node.active ? CODERA_COLORS.offWhite : CODERA_COLORS.silver,
                  }}
                >
                  {node.en}
                </bdi>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                    fontSize: 30,
                    fontWeight: 900,
                    color: CODERA_COLORS.offWhite,
                  }}
                >
                  {node.label}
                </div>
              </div>
            ))}
          </div>

          {/* Step 3: Long-Project Context Organizer Strip */}
          <div
            style={{
              width: '100%',
              padding: '16px 24px',
              borderRadius: 18,
              backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.14),
              border: `1.8px solid ${hexToRgba(CODERA_COLORS.statusSuccess, 0.6)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: ctxPop,
              transform: `translateY(${interpolate(ctxPop, [0, 1], [18, 0]).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={26} color={CODERA_COLORS.statusSuccess} />
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 24,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                تنظيم سياق العمل في المشاريع الطويلة
              </span>
            </div>
            <bdi
              dir="ltr"
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 16,
                fontWeight: 800,
                color: CODERA_COLORS.statusSuccess,
              }}
            >
              CONTEXT SYNC
            </bdi>
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 04 (30.65s - 41.85s): Clean Light — Tool #02 Roo Code (Multi-Model Switcher)
 * "الثانية، Roo Code. تدعم استخدام نماذج ذكاء اصطناعي متعددة، وتتيح لك التنقل بينها بدل الاعتماد على نموذج واحد."
 * ============================================================================ */
const Scene04RooCode: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / fps;

  const headerPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  // Smoothly cycle highlighted LLM model every 1.4s once models appear!
  const models = [
    { name: 'Gemini 2.5 Pro', role: 'التخطيط والمشاريع الضخمة', tag: 'CONTEXT 2M' },
    { name: 'Claude Sonnet', role: 'هندسة الأكواد المعقدة', tag: 'CODING' },
    { name: 'GPT-4o', role: 'المهام السريعة والتحليل', tag: 'FAST' },
    { name: 'DeepSeek R1', role: 'الاستدلال والمنطق العميق', tag: 'REASONING' },
  ];
  const activeModelIdx = localSec < 2.2 ? 0 : Math.floor((localSec - 2.2) / 1.55) % models.length;
  const vsPop = spring({ frame: Math.max(0, frame - secToFrames(7.8, fps)), fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <CameraRig theme="light">
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div style={{ opacity: headerPop }}>
            <ToolHeaderBadge num="02" nameEn="Roo Code" categoryAr="دعم نماذج ذكاء اصطناعي متعددة" light />
          </div>

          {/* Interactive Multi-Model Switcher UI */}
          <div
            style={{
              width: '100%',
              borderRadius: 26,
              padding: '24px 24px',
              backgroundColor: CODERA_COLORS.pureWhite,
              border: `2px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.4)}`,
              boxShadow: '0 22px 54px rgba(4, 47, 57, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 23,
                  fontWeight: 800,
                  color: CODERA_COLORS.darkBackground,
                }}
              >
                بدّل النموذج حسب المهمة فورًا
              </span>
              <bdi
                dir="ltr"
                style={{
                  padding: '4px 14px',
                  borderRadius: 999,
                  backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.16),
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 15,
                  fontWeight: 800,
                  color: CODERA_COLORS.darkTurquoise,
                }}
              >
                MULTI-LLM ROUTER
              </bdi>
            </div>

            {models.map((m, idx) => {
              const isSelected = idx === activeModelIdx;
              return (
                <div
                  key={m.name}
                  style={{
                    borderRadius: 16,
                    padding: '15px 18px',
                    background: isSelected
                      ? `linear-gradient(135deg, ${CODERA_COLORS.darkBackground}, ${CODERA_COLORS.surfaceElevated})`
                      : CODERA_COLORS.offWhite,
                    border: `2px solid ${isSelected ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.silver, 0.35)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    transform: `scale(${isSelected ? 1.02 : 0.99})`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        backgroundColor: isSelected
                          ? CODERA_COLORS.primaryTurquoise
                          : hexToRgba(CODERA_COLORS.metallicGray, 0.16),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Bot size={24} color={isSelected ? CODERA_COLORS.offWhite : CODERA_COLORS.darkBackground} />
                    </div>
                    <div>
                      <bdi
                        dir="ltr"
                        style={{
                          display: 'block',
                          fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                          fontSize: 22,
                          fontWeight: 800,
                          color: isSelected ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.darkBackground,
                          textAlign: 'right',
                        }}
                      >
                        {m.name}
                      </bdi>
                      <span
                        style={{
                          fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                          fontSize: 18,
                          fontWeight: 600,
                          color: isSelected ? CODERA_COLORS.lightSilver : CODERA_COLORS.metallicGray,
                        }}
                      >
                        {m.role}
                      </span>
                    </div>
                  </div>
                  <bdi
                    dir="ltr"
                    style={{
                      padding: '4px 12px',
                      borderRadius: 8,
                      backgroundColor: isSelected
                        ? hexToRgba(CODERA_COLORS.brightTurquoise, 0.2)
                        : hexToRgba(CODERA_COLORS.metallicGray, 0.14),
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 14,
                      fontWeight: 800,
                      color: isSelected ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.metallicGray,
                    }}
                  >
                    {isSelected ? '● ACTIVE' : m.tag}
                  </bdi>
                </div>
              );
            })}
          </div>

          {/* No Single-Model Lock-in Strip */}
          <div
            style={{
              width: '100%',
              padding: '14px 22px',
              borderRadius: 16,
              backgroundColor: hexToRgba(CODERA_COLORS.darkBackground, 0.94),
              border: `1.5px solid ${CODERA_COLORS.primaryTurquoise}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              opacity: vsPop,
              transform: `translateY(${interpolate(vsPop, [0, 1], [16, 0]).toFixed(1)}px)`,
            }}
          >
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 24,
                fontWeight: 800,
                color: CODERA_COLORS.offWhite,
              }}
            >
              حرّية كاملة — بدون تقييد بنموذج واحد
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 05 (41.85s - 54.85s): Dark Autonomous Loop — Tool #03 Ralph Loop
 * "الثالثة، Ralph Loop. فكرتها إن وكيل الذكاء الاصطناعي يكرر التنفيذ والاختبار وتصحيح الأخطاء،
 *  إلى أن يحقق الهدف المطلوب أو يصل إلى حدود التنفيذ المحددة."
 * ============================================================================ */
const Scene05RalphLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / fps;
  const uid = useId().replace(/:/g, '');
  const ringGrad = `codera-ralph-ring-${uid}`;

  const headerPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const rotDeg = (localSec * 65) % 360;

  // Highlight steps synced to narration:
  // ~5.5s: Execute, ~6.2s: Test, ~7.0s: Fix, ~9.2s: Goal Reached, ~10.8s: Max Limit Guard
  const iterStep = localSec < 5.0 ? 0 : localSec < 7.2 ? 1 : localSec < 9.2 ? 2 : 3;
  const limitPop = spring({ frame: Math.max(0, frame - secToFrames(10.2, fps)), fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <CameraRig theme="dark">
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div style={{ opacity: headerPop }}>
            <ToolHeaderBadge num="03" nameEn="Ralph Loop" categoryAr="حلقة التنفيذ والتصحيح الذاتي" />
          </div>

          {/* Autonomous 3-Node Circular Loop Visual */}
          <div
            style={{
              position: 'relative',
              width: 340,
              height: 290,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="260" height="260" viewBox="0 0 260 260" style={{ transform: `rotate(${rotDeg.toFixed(1)}deg)` }}>
              <defs>
                <linearGradient id={ringGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={CODERA_COLORS.brightTurquoise} />
                  <stop offset="55%" stopColor={CODERA_COLORS.primaryTurquoise} />
                  <stop offset="100%" stopColor={CODERA_COLORS.darkTurquoise} stopOpacity="0.2" />
                </linearGradient>
              </defs>
              <circle
                cx="130"
                cy="130"
                r="102"
                fill="none"
                stroke={`url(#${ringGrad})`}
                strokeWidth="8"
                strokeDasharray="160 54"
                strokeLinecap="round"
              />
            </svg>

            {/* Center Iteration Status */}
            <div style={{ position: 'absolute', textAlign: 'center' }}>
              <RefreshCw
                size={44}
                color={iterStep >= 3 ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise}
              />
              <bdi
                dir="ltr"
                style={{
                  display: 'block',
                  marginTop: 6,
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 20,
                  fontWeight: 800,
                  color: iterStep >= 3 ? CODERA_COLORS.statusSuccess : CODERA_COLORS.offWhite,
                }}
              >
                {iterStep >= 3 ? 'GOAL MET ✓' : `LOOP ${Math.min(3, iterStep + 1)}/5`}
              </bdi>
            </div>

            {/* 3 Orbital Node Labels */}
            {[
              { text: '١. تنفيذ', style: { top: 0, left: '50%', transform: 'translateX(-50%)' }, lit: iterStep === 0 || iterStep === 3 },
              { text: '٢. اختبار', style: { bottom: 18, right: -36 }, lit: iterStep === 1 || iterStep === 3 },
              { text: '٣. تصحيح', style: { bottom: 18, left: -36 }, lit: iterStep === 2 || iterStep === 3 },
            ].map((n) => (
              <div
                key={n.text}
                style={{
                  position: 'absolute',
                  ...n.style,
                  padding: '8px 20px',
                  borderRadius: 999,
                  backgroundColor: n.lit ? CODERA_COLORS.primaryTurquoise : CODERA_COLORS.surfaceDark,
                  border: `2px solid ${n.lit ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.silver, 0.35)}`,
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 22,
                  fontWeight: 800,
                  color: CODERA_COLORS.offWhite,
                  boxShadow: n.lit ? `0 8px 22px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.45)}` : 'none',
                }}
              >
                {n.text}
              </div>
            ))}
          </div>

          {/* Live Autonomous Loop Terminal */}
          <div
            dir="ltr"
            style={{
              width: '100%',
              borderRadius: 20,
              padding: '18px 22px',
              backgroundColor: CODERA_COLORS.deepestNavy,
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.55)}`,
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 18,
              lineHeight: 1.65,
              color: CODERA_COLORS.lightSilver,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: CODERA_COLORS.brightTurquoise }}>
              <Terminal size={18} />
              <span>ralph-loop --max-iterations=5</span>
            </div>
            <div style={{ color: CODERA_COLORS.silver }}>
              [iter 1/5] run tests -&gt; <span style={{ color: CODERA_COLORS.statusError }}>2 failed</span> -&gt; auto-fixing...
            </div>
            {iterStep >= 1 && (
              <div style={{ color: CODERA_COLORS.silver }}>
                [iter 2/5] run tests -&gt; <span style={{ color: CODERA_COLORS.statusWarning }}>1 failed</span> -&gt; patching...
              </div>
            )}
            {iterStep >= 2 && (
              <div style={{ color: CODERA_COLORS.statusSuccess, fontWeight: 700 }}>
                [iter 3/5] ALL TESTS PASSED ✓ Target achieved!
              </div>
            )}
          </div>

          {/* Guardrail Limit Pill */}
          <div
            style={{
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceElevated, 0.85),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              opacity: limitPop,
              transform: `scale(${interpolate(limitPop, [0, 1], [0.9, 1]).toFixed(3)})`,
            }}
          >
            <Wrench size={20} color={CODERA_COLORS.brightTurquoise} />
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 21,
                fontWeight: 800,
                color: CODERA_COLORS.offWhite,
              }}
            >
              يتوقف تلقائيًا عند تحقيق الهدف أو بلوغ حد التكرار
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 06 (54.85s - 67.50s): Clean Light — Tool #04 CodeRabbit (AI Code Review Diff)
 * "والرابعة، CodeRabbit. تساعدك تراجع الأكواد بالذكاء الاصطناعي،
 *  وتكتشف الأخطاء البرمجية والمشاكل الأمنية قبل دمج التعديلات في مشروعك."
 * ============================================================================ */
const Scene06CodeRabbit: React.FC = () => {
  const frame = useCurrentFrame();

  const headerPop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const bugPop = spring({ frame: Math.max(0, frame - secToFrames(5.8, fps)), fps, config: STUDIO_DEFAULTS.spring.bouncy });
  const fixPop = spring({ frame: Math.max(0, frame - secToFrames(8.6, fps)), fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <CameraRig theme="light">
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div style={{ opacity: headerPop }}>
            <ToolHeaderBadge num="04" nameEn="CodeRabbit" categoryAr="مراجعة الأكواد واكتشاف الثغرات" light />
          </div>

          {/* Pull Request AI Diff Review Card */}
          <div
            style={{
              width: '100%',
              borderRadius: 24,
              overflow: 'hidden',
              backgroundColor: CODERA_COLORS.darkBackground,
              border: `2px solid ${CODERA_COLORS.primaryTurquoise}`,
              boxShadow: '0 24px 56px rgba(4, 47, 57, 0.22)',
            }}
          >
            {/* PR Header */}
            <div
              dir="ltr"
              style={{
                padding: '16px 22px',
                backgroundColor: CODERA_COLORS.deepestNavy,
                borderBottom: `1px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.35)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <GitPullRequest size={22} color={CODERA_COLORS.brightTurquoise} />
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 19,
                    fontWeight: 700,
                    color: CODERA_COLORS.offWhite,
                  }}
                >
                  PR #142 · auth-service.ts
                </span>
              </div>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: hexToRgba(CODERA_COLORS.brightTurquoise, 0.18),
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 14,
                  fontWeight: 800,
                  color: CODERA_COLORS.brightTurquoise,
                }}
              >
                AI REVIEWER
              </span>
            </div>

            {/* Code Diff Body */}
            <div dir="ltr" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Vulnerable Line */}
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 12,
                  backgroundColor: hexToRgba(CODERA_COLORS.statusError, 0.18),
                  borderLeft: `4px solid ${CODERA_COLORS.statusError}`,
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 18,
                  color: '#FECACA',
                }}
              >
                - db.query(`SELECT * FROM users WHERE id={'${id}'}`);
              </div>

              {/* AI Security Alert Comment */}
              <div
                dir="rtl"
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: hexToRgba(CODERA_COLORS.statusWarning, 0.16),
                  border: `1.5px solid ${hexToRgba(CODERA_COLORS.statusWarning, 0.65)}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  opacity: bugPop,
                  transform: `scale(${interpolate(bugPop, [0, 1], [0.92, 1]).toFixed(3)})`,
                }}
              >
                <AlertTriangle size={26} color={CODERA_COLORS.statusWarning} />
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                    fontSize: 21,
                    fontWeight: 800,
                    color: CODERA_COLORS.offWhite,
                  }}
                >
                  تحذير أمني: ثغرة <bdi dir="ltr">SQL Injection</bdi> مكتشفة قبل الدمج!
                </span>
              </div>

              {/* Suggested Safe Fix */}
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 12,
                  backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.16),
                  borderLeft: `4px solid ${CODERA_COLORS.statusSuccess}`,
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 18,
                  color: '#A7F3D0',
                  opacity: fixPop,
                  transform: `translateY(${interpolate(fixPop, [0, 1], [14, 0]).toFixed(1)}px)`,
                }}
              >
                + db.query(&apos;SELECT * FROM users WHERE id=$1&apos;, [id]);
              </div>
            </div>
          </div>

          {/* Safe to Merge Badge */}
          <div
            style={{
              padding: '14px 30px',
              borderRadius: 999,
              backgroundColor: CODERA_COLORS.darkBackground,
              border: `2px solid ${CODERA_COLORS.statusSuccess}`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              opacity: fixPop,
            }}
          >
            <ShieldCheck size={28} color={CODERA_COLORS.statusSuccess} />
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 25,
                fontWeight: 800,
                color: CODERA_COLORS.offWhite,
              }}
            >
              كود نظيف وآمن قبل دمج التعديلات
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 07 (67.50s - 85.65s): 4-Stage AI Lifecycle -> Comment CTA «إضافات»
 * Beat 1 (0..10.4s): "يعني بدل ما تعتمد على الذكاء الاصطناعي في كتابة الأكواد فقط،
 *   تقدر تستفيد منه في التخطيط والتنفيذ والاختبار ومراجعة الأكواد!"
 * Beat 2 (10.4..18.15s): "ولو تشتي روابط الأدوات الأربع، اكتب كلمة «إضافات» في التعليقات، وبرسلها لك على طول!"
 * ============================================================================ */
const Scene07LifecycleAndCommentCta: React.FC = () => {
  const frame = useCurrentFrame();
  const localSec = frame / fps;
  const isCommentBeat = localSec >= 10.35;

  if (isCommentBeat) {
    const cf = Math.max(0, frame - secToFrames(10.35, fps));
    const pop = spring({ frame: cf, fps, config: STUDIO_DEFAULTS.spring.bouncy });
    const fullWord = 'إضافات';
    const typedChars = Math.min(
      fullWord.length,
      Math.floor(interpolate(cf, [secToFrames(2.1, fps), secToFrames(3.6, fps)], [0, fullWord.length + 0.9], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }))
    );
    const typedText = fullWord.slice(0, Math.max(0, typedChars));
    const sendPulse = cf > secToFrames(4.2, fps) ? 1 + 0.05 * Math.sin((cf - secToFrames(4.2, fps)) * 0.16) : 1;

    return (
      <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.05}>
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '225px 154px 410px 154px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 760,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 26,
              opacity: pop,
              transform: `scale(${interpolate(pop, [0, 1], [0.88, 1]).toFixed(3)})`,
            }}
          >
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: 26,
                background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 16px 38px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.4)}`,
              }}
            >
              <MessageSquarePlus size={44} color={CODERA_COLORS.offWhite} />
            </div>

            <h2
              style={{
                margin: 0,
                textAlign: 'center',
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 52,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
                lineHeight: 1.28,
              }}
            >
              تشتي روابط الأدوات الأربع؟
              <br />
              <span style={{ color: CODERA_COLORS.brightTurquoise }}>اكتب «إضافات» في التعليقات</span>
            </h2>

            {/* Interactive Social Comment Box */}
            <div
              style={{
                width: '100%',
                borderRadius: 24,
                padding: '20px 24px',
                backgroundColor: CODERA_COLORS.deepestNavy,
                border: `2.2px solid ${CODERA_COLORS.brightTurquoise}`,
                boxShadow: `0 20px 52px rgba(1, 14, 18, 0.72), 0 0 28px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div
                style={{
                  flex: 1,
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 42,
                  fontWeight: 900,
                  color: CODERA_COLORS.brightTurquoise,
                  minHeight: 54,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {typedText || <span style={{ color: CODERA_COLORS.metallicGray, fontSize: 30 }}>أضف تعليقًا...</span>}
                <span style={{ opacity: Math.floor(cf / 18) % 2 === 0 ? 1 : 0, marginRight: 4 }}>|</span>
              </div>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${sendPulse.toFixed(3)})`,
                }}
              >
                <Send size={30} color={CODERA_COLORS.offWhite} />
              </div>
            </div>

            <div
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 28,
                fontWeight: 700,
                color: CODERA_COLORS.lightSilver,
                textAlign: 'center',
              }}
            >
              وبرسل لك الروابط الأربعة مباشرة على طول ⚡
            </div>
          </div>
        </AbsoluteFill>
      </CameraRig>
    );
  }

  // Beat 1: Full 4-Stage AI Lifecycle Summary
  // Synced to: 6.3s التخطيط -> 7.0s التنفيذ -> 7.6s الاختبار -> 8.3s مراجعة الأكواد
  const stages = [
    { num: '01', ar: 'التخطيط', en: 'Get Shit Done', active: localSec >= 6.1, Icon: ListChecks },
    { num: '02', ar: 'التنفيذ', en: 'Roo Code', active: localSec >= 6.8, Icon: Code2 },
    { num: '03', ar: 'الاختبار', en: 'Ralph Loop', active: localSec >= 7.5, Icon: RefreshCw },
    { num: '04', ar: 'مراجعة الأكواد', en: 'CodeRabbit', active: localSec >= 8.2, Icon: ShieldCheck },
  ];

  return (
    <CameraRig theme="dark">
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '225px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 760,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 22px',
                borderRadius: 999,
                backgroundColor: hexToRgba(CODERA_COLORS.statusError, 0.16),
                border: `1.5px solid ${hexToRgba(CODERA_COLORS.statusError, 0.5)}`,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 21,
                fontWeight: 800,
                color: '#FCA5A5',
                textDecoration: 'line-through',
                marginBottom: 12,
              }}
            >
              كتابة الأكواد فقط
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 48,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
                lineHeight: 1.25,
              }}
            >
              دورة تطوير <span style={{ color: CODERA_COLORS.brightTurquoise }}>متكاملة بالذكاء الاصطناعي</span>
            </h2>
          </div>

          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {stages.map((st) => {
              const IconComp = st.Icon;
              return (
                <div
                  key={st.num}
                  style={{
                    borderRadius: 22,
                    padding: '22px 20px',
                    background: st.active
                      ? `linear-gradient(145deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`
                      : hexToRgba(CODERA_COLORS.surfaceDark, 0.8),
                    border: `2px solid ${st.active ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.silver, 0.25)}`,
                    boxShadow: st.active ? `0 16px 36px ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.38)}` : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    transform: `scale(${st.active ? 1.03 : 0.98})`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <IconComp size={30} color={st.active ? CODERA_COLORS.offWhite : CODERA_COLORS.brightTurquoise} />
                    <bdi
                      dir="ltr"
                      style={{
                        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                        fontSize: 16,
                        fontWeight: 800,
                        color: st.active ? CODERA_COLORS.offWhite : CODERA_COLORS.silver,
                      }}
                    >
                      {st.en}
                    </bdi>
                  </div>
                  <div
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                      fontSize: 32,
                      fontWeight: 900,
                      color: CODERA_COLORS.offWhite,
                    }}
                  >
                    {st.ar}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 24,
              fontWeight: 700,
              color: CODERA_COLORS.brightTurquoise,
            }}
          >
            <Sparkles size={22} color={CODERA_COLORS.brightTurquoise} />
            <span>سير عمل هندسي أسرع وأدق في كل مرحلة</span>
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * OFFICIAL CODERA SIGNATURE SFX TIMELINE (Sidechain-Ducked Under Voiceover)
 * ============================================================================ */
const SFX_CUES: StudioSfxCue[] = [
  { id: 's1-hit', sec: 0.05, src: BRAND_THEME.assets.coderaSfx.hitSub, durationFrames: secToFrames(0.45, fps), volume: 0.24 },
  { id: 's1-warn', sec: 3.85, src: BRAND_THEME.assets.coderaSfx.notifyRing, durationFrames: secToFrames(0.45, fps), volume: 0.2 },
  { id: 't1', sec: startsSec.s2Intro4 - 0.04, src: BRAND_THEME.assets.coderaSfx.whooshLock, durationFrames: secToFrames(0.45, fps), volume: 0.24 },
  { id: 's2-pops', sec: startsSec.s2Intro4 + 0.35, src: BRAND_THEME.assets.coderaSfx.popTrioUp, durationFrames: secToFrames(0.5, fps), volume: 0.22 },
  { id: 't2', sec: startsSec.s3Gsd - 0.04, src: BRAND_THEME.assets.coderaSfx.whooshCinematic, durationFrames: secToFrames(0.5, fps), volume: 0.24 },
  { id: 's3-split', sec: startsSec.s3Gsd + 2.95, src: BRAND_THEME.assets.coderaSfx.popSnappy, durationFrames: secToFrames(0.25, fps), volume: 0.22 },
  { id: 's3-pipe', sec: startsSec.s3Gsd + 9.0, src: BRAND_THEME.assets.coderaSfx.clickTrio, durationFrames: secToFrames(0.5, fps), volume: 0.22 },
  { id: 's3-ctx', sec: startsSec.s3Gsd + 12.25, src: BRAND_THEME.assets.coderaSfx.chimeBright, durationFrames: secToFrames(0.55, fps), volume: 0.22 },
  { id: 't3', sec: startsSec.s4RooCode - 0.04, src: BRAND_THEME.assets.coderaSfx.sweepAir, durationFrames: secToFrames(0.45, fps), volume: 0.22 },
  { id: 's4-sw1', sec: startsSec.s4RooCode + 3.75, src: BRAND_THEME.assets.coderaSfx.tapUi, durationFrames: secToFrames(0.2, fps), volume: 0.22 },
  { id: 's4-sw2', sec: startsSec.s4RooCode + 5.3, src: BRAND_THEME.assets.coderaSfx.tapUi, durationFrames: secToFrames(0.2, fps), volume: 0.22 },
  { id: 't4', sec: startsSec.s5RalphLoop - 0.04, src: BRAND_THEME.assets.coderaSfx.whooshImpact, durationFrames: secToFrames(0.45, fps), volume: 0.24 },
  { id: 's5-term', sec: startsSec.s5RalphLoop + 5.0, src: BRAND_THEME.assets.coderaSfx.typingBurst, durationFrames: secToFrames(0.6, fps), volume: 0.2 },
  { id: 's5-pass', sec: startsSec.s5RalphLoop + 9.2, src: BRAND_THEME.assets.coderaSfx.shimmerCascade, durationFrames: secToFrames(0.65, fps), volume: 0.24 },
  { id: 't5', sec: startsSec.s6CodeRabbit - 0.04, src: BRAND_THEME.assets.coderaSfx.sweepHigh, durationFrames: secToFrames(0.45, fps), volume: 0.22 },
  { id: 's6-bug', sec: startsSec.s6CodeRabbit + 5.85, src: BRAND_THEME.assets.coderaSfx.popDeep, durationFrames: secToFrames(0.3, fps), volume: 0.24 },
  { id: 's6-fix', sec: startsSec.s6CodeRabbit + 8.65, src: BRAND_THEME.assets.coderaSfx.uiChord, durationFrames: secToFrames(0.65, fps), volume: 0.24 },
  { id: 't6', sec: startsSec.s7SummaryCta - 0.04, src: BRAND_THEME.assets.coderaSfx.whooshCinematic, durationFrames: secToFrames(0.5, fps), volume: 0.24 },
  { id: 's7-grid', sec: startsSec.s7SummaryCta + 6.1, src: BRAND_THEME.assets.coderaSfx.popTrioUp, durationFrames: secToFrames(0.5, fps), volume: 0.24 },
  { id: 's7-cta', sec: startsSec.s7SummaryCta + 10.4, src: BRAND_THEME.assets.coderaSfx.whooshLock, durationFrames: secToFrames(0.45, fps), volume: 0.24 },
  { id: 's7-type', sec: startsSec.s7SummaryCta + 12.5, src: BRAND_THEME.assets.coderaSfx.typingBurst, durationFrames: secToFrames(0.7, fps), volume: 0.22 },
  { id: 's7-send', sec: startsSec.s7SummaryCta + 14.5, src: BRAND_THEME.assets.coderaSfx.chimeBright, durationFrames: secToFrames(0.55, fps), volume: 0.24 },
];

export const CoderaAntigravityToolsMain: React.FC = () => {
  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.deepestNavy }}>
      <CoderaFonts />

      {/* Mastered -14.5 LUFS Technical Arabic Voiceover */}
      <Audio src={staticFile('inputs/codera-antigravity-tools/voiceover.wav')} />

      {/* Official CODERA Signature SFX Pack with Automatic Voice Sidechain Ducking */}
      <FadedSfxTrack cues={SFX_CUES} getRms={getRms} defaultDuckStrength={0.44} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={scenes.s1Hook}>
          <Scene01AntigravityHook />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={whipPanTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.s2Intro4}>
          <Scene02FourToolsOverview />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={rtlForwardSlideTransition()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.s3Gsd}>
          <Scene03GetShitDone />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={whipPanTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.s4RooCode}>
          <Scene04RooCode />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={rtlForwardSlideTransition()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.s5RalphLoop}>
          <Scene05RalphLoop />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={whipPanTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.s6CodeRabbit}>
          <Scene06CodeRabbit />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={rtlForwardSlideTransition()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.s7SummaryCta}>
          <Scene07LifecycleAndCommentCta />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={whipPanTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        {/* Scene 08: Official CODERA Brand Outro */}
        <TransitionSeries.Sequence durationInFrames={scenes.s8Outro}>
          <SnappyStingOutro
            mode="codera-cta"
            ctaText="تابع كوديرا"
            subText="شير الفيديو لصاحبك المبرمج · هندسة البرمجيات والذكاء الاصطناعي"
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Safe-Zone Locked Word-by-Word Arabic RTL + LTR Captions */}
      <Sequence from={0} durationInFrames={outroStartFrame}>
        <CoderaCaptions phrases={CODERA_ANTIGRAVITY_TOOLS_CAPTIONS} hideAfterFrame={outroStartFrame - 12} />
      </Sequence>

      {/* Official CODERA Top-Corner Signature */}
      <TopCornerSignature outroStartFrame={outroStartFrame} />
    </AbsoluteFill>
  );
};

export const CoderaAntigravityToolsCover: React.FC = () => (
  <CoderaSocialCover
    categoryEn="GOOGLE ANTIGRAVITY"
    titleAr="٤ إضافات تغيّر شغلك بالذكاء الاصطناعي"
    highlightEn="4 AI TOOLS"
    subtitleAr="Get Shit Done · Roo Code · Ralph Loop · CodeRabbit"
  />
);
