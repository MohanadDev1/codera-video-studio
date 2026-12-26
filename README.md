# CODERA Studio (`استوديو كوديرا`)

استوديو إنتاج فيديوهات تقنية وهندسية مؤتمت بالكامل ومخصّص لهوية **CODERA — Software Engineering Team (`كوديرا`)**.

يعتمد الاستوديو بشكل افتراضي ودائم على الاتجاه الإبداعي **CODERA Premium Hybrid Motion Design** لإنتاج فيديوهات عمودية جاهزة للنشر على **Instagram Reels / TikTok / YouTube Shorts** بالمواصفات القياسية التالية:
- **الأبعاد:** `1080 × 1920` (`9:16` Vertical)
- **معدل الإطارات:** `60 FPS` (افتراضي في `remotion/studio.config.json`)
- **التشفير:** `MP4` · `H.264 (yuv420p, +faststart)` · `AAC 192k`
- **الهوية البصرية:** التركوازي الرسمي (`#06A3AC`, `#3CDEDE`, `#036C77`, `#042F39`) مع الفضي والأبيض (`#788895`, `#A4B3C0`, `#D8E1E7`, `#F4F7F9`) — مع حظر تام للون البنفسجي، والحفاظ على شعار كوديرا الأصلي دون تعديل.
- **الصوت:** معالجة صوتية بمعيار `-14.5 LUFS` مع حزمة مؤثرات كوديرا الرسمية (`coderaSfx`) وتخفيض تلقائي تحت الصوت (`Audio Ducking`) — **بدون موسيقى خلفية افتراضياً** ما لم يُطلب صراحة.
- **الخاتمة الإلزامية:** شعار CODERA الرسمي + **`تابع كوديرا`**.

---

## 1. هيكل المستودع (`Workspace Structure`)

```text
.
├── AGENTS.md                  # نقطة دخول الوكيل ومؤشر القواعد
├── GEMINI.md                  # دستور الاستوديو والقواعد الدائمة
├── DESIGN_SYSTEM.md           # نظام التصميم والمكونات والألوان والمناطق الآمنة
├── VIDEO_WORKFLOW.md          # مسار العمل المكون من 10 مراحل
├── .agents/
│   ├── rules/                 # قواعد الهوية ومعايير الإنتاج
│   └── skills/                # المهارات وسير العمل (/create-video, /edit-video, /storyboard, /video-qa, /render...)
├── assets/
│   ├── brand/                 # شعار كوديرا الأصلي (codera-logo.jpg)
│   └── fonts/                 # الخطوط المدمجة أوفلاين (Cairo, IBM Plex Sans Arabic, JetBrains Mono)
├── media/                     # ملفات العمل المحلية (مستثناة من Git عبر .gitignore)
│   ├── inbox/                 # النصوص أو الصور الواردة
│   ├── footage/               # المقاطع المصورة الخام والمعالجة
│   ├── audio/                 # التسجيلات الصوتية الخام والمصفاة
│   └── captions/              # مخرجات Whisper (SRT + JSON)
├── remotion/                  # محرك Remotion 4 الرئيسي (React + TypeScript + Three.js + GLSL)
│   ├── studio.config.json     # الإعدادات الافتراضية الدائمة (60 FPS + Hybrid Motion Design)
│   ├── public/sfx/codera/     # حزمة مؤثرات كوديرا الرسمية (24 مؤثر 48kHz Stereo)
│   ├── scripts/               # سكريبتات التجهيز، الفحص، التصدير، والنشر
│   └── src/
│       ├── shared/            # المكونات المشتركة (EditorialCollageStage, DeviceMockup3D, ThreeGlassStage, CoderaCaptions...)
│       ├── templates/         # القوالب الجاهزة القابلة لإعادة الاستخدام
│       └── projects/<slug>/   # مشاريع الفيديوهات المعزولة
├── hyperframes/               # محرك HyperFrames لموشن الجرافيكس السريع بـ HTML/CSS/JS
├── tools/
│   ├── video-use/             # أدوات تحرير الفيديو الخام واللقطات
│   └── scripts/               # whisper_transcribe.py, auto_edit.py, prep_cutout.py
├── previews/                  # صور فحص المناطق الآمنة (مستثناة من Git)
└── renders/                   # ملفات MP4 النهائية والأغلفة وحزم النشر (مستثناة من Git)
```

---

## 2. المتطلبات والتثبيت من الصفر (`Setup`)

1. **Node.js `20+`** مع تثبيت حزم Remotion:
   ```powershell
   cd remotion
   npm.cmd install
   ```
2. **Python `3.10+`** للأدوات المحلية المجانية (النسخ الصوتي + قص الصور):
   ```powershell
   pip install faster-whisper rembg pillow numpy scipy soundfile onnxruntime
   ```
3. **FFmpeg & FFprobe** مضافة إلى متغير النظام `PATH` (لمعالجة الصوت والدمج وفحص الجودة).

---

## 3. آلية عمل الفيديوهات من الصفر إلى النهاية (خطوة بخطوة)

### المرحلة 1: تجهيز المدخلات (`Inputs`)
ضع الفكرة أو السكربت أو الملف الصوتي (`.mp3` / `.wav` / `.m4a`) أو الفيديو الخام في:
- الصوت: `media/audio/<slug>-raw.m4a`
- اللقطات المصورة: `media/footage/`
- الصور أو لقطات الشاشة: `media/inbox/`

> **ملاحظة:** في حال استخدام وكيل الذكاء الاصطناعي داخل الاستوديو، يكفي إرسال الصوت أو الموضوع مع استخدام أمر `/create-video` لينفّذ الخطوات التالية تلقائياً.

---

### المرحلة 2: تنظيف الصوت واللقطات ومعادلة الشدة (`Audio Mastering & Cleanup`)
1. **في حال وجود فيديو خام:** إزالة الصمت والتكرار والأخطاء تلقائياً:
   ```powershell
   python tools/scripts/auto_edit.py media/footage/raw.mp4 --output media/footage/clean.mp4 --normalize
   ```
2. **تجهيز الصوت للـ 60 FPS واستخراج خريطة الطاقة (`audioEnvelope.json`):**
   ```powershell
   cd remotion
   npm.cmd run audio:prep -- "../media/audio/<slug>-raw.m4a" <slug> --clean --fps=60
   ```
   يقوم هذا الأمر بـ:
   - إزالة الصمت المبدئي والضوضاء (`--clean`).
   - ضبط مستوى الصوت على معيار البث **`-14.5 LUFS`** و **`-1.5 dBFS`** إلى `remotion/public/inputs/<slug>/voiceover.wav`.
   - توليد `remotion/src/projects/<slug>/audioEnvelope.json` لرصد وقفات النفس ومناطق الذروة وتفعيل تخفيض المؤثرات تلقائياً (`Audio Ducking`).

---

### المرحلة 3: التفريغ النصي ومزامنة الكابشن (`Local Whisper Captions`)
استخراج ملف `.srt` وملف كلمات متزامن بالمللي ثانية جاهز لمكوّن `<CoderaCaptions />` محلياً بدون أي APIs مدفوعة:
```powershell
python tools/scripts/whisper_transcribe.py remotion/public/inputs/<slug>/voiceover.wav --language ar --model tiny --max-words 5 --output media/captions/<slug>
```
يُنتج:
- `media/captions/<slug>.srt`
- `media/captions/<slug>.captions.json` (مع تمييز المصطلحات الإنجليزية بـ `"isTechTerm": true` لعزلها داخل `<bdi dir="ltr">`).

---

### المرحلة 4: تجهيز قصاصات الكولاج الفوتوغرافية (اختياري)
لقص الشخصيات أو العناصر الفوتوغرافية وتحويلها لأبيض وأسود تحريري مع حدود ملصق (`Sticker`):
```powershell
python tools/scripts/prep_cutout.py media/inbox/photo.jpg remotion/public/inputs/<slug>/cutout.png --bw --sticker
```

---

### المرحلة 5: إنشاء المشروع وكتابة الستوريبورد (`Scaffold & Storyboard`)
1. توليد هيكل مشروع جديد وتسجيله تلقائياً في `remotion/src/Root.tsx`:
   ```powershell
   cd remotion
   node scripts/new-project.mjs <slug> --title="<عنوان الفيديو بالعربي>" --topic="<TOPIC>"
   ```
2. كتابة `remotion/src/projects/<slug>/storyboard.md` بتقسيم السكربت إلى نبضات بصرية متغيرة كل `1–3` ثوانٍ، مع خطاف بصري قوي في الثانية الأولى (`Frame 0`) والالتزام بالخلط الإبداعي للاتجاه الهجين (`CODERA Hybrid Motion Design`):
   - **30%** كولاج تحريري (`EditorialCollageStage`, `TornPaperCutout`, `HandDrawnAnnotation`)
   - **20%** موشن جرافيكس سينمائي (`CameraRig`, `whipPanTransition`, `paperCutTransition`, `zoomThroughTransition`)
   - **15%** تصميم ثلاثي الأبعاد وShaders (`ThreeGlassStage` عبر Three.js + `@remotion/three`)
   - **15%** واجهات وأجهزة 3D (`DeviceMockup3D` مع `explodedProgress`)
   - **10%** تايبوغرافي حركي عربي RTL (`Cairo` + `IBM Plex Sans Arabic`)
   - **10%** شروحات تقنية (`AnimatedCodeBlock`, `AnimatedTerminal`, `ArchitectureDiagram`, `AnimatedStatCard`)
   - التناوب بين المشاهد الداكنة (`#042F39`) والفاتحة (`#F4F7F9`).

---

### المرحلة 6: بناء المشاهد وتصميم الصوت (`Build Scenes & SFX`)
داخل `remotion/src/projects/<slug>/Main.tsx`:
- تعيين الجذر `dir="rtl" lang="ar"` وتحميل `<CoderaFonts />`.
- ضبط أزمنة المشاهد في `config.ts` على وقفات النفس (`breathValleys`) في `audioEnvelope.json` مع تعويض تداخل الانتقالات (`TransitionSeries`).
- إضافة الصوت المعالج `<Audio src={staticFile('inputs/<slug>/voiceover.wav')} />`.
- إضافة المؤثرات الصوتية عبر `<FadedSfxTrack cues={...} getRms={getRms} defaultDuckStrength={0.42} />` باستخدام مكتبة **`BRAND_THEME.assets.coderaSfx`**.
- إضافة الكابشن `<CoderaCaptions />` (مع `hideAfterFrame={starts.outro - 12}`) والشريط العلوي `<TopCornerSignature />` والخاتمة `<SnappyStingOutro mode="codera-cta" ctaText="تابع كوديرا" />`.

---

### المرحلة 7: المعاينة الحية وضبط الجودة (`Preview & Video QA`)
1. **المعاينة التفاعلية في المتصفح:**
   ```powershell
   cd remotion
   npm.cmd run preview
   ```
2. **فحص TypeScript وسياسة الهوية (`lint:policy`):**
   ```powershell
   npm.cmd run typecheck
   npm.cmd run lint:policy -- <slug>
   ```
   يتحقق الفحص آلياً من: `dir="rtl" lang="ar"`، عدم وجود أي لون بنفسجي، عدم وجود `id` ثابت داخل `<defs>` في SVG، وجود **`تابع كوديرا`**، ووجود `storyboard.md`.
3. **توليد إطارات فحص المناطق الآمنة (`Safe Zones`):**
   ```powershell
   node scripts/fast-qa-stills.mjs <slug> ../previews/<slug> 25,240,620,920,1480,2260 --safezones
   ```
   افحص الصور الناتجة في `previews/<slug>/*-safezones.jpg` للتأكد من عدم تداخل أي عنصر مع شريط واجهة Reels/TikTok/Shorts.

---

### المرحلة 8: التصدير النهائي وحزمة النشر (`Final Export & Publish Pack`)
1. **تصدير الفيديو النهائي (`1080×1920` · `60fps` · `H.264` · `AAC` · `+faststart`):**
   ```powershell
   cd remotion
   node scripts/export-video.mjs <slug> --crf=18 --out=../renders/<slug>.mp4
   ```
2. **تصدير الغلاف العمودي `9:16`:**
   ```powershell
   node scripts/export-video.mjs <slug>-cover --still=0 --out=../renders/<slug>-cover.png
   ```
3. **توليد نصوص وهاشتاجات النشر لـ Instagram Reels و TikTok و YouTube Shorts:**
   ```powershell
   node scripts/publish-pack.mjs <slug> --title="<العنوان بالعربي>" --summary="<ملخص قصير>"
   ```
4. **التحقق التقني النهائي عبر `ffprobe`:**
   ```powershell
   ffprobe -v error -show_format -show_streams ../renders/<slug>.mp4
   ```

---

## 4. سياسة GitHub وحفظ التعديلات

- يستثني ملف [`.gitignore`](.gitignore) جميع الفيديوهات المُصدّرة (`renders/*.mp4`)، وصور المعاينة (`previews/`), والمقاطع الخام (`media/`), ومجلد `references/` حتى يظل المستودع خفيفاً ومقتصراً على كود الاستوديو، القوالب، المكونات، الخطوط، والمؤثرات الصوتية.
- أي تطوير مستقبلي في **أسلوب التصميم أو القوالب أو المكونات أو القواعد** يُرفع مباشرة إلى المستودع عبر `git add` -> `git commit` -> `git push` لتوثيق وحفظ تطور الاستوديو باستمرار.
