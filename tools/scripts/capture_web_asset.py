#!/usr/bin/env python3
"""
CODERA Studio — Authentic Website Screenshot & Official Logo Capture Utility

Uses the already-installed Playwright + system Chromium/Chrome to capture real,
unaltered official website/app interfaces and extract official brand icons/logos
for Realistic Website & Application Demonstrations (`RealisticWebShowcase`).

Never fabricates UI, never logs into private accounts, never exposes credentials.

Usage:
  python3 tools/scripts/capture_web_asset.py https://github.com/features --slug my-video --name github-features
  python3 tools/scripts/capture_web_asset.py https://coderabbit.ai --slug my-video --name coderabbit --viewport mobile --full-page
"""
import argparse
import json
import os
import shutil
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
CHROME_CANDIDATES = [
    os.environ.get("CODERA_CHROME_PATH", "").strip(),
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
]


def find_chrome() -> str | None:
    for c in CHROME_CANDIDATES:
        if c and Path(c).exists():
            return c
    return None


def download_logo(logo_url: str, dest_base: Path) -> str | None:
    try:
        req = urllib.request.Request(
            logo_url,
            headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0"},
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            ctype = (resp.headers.get("Content-Type") or "").lower()
            data = resp.read()
            if len(data) < 64:
                return None
            ext = ".png"
            if "svg" in ctype or logo_url.lower().endswith(".svg"):
                ext = ".svg"
            elif "jpeg" in ctype or "jpg" in ctype:
                ext = ".jpg"
            elif "webp" in ctype:
                ext = ".webp"
            elif "icon" in ctype or logo_url.lower().endswith(".ico"):
                ext = ".ico"
            out_path = dest_base.with_suffix(ext)
            out_path.write_bytes(data)
            return str(out_path)
    except Exception:
        return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Capture authentic official website screenshot & brand logo.")
    parser.add_argument("url", help="Official public HTTPS URL to capture")
    parser.add_argument("--slug", required=True, help="Remotion project slug")
    parser.add_argument("--name", required=True, help="Asset basename (e.g. github-pr, chatgpt-home)")
    parser.add_argument("--viewport", choices=["desktop", "mobile"], default="desktop")
    parser.add_argument("--full-page", action="store_true", help="Capture taller page for smooth scroll demos")
    parser.add_argument("--wait-ms", type=int, default=1800, help="Extra settle wait after networkidle (ms)")
    parser.add_argument("--scroll-y", type=int, default=0, help="Optional initial vertical scroll offset (px)")
    args = parser.parse_args()

    out_root = REPO_ROOT / "remotion" / "public" / "inputs" / args.slug
    shots_dir = out_root / "screenshots"
    logos_dir = out_root / "logos"
    shots_dir.mkdir(parents=True, exist_ok=True)
    logos_dir.mkdir(parents=True, exist_ok=True)

    shot_path = shots_dir / f"{args.name}.png"
    vp = {"width": 430, "height": 932} if args.viewport == "mobile" else {"width": 1440, "height": 900}
    dpr = 3 if args.viewport == "mobile" else 2
    chrome_exe = find_chrome()

    result = {
        "ok": False,
        "url": args.url,
        "viewport": args.viewport,
        "screenshot": None,
        "logo": None,
        "title": None,
        "limitation": None,
    }

    try:
        with sync_playwright() as p:
            launch_kwargs = {
                "headless": True,
                "args": ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
            }
            if chrome_exe:
                launch_kwargs["executable_path"] = chrome_exe

            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(
                viewport=vp,
                device_scale_factor=dpr,
                color_scheme="dark",
                locale="en-US",
            )
            page = context.new_page()
            resp = page.goto(args.url, wait_until="domcontentloaded", timeout=25000)
            try:
                page.wait_for_load_state("networkidle", timeout=8000)
            except Exception:
                pass
            page.wait_for_timeout(args.wait_ms)

            # Dismiss common non-destructive cookie banners if present
            for sel in [
                "button:has-text('Accept all')",
                "button:has-text('Accept')",
                "button:has-text('Got it')",
                "button[aria-label='Close']",
            ]:
                try:
                    btn = page.locator(sel).first
                    if btn.is_visible(timeout=400):
                        btn.click(timeout=500)
                        page.wait_for_timeout(300)
                        break
                except Exception:
                    pass

            if args.scroll_y > 0:
                page.evaluate(f"window.scrollTo(0, {int(args.scroll_y)})")
                page.wait_for_timeout(400)

            page.screenshot(path=str(shot_path), full_page=args.full_page)
            result["title"] = page.title()
            result["screenshot"] = str(shot_path)

            # Discover highest-quality official logo / icon URL from page metadata
            icon_candidates = page.evaluate(
                """() => {
                    const out = [];
                    const links = document.querySelectorAll(
                      'link[rel*="apple-touch-icon"], link[rel="icon"][type="image/svg+xml"], link[rel~="icon"]'
                    );
                    for (const l of links) {
                      if (l.href) out.push({ href: l.href, rel: l.rel || '', type: l.type || '', sizes: l.getAttribute('sizes') || '' });
                    }
                    return out;
                }"""
            )
            # Prioritize SVG icons, then apple-touch-icon, then largest PNG icon
            def score_icon(item: dict) -> int:
                s = 0
                if "svg" in item.get("type", "").lower() or item.get("href", "").lower().endswith(".svg"):
                    s += 100
                if "apple-touch-icon" in item.get("rel", "").lower():
                    s += 80
                if "192" in item.get("sizes", "") or "180" in item.get("sizes", "") or "512" in item.get("sizes", ""):
                    s += 50
                return s

            icon_candidates.sort(key=score_icon, reverse=True)
            for cand in icon_candidates[:4]:
                saved = download_logo(cand["href"], logos_dir / f"{args.name}-logo")
                if saved:
                    result["logo"] = saved
                    break

            if not result["logo"]:
                parsed = urllib.parse.urlparse(args.url)
                fallback_ico = f"{parsed.scheme}://{parsed.netloc}/favicon.ico"
                result["logo"] = download_logo(fallback_ico, logos_dir / f"{args.name}-logo")

            status_code = resp.status if resp else 0
            if status_code >= 400:
                result["limitation"] = f"Target returned HTTP {status_code}; verify visual authenticity."
            result["ok"] = True
            browser.close()
    except Exception as exc:
        result["limitation"] = f"Capture unavailable ({type(exc).__name__}: {exc})"

    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
