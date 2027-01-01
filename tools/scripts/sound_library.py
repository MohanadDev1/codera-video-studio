#!/usr/bin/env python3
"""
CODERA Studio — Diverse Non-Musical Sound Library, Licensed Acquisition & Anti-Repetition Registry

Manages:
  1. Generating and auditing a rich, 100% verified non-musical CC0 sound library under
     `remotion/public/sfx/adaptive-library/{ambience,foley,cinematic,vocal}/`
     (strictly broadband physical Foley, natural environmental ambience, and non-musical
     air/pressure transitions — ZERO instruments, ZERO melodies, ZERO beats).
  2. Indexing audited-safe existing CC0 assets from `remotion/public/sfx/{studio,codera,tech}/`
     while permanently excluding every musical/tonal/chime/chord/beat asset via `sound_compliance.py`.
  3. Acquiring missing verified CC0 / Public Domain non-musical assets from Wikimedia Commons
     with automatic ffmpeg normalization and mandatory non-musical compliance verification.
  4. Tracking sound usage across videos in `remotion/.sound-asset-registry.json` to prevent
     unnecessary repetition within and across productions.

Usage:
  python3 tools/scripts/sound_library.py --build
  python3 tools/scripts/sound_library.py --audit
  python3 tools/scripts/sound_library.py --acquire "crowd murmur ambience" --category vocal --id crowd-murmur-natural
  python3 tools/scripts/sound_library.py --register <slug>
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
import urllib.parse
import urllib.request
import wave
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from sound_compliance import analyze_non_musical_compliance

REPO_ROOT = SCRIPT_DIR.parents[1]
REMOTION_ROOT = REPO_ROOT / "remotion"
PUBLIC_DIR = REMOTION_ROOT / "public"
SFX_ROOT = PUBLIC_DIR / "sfx"
ADAPTIVE_DIR = SFX_ROOT / "adaptive-library"
CATALOG_PATH = ADAPTIVE_DIR / "catalog.json"
REGISTRY_PATH = REMOTION_ROOT / ".sound-asset-registry.json"

SR = 48000


def write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, sr: int = SR) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    l = np.clip(left, -0.95, 0.95)
    r = np.clip(right, -0.95, 0.95)
    interleaved = np.empty(l.size * 2, dtype=np.int16)
    interleaved[0::2] = np.round(l * 32767.0).astype(np.int16)
    interleaved[1::2] = np.round(r * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(interleaved.tobytes())


def fft_bandpass(x: np.ndarray, low_hz: float, high_hz: float, sr: int = SR, order_rolloff: float = 2.0) -> np.ndarray:
    """Zero-phase broadband FFT filter (pure noise shaping, zero resonant tonal ringing)."""
    n = x.size
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(x)
    gain = np.ones_like(freqs, dtype=np.float64)
    if low_hz > 1.0:
        gain *= 1.0 / np.sqrt(1.0 + (low_hz / np.maximum(freqs, 0.5)) ** (2.0 * order_rolloff))
    if high_hz < sr * 0.49:
        gain *= 1.0 / np.sqrt(1.0 + (freqs / max(high_hz, 1.0)) ** (2.0 * order_rolloff))
    gain[0] = 0.0
    return np.fft.irfft(spec * gain, n=n).astype(np.float32)


def pink_noise(rng: np.random.Generator, n: int) -> np.ndarray:
    white = rng.standard_normal(n).astype(np.float64)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    spec = np.fft.rfft(white)
    scale = 1.0 / np.maximum(freqs, 18.0) ** 0.55
    scale[0] = 0.0
    out = np.fft.irfft(spec * scale, n=n)
    out /= max(float(np.max(np.abs(out))), 1e-6)
    return out.astype(np.float32)


def brown_noise(rng: np.random.Generator, n: int) -> np.ndarray:
    white = rng.standard_normal(n).astype(np.float64)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    spec = np.fft.rfft(white)
    scale = 1.0 / np.maximum(freqs, 14.0) ** 0.95
    scale[0] = 0.0
    out = np.fft.irfft(spec * scale, n=n)
    out /= max(float(np.max(np.abs(out))), 1e-6)
    return out.astype(np.float32)


def raised_cosine_fade(x: np.ndarray, fi_sec: float, fo_sec: float, sr: int = SR) -> np.ndarray:
    out = x.copy()
    fi = min(int(fi_sec * sr), out.size // 3)
    fo = min(int(fo_sec * sr), out.size // 2)
    if fi > 1:
        t = np.linspace(0.0, np.pi, fi, dtype=np.float32)
        out[:fi] *= 0.5 - 0.5 * np.cos(t)
    if fo > 1:
        t = np.linspace(0.0, np.pi, fo, dtype=np.float32)
        out[-fo:] *= 0.5 + 0.5 * np.cos(t)
    return out


def normalize_peak(l: np.ndarray, r: np.ndarray, target_peak: float = 0.65) -> tuple[np.ndarray, np.ndarray]:
    pk = max(float(np.max(np.abs(l))), float(np.max(np.abs(r))), 1e-6)
    scale = target_peak / pk
    return (l * scale).astype(np.float32), (r * scale).astype(np.float32)


def stereo_pair(rng: np.random.Generator, base_l: np.ndarray, base_r: np.ndarray, width: float = 0.35) -> tuple[np.ndarray, np.ndarray]:
    mid = 0.5 * (base_l + base_r)
    side = 0.5 * (base_l - base_r) * width
    return (mid + side).astype(np.float32), (mid - side).astype(np.float32)


def synth_ambience(kind: str, seed: int, dur_sec: float = 20.0) -> tuple[np.ndarray, np.ndarray]:
    """Generate 100% broadband non-musical natural environmental ambience beds."""
    rng = np.random.default_rng(seed)
    n = int(dur_sec * SR)
    t = np.arange(n, dtype=np.float32) / SR

    # Smooth stochastic slow wind/air modulation (strictly aperiodic, zero musical LFO beat!)
    mod_raw = fft_bandpass(rng.standard_normal(n).astype(np.float32), 0.04, 0.35)
    mod_raw /= max(float(np.max(np.abs(mod_raw))), 1e-6)

    if kind == "room-quiet-studio":
        l = fft_bandpass(pink_noise(rng, n), 55, 1600) * (0.85 + 0.12 * mod_raw)
        r = fft_bandpass(pink_noise(rng, n), 55, 1600) * (0.85 + 0.12 * np.roll(mod_raw, 4000))
        l, r = stereo_pair(rng, l, r, width=0.25)
        l, r = normalize_peak(l, r, 0.28)
    elif kind == "office-airflow-soft":
        l = fft_bandpass(pink_noise(rng, n), 70, 2600) * 0.7 + fft_bandpass(brown_noise(rng, n), 45, 320) * 0.5
        r = fft_bandpass(pink_noise(rng, n), 70, 2600) * 0.7 + fft_bandpass(brown_noise(rng, n), 45, 320) * 0.5
        env = 0.88 + 0.10 * mod_raw
        l, r = stereo_pair(rng, l * env, r * env, width=0.35)
        l, r = normalize_peak(l, r, 0.34)
    elif kind == "server-rack-airflow":
        # Pure broadband ventilation noise (wideband 180-5800 Hz + sub airflow, zero tonal hum!)
        l = fft_bandpass(pink_noise(rng, n), 160, 5600) * 0.65 + fft_bandpass(brown_noise(rng, n), 60, 420) * 0.45
        r = fft_bandpass(pink_noise(rng, n), 160, 5600) * 0.65 + fft_bandpass(brown_noise(rng, n), 60, 420) * 0.45
        l, r = stereo_pair(rng, l, r, width=0.40)
        l, r = normalize_peak(l, r, 0.36)
    elif kind == "rain-soft-window":
        bed_l = fft_bandpass(pink_noise(rng, n), 380, 7200) * (0.65 + 0.20 * mod_raw)
        bed_r = fft_bandpass(pink_noise(rng, n), 380, 7200) * (0.65 + 0.20 * np.roll(mod_raw, 9000))
        # Add hundreds of micro broadband raindrop patters
        drops_l = np.zeros(n, dtype=np.float32)
        drops_r = np.zeros(n, dtype=np.float32)
        for _ in range(int(dur_sec * 42)):
            pos = int(rng.integers(0, n - 900))
            dlen = int(rng.integers(180, 620))
            dt = np.arange(dlen, dtype=np.float32) / SR
            burst = rng.standard_normal(dlen).astype(np.float32) * np.exp(-dt * rng.uniform(55.0, 140.0))
            pan = float(rng.uniform(0.15, 0.85))
            amp = float(rng.uniform(0.08, 0.28))
            drops_l[pos : pos + dlen] += burst * amp * (1.0 - pan)
            drops_r[pos : pos + dlen] += burst * amp * pan
        l = bed_l * 0.6 + fft_bandpass(drops_l, 900, 8200)
        r = bed_r * 0.6 + fft_bandpass(drops_r, 900, 8200)
        l, r = normalize_peak(l, r, 0.48)
    elif kind == "wind-open-breeze":
        gust = 0.45 + 0.45 * (0.5 + 0.5 * mod_raw)
        gust_r = 0.45 + 0.45 * (0.5 + 0.5 * np.roll(mod_raw, 18000))
        l = fft_bandpass(pink_noise(rng, n), 120, 1400) * gust + fft_bandpass(brown_noise(rng, n), 45, 360) * 0.4
        r = fft_bandpass(pink_noise(rng, n), 120, 1400) * gust_r + fft_bandpass(brown_noise(rng, n), 45, 360) * 0.4
        l, r = stereo_pair(rng, l, r, width=0.55)
        l, r = normalize_peak(l, r, 0.42)
    elif kind == "wind-high-altitude":
        gust = 0.40 + 0.55 * (0.5 + 0.5 * mod_raw)
        l = fft_bandpass(pink_noise(rng, n), 240, 2900) * gust
        r = fft_bandpass(pink_noise(rng, n), 240, 2900) * np.roll(gust, 12000)
        l, r = stereo_pair(rng, l, r, width=0.60)
        l, r = normalize_peak(l, r, 0.44)
    elif kind == "cafe-room-warmth":
        # Warm indoor acoustic space + subtle sparse distant non-tonal table/cup micro-textures
        l = fft_bandpass(brown_noise(rng, n), 80, 1200) * 0.55 + fft_bandpass(pink_noise(rng, n), 250, 2400) * 0.35
        r = fft_bandpass(brown_noise(rng, n), 80, 1200) * 0.55 + fft_bandpass(pink_noise(rng, n), 250, 2400) * 0.35
        for _ in range(int(dur_sec * 3)):
            pos = int(rng.integers(SR // 2, n - 4000))
            dlen = int(rng.integers(600, 2400))
            dt = np.arange(dlen, dtype=np.float32) / SR
            tex = rng.standard_normal(dlen).astype(np.float32) * np.sin(np.pi * np.linspace(0, 1, dlen)) * 0.08
            tex = fft_bandpass(tex, 500, 3200)
            pan = float(rng.uniform(0.2, 0.8))
            l[pos : pos + dlen] += tex * (1.0 - pan)
            r[pos : pos + dlen] += tex * pan
        l, r = stereo_pair(rng, l, r, width=0.45)
        l, r = normalize_peak(l, r, 0.36)
    elif kind == "night-outdoor-air":
        gust = 0.60 + 0.32 * (0.5 + 0.5 * mod_raw)
        l = fft_bandpass(brown_noise(rng, n), 45, 780) * gust + fft_bandpass(pink_noise(rng, n), 180, 2200) * 0.25
        r = fft_bandpass(brown_noise(rng, n), 45, 780) * np.roll(gust, 15000) + fft_bandpass(pink_noise(rng, n), 180, 2200) * 0.25
        l, r = stereo_pair(rng, l, r, width=0.50)
        l, r = normalize_peak(l, r, 0.34)
    elif kind == "workshop-factory-air":
        # Non-rhythmic distant industrial air duct / space rumble
        l = fft_bandpass(brown_noise(rng, n), 50, 620) * (0.75 + 0.18 * mod_raw) + fft_bandpass(pink_noise(rng, n), 220, 3400) * 0.32
        r = fft_bandpass(brown_noise(rng, n), 50, 620) * (0.75 + 0.18 * np.roll(mod_raw, 11000)) + fft_bandpass(pink_noise(rng, n), 220, 3400) * 0.32
        l, r = stereo_pair(rng, l, r, width=0.40)
        l, r = normalize_peak(l, r, 0.38)
    elif kind == "ocean-distant-surf":
        # Slow aperiodic rolling wave envelope (period ~5.5-8s irregular)
        wave_mod = fft_bandpass(rng.standard_normal(n).astype(np.float32), 0.05, 0.18)
        wave_mod = (wave_mod - np.min(wave_mod)) / max(float(np.ptp(wave_mod)), 1e-6)
        surf_env = 0.22 + 0.78 * (wave_mod**1.6)
        l = fft_bandpass(pink_noise(rng, n), 110, 3200) * surf_env
        r = fft_bandpass(pink_noise(rng, n), 110, 3200) * np.roll(surf_env, 14000)
        l, r = stereo_pair(rng, l, r, width=0.55)
        l, r = normalize_peak(l, r, 0.44)
    else:
        raise ValueError(f"Unknown ambience kind: {kind}")

    return raised_cosine_fade(l, 0.35, 0.55), raised_cosine_fade(r, 0.35, 0.55)


def synth_foley(kind: str, seed: int) -> tuple[np.ndarray, np.ndarray]:
    """Generate realistic, unpitched physical Foley sounds (strictly broadband transients/friction)."""
    rng = np.random.default_rng(seed)

    if kind == "paper-page-turn":
        dur = 0.62
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.exp(-((t - 0.16) / 0.085) ** 2) * 0.75 + np.exp(-((t - 0.36) / 0.11) ** 2) * 1.0
        l = fft_bandpass(rng.standard_normal(n).astype(np.float32), 1100, 9500) * env
        r = fft_bandpass(rng.standard_normal(n).astype(np.float32), 1100, 9500) * env
        l, r = stereo_pair(rng, l, r, width=0.38)
        l, r = normalize_peak(l, r, 0.68)
    elif kind == "paper-folder-shuffle":
        dur = 1.05
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = (
            np.exp(-((t - 0.18) / 0.09) ** 2) * 0.7
            + np.exp(-((t - 0.44) / 0.13) ** 2) * 0.95
            + np.exp(-((t - 0.74) / 0.11) ** 2) * 0.65
        )
        l = fft_bandpass(rng.standard_normal(n).astype(np.float32), 850, 8200) * env
        r = fft_bandpass(rng.standard_normal(n).astype(np.float32), 850, 8200) * env
        l, r = stereo_pair(rng, l, r, width=0.45)
        l, r = normalize_peak(l, r, 0.64)
    elif kind == "coffee-pour-liquid":
        dur = 2.4
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        stream_env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.35)
        l = fft_bandpass(pink_noise(rng, n), 550, 6500) * stream_env * 0.55
        r = fft_bandpass(pink_noise(rng, n), 550, 6500) * stream_env * 0.55
        # Organic irregular pouring splashes/bubbles (broadband)
        for _ in range(95):
            pos = int(rng.integers(int(0.1 * SR), n - 1200))
            dlen = int(rng.integers(240, 950))
            dt = np.arange(dlen, dtype=np.float32) / SR
            drop = rng.standard_normal(dlen).astype(np.float32) * np.exp(-dt * rng.uniform(35.0, 90.0))
            drop = fft_bandpass(drop, rng.uniform(700, 1800), rng.uniform(3200, 7000))
            amp = float(rng.uniform(0.12, 0.35))
            l[pos : pos + dlen] += drop * amp
            r[pos : pos + dlen] += drop * amp * float(rng.uniform(0.8, 1.1))
        l, r = stereo_pair(rng, l, r, width=0.30)
        l, r = normalize_peak(l, r, 0.66)
    elif kind == "wood-desk-knock":
        dur = 0.28
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        body = fft_bandpass(rng.standard_normal(n).astype(np.float32), 140, 780) * np.exp(-t * 36.0)
        attack = fft_bandpass(rng.standard_normal(n).astype(np.float32), 900, 4200) * np.exp(-t * 140.0) * 0.5
        mono = body + attack
        l, r = normalize_peak(mono, mono * 0.96, 0.72)
    elif kind == "metal-latch-click":
        dur = 0.26
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        c1 = fft_bandpass(rng.standard_normal(n).astype(np.float32), 1400, 9800) * np.exp(-t * 130.0)
        c2_t = np.maximum(0.0, t - 0.055)
        c2 = fft_bandpass(rng.standard_normal(n).astype(np.float32), 900, 6800) * (t >= 0.055) * np.exp(-c2_t * 95.0) * 0.75
        mono = c1 + c2
        l, r = normalize_peak(mono, mono * 0.95, 0.68)
    elif kind == "footsteps-corridor":
        # Deliberately irregular human pacing (not rhythmic beat!)
        dur = 2.6
        n = int(dur * SR)
        l = np.zeros(n, dtype=np.float32)
        r = np.zeros(n, dtype=np.float32)
        step_times = [0.18, 0.74, 1.38, 1.93]
        for idx, st in enumerate(step_times):
            pos = int(st * SR)
            slen = int(0.24 * SR)
            dt = np.arange(slen, dtype=np.float32) / SR
            heel = fft_bandpass(rng.standard_normal(slen).astype(np.float32), 90, 680) * np.exp(-dt * 42.0)
            scuff = fft_bandpass(rng.standard_normal(slen).astype(np.float32), 1200, 5200) * np.exp(-dt * 65.0) * 0.35
            step = (heel + scuff) * float(rng.uniform(0.75, 1.0))
            pan = 0.42 if idx % 2 == 0 else 0.58
            l[pos : pos + slen] += step * (1.0 - pan)
            r[pos : pos + slen] += step * pan
        l, r = normalize_peak(l, r, 0.66)
    elif kind == "pen-sketch-paper":
        dur = 1.4
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.zeros(n, dtype=np.float32)
        for center, w in [(0.22, 0.08), (0.56, 0.11), (0.94, 0.09), (1.20, 0.06)]:
            env += np.exp(-((t - center) / w) ** 2) * float(rng.uniform(0.65, 1.0))
        l = fft_bandpass(rng.standard_normal(n).astype(np.float32), 1800, 9200) * env
        r = fft_bandpass(rng.standard_normal(n).astype(np.float32), 1800, 9200) * env
        l, r = stereo_pair(rng, l, r, width=0.25)
        l, r = normalize_peak(l, r, 0.58)
    elif kind == "cardboard-box-slide":
        dur = 0.72
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4
        l = fft_bandpass(pink_noise(rng, n), 180, 2600) * env
        r = fft_bandpass(pink_noise(rng, n), 180, 2600) * env
        l, r = stereo_pair(rng, l, r, width=0.35)
        l, r = normalize_peak(l, r, 0.62)
    elif kind == "printer-roller-feed":
        dur = 1.15
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.minimum(1.0, t / 0.12) * np.minimum(1.0, (dur - t) / 0.18)
        motor_air = fft_bandpass(pink_noise(rng, n), 240, 2800) * 0.6
        paper = fft_bandpass(rng.standard_normal(n).astype(np.float32), 1600, 7500) * 0.45
        l = (motor_air + paper) * env
        r = (fft_bandpass(pink_noise(rng, n), 240, 2800) * 0.6 + fft_bandpass(rng.standard_normal(n).astype(np.float32), 1600, 7500) * 0.45) * env
        l, r = stereo_pair(rng, l, r, width=0.30)
        l, r = normalize_peak(l, r, 0.58)
    elif kind == "rain-drop-close":
        dur = 0.34
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        splash = fft_bandpass(rng.standard_normal(n).astype(np.float32), 900, 7400) * np.exp(-t * 32.0)
        body = fft_bandpass(rng.standard_normal(n).astype(np.float32), 250, 950) * np.exp(-t * 58.0) * 0.6
        l, r = normalize_peak(splash + body, (splash + body) * 0.94, 0.66)
    else:
        raise ValueError(f"Unknown foley kind: {kind}")

    return raised_cosine_fade(l, 0.006, 0.03), raised_cosine_fade(r, 0.006, 0.03)


def synth_cinematic(kind: str, seed: int) -> tuple[np.ndarray, np.ndarray]:
    """Generate strictly non-musical cinematic effects (pure broadband air, physical pressure, static)."""
    rng = np.random.default_rng(seed)

    if kind == "air-whoosh-fast":
        dur = 0.52
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.exp(-((t - 0.21) / 0.105) ** 2)
        pan_l = np.linspace(1.0, 0.45, n, dtype=np.float32)
        pan_r = np.linspace(0.45, 1.0, n, dtype=np.float32)
        base_l = fft_bandpass(pink_noise(rng, n), 180, 4200) * env * pan_l
        base_r = fft_bandpass(pink_noise(rng, n), 180, 4200) * env * pan_r
        l, r = normalize_peak(base_l, base_r, 0.70)
    elif kind == "air-whoosh-deep":
        dur = 0.88
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.exp(-((t - 0.36) / 0.18) ** 2)
        l = fft_bandpass(brown_noise(rng, n), 55, 1100) * env + fft_bandpass(pink_noise(rng, n), 220, 2200) * env * 0.35
        r = fft_bandpass(brown_noise(rng, n), 55, 1100) * env + fft_bandpass(pink_noise(rng, n), 220, 2200) * env * 0.35
        l, r = stereo_pair(rng, l, r, width=0.45)
        l, r = normalize_peak(l, r, 0.72)
    elif kind == "air-whoosh-silk":
        dur = 0.65
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.exp(-((t - 0.28) / 0.15) ** 2)
        l = fft_bandpass(pink_noise(rng, n), 380, 5600) * env
        r = fft_bandpass(pink_noise(rng, n), 380, 5600) * env
        l, r = stereo_pair(rng, l, r, width=0.50)
        l, r = normalize_peak(l, r, 0.56)
    elif kind == "pressure-thud-physical":
        # Strictly broadband noise-sculpted physical low thud (ZERO pitched sine!)
        dur = 0.55
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        low_air = fft_bandpass(brown_noise(rng, n), 32, 165) * np.exp(-t * 8.5)
        body = fft_bandpass(pink_noise(rng, n), 160, 720) * np.exp(-t * 22.0) * 0.55
        crack = fft_bandpass(rng.standard_normal(n).astype(np.float32), 800, 3400) * np.exp(-t * 85.0) * 0.25
        mono = low_air + body + crack
        l, r = normalize_peak(mono, mono * 0.98, 0.76)
    elif kind == "wind-swell-nonmusical":
        # Non-musical air pressure build & clean cut (replaces synth risers!)
        dur = 1.65
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        u = np.clip(t / 1.35, 0.0, 1.0)
        env = (u**2.1) * np.where(t < 1.35, 1.0, np.exp(-(t - 1.35) * 14.0))
        l = fft_bandpass(pink_noise(rng, n), 140, 3600) * env + fft_bandpass(brown_noise(rng, n), 45, 320) * env * 0.5
        r = fft_bandpass(pink_noise(rng, n), 140, 3600) * env + fft_bandpass(brown_noise(rng, n), 45, 320) * env * 0.5
        l, r = stereo_pair(rng, l, r, width=0.52)
        l, r = normalize_peak(l, r, 0.66)
    elif kind == "static-crackle-short":
        dur = 0.28
        n = int(dur * SR)
        t = np.arange(n, dtype=np.float32) / SR
        mask = (rng.uniform(0, 1, n) > 0.45).astype(np.float32)
        env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
        l = fft_bandpass(rng.standard_normal(n).astype(np.float32) * mask, 1200, 9600) * env
        r = fft_bandpass(rng.standard_normal(n).astype(np.float32) * mask, 1200, 9600) * env
        l, r = stereo_pair(rng, l, r, width=0.55)
        l, r = normalize_peak(l, r, 0.58)
    else:
        raise ValueError(f"Unknown cinematic kind: {kind}")

    return raised_cosine_fade(l, 0.008, 0.04), raised_cosine_fade(r, 0.008, 0.04)


ADAPTIVE_SYNTH_SPECS: list[dict[str, Any]] = [
    # --- AMBIENCE (10) ---
    {
        "id": "amb-room-quiet-studio",
        "category": "ambience",
        "kind": "room-quiet-studio",
        "rel_path": "sfx/adaptive-library/ambience/room-quiet-studio.wav",
        "environments": ["studio", "minimal", "explainer", "commentary", "abstract", "clean"],
        "moods": ["calm", "focused", "authoritative", "contemplative", "neutral"],
        "intensity": "subtle",
        "desc": "Ultra-clean quiet indoor studio air presence",
    },
    {
        "id": "amb-office-airflow-soft",
        "category": "ambience",
        "kind": "office-airflow-soft",
        "rel_path": "sfx/adaptive-library/ambience/office-airflow-soft.wav",
        "environments": ["office", "workspace", "coding", "university", "lab", "startup", "corporate"],
        "moods": ["instructional", "focused", "curious", "calm"],
        "intensity": "subtle",
        "desc": "Soft quiet office/lab ventilation airflow",
    },
    {
        "id": "amb-server-rack-airflow",
        "category": "ambience",
        "kind": "server-rack-airflow",
        "rel_path": "sfx/adaptive-library/ambience/server-rack-airflow.wav",
        "environments": ["server", "datacenter", "cloud", "network", "ai", "cyber", "hardware", "terminal"],
        "moods": ["technical", "tense", "authoritative", "urgent"],
        "intensity": "medium",
        "desc": "Broadband non-tonal data center server airflow",
    },
    {
        "id": "amb-rain-soft-window",
        "category": "ambience",
        "kind": "rain-soft-window",
        "rel_path": "sfx/adaptive-library/ambience/rain-soft-window.wav",
        "environments": ["rain", "reflective", "night", "window", "cozy", "indoor"],
        "moods": ["contemplative", "warm", "melancholic", "calm"],
        "intensity": "medium",
        "desc": "Gentle natural rain patter on glass window",
    },
    {
        "id": "amb-wind-open-breeze",
        "category": "ambience",
        "kind": "wind-open-breeze",
        "rel_path": "sfx/adaptive-library/ambience/wind-open-breeze.wav",
        "environments": ["outdoor", "city", "nature", "travel", "global", "earth", "historical"],
        "moods": ["open", "curious", "dramatic", "epic"],
        "intensity": "medium",
        "desc": "Natural outdoor open-air wind breeze",
    },
    {
        "id": "amb-wind-high-altitude",
        "category": "ambience",
        "kind": "wind-high-altitude",
        "rel_path": "sfx/adaptive-library/ambience/wind-high-altitude.wav",
        "environments": ["sky", "space", "tower", "telecom", "summit", "empire", "scale"],
        "moods": ["dramatic", "tense", "epic", "urgent"],
        "intensity": "medium",
        "desc": "Atmospheric high-altitude wind rush",
    },
    {
        "id": "amb-cafe-room-warmth",
        "category": "ambience",
        "kind": "cafe-room-warmth",
        "rel_path": "sfx/adaptive-library/ambience/cafe-room-warmth.wav",
        "environments": ["cafe", "coffee", "meeting", "casual", "social", "everyday", "retail"],
        "moods": ["warm", "light", "amused", "friendly"],
        "intensity": "subtle",
        "desc": "Warm indoor cafe/meeting room ambience",
    },
    {
        "id": "amb-night-outdoor-air",
        "category": "ambience",
        "kind": "night-outdoor-air",
        "rel_path": "sfx/adaptive-library/ambience/night-outdoor-air.wav",
        "environments": ["night", "mystery", "secret", "late", "quiet-street"],
        "moods": ["mysterious", "tense", "contemplative", "calm"],
        "intensity": "subtle",
        "desc": "Calm nocturnal outdoor breeze and open air",
    },
    {
        "id": "amb-workshop-factory-air",
        "category": "ambience",
        "kind": "workshop-factory-air",
        "rel_path": "sfx/adaptive-library/ambience/workshop-factory-air.wav",
        "environments": ["factory", "industrial", "manufacturing", "engineering", "automotive", "hardware"],
        "moods": ["grounded", "technical", "historical", "focused"],
        "intensity": "medium",
        "desc": "Industrial workshop & factory ventilation ambience",
    },
    {
        "id": "amb-ocean-distant-surf",
        "category": "ambience",
        "kind": "ocean-distant-surf",
        "rel_path": "sfx/adaptive-library/ambience/ocean-distant-surf.wav",
        "environments": ["ocean", "sea", "viking", "coastal", "voyage", "nature"],
        "moods": ["epic", "calm", "contemplative", "historical"],
        "intensity": "medium",
        "desc": "Soft distant natural ocean surf waves",
    },
    # --- FOLEY (10) ---
    {
        "id": "foley-paper-page-turn",
        "category": "foley",
        "kind": "paper-page-turn",
        "rel_path": "sfx/adaptive-library/foley/paper-page-turn.wav",
        "actions": ["paper", "document", "book", "archive", "patent", "article", "reading", "step"],
        "moods": ["calm", "historical", "instructional", "curious"],
        "intensity": "subtle",
        "desc": "Crisp dry paper page turn",
    },
    {
        "id": "foley-paper-folder-shuffle",
        "category": "foley",
        "kind": "paper-folder-shuffle",
        "rel_path": "sfx/adaptive-library/foley/paper-folder-shuffle.wav",
        "actions": ["archive", "files", "research", "plan", "report", "documents"],
        "moods": ["focused", "historical", "analytical"],
        "intensity": "subtle",
        "desc": "Archival paper folder shuffle",
    },
    {
        "id": "foley-coffee-pour-liquid",
        "category": "foley",
        "kind": "coffee-pour-liquid",
        "rel_path": "sfx/adaptive-library/foley/coffee-pour-liquid.wav",
        "actions": ["coffee", "tea", "pour", "liquid", "drink", "pot", "cafe"],
        "moods": ["warm", "light", "amused", "cozy"],
        "intensity": "medium",
        "desc": "Realistic liquid pouring into cup",
    },
    {
        "id": "foley-wood-desk-knock",
        "category": "foley",
        "kind": "wood-desk-knock",
        "rel_path": "sfx/adaptive-library/foley/wood-desk-knock.wav",
        "actions": ["place", "table", "desk", "knock", "emphasize", "point"],
        "moods": ["grounded", "authoritative", "calm"],
        "intensity": "subtle",
        "desc": "Dry physical wooden desk tap",
    },
    {
        "id": "foley-metal-latch-click",
        "category": "foley",
        "kind": "metal-latch-click",
        "rel_path": "sfx/adaptive-library/foley/metal-latch-click.wav",
        "actions": ["lock", "security", "hardware", "assemble", "device", "mount", "connect"],
        "moods": ["technical", "tense", "authoritative"],
        "intensity": "medium",
        "desc": "Crisp mechanical metal latch snap",
    },
    {
        "id": "foley-footsteps-corridor",
        "category": "foley",
        "kind": "footsteps-corridor",
        "rel_path": "sfx/adaptive-library/foley/footsteps-corridor.wav",
        "actions": ["walk", "stairs", "floors", "hallway", "arrive", "approach"],
        "moods": ["grounded", "narrative", "curious"],
        "intensity": "medium",
        "desc": "Natural irregular footsteps in corridor",
    },
    {
        "id": "foley-pen-sketch-paper",
        "category": "foley",
        "kind": "pen-sketch-paper",
        "rel_path": "sfx/adaptive-library/foley/pen-sketch-paper.wav",
        "actions": ["write", "plan", "sketch", "design", "draft", "notes", "blueprint"],
        "moods": ["focused", "calm", "instructional"],
        "intensity": "subtle",
        "desc": "Organic pen/pencil writing on paper",
    },
    {
        "id": "foley-cardboard-box-slide",
        "category": "foley",
        "kind": "cardboard-box-slide",
        "rel_path": "sfx/adaptive-library/foley/cardboard-box-slide.wav",
        "actions": ["slide", "move", "product", "package", "card", "panel"],
        "moods": ["grounded", "light", "practical"],
        "intensity": "subtle",
        "desc": "Physical object sliding smoothly across table",
    },
    {
        "id": "foley-printer-roller-feed",
        "category": "foley",
        "kind": "printer-roller-feed",
        "rel_path": "sfx/adaptive-library/foley/printer-roller-feed.wav",
        "actions": ["print", "scan", "barcode", "factory", "machine", "feed"],
        "moods": ["technical", "historical", "focused"],
        "intensity": "medium",
        "desc": "Mechanical paper roller feed friction",
    },
    {
        "id": "foley-rain-drop-close",
        "category": "foley",
        "kind": "rain-drop-close",
        "rel_path": "sfx/adaptive-library/foley/rain-drop-close.wav",
        "actions": ["drop", "water", "fresh", "idea", "spark", "liquid"],
        "moods": ["clean", "calm", "curious"],
        "intensity": "subtle",
        "desc": "Organic crisp water droplet splash",
    },
    # --- CINEMATIC NON-MUSICAL (6) ---
    {
        "id": "cin-air-whoosh-fast",
        "category": "cinematic",
        "kind": "air-whoosh-fast",
        "rel_path": "sfx/adaptive-library/cinematic/air-whoosh-fast.wav",
        "actions": ["transition", "fast-cut", "zoom", "pan", "wipe", "swipe"],
        "moods": ["energetic", "dynamic", "urgent"],
        "intensity": "medium",
        "desc": "Fast stereo broadband air displacement whoosh",
    },
    {
        "id": "cin-air-whoosh-deep",
        "category": "cinematic",
        "kind": "air-whoosh-deep",
        "rel_path": "sfx/adaptive-library/cinematic/air-whoosh-deep.wav",
        "actions": ["transition", "time-jump", "reveal", "scale", "perspective"],
        "moods": ["dramatic", "epic", "tense"],
        "intensity": "medium",
        "desc": "Deep low-pass cinematic air sweep",
    },
    {
        "id": "cin-air-whoosh-silk",
        "category": "cinematic",
        "kind": "air-whoosh-silk",
        "rel_path": "sfx/adaptive-library/cinematic/air-whoosh-silk.wav",
        "actions": ["transition", "soft-cut", "ui-slide", "layer-shift", "clean-reveal"],
        "moods": ["calm", "instructional", "minimal", "warm"],
        "intensity": "subtle",
        "desc": "Delicate soft silk-air movement",
    },
    {
        "id": "cin-pressure-thud-physical",
        "category": "cinematic",
        "kind": "pressure-thud-physical",
        "rel_path": "sfx/adaptive-library/cinematic/pressure-thud-physical.wav",
        "actions": ["impact", "headline-land", "collapse", "milestone", "stamp", "heavy-drop"],
        "moods": ["dramatic", "authoritative", "tense"],
        "intensity": "strong",
        "desc": "Dry non-tonal low-frequency physical impact thump",
    },
    {
        "id": "cin-wind-swell-nonmusical",
        "category": "cinematic",
        "kind": "wind-swell-nonmusical",
        "rel_path": "sfx/adaptive-library/cinematic/wind-swell-nonmusical.wav",
        "actions": ["build", "anticipation", "turn", "reveal", "climax"],
        "moods": ["tense", "dramatic", "curious"],
        "intensity": "medium",
        "desc": "Broadband wind-pressure anticipation swell (zero synth tone)",
    },
    {
        "id": "cin-static-crackle-short",
        "category": "cinematic",
        "kind": "static-crackle-short",
        "rel_path": "sfx/adaptive-library/cinematic/static-crackle-short.wav",
        "actions": ["error", "glitch", "bug", "crash", "404", "network-fail", "signal"],
        "moods": ["tense", "technical", "urgent"],
        "intensity": "medium",
        "desc": "Short dry analog/digital static burst (zero tonal beep)",
    },
]

# Semantic tags for verified existing CC0 assets (only indexed if sound_compliance.py returns PASS!)
EXISTING_CC0_METADATA: dict[str, dict[str, Any]] = {
    "sfx/studio/click.wav": {"category": "foley", "actions": ["click", "button", "ui", "select", "cursor"], "moods": ["instructional", "clean", "technical"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/switch-click.wav": {"category": "foley", "actions": ["switch", "toggle", "lamp", "light", "setting", "enable"], "moods": ["technical", "practical", "clean"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/typing.wav": {"category": "foley", "actions": ["typing", "code", "search", "terminal", "keyboard", "write"], "moods": ["technical", "focused", "instructional"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/tech/laptop-keyboard-work.wav": {"category": "foley", "actions": ["typing", "code", "programming", "developer", "keyboard", "search"], "moods": ["focused", "technical", "instructional"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/phone-scroll.wav": {"category": "foley", "actions": ["scroll", "feed", "mobile", "web", "browse", "list"], "moods": ["clean", "practical", "light"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/water-drop.wav": {"category": "foley", "actions": ["drop", "water", "liquid", "pop-organic"], "moods": ["light", "clean", "curious"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/cloth-whoosh.wav": {"category": "cinematic", "actions": ["transition", "soft-cut", "reveal", "slide"], "moods": ["calm", "warm", "clean"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/whip-pan.wav": {"category": "cinematic", "actions": ["transition", "whip", "fast-cut", "camera-move"], "moods": ["energetic", "dynamic"], "intensity": "medium", "license": "CC0-1.0"},
    "sfx/studio/swipe.wav": {"category": "cinematic", "actions": ["swipe", "ui-slide", "card", "transition"], "moods": ["clean", "dynamic", "practical"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/zoom-through.wav": {"category": "cinematic", "actions": ["zoom", "portal", "deep-transition", "camera-push"], "moods": ["dramatic", "dynamic", "curious"], "intensity": "medium", "license": "CC0-1.0"},
    "sfx/studio/impact-deep.wav": {"category": "cinematic", "actions": ["impact", "reveal", "collapse", "milestone"], "moods": ["dramatic", "tense", "authoritative"], "intensity": "strong", "license": "CC0-1.0"},
    "sfx/studio/impact-soft.wav": {"category": "cinematic", "actions": ["land", "settle", "appear", "subtle-hit"], "moods": ["calm", "authoritative", "clean"], "intensity": "subtle", "license": "CC0-1.0"},
    "sfx/studio/glitch-trans.wav": {"category": "cinematic", "actions": ["glitch", "error", "bug", "crash", "system-fail"], "moods": ["tense", "technical", "urgent"], "intensity": "medium", "license": "CC0-1.0"},
    "sfx/studio/rewind-erase.wav": {"category": "cinematic", "actions": ["rewind", "time-back", "history", "undo", "retro"], "moods": ["curious", "historical", "dynamic"], "intensity": "medium", "license": "CC0-1.0"},
    "sfx/codera/shutter-snap.wav": {"category": "foley", "actions": ["camera", "photo", "screenshot", "image", "capture", "webcam", "scan"], "moods": ["clean", "curious", "technical"], "intensity": "medium", "license": "CC0-procedural"},
    "sfx/codera/sweep-air.wav": {"category": "cinematic", "actions": ["transition", "air", "pan", "reveal"], "moods": ["clean", "calm", "dynamic"], "intensity": "subtle", "license": "CC0-procedural"},
    "sfx/codera/whoosh-cinematic.wav": {"category": "cinematic", "actions": ["transition", "camera-move", "reveal"], "moods": ["dramatic", "dynamic"], "intensity": "medium", "license": "CC0-procedural"},
    "sfx/codera/click-double.wav": {"category": "foley", "actions": ["double-click", "open", "launch", "ui"], "moods": ["instructional", "technical"], "intensity": "subtle", "license": "CC0-procedural"},
    "sfx/codera/scroll-ticks.wav": {"category": "foley", "actions": ["scroll", "timeline", "counter", "dial"], "moods": ["technical", "clean"], "intensity": "subtle", "license": "CC0-procedural"},
    "sfx/codera/tap-ui.wav": {"category": "foley", "actions": ["tap", "touch", "mobile", "ui"], "moods": ["clean", "practical"], "intensity": "subtle", "license": "CC0-procedural"},
}


def load_registry() -> dict[str, Any]:
    if REGISTRY_PATH.exists():
        try:
            return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"schemaVersion": "1.0", "updatedAt": None, "projects": {}, "assetUsageCounts": {}}


def save_registry(reg: dict[str, Any]) -> None:
    reg["updatedAt"] = datetime.now(timezone.utc).isoformat()
    REGISTRY_PATH.write_text(json.dumps(reg, indent=2, ensure_ascii=False), encoding="utf-8")


def register_project_sounds(slug: str, plan_path: Path | None = None) -> dict[str, Any]:
    p = plan_path or (REMOTION_ROOT / "src" / "projects" / slug / "soundDesign.json")
    if not p.exists():
        raise FileNotFoundError(f"Sound design plan not found: {p}")
    plan = json.loads(p.read_text(encoding="utf-8"))
    used_ids: list[str] = []
    for layer in plan.get("ambienceLayers", []):
        if layer.get("mode") != "silence" and layer.get("assetId"):
            used_ids.append(layer["assetId"])
    for cue in plan.get("cues", []):
        if cue.get("assetId"):
            used_ids.append(cue["assetId"])

    unique_ids = sorted(set(used_ids))
    reg = load_registry()
    reg.setdefault("projects", {})[slug] = {
        "registeredAt": datetime.now(timezone.utc).isoformat(),
        "format": plan.get("analysis", {}).get("detectedFormat"),
        "assetIds": unique_ids,
        "cueCount": len(plan.get("cues", [])),
        "silenceZones": len(plan.get("silenceZones", [])),
    }

    counts: dict[str, int] = {}
    for proj in reg["projects"].values():
        for aid in proj.get("assetIds", []):
            counts[aid] = counts.get(aid, 0) + 1
    reg["assetUsageCounts"] = dict(sorted(counts.items()))
    save_registry(reg)
    return reg["projects"][slug]


def build_library(force_regen: bool = False) -> dict[str, Any]:
    """Synthesize adaptive library assets, audit EVERY asset via sound_compliance, and build catalog.json."""
    ADAPTIVE_DIR.mkdir(parents=True, exist_ok=True)
    catalog_assets: list[dict[str, Any]] = []
    excluded_assets: list[dict[str, Any]] = []

    # 1. Generate & verify adaptive non-musical library assets
    for idx, spec in enumerate(ADAPTIVE_SYNTH_SPECS, start=1):
        out_path = PUBLIC_DIR / spec["rel_path"]
        if force_regen or not out_path.exists():
            seed = int(hashlib.sha256(spec["id"].encode("utf-8")).hexdigest()[:8], 16) + idx
            if spec["category"] == "ambience":
                l, r = synth_ambience(spec["kind"], seed=seed)
            elif spec["category"] == "foley":
                l, r = synth_foley(spec["kind"], seed=seed)
            else:
                l, r = synth_cinematic(spec["kind"], seed=seed)
            write_stereo_wav(out_path, l, r, sr=SR)

        audit = analyze_non_musical_compliance(out_path, category_hint=spec["category"])
        if not audit["compliant"]:
            excluded_assets.append({"id": spec["id"], "src": spec["rel_path"], "verdict": audit["verdict"], "reasons": audit["reasons"]})
            continue

        catalog_assets.append(
            {
                "id": spec["id"],
                "src": spec["rel_path"],
                "category": spec["category"],
                "environments": spec.get("environments", []),
                "actions": spec.get("actions", []),
                "moods": spec.get("moods", []),
                "intensity": spec["intensity"],
                "description": spec["desc"],
                "license": "CC0-procedural-nonmusical",
                "durationSec": audit["metrics"]["duration_sec"],
                "compliance": "PASS",
                "spectralFlatness": audit["metrics"].get("median_flatness"),
            }
        )

    # 2. Audit & index existing verified CC0 assets (strictly excluding musical/chime/chord/beat files!)
    for rel_src, meta in sorted(EXISTING_CC0_METADATA.items()):
        full_path = PUBLIC_DIR / rel_src
        if not full_path.exists():
            continue
        audit = analyze_non_musical_compliance(full_path, category_hint=meta["category"])
        aid = "ext-" + rel_src.replace("sfx/", "").replace("/", "-").replace(".wav", "")
        if not audit["compliant"]:
            excluded_assets.append({"id": aid, "src": rel_src, "verdict": audit["verdict"], "reasons": audit["reasons"]})
            continue
        catalog_assets.append(
            {
                "id": aid,
                "src": rel_src,
                "category": meta["category"],
                "environments": meta.get("environments", []),
                "actions": meta.get("actions", []),
                "moods": meta.get("moods", []),
                "intensity": meta["intensity"],
                "description": f"Verified CC0 studio asset ({Path(rel_src).stem})",
                "license": meta["license"],
                "durationSec": audit["metrics"]["duration_sec"],
                "compliance": "PASS",
                "spectralFlatness": audit["metrics"].get("median_flatness"),
            }
        )

    # 3. Also index any previously acquired verified licensed files under adaptive-library/vocal or acquired/
    for extra_cat in ("vocal", "acquired"):
        extra_dir = ADAPTIVE_DIR / extra_cat
        if not extra_dir.exists():
            continue
        for wav_file in sorted(extra_dir.glob("*.wav")):
            rel_src = str(wav_file.relative_to(PUBLIC_DIR))
            if any(a["src"] == rel_src for a in catalog_assets):
                continue
            meta_file = wav_file.with_suffix(".meta.json")
            meta = json.loads(meta_file.read_text(encoding="utf-8")) if meta_file.exists() else {}
            cat = meta.get("category", "vocal" if extra_cat == "vocal" else "foley")
            audit = analyze_non_musical_compliance(wav_file, category_hint=cat)
            if not audit["compliant"]:
                excluded_assets.append({"id": wav_file.stem, "src": rel_src, "verdict": audit["verdict"], "reasons": audit["reasons"]})
                continue
            catalog_assets.append(
                {
                    "id": meta.get("id", f"{cat}-{wav_file.stem}"),
                    "src": rel_src,
                    "category": cat,
                    "environments": meta.get("environments", []),
                    "actions": meta.get("actions", []),
                    "moods": meta.get("moods", ["natural"]),
                    "intensity": meta.get("intensity", "subtle"),
                    "description": meta.get("description", wav_file.stem),
                    "license": meta.get("license", "CC0-verified"),
                    "sourceUrl": meta.get("sourceUrl"),
                    "durationSec": audit["metrics"]["duration_sec"],
                    "compliance": "PASS",
                    "spectralFlatness": audit["metrics"].get("median_flatness"),
                }
            )

    # 4. Record quarantined legacy files explicitly so linters/designers know why they are blocked
    quarantined: list[dict[str, Any]] = []
    for folder in ("codera", "studio", "tech"):
        d = SFX_ROOT / folder
        if not d.exists():
            continue
        for wf in sorted(d.glob("*.wav")):
            rel_src = str(wf.relative_to(PUBLIC_DIR))
            if any(a["src"] == rel_src for a in catalog_assets):
                continue
            audit = analyze_non_musical_compliance(wf)
            if not audit["compliant"]:
                quarantined.append({"src": rel_src, "verdict": audit["verdict"], "reasons": audit["reasons"]})

    catalog = {
        "schemaVersion": "1.0",
        "builtAt": datetime.now(timezone.utc).isoformat(),
        "policy": "STRICT_NON_MUSICAL_ONLY",
        "summary": {
            "totalCompliantAssets": len(catalog_assets),
            "byCategory": {
                cat: sum(1 for a in catalog_assets if a["category"] == cat)
                for cat in ("ambience", "foley", "cinematic", "vocal")
            },
            "quarantinedLegacyMusicalCount": len(quarantined),
        },
        "assets": catalog_assets,
        "quarantinedLegacyAssets": quarantined,
    }
    CATALOG_PATH.write_text(json.dumps(catalog, indent=2, ensure_ascii=False), encoding="utf-8")
    return catalog


def acquire_cc0_asset(query: str, category: str, asset_id: str, max_duration_sec: float = 20.0) -> dict[str, Any]:
    """
    Search Wikimedia Commons for a CC0 / Public Domain non-musical audio recording,
    download, normalize to 48kHz stereo PCM WAV, and verify through sound_compliance.py.
    Automatically deletes any file that fails license or non-musical compliance checks.
    """
    assert category in ("ambience", "foley", "cinematic", "vocal"), f"Invalid category: {category}"
    search_url = (
        "https://commons.wikimedia.org/w/api.php?"
        + urllib.parse.urlencode(
            {
                "action": "query",
                "format": "json",
                "generator": "search",
                "gsrnamespace": 6,
                "gsrlimit": 12,
                "gsrsearch": f"{query} filetype:audio",
                "prop": "imageinfo",
                "iiprop": "url|extmetadata|mime",
            }
        )
    )
    req = urllib.request.Request(search_url, headers={"User-Agent": "CODERA-Studio-SoundLibrary/1.0 (non-musical CC0)"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    pages = (data.get("query") or {}).get("pages") or {}
    allowed_licenses = ("cc0", "public domain", "cc-zero", "pd")

    for page in pages.values():
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        ext = info.get("extmetadata") or {}
        lic = str((ext.get("LicenseShortName") or {}).get("value", "")).lower()
        if not any(tok in lic for tok in allowed_licenses):
            continue
        url = info.get("url")
        if not url:
            continue

        out_dir = ADAPTIVE_DIR / ("vocal" if category == "vocal" else "acquired")
        out_dir.mkdir(parents=True, exist_ok=True)
        tmp_dl = out_dir / f".tmp_{asset_id}"
        out_wav = out_dir / f"{asset_id}.wav"
        try:
            dl_req = urllib.request.Request(url, headers={"User-Agent": "CODERA-Studio-SoundLibrary/1.0"})
            with urllib.request.urlopen(dl_req, timeout=20) as r:
                tmp_dl.write_bytes(r.read())

            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(tmp_dl),
                    "-t",
                    str(max_duration_sec),
                    "-ar",
                    str(SR),
                    "-ac",
                    "2",
                    "-c:a",
                    "pcm_s16le",
                    str(out_wav),
                ],
                check=True,
            )
            audit = analyze_non_musical_compliance(out_wav, category_hint=category, tags=[query, page.get("title", "")])
            if not audit["compliant"]:
                out_wav.unlink(missing_ok=True)
                continue

            meta = {
                "id": f"{category}-{asset_id}",
                "category": category,
                "description": f"CC0 acquired: {page.get('title', query)}",
                "license": lic or "CC0",
                "sourceUrl": url,
                "actions": [w.lower() for w in query.split() if len(w) > 2],
                "environments": [w.lower() for w in query.split() if len(w) > 2],
                "moods": ["natural"],
                "intensity": "subtle",
            }
            out_wav.with_suffix(".meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
            build_library(force_regen=False)
            return {"acquired": True, "path": str(out_wav), "meta": meta, "compliance": audit}
        except Exception:
            out_wav.unlink(missing_ok=True)
            continue
        finally:
            tmp_dl.unlink(missing_ok=True)

    return {
        "acquired": False,
        "reason": "No verified CC0/Public-Domain non-musical audio passed compliance for query; fallback to natural ambience or silence.",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Adaptive Non-Musical Sound Library Manager")
    parser.add_argument("--build", action="store_true", help="Build & audit full non-musical sound library and catalog.json")
    parser.add_argument("--force", action="store_true", help="Force regenerate procedural non-musical assets")
    parser.add_argument("--audit", action="store_true", help="Audit catalog summary and compliance")
    parser.add_argument("--acquire", help="Search & acquire a verified CC0/PD non-musical asset from Wikimedia Commons")
    parser.add_argument("--category", default="foley", choices=["ambience", "foley", "cinematic", "vocal"])
    parser.add_argument("--id", dest="asset_id", default="acquired-sound", help="Target ID for acquired asset")
    parser.add_argument("--register", help="Register sound assets used by <slug> into .sound-asset-registry.json")
    args = parser.parse_args()

    if args.build:
        cat = build_library(force_regen=args.force)
        s = cat["summary"]
        print(
            f"[Sound Library] Built & verified {s['totalCompliantAssets']} strictly non-musical assets "
            f"(ambience={s['byCategory']['ambience']}, foley={s['byCategory']['foley']}, "
            f"cinematic={s['byCategory']['cinematic']}, vocal={s['byCategory']['vocal']}) | "
            f"quarantined legacy musical assets={s['quarantinedLegacyMusicalCount']}"
        )
        print(f"[Sound Library] Catalog -> {CATALOG_PATH}")
        return 0

    if args.acquire:
        res = acquire_cc0_asset(args.acquire, args.category, args.asset_id)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return 0 if res.get("acquired") else 1

    if args.register:
        rec = register_project_sounds(args.register)
        print(f"[Sound Registry] Registered {args.register}: {len(rec['assetIds'])} unique sound assets -> {REGISTRY_PATH}")
        return 0

    if args.audit:
        if not CATALOG_PATH.exists():
            print("Catalog not built yet. Run --build first.", file=sys.stderr)
            return 1
        cat = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
        print(json.dumps(cat["summary"], indent=2, ensure_ascii=False))
        return 0

    parser.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
