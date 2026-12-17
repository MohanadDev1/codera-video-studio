#!/usr/bin/env node
/**
 * CODERA Studio — Multi-Platform Publishing Pack Generator (Instagram Reels, TikTok, YouTube Shorts)
 *
 * Usage:
 *   node scripts/publish-pack.mjs <slug> --title="<العنوان بالعربي>" [--summary="<ملخص تقني>"]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..');

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
if (!slug) {
  console.log('Usage: node scripts/publish-pack.mjs <slug> --title="<العنوان>" [--summary="<ملخص>"]');
  process.exit(1);
}

const titleArg = args.find((a) => a.startsWith('--title='));
const summaryArg = args.find((a) => a.startsWith('--summary='));
const titleAr = titleArg ? titleArg.slice('--title='.length).replace(/^"|"$/g, '') : slug;
const summaryAr = summaryArg
  ? summaryArg.slice('--summary='.length).replace(/^"|"$/g, '')
  : 'شرح تقني مبسّط وعملي من فريق هندسة البرمجيات CODERA.';

const outDir = path.join(WORKSPACE_ROOT, 'renders');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${slug}-publish.md`);

const md = `# حزمة النشر — ${titleAr}

- **المشروع:** \`${slug}\`
- **الهوية:** CODERA — Software Engineering Team
- **الدعوة الختامية:** تابع كوديرا

---

## Instagram Reels
**الوصف:**
${titleAr}

${summaryAr}

احفظ الفيديو للرجوع إليه لاحقاً، وشاركنا سؤالك التقني القادم في التعليقات.
**تابع كوديرا** لمحتوى عملي في هندسة البرمجيات والبرمجة والذكاء الاصطناعي.

\`#كوديرا #CODERA #برمجة #هندسة_البرمجيات #تطوير_البرمجيات #تقنية #ذكاء_اصطناعي\`

---

## TikTok
**الوصف:**
${titleAr} ⚡
${summaryAr}
تابع كوديرا لمزيد من الشروحات التقنية السريعة.
\`#كوديرا #CODERA #برمجة #مطورين #تقنية #تعلم_البرمجة\`

---

## YouTube Shorts
**العنوان المقترح:** ${titleAr} | كوديرا #Shorts
**الوصف:**
${summaryAr}

تابع كوديرا لشروحات عملية في هندسة البرمجيات، الـ Backend، قواعد البيانات، والذكاء الاصطناعي.
#كوديرا #CODERA #برمجة #هندسة_البرمجيات #Shorts
`;

fs.writeFileSync(outFile, md, 'utf8');
console.log(`[CODERA Publish] Generated ${outFile}`);
