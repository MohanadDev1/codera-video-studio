#!/usr/bin/env python3
"""
CODERA Studio — Natural Yemeni Arabic Dialect Gemini TTS & Subtitle Sync Utility

Uses the official `google-genai` SDK (`gemini-3.8-flash-tts` + Voice Design on `v1beta`)
to synthesize warm, hyper-natural everyday Yemeni Arabic narration ("بالبلدي باللهجة اليمنية")
with fluent pronunciation of English technical terms, then optionally extracts word-level
timestamps (`gemini-transcribe-1`) and masters to `-14.5 LUFS` via `prepare-audio.mjs`.

Security:
  Reads `GEMINI_API_KEY` strictly from the environment — NEVER hardcode API keys in source.

Usage:
  GEMINI_API_KEY=... python3 tools/scripts/gemini_tts_yemeni.py --slug <slug> --text "<النص باللهجة اليمنية>"
  GEMINI_API_KEY=... python3 tools/scripts/gemini_tts_yemeni.py --slug <slug> --file script.txt --transcribe --master
  GEMINI_API_KEY=... python3 tools/scripts/gemini_tts_yemeni.py --test-only
"""
import argparse
import base64
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

from google import genai

REPO_ROOT = Path(__file__).resolve().parents[2]
VOICE_CACHE_PATH = REPO_ROOT / ".gemini-voice-cache.json"
STUDIO_CONFIG_PATH = REPO_ROOT / "remotion" / "studio.config.json"

DEFAULT_PRIMARY_VOICE_ID = "voice_5n0j9opd1v04"
DEFAULT_SECONDARY_VOICE_ID = "voice_px8ljy40eul5"

DEFAULT_YEMENI_PERSONA = (
    "A warm, natural, charismatic young Yemeni male software engineer in his late 20s "
    "speaking authentic everyday Yemeni Arabic (بالبلدي باللهجة اليمنية) effortlessly and naturally, "
    "with crystal-clear Arabic articulation, friendly conversational rhythm, expressive dynamic pitch, "
    "zero robotic cadence, and fluent, confident pronunciation of English software engineering and AI terms."
)

DEFAULT_DELIVERY_STYLE = (
    "natural conversational Yemeni Arabic, clear, engaging, warm and confident, expressive pitch"
)

SECONDARY_DELIVERY_STYLE = (
    "deep cinematic Yemeni Arabic, rich baritone resonance, expressive dynamic pitch shifts, never monotone"
)

ASCII_TECH_RE = re.compile(r"^[A-Za-z0-9_./:\-+<>#()]+$")
FALLBACK_BACKOFFS = [30, 60, 120]

# Distinct vocal pitch & intonation contours so consecutive sentences NEVER stay flat/monotone
STORY_PITCH_CYCLE = [
    ("grounded_low_mid", "lower-mid grounded storytelling pitch, warm relaxed steady tone"),
    ("lifted_bright_mid", "slightly higher brighter conversational pitch, lively curious energy"),
    ("intimate_soft_dip", "softer lower intimate pitch dip, conspiratorial close-to-mic warmth"),
    ("ascending_mid_high", "elevated articulate mid-high pitch, energetic forward momentum"),
]

VOICE_ALIASES = {
    "1": "primary",
    "voice1": "primary",
    "voice_1": "primary",
    "primary": "primary",
    "default": "primary",
    "warm": "primary",
    "2": "secondary",
    "voice2": "secondary",
    "voice_2": "secondary",
    "secondary": "secondary",
    "cinematic": "secondary",
    "deep": "secondary",
    "deep_cinematic": "secondary",
}


def load_studio_voice_config() -> dict:
    if STUDIO_CONFIG_PATH.exists():
        try:
            return json.loads(STUDIO_CONFIG_PATH.read_text(encoding="utf-8")).get("voiceover", {})
        except Exception:
            pass
    return {}


def load_studio_voice_defaults(profile: str = "primary") -> tuple[str | None, str]:
    vo = load_studio_voice_config()
    approved = vo.get("approvedVoices", {})
    if profile == "secondary":
        sec = approved.get("secondary", {})
        voice = sec.get("id") or vo.get("secondaryVoice") or DEFAULT_SECONDARY_VOICE_ID
        style = sec.get("style") or vo.get("secondaryDeliveryStyle") or SECONDARY_DELIVERY_STYLE
        return str(voice).strip(), str(style)

    pri = approved.get("primary", {})
    voice = pri.get("id") or vo.get("defaultVoice")
    style = pri.get("style") or vo.get("defaultDeliveryStyle") or DEFAULT_DELIVERY_STYLE
    if isinstance(voice, str) and voice.strip():
        return voice.strip(), str(style)
    return None, str(style)


def load_cached_voice_id(profile: str = "primary") -> str | None:
    if VOICE_CACHE_PATH.exists():
        try:
            data = json.loads(VOICE_CACHE_PATH.read_text(encoding="utf-8"))
            key = "yemeni_cinematic_voice_id" if profile == "secondary" else "yemeni_codera_voice_id"
            vid = data.get(key)
            if isinstance(vid, str) and vid.startswith("voice_"):
                return vid
        except Exception:
            pass
    return None


def save_cached_voice_id(voice_id: str) -> None:
    existing = {}
    if VOICE_CACHE_PATH.exists():
        try:
            existing = json.loads(VOICE_CACHE_PATH.read_text(encoding="utf-8"))
        except Exception:
            existing = {}
    existing["yemeni_codera_voice_id"] = voice_id
    VOICE_CACHE_PATH.write_text(
        json.dumps(existing, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


def resolve_yemeni_voice(
    client: genai.Client | None,
    explicit_voice: str | None,
    recreate: bool,
) -> tuple[str, str]:
    """Resolve (voice_id, base_style) for primary, secondary, or explicit voice IDs."""
    if explicit_voice:
        alias = VOICE_ALIASES.get(explicit_voice.strip().lower())
        if alias:
            cfg_voice, cfg_style = load_studio_voice_defaults(alias)
            if cfg_voice:
                return cfg_voice, cfg_style
            cached = load_cached_voice_id(alias)
            if cached:
                return cached, cfg_style
            return (
                DEFAULT_SECONDARY_VOICE_ID if alias == "secondary" else DEFAULT_PRIMARY_VOICE_ID,
                cfg_style,
            )
        # Explicit raw voice ID or prebuilt name
        _, cfg_style = load_studio_voice_defaults(
            "secondary" if explicit_voice.strip() == DEFAULT_SECONDARY_VOICE_ID else "primary"
        )
        return explicit_voice.strip(), cfg_style

    if not recreate:
        cfg_voice, cfg_style = load_studio_voice_defaults("primary")
        if cfg_voice:
            return cfg_voice, cfg_style
        cached = load_cached_voice_id("primary")
        if cached:
            return cached, cfg_style

    if client is None:
        return DEFAULT_PRIMARY_VOICE_ID, DEFAULT_DELIVERY_STYLE

    # Design a persistent natural Yemeni Arabic CODERA voice persona once and reuse its voice_id
    try:
        created = client.voices.create(
            store=True,
            voice={
                "model": "gemini-3.8-flash-tts",
                "type": "prompted",
                "display_name": "CODERA Yemeni Tech Narrator",
                "gender": "male",
                "language_code": "ar-YE",
                "prompted": {"input": DEFAULT_YEMENI_PERSONA},
            },
        )
        if getattr(created, "id", None):
            save_cached_voice_id(created.id)
            print(f"[CODERA Gemini TTS] Designed persistent Yemeni voice: {created.id}")
            return created.id, DEFAULT_DELIVERY_STYLE
    except Exception as exc:
        print(
            f"[CODERA Gemini TTS] Voice Design unavailable ({type(exc).__name__}: {exc}); "
            "falling back to prebuilt studio voice 'Charon' with Yemeni conversational style.",
            file=sys.stderr,
        )
    return "Charon", DEFAULT_DELIVERY_STYLE


def split_into_utterances(text: str) -> list[str]:
    """Split Arabic script into natural sentence/paragraph utterances without altering verbatim words."""
    utterances: list[str] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        # Split on sentence-ending punctuation while preserving punctuation verbatim
        parts = re.split(r"(?<=[؟?!.!؟])\s+", line)
        for p in parts:
            p = p.strip()
            if p:
                utterances.append(p)
    return utterances or [text.strip()]


def pick_pitch_cue(
    sentence: str,
    idx: int,
    total: int,
    recent_tags: list[str],
    cycle_idx: int,
) -> tuple[str, str, int]:
    """Select a dynamic vocal pitch & intonation cue so each sentence shifts pitch naturally."""
    s = sentence.strip()
    is_first = idx == 0
    is_last = idx == total - 1

    def can_use(tag: str) -> bool:
        return tag not in recent_tags[-2:]

    # Closing CTA / reflection
    if is_last and any(k in s for k in ("تابع كوديرا", "وراء كل تقنية", "نلتقي", "شير الفيديو", "اكتب كلمة")):
        return (
            "warm_closing_resolution",
            "warm inviting mid-low pitch resolution, friendly smiling cadence, smooth confident finish",
            cycle_idx,
        )

    # Series title / episode intro sting
    if any(k in s for k in ("حكاية كوديرا", "الحكاية الأولى", "الحكاية الثانية", "الحكاية الثالثة", "الحكاية الرابعة", "حكايات كوديرا")):
        return (
            "title_dramatic_drop",
            "resonant low-baritone theatrical announcement, slightly slower commanding presence",
            cycle_idx,
        )

    # Opening hook
    if is_first:
        return (
            "opening_hook_lift",
            "elevated intriguing hook pitch, brisk captivating energy with strong vocal lift on key words",
            cycle_idx,
        )

    # Rhetorical question / callback / teaser
    if "?" in s or "؟" in s or any(k in s for k in ("تتذكر", "هل تصدق", "وبكرة بنكتشف", "إيش علاقة")):
        if can_use("curious_question_rise"):
            return (
                "curious_question_rise",
                "lifted playful-curious pitch with upward questioning inflection and lively spark",
                cycle_idx,
            )

    # Mystery / clue / secret emphasis
    if any(k in s for k in ("وركّز", "لها حكاية", "أسرار", "مخفية", "عنده نهار")):
        if can_use("intimate_mystery_dip"):
            return (
                "intimate_mystery_dip",
                "lower hushed intriguing pitch dip, close-to-mic conspiratorial warmth and subtle suspense",
                cycle_idx,
            )

    # Humorous / amused / relatable twist
    if any(k in s for k in ("المضحك", "يتفاجأ", "طريف", "سوداء", "كذبة أبريل", "إبريق شاي")):
        if can_use("amused_conversational_lift"):
            return (
                "amused_conversational_lift",
                "brighter smiling conversational pitch with light amused inflection and playful Yemeni rhythm",
                cycle_idx,
            )

    # Dramatic contrast / conflict / problem
    if any(k in s for k in ("لكن", "وفجأة", "المفاجأة", "مشكلة", "غريب", "تخسر", "ما قدرتش", "ما كانتش", "خطأ")):
        if can_use("contrast_tense_shift"):
            return (
                "contrast_tense_shift",
                "sharper mid-high pitch shift with dramatic contrast, expressive tension and crisp emphasis",
                cycle_idx,
            )

    # True major climax / milestone (not just any '!')
    if any(k in s for k in ("مليار", "أصبحت أول", "أول كاميرا", "نجحوا", "أطلقوا", "استحوذت", "غيرت العالم", "إمبراطورية")):
        if can_use("climax_resonant_peak"):
            return (
                "climax_resonant_peak",
                "elevated resonant climax pitch, bold expressive emphasis and triumphant storytelling punch",
                cycle_idx,
            )

    # Rotate through distinct storytelling registers, avoiding repeating the last 2 contours
    for offset in range(len(STORY_PITCH_CYCLE)):
        pos = (cycle_idx + offset) % len(STORY_PITCH_CYCLE)
        tag, cue = STORY_PITCH_CYCLE[pos]
        if can_use(tag):
            return tag, cue, pos + 1
    tag, cue = STORY_PITCH_CYCLE[cycle_idx % len(STORY_PITCH_CYCLE)]
    return tag, cue, cycle_idx + 1


def build_dynamic_content_blocks(text: str, base_style: str, dynamic_pitch: bool) -> list[dict[str, Any]]:
    """Build single-turn or multi-turn per-sentence content blocks with dynamic pitch annotations."""
    if not dynamic_pitch:
        return [
            {
                "type": "text",
                "text": text,
                "annotations": [
                    {
                        "type": "speech_metadata",
                        "speaker": "Narrator",
                        "style": base_style,
                    }
                ],
            }
        ]

    utterances = split_into_utterances(text)
    blocks: list[dict[str, Any]] = []
    recent_tags: list[str] = []
    cycle_idx = 0
    total = len(utterances)
    for idx, utt in enumerate(utterances):
        tag, pitch_cue, cycle_idx = pick_pitch_cue(utt, idx, total, recent_tags, cycle_idx)
        recent_tags.append(tag)
        turn_style = f"{base_style}; {pitch_cue}"
        blocks.append(
            {
                "type": "text",
                "text": utt,
                "annotations": [
                    {
                        "type": "speech_metadata",
                        "speaker": "Narrator",
                        "style": turn_style,
                    }
                ],
            }
        )
    return blocks


def parse_retry_delay_seconds(exc: Exception) -> float | None:
    resp = getattr(exc, "response", None)
    if resp is not None:
        headers = getattr(resp, "headers", None) or {}
        ra = headers.get("Retry-After") or headers.get("retry-after")
        if ra:
            try:
                val = float(str(ra).strip())
                if val > 0:
                    return val
            except ValueError:
                pass
    msg = str(exc)
    for pat in (
        r"retry\s+in\s+(\d+(?:\.\d+)?)\s*s",
        r"retryDelay[\"']?\s*[:=]\s*[\"']?(\d+(?:\.\d+)?)s",
    ):
        m = re.search(pat, msg, flags=re.IGNORECASE)
        if m:
            try:
                val = float(m.group(1))
                if val > 0:
                    return val
            except ValueError:
                pass
    return None


def extract_audio_bytes(interaction: Any) -> bytes:
    audio = getattr(interaction, "output_audio", None)
    if audio and getattr(audio, "data", None):
        raw = audio.data
        return raw if isinstance(raw, bytes) else base64.b64decode(raw)

    for attr in ("outputs", "steps"):
        for item in getattr(interaction, attr, None) or []:
            if getattr(item, "type", None) == "audio" and getattr(item, "data", None):
                raw = item.data
                return raw if isinstance(raw, bytes) else base64.b64decode(raw)
            for block in getattr(item, "content", None) or []:
                btype = block.get("type") if isinstance(block, dict) else getattr(block, "type", None)
                bdata = block.get("data") if isinstance(block, dict) else getattr(block, "data", None)
                if btype == "audio" and bdata:
                    return bdata if isinstance(bdata, bytes) else base64.b64decode(bdata)

    raise RuntimeError("Gemini TTS response contained no output_audio payload.")


def synthesize_wav(
    client: genai.Client,
    text: str,
    voice: str,
    style: str,
    model: str,
    out_wav: Path,
    dynamic_pitch: bool = True,
) -> Path:
    content_blocks = build_dynamic_content_blocks(text, style, dynamic_pitch=dynamic_pitch)
    speech_cfg = [{"voice": voice}]

    last_exc: Exception | None = None
    interaction = None
    for attempt in range(len(FALLBACK_BACKOFFS) + 1):
        try:
            interaction = client.interactions.create(
                model=model,
                input=[{"type": "user_input", "content": content_blocks}],
                response_format={"type": "audio"},
                generation_config={"speech_config": speech_cfg},
            )
            break
        except Exception as exc:
            last_exc = exc
            msg = str(exc).lower()
            retryable = any(t in msg for t in ("429", "500", "502", "503", "504", "resource_exhausted", "unavailable", "timeout"))
            if not retryable or attempt >= len(FALLBACK_BACKOFFS) or "perday" in msg or "per_day" in msg:
                raise
            delay = parse_retry_delay_seconds(exc) or float(FALLBACK_BACKOFFS[attempt])
            print(f"[CODERA Gemini TTS] Rate limit / temporary error; waiting {delay:.1f}s before retry...", flush=True)
            time.sleep(delay)

    if interaction is None:
        raise last_exc or RuntimeError("Gemini TTS synthesis failed.")

    raw_bytes = extract_audio_bytes(interaction)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    out_wav.write_bytes(raw_bytes)
    return out_wav


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate natural Yemeni Arabic narration with Gemini 3.8 Flash TTS.")
    parser.add_argument("--slug", default="codera-voice-test", help="Project slug")
    parser.add_argument("--text", help="Verbatim Yemeni Arabic narration script")
    parser.add_argument("--file", help="Path to UTF-8 text file containing narration script")
    parser.add_argument(
        "--voice",
        help="Voice profile ('primary'/'1'/'warm' or 'secondary'/'2'/'cinematic') or explicit Gemini voice_<id>",
    )
    parser.add_argument("--style", default=None, help="Optional base delivery style override")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--recreate-voice", action="store_true", help="Design a fresh Yemeni voice persona")
    parser.add_argument("--flat-style", action="store_true", help="Disable per-sentence dynamic pitch variation")
    parser.add_argument("--dry-run-segments", action="store_true", help="Print resolved voice and per-sentence pitch plan without calling the API")
    parser.add_argument("--master", action="store_true", help="Pipe output into remotion/scripts/prepare-audio.mjs (-14.5 LUFS, 60fps)")
    parser.add_argument("--out", help="Optional explicit output WAV path")
    parser.add_argument("--test-only", action="store_true", help="Run a short focused connectivity & voice test")
    args = parser.parse_args()

    if args.test_only:
        script_text = "يا هلا والله، اليوم بنشوف كيف نخلي شغلك البرمجي بالذكاء الاصطناعي أسرع وأذكى مع كوديرا."
    elif args.file:
        script_text = Path(args.file).read_text(encoding="utf-8").strip()
    elif args.text:
        script_text = args.text.strip()
    else:
        print("Error: Provide --text, --file, or --test-only.", file=sys.stderr)
        return 2

    dynamic_pitch = not args.flat_style

    if args.dry_run_segments:
        voice, cfg_style = resolve_yemeni_voice(None, args.voice, False)
        delivery_style = args.style or cfg_style
        blocks = build_dynamic_content_blocks(script_text, delivery_style, dynamic_pitch=dynamic_pitch)
        print(f"[Dry Run] voice={voice} | dynamic_pitch={dynamic_pitch} | turns={len(blocks)}")
        for i, b in enumerate(blocks, 1):
            print(f"  {i}. {b['text']}\n     -> {b['annotations'][0]['style']}")
        return 0

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        env_file = REPO_ROOT / ".env"
        if env_file.exists():
            for raw_line in env_file.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()
                if line.startswith("GEMINI_API_KEY=") and not line.startswith("#"):
                    api_key = line.split("=", 1)[1].strip().strip('"').strip("'")
                    break
    if not api_key:
        print("Error: GEMINI_API_KEY environment variable (or gitignored .env) is not set.", file=sys.stderr)
        return 2

    client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
    voice, cfg_style = resolve_yemeni_voice(client, args.voice, args.recreate_voice)
    delivery_style = args.style or cfg_style

    out_wav = (
        Path(args.out).resolve()
        if args.out
        else REPO_ROOT / "media" / "audio" / f"{args.slug}-gemini-raw.wav"
    )
    synthesize_wav(
        client,
        script_text,
        voice,
        delivery_style,
        args.model,
        out_wav,
        dynamic_pitch=dynamic_pitch,
    )
    print(
        f"[CODERA Gemini TTS] Synthesized WAV ({out_wav.stat().st_size} bytes) -> {out_wav} "
        f"(voice={voice}, dynamic_pitch={dynamic_pitch})"
    )

    if args.master and not args.test_only:
        prep = REPO_ROOT / "remotion" / "scripts" / "prepare-audio.mjs"
        subprocess.run(
            ["node", str(prep), str(out_wav), args.slug, "--clean", "--fps=60", "--mood=serenity"],
            check=True,
        )

    return 0


if __name__ == "__main__":
    sys.exit(main())

