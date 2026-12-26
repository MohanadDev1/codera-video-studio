import { STUDIO_DEFAULTS, secToFrames } from '../../shared';

const TRANS = 12; // 0.40s smooth transition overlap

const s1 = secToFrames(5.2, 30); // 156f
const s2 = secToFrames(8.4, 30); // 252f
const s3 = secToFrames(7.4, 30); // 222f
const s4 = secToFrames(6.4, 30); // 192f
const s5 = secToFrames(5.4, 30); // 162f
const s6 = secToFrames(3.2, 30); // 96f

// Effective total in TransitionSeries = sum(scenes) - 5 * TRANS
const totalFrames = s1 + s2 + s3 + s4 + s5 + s6 - 5 * TRANS; // 1020f = 34.0s exact!

export const CODERA_API_DEMO_CONFIG = {
  slug: 'codera-api-demo',
  coverSlug: 'codera-api-demo-cover',
  titleAr: 'ما هو الـ API وكيف يعمل؟',
  topicEn: 'REST API · BACKEND',
  fps: 30,
  width: STUDIO_DEFAULTS.width,
  height: STUDIO_DEFAULTS.height,
  transitionFrames: TRANS,
  scenes: {
    hook: s1,
    architecture: s2,
    code: s3,
    terminal: s4,
    metrics: s5,
    outro: s6,
  },
  /** Global start frames on the rendered timeline (accounting for TransitionSeries overlap) */
  starts: {
    hook: 0,
    architecture: s1 - TRANS,
    code: s1 + s2 - 2 * TRANS,
    terminal: s1 + s2 + s3 - 3 * TRANS,
    metrics: s1 + s2 + s3 + s4 - 4 * TRANS,
    outro: s1 + s2 + s3 + s4 + s5 - 5 * TRANS,
  },
  totalDurationInFrames: totalFrames,
} as const;
