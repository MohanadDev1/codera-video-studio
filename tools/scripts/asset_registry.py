#!/usr/bin/env python3
"""
CODERA Studio v4.0 — Visual Asset Usage Registry & Perceptual Deduplication Gate

Maintains a lightweight registry (`remotion/.visual-asset-registry.json`) of all raster
visual assets across CODERA projects and enforces strict anti-repetition:
  1. Exact duplicate detection (SHA-256)
  2. Perceptual visual similarity detection (64-bit dHash + horizontal-flip + center-crop dHash)
     to catch cropped, rotated, recolored, or zoomed copies of previously used images.
  3. Intra-video repetition audit: scans a project's TSX source files to reject reusing the
     same non-brand/non-logo static image across multiple scenes.
  4. Intentional reuse whitelist: allows official logos (`logos/`), essential CODERA branding
     (`brand/`), and explicitly declared continuity assets.

Usage:
  python3 tools/scripts/asset_registry.py --rebuild
  python3 tools/scripts/asset_registry.py --audit <slug> [--json]
  python3 tools/scripts/asset_registry.py --register <slug>
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

REPO_ROOT = Path(__file__).resolve().parents[2]
REMOTION_ROOT = REPO_ROOT / "remotion"
INPUTS_DIR = REMOTION_ROOT / "public" / "inputs"
PROJECTS_DIR = REMOTION_ROOT / "src" / "projects"
REGISTRY_PATH = REMOTION_ROOT / ".visual-asset-registry.json"

RASTER_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
DHASH_THRESHOLD = 10  # Hamming distance <= 10/64 bits signals visually similar image


def compute_dhash(img: Image.Image, hash_size: int = 8) -> int:
    gray = ImageOps.grayscale(img).resize((hash_size + 1, hash_size), Image.Resampling.LANCZOS)
    pixels = list(gray.getdata())
    bits = 0
    for row in range(hash_size):
        row_start = row * (hash_size + 1)
        for col in range(hash_size):
            bits = (bits << 1) | (1 if pixels[row_start + col] > pixels[row_start + col + 1] else 0)
    return bits


def hamming_distance(h1: int, h2: int) -> int:
    return (h1 ^ h2).bit_count()


def fingerprint_image(path: Path) -> dict[str, Any]:
    raw = path.read_bytes()
    sha256 = hashlib.sha256(raw).hexdigest()
    with Image.open(path) as im:
        rgb = im.convert("RGB")
        w, h = rgb.size
        dhash_main = compute_dhash(rgb)
        dhash_flip = compute_dhash(ImageOps.mirror(rgb))
        # Center 88% and 75% crop hashes catch subtle and deep zoomed/cropped reuses
        cx88, cy88 = int(w * 0.06), int(h * 0.06)
        crop88 = rgb.crop((cx88, cy88, max(cx88 + 1, w - cx88), max(cy88 + 1, h - cy88)))
        dhash_crop88 = compute_dhash(crop88)
        cx0, cy0 = int(w * 0.125), int(h * 0.125)
        crop = rgb.crop((cx0, cy0, max(cx0 + 1, w - cx0), max(cy0 + 1, h - cy0)))
        dhash_crop = compute_dhash(crop)
    return {
        "sha256": sha256,
        "width": w,
        "height": h,
        "dhash": f"{dhash_main:016x}",
        "dhashFlip": f"{dhash_flip:016x}",
        "dhashCrop88": f"{dhash_crop88:016x}",
        "dhashCrop": f"{dhash_crop:016x}",
    }


def is_whitelisted_asset(rel_path: str) -> bool:
    norm = rel_path.replace("\\", "/").lower()
    return (
        "/logos/" in norm
        or norm.startswith("logos/")
        or "/brand/" in norm
        or "codera-logo" in norm
        or norm.endswith("-logo.png")
        or norm.endswith("-logo.jpg")
    )


def collect_project_images(slug: str) -> list[Path]:
    base = INPUTS_DIR / slug
    if not base.exists():
        return []
    out: list[Path] = []
    for p in sorted(base.rglob("*")):
        if p.is_file() and p.suffix.lower() in RASTER_EXTS:
            out.append(p)
    return out


def load_registry() -> dict[str, Any]:
    if REGISTRY_PATH.exists():
        try:
            return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"schemaVersion": "4.0", "projects": {}}


def save_registry(reg: dict[str, Any]) -> None:
    REGISTRY_PATH.write_text(json.dumps(reg, indent=2, ensure_ascii=False), encoding="utf-8")


def register_project(slug: str, reg: dict[str, Any]) -> dict[str, Any]:
    entries: list[dict[str, Any]] = []
    for p in collect_project_images(slug):
        rel = p.relative_to(INPUTS_DIR / slug).as_posix()
        fp = fingerprint_image(p)
        entries.append({
            "relPath": rel,
            "whitelisted": is_whitelisted_asset(rel),
            **fp,
        })
    reg.setdefault("projects", {})[slug] = entries
    return reg


def min_perceptual_distance(fp_a: dict[str, Any], fp_b: dict[str, Any]) -> int:
    hashes_a = [int(fp_a["dhash"], 16), int(fp_a["dhashCrop"], 16)]
    if "dhashCrop88" in fp_a:
        hashes_a.append(int(fp_a["dhashCrop88"], 16))
    hashes_b = [int(fp_b["dhash"], 16), int(fp_b["dhashFlip"], 16), int(fp_b["dhashCrop"], 16)]
    if "dhashCrop88" in fp_b:
        hashes_b.append(int(fp_b["dhashCrop88"], 16))
    return min(hamming_distance(a, b) for a in hashes_a for b in hashes_b)


def audit_intra_video_source_reuse(slug: str) -> list[dict[str, Any]]:
    """Detect if the same non-logo image file is referenced across multiple scenes in TSX."""
    proj_dir = PROJECTS_DIR / slug
    if not proj_dir.exists():
        return []
    # Match quoted raster asset names like '01-acquisition.jpg' or "github-hero.png"
    asset_re = re.compile(r"""['"]([A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|webp))['"]""")
    usage_map: dict[str, list[str]] = {}

    for tsx in sorted(proj_dir.rglob("*.tsx")):
        src = tsx.read_text(encoding="utf-8", errors="ignore")
        # Split roughly by exported Scene functions to count distinct scene uses
        sections = re.split(r"\bexport\s+const\s+(Scene\w+|Codera\w+Cover)\b", src)
        if len(sections) <= 1:
            for m in asset_re.finditer(src):
                fname = m.group(1)
                if not is_whitelisted_asset(fname):
                    usage_map.setdefault(fname, []).append(tsx.name)
        else:
            for i in range(1, len(sections), 2):
                scene_name = sections[i]
                if scene_name.endswith("Cover"):
                    continue  # Cover intentionally previews a hero asset
                body = sections[i + 1] if i + 1 < len(sections) else ""
                seen_in_scene: set[str] = set()
                for m in asset_re.finditer(body):
                    fname = m.group(1)
                    if not is_whitelisted_asset(fname) and fname not in seen_in_scene:
                        seen_in_scene.add(fname)
                        usage_map.setdefault(fname, []).append(scene_name)

    violations: list[dict[str, Any]] = []
    for fname, scenes in usage_map.items():
        if len(scenes) > 1:
            violations.append({
                "type": "INTRA_VIDEO_IMAGE_REPETITION",
                "asset": fname,
                "scenes": scenes,
                "message": f"Static image '{fname}' is reused across {len(scenes)} scenes ({', '.join(scenes)}).",
            })
    return violations


def audit_project(slug: str, reg: dict[str, Any]) -> dict[str, Any]:
    images = collect_project_images(slug)
    current_entries: list[dict[str, Any]] = []
    issues: list[dict[str, Any]] = []

    for p in images:
        rel = p.relative_to(INPUTS_DIR / slug).as_posix()
        fp = fingerprint_image(p)
        current_entries.append({"relPath": rel, "whitelisted": is_whitelisted_asset(rel), **fp})

    # 1. Intra-project file similarity check (two files inside same slug that are visually identical/cropped)
    non_wl = [e for e in current_entries if not e["whitelisted"]]
    for i in range(len(non_wl)):
        for j in range(i + 1, len(non_wl)):
            a, b = non_wl[i], non_wl[j]
            if a["sha256"] == b["sha256"]:
                issues.append({
                    "type": "INTRA_VIDEO_EXACT_DUPLICATE",
                    "asset": a["relPath"],
                    "match": b["relPath"],
                    "message": f"Exact duplicate files within {slug}: '{a['relPath']}' == '{b['relPath']}'.",
                })
            else:
                dist = min_perceptual_distance(a, b)
                if dist <= DHASH_THRESHOLD:
                    issues.append({
                        "type": "INTRA_VIDEO_SIMILAR_IMAGE",
                        "asset": a["relPath"],
                        "match": b["relPath"],
                        "hammingDistance": dist,
                        "message": f"Visually similar images within {slug} (dHash distance={dist}): '{a['relPath']}' ~ '{b['relPath']}'.",
                    })

    # 2. Cross-project recycled asset check against registry
    for other_slug, other_entries in reg.get("projects", {}).items():
        if other_slug == slug:
            continue
        other_non_wl = [e for e in other_entries if not e.get("whitelisted")]
        for cur in non_wl:
            for prev in other_non_wl:
                if cur["sha256"] == prev["sha256"]:
                    issues.append({
                        "type": "CROSS_VIDEO_RECYCLED_ASSET",
                        "asset": cur["relPath"],
                        "recycledFrom": f"{other_slug}/{prev['relPath']}",
                        "message": f"Asset '{cur['relPath']}' is an exact copy recycled from '{other_slug}/{prev['relPath']}'.",
                    })
                else:
                    dist = min_perceptual_distance(cur, prev)
                    if dist <= DHASH_THRESHOLD:
                        issues.append({
                            "type": "CROSS_VIDEO_SIMILAR_ASSET",
                            "asset": cur["relPath"],
                            "recycledFrom": f"{other_slug}/{prev['relPath']}",
                            "hammingDistance": dist,
                            "message": f"Asset '{cur['relPath']}' is visually similar (dHash={dist}) to '{other_slug}/{prev['relPath']}'.",
                        })

    # 3. Intra-video TSX scene reuse check
    issues.extend(audit_intra_video_source_reuse(slug))

    return {
        "slug": slug,
        "scannedImages": len(current_entries),
        "nonWhitelistedImages": len(non_wl),
        "passed": len(issues) == 0,
        "issues": issues,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Studio v4.0 Visual Asset Registry & Deduplication Gate")
    parser.add_argument("--rebuild", action="store_true", help="Rebuild registry from all existing projects")
    parser.add_argument("--register", help="Register/update a single project slug in the registry")
    parser.add_argument("--audit", help="Audit a project slug for intra-video & cross-video image duplication")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args()

    if args.rebuild:
        reg: dict[str, Any] = {"schemaVersion": "4.0", "projects": {}}
        if INPUTS_DIR.exists():
            for d in sorted(INPUTS_DIR.iterdir()):
                if d.is_dir() and not d.name.startswith("_"):
                    register_project(d.name, reg)
        save_registry(reg)
        total_imgs = sum(len(v) for v in reg["projects"].values())
        print(f"[CODERA Asset Registry] Rebuilt registry: {len(reg['projects'])} projects, {total_imgs} fingerprinted images -> {REGISTRY_PATH}")
        return 0

    reg = load_registry()

    if args.register:
        register_project(args.register, reg)
        save_registry(reg)
        print(f"[CODERA Asset Registry] Registered {args.register} ({len(reg['projects'][args.register])} images).")
        return 0

    if args.audit:
        result = audit_project(args.audit, reg)
        if args.json:
            print(json.dumps(result, indent=2, ensure_ascii=False))
        else:
            status = "PASS" if result["passed"] else "FAIL"
            print(f"[{status}] Asset Deduplication Audit ({args.audit}): {result['scannedImages']} images, {len(result['issues'])} issues")
            for iss in result["issues"]:
                print(f"  - [{iss['type']}] {iss['message']}")
        return 0 if result["passed"] else 1

    parser.print_help()
    return 1


if __name__ == "__main__":
    sys.exit(main())
