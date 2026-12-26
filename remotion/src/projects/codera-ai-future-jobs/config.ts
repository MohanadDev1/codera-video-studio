import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

const TRANS = 10; // 0.33s snappy anime-paced CODERA transition overlap

/**
 * Global scene start frames calibrated directly to speaker breath valleys
 * measured in `audioEnvelope.json` (derived from studio-mastered `voiceover.wav`).
 */
const STARTS = {
  hook: 0, // 0.00s — 4 years of university vs changing job
  aiTasks: secToFrames(6.85, 30), // 206f — AI writes code, designs images, analyzes data, translates in minutes
  evolution: secToFrames(16.35, 30), // 491f — Major doesn't disappear, nature of jobs evolves
  programmer: secToFrames(23.0, 30), // 690f — Anime Programmer powered by AI works faster
  designer: secToFrames(27.05, 30), // 812f — Anime Designer mastering AI tools produces more
  engineer: secToFrames(30.1, 30), // 903f — Anime Engineer keeping up with tech solves complex problems
  pivotDegree: secToFrames(34.55, 30), // 1037f — What's required now? Don't rely on degree alone
  actionPlan: secToFrames(38.65, 30), // 1160f — Learn outside skills, track tech, real projects, use AI
  marketWave: secToFrames(47.55, 30), // 1427f — Job market isn't static; today's knowledge won't suffice in 4 years
  futureMindset: secToFrames(53.35, 30), // 1601f — Don't study just to graduate; study to adapt to the future
  threatOrUpgrade: secToFrames(58.6, 30), // 1758f — Comment: will AI threaten or evolve it? Share with friends
  outro: secToFrames(65.5, 30), // 1965f — "وتابع كوديرا" + CODERA official outro sting
} as const;

const TOTAL_FRAMES = secToFrames(68.5, 30); // 2055f (voiceover ends 66.32s + 2.18s clean CODERA outro settle)

/**
 * Exact TransitionSeries sequence durations so every scene starts at its exact `STARTS` frame
 * with ZERO cumulative timing drift across all 12 sequences.
 */
const SCENES = {
  hook: STARTS.aiTasks - STARTS.hook + TRANS,
  aiTasks: STARTS.evolution - STARTS.aiTasks + TRANS,
  evolution: STARTS.programmer - STARTS.evolution + TRANS,
  programmer: STARTS.designer - STARTS.programmer + TRANS,
  designer: STARTS.engineer - STARTS.designer + TRANS,
  engineer: STARTS.pivotDegree - STARTS.engineer + TRANS,
  pivotDegree: STARTS.actionPlan - STARTS.pivotDegree + TRANS,
  actionPlan: STARTS.marketWave - STARTS.actionPlan + TRANS,
  marketWave: STARTS.futureMindset - STARTS.marketWave + TRANS,
  futureMindset: STARTS.threatOrUpgrade - STARTS.futureMindset + TRANS,
  threatOrUpgrade: STARTS.outro - STARTS.threatOrUpgrade + TRANS,
  outro: TOTAL_FRAMES - STARTS.outro,
} as const;

export const CODERA_AI_FUTURE_JOBS_CONFIG = {
  slug: 'codera-ai-future-jobs',
  coverSlug: 'codera-ai-future-jobs-cover',
  titleAr: 'مستقبل وظيفتك في عصر الذكاء الاصطناعي',
  topicEn: 'AI & FUTURE CAREERS',
  fps: 30,
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  transitionFrames: TRANS,
  starts: STARTS,
  scenes: SCENES,
  totalDurationInFrames: TOTAL_FRAMES,
} as const;
