import type { CaptionPhrase } from '../../shared';

/**
 * Synchronized Word-by-Word Arabic RTL Captions with isolated LTR English technical terms.
 * Timeline aligned cleanly to the 34-second CODERA API Demo (hides before Outro at 30.8s).
 */
export const CODERA_API_CAPTIONS: CaptionPhrase[] = [
  {
    id: 'p1',
    startSec: 0.25,
    endSec: 2.55,
    words: [
      { text: 'كيف', startSec: 0.25, endSec: 0.65 },
      { text: 'يتحدث', startSec: 0.65, endSec: 1.15 },
      { text: 'تطبيقك', startSec: 1.15, endSec: 1.65 },
      { text: 'مع', startSec: 1.65, endSec: 1.95 },
      { text: 'السيرفر؟', startSec: 1.95, endSec: 2.55 },
    ],
  },
  {
    id: 'p2',
    startSec: 2.6,
    endSec: 4.85,
    words: [
      { text: 'السر', startSec: 2.6, endSec: 2.95 },
      { text: 'هو', startSec: 2.95, endSec: 3.2 },
      { text: 'واجهة', startSec: 3.2, endSec: 3.65 },
      { text: 'البرمجة', startSec: 3.65, endSec: 4.15 },
      { text: 'API', startSec: 4.15, endSec: 4.85, isTechTerm: true },
    ],
  },
  {
    id: 'p3',
    startSec: 5.05,
    endSec: 8.65,
    words: [
      { text: 'يرسل', startSec: 5.05, endSec: 5.55 },
      { text: 'التطبيق', startSec: 5.55, endSec: 6.15 },
      { text: 'طلب', startSec: 6.15, endSec: 6.55 },
      { text: 'GET', startSec: 6.55, endSec: 7.15, isTechTerm: true },
      { text: 'عبر', startSec: 7.15, endSec: 7.55 },
      { text: 'بوابة', startSec: 7.55, endSec: 8.05 },
      { text: 'API', startSec: 8.05, endSec: 8.65, isTechTerm: true },
    ],
  },
  {
    id: 'p4',
    startSec: 8.68,
    endSec: 12.75,
    words: [
      { text: 'ليجلب', startSec: 8.68, endSec: 9.35 },
      { text: 'البيانات', startSec: 9.35, endSec: 10.0 },
      { text: 'ويعيدها', startSec: 10.0, endSec: 10.65 },
      { text: 'بصيغة', startSec: 10.65, endSec: 11.2 },
      { text: 'JSON', startSec: 11.2, endSec: 11.9, isTechTerm: true },
      { text: 'بأمان', startSec: 11.9, endSec: 12.75 },
    ],
  },
  {
    id: 'p5',
    startSec: 13.0,
    endSec: 16.4,
    words: [
      { text: 'في', startSec: 13.0, endSec: 13.25 },
      { text: 'الكود', startSec: 13.25, endSec: 13.8 },
      { text: 'نستدعي', startSec: 13.8, endSec: 14.4 },
      { text: 'fetch()', startSec: 14.4, endSec: 15.15, isTechTerm: true },
      { text: 'مع', startSec: 15.15, endSec: 15.45 },
      { text: 'التوثيق', startSec: 15.45, endSec: 16.4 },
    ],
  },
  {
    id: 'p6',
    startSec: 16.6,
    endSec: 19.6,
    words: [
      { text: 'وتتحول', startSec: 16.6, endSec: 17.2 },
      { text: 'الاستجابة', startSec: 17.2, endSec: 17.9 },
      { text: 'فوراً', startSec: 17.9, endSec: 18.4 },
      { text: 'لبيانات', startSec: 18.4, endSec: 19.0 },
      { text: 'جاهزة', startSec: 19.0, endSec: 19.6 },
    ],
  },
  {
    id: 'p7',
    startSec: 20.0,
    endSec: 25.4,
    words: [
      { text: 'ويمكن', startSec: 20.0, endSec: 20.55 },
      { text: 'اختبارها', startSec: 20.55, endSec: 21.25 },
      { text: 'من', startSec: 21.25, endSec: 21.6 },
      { text: 'الطرفية', startSec: 21.6, endSec: 22.35 },
      { text: 'بأمر', startSec: 22.35, endSec: 22.85 },
      { text: 'curl', startSec: 22.85, endSec: 23.5, isTechTerm: true },
      { text: 'برد', startSec: 23.5, endSec: 24.05 },
      { text: '200 OK', startSec: 24.05, endSec: 25.4, isTechTerm: true },
    ],
  },
  {
    id: 'p8',
    startSec: 26.0,
    endSec: 30.5,
    words: [
      { text: 'تصميم', startSec: 26.0, endSec: 26.55 },
      { text: 'API', startSec: 26.55, endSec: 27.15, isTechTerm: true },
      { text: 'احترافي', startSec: 27.15, endSec: 27.85 },
      { text: 'يعني', startSec: 27.85, endSec: 28.35 },
      { text: 'سرعة', startSec: 28.35, endSec: 28.95 },
      { text: 'أعلى', startSec: 28.95, endSec: 29.45 },
      { text: 'وتكامل', startSec: 29.45, endSec: 30.0 },
      { text: 'أسهل', startSec: 30.0, endSec: 30.5 },
    ],
  },
];
