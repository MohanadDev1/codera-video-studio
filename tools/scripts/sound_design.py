#!/usr/bin/env python3
"""
CODERA Studio — Intelligent, Adaptive Non-Musical Sound Design & Auto-Ducking Mixer

Independently analyzes any video's complete script, narration envelope, visual storyboard,
movements, emotional arc, pacing, and intended audience experience—across ALL video types
(tutorials, code walkthroughs, product demos, promos, news, essays, documentaries, stories,
minimal commentaries)—and produces a unique, strictly non-musical sound design plan +
optional cloud-mixed, voice-ducked soundscape WAV.

STRICT AUDIO COMPLIANCE:
  - ZERO musical instruments, instrumental music, musical beats, melodies, or synth tones.
  - ONLY natural environmental ambience, realistic Foley, non-musical cinematic air/pressure
    effects, natural unprocessed human vocalizations (non-melodic), and intentional silence.
  - When uncertain, ALWAYS chooses natural ambience or intentional silence.
  - Uses sound ONLY when it genuinely improves viewer clarity or immersion.

Usage:
  python3 tools/scripts/sound_design.py --slug <slug> --file <script.txt>
  python3 tools/scripts/sound_design.py --slug <slug> --file <script.txt> --voice <voice.wav> --render-mix
  python3 tools/scripts/sound_design.py --audit <slug>
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import subprocess
import sys
import wave
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from sound_compliance import analyze_non_musical_compliance, audit_sound_plan
from sound_library import (
    CATALOG_PATH,
    PUBLIC_DIR,
    REMOTION_ROOT,
    SR,
    build_library,
    load_registry,
    register_project_sounds,
    write_stereo_wav,
)

# ---------------------------------------------------------------------------
# Multi-format content-analysis lexicons (Arabic + English, format-agnostic!)
# ---------------------------------------------------------------------------

FORMAT_SIGNALS: dict[str, tuple[str, ...]] = {
    "code-tutorial": (
        "كود", "أكواد", "برمجة", "دالة", "متغير", "خوارزمية", "تثبيت", "الأمر", "تيرمينال",
        "api", "cli", "git", "python", "typescript", "react", "docker", "sql", "npm", "install",
        "debug", "code", "function", "refactor", "خطوة بخطوة", "كيف تكتب", "السطر",
    ),
    "product-demo": (
        "تطبيق", "أداة", "أدوات", "إضافات", "ميزة", "ميزات", "واجهة", "منصة", "نظام",
        "لوحة", "تحديث", "تجربة المستخدم", "اضغط", "افتح", "استخدم", "dashboard", "app", "plugin",
        "workflow", "feature", "interface", "workspace",
    ),
    "promotional-ad": (
        "راسلنا", "اطلب", "خدمة", "خدماتنا", "عملائك", "زبونك", "عرض", "حملة", "تسويق",
        "إعلان", "احجز", "سجّل", "تواصل معنا", "مجاني", "اشترك", "ابدأ الآن",
    ),
    "news-briefing": (
        "اليوم أعلنت", "خبر", "عاجل", "تحديث رسمي", "إطلاق رسمي", "تقرير", "أرقام",
        "إحصائيات", "السوق", "شركة أعلنت", "النسخة الجديدة", "الإصدار الجديد",
    ),
    "comparative-review": (
        "مقارنة", "الفرق بين", "أفضل من", "الأول", "الثاني", "الثالث", "الرابع",
        "بدل ما", "مقابل", "مميزات", "عيوب", "تقييم", "أيهما أفضل", "vs",
    ),
    "analytical-essay": (
        "لماذا", "السبب", "الفكرة", "الدرس", "السؤال", "فكر معي", "المبدأ", "مفهوم",
        "تحليل", "الحقيقة", "ببساطة", "الفلسفة", "المستقبل", "تأثير",
    ),
    "historical-documentary": (
        "عام 19", "عام 20", "في التسعينيات", "في الثمانينيات", "التاريخ", "اخترع", "اختراع",
        "جامعة", "باحث", "مصنع", "مؤسس", "براءة اختراع", "تأسست", "أول ",
    ),
    "narrative-story": (
        "حكاية", "قصة", "القصة بدأت", "تخيّل", "تخيل", "في يوم من الأيام", "فجأة", "المفاجأة",
    ),
}

# Environment detection cues (purely semantic, never locked to one genre)
ENVIRONMENT_SIGNALS: dict[str, tuple[str, ...]] = {
    "office": ("مكتب", "جامعة", "باحث", "مختبر", "شركة", "فريق", "عمل", "مشروع", "طوابق", "office", "lab", "campus"),
    "server": ("سيرفر", "خادم", "شبكة", "إنترنت", "سحابة", "بروتوكول", "http", "404", "500", "api", "server", "cloud", "data", "نظام"),
    "cafe": ("قهوة", "إبريق", "ماكينة قهوة", "مقهى", "كوفي", "coffee", "cafe", "tea", "شاي", "لقاء"),
    "factory": ("مصنع", "سيارات", "عمال", "إنتاج", "باركود", "آلات", "factory", "manufacturing", "hardware"),
    "night": ("ليل", "سوداء", "ظلام", "مساء", "غموض", "مخفية", "أسرار", "night", "dark", "late"),
    "rain": ("مطر", "أمطار", "شتاء", "عاصفة", "rain", "storm", "window"),
    "outdoor": ("مدينة", "شارع", "العالم", "عالمية", "سفر", "طيران", "سان فرانسيسكو", "اليابان", "بريطانيا", "أستراليا", "outdoor", "global"),
    "sky": ("فضاء", "مركبة فضائية", "أبراج", "اتصالات", "قمر", "سماء", "إمبراطورية", "space", "tower", "telecom"),
    "ocean": ("بحر", "محيط", "فايكنج", "سفينة", "شاطئ", "ocean", "sea", "viking"),
    "studio": ("شرح", "مفهوم", "درس", "خطوة", "مراجعة", "كود", "برمجة", "ذكاء اصطناعي", "studio", "tutorial"),
}

# Physical action / visual movement signals -> maps to non-musical Foley/cinematic semantic tags
ACTION_SIGNALS: list[tuple[tuple[str, ...], str, str]] = [
    (("كود", "أكواد", "يبرمج", "برمجة", "يكتب", "كتابة", "تيرمينال", "أمر", "شاشات الكمبيوتر", "بحث", "يبحث", "code", "terminal", "typing"), "typing", "Authentic keyboard/coding Foley"),
    (("كاميرا", "صورة", "صور", "تصوير", "فلاش", "لقطة", "تمسح", "camera", "webcam", "photo", "screenshot", "scan"), "camera", "Authentic mechanical camera/capture Foley"),
    (("لمبة", "إضاءة", "ضوء", "تفعيل", "فعّل", "تشغيل", "إعدادات", "مفتاح", "switch", "toggle", "lamp", "light"), "switch", "Physical switch/toggle Foley"),
    (("قهوة", "إبريق", "شاي", "يشرب", "ماء", "coffee", "tea", "pour", "water"), "coffee", "Natural liquid/coffee Foley"),
    (("طوابق", "يمشي", "يوصل", "ينزل", "يقطع", "خطوات", "walk", "floors", "hallway"), "walk", "Natural irregular footsteps Foley"),
    (("وثيقة", "ورقة", "خطة", "براءة اختراع", "تقرير", "ملف", "مقال", "كتاب", "document", "patent", "paper", "plan"), "paper", "Crisp archival paper Foley"),
    (("خطأ", "أخطاء", "404", "500", "403", "مشكلة", "انهيار", "عطل", "bug", "error", "crash", "fail", "glitch"), "error", "Dry non-tonal signal/static glitch"),
    (("مليار", "مليارات", "استحوذت", "صفقة", "انفجار", "انهيار", "خسر", "عرش", "تحوّل", "أطلقت", "milestone", "impact"), "impact", "Non-tonal low-frequency physical impact"),
    (("رجع بالزمن", "نرجع بالزمن", "بدأت عام", "الماضي", "التاريخ", "rewind", "backward", "history"), "rewind", "Analog tape/time transition texture"),
    (("اضغط", "رابط", "زر", "واجهة", "متصفح", "موقع", "تطبيق", "click", "button", "ui"), "click", "Crisp physical UI click Foley"),
    (("تصفح", "قائمة", "جدول", "تمرير", "مجموعة", "مجموعات", "scroll", "feed", "list"), "scroll", "Tactile scroll/list Foley"),
    (("أمان", "أمنية", "ممنوع", "حماية", "قفل", "جهاز", "هاتف", "تركيب", "يركّبوا", "lock", "hardware", "mount"), "lock", "Mechanical latch/hardware Foley"),
    (("تخيل", "تخيّل", "انتقال", "سريع", "ينتقل", "zoom", "transition", "reveal"), "transition", "Clean broadband air transition"),
]

SILENCE_EMPHASIS_CUES = (
    "فكر معي",
    "الدرس",
    "السؤال",
    "هل تصدق",
    "تتذكر",
    "الحقيقة",
    "ببساطة",
    "المهم",
    "الخلاصة",
    "ركّز",
    "توقف لحظة",
    "لكن هنا",
    "في لحظة",
)

# Format-level audio restraint profiles (NEVER forces cluttered audio!)
FORMAT_RESTRAINT: dict[str, dict[str, Any]] = {
    "code-tutorial": {
        "audienceExperience": "Focused technical learning — narration clarity is paramount; ultra-subtle workspace air, crisp authentic code/UI Foley only on real actions, generous clean silence during dense logic.",
        "ambienceVolume": 0.042,
        "sfxVolume": 0.16,
        "duckStrength": 0.58,
        "minCueGapSec": 4.2,
        "maxCuesPerMin": 6,
        "cueThreshold": 0.60,
        "silenceBias": 0.42,
        "preferredDefaultAmbience": "amb-office-airflow-soft",
    },
    "product-demo": {
        "audienceExperience": "Clear tactile product/UI showcase — crisp physical clicks/scrolls aligned to interface actions, minimal clean room air, clean voice-only pauses on feature explanations.",
        "ambienceVolume": 0.040,
        "sfxVolume": 0.18,
        "duckStrength": 0.55,
        "minCueGapSec": 3.4,
        "maxCuesPerMin": 8,
        "cueThreshold": 0.55,
        "silenceBias": 0.30,
        "preferredDefaultAmbience": "amb-room-quiet-studio",
    },
    "promotional-ad": {
        "audienceExperience": "Direct, persuasive commercial clarity — energetic airy transitions, tactile object cues, intentional brief silence before key offer/CTA so the message lands cleanly.",
        "ambienceVolume": 0.045,
        "sfxVolume": 0.21,
        "duckStrength": 0.55,
        "minCueGapSec": 2.8,
        "maxCuesPerMin": 9,
        "cueThreshold": 0.52,
        "silenceBias": 0.25,
        "preferredDefaultAmbience": "amb-room-quiet-studio",
    },
    "news-briefing": {
        "audienceExperience": "Crisp authoritative briefing — ultra-clean studio presence or silence, minimal restrained non-musical section transitions, zero distracting Foley.",
        "ambienceVolume": 0.032,
        "sfxVolume": 0.14,
        "duckStrength": 0.62,
        "minCueGapSec": 5.5,
        "maxCuesPerMin": 4,
        "cueThreshold": 0.66,
        "silenceBias": 0.55,
        "preferredDefaultAmbience": "amb-room-quiet-studio",
    },
    "comparative-review": {
        "audienceExperience": "Structured analytical comparison — clean neutral studio air, subtle tactile markers only at clear comparison turns, clean silence during reasoning.",
        "ambienceVolume": 0.038,
        "sfxVolume": 0.16,
        "duckStrength": 0.58,
        "minCueGapSec": 4.0,
        "maxCuesPerMin": 6,
        "cueThreshold": 0.58,
        "silenceBias": 0.38,
        "preferredDefaultAmbience": "amb-room-quiet-studio",
    },
    "analytical-essay": {
        "audienceExperience": "Contemplative intellectual depth — whisper-quiet natural air or pure silence on core arguments, rare organic physical textures only when truly evocative.",
        "ambienceVolume": 0.036,
        "sfxVolume": 0.14,
        "duckStrength": 0.62,
        "minCueGapSec": 5.5,
        "maxCuesPerMin": 4,
        "cueThreshold": 0.65,
        "silenceBias": 0.58,
        "preferredDefaultAmbience": "amb-room-quiet-studio",
    },
    "historical-documentary": {
        "audienceExperience": "Grounded real-world immersion — authentic setting ambience (campus, factory, server room, outdoor air), realistic physical Foley tied directly to events, intentional silence on pivotal realizations.",
        "ambienceVolume": 0.055,
        "sfxVolume": 0.22,
        "duckStrength": 0.52,
        "minCueGapSec": 3.0,
        "maxCuesPerMin": 9,
        "cueThreshold": 0.50,
        "silenceBias": 0.28,
        "preferredDefaultAmbience": "amb-office-airflow-soft",
    },
    "narrative-story": {
        "audienceExperience": "Immersive non-musical cinematic storytelling — living environmental beds with smooth scene crossfades, synchronized physical Foley & air sweeps, deliberate silence drops at emotional turns.",
        "ambienceVolume": 0.058,
        "sfxVolume": 0.23,
        "duckStrength": 0.50,
        "minCueGapSec": 2.8,
        "maxCuesPerMin": 10,
        "cueThreshold": 0.48,
        "silenceBias": 0.26,
        "preferredDefaultAmbience": "amb-wind-open-breeze",
    },
    "minimal-commentary": {
        "audienceExperience": "Pure direct voice-first clarity — primarily intentional silence or whisper-soft studio room air with almost zero sound effects.",
        "ambienceVolume": 0.028,
        "sfxVolume": 0.12,
        "duckStrength": 0.65,
        "minCueGapSec": 7.0,
        "maxCuesPerMin": 3,
        "cueThreshold": 0.72,
        "silenceBias": 0.70,
        "preferredDefaultAmbience": "amb-room-quiet-studio",
    },
}


def ensure_catalog() -> dict[str, Any]:
    if not CATALOG_PATH.exists():
        return build_library(force_regen=False)
    cat = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    sample_amb = PUBLIC_DIR / "sfx" / "adaptive-library" / "ambience" / "room-quiet-studio.wav"
    if not sample_amb.exists():
        return build_library(force_regen=False)
    return cat


def split_script_segments(text: str) -> list[str]:
    segs: list[str] = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        segs.append(line)
    if len(segs) == 1:
        parts = [p.strip() for p in re.split(r"(?<=[؟?!.])\s+", segs[0]) if p.strip()]
        if len(parts) > 1:
            return parts
    return segs or [text.strip()]


def strip_brand_false_matches(text: str) -> str:
    """Avoid matching 'كود' or 'code' inside brand name 'كوديرا'/'CODERA'."""
    return text.lower().replace("كوديرا", "brand_name").replace("codera", "brand_name")


def detect_video_format(full_text: str, storyboard: dict[str, Any] | None) -> tuple[str, dict[str, int]]:
    low = strip_brand_false_matches(full_text)
    scores: dict[str, int] = {}
    for fmt, kws in FORMAT_SIGNALS.items():
        scores[fmt] = sum(1 for kw in kws if kw in low)

    # Incorporate storyboard art direction hint if present (without forcing storytelling!)
    if storyboard:
        mode = str(storyboard.get("artDirection", {}).get("mode", "")).lower()
        if mode == "programming-explainer":
            scores["code-tutorial"] = scores.get("code-tutorial", 0) + 3
        elif mode == "ai-tool-tutorial":
            scores["product-demo"] = scores.get("product-demo", 0) + 3
        elif mode == "intro-promo":
            scores["promotional-ad"] = scores.get("promotional-ad", 0) + 2
        elif mode == "historical-tech":
            scores["historical-documentary"] = scores.get("historical-documentary", 0) + 2

    best_fmt, best_score = max(scores.items(), key=lambda kv: kv[1])
    if best_score == 0:
        return "minimal-commentary", scores
    return best_fmt, scores


def detect_mood_for_segment(seg_text: str) -> str:
    low = strip_brand_false_matches(seg_text)
    if any(k in low for k in ("المضحك", "طريف", "كذبة أبريل", "إبريق شاي", "يتفاجأ")):
        return "amused"
    if any(k in low for k in ("خطأ", "مشكلة", "انهيار", "خسر", "تخسر", "404", "500", "عطل", "سوداء", "ممنوع")):
        return "tense"
    if any(k in low for k in ("مليار", "أصبحت أول", "أطلقوا", "نجحوا", "استحوذت", "غيرت العالم", "إمبراطورية")):
        return "dramatic"
    if "?" in seg_text or "؟" in seg_text or any(k in low for k in ("تخيّل", "تخيل", "هل تصدق", "اكتشف", "بنكتشف")):
        return "curious"
    if any(k in low for k in ("الدرس", "فكر معي", "الخلاصة", "وراء كل تقنية", "تابع brand_name")):
        return "contemplative"
    if any(k in low for k in ("خطوة", "تثبيت", "كود", "دالة", "تستخدم", "تساعدك", "تتيح لك")):
        return "instructional"
    return "calm"


def detect_environments_for_text(text: str) -> list[tuple[str, int]]:
    low = strip_brand_false_matches(text)
    hits: list[tuple[str, int]] = []
    for env, kws in ENVIRONMENT_SIGNALS.items():
        c = sum(1 for kw in kws if kw in low)
        if c > 0:
            hits.append((env, c))
    hits.sort(key=lambda kv: (-kv[1], kv[0]))
    return hits


def detect_actions_for_text(text: str) -> list[tuple[str, str, int]]:
    low = strip_brand_false_matches(text)
    found: list[tuple[str, str, int]] = []
    for kws, action_tag, desc in ACTION_SIGNALS:
        c = sum(1 for kw in kws if kw in low)
        if c > 0:
            found.append((action_tag, desc, c))
    found.sort(key=lambda item: (-item[2], item[0]))
    return found


def build_timeline_segments(
    script_text: str,
    storyboard: dict[str, Any] | None,
    envelope: dict[str, Any] | None,
    duration_override: float | None,
) -> tuple[list[dict[str, Any]], float]:
    """Produce timestamped segments from storyboard, envelope, or natural Arabic speech-rate estimate."""
    if storyboard and storyboard.get("scenes"):
        scenes = storyboard["scenes"]
        out = []
        max_end = 0.0
        for idx, sc in enumerate(scenes):
            st = float(sc.get("startSec", sc.get("start", 0.0)))
            en = float(sc.get("endSec", sc.get("end", st + 4.0)))
            max_end = max(max_end, en)
            txt = sc.get("narration") or sc.get("text") or sc.get("summary") or ""
            vis = " ".join(
                str(x)
                for x in [
                    sc.get("visualConcept", ""),
                    sc.get("motionTechnique", ""),
                    sc.get("environment", ""),
                    sc.get("transition", ""),
                ]
                if x
            )
            out.append({"index": idx + 1, "startSec": round(st, 2), "endSec": round(en, 2), "text": txt, "visualContext": vis})
        total_dur = duration_override or (envelope.get("durationSec") if envelope else None) or max_end
        return out, round(float(total_dur), 2)

    lines = split_script_segments(script_text)
    word_counts = [max(3, len(l.split())) for l in lines]
    total_words = sum(word_counts)

    if duration_override:
        total_dur = duration_override
    elif envelope and envelope.get("durationSec"):
        total_dur = float(envelope["durationSec"])
    else:
        # Natural Yemeni Arabic storytelling / explainer pacing (~2.15 words/sec)
        total_dur = max(12.0, total_words / 2.15)

    out = []
    cur = 0.0
    for idx, (line, wc) in enumerate(zip(lines, word_counts)):
        seg_dur = total_dur * (wc / total_words)
        end = total_dur if idx == len(lines) - 1 else cur + seg_dur
        out.append({"index": idx + 1, "startSec": round(cur, 2), "endSec": round(end, 2), "text": line, "visualContext": ""})
        cur = end
    return out, round(total_dur, 2)


def select_best_asset(
    catalog_assets: list[dict[str, Any]],
    category: str,
    target_tags: list[str],
    mood: str,
    slug_seed: int,
    used_in_video: dict[str, int],
    cross_video_counts: dict[str, int],
    recent_project_assets: set[str],
) -> tuple[dict[str, Any] | None, float]:
    """Score compliant non-musical assets with anti-repetition freshness and semantic relevance."""
    candidates = [a for a in catalog_assets if a.get("category") == category and a.get("compliance") == "PASS"]
    if not candidates:
        return None, 0.0

    best_asset = None
    best_score = -999.0

    for asset in candidates:
        asset_tags = set(asset.get("environments", [])) | set(asset.get("actions", []))
        asset_moods = set(asset.get("moods", []))

        tag_matches = sum(1 for t in target_tags if t in asset_tags)
        sem_score = min(1.0, tag_matches * 0.45) if target_tags else 0.30
        mood_score = 0.28 if mood in asset_moods else 0.06

        # Strict anti-repetition penalty within same video & across recent videos
        aid = asset["id"]
        intra_penalty = used_in_video.get(aid, 0) * 0.62
        recent_penalty = 0.24 if aid in recent_project_assets else 0.0
        global_penalty = min(0.25, cross_video_counts.get(aid, 0) * 0.06)

        # Deterministic tiny tie-breaker per project slug so different videos explore diverse sounds
        h = int(hashlib.md5(f"{slug_seed}:{aid}".encode("utf-8")).hexdigest()[:6], 16) / 0xFFFFFF
        score = sem_score + mood_score + h * 0.08 - intra_penalty - recent_penalty - global_penalty

        if score > best_score:
            best_score = score
            best_asset = asset

    return best_asset, round(best_score, 3)


def snap_to_valley(target_sec: float, breath_valleys: list[dict[str, Any]], max_shift: float = 0.55) -> float:
    """Snap a transition/cue gently toward a nearby narration breath valley for cleaner clarity."""
    best = target_sec
    best_dist = max_shift
    for v in breath_valleys:
        mid = float(v.get("midSec", -999))
        d = abs(mid - target_sec)
        if d < best_dist:
            best_dist = d
            best = mid
    return round(max(0.0, best), 2)


def generate_sound_design(
    slug: str,
    script_text: str,
    storyboard: dict[str, Any] | None = None,
    envelope: dict[str, Any] | None = None,
    duration_override: float | None = None,
    fps: int = 60,
) -> dict[str, Any]:
    catalog = ensure_catalog()
    assets = catalog.get("assets", [])
    registry = load_registry()
    cross_counts: dict[str, int] = registry.get("assetUsageCounts", {})

    # Collect assets used in the 3 most recent OTHER projects for cross-video anti-repetition
    recent_projects = sorted(
        [(k, v) for k, v in registry.get("projects", {}).items() if k != slug],
        key=lambda kv: kv[1].get("registeredAt", ""),
        reverse=True,
    )[:3]
    recent_asset_ids: set[str] = set()
    for _, pdata in recent_projects:
        recent_asset_ids.update(pdata.get("assetIds", []))

    slug_seed = int(hashlib.sha256(slug.encode("utf-8")).hexdigest()[:8], 16)
    detected_format, format_scores = detect_video_format(script_text, storyboard)
    profile = FORMAT_RESTRAINT.get(detected_format, FORMAT_RESTRAINT["minimal-commentary"])
    segments, total_dur = build_timeline_segments(script_text, storyboard, envelope, duration_override)
    breath_valleys = (envelope or {}).get("breathValleys", [])

    words = len(script_text.split())
    wpm = round((words / max(total_dur, 1.0)) * 60.0, 1)
    pacing = "brisk" if wpm >= 145 else ("measured" if wpm <= 112 else "balanced")

    # 1. Independently evaluate every scene for ambience vs intentional silence + organic SFX cues
    used_in_video: dict[str, int] = {}
    scene_decisions: list[dict[str, Any]] = []
    raw_ambience_blocks: list[dict[str, Any]] = []
    silence_zones: list[dict[str, Any]] = []
    cues: list[dict[str, Any]] = []

    max_cues = max(2, int(math.ceil((total_dur / 60.0) * profile["maxCuesPerMin"])))
    last_cue_sec = -999.0

    for idx, seg in enumerate(segments):
        combined = f"{seg['text']} {seg.get('visualContext', '')}".strip()
        mood = detect_mood_for_segment(seg["text"])
        envs = detect_environments_for_text(combined)
        actions = detect_actions_for_text(combined)

        # Decide whether this scene is best served by INTENTIONAL SILENCE (no ambience)
        has_silence_cue = any(k in seg["text"] for k in SILENCE_EMPHASIS_CUES)
        is_minimal_no_env = len(envs) == 0 and profile["silenceBias"] >= 0.45
        is_last_cta = idx == len(segments) - 1 and any(k in seg["text"] for k in ("تابع كوديرا", "راسلنا", "اشترك"))
        wants_silence = (
            (has_silence_cue and idx > 0 and not is_last_cta)
            or (is_minimal_no_env and idx % 2 == 1)
            or (detected_format == "minimal-commentary" and len(envs) == 0)
        )

        # Choose ambience bed OR intentional silence
        if wants_silence:
            amb_choice = {
                "mode": "silence",
                "assetId": None,
                "src": "silence",
                "reason": "Intentional silence selected to give narration maximum clarity and dramatic focus.",
            }
            silence_zones.append(
                {
                    "id": f"silence-{seg['index']:02d}",
                    "startSec": seg["startSec"],
                    "endSec": seg["endSec"],
                    "fadeOutSec": 0.45,
                    "fadeInSec": 0.55,
                    "reason": amb_choice["reason"],
                }
            )
            raw_ambience_blocks.append(
                {
                    "startSec": seg["startSec"],
                    "endSec": seg["endSec"],
                    "mode": "silence",
                    "assetId": None,
                    "src": "silence",
                    "environment": "silence",
                }
            )
        else:
            env_tags = [e for e, _ in envs[:2]]
            if not env_tags:
                # Subtle clean room presence when no explicit setting is named
                env_tags = ["studio", "office"] if detected_format in ("code-tutorial", "product-demo", "news-briefing") else ["studio"]

            amb_asset, amb_score = select_best_asset(
                assets,
                category="ambience",
                target_tags=env_tags,
                mood=mood,
                slug_seed=slug_seed,
                used_in_video={},  # Ambience continuity across matching scenes is desirable
                cross_video_counts=cross_counts,
                recent_project_assets=recent_asset_ids,
            )

            # Policy rule: when uncertain or non-compliant -> fallback to silence
            if amb_asset is None or amb_score < 0.20:
                amb_choice = {
                    "mode": "silence",
                    "assetId": None,
                    "src": "silence",
                    "reason": "No high-confidence natural ambience matched; defaulting to silence per strict audio policy.",
                }
                silence_zones.append(
                    {
                        "id": f"silence-{seg['index']:02d}",
                        "startSec": seg["startSec"],
                        "endSec": seg["endSec"],
                        "fadeOutSec": 0.45,
                        "fadeInSec": 0.55,
                        "reason": amb_choice["reason"],
                    }
                )
                raw_ambience_blocks.append(
                    {"startSec": seg["startSec"], "endSec": seg["endSec"], "mode": "silence", "assetId": None, "src": "silence", "environment": "silence"}
                )
            else:
                amb_choice = {
                    "mode": "ambience",
                    "assetId": amb_asset["id"],
                    "src": amb_asset["src"],
                    "environment": env_tags[0],
                    "description": amb_asset["description"],
                    "reason": f"Selected natural non-musical ambience ({amb_asset['id']}) matching detected setting {env_tags} and mood '{mood}'.",
                }
                raw_ambience_blocks.append(
                    {
                        "startSec": seg["startSec"],
                        "endSec": seg["endSec"],
                        "mode": "ambience",
                        "assetId": amb_asset["id"],
                        "src": amb_asset["src"],
                        "environment": env_tags[0],
                        "description": amb_asset["description"],
                    }
                )

        # Decide whether a Foley or non-musical cinematic cue genuinely adds value here
        chosen_cues_for_scene: list[dict[str, Any]] = []
        cue_start = snap_to_valley(seg["startSec"] + 0.15, breath_valleys) if idx > 0 else round(seg["startSec"] + 0.12, 2)

        if (
            not wants_silence
            and len(cues) < max_cues
            and (cue_start - last_cue_sec) >= profile["minCueGapSec"]
            and actions
        ):
            top_action, action_desc, action_hits = actions[0]
            # Prefer physical Foley first; use non-musical cinematic effects for transitions/impacts/errors
            preferred_cat = (
                "cinematic"
                if top_action in ("transition", "impact", "error", "rewind")
                else "foley"
            )
            sfx_asset, sfx_score = select_best_asset(
                assets,
                category=preferred_cat,
                target_tags=[top_action],
                mood=mood,
                slug_seed=slug_seed + seg["index"] * 17,
                used_in_video=used_in_video,
                cross_video_counts=cross_counts,
                recent_project_assets=recent_asset_ids,
            )
            # Boost confidence if multiple direct action keywords matched
            confidence = round(min(1.0, sfx_score + (0.14 if action_hits >= 2 else 0.06)), 3)

            if sfx_asset and confidence >= profile["cueThreshold"]:
                # Double-check live non-musical compliance before accepting!
                full_audio = PUBLIC_DIR / sfx_asset["src"]
                comp = analyze_non_musical_compliance(full_audio, category_hint=sfx_asset["category"])
                if comp["compliant"]:
                    dur_sec = min(float(sfx_asset.get("durationSec", 1.2)), max(0.35, seg["endSec"] - seg["startSec"]))
                    vol = round(
                        profile["sfxVolume"] * (0.85 if sfx_asset["intensity"] == "subtle" else 1.0),
                        3,
                    )
                    cue_obj = {
                        "id": f"cue-{seg['index']:02d}-{top_action}",
                        "sceneIndex": seg["index"],
                        "sec": cue_start,
                        "frame": int(round(cue_start * fps)),
                        "durationSec": round(dur_sec, 2),
                        "durationFrames": max(6, int(round(dur_sec * fps))),
                        "assetId": sfx_asset["id"],
                        "src": sfx_asset["src"],
                        "category": sfx_asset["category"],
                        "volume": vol,
                        "fadeInFrames": 3 if dur_sec < 1.0 else 8,
                        "fadeOutFrames": 8 if dur_sec < 1.0 else 16,
                        "duckStrength": round(min(0.65, profile["duckStrength"] * 0.65), 2),
                        "confidence": confidence,
                        "reason": f"{action_desc} — synced to scene #{seg['index']} ({top_action}, mood={mood}).",
                    }
                    cues.append(cue_obj)
                    chosen_cues_for_scene.append(cue_obj)
                    used_in_video[sfx_asset["id"]] = used_in_video.get(sfx_asset["id"], 0) + 1
                    last_cue_sec = cue_start

        scene_decisions.append(
            {
                "sceneIndex": seg["index"],
                "startSec": seg["startSec"],
                "endSec": seg["endSec"],
                "excerpt": seg["text"][:96],
                "mood": mood,
                "detectedEnvironments": [e for e, _ in envs],
                "detectedActions": [a for a, _, _ in actions],
                "ambienceDecision": amb_choice,
                "cuesCount": len(chosen_cues_for_scene),
                "cueIds": [c["id"] for c in chosen_cues_for_scene],
            }
        )

    # 2. Merge contiguous identical ambience blocks into smooth crossfaded layers
    ambience_layers: list[dict[str, Any]] = []
    for blk in raw_ambience_blocks:
        if blk["mode"] == "silence":
            continue
        if (
            ambience_layers
            and ambience_layers[-1]["assetId"] == blk["assetId"]
            and abs(ambience_layers[-1]["endSec"] - blk["startSec"]) <= 0.15
        ):
            ambience_layers[-1]["endSec"] = blk["endSec"]
            ambience_layers[-1]["endFrame"] = int(round(blk["endSec"] * fps))
        else:
            layer_idx = len(ambience_layers) + 1
            ambience_layers.append(
                {
                    "id": f"amb-layer-{layer_idx:02d}",
                    "mode": "ambience",
                    "assetId": blk["assetId"],
                    "src": blk["src"],
                    "environment": blk["environment"],
                    "description": blk.get("description", ""),
                    "startSec": blk["startSec"],
                    "endSec": blk["endSec"],
                    "startFrame": int(round(blk["startSec"] * fps)),
                    "endFrame": int(round(blk["endSec"] * fps)),
                    "baseVolume": profile["ambienceVolume"],
                    "duckStrength": profile["duckStrength"],
                    "fadeInSec": 0.85,
                    "fadeOutSec": 1.05,
                }
            )

    plan: dict[str, Any] = {
        "schemaVersion": "1.0",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "slug": slug,
        "fps": fps,
        "durationSec": total_dur,
        "policy": {
            "strictNonMusical": True,
            "musicalInstrumentsAllowed": False,
            "instrumentalMusicAllowed": False,
            "musicalBeatsAllowed": False,
            "fallbackOnUncertainty": "natural-ambience-or-silence",
            "voicePriorityDucking": True,
            "targetMasterLufs": -14.5,
            "truePeakDbfs": -1.5,
        },
        "analysis": {
            "detectedFormat": detected_format,
            "formatScores": format_scores,
            "audienceExperience": profile["audienceExperience"],
            "pacing": pacing,
            "estimatedWpm": wpm,
            "sceneCount": len(segments),
            "ambienceLayerCount": len(ambience_layers),
            "sfxCueCount": len(cues),
            "intentionalSilenceZoneCount": len(silence_zones),
            "uniqueAssetsUsed": len(
                set([a["assetId"] for a in ambience_layers if a.get("assetId")] + [c["assetId"] for c in cues])
            ),
        },
        "ambienceLayers": ambience_layers,
        "silenceZones": silence_zones,
        "cues": cues,
        "sceneDecisions": scene_decisions,
    }
    return plan


def render_sound_design_markdown(plan: dict[str, Any]) -> str:
    a = plan["analysis"]
    lines = [
        f"# Adaptive Non-Musical Sound Design — `{plan['slug']}`",
        "",
        "## Independent Content Analysis",
        f"- **Detected Video Format:** `{a['detectedFormat']}`",
        f"- **Intended Audience Experience:** {a['audienceExperience']}",
        f"- **Pacing:** `{a['pacing']}` (~{a['estimatedWpm']} WPM) | **Duration:** `{plan['durationSec']}s` @ `{plan['fps']} fps`",
        f"- **Layers Summary:** `{a['ambienceLayerCount']}` natural ambience bed(s) | `{a['sfxCueCount']}` Foley/non-musical SFX cue(s) | `{a['intentionalSilenceZoneCount']}` intentional silence zone(s) | `{a['uniqueAssetsUsed']}` unique verified non-musical assets",
        "- **Strict Compliance:** Zero musical instruments, zero instrumental music, zero musical beats/melodies, automatic voice-priority ducking enabled.",
        "",
        "## Ambience Beds (Smooth Crossfades + Auto-Ducking)",
    ]
    if not plan["ambienceLayers"]:
        lines.append("- *Pure intentional silence across entire timeline (voice-first minimal design).*")
    else:
        for lyr in plan["ambienceLayers"]:
            lines.append(
                f"- `{lyr['id']}` (`{lyr['startSec']}s → {lyr['endSec']}s`): **`{lyr['assetId']}`** "
                f"(`{lyr['src']}`) — {lyr['description']} | vol `{lyr['baseVolume']}`, duck `{lyr['duckStrength']}`"
            )

    lines.extend(["", "## Intentional Silence Zones"])
    if not plan["silenceZones"]:
        lines.append("- *None required for this video's pacing.*")
    else:
        for sz in plan["silenceZones"]:
            lines.append(f"- `{sz['id']}` (`{sz['startSec']}s → {sz['endSec']}s`): {sz['reason']}")

    lines.extend(["", "## Synchronized Non-Musical Foley & Cinematic Cues"])
    if not plan["cues"]:
        lines.append("- *No forced SFX cues — voice and natural ambience/silence carry the full experience.*")
    else:
        for c in plan["cues"]:
            lines.append(
                f"- `{c['sec']}s` (frame `{c['frame']}`): **`{c['assetId']}`** (`{c['category']}`, vol `{c['volume']}`, "
                f"dur `{c['durationSec']}s`) — {c['reason']}"
            )

    lines.extend(["", "## Per-Scene Independent Audio Decisions"])
    for sd in plan["sceneDecisions"]:
        amb_desc = (
            "INTENTIONAL SILENCE"
            if sd["ambienceDecision"]["mode"] == "silence"
            else f"`{sd['ambienceDecision']['assetId']}`"
        )
        cues_desc = ", ".join(f"`{cid}`" for cid in sd["cueIds"]) if sd["cueIds"] else "none (restraint)"
        lines.append(
            f"- **Scene {sd['sceneIndex']}** (`{sd['startSec']}s–{sd['endSec']}s`, mood `{sd['mood']}`): "
            f"Ambience: {amb_desc} | Cues: {cues_desc} — *\"{sd['excerpt']}\"*"
        )
    return "\n".join(lines) + "\n"


def load_stereo_48k(path: Path) -> np.ndarray:
    """Decode any audio file cleanly to float32 stereo [N, 2] @ 48kHz."""
    proc = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(path),
            "-ar",
            str(SR),
            "-ac",
            "2",
            "-f",
            "s16le",
            "pipe:1",
        ],
        capture_output=True,
        check=True,
    )
    arr = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    if arr.size % 2 != 0:
        arr = arr[:-1]
    return arr.reshape(-1, 2)


def compute_voice_duck_curve(voice_stereo: np.ndarray, total_samples: int) -> np.ndarray:
    """Compute smooth 0..1 voice-activity sidechain envelope (45ms lookahead attack, 280ms release)."""
    mono = np.mean(np.abs(voice_stereo), axis=1)
    if mono.size < total_samples:
        mono = np.pad(mono, (0, total_samples - mono.size))
    else:
        mono = mono[:total_samples]

    hop = 480  # 10ms frames @ 48kHz
    n_frames = max(1, total_samples // hop)
    frames = mono[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    peak_ref = max(float(np.percentile(rms, 95)), 0.02)
    norm_rms = np.clip(rms / peak_ref, 0.0, 1.0)

    # Smooth attack/release envelope follower + 30ms lookahead
    env = np.zeros(n_frames, dtype=np.float32)
    attack = 0.45   # fast smooth dip when voice starts (~25-45ms)
    release = 0.045 # gentle natural recovery (~250-300ms)
    cur = 0.0
    for i in range(n_frames):
        target = float(norm_rms[min(n_frames - 1, i + 3)])  # 30ms lookahead
        coeff = attack if target > cur else release
        cur += coeff * (target - cur)
        env[i] = cur

    # Linearly upsample back to 48kHz sample precision
    x_old = np.linspace(0.0, 1.0, n_frames, dtype=np.float32)
    x_new = np.linspace(0.0, 1.0, total_samples, dtype=np.float32)
    return np.interp(x_new, x_old, env).astype(np.float32)


def raised_cosine_window(n: int, fi: int, fo: int) -> np.ndarray:
    w = np.ones(n, dtype=np.float32)
    fi = min(max(0, fi), n // 3)
    fo = min(max(0, fo), n // 2)
    if fi > 1:
        w[:fi] *= 0.5 - 0.5 * np.cos(np.linspace(0.0, np.pi, fi, dtype=np.float32))
    if fo > 1:
        w[-fo:] *= 0.5 + 0.5 * np.cos(np.linspace(0.0, np.pi, fo, dtype=np.float32))
    return w


def render_adaptive_mix(
    plan: dict[str, Any],
    voice_path: Path | None,
    soundscape_out: Path,
    preview_mix_out: Path | None = None,
) -> dict[str, Any]:
    """Render click-free, voice-ducked adaptive soundscape stem + optional voice+soundscape audition mix."""
    voice_stereo = load_stereo_48k(voice_path) if (voice_path and voice_path.exists()) else None
    dur_sec = max(
        float(plan["durationSec"]),
        (voice_stereo.shape[0] / SR) if voice_stereo is not None else 0.0,
    )
    total_samples = int(math.ceil(dur_sec * SR))
    duck_curve = (
        compute_voice_duck_curve(voice_stereo, total_samples)
        if voice_stereo is not None
        else np.zeros(total_samples, dtype=np.float32)
    )

    amb_mix = np.zeros((total_samples, 2), dtype=np.float32)
    sfx_mix = np.zeros((total_samples, 2), dtype=np.float32)

    # 1. Layer natural ambience beds with seamless looping, smooth fades, and voice ducking
    for lyr in plan.get("ambienceLayers", []):
        if lyr.get("mode") == "silence":
            continue
        asset_path = PUBLIC_DIR / lyr["src"]
        if not asset_path.exists():
            continue
        src = load_stereo_48k(asset_path)
        s0 = max(0, int(round(float(lyr["startSec"]) * SR)))
        s1 = min(total_samples, int(round(float(lyr["endSec"]) * SR)))
        seg_len = s1 - s0
        if seg_len < 100:
            continue

        # Seamless loop with 0.5s crossfade if ambience bed is shorter than segment
        if src.shape[0] >= seg_len:
            tiled = src[:seg_len].copy()
        else:
            xf = min(int(0.5 * SR), src.shape[0] // 4)
            step = max(1, src.shape[0] - xf)
            tiled = np.zeros((seg_len, 2), dtype=np.float32)
            pos = 0
            while pos < seg_len:
                chunk = src[: min(src.shape[0], seg_len - pos)].copy()
                if pos > 0 and xf > 1 and chunk.shape[0] > xf:
                    fade_in = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, xf, dtype=np.float32)))[:, None]
                    chunk[:xf] *= fade_in
                    tiled[pos : pos + xf] *= (1.0 - fade_in)
                tiled[pos : pos + chunk.shape[0]] += chunk
                pos += step

        win = raised_cosine_window(
            seg_len,
            int(float(lyr.get("fadeInSec", 0.85)) * SR),
            int(float(lyr.get("fadeOutSec", 1.05)) * SR),
        )
        duck_strength = float(lyr.get("duckStrength", 0.55))
        duck_gain = 1.0 - duck_curve[s0:s1] * duck_strength
        gain = (float(lyr.get("baseVolume", 0.045)) * win * duck_gain)[:, None]
        amb_mix[s0:s1] += tiled * gain

    # 2. Carve out intentional silence zones smoothly on ambience layer
    for sz in plan.get("silenceZones", []):
        s0 = max(0, int(round(float(sz["startSec"]) * SR)))
        s1 = min(total_samples, int(round(float(sz["endSec"]) * SR)))
        if s1 - s0 < 100:
            continue
        fo = min(int(float(sz.get("fadeOutSec", 0.45)) * SR), (s1 - s0) // 3)
        fi = min(int(float(sz.get("fadeInSec", 0.55)) * SR), (s1 - s0) // 3)
        mask = np.zeros(s1 - s0, dtype=np.float32)
        if fo > 1:
            mask[:fo] = 0.5 + 0.5 * np.cos(np.linspace(0.0, np.pi, fo, dtype=np.float32))
        if fi > 1:
            mask[-fi:] = 0.5 - 0.5 * np.cos(np.linspace(0.0, np.pi, fi, dtype=np.float32))
        amb_mix[s0:s1] *= mask[:, None]

    # 3. Mix synchronized Foley & non-musical cinematic cues with click-free fades & voice ducking
    for cue in plan.get("cues", []):
        asset_path = PUBLIC_DIR / cue["src"]
        if not asset_path.exists():
            continue
        src = load_stereo_48k(asset_path)
        s0 = max(0, int(round(float(cue["sec"]) * SR)))
        max_len = min(src.shape[0], int(round(float(cue.get("durationSec", src.shape[0] / SR)) * SR)), total_samples - s0)
        if max_len < 64:
            continue
        fps = float(plan.get("fps", 60))
        fi = int(round((float(cue.get("fadeInFrames", 3)) / fps) * SR))
        fo = int(round((float(cue.get("fadeOutFrames", 8)) / fps) * SR))
        win = raised_cosine_window(max_len, fi, fo)
        duck_strength = float(cue.get("duckStrength", 0.32))
        duck_gain = 1.0 - duck_curve[s0 : s0 + max_len] * duck_strength
        gain = (float(cue.get("volume", 0.18)) * win * duck_gain)[:, None]
        sfx_mix[s0 : s0 + max_len] += src[:max_len] * gain

    soundscape = np.clip(amb_mix + sfx_mix, -0.89, 0.89)
    write_stereo_wav(soundscape_out, soundscape[:, 0], soundscape[:, 1], sr=SR)

    # Post-mix non-musical compliance audit on the rendered soundscape stem!
    stem_audit = analyze_non_musical_compliance(soundscape_out, category_hint="ambience")

    # Measure soundscape vs voice clarity SNR
    bed_rms = float(np.sqrt(np.mean(soundscape**2)))
    bed_db = round(20.0 * math.log10(max(bed_rms, 1e-6)), 1)
    bed_peak_db = round(20.0 * math.log10(max(float(np.max(np.abs(soundscape))), 1e-6)), 1)
    voice_snr_db = None

    if preview_mix_out and voice_stereo is not None:
        v_pad = np.zeros((total_samples, 2), dtype=np.float32)
        v_len = min(voice_stereo.shape[0], total_samples)
        v_pad[:v_len] = voice_stereo[:v_len]
        v_rms = float(np.sqrt(np.mean(v_pad**2)))
        v_db = 20.0 * math.log10(max(v_rms, 1e-6))
        voice_snr_db = round(v_db - bed_db, 1)

        combined = np.clip(v_pad + soundscape, -0.95, 0.95)
        tmp_mix = preview_mix_out.with_suffix(".tmp.wav")
        write_stereo_wav(tmp_mix, combined[:, 0], combined[:, 1], sr=SR)
        try:
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(tmp_mix),
                    "-af",
                    "loudnorm=I=-14.5:TP=-1.5:LRA=9",
                    "-ar",
                    str(SR),
                    "-ac",
                    "2",
                    "-c:a",
                    "pcm_s16le",
                    str(preview_mix_out),
                ],
                check=True,
            )
        finally:
            tmp_mix.unlink(missing_ok=True)

    return {
        "soundscapeWav": str(soundscape_out),
        "previewMixWav": str(preview_mix_out) if (preview_mix_out and preview_mix_out.exists()) else None,
        "durationSec": round(dur_sec, 2),
        "soundscapeRmsDb": bed_db,
        "soundscapePeakDb": bed_peak_db,
        "voiceToSoundscapeSnrDb": voice_snr_db,
        "stemCompliance": stem_audit["verdict"],
        "stemCompliant": stem_audit["compliant"],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Intelligent Adaptive Non-Musical Sound Design Engine")
    parser.add_argument("--slug", help="Project slug")
    parser.add_argument("--file", help="Path to UTF-8 script text file")
    parser.add_argument("--text", help="Direct script text")
    parser.add_argument("--storyboard", help="Optional path to storyboard.json (auto-detected if under project dir)")
    parser.add_argument("--envelope", help="Optional path to audioEnvelope.json (auto-detected if under project dir)")
    parser.add_argument("--voice", help="Optional narration WAV path for voice-priority auto-ducking mix")
    parser.add_argument("--duration", type=float, default=None, help="Optional explicit duration in seconds")
    parser.add_argument("--fps", type=int, default=60, help="Composition FPS (default 60)")
    parser.add_argument("--out-dir", help="Optional output directory (defaults to remotion/src/projects/<slug>)")
    parser.add_argument("--render-mix", action="store_true", help="Render voice-ducked adaptive-soundscape.wav")
    parser.add_argument("--preview-mix", help="Optional path to write full mastered voice+soundscape audition WAV")
    parser.add_argument("--register", action="store_true", help="Register used sounds in .sound-asset-registry.json")
    parser.add_argument("--audit", help="Audit an existing project's soundDesign.json for strict non-musical compliance")
    parser.add_argument("--json", action="store_true", help="Print JSON summary")
    args = parser.parse_args()

    if args.audit:
        plan_path = REMOTION_ROOT / "src" / "projects" / args.audit / "soundDesign.json"
        if not plan_path.exists():
            print(json.dumps({"passed": True, "skipped": True, "reason": "No soundDesign.json present."}))
            return 0
        report = audit_sound_plan(plan_path)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["passed"] else 1

    if not args.slug:
        print("Error: --slug is required.", file=sys.stderr)
        return 2

    if args.file:
        script_text = Path(args.file).read_text(encoding="utf-8").strip()
    elif args.text:
        script_text = args.text.strip()
    else:
        print("Error: Provide --file or --text.", file=sys.stderr)
        return 2

    proj_dir = Path(args.out_dir) if args.out_dir else (REMOTION_ROOT / "src" / "projects" / args.slug)
    proj_dir.mkdir(parents=True, exist_ok=True)

    sb_path = Path(args.storyboard) if args.storyboard else (proj_dir / "storyboard.json")
    storyboard = json.loads(sb_path.read_text(encoding="utf-8")) if sb_path.exists() else None

    env_path = Path(args.envelope) if args.envelope else (proj_dir / "audioEnvelope.json")
    envelope = json.loads(env_path.read_text(encoding="utf-8")) if env_path.exists() else None

    plan = generate_sound_design(
        slug=args.slug,
        script_text=script_text,
        storyboard=storyboard,
        envelope=envelope,
        duration_override=args.duration,
        fps=args.fps,
    )

    plan_json_path = proj_dir / "soundDesign.json"
    plan_md_path = proj_dir / "soundDesign.md"
    plan_json_path.write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")
    plan_md_path.write_text(render_sound_design_markdown(plan), encoding="utf-8")

    # Mandatory pre-mix compliance audit on plan
    audit_res = audit_sound_plan(plan_json_path)
    if not audit_res["passed"]:
        print(f"ERROR: Sound design plan failed strict non-musical audit: {audit_res['issues']}", file=sys.stderr)
        return 1

    mix_info = None
    if args.render_mix:
        voice_p = Path(args.voice) if args.voice else (PUBLIC_DIR / "inputs" / args.slug / "voiceover.wav")
        if not voice_p.exists():
            voice_p = None
        stem_out = (
            Path(args.out_dir) / "adaptive-soundscape.wav"
            if args.out_dir
            else (PUBLIC_DIR / "inputs" / args.slug / "sfx" / "adaptive-soundscape.wav")
        )
        preview_out = Path(args.preview_mix) if args.preview_mix else None
        mix_info = render_adaptive_mix(plan, voice_p, stem_out, preview_out)
        if not mix_info["stemCompliant"]:
            print(f"ERROR: Rendered soundscape stem failed non-musical compliance: {mix_info}", file=sys.stderr)
            return 1

    if args.register:
        register_project_sounds(args.slug, plan_json_path)

    summary = {
        "slug": args.slug,
        "planJson": str(plan_json_path),
        "planMd": str(plan_md_path),
        "analysis": plan["analysis"],
        "complianceAudit": audit_res,
        "mix": mix_info,
    }
    if args.json:
        print(json.dumps(summary, indent=2, ensure_ascii=False))
    else:
        a = plan["analysis"]
        print(
            f"[Adaptive Sound Design] {args.slug} | format={a['detectedFormat']} | pacing={a['pacing']} | "
            f"ambience={a['ambienceLayerCount']} | cues={a['sfxCueCount']} | silenceZones={a['intentionalSilenceZoneCount']} | "
            f"compliance=PASS"
        )
        if mix_info:
            print(
                f"[Adaptive Mix] stem={mix_info['soundscapeWav']} | rms={mix_info['soundscapeRmsDb']} dB | "
                f"peak={mix_info['soundscapePeakDb']} dB | voiceSNR={mix_info['voiceToSoundscapeSnrDb']} dB | "
                f"stemCompliance={mix_info['stemCompliance']}"
            )
    return 0


if __name__ == "__main__":
    sys.exit(main())
