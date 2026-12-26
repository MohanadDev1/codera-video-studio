import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

const TRANS = 20; // 0.33s snappy transition overlap @ 60fps

/**
 * Global scene start frames calibrated directly to speaker breath valleys
 * measured in `audioEnvelope.json` (native 60 FPS from mastered `voiceover.wav`).
 */
const STARTS = {
  hookLockedLaptop: 0, // 0.00s — "لحظة لحظة! تخيل تخرج من البيت واللابتوب حقك مقفل ومشروعك لسه يتطور"
  mobileRelease: secToFrames(6.38, 60), // 383f  — "جوجل أخيراً نزلت ... على الأندرويد والآيفون ووفرت وقت وجهد"
  githubBridge: secToFrames(12.95, 60), // 777f  — "طيب إيش تقدر تسوي من جوالك؟ تقدر تربط مشروعك من GitHub"
  explodedPrompt: secToFrames(16.53, 60), // 992f  — "وترسل البرومبتات... ميزات جديدة، يصلح الأخطاء، يختبر مشروعك"
  liveReviewNotify: secToFrames(23.73, 60), // 1424f — "تتابع التنفيذ، تراجع الأكواد، تشوف معاينة، ويوصلك إشعار"
  cloudAndRemote: secToFrames(34.07, 60), // 2044f — "سيرفرات جوجل السحابية واللابتوب مقفل / تربط جوالك بالكمبيوتر عن بعد"
  freedomCollage: secToFrames(45.13, 60), // 2708f — "بدل ما تنتظر... تقدر تخرج، تداوم، تروح الجامعة وتتابع من أي مكان"
  debateShare: secToFrames(55.62, 60), // 3337f — "هل نستغني عن اللابتوب؟ شير الفيديو لأصحابك المبرمجين"
  outro: secToFrames(61.95, 60), // 3717f — "وتابع كوديرا" + CODERA official outro sting
} as const;

const TOTAL_FRAMES = secToFrames(65.4, 60); // 3924f (65.40s @ 60fps — voiceover ends 62.90s + 2.50s clean outro)

/**
 * Exact TransitionSeries sequence durations so every scene starts at its exact `STARTS` frame
 * with ZERO cumulative timing drift across all 9 sequences @ 60fps.
 */
const SCENES = {
  hookLockedLaptop: STARTS.mobileRelease - STARTS.hookLockedLaptop + TRANS,
  mobileRelease: STARTS.githubBridge - STARTS.mobileRelease + TRANS,
  githubBridge: STARTS.explodedPrompt - STARTS.githubBridge + TRANS,
  explodedPrompt: STARTS.liveReviewNotify - STARTS.explodedPrompt + TRANS,
  liveReviewNotify: STARTS.cloudAndRemote - STARTS.liveReviewNotify + TRANS,
  cloudAndRemote: STARTS.freedomCollage - STARTS.cloudAndRemote + TRANS,
  freedomCollage: STARTS.debateShare - STARTS.freedomCollage + TRANS,
  debateShare: STARTS.outro - STARTS.debateShare + TRANS,
  outro: TOTAL_FRAMES - STARTS.outro,
} as const;

export const CODERA_ANTIGRAVITY_MOBILE_CONFIG = {
  slug: 'codera-antigravity-mobile',
  coverSlug: 'codera-antigravity-mobile-cover',
  titleAr: 'البرمجة من جوالك واللابتوب مقفل!',
  topicEn: 'MOBILE CLOUD CODING',
  fps: STUDIO_DEFAULTS.fps, // 60 FPS permanent CODERA default
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  transitionFrames: TRANS,
  starts: STARTS,
  scenes: SCENES,
  totalDurationInFrames: TOTAL_FRAMES,
} as const;
