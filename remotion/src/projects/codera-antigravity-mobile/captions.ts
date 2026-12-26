import type { CaptionPhrase } from '../../shared';

/**
 * Verbatim word-by-word Arabic RTL captions synced to `voiceover.wav`
 * (acoustic boundaries verified via local Whisper + 60fps audioEnvelope breath valleys).
 */
export const CODERA_ANTIGRAVITY_MOBILE_CAPTIONS: CaptionPhrase[] = [
  // Scene 01 (0.00s - 6.38s)
  {
    id: 'p1',
    startSec: 0.0,
    endSec: 2.24,
    words: [
      { text: 'لحظة', startSec: 0.0, endSec: 0.44 },
      { text: 'لحظة!', startSec: 0.44, endSec: 0.92 },
      { text: 'تخيل', startSec: 0.92, endSec: 1.22 },
      { text: 'تخرج', startSec: 1.22, endSec: 1.68 },
      { text: 'من', startSec: 1.68, endSec: 1.82 },
      { text: 'البيت', startSec: 1.82, endSec: 2.24 },
    ],
  },
  {
    id: 'p2',
    startSec: 2.24,
    endSec: 4.26,
    words: [
      { text: 'واللابتوب', startSec: 2.24, endSec: 2.75 },
      { text: 'حقك', startSec: 2.75, endSec: 3.22 },
      { text: 'مقفل،', startSec: 3.22, endSec: 4.18 },
    ],
  },
  {
    id: 'p3',
    startSec: 4.26,
    endSec: 6.34,
    words: [
      { text: 'ومشروعك', startSec: 4.26, endSec: 4.82 },
      { text: 'البرمجي', startSec: 4.82, endSec: 5.22 },
      { text: 'لسه', startSec: 5.22, endSec: 5.88 },
      { text: 'يتطور.', startSec: 5.88, endSec: 6.34 },
    ],
  },

  // Scene 02 (6.38s - 12.95s)
  {
    id: 'p4',
    startSec: 6.45,
    endSec: 9.8,
    words: [
      { text: 'جوجل', startSec: 6.45, endSec: 6.96 },
      { text: 'أخيراً', startSec: 6.96, endSec: 7.3 },
      { text: 'نزلت', startSec: 7.3, endSec: 7.8 },
      { text: 'جوجل', startSec: 7.8, endSec: 8.08 },
      { text: 'انتجريتي', startSec: 8.08, endSec: 8.64 },
      { text: 'على', startSec: 8.64, endSec: 8.76 },
      { text: 'الأندرويد', startSec: 8.76, endSec: 9.16 },
      { text: 'والآيفون،', startSec: 9.16, endSec: 9.8 },
    ],
  },
  {
    id: 'p5',
    startSec: 9.85,
    endSec: 12.92,
    words: [
      { text: 'ووفرت', startSec: 9.85, endSec: 10.72 },
      { text: 'علينا', startSec: 10.72, endSec: 11.08 },
      { text: 'كمبرمجين', startSec: 11.08, endSec: 11.72 },
      { text: 'وقت', startSec: 11.72, endSec: 12.08 },
      { text: 'وجهد', startSec: 12.08, endSec: 12.42 },
      { text: 'كبير.', startSec: 12.42, endSec: 12.92 },
    ],
  },

  // Scene 03 (12.95s - 16.53s)
  {
    id: 'p6',
    startSec: 12.98,
    endSec: 14.86,
    words: [
      { text: 'طيب،', startSec: 12.98, endSec: 13.5 },
      { text: 'إيش', startSec: 13.5, endSec: 13.75 },
      { text: 'تقدر', startSec: 13.75, endSec: 14.02 },
      { text: 'تسوي', startSec: 14.02, endSec: 14.2 },
      { text: 'من', startSec: 14.2, endSec: 14.32 },
      { text: 'جوالك؟', startSec: 14.32, endSec: 14.86 },
    ],
  },
  {
    id: 'p7',
    startSec: 14.9,
    endSec: 16.5,
    words: [
      { text: 'تقدر', startSec: 14.9, endSec: 15.28 },
      { text: 'تربط', startSec: 15.28, endSec: 15.6 },
      { text: 'مشروعك', startSec: 15.6, endSec: 16.04 },
      { text: 'من', startSec: 16.04, endSec: 16.16 },
      { text: 'GitHub', startSec: 16.16, endSec: 16.5, isTechTerm: true },
    ],
  },

  // Scene 04 (16.53s - 23.73s)
  {
    id: 'p8',
    startSec: 16.9,
    endSec: 18.4,
    words: [
      { text: 'وترسل', startSec: 16.9, endSec: 17.68 },
      { text: 'البرومبتات،', startSec: 17.68, endSec: 18.4 },
    ],
  },
  {
    id: 'p9',
    startSec: 18.46,
    endSec: 20.82,
    words: [
      { text: 'وتطلب', startSec: 18.46, endSec: 19.28 },
      { text: 'منه', startSec: 19.28, endSec: 19.58 },
      { text: 'يضيف', startSec: 19.58, endSec: 19.78 },
      { text: 'ميزات', startSec: 19.78, endSec: 20.16 },
      { text: 'جديدة،', startSec: 20.16, endSec: 20.82 },
    ],
  },
  {
    id: 'p10',
    startSec: 20.88,
    endSec: 23.7,
    words: [
      { text: 'ويصلح', startSec: 20.88, endSec: 21.6 },
      { text: 'الأخطاء،', startSec: 21.6, endSec: 22.32 },
      { text: 'ويختبر', startSec: 22.32, endSec: 23.12 },
      { text: 'مشروعك.', startSec: 23.12, endSec: 23.7 },
    ],
  },

  // Scene 05 (23.73s - 34.07s)
  {
    id: 'p11',
    startSec: 23.78,
    endSec: 25.75,
    words: [
      { text: 'وتقدر', startSec: 23.78, endSec: 24.34 },
      { text: 'تتابع', startSec: 24.34, endSec: 24.68 },
      { text: 'التنفيذ', startSec: 24.68, endSec: 25.12 },
      { text: 'مباشرة،', startSec: 25.12, endSec: 25.75 },
    ],
  },
  {
    id: 'p12',
    startSec: 25.8,
    endSec: 27.76,
    words: [
      { text: 'وتراجع', startSec: 25.8, endSec: 26.62 },
      { text: 'التعديلات', startSec: 26.62, endSec: 27.16 },
      { text: 'على', startSec: 27.16, endSec: 27.32 },
      { text: 'الأكواد،', startSec: 27.32, endSec: 27.76 },
    ],
  },
  {
    id: 'p13',
    startSec: 27.8,
    endSec: 30.26,
    words: [
      { text: 'وحتى', startSec: 27.8, endSec: 28.4 },
      { text: 'تشوف', startSec: 28.4, endSec: 28.8 },
      { text: 'معاينة', startSec: 28.8, endSec: 29.16 },
      { text: 'للموقع', startSec: 29.16, endSec: 29.62 },
      { text: 'من', startSec: 29.62, endSec: 29.74 },
      { text: 'جوالك.', startSec: 29.74, endSec: 30.26 },
    ],
  },
  {
    id: 'p14',
    startSec: 30.3,
    endSec: 34.04,
    words: [
      { text: 'ولو', startSec: 30.3, endSec: 30.86 },
      { text: 'احتاج', startSec: 30.86, endSec: 31.12 },
      { text: 'منك', startSec: 31.12, endSec: 31.34 },
      { text: 'موافقة', startSec: 31.34, endSec: 31.84 },
      { text: 'أو', startSec: 31.84, endSec: 31.94 },
      { text: 'خلص', startSec: 31.94, endSec: 32.16 },
      { text: 'المهمة،', startSec: 32.16, endSec: 32.72 },
      { text: 'بيوصلك', startSec: 32.78, endSec: 33.42 },
      { text: 'إشعار', startSec: 33.42, endSec: 33.68 },
      { text: 'على طول.', startSec: 33.68, endSec: 34.04 },
    ],
  },

  // Scene 06 (34.07s - 45.13s)
  {
    id: 'p15',
    startSec: 34.12,
    endSec: 37.28,
    words: [
      { text: 'والميزة', startSec: 34.12, endSec: 34.92 },
      { text: 'الأقوى', startSec: 34.92, endSec: 35.62 },
      { text: 'إنك', startSec: 35.62, endSec: 36.14 },
      { text: 'تقدر', startSec: 36.14, endSec: 36.42 },
      { text: 'تشغل', startSec: 36.42, endSec: 36.8 },
      { text: 'المهام', startSec: 36.8, endSec: 37.28 },
    ],
  },
  {
    id: 'p16',
    startSec: 37.28,
    endSec: 40.98,
    words: [
      { text: 'على', startSec: 37.28, endSec: 37.5 },
      { text: 'سيرفرات', startSec: 37.5, endSec: 38.04 },
      { text: 'جوجل', startSec: 38.04, endSec: 38.4 },
      { text: 'السحابية،', startSec: 38.4, endSec: 39.32 },
      { text: 'حتى', startSec: 39.38, endSec: 39.86 },
      { text: 'واللابتوب', startSec: 39.86, endSec: 40.25 },
      { text: 'حقك', startSec: 40.25, endSec: 40.48 },
      { text: 'مقفل.', startSec: 40.48, endSec: 40.98 },
    ],
  },
  {
    id: 'p17',
    startSec: 41.05,
    endSec: 45.08,
    words: [
      { text: 'أو', startSec: 41.05, endSec: 41.38 },
      { text: 'تربط', startSec: 41.38, endSec: 41.74 },
      { text: 'جوالك', startSec: 41.74, endSec: 42.1 },
      { text: 'بالكمبيوتر', startSec: 42.1, endSec: 43.0 },
      { text: 'وتتحكم', startSec: 43.0, endSec: 43.66 },
      { text: 'بالمهام', startSec: 43.66, endSec: 44.12 },
      { text: 'اللي', startSec: 44.12, endSec: 44.36 },
      { text: 'شغالة', startSec: 44.36, endSec: 44.62 },
      { text: 'عن بعد.', startSec: 44.62, endSec: 45.08 },
    ],
  },

  // Scene 07 (45.13s - 55.62s)
  {
    id: 'p18',
    startSec: 45.36,
    endSec: 50.4,
    words: [
      { text: 'يعني', startSec: 45.36, endSec: 45.98 },
      { text: 'بدل', startSec: 45.98, endSec: 46.34 },
      { text: 'ما', startSec: 46.34, endSec: 46.44 },
      { text: 'تجلس', startSec: 46.44, endSec: 46.78 },
      { text: 'تنتظر', startSec: 46.78, endSec: 47.06 },
      { text: 'قدام', startSec: 47.06, endSec: 47.38 },
      { text: 'اللابتوب', startSec: 47.38, endSec: 47.76 },
      { text: 'لين', startSec: 47.76, endSec: 47.92 },
      { text: 'يخلص', startSec: 47.92, endSec: 48.28 },
      { text: 'البرومبت', startSec: 48.28, endSec: 48.66 },
      { text: 'عشان', startSec: 48.66, endSec: 49.16 },
      { text: 'ترسل له', startSec: 49.16, endSec: 49.6 },
      { text: 'الثاني،', startSec: 49.6, endSec: 50.4 },
    ],
  },
  {
    id: 'p19',
    startSec: 50.75,
    endSec: 55.58,
    words: [
      { text: 'تقدر', startSec: 50.75, endSec: 51.3 },
      { text: 'تخرج،', startSec: 51.3, endSec: 51.94 },
      { text: 'تداوم،', startSec: 51.94, endSec: 52.5 },
      { text: 'تروح', startSec: 52.5, endSec: 53.06 },
      { text: 'الجامعة،', startSec: 53.06, endSec: 53.76 },
      { text: 'وتتابع', startSec: 53.76, endSec: 54.42 },
      { text: 'مشروعك', startSec: 54.42, endSec: 54.84 },
      { text: 'من', startSec: 54.84, endSec: 54.94 },
      { text: 'أي', startSec: 54.94, endSec: 55.1 },
      { text: 'مكان.', startSec: 55.1, endSec: 55.58 },
    ],
  },

  // Scene 08 (55.62s - 61.95s)
  {
    id: 'p20',
    startSec: 55.64,
    endSec: 60.22,
    words: [
      { text: 'الآن', startSec: 55.64, endSec: 55.92 },
      { text: 'قل لي:', startSec: 55.92, endSec: 56.78 },
      { text: 'هل', startSec: 56.82, endSec: 57.02 },
      { text: 'تتوقع', startSec: 57.02, endSec: 57.3 },
      { text: 'أننا', startSec: 57.3, endSec: 57.48 },
      { text: 'بنوصل', startSec: 57.48, endSec: 57.86 },
      { text: 'لمرحلة', startSec: 57.86, endSec: 58.34 },
      { text: 'نستغني', startSec: 58.34, endSec: 58.78 },
      { text: 'فيها', startSec: 58.78, endSec: 59.04 },
      { text: 'عن', startSec: 59.04, endSec: 59.14 },
      { text: 'اللابتوب', startSec: 59.14, endSec: 59.6 },
      { text: 'في البرمجة؟', startSec: 59.6, endSec: 60.22 },
    ],
  },
  {
    id: 'p21',
    startSec: 60.24,
    endSec: 61.92,
    words: [
      { text: 'شير', startSec: 60.24, endSec: 60.7 },
      { text: 'الفيديو', startSec: 60.7, endSec: 60.94 },
      { text: 'لأصحابك', startSec: 60.94, endSec: 61.34 },
      { text: 'المبرمجين..', startSec: 61.34, endSec: 61.92 },
    ],
  },
];
