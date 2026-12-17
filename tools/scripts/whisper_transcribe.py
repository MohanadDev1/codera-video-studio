#!/usr/bin/env python3
"""
CODERA Studio — Local Offline Whisper Speech-to-Text & Arabic RTL Word Caption Generator
Zero paid APIs required. Powered by `faster-whisper` (CTranslate2 CPU/GPU).

Outputs:
  1. `<output>.srt`            — Standard SRT subtitle file
  2. `<output>.captions.json`  — Word-by-word phrases formatted for Remotion `<CoderaCaptions />`
                                 with automatic `isTechTerm` detection for English technical terms.

Usage:
  python tools/scripts/whisper_transcribe.py <input_media> --language ar --model base --output media/captions/demo
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

# Prevent Windows hf_xet download hangs, short read timeouts, and symlink warnings on HuggingFace Hub
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
os.environ.setdefault("HF_HUB_DOWNLOAD_TIMEOUT", "60")

ASCII_TECH_RE = re.compile(r"^[A-Za-z0-9_./:\-+<>#()]+$")


def decode_audio_ffmpeg(media_path: Path, sample_rate: int = 16000) -> np.ndarray:
    """Decode any audio/video file to 16kHz mono float32 PCM via FFmpeg (immune to PyAV version breaks)."""
    proc = subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-i",
            str(media_path),
            "-f",
            "s16le",
            "-ac",
            "1",
            "-acodec",
            "pcm_s16le",
            "-ar",
            str(sample_rate),
            "-",
        ],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def fmt_srt_time(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    h, rem = divmod(ms, 3600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_phrases(words: list[dict], max_words: int = 6, max_gap_sec: float = 0.65) -> list[dict]:
    phrases = []
    buf = []
    for w in words:
        if buf and (len(buf) >= max_words or (w["startSec"] - buf[-1]["endSec"]) > max_gap_sec):
            phrases.append({
                "id": f"p{len(phrases) + 1}",
                "startSec": buf[0]["startSec"],
                "endSec": buf[-1]["endSec"],
                "words": buf,
            })
            buf = []
        buf.append(w)
    if buf:
        phrases.append({
            "id": f"p{len(phrases) + 1}",
            "startSec": buf[0]["startSec"],
            "endSec": buf[-1]["endSec"],
            "words": buf,
        })
    return phrases


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Local Whisper Caption Generator")
    parser.add_argument("input_media", help="Path to audio or video file")
    parser.add_argument("--language", default="ar", help="ISO language code (default: ar)")
    parser.add_argument("--model", default="base", help="Whisper model size: tiny|base|small|medium")
    parser.add_argument("--output", required=True, help="Output base path (without extension)")
    parser.add_argument("--max-words", type=int, default=6, help="Max words per caption phrase")
    args = parser.parse_args()

    src = Path(args.input_media)
    if not src.exists():
        print(f"[ERROR] Input file not found: {src}", file=sys.stderr)
        return 1

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print(
            "[ERROR] faster-whisper is not installed. Run: pip install faster-whisper",
            file=sys.stderr,
        )
        return 2

    print(f"[CODERA Whisper] Loading local model '{args.model}' (int8 CPU)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    print(f"[CODERA Whisper] Decoding & transcribing {src.name} (language={args.language})...")
    audio_pcm = decode_audio_ffmpeg(src, sample_rate=16000)
    segments, info = model.transcribe(
        audio_pcm,
        language=args.language,
        word_timestamps=True,
        vad_filter=True,
    )

    all_words = []
    srt_lines = []
    seg_idx = 1

    for seg in segments:
        text = seg.text.strip()
        if not text:
            continue
        srt_lines.append(
            f"{seg_idx}\n{fmt_srt_time(seg.start)} --> {fmt_srt_time(seg.end)}\n{text}\n"
        )
        seg_idx += 1

        if seg.words:
            for w in seg.words:
                tok = w.word.strip()
                if not tok:
                    continue
                all_words.append({
                    "text": tok,
                    "startSec": round(float(w.start), 3),
                    "endSec": round(float(w.end), 3),
                    "isTechTerm": bool(ASCII_TECH_RE.match(tok)),
                })

    out_base = Path(args.output)
    out_base.parent.mkdir(parents=True, exist_ok=True)

    srt_path = out_base.with_suffix(".srt")
    json_path = out_base.with_name(f"{out_base.name}.captions.json")

    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")
    phrases = build_phrases(all_words, max_words=args.max_words)
    payload = {
        "source": str(src),
        "language": info.language,
        "durationSec": round(float(info.duration), 3),
        "wordCount": len(all_words),
        "phrases": phrases,
    }
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"[CODERA Whisper] SRT written  -> {srt_path}")
    print(f"[CODERA Whisper] JSON written -> {json_path} ({len(all_words)} words, {len(phrases)} phrases)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
