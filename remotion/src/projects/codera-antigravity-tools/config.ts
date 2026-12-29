import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

const FPS = STUDIO_DEFAULTS.fps;
const TR = secToFrames(0.28, FPS); // 17 frames crisp technical transition

// Cut points aligned precisely to natural breathValleys in audioEnvelope.json:
// Cut 1: 7.85s  (between "...كامل إمكانياته!" and "اليوم بعرفك على أربع...")
// Cut 2: 15.00s (between "...بالذكاء الاصطناعي!" and "الأولى، Get Shit Done.")
// Cut 3: 30.65s (between "...المشاريع الطويلة." and "الثانية، Roo Code.")
// Cut 4: 41.85s (between "...نموذج واحد." and "الثالثة، Ralph Loop.")
// Cut 5: 54.85s (between "...التنفيذ المحددة." and "والرابعة، CodeRabbit.")
// Cut 6: 67.50s (between "...في مشروعك." and "يعني بدل ما تعتمد...")
// Cut 7: 85.65s (between "...على طول!" and "شير الفيديو لصاحبك المبرمج، وتابع كوديرا!")
// End  : 92.20s (voice finishes at 89.6s + 2.6s clean CODERA Outro hold)
const startsSec = {
  s1Hook: 0,
  s2Intro4: 7.85,
  s3Gsd: 15.0,
  s4RooCode: 30.65,
  s5RalphLoop: 41.85,
  s6CodeRabbit: 54.85,
  s7SummaryCta: 67.5,
  s8Outro: 85.65,
  end: 92.2,
} as const;

const s1 = secToFrames(startsSec.s2Intro4 - startsSec.s1Hook, FPS) + TR;
const s2 = secToFrames(startsSec.s3Gsd - startsSec.s2Intro4, FPS) + TR;
const s3 = secToFrames(startsSec.s4RooCode - startsSec.s3Gsd, FPS) + TR;
const s4 = secToFrames(startsSec.s5RalphLoop - startsSec.s4RooCode, FPS) + TR;
const s5 = secToFrames(startsSec.s6CodeRabbit - startsSec.s5RalphLoop, FPS) + TR;
const s6 = secToFrames(startsSec.s7SummaryCta - startsSec.s6CodeRabbit, FPS) + TR;
const s7 = secToFrames(startsSec.s8Outro - startsSec.s7SummaryCta, FPS) + TR;
const s8 = secToFrames(startsSec.end - startsSec.s8Outro, FPS);

const totalDurationInFrames = s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 - TR * 7;
const outroStartFrame = secToFrames(startsSec.s8Outro, FPS);

export const CODERA_ANTIGRAVITY_TOOLS_CONFIG = {
  slug: 'codera-antigravity-tools',
  coverSlug: 'codera-antigravity-tools-cover',
  titleAr: '٤ إضافات تغيّر شغلك في Google Antigravity',
  fps: FPS,
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  transitionFrames: TR,
  startsSec,
  scenes: {
    s1Hook: s1,
    s2Intro4: s2,
    s3Gsd: s3,
    s4RooCode: s4,
    s5RalphLoop: s5,
    s6CodeRabbit: s6,
    s7SummaryCta: s7,
    s8Outro: s8,
  },
  outroStartFrame,
  totalDurationInFrames,
} as const;
