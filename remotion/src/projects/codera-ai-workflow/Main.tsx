import React from 'react';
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
  Bot,
  CheckCircle2,
  CloudUpload,
  Code2,
  Cpu,
  Database,
  FolderPlus,
  GitBranch,
  Globe,
  Layers,
  Lightbulb,
  Lock,
  MessageSquare,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  AnimatedTerminal,
  ArchitectureDiagram,
  BRAND_THEME,
  CODERA_COLORS,
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  CoderaSocialCover,
  DuckedAtmosphereBed,
  FadedSfxTrack,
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
import { CODERA_AI_WORKFLOW_CAPTIONS } from './captions';
import { CODERA_AI_WORKFLOW_CONFIG } from './config';

const getRms = createRmsLookup(audioEnvelopeRaw as AudioEnvelopeData);

/* Shared helper: Compact stage pill inside safe zone */
const StagePill: React.FC<{ label: string; accent?: string }> = ({
  label,
  accent = CODERA_COLORS.brightTurquoise,
}) => (
  <div
    dir="ltr"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 22px',
      borderRadius: 999,
      backgroundColor: hexToRgba(CODERA_COLORS.darkTurquoise, 0.45),
      border: `1.5px solid ${hexToRgba(accent, 0.65)}`,
    }}
  >
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: accent,
        boxShadow: `0 0 10px ${accent}`,
      }}
    />
    <span
      style={{
        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
        fontSize: 19,
        fontWeight: 700,
        letterSpacing: '0.08em',
        color: accent,
      }}
    >
      {label}
    </span>
  </div>
);

/* ============================================================================
 * Scene 01 (0.00s - 9.50s): Hook — Biggest AI Coding Mistake + Pivot Question
 * ============================================================================ */
const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPivot = frame >= 216; // 7.20s ("طيب، إيش الطريقة الصح؟")
  const enter = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });
  const promptEnter = spring({ frame: Math.max(0, frame - 88), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const pivotEnter = spring({ frame: Math.max(0, frame - 216), fps, config: STUDIO_DEFAULTS.spring.snappy });

  const wrongPromptText = 'ابني لي مشروع كذا كذا...';
  const typedCount = Math.min(wrongPromptText.length, Math.max(0, Math.floor((frame - 125) * 0.48)));
  const typedPrompt = wrongPromptText.slice(0, typedCount);

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.04} tiltStrength={0.45}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
        }}
      >
        {!isPivot ? (
          <div
            style={{
              width: 772,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              opacity: enter,
              transform: `translateY(${interpolate(enter, [0, 1], [24, 0]).toFixed(2)}px)`,
              textAlign: 'center',
            }}
          >
            <StagePill label="AI CODING MISTAKE" accent={CODERA_COLORS.statusError} />

            <h1
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.24,
                color: CODERA_COLORS.offWhite,
              }}
            >
              أكبر غلطة عند البرمجة بالذكاء الاصطناعي
            </h1>

            {/* Wrong vague prompt mockup */}
            <div
              style={{
                width: '100%',
                borderRadius: 22,
                padding: '26px 28px',
                backgroundColor: hexToRgba('#021C23', 0.94),
                border: `2px solid ${hexToRgba(CODERA_COLORS.statusError, 0.7)}`,
                boxShadow: `0 22px 54px ${hexToRgba('#010E12', 0.72)}`,
                opacity: promptEnter,
                transform: `scale(${interpolate(promptEnter, [0, 1], [0.92, 1]).toFixed(3)})`,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <XCircle size={26} color={CODERA_COLORS.statusError} />
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                      fontSize: 25,
                      fontWeight: 800,
                      color: CODERA_COLORS.statusError,
                    }}
                  >
                    برومبت عشوائي وغير محدّد
                  </span>
                </div>
                <span
                  dir="ltr"
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 17,
                    fontWeight: 700,
                    color: CODERA_COLORS.statusError,
                    padding: '4px 12px',
                    borderRadius: 8,
                    backgroundColor: hexToRgba(CODERA_COLORS.statusError, 0.16),
                  }}
                >
                  BAD PROMPT
                </span>
              </div>

              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: 14,
                  backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.8),
                  border: `1px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
                  fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                  fontSize: 32,
                  fontWeight: 700,
                  color: CODERA_COLORS.offWhite,
                  minHeight: 74,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                «{typedPrompt || 'ابني لي...'}»
              </div>

              {frame >= 165 && (
                <div
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                    fontSize: 22,
                    fontWeight: 600,
                    color: CODERA_COLORS.silver,
                  }}
                >
                  النتيجة: كود مشتّت، أخطاء متكررة، وهيكلة ضعيفة
                </div>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              width: 772,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
              opacity: pivotEnter,
              transform: `scale(${interpolate(pivotEnter, [0, 1], [0.88, 1]).toFixed(3)})`,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 26,
                background: `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.32)}, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.72)})`,
                border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 16px 40px ${hexToRgba('#010E12', 0.65)}`,
              }}
            >
              <Sparkles size={48} color={CODERA_COLORS.brightTurquoise} />
            </div>
            <StagePill label="AI ENGINEERING WORKFLOW" />
            <h2
              style={{
                margin: 0,
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 70,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
                lineHeight: 1.2,
              }}
            >
              إيش الطريقة{' '}
              <span style={{ color: CODERA_COLORS.brightTurquoise }}>الصح؟</span>
            </h2>
            <div
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 28,
                color: CODERA_COLORS.lightSilver,
              }}
            >
              منهجية هندسية احترافية من التخطيط حتى النشر
            </div>
          </div>
        )}
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 02 (9.50s - 26.40s): Step 01 — Plan with ChatGPT + Phased Prompts
 * ============================================================================ */
const Scene02ChatGptPlan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showPhases = frame >= 312; // 10.4s local = 19.90s global ("بعدها خلّيه يقسّم المشروع إلى مراحل...")

  const analysisItems = [
    { label: 'شرح فكرة مشروعك بالتفصيل', tag: 'IDEA BRIEF', at: 68 },
    { label: 'تحليل الفكرة وهيكلة الحل', tag: 'ANALYSIS', at: 144 },
    { label: 'تحديد المتطلبات والميزات الأساسية', tag: 'SPEC & MVP', at: 192 },
    { label: 'اختيار التقنيات المناسبة للمشروع', tag: 'TECH STACK', at: 252 },
  ];

  const promptPhases = [
    { num: '01', title: 'Prompt المرحلة 1 — الهيكل والواجهات', tag: 'UI & LAYOUT', at: 326 },
    { num: '02', title: 'Prompt المرحلة 2 — المنطق البرمجي', tag: 'CORE LOGIC', at: 368 },
    { num: '03', title: 'Prompt المرحلة 3 — البيانات والربط', tag: 'DATABASE & API', at: 410 },
    { num: '04', title: 'Prompt المرحلة 4 — الاختبار والنشر', tag: 'QA & DEPLOY', at: 446 },
  ];

  const phaseSwitchSpring = spring({
    frame: Math.max(0, frame - 312),
    fps,
    config: STUDIO_DEFAULTS.spring.snappy,
  });

  return (
    <CameraRig theme="dark" zoomFrom={1.01} zoomTo={1.04} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <StagePill label="STEP 01 · CHATGPT ARCHITECTURE" />
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 48,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
              lineHeight: 1.25,
            }}
          >
            {!showPhases ? (
              <>
                خطّط مشروعك أولاً مع{' '}
                <bdi dir="ltr" style={{ color: CODERA_COLORS.brightTurquoise }}>
                  ChatGPT
                </bdi>
              </>
            ) : (
              <>
                قسّم المشروع إلى{' '}
                <bdi dir="ltr" style={{ color: CODERA_COLORS.brightTurquoise }}>
                  Prompts
                </bdi>{' '}
                مستقلة
              </>
            )}
          </div>
        </div>

        {!showPhases ? (
          <div
            style={{
              width: 772,
              borderRadius: 24,
              padding: '26px 26px',
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.55)}`,
              boxShadow: `0 24px 56px ${hexToRgba('#010E12', 0.65)}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {analysisItems.map((item, idx) => {
              const p = spring({ frame: Math.max(0, frame - item.at), fps, config: STUDIO_DEFAULTS.spring.snappy });
              const active = frame >= item.at;
              return (
                <div
                  key={idx}
                  style={{
                    opacity: active ? Math.max(0.2, p) : 0.28,
                    transform: `translateX(${interpolate(p, [0, 1], [24, 0]).toFixed(2)}px)`,
                    padding: '16px 20px',
                    borderRadius: 16,
                    backgroundColor: active
                      ? hexToRgba('#021E26', 0.92)
                      : hexToRgba('#021E26', 0.45),
                    border: `1.5px solid ${
                      active
                        ? hexToRgba(CODERA_COLORS.brightTurquoise, 0.62)
                        : hexToRgba(CODERA_COLORS.lightSilver, 0.14)
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <CheckCircle2
                      size={28}
                      color={active ? CODERA_COLORS.statusSuccess : CODERA_COLORS.metallicGray}
                    />
                    <span
                      style={{
                        fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                        fontSize: 27,
                        fontWeight: 700,
                        color: active ? CODERA_COLORS.offWhite : CODERA_COLORS.silver,
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 15,
                      fontWeight: 700,
                      color: CODERA_COLORS.brightTurquoise,
                      padding: '4px 10px',
                      borderRadius: 8,
                      backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.18),
                      flexShrink: 0,
                    }}
                  >
                    {item.tag}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            style={{
              width: 772,
              borderRadius: 24,
              padding: '26px 26px',
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.55)}`,
              boxShadow: `0 24px 56px ${hexToRgba('#010E12', 0.65)}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 15,
              opacity: phaseSwitchSpring,
              transform: `translateY(${interpolate(phaseSwitchSpring, [0, 1], [18, 0]).toFixed(2)}px)`,
            }}
          >
            {promptPhases.map((ph, idx) => {
              const p = spring({ frame: Math.max(0, frame - ph.at), fps, config: STUDIO_DEFAULTS.spring.snappy });
              const active = frame >= ph.at;
              return (
                <div
                  key={idx}
                  style={{
                    opacity: active ? Math.max(0.25, p) : 0.25,
                    transform: `translateX(${interpolate(p, [0, 1], [22, 0]).toFixed(2)}px)`,
                    padding: '16px 20px',
                    borderRadius: 16,
                    backgroundColor: hexToRgba('#021E26', 0.92),
                    border: `1.5px solid ${
                      active
                        ? hexToRgba(CODERA_COLORS.brightTurquoise, 0.65)
                        : hexToRgba(CODERA_COLORS.lightSilver, 0.14)
                    }`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      dir="ltr"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
                        fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                        fontSize: 18,
                        fontWeight: 800,
                        color: CODERA_COLORS.offWhite,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {ph.num}
                    </div>
                    <span
                      style={{
                        fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                        fontSize: 25,
                        fontWeight: 700,
                        color: CODERA_COLORS.offWhite,
                      }}
                    >
                      {ph.title}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 14,
                      fontWeight: 700,
                      color: CODERA_COLORS.brightTurquoise,
                    }}
                  >
                    {ph.tag}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 03 (26.40s - 41.30s): Step 02 — Folder Setup & Antigravity Execution
 * ============================================================================ */
const Scene03AntigravityBuild: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showPipeline = frame >= 166; // 5.53s local = 31.93s global ("انسخ البرومتات من ChatGPT واحد واحد...")
  const pipeEnter = spring({ frame: Math.max(0, frame - 166), fps, config: STUDIO_DEFAULTS.spring.snappy });

  const uiProg = interpolate(frame, [336, 378], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const codeProg = interpolate(frame, [372, 412], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const buildProg = interpolate(frame, [404, 438], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <CameraRig theme="dark" zoomFrom={1.03} zoomTo={1.0} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 26,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <StagePill label="STEP 02 · ANTIGRAVITY IDE" />
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 46,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
            }}
          >
            {!showPipeline ? (
              <>
                أنشئ المجلد وافتحه في{' '}
                <bdi dir="ltr" style={{ color: CODERA_COLORS.brightTurquoise }}>
                  Antigravity
                </bdi>
              </>
            ) : (
              <>
                نفّذ البرومتات <span style={{ color: CODERA_COLORS.brightTurquoise }}>واحد تلو الآخر</span>
              </>
            )}
          </div>
        </div>

        {!showPipeline ? (
          <AnimatedTerminal
            title="antigravity — workspace setup"
            width={772}
            fontSize={20}
            entries={[
              { kind: 'command', text: 'mkdir my-ai-project && cd my-ai-project', atFrame: 18, charsPerFrame: 1.5 },
              { kind: 'info', text: 'Workspace folder initialized cleanly', atFrame: 62 },
              { kind: 'command', text: 'antigravity open .', atFrame: 88, charsPerFrame: 1.2 },
              { kind: 'success', text: '✓ Antigravity Agent Ready — awaiting Prompt #1', atFrame: 120 },
            ]}
          />
        ) : (
          <div
            style={{
              width: 772,
              borderRadius: 24,
              padding: '26px',
              backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
              border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.6)}`,
              boxShadow: `0 24px 56px ${hexToRgba('#010E12', 0.65)}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              opacity: pipeEnter,
              transform: `translateY(${interpolate(pipeEnter, [0, 1], [18, 0]).toFixed(2)}px)`,
            }}
          >
            {/* Ordered prompt pills */}
            <div dir="ltr" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              {[
                { label: 'Prompt #1', at: 190 },
                { label: 'Prompt #2', at: 245 },
                { label: 'Prompt #3', at: 295 },
              ].map((pr, idx) => {
                const done = frame >= pr.at;
                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      padding: '14px 12px',
                      borderRadius: 14,
                      backgroundColor: done
                        ? hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24)
                        : hexToRgba('#021C23', 0.8),
                      border: `1.5px solid ${done ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.2)}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 19,
                      fontWeight: 700,
                      color: done ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.silver,
                    }}
                  >
                    <FolderPlus size={18} />
                    {pr.label}
                  </div>
                );
              })}
            </div>

            {/* Live build meters synced to "يصمّم الواجهات ويكتب الأكواد ويبني المشروع" */}
            {[
              { title: 'تصميم الواجهات', en: 'UI COMPONENTS', pct: uiProg, icon: <Layers size={22} color={CODERA_COLORS.brightTurquoise} /> },
              { title: 'كتابة الأكواد النظيفة', en: 'CLEAN CODE', pct: codeProg, icon: <Code2 size={22} color={CODERA_COLORS.brightTurquoise} /> },
              { title: 'بناء المشروع بالكامل', en: 'PROJECT BUILD', pct: buildProg, icon: <Cpu size={22} color={CODERA_COLORS.statusSuccess} /> },
            ].map((bar, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {bar.icon}
                    <span
                      style={{
                        fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                        fontSize: 25,
                        fontWeight: 700,
                        color: CODERA_COLORS.offWhite,
                      }}
                    >
                      {bar.title}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                      fontSize: 17,
                      fontWeight: 700,
                      color: bar.pct >= 99 ? CODERA_COLORS.statusSuccess : CODERA_COLORS.brightTurquoise,
                    }}
                  >
                    {bar.en} · {Math.round(bar.pct)}%
                  </span>
                </div>
                <div
                  style={{
                    height: 11,
                    borderRadius: 99,
                    backgroundColor: hexToRgba('#021C23', 0.9),
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${bar.pct.toFixed(1)}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: `linear-gradient(270deg, ${CODERA_COLORS.brightTurquoise}, ${CODERA_COLORS.primaryTurquoise})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 04 (41.30s - 54.60s): Step 03 — Database Integration with Supabase
 * ============================================================================ */
const Scene04SupabaseDb: React.FC = () => {
  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.03} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '215px 154px 410px 154px',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <StagePill label="STEP 03 · SUPABASE DATABASE" />
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 46,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
            }}
          >
            ربط قاعدة البيانات عبر{' '}
            <bdi dir="ltr" style={{ color: CODERA_COLORS.brightTurquoise }}>
              Supabase
            </bdi>
          </div>
        </div>

        <ArchitectureDiagram
          layout="vertical"
          nodes={[
            {
              id: 'agent',
              labelAr: 'بيئة التطوير',
              sublabelEn: 'Antigravity Agent',
              icon: <Bot size={36} strokeWidth={2} />,
            },
            {
              id: 'supabase',
              labelAr: 'منصة Supabase',
              sublabelEn: 'PostgreSQL · Scoped Permissions',
              icon: <Database size={36} strokeWidth={2} />,
              accent: CODERA_COLORS.brightTurquoise,
            },
            {
              id: 'tables',
              labelAr: 'جداول المشروع والربط',
              sublabelEn: 'users · items · auth · RLS',
              icon: <Server size={36} strokeWidth={2} />,
            },
          ]}
          flows={[
            {
              fromIndex: 0,
              toIndex: 1,
              label: 'Connect + Scoped Keys',
              startFrame: 120,
              durationFrames: 85,
              color: CODERA_COLORS.brightTurquoise,
            },
            {
              fromIndex: 1,
              toIndex: 2,
              label: 'CREATE TABLE schema',
              startFrame: 225,
              durationFrames: 85,
              color: CODERA_COLORS.primaryTurquoise,
            },
            {
              fromIndex: 2,
              toIndex: 0,
              label: 'Tables Linked · Ready ✓',
              startFrame: 315,
              durationFrames: 75,
              color: CODERA_COLORS.statusSuccess,
            },
          ]}
        />
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 05 (54.60s - 61.30s): Step 04 — Code Protection & Tracking via GitHub
 * ============================================================================ */
const Scene05GithubVersion: React.FC = () => {
  const frame = useCurrentFrame();
  const commits = [
    { sha: 'a1f4c2', msg: 'init workspace', at: 55 },
    { sha: 'b9e20d', msg: 'ui + logic', at: 95 },
    { sha: 'c7d81a', msg: 'supabase db', at: 135 },
  ];

  return (
    <CameraRig theme="dark" zoomFrom={1.02} zoomTo={1.0} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <StagePill label="STEP 04 · VERSION CONTROL" />
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 46,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
            }}
          >
            احفظ أكوادك عبر{' '}
            <bdi dir="ltr" style={{ color: CODERA_COLORS.brightTurquoise }}>
              GitHub
            </bdi>
          </div>
        </div>

        <AnimatedTerminal
          title="codera-shell — github sync"
          width={772}
          fontSize={19}
          entries={[
            { kind: 'command', text: 'git add . && git commit -m "feat: phase complete"', atFrame: 12, charsPerFrame: 1.8 },
            { kind: 'command', text: 'git push origin main', atFrame: 72, charsPerFrame: 1.4 },
            { kind: 'success', text: '✓ Pushed to github.com/team/my-project (main)', atFrame: 108 },
            { kind: 'info', text: 'All files backed up & commit history tracked safely', atFrame: 132 },
          ]}
        />

        <div dir="ltr" style={{ width: 772, display: 'flex', gap: 12, justifyContent: 'space-between' }}>
          {commits.map((c, idx) => {
            const visible = frame >= c.at;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  opacity: visible ? 1 : 0.2,
                  padding: '12px 14px',
                  borderRadius: 14,
                  backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.9),
                  border: `1.5px solid ${visible ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.2)}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 15,
                  color: CODERA_COLORS.lightSilver,
                }}
              >
                <GitBranch size={17} color={CODERA_COLORS.brightTurquoise} />
                <span style={{ color: CODERA_COLORS.brightTurquoise, fontWeight: 700 }}>{c.sha}</span>
                <span>{c.msg}</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 06 (61.30s - 70.80s): Step 05 — Test, Security & Never Blindly Trust
 * ============================================================================ */
const Scene06TestSecurity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const warnPop = spring({ frame: Math.max(0, frame - 152), fps, config: STUDIO_DEFAULTS.spring.snappy });

  const checks = [
    { label: 'اختبار كامل لوظائف المشروع', en: 'FUNCTIONAL QA', at: 74, icon: <CheckCircle2 size={26} color={CODERA_COLORS.statusSuccess} /> },
    { label: 'مراجعة الأمان والصلاحيات', en: 'SECURITY AUDIT', at: 112, icon: <ShieldCheck size={26} color={CODERA_COLORS.brightTurquoise} /> },
    { label: 'فحص سرعة وأداء التطبيق', en: 'PERFORMANCE', at: 132, icon: <Cpu size={26} color={CODERA_COLORS.brightTurquoise} /> },
  ];

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.035} tiltStrength={0.45}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 22,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <StagePill label="STEP 05 · QA & SECURITY" accent={CODERA_COLORS.statusWarning} />
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 46,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
            }}
          >
            اختبر بعد <span style={{ color: CODERA_COLORS.brightTurquoise }}>كل مرحلة</span>
          </div>
        </div>

        <div
          style={{
            width: 772,
            borderRadius: 22,
            padding: '22px',
            backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.5)}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {checks.map((c, idx) => {
            const on = frame >= c.at;
            return (
              <div
                key={idx}
                style={{
                  opacity: on ? 1 : 0.3,
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: hexToRgba('#021C23', 0.88),
                  border: `1.5px solid ${on ? hexToRgba(CODERA_COLORS.brightTurquoise, 0.55) : hexToRgba(CODERA_COLORS.lightSilver, 0.14)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {c.icon}
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                      fontSize: 26,
                      fontWeight: 700,
                      color: CODERA_COLORS.offWhite,
                    }}
                  >
                    {c.label}
                  </span>
                </div>
                <span
                  dir="ltr"
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 15,
                    fontWeight: 700,
                    color: CODERA_COLORS.brightTurquoise,
                  }}
                >
                  {c.en}
                </span>
              </div>
            );
          })}
        </div>

        {/* Warning banner synced to "ولا تصدّق كلمة تم التنفيذ بدون ما تتأكد بنفسك" */}
        {frame >= 150 && (
          <div
            style={{
              width: 772,
              padding: '22px 26px',
              borderRadius: 20,
              backgroundColor: hexToRgba('#021C23', 0.96),
              border: `2px solid ${CODERA_COLORS.statusWarning}`,
              boxShadow: `0 18px 46px ${hexToRgba('#010E12', 0.72)}`,
              opacity: warnPop,
              transform: `scale(${interpolate(warnPop, [0, 1], [0.9, 1]).toFixed(3)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <AlertTriangle size={34} color={CODERA_COLORS.statusWarning} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                    fontSize: 28,
                    fontWeight: 900,
                    color: CODERA_COLORS.statusWarning,
                  }}
                >
                  لا تصدّق «تم التنفيذ» تلقائياً!
                </span>
                <span
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                    fontSize: 22,
                    color: CODERA_COLORS.lightSilver,
                  }}
                >
                  تحقّق واختبر كل ميزة بنفسك قبل المتابعة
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
 * Scene 07 (70.80s - 87.30s): Step 06 — Live Deploy on Netlify / Vercel
 * ============================================================================ */
const Scene07DeployLive: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const netlifyOn = frame >= 230; // 78.4s global
  const vercelOn = frame >= 275; // 80.0s global
  const freeTierOn = frame >= 302; // 80.9s global ("خطط مجانية بحدود معيّنة")
  const liveOn = frame >= 395; // 84.0s global ("بعد ما تربط حسابك وتعطيه الصلاحيات اللازمة")

  const livePop = spring({ frame: Math.max(0, frame - 395), fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <CameraRig theme="dark" zoomFrom={1.01} zoomTo={1.04} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <StagePill label="STEP 06 · CLOUD DEPLOYMENT" />
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 46,
              fontWeight: 900,
              color: CODERA_COLORS.offWhite,
            }}
          >
            انشر مشروعك مباشرة على <span style={{ color: CODERA_COLORS.brightTurquoise }}>الإنترنت</span>
          </div>
        </div>

        <div
          style={{
            width: 772,
            borderRadius: 24,
            padding: '26px',
            backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.92),
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.58)}`,
            boxShadow: `0 24px 56px ${hexToRgba('#010E12', 0.65)}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {/* Hosting options row */}
          <div dir="ltr" style={{ display: 'flex', gap: 18 }}>
            {[
              { name: 'Netlify', sub: 'Instant Static & Edge', active: netlifyOn },
              { name: 'Vercel', sub: 'Next.js & Full-Stack', active: vercelOn },
            ].map((host, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: '24px 20px',
                  borderRadius: 18,
                  backgroundColor: host.active
                    ? hexToRgba(CODERA_COLORS.primaryTurquoise, 0.22)
                    : hexToRgba('#021C23', 0.8),
                  border: `2px solid ${host.active ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <CloudUpload size={34} color={host.active ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.silver} />
                <div
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 30,
                    fontWeight: 800,
                    color: CODERA_COLORS.offWhite,
                  }}
                >
                  {host.name}
                </div>
                <div
                  style={{
                    fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                    fontSize: 15,
                    color: CODERA_COLORS.silver,
                  }}
                >
                  {host.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Free tier badge */}
          <div
            style={{
              opacity: freeTierOn ? 1 : 0.22,
              padding: '14px 20px',
              borderRadius: 14,
              backgroundColor: hexToRgba('#021C23', 0.85),
              border: `1.5px solid ${freeTierOn ? hexToRgba(CODERA_COLORS.statusSuccess, 0.65) : hexToRgba(CODERA_COLORS.lightSilver, 0.15)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 25,
                fontWeight: 700,
                color: CODERA_COLORS.offWhite,
              }}
            >
              توفّر خطط مجانية بحدود معيّنة للبدء
            </span>
            <span
              dir="ltr"
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 16,
                fontWeight: 700,
                color: CODERA_COLORS.statusSuccess,
              }}
            >
              FREE TIER
            </span>
          </div>

          {/* Live deployed URL bar */}
          <div
            dir="ltr"
            style={{
              opacity: liveOn ? livePop : 0.2,
              transform: `scale(${liveOn ? interpolate(livePop, [0, 1], [0.95, 1]).toFixed(3) : '0.97'})`,
              padding: '16px 22px',
              borderRadius: 16,
              backgroundColor: '#021920',
              border: `1.5px solid ${liveOn ? CODERA_COLORS.statusSuccess : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Lock size={20} color={CODERA_COLORS.statusSuccess} />
              <span
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                  fontSize: 21,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                https://my-project.vercel.app
              </span>
            </div>
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 17,
                fontWeight: 800,
                color: CODERA_COLORS.statusSuccess,
              }}
            >
              ● LIVE 200
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 08 (87.30s - 94.60s): Transformation — Idea in Head -> Live Product
 * ============================================================================ */
const Scene08IdeaToProduct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ideaPop = spring({ frame: Math.max(0, frame - 10), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const lineProg = Easing.out(Easing.cubic)(
    interpolate(frame, [52, 95], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  );
  const prodPop = spring({ frame: Math.max(0, frame - 84), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const usersPop = spring({ frame: Math.max(0, frame - 144), fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.04} tiltStrength={0.45}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 18,
        }}
      >
        <StagePill label="IDEA TO PRODUCTION" />

        {/* Node 1: Idea */}
        <div
          style={{
            width: 720,
            padding: '26px 28px',
            borderRadius: 22,
            backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.9),
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.3)}`,
            opacity: ideaPop,
            transform: `translateY(${interpolate(ideaPop, [0, 1], [20, 0]).toFixed(2)}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderRadius: 18,
              backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.2),
              border: `1.5px solid ${CODERA_COLORS.brightTurquoise}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Lightbulb size={36} color={CODERA_COLORS.brightTurquoise} />
          </div>
          <div>
            <div
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 38,
                fontWeight: 800,
                color: CODERA_COLORS.offWhite,
              }}
            >
              مجرد فكرة برأسك
            </div>
            <div style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 17, color: CODERA_COLORS.silver }} dir="ltr">
              CONCEPT · ZERO CODE YET
            </div>
          </div>
        </div>

        {/* Animated turquoise pipeline connector */}
        <div style={{ width: 4, height: 76, backgroundColor: hexToRgba(CODERA_COLORS.lightSilver, 0.16), borderRadius: 99, overflow: 'hidden' }}>
          <div
            style={{
              width: '100%',
              height: `${(lineProg * 100).toFixed(1)}%`,
              background: `linear-gradient(180deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.brightTurquoise})`,
            }}
          />
        </div>

        {/* Node 2: Live product */}
        <div
          style={{
            width: 720,
            padding: '28px',
            borderRadius: 22,
            background: `linear-gradient(135deg, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.62)}, ${hexToRgba(CODERA_COLORS.surfaceDark, 0.94)})`,
            border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 22px 54px ${hexToRgba('#010E12', 0.68)}`,
            opacity: prodPop,
            transform: `scale(${interpolate(prodPop, [0, 1], [0.92, 1]).toFixed(3)})`,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              width: 74,
              height: 74,
              borderRadius: 18,
              background: `linear-gradient(135deg, ${CODERA_COLORS.primaryTurquoise}, ${CODERA_COLORS.darkTurquoise})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Rocket size={38} color={CODERA_COLORS.offWhite} />
          </div>
          <div>
            <div
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                fontSize: 40,
                fontWeight: 900,
                color: CODERA_COLORS.offWhite,
              }}
            >
              موقع أو تطبيق فعلي متكامل
            </div>
            <div style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 17, color: CODERA_COLORS.brightTurquoise }} dir="ltr">
              DEPLOYED · LIVE PRODUCTION APP
            </div>
          </div>
        </div>

        {/* Live users chip */}
        {frame >= 140 && (
          <div
            style={{
              marginTop: 8,
              opacity: usersPop,
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: hexToRgba(CODERA_COLORS.statusSuccess, 0.16),
              border: `1.5px solid ${CODERA_COLORS.statusSuccess}`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <Globe size={22} color={CODERA_COLORS.statusSuccess} />
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
                fontSize: 25,
                fontWeight: 700,
                color: CODERA_COLORS.offWhite,
              }}
            >
              يدخل عليه الناس ويستخدمونه فعلياً
            </span>
          </div>
        )}
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 09 (94.60s - 101.50s): Golden Rule — AI Executes, YOU Lead
 * ============================================================================ */
const Scene09GoldenRule: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const aiPop = spring({ frame: Math.max(0, frame - 18), fps, config: STUDIO_DEFAULTS.spring.snappy });
  const youPop = spring({ frame: Math.max(0, frame - 96), fps, config: STUDIO_DEFAULTS.spring.snappy });

  const pillars = [
    { word: 'تخطّط', en: 'PLAN', at: 126 },
    { word: 'توجّه', en: 'DIRECT', at: 148 },
    { word: 'تراجع', en: 'REVIEW', at: 168 },
  ];

  return (
    <CameraRig theme="dark" zoomFrom={1.01} zoomTo={1.04} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
          gap: 24,
        }}
      >
        <StagePill label="GOLDEN ENGINEERING RULE" />

        {/* Card 1: AI executes */}
        <div
          style={{
            width: 772,
            padding: '24px 28px',
            borderRadius: 22,
            backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.86),
            border: `1.5px solid ${hexToRgba(CODERA_COLORS.lightSilver, 0.25)}`,
            opacity: aiPop,
            transform: `translateY(${interpolate(aiPop, [0, 1], [18, 0]).toFixed(2)}px)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Bot size={38} color={CODERA_COLORS.silver} />
            <div>
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 36,
                  fontWeight: 800,
                  color: CODERA_COLORS.lightSilver,
                }}
              >
                الذكاء الاصطناعي ينفّذ
              </div>
              <div style={{ fontFamily: STUDIO_DEFAULTS.typography.arabicFont, fontSize: 22, color: CODERA_COLORS.silver }}>
                أداة تنفيذ سريعة لكتابة الكود والواجهات
              </div>
            </div>
          </div>
          <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 16, fontWeight: 700, color: CODERA_COLORS.silver }}>
            EXECUTOR
          </span>
        </div>

        {/* Card 2: YOU architect, direct & review */}
        <div
          style={{
            width: 772,
            padding: '28px',
            borderRadius: 24,
            background: `linear-gradient(155deg, ${hexToRgba(CODERA_COLORS.darkTurquoise, 0.65)}, ${hexToRgba('#021C23', 0.96)})`,
            border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 24px 56px ${hexToRgba('#010E12', 0.72)}`,
            opacity: frame >= 94 ? youPop : 0.22,
            transform: `scale(${frame >= 94 ? interpolate(youPop, [0, 1], [0.92, 1]).toFixed(3) : '0.96'})`,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <UserCheck size={40} color={CODERA_COLORS.brightTurquoise} />
              <div
                style={{
                  fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                  fontSize: 40,
                  fontWeight: 900,
                  color: CODERA_COLORS.offWhite,
                }}
              >
                لكن أنت القائد والمهندس
              </div>
            </div>
            <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 16, fontWeight: 800, color: CODERA_COLORS.brightTurquoise }}>
              ARCHITECT
            </span>
          </div>

          <div style={{ display: 'flex', gap: 14 }}>
            {pillars.map((pl, idx) => {
              const lit = frame >= pl.at;
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    padding: '18px 12px',
                    borderRadius: 16,
                    backgroundColor: lit
                      ? hexToRgba(CODERA_COLORS.primaryTurquoise, 0.28)
                      : hexToRgba('#021C23', 0.7),
                    border: `1.5px solid ${lit ? CODERA_COLORS.brightTurquoise : hexToRgba(CODERA_COLORS.lightSilver, 0.16)}`,
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      fontFamily: STUDIO_DEFAULTS.typography.displayFont,
                      fontSize: 36,
                      fontWeight: 900,
                      color: lit ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.silver,
                    }}
                  >
                    {pl.word}
                  </span>
                  <span dir="ltr" style={{ fontFamily: STUDIO_DEFAULTS.typography.codeFont, fontSize: 14, color: CODERA_COLORS.lightSilver }}>
                    {pl.en}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* ============================================================================
 * Scene 10 (101.50s - 106.70s): Engagement Question — Comment Prompt
 * ============================================================================ */
const Scene10CommentCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: STUDIO_DEFAULTS.spring.snappy });

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.035} tiltStrength={0.45}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 154px 410px 154px',
        }}
      >
        <div
          style={{
            width: 772,
            padding: '44px 36px',
            borderRadius: 28,
            background: `linear-gradient(160deg, ${hexToRgba(CODERA_COLORS.surfaceElevated, 0.94)}, ${hexToRgba('#021C23', 0.96)})`,
            border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
            boxShadow: `0 26px 60px ${hexToRgba('#010E12', 0.72)}`,
            opacity: pop,
            transform: `scale(${interpolate(pop, [0, 1], [0.9, 1]).toFixed(3)})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 24,
              backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.24),
              border: `2px solid ${CODERA_COLORS.brightTurquoise}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MessageSquare size={44} color={CODERA_COLORS.brightTurquoise} />
          </div>

          <StagePill label="SHARE IN COMMENTS" />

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
            إيش المشروع اللي تتمنى{' '}
            <span style={{ color: CODERA_COLORS.brightTurquoise }}>أن تبنيه؟</span>
          </h2>

          <div
            style={{
              padding: '14px 30px',
              borderRadius: 14,
              backgroundColor: hexToRgba('#021C23', 0.9),
              border: `1px solid ${hexToRgba(CODERA_COLORS.primaryTurquoise, 0.55)}`,
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 26,
              fontWeight: 600,
              color: CODERA_COLORS.lightSilver,
            }}
          >
            شاركنا فكرة مشروعك في التعليقات الآن
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* Click-free voice-ducked subtle SFX cues synced to scene transitions */
const SFX_CUES: StudioSfxCue[] = [
  { id: 's01-in', sec: 0.02, src: BRAND_THEME.assets.studioSfx.impactSoft, durationFrames: 22, volume: 0.18 },
  { id: 's01-pivot', sec: 7.2, src: BRAND_THEME.assets.studioSfx.glassChime, durationFrames: 22, volume: 0.14 },
  { id: 's02-tr', sec: 9.45, src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.16 },
  { id: 's02-phases', sec: 19.9, src: BRAND_THEME.assets.studioSfx.swipe, durationFrames: 20, volume: 0.14 },
  { id: 's03-tr', sec: 26.35, src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.16 },
  { id: 's03-pipe', sec: 31.9, src: BRAND_THEME.assets.studioSfx.click, durationFrames: 12, volume: 0.15 },
  { id: 's04-tr', sec: 41.25, src: BRAND_THEME.assets.studioSfx.zoomThrough, durationFrames: 24, volume: 0.16 },
  { id: 's05-tr', sec: 54.55, src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.16 },
  { id: 's06-tr', sec: 61.25, src: BRAND_THEME.assets.studioSfx.swipe, durationFrames: 20, volume: 0.15 },
  { id: 's06-warn', sec: 66.35, src: BRAND_THEME.assets.studioSfx.impactSoft, durationFrames: 20, volume: 0.17 },
  { id: 's07-tr', sec: 70.75, src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 20, volume: 0.16 },
  { id: 's07-live', sec: 83.95, src: BRAND_THEME.assets.studioSfx.glassChime, durationFrames: 22, volume: 0.16 },
  { id: 's08-tr', sec: 87.25, src: BRAND_THEME.assets.studioSfx.zoomThrough, durationFrames: 24, volume: 0.16 },
  { id: 's09-tr', sec: 94.55, src: BRAND_THEME.assets.studioSfx.swipe, durationFrames: 20, volume: 0.16 },
  { id: 's10-tr', sec: 101.45, src: BRAND_THEME.assets.studioSfx.pop, durationFrames: 16, volume: 0.15 },
  { id: 's11-outro', sec: 106.55, src: BRAND_THEME.assets.studioSfx.shortRiser, durationFrames: 22, volume: 0.13 },
];

export const CoderaAiWorkflowMain: React.FC = () => {
  const { scenes, starts, transitionFrames, totalDurationInFrames } = CODERA_AI_WORKFLOW_CONFIG;

  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ backgroundColor: CODERA_COLORS.darkBackground }}>
      <CoderaFonts />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={scenes.hook}>
          <Scene01Hook />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.chatgptPlan}>
          <Scene02ChatGptPlan />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.antigravityBuild}>
          <Scene03AntigravityBuild />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.supabaseDb}>
          <Scene04SupabaseDb />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.primaryTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.githubVersion}>
          <Scene05GithubVersion />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.testSecurity}>
          <Scene06TestSecurity />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.deployLive}>
          <Scene07DeployLive />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.ideaToProduct}>
          <Scene08IdeaToProduct />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.goldenRule}>
          <Scene09GoldenRule />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.primaryTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.commentCta}>
          <Scene10CommentCta />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'up' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.outro}>
          <SnappyStingOutro mode="codera-cta" ctaText="تابع كوديرا" soundVolume={0.16} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Mastered -14.5 LUFS Voiceover (exact frame-0 alignment with captions & visuals) */}
      <Audio src={staticFile('inputs/codera-ai-workflow/voiceover.wav')} volume={1} />

      {/* Subtle Voice-Ducked Ambient Bed */}
      <DuckedAtmosphereBed
        src="inputs/codera-ai-workflow/sfx/atmosphere-bed.wav"
        durationInFrames={totalDurationInFrames}
        baseVolume={0.032}
        getRms={getRms}
        duckStrength={0.48}
      />

      {/* Click-Free Voice-Ducked Scene Transition SFX */}
      <FadedSfxTrack cues={SFX_CUES} getRms={getRms} defaultDuckStrength={0.38} />

      {/* Parallel Verbatim Word-by-Word Arabic RTL Captions (auto-hidden before CODERA Outro) */}
      <CoderaCaptions phrases={CODERA_AI_WORKFLOW_CAPTIONS} hideAfterFrame={starts.outro - 6} />

      {/* Consistent CODERA Top-Corner Signature + RTL Progress Bar */}
      <TopCornerSignature outroStartFrame={starts.outro} />
    </AbsoluteFill>
  );
};

export const CoderaAiWorkflowCover: React.FC = () => (
  <CoderaSocialCover
    categoryEn="AI ENGINEERING · WORKFLOW"
    titleAr="الطريقة الصح للبرمجة بـ"
    highlightEn="AI + Antigravity"
    subtitleAr="من التخطيط بـ ChatGPT إلى النشر المباشر على الإنترنت"
  />
);
