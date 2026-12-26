import type { CaptionPhrase } from '../../shared';

/**
 * Verbatim Word-by-Word Arabic RTL Captions with isolated LTR English technical terms.
 * Every word timestamp is aligned directly to the mastered `voiceover.wav`
 * (measured by local Whisper + `audioEnvelope.json` breath valleys) for parallel audio-text sync.
 */
export const CODERA_AI_WORKFLOW_CAPTIONS: CaptionPhrase[] = [
  // Scene 01 — Hook (0.00s - 9.50s)
  {
    id: 'p01',
    startSec: 0.0,
    endSec: 1.5,
    words: [
      { text: 'أكبر', startSec: 0.0, endSec: 0.34 },
      { text: 'غلطة', startSec: 0.34, endSec: 0.68 },
      { text: 'ممكن', startSec: 0.68, endSec: 0.96 },
      { text: 'تسويها', startSec: 0.96, endSec: 1.34 },
      { text: 'لما', startSec: 1.34, endSec: 1.5 },
    ],
  },
  {
    id: 'p02',
    startSec: 1.5,
    endSec: 2.95,
    words: [
      { text: 'تبرمج', startSec: 1.5, endSec: 1.92 },
      { text: 'بالذكاء', startSec: 1.92, endSec: 2.42 },
      { text: 'الاصطناعي', startSec: 2.42, endSec: 2.95 },
    ],
  },
  {
    id: 'p03',
    startSec: 3.02,
    endSec: 4.66,
    words: [
      { text: 'إنك', startSec: 3.02, endSec: 3.4 },
      { text: 'تفتح', startSec: 3.4, endSec: 3.66 },
      { text: 'الأداة', startSec: 3.66, endSec: 4.18 },
      { text: 'وتقول', startSec: 4.18, endSec: 4.46 },
      { text: 'لها:', startSec: 4.46, endSec: 4.66 },
    ],
  },
  {
    id: 'p04',
    startSec: 4.66,
    endSec: 6.5,
    words: [
      { text: 'ابني', startSec: 4.66, endSec: 5.0 },
      { text: 'لي', startSec: 5.0, endSec: 5.2 },
      { text: 'مشروع', startSec: 5.2, endSec: 5.72 },
      { text: 'كذا', startSec: 5.72, endSec: 6.04 },
      { text: 'كذا', startSec: 6.04, endSec: 6.5 },
    ],
  },
  {
    id: 'p05',
    startSec: 7.45,
    endSec: 9.1,
    words: [
      { text: 'طيب،', startSec: 7.45, endSec: 7.9 },
      { text: 'إيش', startSec: 7.9, endSec: 8.28 },
      { text: 'الطريقة', startSec: 8.28, endSec: 8.68 },
      { text: 'الصح؟', startSec: 8.68, endSec: 9.1 },
    ],
  },

  // Scene 02 — ChatGPT Planning & Phased Prompts (9.50s - 26.40s)
  {
    id: 'p06',
    startSec: 9.8,
    endSec: 11.86,
    words: [
      { text: 'أول', startSec: 9.8, endSec: 10.28 },
      { text: 'حاجة', startSec: 10.28, endSec: 10.76 },
      { text: 'افتح', startSec: 10.76, endSec: 11.16 },
      { text: 'ChatGPT', startSec: 11.16, endSec: 11.86, isTechTerm: true },
    ],
  },
  {
    id: 'p07',
    startSec: 11.88,
    endSec: 13.74,
    words: [
      { text: 'واشرح', startSec: 11.88, endSec: 12.16 },
      { text: 'له', startSec: 12.16, endSec: 12.32 },
      { text: 'فكرة', startSec: 12.32, endSec: 12.64 },
      { text: 'مشروعك', startSec: 12.64, endSec: 13.14 },
      { text: 'بالتفصيل', startSec: 13.14, endSec: 13.74 },
    ],
  },
  {
    id: 'p08',
    startSec: 13.78,
    endSec: 15.38,
    words: [
      { text: 'واطلب', startSec: 13.78, endSec: 14.22 },
      { text: 'منه', startSec: 14.22, endSec: 14.48 },
      { text: 'يحلل', startSec: 14.48, endSec: 14.78 },
      { text: 'الفكرة', startSec: 14.78, endSec: 15.38 },
    ],
  },
  {
    id: 'p09',
    startSec: 15.4,
    endSec: 17.98,
    words: [
      { text: 'ويحدّد', startSec: 15.4, endSec: 15.92 },
      { text: 'المتطلبات', startSec: 15.92, endSec: 16.68 },
      { text: 'والميزات', startSec: 16.68, endSec: 17.18 },
      { text: 'الأساسية', startSec: 17.18, endSec: 17.98 },
    ],
  },
  {
    id: 'p10',
    startSec: 18.02,
    endSec: 19.45,
    words: [
      { text: 'والتقنيات', startSec: 18.02, endSec: 18.78 },
      { text: 'المناسبة', startSec: 18.78, endSec: 19.45 },
    ],
  },
  {
    id: 'p11',
    startSec: 20.18,
    endSec: 22.92,
    words: [
      { text: 'بعدها', startSec: 20.18, endSec: 20.98 },
      { text: 'خلّيه', startSec: 20.98, endSec: 21.38 },
      { text: 'يقسّم', startSec: 21.38, endSec: 21.74 },
      { text: 'المشروع', startSec: 21.74, endSec: 22.18 },
      { text: 'إلى', startSec: 22.18, endSec: 22.34 },
      { text: 'مراحل', startSec: 22.34, endSec: 22.92 },
    ],
  },
  {
    id: 'p12',
    startSec: 23.02,
    endSec: 25.95,
    words: [
      { text: 'ويجهّز', startSec: 23.02, endSec: 23.6 },
      { text: 'لك', startSec: 23.6, endSec: 23.86 },
      { text: 'Prompt', startSec: 23.86, endSec: 24.54, isTechTerm: true },
      { text: 'مستقل', startSec: 24.54, endSec: 25.1 },
      { text: 'لكل', startSec: 25.1, endSec: 25.38 },
      { text: 'مرحلة', startSec: 25.38, endSec: 25.95 },
    ],
  },

  // Scene 03 — Antigravity Folder & Step-by-Step Build (26.40s - 41.30s)
  {
    id: 'p13',
    startSec: 26.85,
    endSec: 29.38,
    words: [
      { text: 'الآن', startSec: 26.85, endSec: 27.5 },
      { text: 'أنشئ', startSec: 27.6, endSec: 28.08 },
      { text: 'مجلد', startSec: 28.08, endSec: 28.4 },
      { text: 'جديد', startSec: 28.4, endSec: 28.64 },
      { text: 'على', startSec: 28.64, endSec: 28.86 },
      { text: 'جهازك', startSec: 28.86, endSec: 29.38 },
    ],
  },
  {
    id: 'p14',
    startSec: 29.44,
    endSec: 31.18,
    words: [
      { text: 'وافتحه', startSec: 29.44, endSec: 29.88 },
      { text: 'باستخدام', startSec: 29.88, endSec: 30.36 },
      { text: 'Antigravity', startSec: 30.36, endSec: 31.18, isTechTerm: true },
    ],
  },
  {
    id: 'p15',
    startSec: 32.15,
    endSec: 35.74,
    words: [
      { text: 'انسخ', startSec: 32.15, endSec: 32.72 },
      { text: 'البرومتات', startSec: 32.72, endSec: 33.48 },
      { text: 'من', startSec: 33.48, endSec: 33.74 },
      { text: 'ChatGPT', startSec: 33.74, endSec: 34.62, isTechTerm: true },
      { text: 'واحد', startSec: 34.66, endSec: 35.22 },
      { text: 'واحد', startSec: 35.22, endSec: 35.74 },
    ],
  },
  {
    id: 'p16',
    startSec: 35.78,
    endSec: 37.45,
    words: [
      { text: 'وأرسلها', startSec: 35.78, endSec: 36.2 },
      { text: 'إلى', startSec: 36.2, endSec: 36.36 },
      { text: 'Antigravity', startSec: 36.36, endSec: 36.94, isTechTerm: true },
      { text: 'بالترتيب', startSec: 36.94, endSec: 37.45 },
    ],
  },
  {
    id: 'p17',
    startSec: 37.65,
    endSec: 39.2,
    words: [
      { text: 'وهو', startSec: 37.65, endSec: 38.05 },
      { text: 'يبدأ', startSec: 38.05, endSec: 38.3 },
      { text: 'يصمّم', startSec: 38.3, endSec: 38.62 },
      { text: 'الواجهات', startSec: 38.62, endSec: 39.2 },
    ],
  },
  {
    id: 'p18',
    startSec: 39.2,
    endSec: 40.9,
    words: [
      { text: 'ويكتب', startSec: 39.2, endSec: 39.66 },
      { text: 'الأكواد', startSec: 39.66, endSec: 40.15 },
      { text: 'ويبني', startSec: 40.15, endSec: 40.48 },
      { text: 'المشروع', startSec: 40.48, endSec: 40.9 },
    ],
  },

  // Scene 04 — Supabase Database (41.30s - 54.60s)
  {
    id: 'p19',
    startSec: 41.88,
    endSec: 44.25,
    words: [
      { text: 'طيب،', startSec: 41.88, endSec: 42.36 },
      { text: 'ولو', startSec: 42.44, endSec: 42.78 },
      { text: 'المشروع', startSec: 42.78, endSec: 43.16 },
      { text: 'يحتاج', startSec: 43.16, endSec: 43.62 },
      { text: 'قاعدة', startSec: 43.62, endSec: 43.92 },
      { text: 'بيانات؟', startSec: 43.92, endSec: 44.25 },
    ],
  },
  {
    id: 'p20',
    startSec: 45.2,
    endSec: 48.1,
    words: [
      { text: 'هنا', startSec: 45.2, endSec: 45.72 },
      { text: 'افتح', startSec: 45.78, endSec: 46.24 },
      { text: 'حساب', startSec: 46.24, endSec: 46.66 },
      { text: 'مثلاً', startSec: 46.66, endSec: 47.1 },
      { text: 'في', startSec: 47.1, endSec: 47.34 },
      { text: 'Supabase', startSec: 47.34, endSec: 48.1, isTechTerm: true },
    ],
  },
  {
    id: 'p21',
    startSec: 48.22,
    endSec: 51.1,
    words: [
      { text: 'واربطه', startSec: 48.22, endSec: 48.86 },
      { text: 'بـ', startSec: 48.86, endSec: 48.98 },
      { text: 'Antigravity', startSec: 48.98, endSec: 49.72, isTechTerm: true },
      { text: 'بالصلاحيات', startSec: 49.75, endSec: 50.38 },
      { text: 'المطلوبة', startSec: 50.38, endSec: 51.1 },
    ],
  },
  {
    id: 'p22',
    startSec: 51.25,
    endSec: 54.22,
    words: [
      { text: 'وهو', startSec: 51.25, endSec: 51.56 },
      { text: 'يقدر', startSec: 51.56, endSec: 51.84 },
      { text: 'يساعدك', startSec: 51.84, endSec: 52.24 },
      { text: 'في', startSec: 52.24, endSec: 52.38 },
      { text: 'إنشاء', startSec: 52.38, endSec: 52.84 },
      { text: 'الجداول', startSec: 52.84, endSec: 53.26 },
      { text: 'وربطها', startSec: 53.26, endSec: 53.74 },
      { text: 'بالمشروع', startSec: 53.74, endSec: 54.22 },
    ],
  },

  // Scene 05 — GitHub Version Control (54.60s - 61.30s)
  {
    id: 'p23',
    startSec: 55.15,
    endSec: 58.08,
    words: [
      { text: 'وعشان', startSec: 55.15, endSec: 55.78 },
      { text: 'ما', startSec: 55.78, endSec: 55.98 },
      { text: 'نضيّع', startSec: 55.98, endSec: 56.38 },
      { text: 'الأكواد', startSec: 56.38, endSec: 56.82 },
      { text: 'والملفات', startSec: 56.82, endSec: 57.48 },
      { text: 'المهمة', startSec: 57.48, endSec: 58.08 },
    ],
  },
  {
    id: 'p24',
    startSec: 58.18,
    endSec: 60.88,
    words: [
      { text: 'نستخدم', startSec: 58.18, endSec: 58.76 },
      { text: 'GitHub', startSec: 58.76, endSec: 59.18, isTechTerm: true },
      { text: 'لحفظ', startSec: 59.18, endSec: 59.48 },
      { text: 'الأكواد', startSec: 59.48, endSec: 59.88 },
      { text: 'وتتبّع', startSec: 59.88, endSec: 60.26 },
      { text: 'التعديلات', startSec: 60.26, endSec: 60.88 },
    ],
  },

  // Scene 06 — Test, Security & Performance (61.30s - 70.80s)
  {
    id: 'p25',
    startSec: 61.85,
    endSec: 64.12,
    words: [
      { text: 'بس', startSec: 61.85, endSec: 62.32 },
      { text: 'أهم', startSec: 62.32, endSec: 62.68 },
      { text: 'حاجة', startSec: 62.68, endSec: 63.06 },
      { text: 'بعد', startSec: 63.06, endSec: 63.32 },
      { text: 'كل', startSec: 63.32, endSec: 63.52 },
      { text: 'مرحلة:', startSec: 63.52, endSec: 64.12 },
    ],
  },
  {
    id: 'p26',
    startSec: 64.12,
    endSec: 66.22,
    words: [
      { text: 'اختبر', startSec: 64.12, endSec: 64.52 },
      { text: 'المشروع', startSec: 64.52, endSec: 65.02 },
      { text: 'وراجع', startSec: 65.02, endSec: 65.44 },
      { text: 'الأمان', startSec: 65.44, endSec: 65.84 },
      { text: 'والأداء', startSec: 65.84, endSec: 66.22 },
    ],
  },
  {
    id: 'p27',
    startSec: 66.48,
    endSec: 68.42,
    words: [
      { text: 'ولا', startSec: 66.48, endSec: 66.76 },
      { text: 'تصدّق', startSec: 66.76, endSec: 67.16 },
      { text: 'كلمة', startSec: 67.16, endSec: 67.5 },
      { text: '«تم التنفيذ»', startSec: 67.5, endSec: 68.42 },
    ],
  },
  {
    id: 'p28',
    startSec: 68.7,
    endSec: 70.28,
    words: [
      { text: 'بدون', startSec: 68.7, endSec: 69.18 },
      { text: 'ما', startSec: 69.18, endSec: 69.38 },
      { text: 'تتأكد', startSec: 69.38, endSec: 69.76 },
      { text: 'بنفسك', startSec: 69.76, endSec: 70.28 },
    ],
  },

  // Scene 07 — Live Deploy on Netlify / Vercel (70.80s - 87.30s)
  {
    id: 'p29',
    startSec: 71.42,
    endSec: 73.62,
    words: [
      { text: 'وحتى', startSec: 71.42, endSec: 71.88 },
      { text: 'لما', startSec: 71.88, endSec: 72.12 },
      { text: 'تخلّص', startSec: 72.12, endSec: 72.52 },
      { text: 'برمجة', startSec: 72.52, endSec: 72.98 },
      { text: 'موقعك', startSec: 72.98, endSec: 73.62 },
    ],
  },
  {
    id: 'p30',
    startSec: 73.72,
    endSec: 76.48,
    words: [
      { text: 'تقدر', startSec: 73.72, endSec: 74.1 },
      { text: 'تطلب', startSec: 74.1, endSec: 74.48 },
      { text: 'من', startSec: 74.48, endSec: 74.68 },
      { text: 'Antigravity', startSec: 74.68, endSec: 75.38, isTechTerm: true },
      { text: 'ينشره', startSec: 75.38, endSec: 75.74 },
      { text: 'على', startSec: 75.74, endSec: 75.94 },
      { text: 'الإنترنت', startSec: 75.94, endSec: 76.48 },
    ],
  },
  {
    id: 'p31',
    startSec: 76.68,
    endSec: 80.72,
    words: [
      { text: 'باستخدام', startSec: 76.68, endSec: 77.5 },
      { text: 'استضافة', startSec: 77.5, endSec: 78.2 },
      { text: 'مثل', startSec: 78.2, endSec: 78.66 },
      { text: 'Netlify', startSec: 78.7, endSec: 79.58, isTechTerm: true },
      { text: 'أو', startSec: 79.68, endSec: 80.14 },
      { text: 'Vercel', startSec: 80.14, endSec: 80.72, isTechTerm: true },
    ],
  },
  {
    id: 'p32',
    startSec: 80.92,
    endSec: 83.78,
    words: [
      { text: 'التي', startSec: 80.92, endSec: 81.3 },
      { text: 'توفر', startSec: 81.3, endSec: 81.74 },
      { text: 'خطط', startSec: 81.74, endSec: 82.04 },
      { text: 'مجانية', startSec: 82.04, endSec: 82.64 },
      { text: 'بحدود', startSec: 82.64, endSec: 83.2 },
      { text: 'معيّنة', startSec: 83.2, endSec: 83.78 },
    ],
  },
  {
    id: 'p33',
    startSec: 84.0,
    endSec: 86.78,
    words: [
      { text: 'بعد', startSec: 84.0, endSec: 84.36 },
      { text: 'ما', startSec: 84.36, endSec: 84.54 },
      { text: 'تربط', startSec: 84.54, endSec: 84.82 },
      { text: 'حسابك', startSec: 84.82, endSec: 85.3 },
      { text: 'وتعطيه', startSec: 85.3, endSec: 85.68 },
      { text: 'الصلاحيات', startSec: 85.68, endSec: 86.24 },
      { text: 'اللازمة', startSec: 86.24, endSec: 86.78 },
    ],
  },

  // Scene 08 — Idea -> Real Live Product (87.30s - 94.60s)
  {
    id: 'p34',
    startSec: 87.85,
    endSec: 90.08,
    words: [
      { text: 'يعني', startSec: 87.85, endSec: 88.44 },
      { text: 'من', startSec: 88.44, endSec: 88.8 },
      { text: 'مجرد', startSec: 88.8, endSec: 89.16 },
      { text: 'فكرة', startSec: 89.16, endSec: 89.56 },
      { text: 'برأسك', startSec: 89.56, endSec: 90.08 },
    ],
  },
  {
    id: 'p35',
    startSec: 90.18,
    endSec: 92.15,
    words: [
      { text: 'إلى', startSec: 90.18, endSec: 90.56 },
      { text: 'موقع', startSec: 90.56, endSec: 90.96 },
      { text: 'أو', startSec: 90.96, endSec: 91.16 },
      { text: 'تطبيق', startSec: 91.16, endSec: 91.6 },
      { text: 'فعلي', startSec: 91.6, endSec: 92.15 },
    ],
  },
  {
    id: 'p36',
    startSec: 92.22,
    endSec: 94.08,
    words: [
      { text: 'يقدر', startSec: 92.22, endSec: 92.66 },
      { text: 'الناس', startSec: 92.66, endSec: 92.98 },
      { text: 'يدخلوا', startSec: 92.98, endSec: 93.3 },
      { text: 'عليه', startSec: 93.3, endSec: 93.54 },
      { text: 'ويستخدموه', startSec: 93.54, endSec: 94.08 },
    ],
  },

  // Scene 09 — Golden Rule (94.60s - 101.50s)
  {
    id: 'p37',
    startSec: 95.22,
    endSec: 97.68,
    words: [
      { text: 'تذكّر:', startSec: 95.22, endSec: 95.98 },
      { text: 'الذكاء', startSec: 96.12, endSec: 96.7 },
      { text: 'الاصطناعي', startSec: 96.7, endSec: 97.24 },
      { text: 'ينفّذ', startSec: 97.24, endSec: 97.68 },
    ],
  },
  {
    id: 'p38',
    startSec: 97.88,
    endSec: 100.92,
    words: [
      { text: 'لكن', startSec: 97.88, endSec: 98.32 },
      { text: 'أنت', startSec: 98.32, endSec: 98.76 },
      { text: 'الذي', startSec: 98.76, endSec: 98.98 },
      { text: 'تخطّط', startSec: 98.98, endSec: 99.64 },
      { text: 'وتوجّه', startSec: 99.64, endSec: 100.24 },
      { text: 'وتراجع', startSec: 100.24, endSec: 100.92 },
    ],
  },

  // Scene 10 — Engagement CTA (101.50s - 106.70s)
  {
    id: 'p39',
    startSec: 102.02,
    endSec: 103.92,
    words: [
      { text: 'الآن', startSec: 102.02, endSec: 102.62 },
      { text: 'قل', startSec: 102.62, endSec: 102.98 },
      { text: 'لي', startSec: 102.98, endSec: 103.24 },
      { text: 'بالتعليقات:', startSec: 103.24, endSec: 103.92 },
    ],
  },
  {
    id: 'p40',
    startSec: 103.98,
    endSec: 106.28,
    words: [
      { text: 'إيش', startSec: 103.98, endSec: 104.32 },
      { text: 'المشروع', startSec: 104.32, endSec: 104.76 },
      { text: 'اللي', startSec: 104.76, endSec: 104.98 },
      { text: 'تتمنى', startSec: 104.98, endSec: 105.64 },
      { text: 'أن', startSec: 105.64, endSec: 105.84 },
      { text: 'تبنيه؟', startSec: 105.84, endSec: 106.28 },
    ],
  },
];
