import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

const TRANS = 12; // 0.40s smooth CODERA transition overlap

/**
 * Global scene start frames calibrated directly to natural speaker breath valleys
 * measured in `audioEnvelope.json` (derived from mastered `voiceover.wav`).
 */
const STARTS = {
  hook: 0, // 0.00s
  chatgptPlan: secToFrames(9.5, 30), // 285f  (valley 8.90..10.03s)
  antigravityBuild: secToFrames(26.4, 30), // 792f  (valley 25.83..27.00s)
  supabaseDb: secToFrames(41.3, 30), // 1239f (valley 40.70..41.93s)
  githubVersion: secToFrames(54.6, 30), // 1638f (valley 54.13..55.20s)
  testSecurity: secToFrames(61.3, 30), // 1839f (valley 60.70..61.97s)
  deployLive: secToFrames(70.8, 30), // 2124f (valley 70.10..71.57s)
  ideaToProduct: secToFrames(87.3, 30), // 2619f (valley 86.63..87.97s)
  goldenRule: secToFrames(94.6, 30), // 2838f (valley 94.00..95.30s)
  commentCta: secToFrames(101.5, 30), // 3045f (valley 100.87..102.13s)
  outro: secToFrames(106.7, 30), // 3201f (valley 106.20..107.37s -> "تابع كوديرا" at 107.0s)
} as const;

const TOTAL_FRAMES = secToFrames(110.2, 30); // 3306f (voiceover ends 108.75s + clean 1.45s outro settle)

/**
 * Exact TransitionSeries sequence durations so every scene mounts at its exact `STARTS` frame
 * with ZERO cumulative timing drift across all 11 scenes.
 */
const SCENES = {
  hook: STARTS.chatgptPlan - STARTS.hook + TRANS,
  chatgptPlan: STARTS.antigravityBuild - STARTS.chatgptPlan + TRANS,
  antigravityBuild: STARTS.supabaseDb - STARTS.antigravityBuild + TRANS,
  supabaseDb: STARTS.githubVersion - STARTS.supabaseDb + TRANS,
  githubVersion: STARTS.testSecurity - STARTS.githubVersion + TRANS,
  testSecurity: STARTS.deployLive - STARTS.testSecurity + TRANS,
  deployLive: STARTS.ideaToProduct - STARTS.deployLive + TRANS,
  ideaToProduct: STARTS.goldenRule - STARTS.ideaToProduct + TRANS,
  goldenRule: STARTS.commentCta - STARTS.goldenRule + TRANS,
  commentCta: STARTS.outro - STARTS.commentCta + TRANS,
  outro: TOTAL_FRAMES - STARTS.outro,
} as const;

export const CODERA_AI_WORKFLOW_CONFIG = {
  slug: 'codera-ai-workflow',
  coverSlug: 'codera-ai-workflow-cover',
  titleAr: 'الطريقة الصحيحة للبرمجة بالذكاء الاصطناعي',
  topicEn: 'AI ENGINEERING · WORKFLOW',
  fps: 30,
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  transitionFrames: TRANS,
  starts: STARTS,
  scenes: SCENES,
  totalDurationInFrames: TOTAL_FRAMES,
} as const;
