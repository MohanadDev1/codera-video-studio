#!/usr/bin/env python3
"""
CODERA Studio — Photographic Cutout & Editorial Treatment Tool
Uses local `rembg` (ONNX) + Pillow to prepare transparent character/object cutouts,
high-contrast B&W editorial photography, and torn-paper sticker edges.

Usage:
  python tools/scripts/prep_cutout.py <input-image> <output-png> [--bw] [--sticker]
"""
import argparse
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageOps
from rembg import remove


def main() -> int:
    parser = argparse.ArgumentParser(description="CODERA Cutout & Editorial Photo Prep")
    parser.add_argument("input_image", help="Source photo path")
    parser.add_argument("output_png", help="Destination transparent PNG path")
    parser.add_argument("--bw", action="store_true", help="Apply high-contrast editorial B&W grade")
    parser.add_argument("--sticker", action="store_true", help="Add clean off-white sticker contour")
    args = parser.parse_args()

    src = Path(args.input_image)
    if not src.exists():
        raise FileNotFoundError(f"Input image not found: {src}")

    img = Image.open(src).convert("RGBA")
    cutout = remove(img).convert("RGBA")
    r, g, b, alpha = cutout.split()

    if args.bw:
        gray = ImageOps.grayscale(cutout.convert("RGB"))
        gray = ImageEnhance.Contrast(gray).enhance(1.32)
        gray_rgb = gray.convert("RGB")
        r, g, b = gray_rgb.split()
        cutout = Image.merge("RGBA", (r, g, b, alpha))

    if args.sticker:
        pad = 24
        canvas = Image.new("RGBA", (cutout.width + pad * 2, cutout.height + pad * 2), (0, 0, 0, 0))
        expanded_alpha = Image.new("L", canvas.size, 0)
        expanded_alpha.paste(alpha, (pad, pad))
        outline_mask = expanded_alpha.filter(ImageFilter.MaxFilter(25))
        outline = Image.new("RGBA", canvas.size, (244, 247, 249, 255))
        outline.putalpha(outline_mask)
        canvas.alpha_composite(outline)
        canvas.alpha_composite(cutout, (pad, pad))
        cutout = canvas

    dst = Path(args.output_png)
    dst.parent.mkdir(parents=True, exist_ok=True)
    cutout.save(dst, format="PNG")
    print(f"[CODERA Cutout] Saved -> {dst} ({cutout.width}x{cutout.height})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
