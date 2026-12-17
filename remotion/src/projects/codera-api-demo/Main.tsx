import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { Database, Globe, Server, Smartphone, Terminal, Zap } from 'lucide-react';
import {
  AnimatedCodeBlock,
  AnimatedStatCard,
  AnimatedTerminal,
  ArchitectureDiagram,
  BRAND_THEME,
  CODERA_COLORS,
  CameraRig,
  CoderaCaptions,
  CoderaFonts,
  CoderaHookCard,
  CoderaSocialCover,
  FadedSfxTrack,
  STUDIO_DEFAULTS,
  SnappyStingOutro,
  StudioSceneTransition,
  TopCornerSignature,
  hexToRgba,
  rtlForwardSlideTransition,
  softPushSlideTransition,
  zoomThroughTransition,
  type CodeLine,
  type StudioSfxCue,
} from '../../shared';
import { CODERA_API_CAPTIONS } from './captions';
import { CODERA_API_DEMO_CONFIG } from './config';

const CODE_LINES: CodeLine[] = [
  {
    tokens: [
      { text: 'const ', kind: 'keyword' },
      { text: 'res ', kind: 'plain' },
      { text: '= ', kind: 'punctuation' },
      { text: 'await ', kind: 'keyword' },
      { text: 'fetch', kind: 'fn' },
      { text: '(', kind: 'punctuation' },
    ],
  },
  {
    tokens: [{ text: "  'https://api.codera.dev/v1/users/42'", kind: 'string' }, { text: ',', kind: 'punctuation' }],
    annotationAr: 'عنوان نقطة النهاية (Endpoint) المطلوب الوصول إليها',
  },
  {
    tokens: [{ text: '  { ', kind: 'punctuation' }, { text: 'method', kind: 'key' }, { text: ': ', kind: 'punctuation' }, { text: "'GET'", kind: 'string' }, { text: ',', kind: 'punctuation' }],
  },
  {
    tokens: [
      { text: '    headers', kind: 'key' },
      { text: ': { ', kind: 'punctuation' },
      { text: 'Authorization', kind: 'key' },
      { text: ': ', kind: 'punctuation' },
      { text: '`Bearer ${token}`', kind: 'string' },
      { text: ' }', kind: 'punctuation' },
    ],
    annotationAr: 'رمز التوثيق الآمن للتحقق من صلاحية الطلب',
  },
  {
    tokens: [{ text: '  }', kind: 'punctuation' }, { text: ');', kind: 'punctuation' }],
  },
  {
    tokens: [
      { text: 'const ', kind: 'keyword' },
      { text: 'user ', kind: 'plain' },
      { text: '= ', kind: 'punctuation' },
      { text: 'await ', kind: 'keyword' },
      { text: 'res', kind: 'plain' },
      { text: '.', kind: 'punctuation' },
      { text: 'json', kind: 'fn' },
      { text: '();', kind: 'punctuation' },
    ],
    annotationAr: 'تحويل الاستجابة فوراً إلى كائن JSON جاهز للعرض',
  },
];

/* --- Scene 01: Immediate Technical Hook --- */
const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.14);

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.045} tiltStrength={0.6}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 80px 360px 80px',
        }}
      >
        <CoderaHookCard
          badge="REST API · BACKEND"
          headline="كيف يتحدث تطبيقك مع السيرفر في أجزاء من الثانية؟"
          highlightTerm="API"
          subtitle="الوسيط البرمجي الذكي الذي يربط الواجهات بقواعد البيانات بأمان وسرعة"
          icon={<Globe size={44} color={CODERA_COLORS.brightTurquoise} strokeWidth={2.1} />}
        />

        {/* Subtle live latency chip reinforcing technical realism */}
        <div
          dir="ltr"
          style={{
            marginTop: 42,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 22px',
            borderRadius: 14,
            backgroundColor: hexToRgba(CODERA_COLORS.surfaceDark, 0.9),
            border: `1px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.35 + pulse * 0.25)}`,
          }}
        >
          <Zap size={20} color={CODERA_COLORS.brightTurquoise} />
          <span
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 20,
              fontWeight: 700,
              color: CODERA_COLORS.offWhite,
            }}
          >
            GET /v1/users/42
          </span>
          <span
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.codeFont,
              fontSize: 18,
              fontWeight: 700,
              color: CODERA_COLORS.statusSuccess,
            }}
          >
            200 OK · 38ms
          </span>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

/* --- Scene 02: Animated Request/Response Architecture Diagram --- */
const Scene02Architecture: React.FC = () => {
  return (
    <CameraRig theme="dark" zoomFrom={1.02} zoomTo={1.0} tiltStrength={0.45}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 64px 360px 64px',
          gap: 34,
        }}
      >
        <div dir="rtl" style={{ textAlign: 'center' }}>
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 48,
              fontWeight: 800,
              color: CODERA_COLORS.offWhite,
            }}
          >
            رحلة الطلب داخل <bdi dir="ltr" style={{ color: CODERA_COLORS.brightTurquoise }}>API</bdi>
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 26,
              color: CODERA_COLORS.silver,
            }}
          >
            تدفّق منظّم وآمن من التطبيق إلى قاعدة البيانات والعودة
          </div>
        </div>

        <ArchitectureDiagram
          layout="vertical"
          nodes={[
            {
              id: 'client',
              labelAr: 'تطبيق المستخدم',
              sublabelEn: 'Client App (Web / Mobile)',
              icon: <Smartphone size={38} strokeWidth={2} />,
            },
            {
              id: 'gateway',
              labelAr: 'بوابة الواجهة البرمجية',
              sublabelEn: 'REST API Gateway',
              icon: <Server size={38} strokeWidth={2} />,
              accent: CODERA_COLORS.brightTurquoise,
            },
            {
              id: 'db',
              labelAr: 'قاعدة البيانات',
              sublabelEn: 'PostgreSQL / Cache',
              icon: <Database size={38} strokeWidth={2} />,
            },
          ]}
          flows={[
            {
              fromIndex: 0,
              toIndex: 1,
              label: 'GET /users/42',
              startFrame: 22,
              durationFrames: 42,
              color: CODERA_COLORS.brightTurquoise,
            },
            {
              fromIndex: 1,
              toIndex: 2,
              label: 'SELECT id=42',
              startFrame: 68,
              durationFrames: 42,
              color: CODERA_COLORS.primaryTurquoise,
            },
            {
              fromIndex: 2,
              toIndex: 1,
              label: 'Row Found (4ms)',
              startFrame: 118,
              durationFrames: 42,
              color: CODERA_COLORS.statusSuccess,
            },
            {
              fromIndex: 1,
              toIndex: 0,
              label: '200 OK · JSON',
              startFrame: 164,
              durationFrames: 48,
              color: CODERA_COLORS.statusSuccess,
            },
          ]}
        />
      </AbsoluteFill>
    </CameraRig>
  );
};

/* --- Scene 03: Live Code Animation --- */
const Scene03Code: React.FC = () => {
  const frame = useCurrentFrame();
  const activeLines =
    frame < 70 ? [2] : frame < 140 ? [4] : [6];

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.035} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 64px 360px 64px',
          gap: 36,
        }}
      >
        <div dir="rtl" style={{ textAlign: 'center' }}>
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 48,
              fontWeight: 800,
              color: CODERA_COLORS.offWhite,
            }}
          >
            كيف نكتب الطلب برمجياً؟
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
              fontSize: 26,
              color: CODERA_COLORS.silver,
            }}
          >
            استدعاء نظيف وآمن في بضعة أسطر فقط
          </div>
        </div>

        <AnimatedCodeBlock
          filename="apiClient.ts"
          language="TypeScript"
          lines={CODE_LINES}
          framesPerLine={6}
          highlightLines={activeLines}
          width={776}
          fontSize={19}
        />
      </AbsoluteFill>
    </CameraRig>
  );
};

/* --- Scene 04: Animated CLI Terminal Simulation --- */
const Scene04Terminal: React.FC = () => {
  return (
    <CameraRig theme="dark" zoomFrom={1.03} zoomTo={1.0} tiltStrength={0.45}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 64px 360px 64px',
          gap: 34,
        }}
      >
        <div dir="rtl" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div
            dir="ltr"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: hexToRgba(CODERA_COLORS.primaryTurquoise, 0.2),
              border: `1px solid ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.45)}`,
            }}
          >
            <Terminal size={20} color={CODERA_COLORS.brightTurquoise} />
            <span
              style={{
                fontFamily: STUDIO_DEFAULTS.typography.codeFont,
                fontSize: 19,
                fontWeight: 700,
                color: CODERA_COLORS.brightTurquoise,
              }}
            >
              LIVE API RESPONSE
            </span>
          </div>
          <div
            style={{
              fontFamily: STUDIO_DEFAULTS.typography.displayFont,
              fontSize: 46,
              fontWeight: 800,
              color: CODERA_COLORS.offWhite,
            }}
          >
            اختبار مباشر من الطرفية
          </div>
        </div>

        <AnimatedTerminal
          title="codera-shell — curl"
          width={776}
          fontSize={19}
          entries={[
            {
              kind: 'command',
              text: 'curl -i https://api.codera.dev/v1/users/42',
              atFrame: 6,
              charsPerFrame: 1.5,
            },
            {
              kind: 'success',
              text: 'HTTP/2 200 OK · application/json · 38ms',
              atFrame: 46,
            },
            {
              kind: 'json',
              text: `{\n  "id": 42,\n  "team": "CODERA",\n  "role": "Software Engineering",\n  "status": "active"\n}`,
              atFrame: 62,
            },
            {
              kind: 'info',
              text: '✓ Payload verified — 114 bytes transferred cleanly',
              atFrame: 96,
            },
          ]}
        />
      </AbsoluteFill>
    </CameraRig>
  );
};

/* --- Scene 05: Engineering Impact & Metrics --- */
const Scene05Metrics: React.FC = () => {
  const frame = useCurrentFrame();
  const noteOpacity = interpolate(frame, [40, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <CameraRig theme="dark" zoomFrom={1.0} zoomTo={1.03} tiltStrength={0.4}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '220px 64px 360px 64px',
          gap: 28,
        }}
      >
        <AnimatedStatCard
          titleAr="لماذا يعتمد كل نظام حديث على API؟"
          subtitleAr="أداء قابل للتوسع وفصل كامل بين الواجهة والمنطق الخلفي"
          metrics={[
            { labelAr: 'متوسط سرعة الاستجابة', value: 38, suffix: 'ms', barPercent: 92, highlight: true },
            { labelAr: 'جاهزية واستقرار الخدمة', value: 99.9, suffix: '%', barPercent: 99 },
            { labelAr: 'تكامل الويب والموبايل والذكاء الاصطناعي', value: 100, suffix: '%', barPercent: 100, highlight: true },
          ]}
        />

        <div
          dir="rtl"
          style={{
            opacity: noteOpacity,
            fontFamily: STUDIO_DEFAULTS.typography.arabicFont,
            fontSize: 27,
            fontWeight: 600,
            color: CODERA_COLORS.brightTurquoise,
            textAlign: 'center',
          }}
        >
          واجهة واحدة مصمَّمة بإتقان تخدم ملايين الطلبات يومياً
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};

const SFX_CUES: StudioSfxCue[] = [
  { id: 'hook-in', sec: 0.05, src: BRAND_THEME.assets.studioSfx.impactSoft, durationFrames: 24, volume: 0.22 },
  { id: 'hook-chime', sec: 1.0, src: BRAND_THEME.assets.studioSfx.glassChime, durationFrames: 26, volume: 0.16 },
  { id: 'tr-arch', sec: 4.8, src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 22, volume: 0.2 },
  { id: 'pkt-1', sec: 5.7, src: BRAND_THEME.assets.studioSfx.pop, durationFrames: 14, volume: 0.16 },
  { id: 'pkt-2', sec: 7.2, src: BRAND_THEME.assets.studioSfx.pop, durationFrames: 14, volume: 0.15 },
  { id: 'pkt-3', sec: 10.4, src: BRAND_THEME.assets.studioSfx.phoneNotify, durationFrames: 18, volume: 0.18 },
  { id: 'tr-code', sec: 12.75, src: BRAND_THEME.assets.studioSfx.swipe, durationFrames: 24, volume: 0.2 },
  { id: 'code-type', sec: 13.3, src: BRAND_THEME.assets.studioSfx.typing, durationFrames: 65, volume: 0.14 },
  { id: 'code-spot', sec: 15.6, src: BRAND_THEME.assets.studioSfx.click, durationFrames: 12, volume: 0.18 },
  { id: 'tr-term', sec: 19.75, src: BRAND_THEME.assets.studioSfx.zoomThrough, durationFrames: 28, volume: 0.2 },
  { id: 'term-type', sec: 20.1, src: BRAND_THEME.assets.techSfx.keyboardWork, durationFrames: 50, volume: 0.16 },
  { id: 'term-ok', sec: 21.55, src: BRAND_THEME.assets.studioSfx.glassChime, durationFrames: 24, volume: 0.2 },
  { id: 'tr-metrics', sec: 25.75, src: BRAND_THEME.assets.studioSfx.swooshShort, durationFrames: 22, volume: 0.2 },
  { id: 'metric-tick', sec: 26.5, src: BRAND_THEME.assets.studioSfx.switchClick, durationFrames: 14, volume: 0.16 },
  { id: 'tr-outro', sec: 30.7, src: BRAND_THEME.assets.studioSfx.shortRiser, durationFrames: 22, volume: 0.14 },
];

export const CoderaApiDemoMain: React.FC = () => {
  const { scenes, starts, transitionFrames } = CODERA_API_DEMO_CONFIG;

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

        <TransitionSeries.Sequence durationInFrames={scenes.architecture}>
          <Scene02Architecture />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'left' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.code}>
          <Scene03Code />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={zoomThroughTransition({ glowColor: CODERA_COLORS.brightTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.terminal}>
          <Scene04Terminal />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={rtlForwardSlideTransition({ accentColor: CODERA_COLORS.primaryTurquoise })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.metrics}>
          <Scene05Metrics />
        </TransitionSeries.Sequence>

        <StudioSceneTransition
          presentation={softPushSlideTransition({ direction: 'up' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={scenes.outro}>
          <SnappyStingOutro mode="codera-cta" ctaText="تابع كوديرا" />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Word-by-word animated Arabic RTL captions (auto-hidden on Outro) */}
      <CoderaCaptions phrases={CODERA_API_CAPTIONS} hideAfterFrame={starts.outro - 6} />

      {/* Consistent CODERA Top-Corner Signature + RTL Progress Bar */}
      <TopCornerSignature outroStartFrame={starts.outro} />

      {/* Balanced click-free studio & technical SFX */}
      <FadedSfxTrack cues={SFX_CUES} />
    </AbsoluteFill>
  );
};

export const CoderaApiDemoCover: React.FC = () => (
  <CoderaSocialCover
    categoryEn="BACKEND · SYSTEM DESIGN"
    titleAr="كيف تعمل واجهات"
    highlightEn="REST API"
    subtitleAr="شرح بصري عملي في 34 ثانية من فريق كوديرا"
  />
);
