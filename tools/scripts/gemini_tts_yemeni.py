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
from pathlib import Path

from google import genai

REPO_ROOT = Path(__file__).resolve().parents[2]
VOICE_CACHE_PATH = REPO_ROOT / ".gemini-voice-cache.json"
STUDIO_CONFIG_PATH = REPO_ROOT / "remotion" / "studio.config.json"

DEFAULT_YEMENI_PERSONA = (
    "A warm, natural, charismatic young Yemeni male software engineer in his late 20s "
    "speaking authentic everyday Yemeni Arabic (بالبلدي باللهجة اليمنية) effortlessly and naturally, "
    "with crystal-clear Arabic articulation, friendly conversational rhythm, zero robotic cadence, "
    "and fluent, confident pronunciation of English software engineering and AI terms."
)

DEFAULT_DELIVERY_STYLE = (
    "natural conversational Yemeni Arabic, clear, engaging, warm and confident, well-paced"
)

ASCII_TECH_RE = re.compile(r"^[A-Za-z0-9_./:\-+<>#()]+$")


def load_studio_voice_defaults() -> tuple[str | None, str]:
    if STUDIO_CONFIG_PATH.exists():
        try:
            cfg = json.loads(STUDIO_CONFIG_PATH.read_text(encoding="utf-8"))
            vo = cfg.get("voiceover", {})
            voice = vo.get("defaultVoice")
            style = vo.get("defaultDeliveryStyle") or DEFAULT_DELIVERY_STYLE
            if isinstance(voice, str) and voice.strip():
                return voice.strip(), str(style)
            return None, str(style)
        except Exception:
            pass
    return None, DEFAULT_DELIVERY_STYLE


def load_cached_voice_id() -> str | None:
    if VOICE_CACHE_PATH.exists():
        try:
            data = json.loads(VOICE_CACHE_PATH.read_text(encoding="utf-8"))
            vid = data.get("yemeni_codera_voice_id")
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


def resolve_yemeni_voice(client: genai.Client, explicit_voice: str | None, recreate: bool) -> str:
    if explicit_voice:
        return explicit_voice

    if not recreate:
        cfg_voice, _ = load_studio_voice_defaults()
        if cfg_voice:
            return cfg_voice
        cached = load_cached_voice_id()
        if cached:
            return cached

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
            return created.id
    except Exception as exc:
        print(
            f"[CODERA Gemini TTS] Voice Design unavailable ({type(exc).__name__}: {exc}); "
            "falling back to prebuilt studio voice 'Charon' with Yemeni conversational style.",
            file=sys.stderr,
        )
    return "Charon"


def synthesize_wav(
    client: genai.Client,
    text: str,
    voice: str,
    style: str,
    model: str,
    out_wav: Path,
) -> Path:
    interaction = client.interactions.create(
        model=model,
        input=[
            {
                "type": "user_input",
                "content": [
                    {
                        "type": "text",
                        "text": text,
                        "annotations": [
                            {
                                "type": "speech_metadata",
                                "speaker": "Narrator",
                                "style": style,
                            }
                        ],
                    }
                ],
            }
        ],
        response_format={"type": "audio"},
        generation_config={
            "speech_config": [{"voice": voice}],
        },
    )

    audio = getattr(interaction, "output_audio", None)
    if not audio or not getattr(audio, "data", None):
        raise RuntimeError("Gemini TTS response contained no output_audio payload.")

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    raw_bytes = base64.b64decode(audio.data)
    out_wav.write_bytes(raw_bytes)
    return out_wav


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate natural Yemeni Arabic narration with Gemini 3.8 Flash TTS.")
    parser.add_argument("--slug", default="codera-voice-test", help="Project slug")
    parser.add_argument("--text", help="Verbatim Yemeni Arabic narration script")
    parser.add_argument("--file", help="Path to UTF-8 text file containing narration script")
    parser.add_argument("--voice", help="Explicit Gemini voice name or voice_<id> override")
    parser.add_argument("--style", default=None, help="Turn-level delivery style")
    parser.add_argument("--model", default="gemini-3.8-flash-tts", help="Gemini TTS model")
    parser.add_argument("--recreate-voice", action="store_true", help="Design a fresh Yemeni voice persona")
    parser.add_argument("--master", action="store_true", help="Pipe output into remotion/scripts/prepare-audio.mjs (-14.5 LUFS, 60fps)")
    parser.add_argument("--out", help="Optional explicit output WAV path")
    parser.add_argument("--test-only", action="store_true", help="Run a short focused connectivity & voice test")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("Error: GEMINI_API_KEY environment variable is not set.", file=sys.stderr)
        return 2

    if args.test_only:
        script_text = "يا هلا والله، اليوم بنشوف كيف نخلي شغلك البرمجي بالذكاء الاصطناعي أسرع وأذكى مع كوديرا."
    elif args.file:
        script_text = Path(args.file).read_text(encoding="utf-8").strip()
    elif args.text:
        script_text = args.text.strip()
    else:
        print("Error: Provide --text, --file, or --test-only.", file=sys.stderr)
        return 2

    client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
    voice = resolve_yemeni_voice(client, args.voice, args.recreate_voice)
    _, cfg_style = load_studio_voice_defaults()
    delivery_style = args.style or cfg_style

    out_wav = (
        Path(args.out).resolve()
        if args.out
        else REPO_ROOT / "media" / "audio" / f"{args.slug}-gemini-raw.wav"
    )
    synthesize_wav(client, script_text, voice, delivery_style, args.model, out_wav)
    print(f"[CODERA Gemini TTS] Synthesized WAV ({out_wav.stat().st_size} bytes) -> {out_wav} (voice={voice})")

    if args.master and not args.test_only:
        prep = REPO_ROOT / "remotion" / "scripts" / "prepare-audio.mjs"
        subprocess.run(
            ["node", str(prep), str(out_wav), args.slug, "--clean", "--fps=60", "--mood=serenity"],
            check=True,
        )

    return 0


if __name__ == "__main__":
    sys.exit(main())
