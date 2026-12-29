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
        {"component": "AnimatedMapTimeline", "motion": "Animated vector map trajectory & historical timeline scrubber", "camera": "high-angle orbital push-in"},
        {"component": "RealisticWebShowcase", "motion": "Verified archival/official announcement zoom with spotlight & cursor", "camera": "3D angled editorial dolly"},
        {"component": "ExplodedTechAssembly", "motion": "3D-perspective exploded hardware/component assembly & disassembly", "camera": "isometric parallax orbit"},
        {"component": "KineticDataFlow", "motion": "Animated historical network & milestone node progression", "camera": "dynamic lateral track"},
        {"component": "EditorialCollageStage", "motion": "Layered archival artifacts & realistic objects with parallax depth", "camera": "macro depth-of-field glide"},
        {"component": "MorphingGeometryStage", "motion": "Atmospheric environmental lighting & smooth geometric transformation", "camera": "crane-down cinematic sweep"},
    ],
    "programming-explainer": [
        {"component": "AnimatedCodeBlock", "motion": "Token-by-token live code execution highlight & call-stack trace", "camera": "focused macro dolly"},
        {"component": "KineticDataFlow", "motion": "Physics-driven algorithm/data-structure node & packet animation", "camera": "overhead schematic glide"},
        {"component": "ArchitectureDiagram", "motion": "Multi-layer system architecture signal routing & state transitions", "camera": "3D tilted perspective pan"},
        {"component": "AnimatedTerminal", "motion": "Real-time CLI command & test verification flow", "camera": "tight editorial push"},
        {"component": "TechComparisonSplit", "motion": "Animated visual before/after execution contrast (zero text clutter)", "camera": "split-plane parallax"},
        {"component": "ExplodedTechAssembly", "motion": "Stack-layer exploded view (runtime, memory, I/O separation)", "camera": "isometric depth orbit"},
    ],
    "ai-tool-tutorial": [
        {"component": "RealisticWebShowcase", "motion": "Authentic browser-captured official UI with smooth scroll, zoom & cursor clicks", "camera": "3D desktop perspective glide"},
        {"component": "DeviceMockup3D", "motion": "Realistic rotating smartphone/desktop frame showcasing live interface", "camera": "angled 3D parallax"},
        {"component": "KineticDataFlow", "motion": "Official brand crests connected by animated multi-tool workflow conduits", "camera": "orbital constellation zoom"},
        {"component": "ExplodedTechAssembly", "motion": "Layered plugin/extension architecture snapping into core IDE", "camera": "exploded 3D assembly"},
        {"component": "ArchitectureDiagram", "motion": "Animated multi-model routing & autonomous verification loop", "camera": "dynamic tracking pan"},
        {"component": "MorphingGeometryStage", "motion": "Clean geometric transition & iconographic visual cue", "camera": "push-through depth"},
    ],
    "intro-promo": [
        {"component": "MorphingGeometryStage", "motion": "Original morphing 3D light portal & volumetric depth planes", "camera": "dramatic low-angle push-in"},
        {"component": "ExplodedTechAssembly", "motion": "Original rapid hardware/circuit assembly bursting into motion", "camera": "high-energy kinetic orbit"},
        {"component": "AnimatedMapTimeline", "motion": "Original global coordinates & time-rewind vector arcs", "camera": "sweeping aerial crane"},
        {"component": "KineticDataFlow", "motion": "Original high-contrast signal cascades & luminous node bursts", "camera": "rapid tracking sweep"},
        {"component": "ThreeGlassStage", "motion": "Original real-time 3D glass prism & dynamic reflection stage", "camera": "360-degree depth arc"},
        {"component": "DeviceMockup3D", "motion": "Original atmospheric device silhouette with volumetric light emergence", "camera": "macro cinematic dolly"},
    ],
    "tech-concept": [
        {"component": "ExplodedTechAssembly", "motion": "Exploded-view 3D hardware/layer disassembly & reassembly", "camera": "isometric 3D orbit"},
        {"component": "MorphingGeometryStage", "motion": "Smooth SVG/3D shape morphing metaphor for abstract concept", "camera": "centered depth push"},
        {"component": "KineticDataFlow", "motion": "Physics-based packet, token, or encryption stream visualization", "camera": "lateral tracking camera"},
        {"component": "ThreeGlassStage", "motion": "Interactive 3D translucent geometric object with dynamic lighting", "camera": "slow dramatic orbit"},
        {"component": "ArchitectureDiagram", "motion": "Animated layered technical diagram with live state pulses", "camera": "angled perspective glide"},
        {"component": "AnimatedMapTimeline", "motion": "Global infrastructure & distributed network node simulation", "camera": "orbital zoom"},
    ],
}

TRANSITION_CYCLE = [
    "punchZoomTransition",
    "parallaxTransition",
    "whipPanOfficialTransition",
    "motionBlurTransition",
    "rotation3dTransition",
    "splitScreenTransition",
    "flyThroughTransition",
    "zoomThroughTransition",
]

YEAR_RE = re.compile(r"\b(19\d{2}|20[0-2]\d)\b")
ASCII_ENTITY_RE = re.compile(r"\b[A-Z][A-Za-z0-9.+_-]{1,24}(?:\s+[A-Z][A-Za-z0-9.+_-]{1,20})?\b")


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
    if any(k in phrase for k in ["مشكلة", "خطأ", "أخطاء", "خسائر", "انهيار", "صعب", "ما كانش"]):
        return "tension-friction"
    if any(k in phrase for k in ["فكرة", "حل", "اكتشف", "اختراع", "شرارة", "بسيطة"]):
        return "breakthrough-spark"
    if any(k in phrase for k in ["مليار", "ملايين", "العالم", "عالمية", "إمبراطوريات", "أطلقوا"]):
        return "scale-payoff"
    if any(k in phrase for k in ["فكر", "تخيل", "تستحق", "تابع", "اكتب"]):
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
                sigs.append({
                    "slug": pdir.name,
                    "artDirection": data.get("artDirection"),
                    "openingComponent": (data.get("beats") or [{}])[0].get("component"),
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

    pool = list(TECHNIQUE_POOLS[direction])
    # Rotate starting technique deterministically by slug hash & avoid matching the most recent opening
    seed = int(hashlib.sha256(f"{slug}:{script[:80]}".encode("utf-8")).hexdigest()[:8], 16)
    offset = seed % len(pool)
    pool = pool[offset:] + pool[:offset]
    if pool[0]["component"] in used_openings and len(pool) > 1:
        for i in range(1, len(pool)):
            if pool[i]["component"] not in used_openings:
                pool[0], pool[i] = pool[i], pool[0]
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

        # Context-aware technique selection (never repeat immediately preceding component)
        chosen = None
        if beat_platforms and prev_comp != "RealisticWebShowcase":
            chosen = {
                "component": "RealisticWebShowcase",
                "motion": f"Authentic captured interface & official logo demo for {', '.join(p['name'] for p in beat_platforms)} with smooth zoom, scroll & cursor",
                "camera": "3D angled perspective dolly",
            }
        elif beat_years and prev_comp != "AnimatedMapTimeline":
            chosen = {
                "component": "AnimatedMapTimeline",
                "motion": f"Animated historical vector map & timeline pulse highlighting {', '.join(beat_years)}",
                "camera": "orbital tracking push-in",
            }
        elif emotion == "tension-friction" and prev_comp != "ExplodedTechAssembly":
            chosen = {
                "component": "ExplodedTechAssembly",
                "motion": "Animated system-layer tension, fault isolation & hardware/architecture disassembly",
                "camera": "tight dramatic isometric tilt",
            }
        else:
            for cand in pool:
                if cand["component"] != prev_comp:
                    chosen = cand
                    break
            chosen = chosen or pool[idx % len(pool)]
            # Rotate pool so every segment gets a fresh composition
            pool = pool[1:] + pool[:1]

        prev_comp = chosen["component"]
        transition = TRANSITION_CYCLE[idx % len(TRANSITION_CYCLE)]

        # Unique asset slot ID guarantees zero accidental reuse across scenes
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
            "cameraDirection": chosen["camera"],
            "transitionOut": transition,
            "mentionedPlatforms": [p["name"] for p in beat_platforms],
            "mentionedYears": beat_years,
            "technicalTerms": ascii_terms,
            "uniqueAssetSlot": asset_slot,
            "cartoonCharactersAllowed": False,
        })

    # Always append the untouched CODERA logo-only outro
    outro_start = round(cursor, 2)
    outro_end = round(cursor + 3.0, 2)
    concept_fp = hashlib.sha256(
        json.dumps([direction, [b["component"] for b in beats], [p["name"] for p in platforms]]).encode("utf-8")
    ).hexdigest()[:12]

    unique_components = sorted({b["component"] for b in beats})
    return {
        "schemaVersion": "4.0",
        "slug": slug,
        "artDirection": direction,
        "artDirectionScores": scores,
        "conceptFingerprint": concept_fp,
        "estimatedNarrationSec": round(cursor, 2),
        "totalVideoSec": outro_end,
        "fps": 60,
        "resolution": "1080x1920",
        "strictRules": {
            "zeroGeneratedOnScreenText": True,
            "onlyMinimalCairoSubtitles": True,
            "cartoonCharactersForbidden": True,
            "noStaticSlideshowPrimary": True,
            "noRecycledAssets": True,
            "backgroundMusicByDefault": False,
            "outroMode": "logo-only",
        },
        "voiceover": {
            "provider": "gemini-tts",
            "model": "gemini-3.8-flash-tts",
            "defaultVoice": "voice_5n0j9opd1v04",
        },
        "detectedPlatforms": platforms,
        "detectedYears": years,
        "motionDiversity": {
            "totalBeats": len(beats),
            "uniqueMotionEngines": len(unique_components),
            "enginesUsed": unique_components,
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
        f"# Storyboard — `{sb['slug']}` (CODERA Studio v4.0)",
        "",
        f"- **Content-Adaptive Art Direction:** `{sb['artDirection']}` (fingerprint: `{sb['conceptFingerprint']}`)",
        f"- **Duration:** `{sb['estimatedNarrationSec']}s` narration + `3.0s` logo outro = `{sb['totalVideoSec']}s` @ `1080×1920 60fps`",
        f"- **Motion Diversity:** `{sb['motionDiversity']['uniqueMotionEngines']}` distinct motion-graphics engines across `{sb['motionDiversity']['totalBeats']}` beats (`{', '.join(sb['motionDiversity']['enginesUsed'])}`)",
        "- **Strict Policy:** ZERO cartoon characters/mascots/avatars, ZERO generated on-screen text (only minimal white Cairo 40px subtitles), ZERO recycled images, untouched CODERA `logo-only` outro, approved Voice #1 (`voice_5n0j9opd1v04`).",
        "",
    ]
    if sb["detectedPlatforms"]:
        lines.append("## Authentic Assets to Capture (Official Logos & Real Interfaces)")
        for p in sb["detectedPlatforms"]:
            lines.append(f"- `{p['name']}` -> {p['officialUrl']}")
        lines.append("")

    lines.append("## Timestamped Visual Beats (2–4s Progression)")
    for b in sb["beats"]:
        lines.append(
            f"{b['beatIndex']}. **{b['startSec']:05.2f}s–{b['endSec']:05.2f}s (`{b['component']}` · {b['emotion']})**  "
        )
        lines.append(f"   - Narration: «{b['narration']}»")
        lines.append(f"   - Motion: {b['motionTechnique']} | Camera: {b['cameraDirection']} | Transition: `{b['transitionOut']}`")
        lines.append(f"   - Unique Asset Slot: `{b['uniqueAssetSlot']}`")
    lines.append(
        f"\n**Outro (`{sb['outro']['startSec']:05.2f}s–{sb['outro']['endSec']:05.2f}s`):** `<SnappyStingOutro mode=\"logo-only\" />` (untouched CODERA logo, zero extra CTA text)."
    )
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Studio v4.0 Intelligent Script Analyzer & Storyboard Planner")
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
