#!/usr/bin/env python3
"""
CODERA Studio — Strict Non-Musical Audio Compliance Engine & Acoustic Auditor

Enforces zero-tolerance non-musical audio requirements across all library assets,
newly acquired sounds, sound design plans, and final mixes:
  - FORBIDDEN: musical instruments, instrumental music, musical beats/loops,
    melodic stingers, chords, bells, chimes, synth pads/risers, instrument imitations,
    or artificially pitched/melodic vocalizations.
  - ALLOWED: natural environmental ambience, realistic Foley, non-musical cinematic
    effects (broadband air whooshes, physical low-end thuds, non-tonal textures),
    natural unprocessed human vocalizations (non-melodic), and intentional silence.
  - UNCERTAINTY RULE: When uncertain, ALWAYS fall back to natural ambience or silence.

Usage:
  python3 tools/scripts/sound_compliance.py --check <audio.wav>
  python3 tools/scripts/sound_compliance.py --audit-dir remotion/public/sfx
  python3 tools/scripts/sound_compliance.py --audit-plan remotion/src/projects/<slug>/soundDesign.json
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[2]
REMOTION_ROOT = REPO_ROOT / "remotion"

# Strictly forbidden musical / instrumental / melodic / rhythmic metadata tokens
FORBIDDEN_NAME_TOKENS = (
    "music",
    "bgm",
    "soundtrack",
    "melody",
    "melodic",
    "chord",
    "chime",
    "bell",
    "ding",
    "ring",
    "jingle",
    "song",
    "anthem",
    "beat",
    "drum",
    "snare",
    "kick-loop",
    "hihat",
    "cymbal",
    "percussion",
    "piano",
    "guitar",
    "violin",
    "cello",
    "strings",
    "brass",
    "trumpet",
    "flute",
    "harp",
    "marimba",
    "xylophone",
    "kalimba",
    "organ",
    "synth",
    "arpeggio",
    "pad",
    "bassline",
    "bass-swell",
    "shimmer",
    "bloom",
    "notify-ring",
    "phone-notify",
    "short-riser",
    "riser",
    "pop-trio",
    "autotune",
    "choir",
    "singing",
    "humming",
    "lullaby",
)

FORBIDDEN_TOKEN_RE = re.compile(
    r"(?:^|[^a-z0-9])(" + "|".join(re.escape(t) for t in FORBIDDEN_NAME_TOKENS) + r")(?:$|[^a-z0-9])",
    flags=re.IGNORECASE,
)


def load_mono_float(audio_path: Path, target_sr: int = 24000) -> tuple[np.ndarray, int]:
    """Load any WAV/MP3/OGG/FLAC as mono float32 normalized to [-1, 1]."""
    if audio_path.suffix.lower() == ".wav":
        try:
            with wave.open(str(audio_path), "rb") as wf:
                sr = wf.getframerate()
                n_ch = wf.getnchannels()
                sw = wf.getsampwidth()
                n_frames = wf.getnframes()
                raw = wf.readframes(n_frames)
                if sw == 2:
                    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
                    if n_ch > 1:
                        data = data.reshape(-1, n_ch).mean(axis=1)
                    return data, sr
        except Exception:
            pass

    # Fallback decode via ffmpeg to 24kHz mono s16le
    proc = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(audio_path),
            "-ac",
            "1",
            "-ar",
            str(target_sr),
            "-f",
            "s16le",
            "pipe:1",
        ],
        capture_output=True,
        check=True,
    )
    data = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    return data, target_sr


def analyze_non_musical_compliance(
    audio_path: Path,
    category_hint: str | None = None,
    tags: list[str] | None = None,
) -> dict[str, Any]:
    """
    Perform strict metadata + DSP spectral harmonicity + rhythmic beat audit.

    Returns:
      {
        "path": str,
        "verdict": "PASS" | "REJECT_MUSICAL" | "UNCERTAIN_FALLBACK_SILENCE",
        "compliant": bool,
        "reasons": list[str],
        "metrics": {...}
      }
    """
    reasons: list[str] = []
    if not audio_path.exists():
        return {
            "path": str(audio_path),
            "verdict": "UNCERTAIN_FALLBACK_SILENCE",
            "compliant": False,
            "reasons": ["File does not exist."],
            "metrics": {},
        }

    # 1. Filename & metadata/tag musicality check
    meta_blob = " ".join([audio_path.stem, *(tags or [])])
    name_hits = FORBIDDEN_TOKEN_RE.findall(meta_blob)
    if name_hits:
        reasons.append(f"Forbidden musical/instrument metadata token(s): {sorted(set(h.lower() for h in name_hits))}")

    # 2. Load waveform
    try:
        samples, sr = load_mono_float(audio_path)
    except Exception as exc:
        return {
            "path": str(audio_path),
            "verdict": "UNCERTAIN_FALLBACK_SILENCE",
            "compliant": False,
            "reasons": [f"Unable to decode audio for compliance verification: {exc}"],
            "metrics": {},
        }

    duration_sec = len(samples) / max(1, sr)
    rms_all = float(np.sqrt(np.mean(samples**2))) if len(samples) else 0.0
    peak_all = float(np.max(np.abs(samples))) if len(samples) else 0.0

    if duration_sec < 0.03 or peak_all < 1e-4:
        return {
            "path": str(audio_path),
            "verdict": "PASS",
            "compliant": True,
            "reasons": ["Near-silent audio (compliant)."],
            "metrics": {
                "duration_sec": round(duration_sec, 3),
                "sample_rate": sr,
                "rms_db": -90.0,
                "peak_db": -90.0,
            },
        }

    # 3. Short-time Fourier spectral analysis (musical pitch band: 130 Hz - 5200 Hz)
    win_len = min(4096, max(512, 1 << int(np.floor(np.log2(max(512, len(samples)))))))
    hop = max(256, win_len // 4)
    window = np.hanning(win_len).astype(np.float32)
    freqs = np.fft.rfftfreq(win_len, d=1.0 / sr)
    music_mask = (freqs >= 130.0) & (freqs <= 5200.0)
    music_freqs = freqs[music_mask]

    if len(samples) < win_len:
        padded = np.zeros(win_len, dtype=np.float32)
        padded[: len(samples)] = samples
        frame_starts = [0]
        src = padded
    else:
        frame_starts = list(range(0, len(samples) - win_len + 1, hop))
        src = samples

    # Cap frame count for long ambience files (sample evenly across full file)
    if len(frame_starts) > 240:
        step = len(frame_starts) / 240.0
        frame_starts = [frame_starts[int(i * step)] for i in range(240)]

    tonal_frames = 0
    harmonic_frames = 0
    active_frames = 0
    peak_prom_list: list[float] = []
    flatness_list: list[float] = []
    dominant_f0s: list[float] = []

    frame_rms_thresh = max(rms_all * 0.2, 0.002)

    for st in frame_starts:
        seg = src[st : st + win_len]
        f_rms = float(np.sqrt(np.mean(seg**2)))
        if f_rms < frame_rms_thresh:
            continue
        active_frames += 1

        spec = np.abs(np.fft.rfft(seg * window)) + 1e-10
        band = spec[music_mask]
        if band.size < 16:
            continue

        # Spectral flatness (1.0 = pure broadband noise, ~0.0 = narrowband musical tones)
        geo_mean = float(np.exp(np.mean(np.log(band))))
        arith_mean = float(np.mean(band))
        flatness = geo_mean / max(arith_mean, 1e-10)
        flatness_list.append(flatness)

        # Peak-to-median prominence in dB
        median_mag = float(np.median(band))
        peak_idx = int(np.argmax(band))
        peak_mag = float(band[peak_idx])
        prom_db = 20.0 * np.log10(peak_mag / max(median_mag, 1e-10))
        peak_prom_list.append(prom_db)

        f0 = float(music_freqs[peak_idx])
        # Narrowband tonal check: sharp peak >22 dB above broadband floor AND low flatness
        is_narrow_tone = prom_db > 22.0 and flatness < 0.22
        if is_narrow_tone:
            tonal_frames += 1
            dominant_f0s.append(f0)

            # Check harmonic comb (2*f0 or 3*f0 present as distinct peaks -> pitched instrument/chord)
            harm_hits = 0
            for mult in (2.0, 3.0):
                hf = f0 * mult
                if hf < 5100.0:
                    near = np.abs(music_freqs - hf) <= max(25.0, hf * 0.025)
                    if np.any(near):
                        h_peak = float(np.max(band[near]))
                        if 20.0 * np.log10(h_peak / max(median_mag, 1e-10)) > 16.0:
                            harm_hits += 1
            if harm_hits >= 1 or prom_db > 30.0:
                harmonic_frames += 1

    active_denom = max(1, active_frames)
    tonal_ratio = tonal_frames / active_denom
    harmonic_ratio = harmonic_frames / active_denom
    median_prom_db = float(np.median(peak_prom_list)) if peak_prom_list else 0.0
    p90_prom_db = float(np.percentile(peak_prom_list, 90)) if peak_prom_list else 0.0
    median_flatness = float(np.median(flatness_list)) if flatness_list else 1.0

    # Sustained tonal duration estimate
    sustained_tonal_sec = tonal_frames * (hop / max(1, sr))

    # Pitch stability check (sustained musical notes stay on stable frequencies)
    pitch_stability = 0.0
    if len(dominant_f0s) >= 4:
        diffs = np.abs(np.diff(dominant_f0s)) / np.maximum(dominant_f0s[:-1], 1.0)
        pitch_stability = float(np.mean(diffs < 0.03))

    # 4. Periodic musical beat / rhythmic loop detector (only meaningful for clips >= 1.8s)
    beat_periodicity = 0.0
    if duration_sec >= 1.8 and category_hint not in ("foley-clock",):
        env_hop = max(1, int(sr * 0.01))  # 100 Hz envelope
        n_env = len(samples) // env_hop
        if n_env >= 160:
            env = np.sqrt(np.mean(samples[: n_env * env_hop].reshape(n_env, env_hop) ** 2, axis=1))
            onset = np.maximum(0.0, np.diff(env))
            onset = onset - np.mean(onset)
            norm = float(np.dot(onset, onset))
            if norm > 1e-8:
                ac = np.correlate(onset, onset, mode="full")[len(onset) - 1 :] / norm
                # 65 BPM to 175 BPM -> lag 0.34s to 0.92s (34..92 frames @ 100Hz)
                lo, hi = 34, min(92, len(ac) - 1)
                if hi > lo:
                    beat_periodicity = float(np.max(ac[lo:hi]))

    # 5. Decision thresholds (strict zero-tolerance for musical tones, chimes, chords, synths, beats)
    is_vocal = category_hint == "vocal"

    if not is_vocal:
        if harmonic_ratio >= 0.28 and sustained_tonal_sec >= 0.16:
            reasons.append(
                f"Harmonic musical/tonal signature detected (harmonic_ratio={harmonic_ratio:.2f}, "
                f"sustained={sustained_tonal_sec:.2f}s, p90_prom={p90_prom_db:.1f}dB)."
            )
        elif tonal_ratio >= 0.40 and median_prom_db >= 23.0 and median_flatness < 0.18:
            reasons.append(
                f"Sustained pitched tone / instrument-like resonance detected "
                f"(tonal_ratio={tonal_ratio:.2f}, median_prom={median_prom_db:.1f}dB, flatness={median_flatness:.3f})."
            )
        elif pitch_stability >= 0.65 and sustained_tonal_sec >= 0.22 and p90_prom_db >= 27.0:
            reasons.append(
                f"Stable sustained musical pitch detected (stability={pitch_stability:.2f}, "
                f"sustained={sustained_tonal_sec:.2f}s)."
            )
    else:
        # Unprocessed human vocalizations (e.g. crowd murmur, breath, applause) must NOT be melodic singing
        if pitch_stability >= 0.72 and harmonic_ratio >= 0.55 and sustained_tonal_sec >= 0.6:
            reasons.append(
                f"Melodic/sung or processed tonal vocal detected (pitch_stability={pitch_stability:.2f}, "
                f"harmonic_ratio={harmonic_ratio:.2f})."
            )

    if beat_periodicity >= 0.52 and "clock" not in audio_path.stem.lower():
        reasons.append(f"Periodic rhythmic musical beat pattern detected (periodicity={beat_periodicity:.2f}).")

    # Borderline uncertainty gate -> prefer silence/ambience over risking musical sound
    uncertain = False
    if not reasons and not is_vocal:
        if tonal_ratio >= 0.25 and p90_prom_db >= 25.0 and median_flatness < 0.22:
            uncertain = True
            reasons.append(
                f"Borderline tonal prominence (tonal_ratio={tonal_ratio:.2f}, p90_prom={p90_prom_db:.1f}dB); "
                "defaulting to silence/natural ambience per strict policy."
            )

    if reasons and not uncertain:
        verdict = "REJECT_MUSICAL"
        compliant = False
    elif uncertain:
        verdict = "UNCERTAIN_FALLBACK_SILENCE"
        compliant = False
    else:
        verdict = "PASS"
        compliant = True

    return {
        "path": str(audio_path),
        "verdict": verdict,
        "compliant": compliant,
        "reasons": reasons,
        "metrics": {
            "duration_sec": round(duration_sec, 3),
            "sample_rate": sr,
            "rms_db": round(20.0 * np.log10(max(rms_all, 1e-6)), 1),
            "peak_db": round(20.0 * np.log10(max(peak_all, 1e-6)), 1),
            "tonal_ratio": round(tonal_ratio, 3),
            "harmonic_ratio": round(harmonic_ratio, 3),
            "median_prom_db": round(median_prom_db, 1),
            "p90_prom_db": round(p90_prom_db, 1),
            "median_flatness": round(median_flatness, 3),
            "sustained_tonal_sec": round(sustained_tonal_sec, 3),
            "beat_periodicity": round(beat_periodicity, 3),
        },
    }


def audit_directory(directory: Path) -> dict[str, Any]:
    results = []
    for wav_path in sorted(directory.rglob("*.wav")):
        rel = wav_path.relative_to(directory)
        cat_hint = "vocal" if "vocal" in rel.parts else ("foley-clock" if "clock" in wav_path.stem.lower() else None)
        res = analyze_non_musical_compliance(wav_path, category_hint=cat_hint)
        res["relative_path"] = str(rel)
        results.append(res)

    passed = [r for r in results if r["compliant"]]
    rejected = [r for r in results if r["verdict"] == "REJECT_MUSICAL"]
    uncertain = [r for r in results if r["verdict"] == "UNCERTAIN_FALLBACK_SILENCE"]
    return {
        "directory": str(directory),
        "total": len(results),
        "passed": len(passed),
        "rejected_musical": len(rejected),
        "uncertain_excluded": len(uncertain),
        "results": results,
    }


def audit_sound_plan(plan_path: Path) -> dict[str, Any]:
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    issues: list[dict[str, Any]] = []
    checked_files: set[str] = set()

    def verify_asset(rel_src: str, role: str, cat_hint: str | None = None) -> None:
        if not rel_src or rel_src == "silence":
            return
        full = REMOTION_ROOT / "public" / rel_src.lstrip("/")
        key = f"{full}:{cat_hint}"
        if key in checked_files:
            return
        checked_files.add(key)
        res = analyze_non_musical_compliance(full, category_hint=cat_hint)
        if not res["compliant"]:
            issues.append(
                {
                    "type": "FORBIDDEN_MUSICAL_AUDIO",
                    "role": role,
                    "src": rel_src,
                    "verdict": res["verdict"],
                    "message": "; ".join(res["reasons"]),
                }
            )

    for layer in plan.get("ambienceLayers", []):
        if layer.get("mode") != "silence":
            verify_asset(layer.get("src", ""), f"ambience:{layer.get('id', '?')}", "ambience")

    for cue in plan.get("cues", []):
        verify_asset(cue.get("src", ""), f"cue:{cue.get('id', '?')}", cue.get("category"))

    return {
        "plan": str(plan_path),
        "slug": plan.get("slug"),
        "checked_assets": len(checked_files),
        "issues": issues,
        "passed": len(issues) == 0,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Strict Non-Musical Audio Compliance Auditor")
    parser.add_argument("--check", help="Audit a single audio file")
    parser.add_argument("--audit-dir", help="Audit all WAV files under a directory")
    parser.add_argument("--audit-plan", help="Audit all referenced audio assets in a soundDesign.json plan")
    parser.add_argument("--category", default=None, help="Optional category hint (ambience|foley|cinematic|vocal)")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args()

    if args.check:
        res = analyze_non_musical_compliance(Path(args.check), category_hint=args.category)
        if args.json:
            print(json.dumps(res, indent=2, ensure_ascii=False))
        else:
            print(f"[{res['verdict']}] {res['path']} -> {res['metrics']}")
            for r in res["reasons"]:
                print(f"  - {r}")
        return 0 if res["compliant"] else 1

    if args.audit_dir:
        report = audit_directory(Path(args.audit_dir))
        if args.json:
            print(json.dumps(report, indent=2, ensure_ascii=False))
        else:
            print(
                f"Audit {report['directory']}: {report['passed']}/{report['total']} PASS | "
                f"{report['rejected_musical']} REJECT_MUSICAL | {report['uncertain_excluded']} UNCERTAIN"
            )
            for r in report["results"]:
                tag = "PASS" if r["compliant"] else r["verdict"]
                extra = f" — {'; '.join(r['reasons'])}" if r["reasons"] else ""
                print(f"  [{tag:26s}] {r['relative_path']} (flat={r['metrics'].get('median_flatness')}, prom={r['metrics'].get('p90_prom_db')}dB){extra}")
        return 0

    if args.audit_plan:
        report = audit_sound_plan(Path(args.audit_plan))
        if args.json:
            print(json.dumps(report, indent=2, ensure_ascii=False))
        else:
            status = "PASS" if report["passed"] else "FAIL"
            print(f"[{status}] Plan {report['plan']} ({report['checked_assets']} unique assets checked, {len(report['issues'])} issues)")
            for iss in report["issues"]:
                print(f"  - [{iss['verdict']}] {iss['role']} ({iss['src']}): {iss['message']}")
        return 0 if report["passed"] else 1

    parser.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
