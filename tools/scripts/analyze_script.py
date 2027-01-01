#!/usr/bin/env python3
"""
CODERA Studio v4.0 — Intelligent Script Analyzer & Content-Adaptive Storyboard Planner

Analyzes any Arabic/English narration script sentence-by-sentence and produces:
  1. Content-Adaptive Art Direction classification:
     - historical-tech      (historical maps, timelines, archival docs, realistic objects — zero cartoon characters)
     - programming-explainer (animated code, algorithms, data structures, technical diagrams)
     - ai-tool-tutorial     (official logos, authentic captured UIs, cursor workflows)
     - intro-promo          (100% original cinematic motion graphics — zero recycled assets)
     - tech-concept         (visual metaphors, exploded 3D assemblies, shape morphing, kinetic flows)
  2. Timestamped 2–4s visual beats with unique non-repeating motion-graphics techniques,
     camera angles, visual depth, and zero-cartoon-character enforcement.
  3. Cross-project anti-repetition verification against existing projects in `remotion/src/projects/`.
  4. Machine-readable `storyboard.json` + human-readable `storyboard.md`.

Usage:
  python3 tools/scripts/analyze_script.py --slug <slug> --file <script.txt> [--out-dir <dir>] [--envelope <audioEnvelope.json>]
  python3 tools/scripts/analyze_script.py --slug <slug> --text "<النص>" --dry-run
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[2]
PROJECTS_DIR = REPO_ROOT / "remotion" / "src" / "projects"

# Known platforms/tools for automatic authentic-capture planning
KNOWN_PLATFORMS: dict[str, str] = {
    "github": "https://github.com/",
    "google antigravity": "https://antigravity.google/",
    "antigravity": "https://antigravity.google/",
    "microsoft": "https://www.microsoft.com/",
    "chatgpt": "https://chatgpt.com/",
    "openai": "https://openai.com/",
    "gemini": "https://gemini.google.com/",
    "claude": "https://claude.ai/",
    "cursor": "https://cursor.com/",
    "coderabbit": "https://www.coderabbit.ai/",
    "roo code": "https://github.com/RooCodeInc/Roo-Code",
    "get shit done": "https://opengsd.net/",
    "ralph loop": "https://github.com/abhishekbhakat/ralph-loop-for-antigravity",
    "vs code": "https://code.visualstudio.com/",
    "docker": "https://www.docker.com/",
    "kubernetes": "https://kubernetes.io/",
    "python": "https://www.python.org/",
    "react": "https://react.dev/",
    "next.js": "https://nextjs.org/",
    "linux": "https://www.kernel.org/",
    "git": "https://git-scm.com/",
    "openrouter": "https://openrouter.ai/",
    "figma": "https://www.figma.com/",
    "vercel": "https://vercel.com/",
    "supabase": "https://supabase.com/",
    "chrome": "https://www.google.com/chrome/",
    "google": "https://about.google/",
}

DIRECTION_SIGNALS: dict[str, list[str]] = {
    "intro-promo": [
        "سلسلة جديدة", "حكايات كوديرا", "لمدة ثلاثين يوم", "ثلاثين يوم", "ثلاثين قصة",
        "قرّرنا نبدأ", "قررنا نبدأ", "تبدأ من اليوم", "إعلان تشويقي", "قريباً", "موسم جديد",
        "كل يوم بنحكي", "فعّل الإشعارات", "لا تفوتك", "تابع كوديرا",
    ],
    "historical-tech": [
        "عام 19", "عام 20", "سنة 19", "سنة 20", "في مدينة", "القصة بدأت", "تاريخ",
        "استحوذت", "أطلقوا", "اختراع", "اخترع", "اختراعات", "الفايكنج", "أول حاسوب",
        "مليار دولار", "مليارات", "مئات الملايين", "بالصدفة", "بنرجع بالزمن", "19", "200", "201",
    ],
    "ai-tool-tutorial": [
        "إضافات", "أدوات", "تطبيق", "منصة", "موقع", "ميزة", "الإعدادات الافتراضية",
        "روابط الأدوات", "واجهة", "متصفح", "تثبيت", "اكتب كلمة", "الإضافة",
        "antigravity", "coderabbit", "roo code", "cursor", "chatgpt", "openrouter",
    ],
    "programming-explainer": [
        "خوارزمية", "خوارزميات", "برمجة", "الكود", "أكواد", "دالة", "متغير", "ذاكرة",
        "مصفوفة", "شجرة", "بنية بيانات", "قاعدة بيانات", "api", "http", "tcp", "sql",
        "async", "thread", "compiler", "git", "commit", "branch", "merge", "recursion",
        "وقت التنفيذ", "تعقيد", "أخطاء برمجية", "مراجعة الأكواد",
    ],
    "tech-concept": [
        "كيف يعمل", "كيف يشتغل", "الذكاء الاصطناعي", "شبكة عصبية", "تشفير", "سحابة",
        "معالج", "شريحة", "كمبيوتر كمي", "بروتوكول", "إنترنت", "أمن سيبراني",
        "نموذج لغوي", "توكينز", "خادم", "سيرفر", "بيانات",
    ],
}

TECHNIQUE_POOLS: dict[str, list[dict[str, str]]] = {
    "historical-tech": [
        {"component": "Cinematic3DCommercialCanvas", "motion": "Genuine 3D PBR hero hardware/object commercial reveal with moving softbox reflections & beveled edges", "camera": "low-angle hero orbit"},
        {"component": "ExplodedTechAssembly", "motion": "3D PBR exploded mechanical/hardware assembly & reassembly with realistic metallic depth", "camera": "isometric parallax orbit"},
        {"component": "RealisticWebShowcase", "motion": "Authentic archival interface & official brand artifact inside a 3D beveled device with realistic cursor", "camera": "3D angled editorial dolly"},
        {"component": "AnimatedMapTimeline", "motion": "3D spatial globe/map trajectory & chronological milestone sweep with volumetric depth", "camera": "high-angle orbital push-in"},
        {"component": "Cinematic3DCommercialCanvas", "motion": "Physical 3D collision, gravity drop, or environmental reaction (steam/debris/refraction)", "camera": "macro depth-of-field tracking"},
        {"component": "KineticDataFlow", "motion": "3D luminous physical signal conduits & volumetric node cascade", "camera": "dynamic lateral track"},
    ],
    "programming-explainer": [
        {"component": "Cinematic3DCommercialCanvas", "motion": "3D physical spatial model of data structures, memory blocks, or execution pipelines in PBR glass & metal", "camera": "macro close-up push"},
        {"component": "AnimatedCodeBlock", "motion": "Crisp live code execution trace paired with 3D spatial state visualization", "camera": "focused macro dolly"},
        {"component": "KineticDataFlow", "motion": "Physics-driven 3D packet/token flow with momentum & collision handoffs", "camera": "overhead schematic glide"},
        {"component": "ExplodedTechAssembly", "motion": "Layered 3D stack separation (runtime, memory, network) with studio rim lighting", "camera": "isometric depth orbit"},
        {"component": "ArchitectureDiagram", "motion": "Multi-layer 3D architectural routing & live physical state transitions", "camera": "3D tilted perspective pan"},
        {"component": "AnimatedTerminal", "motion": "Authentic live terminal execution inside a realistic 3D glass display frame", "camera": "tight editorial push"},
    ],
    "ai-tool-tutorial": [
        {"component": "RealisticWebShowcase", "motion": "Authentic browser-captured official UI inside realistic 3D device hardware with cursor & scroll", "camera": "3D desktop perspective glide"},
        {"component": "Cinematic3DCommercialCanvas", "motion": "3D PBR hardware/module product reveal with moving studio softbox reflections & rim light", "camera": "orbital product reveal"},
        {"component": "DeviceMockup3D", "motion": "Realistic beveled 3D smartphone/desktop frame with glass reflections showcasing live UI", "camera": "angled 3D parallax"},
        {"component": "ExplodedTechAssembly", "motion": "3D modular plugin/extension blocks physically snapping into the core workspace", "camera": "exploded 3D assembly"},
        {"component": "KineticDataFlow", "motion": "Official brand crests linked by 3D physical light-conduit workflow routing", "camera": "orbital constellation zoom"},
        {"component": "ArchitectureDiagram", "motion": "Animated multi-model routing & autonomous verification loop in 3D space", "camera": "dynamic tracking pan"},
    ],
    "intro-promo": [
        {"component": "Cinematic3DCommercialCanvas", "motion": "Original commercial-grade 3D PBR hero object sequence with speed-ramp macro reveal & volumetric light", "camera": "speed-ramp push-in"},
        {"component": "ExplodedTechAssembly", "motion": "Original rapid 3D precision hardware assembly snapping together with physical inertia", "camera": "high-energy kinetic orbit"},
        {"component": "ThreeGlassStage", "motion": "Original real-time 3D optical glass prism refraction & dynamic reflection stage", "camera": "360-degree depth arc"},
        {"component": "Cinematic3DCommercialCanvas", "motion": "Original 3D physical destruction/shatter or environmental steam/particle reveal", "camera": "dramatic low-angle sweep"},
        {"component": "KineticDataFlow", "motion": "Original high-contrast 3D signal cascades & volumetric depth bursts", "camera": "rapid tracking sweep"},
        {"component": "DeviceMockup3D", "motion": "Original atmospheric 3D device silhouette emerging from rim light", "camera": "macro cinematic dolly"},
    ],
    "tech-concept": [
        {"component": "Cinematic3DCommercialCanvas", "motion": "Realistic 3D PBR physical metaphor translating abstract tech into tangible glass/metal/liquid motion", "camera": "macro close-up orbit"},
        {"component": "ExplodedTechAssembly", "motion": "Exploded-view 3D hardware/layer disassembly & precision reassembly", "camera": "isometric 3D orbit"},
        {"component": "ThreeGlassStage", "motion": "Real-time 3D optical glass & brushed metal refractive transformation", "camera": "slow dramatic orbit"},
        {"component": "KineticDataFlow", "motion": "Physics-based 3D packet, token, or encryption stream visualization", "camera": "lateral tracking camera"},
        {"component": "ArchitectureDiagram", "motion": "Layered 3D technical system diagram with realistic depth shadows", "camera": "angled perspective glide"},
        {"component": "AnimatedMapTimeline", "motion": "Global 3D infrastructure & distributed network node simulation", "camera": "orbital zoom"},
    ],
}

CAMERA_MODE_CYCLE = [
    "macro-closeup",
    "orbital-reveal",
    "dolly-in",
    "low-angle-hero",
    "dynamic-tracking",
    "overhead-flatlay",
    "speed-ramp-push",
    "dolly-out",
]

EMOTION_TO_LIGHTING: dict[str, str] = {
    "curiosity-hook": "dramatic-rim",
    "tension-friction": "moody-contrast",
    "breakthrough-spark": "cyber-teal",
    "scale-payoff": "studio-clean",
    "audience-engagement": "warm-tungsten",
    "resolution-brand": "studio-clean",
    "progression-detail": "studio-clean",
}

TRANSITION_CYCLE = [
    "speedRampTransition",
    "rotation3dTransition",
    "flyThroughTransition",
    "graphicMatchCutTransition",
    "motionBlurTransition",
    "parallaxTransition",
    "zoomThroughTransition",
    "whipPanOfficialTransition",
]

YEAR_RE = re.compile(r"\b(19\d{2}|20[0-2]\d)\b")
ASCII_ENTITY_RE = re.compile(r"\b[A-Z][A-Za-z0-9.+_-]{1,24}(?:\s+[A-Z][A-Za-z0-9.+_-]{1,20})?\b")


def infer_pbr_materials(phrase: str, emotion: str) -> list[str]:
    """Select physically accurate PBR material presets based on the actual objects in the phrase."""
    low = phrase.lower()
    mats: list[str] = []
    if any(k in low for k in ("قهوة", "شاي", "ماء", "سائل", "إبريق", "coffee", "liquid", "water")):
        mats.extend(["opticalGlass", "darkLiquid", "glossyCeramic"])
    if any(k in low for k in ("زجاج", "شاشة", "عدسة", "كاميرا", "لمبة", "ضوء", "glass", "lens", "camera", "screen")):
        mats.extend(["opticalGlass", "anodizedTitanium"])
    if any(k in low for k in ("هاتف", "جوال", "آيفون", "حاسوب", "كمبيوتر", "معالج", "شريحة", "سيرفر", "hardware", "phone", "server")):
        mats.extend(["brushedMetal", "anodizedTitanium", "polishedChrome"])
    if any(k in low for k in ("بلاستيك", "باركود", "مصنع", "سيارة", "أداة", "جهاز", "plastic", "factory")):
        mats.extend(["mattePolycarbonate", "brushedMetal"])
    if any(k in low for k in ("كوديرا", "تقنية", "ذكاء", "شبكة", "كود", "api", "ai", "cloud")):
        mats.extend(["coderaTealMetal", "opticalGlass"])
    if not mats:
        mats = ["brushedMetal", "opticalGlass"] if emotion in ("curiosity-hook", "scale-payoff") else ["anodizedTitanium", "coderaTealMetal"]
    # Deduplicate preserving order (max 3 materials per scene)
    seen: set[str] = set()
    return [m for m in mats if not (m in seen or seen.add(m))][:3]


def infer_physics_interaction(phrase: str, emotion: str, idx: int) -> str:
    """Assign a realistic physical behavior matched to the scene's content and tension."""
    low = phrase.lower()
    if any(k in low for k in ("انهيار", "تحطم", "خسر", "تفكك", "عطل", "خطأ", "500", "404", "crash", "break", "shatter")):
        return "fracture-debris (seeded shatter shards, gravity arc, floor bounce & camera micro-shake)"
    if any(k in low for k in ("قهوة", "شاي", "بخار", "ماء", "سائل", "إبريق", "مطر", "coffee", "steam", "liquid")):
        return "liquid-steam (translucent liquid ripple & rising buoyant steam/vapor plume)"
    if any(k in low for k in ("اصطدام", "منافسة", "صفقة", "مليار", "تحوّل", "فجأة", "impact", "collision", "vs")):
        return "collision-impact (two-body momentum transfer, weighted recoil & damped impact shake)"
    if any(k in low for k in ("سقط", "نزل", "ظهر", "أطلق", "بناء", "تركيب", "تجمع", "drop", "launch", "assemble")):
        return "gravity-bounce (9.81 m/s² drop, inertial weight, surface restitution bounce & settle)"
    if any(k in low for k in ("تقسم", "مراحل", "أداة", "إضافة", "نظام", "برمج", "خوارزمية", "architecture", "module")):
        return "mechanical-assembly (precision 3D component alignment with weighted spring inertia)"
    if idx == 0 or emotion == "scale-payoff":
        return "speed-ramp-reveal (accelerated 3D commercial hero reveal into macro detail hold)"
    return "inertia-orbit (smooth weighted 3D orbital motion with realistic reflection sweep)"


def infer_3d_environment(phrase: str, direction: str) -> str:
    low = phrase.lower()
    if any(k in low for k in ("مختبر", "جامعة", "قهوة", "مكتب", "باحث", "lab", "campus", "office")):
        return "Atmospheric 3D research lab workbench with warm tungsten practical lamp, depth-of-field hardware & reflective dark glass"
    if any(k in low for k in ("سيرفر", "شبكة", "سحابة", "404", "api", "server", "cloud", "internet")):
        return "Deep 3D dark-studio architectural data chamber with volumetric turquoise rim beams & reflective obsidian floor"
    if any(k in low for k in ("مصنع", "سيارات", "باركود", "factory", "industrial")):
        return "Precision 3D industrial inspection stage with brushed steel conveyors, overhead softboxes & atmospheric dust"
    if any(k in low for k in ("عالم", "عالمية", "أستراليا", "بريطانيا", "اليابان", "سان فرانسيسكو", "global")):
        return "Expansive 3D orbital studio void with realistic atmospheric depth haze, rim lighting & glowing geographic vectors"
    if direction == "ai-tool-tutorial":
        return "Minimalist commercial 3D product desk with softbox reflections, beveled glass device & clean studio shadow falloff"
    return "High-end dark-teal commercial 3D cyclorama studio with overhead strip softboxes, subtle volumetric mist & reflective floor"


def split_meaningful_phrases(script: str) -> list[str]:
    """Split Arabic/English narration into crisp 2–4s visual beats."""
    raw_lines = [ln.strip() for ln in script.splitlines() if ln.strip()]
    beats: list[str] = []
    for line in raw_lines:
        # Split on sentence punctuation while preserving punctuation
        parts = re.split(r"(?<=[.!؟?!،])\s+", line)
        for part in parts:
            part = part.strip()
            if not part:
                continue
            words = part.split()
            # Sub-split very long clauses (> 12 words) to maintain 2-4s visual progression
            if len(words) > 12:
                mid = len(words) // 2
                beats.append(" ".join(words[:mid]))
                beats.append(" ".join(words[mid:]))
            elif beats and len(words) <= 3 and len(beats[-1].split()) <= 6:
                beats[-1] = f"{beats[-1]} {part}"
            else:
                beats.append(part)
    return beats


def classify_art_direction(script: str) -> tuple[str, dict[str, int]]:
    lower = script.lower()
    scores: dict[str, int] = {}
    for mode, keywords in DIRECTION_SIGNALS.items():
        score = 0
        for kw in keywords:
            if kw in lower:
                score += 2 if len(kw) > 5 else 1
        scores[mode] = score

    # Boost historical-tech when multiple years appear
    years = YEAR_RE.findall(script)
    if len(years) >= 2:
        scores["historical-tech"] += 4

    # Boost ai-tool-tutorial when 2+ known software tools are named
    detected = extract_platforms(script)
    if len(detected) >= 2 and scores["intro-promo"] < 4:
        scores["ai-tool-tutorial"] += 3

    best = max(scores.items(), key=lambda kv: kv[1])
    if best[1] == 0:
        return "tech-concept", scores
    return best[0], scores


def extract_platforms(script: str) -> list[dict[str, str]]:
    lower = script.lower()
    found: list[dict[str, str]] = []
    seen_urls: set[str] = set()
    for name, url in KNOWN_PLATFORMS.items():
        if re.search(rf"(?<![a-z0-9]){re.escape(name)}(?![a-z0-9])", lower):
            if url not in seen_urls:
                seen_urls.add(url)
                found.append({"name": name, "officialUrl": url})
    return found


def detect_beat_emotion(phrase: str, idx: int, total: int) -> str:
    if idx == 0:
        return "curiosity-hook"
    if idx == total - 1:
        return "resolution-brand"
    if any(k in phrase for k in ["مشكلة", "خطأ", "أخطاء", "خسائر", "انهيار", "صعب", "ما كانش", "تخسر"]):
        return "tension-friction"
    if any(k in phrase for k in ["فكرة", "حل", "اكتشف", "اختراع", "شرارة", "بسيطة", "ابتكار"]):
        return "breakthrough-spark"
    if any(k in phrase for k in ["مليار", "ملايين", "مليون", "العالم", "عالمية", "إمبراطوريات", "أطلقوا"]):
        return "scale-payoff"
    if any(k in phrase for k in ["فكر", "تخيل", "تخيّل", "تستحق", "تابع", "اكتب", "تتذكر"]):
        return "audience-engagement"
    return "progression-detail"


def load_previous_signatures(exclude_slug: str) -> list[dict[str, Any]]:
    sigs: list[dict[str, Any]] = []
    if not PROJECTS_DIR.exists():
        return sigs
    for pdir in sorted(PROJECTS_DIR.iterdir()):
        if not pdir.is_dir() or pdir.name == exclude_slug:
            continue
        sb_json = pdir / "storyboard.json"
        if sb_json.exists():
            try:
                data = json.loads(sb_json.read_text(encoding="utf-8"))
                first_beat = (data.get("beats") or [{}])[0]
                sigs.append({
                    "slug": pdir.name,
                    "artDirection": data.get("artDirection"),
                    "openingComponent": first_beat.get("component"),
                    "openingCamera": first_beat.get("cameraMode"),
                    "conceptFingerprint": data.get("conceptFingerprint"),
                })
            except Exception:
                pass
    return sigs


def build_storyboard(slug: str, script: str, envelope_path: Path | None = None) -> dict[str, Any]:
    direction, scores = classify_art_direction(script)
    platforms = extract_platforms(script)
    years = sorted(set(YEAR_RE.findall(script)))
    phrases = split_meaningful_phrases(script)
    prev_sigs = load_previous_signatures(slug)
    used_openings = {s.get("openingComponent") for s in prev_sigs if s.get("openingComponent")}
    used_cameras = {s.get("openingCamera") for s in prev_sigs[-3:] if s.get("openingCamera")}

    pool = list(TECHNIQUE_POOLS[direction])
    # Rotate starting technique & camera deterministically by slug hash & avoid matching recent openings
    seed = int(hashlib.sha256(f"{slug}:{script[:80]}".encode("utf-8")).hexdigest()[:8], 16)
    offset = seed % len(pool)
    pool = pool[offset:] + pool[:offset]
    if pool[0]["component"] in used_openings and len(pool) > 1:
        for i in range(1, len(pool)):
            if pool[i]["component"] not in used_openings:
                pool[0], pool[i] = pool[i], pool[0]
                break

    cam_pool = list(CAMERA_MODE_CYCLE)
    cam_offset = (seed // 7) % len(cam_pool)
    cam_pool = cam_pool[cam_offset:] + cam_pool[:cam_offset]
    if cam_pool[0] in used_cameras:
        for i in range(1, len(cam_pool)):
            if cam_pool[i] not in used_cameras:
                cam_pool[0], cam_pool[i] = cam_pool[i], cam_pool[0]
                break

    total_dur_sec: float | None = None
    if envelope_path and envelope_path.exists():
        try:
            env = json.loads(envelope_path.read_text(encoding="utf-8"))
            total_dur_sec = float(env.get("durationSec") or 0) or None
        except Exception:
            total_dur_sec = None

    # Estimate spoken duration (~2.55 Arabic words/sec) if no audio envelope yet
    total_words = sum(max(1, len(p.split())) for p in phrases)
    est_total = total_dur_sec if total_dur_sec else max(18.0, round(total_words / 2.55, 2))

    beats: list[dict[str, Any]] = []
    cursor = 0.0
    prev_comp = None
    prev_cam = None

    for idx, phrase in enumerate(phrases):
        w_count = max(1, len(phrase.split()))
        dur = round(max(1.8, min(4.2, est_total * (w_count / max(1, total_words)))), 2)
        start_sec = round(cursor, 2)
        end_sec = round(cursor + dur, 2)
        cursor = end_sec

        emotion = detect_beat_emotion(phrase, idx, len(phrases))
        beat_platforms = extract_platforms(phrase)
        beat_years = YEAR_RE.findall(phrase)
        ascii_terms = ASCII_ENTITY_RE.findall(phrase)

        # Context-aware technique selection (prioritizing genuine 3D commercial animation & authentic UI demos)
        chosen = None
        if beat_platforms and prev_comp != "RealisticWebShowcase":
            chosen = {
                "component": "RealisticWebShowcase",
                "motion": f"Authentic captured interface & official logo inside realistic 3D beveled device for {', '.join(p['name'] for p in beat_platforms)} with smooth cursor & glass reflections",
                "camera": "3D angled perspective dolly",
            }
        elif emotion == "tension-friction" and prev_comp != "Cinematic3DCommercialCanvas":
            chosen = {
                "component": "Cinematic3DCommercialCanvas",
                "motion": "Cinematic 3D PBR physical tension/collision or fracture response with moody rim lighting & micro-shake",
                "camera": "dramatic macro tracking push",
            }
        elif beat_years and prev_comp != "AnimatedMapTimeline":
            chosen = {
                "component": "AnimatedMapTimeline",
                "motion": f"3D spatial trajectory & historical timeline sweep highlighting {', '.join(beat_years)}",
                "camera": "orbital tracking push-in",
            }
        else:
            for cand in pool:
                if cand["component"] != prev_comp:
                    chosen = cand
                    break
            chosen = chosen or pool[idx % len(pool)]
            pool = pool[1:] + pool[:1]

        # Pick unique camera mode (NEVER repeat consecutive perspectives)
        camera_mode = cam_pool[0]
        if camera_mode == prev_cam and len(cam_pool) > 1:
            camera_mode = cam_pool[1]
        cam_pool = cam_pool[1:] + cam_pool[:1]

        lighting_preset = EMOTION_TO_LIGHTING.get(emotion, "studio-clean")
        pbr_materials = infer_pbr_materials(phrase, emotion)
        physics_sim = infer_physics_interaction(phrase, emotion, idx)
        env_3d = infer_3d_environment(phrase, direction)

        prev_comp = chosen["component"]
        prev_cam = camera_mode
        transition = TRANSITION_CYCLE[idx % len(TRANSITION_CYCLE)]
        asset_slot = f"{slug}-s{idx+1:02d}-{chosen['component'].lower()}"

        beats.append({
            "beatIndex": idx + 1,
            "startSec": start_sec,
            "endSec": end_sec,
            "durationSec": dur,
            "narration": phrase,
            "emotion": emotion,
            "component": chosen["component"],
            "motionTechnique": chosen["motion"],
            "cameraMode": camera_mode,
            "cameraDirection": f"{camera_mode} ({chosen['camera']}; smooth accel/decel & rack focus)",
            "lightingPreset": lighting_preset,
            "pbrMaterials": pbr_materials,
            "physicsInteraction": physics_sim,
            "environment3D": env_3d,
            "transitionOut": transition,
            "mentionedPlatforms": [p["name"] for p in beat_platforms],
            "mentionedYears": beat_years,
            "technicalTerms": ascii_terms,
            "uniqueAssetSlot": asset_slot,
            "visualSelfSufficiency": "Communicate concept visually through 3D PBR motion, materials & physics alone (no decorative text or cartoon presenters).",
            "cartoonCharactersAllowed": False,
        })

    # Always append the untouched CODERA logo-only outro
    outro_start = round(cursor, 2)
    outro_end = round(cursor + 3.0, 2)
    concept_fp = hashlib.sha256(
        json.dumps([
            direction,
            [b["component"] for b in beats],
            [b["cameraMode"] for b in beats],
            [p["name"] for p in platforms],
        ]).encode("utf-8")
    ).hexdigest()[:12]

    unique_components = sorted({b["component"] for b in beats})
    unique_cameras = sorted({b["cameraMode"] for b in beats})
    return {
        "schemaVersion": "5.0",
        "slug": slug,
        "visualDirectionPreset": "cinematic-3d-commercial-pbr",
        "qualityBenchmark": {
            "referenceProject": "codera-nokia-story",
            "applyQualityStandards": [
                "PBR material realism & surface imperfections",
                "moving studio softbox & rim reflections",
                "cinematic 3D camera choreography & speed ramps",
                "realistic physics collisions, fractures & environmental reactions",
                "dramatic visual product reveals",
            ],
            "copyBenchmarkObjectsOrStory": False,
        },
        "artDirection": direction,
        "artDirectionScores": scores,
        "conceptFingerprint": concept_fp,
        "estimatedNarrationSec": round(cursor, 2),
        "totalVideoSec": outro_end,
        "fps": 60,
        "resolution": "1080x1920",
        "strictRules": {
            "cinematic3DPbrDefault": True,
            "realisticLightingAndPhysics": True,
            "visualOnlyComprehension": True,
            "zeroGeneratedOnScreenText": True,
            "avoidUnnecessaryTextAndSubtitles": True,
            "cartoonCharactersForbidden": True,
            "noStaticSlideshowPrimary": True,
            "noRecycledAssets": True,
            "strictNonMusicalAdaptiveSound": True,
            "outroMode": "logo-only",
        },
        "voiceover": {
            "provider": "gemini-tts",
            "model": "gemini-3.8-flash-tts",
            "defaultVoice": "voice_5n0j9opd1v04",
            "secondaryVoice": "voice_px8ljy40eul5",
            "dynamicPitchVariation": True,
        },
        "detectedPlatforms": platforms,
        "detectedYears": years,
        "motionDiversity": {
            "totalBeats": len(beats),
            "uniqueMotionEngines": len(unique_components),
            "enginesUsed": unique_components,
            "uniqueCameraModes": len(unique_cameras),
            "cameraModesUsed": unique_cameras,
            "hookWithinFirstTwoSeconds": bool(beats and beats[0]["startSec"] <= 0.1),
            "maxBeatDurationSec": max((b["durationSec"] for b in beats), default=0.0),
        },
        "comparedPreviousProjects": [s["slug"] for s in prev_sigs],
        "beats": beats,
        "outro": {
            "startSec": outro_start,
            "endSec": outro_end,
            "component": "SnappyStingOutro",
            "mode": "logo-only",
        },
    }


def render_markdown(sb: dict[str, Any]) -> str:
    lines = [
        f"# Storyboard — `{sb['slug']}` (CODERA Studio v5.0 — Cinematic 3D Commercial PBR)",
        "",
        f"- **Visual Direction Default:** `{sb['visualDirectionPreset']}` | **Content Adaptation:** `{sb['artDirection']}` (fingerprint: `{sb['conceptFingerprint']}`)",
        f"- **Quality Benchmark:** `{sb['qualityBenchmark']['referenceProject']}` (rendering sophistication, PBR realism, lighting & physics only — NEVER copy its objects, scenes, or storyline)",
        f"- **Duration:** `{sb['estimatedNarrationSec']}s` narration + `3.0s` logo outro = `{sb['totalVideoSec']}s` @ `1080×1920 60fps`",
        f"- **3D & Camera Diversity:** `{sb['motionDiversity']['uniqueMotionEngines']}` distinct engines (`{', '.join(sb['motionDiversity']['enginesUsed'])}`) | `{sb['motionDiversity']['uniqueCameraModes']}` distinct camera modes (`{', '.join(sb['motionDiversity']['cameraModesUsed'])}`)",
        "- **Strict Visual Policy:** Genuine 3D PBR materials & studio softbox lighting, realistic physics, understandable through visuals alone, ZERO cartoon presenters, ZERO decorative on-screen text, ZERO recycled scenes/templates, untouched CODERA `logo-only` outro.",
        "",
    ]
    if sb["detectedPlatforms"]:
        lines.append("## Authentic Interfaces & Official Logos to Capture")
        for p in sb["detectedPlatforms"]:
            lines.append(f"- `{p['name']}` -> {p['officialUrl']}")
        lines.append("")

    lines.append("## Timestamped Cinematic 3D Beats (Dynamic Camera, PBR, Lighting & Physics)")
    for b in sb["beats"]:
        lines.append(
            f"{b['beatIndex']}. **{b['startSec']:05.2f}s–{b['endSec']:05.2f}s (`{b['component']}` · `{b['cameraMode']}` · {b['emotion']})**"
        )
        lines.append(f"   - Narration: «{b['narration']}»")
        lines.append(f"   - 3D Environment: {b['environment3D']}")
        lines.append(f"   - PBR Materials: `{', '.join(b['pbrMaterials'])}` | Lighting: `{b['lightingPreset']}`")
        lines.append(f"   - Physics & Motion: {b['physicsInteraction']} | {b['motionTechnique']}")
        lines.append(f"   - Camera: {b['cameraDirection']} | Transition: `{b['transitionOut']}` | Asset Slot: `{b['uniqueAssetSlot']}`")
    lines.append(
        f"\n**Outro (`{sb['outro']['startSec']:05.2f}s–{sb['outro']['endSec']:05.2f}s`):** `<SnappyStingOutro mode=\"logo-only\" />` (untouched CODERA logo, zero extra CTA text)."
    )
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Studio v5.0 Cinematic 3D Script Analyzer & Storyboard Planner")
    parser.add_argument("--slug", required=True, help="Target project slug (e.g. codera-my-topic)")
    parser.add_argument("--file", help="Path to UTF-8 narration script file")
    parser.add_argument("--text", help="Inline Arabic/English narration script")
    parser.add_argument("--envelope", help="Optional path to audioEnvelope.json for exact duration")
    parser.add_argument("--out-dir", help="Output directory for storyboard.json and storyboard.md")
    parser.add_argument("--dry-run", action="store_true", help="Print JSON summary to stdout without writing files")
    args = parser.parse_args()

    if args.file:
        script = Path(args.file).read_text(encoding="utf-8").strip()
    elif args.text:
        script = args.text.strip()
    else:
        print("Error: Provide --file or --text.", file=sys.stderr)
        return 2

    slug = args.slug if args.slug.startswith("codera-") else f"codera-{args.slug}"
    env_path = Path(args.envelope) if args.envelope else PROJECTS_DIR / slug / "audioEnvelope.json"
    sb = build_storyboard(slug, script, env_path if env_path.exists() else None)

    if args.dry_run:
        print(json.dumps(sb, indent=2, ensure_ascii=False))
        return 0

    out_dir = Path(args.out_dir) if args.out_dir else PROJECTS_DIR / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "storyboard.json").write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")
    (out_dir / "storyboard.md").write_text(render_markdown(sb), encoding="utf-8")

    print(
        f"[CODERA Script Analyzer] {slug} -> artDirection={sb['artDirection']} | "
        f"beats={sb['motionDiversity']['totalBeats']} | uniqueEngines={sb['motionDiversity']['uniqueMotionEngines']} | "
        f"platforms={[p['name'] for p in sb['detectedPlatforms']]} | fingerprint={sb['conceptFingerprint']}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
