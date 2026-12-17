#!/usr/bin/env python3
"""
CODERA Studio — Automated Silence Removal, Repeated-Take Detector & Audio Cleanup Utility
Pairs with `tools/video-use/` and FFmpeg (100% local, zero paid APIs).

Capabilities:
  - Detects and removes dead silences (`silencedetect`) while keeping natural breathing padding
  - Normalizes audio loudness to broadcast standard (-14.5 LUFS, -1.5 dBFS true peak)
  - Optional repeated/false-take detection when supplied with a local Whisper `.captions.json`

Usage:
  python tools/scripts/auto_edit.py <input_video_or_audio> --output <output_path> [--silence-db -32] [--min-silence 0.45] [--pad 0.10] [--normalize]
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def probe_duration(media_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


def detect_silences(media_path: Path, noise_db: float, min_dur: float) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-i",
            str(media_path),
            "-af",
            f"silencedetect=noise={noise_db}dB:d={min_dur}",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
    )
    starts = [float(m.group(1)) for m in re.finditer(r"silence_start:\s*([0-9.]+)", proc.stderr)]
    ends = [float(m.group(1)) for m in re.finditer(r"silence_end:\s*([0-9.]+)", proc.stderr)]
    pairs = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else None
        if e is not None and e > s:
            pairs.append((s, e))
    return pairs


def compute_keep_segments(duration: float, silences: list[tuple[float, float]], pad: float) -> list[tuple[float, float]]:
    if not silences:
        return [(0.0, duration)]
    keeps = []
    cursor = 0.0
    for s, e in silences:
        seg_end = min(duration, s + pad)
        if seg_end > cursor + 0.05:
            keeps.append((round(cursor, 3), round(seg_end, 3)))
        cursor = max(cursor, e - pad)
    if duration - cursor > 0.05:
        keeps.append((round(cursor, 3), round(duration, 3)))
    return keeps or [(0.0, duration)]


def detect_repeated_takes(captions_json: Path) -> list[dict]:
    """Flags consecutive phrases sharing >= 60% leading words (common repeated takes / retakes)."""
    data = json.loads(captions_json.read_text(encoding="utf-8"))
    phrases = data.get("phrases", [])
    flagged = []
    for i in range(len(phrases) - 1):
        w1 = [w["text"].strip() for w in phrases[i].get("words", [])[:4]]
        w2 = [w["text"].strip() for w in phrases[i + 1].get("words", [])[:4]]
        if not w1 or not w2:
            continue
        overlap = sum(1 for a, b in zip(w1, w2) if a == b)
        if overlap / max(1, min(len(w1), len(w2))) >= 0.6:
            flagged.append({
                "takeIndex": i,
                "startSec": phrases[i]["startSec"],
                "endSec": phrases[i]["endSec"],
                "text": " ".join(w["text"] for w in phrases[i]["words"]),
                "reason": "repeated_opening_retake",
            })
    return flagged


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Automated Silence & Take Cleaner")
    parser.add_argument("input", help="Input audio or video file")
    parser.add_argument("--output", required=True, help="Output file path")
    parser.add_argument("--silence-db", type=float, default=-32.0)
    parser.add_argument("--min-silence", type=float, default=0.45)
    parser.add_argument("--pad", type=float, default=0.10)
    parser.add_argument("--normalize", action="store_true", help="Apply EBU R128 -14.5 LUFS loudness normalization")
    parser.add_argument("--captions-json", help="Optional Whisper captions JSON to detect repeated takes")
    parser.add_argument("--dry-run", action="store_true", help="Report cut list without rendering")
    args = parser.parse_args()

    src = Path(args.input)
    out = Path(args.output)
    if not src.exists():
        print(f"[ERROR] Input not found: {src}", file=sys.stderr)
        return 1

    dur = probe_duration(src)
    silences = detect_silences(src, args.silence_db, args.min_silence)
    keeps = compute_keep_segments(dur, silences, args.pad)

    report = {
        "source": str(src),
        "originalDurationSec": round(dur, 3),
        "silencesDetected": len(silences),
        "keepSegments": keeps,
        "estimatedNewDurationSec": round(sum(b - a for a, b in keeps), 3),
        "repeatedTakes": detect_repeated_takes(Path(args.captions_json)) if args.captions_json else [],
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.dry_run:
        return 0

    out.parent.mkdir(parents=True, exist_ok=True)
    is_audio_only = src.suffix.lower() in {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"}

    if is_audio_only:
        parts = []
        for idx, (a, b) in enumerate(keeps):
            parts.append(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[a{idx}]")
        concat_in = "".join(f"[a{i}]" for i in range(len(keeps)))
        norm = ",loudnorm=I=-14.5:TP=-1.5:LRA=9" if args.normalize else ""
        fc = ";".join(parts) + f";{concat_in}concat=n={len(keeps)}:v=0:a=1{norm}[aout]"
        cmd = ["ffmpeg", "-y", "-i", str(src), "-filter_complex", fc, "-map", "[aout]", "-ar", "48000", str(out)]
    else:
        parts = []
        for idx, (a, b) in enumerate(keeps):
            parts.append(f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS[v{idx}]")
            parts.append(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[a{idx}]")
        concat_in = "".join(f"[v{i}][a{i}]" for i in range(len(keeps)))
        if args.normalize:
            fc = ";".join(parts) + f";{concat_in}concat=n={len(keeps)}:v=1:a=1[vout][acat];[acat]loudnorm=I=-14.5:TP=-1.5:LRA=9[aout]"
        else:
            fc = ";".join(parts) + f";{concat_in}concat=n={len(keeps)}:v=1:a=1[vout][aout]"
        cmd = [
            "ffmpeg",
            "-y",
            "-i",
            str(src),
            "-filter_complex",
            fc,
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-c:v",
            "libx264",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-color_range",
            "tv",
            "-c:a",
            "aac",
            "-ar",
            "48000",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(out),
        ]

    subprocess.run(cmd, check=True)
    print(f"[CODERA Auto-Edit] Exported cleaned media -> {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
