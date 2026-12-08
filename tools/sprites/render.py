"""Render the character sprite atlases and portraits used by the game.

    pip install playwright pillow && python -m playwright install chromium
    python tools/sprites/render.py            # both characters
    python tools/sprites/render.py kairo      # one character

Writes public/chars/<id>.webp + <id>.json (Phaser atlas) and public/chars/<id>_head.png.
Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
"""
import json, os, re, subprocess, sys
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
PUBLIC = os.path.normpath(os.path.join(HERE, "..", "..", "public", "chars"))
SCALE = 0.4                 # sheet units -> atlas pixels
VW, VH = 520, 1000          # frame box in sheet units (matches rig.VIEW)
ATLAS_W = 2048
HEAD_CROP = {"kairo": (100, 126, 200, 200), "sable": (118, 132, 196, 196)}
HEAD_EXPR = {"kairo": "curious", "sable": "smirk"}


def launch(pw):
    path = os.environ.get("CHROME_PATH")
    return pw.chromium.launch(executable_path=path) if path else pw.chromium.launch()


def render_frames(page, char):
    frames = json.load(open(os.path.join(BUILD, f"frames_{char}.json")))
    w, h = round(VW * SCALE), round(VH * SCALE)
    page.set_viewport_size({"width": w, "height": h})
    out = {}
    for name, svg in frames.items():
        s = svg.replace(f'width="{VW}" height="{VH}"', f'width="{w}" height="{h}"', 1)
        page.set_content(f'<html><body style="margin:0;background:transparent">{s}</body></html>')
        path = os.path.join(BUILD, char, f"{name}.png")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        page.screenshot(path=path, omit_background=True, clip={"x": 0, "y": 0, "width": w, "height": h})
        out[name] = path
    return out


def pack(char, files):
    """Trim each frame and shelf-pack them into one atlas (Phaser JSON hash format)."""
    items = []
    for name, path in files.items():
        im = Image.open(path).convert("RGBA")
        x0, y0, x1, y1 = im.getchannel("A").point(lambda a: 255 if a > 4 else 0).getbbox()
        x0, y0, x1, y1 = max(0, x0 - 2), max(0, y0 - 2), min(im.width, x1 + 2), min(im.height, y1 + 2)
        items.append((name, im.crop((x0, y0, x1, y1)), (x0, y0), im.size))
    items.sort(key=lambda t: -t[1].height)
    x = y = row = 0
    pos = {}
    for name, im, _, _ in items:
        if x + im.width > ATLAS_W:
            x, y, row = 0, y + row + 2, 0
        pos[name] = (x, y)
        x += im.width + 2
        row = max(row, im.height)
    height = (y + row + 3) // 4 * 4
    atlas = Image.new("RGBA", (ATLAS_W, height), (0, 0, 0, 0))
    meta = {}
    for name, im, off, size in items:
        px, py = pos[name]
        atlas.paste(im, (px, py))
        meta[name] = {"frame": {"x": px, "y": py, "w": im.width, "h": im.height}, "rotated": False, "trimmed": True,
                      "spriteSourceSize": {"x": off[0], "y": off[1], "w": im.width, "h": im.height},
                      "sourceSize": {"w": size[0], "h": size[1]}}
    os.makedirs(PUBLIC, exist_ok=True)
    atlas.save(os.path.join(PUBLIC, f"{char}.webp"), "WEBP", quality=90, method=6)
    json.dump({"frames": meta, "meta": {"image": f"{char}.webp", "size": {"w": ATLAS_W, "h": height}, "scale": "1"}},
              open(os.path.join(PUBLIC, f"{char}.json"), "w"))
    print(f"{char}: {len(items)} frames, atlas {ATLAS_W}x{height}")


def portrait(page, char):
    sys.path.insert(0, HERE)
    mod = __import__(char)
    svg = mod.bust(HEAD_EXPR[char])
    x, y, w, h = HEAD_CROP[char]
    svg = re.sub(r'viewBox="[^"]+"', f'viewBox="{x} {y} {w} {h}"', svg, count=1)
    svg = re.sub(r'width="[0-9.]+" height="[0-9.]+"', 'width="128" height="128"', svg, count=1)
    svg = re.sub(r'stroke-width="([0-9.]+)"', lambda m: f'stroke-width="{float(m.group(1)) * 1.6:.2f}"', svg)
    page.set_viewport_size({"width": 128, "height": 128})
    page.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
    page.screenshot(path=os.path.join(PUBLIC, f"{char}_head.png"), omit_background=True, clip={"x": 0, "y": 0, "width": 128, "height": 128})


def main():
    chars = sys.argv[1:] or ["kairo", "sable"]
    for c in chars:
        subprocess.run([sys.executable, os.path.join(HERE, "rig.py"), c], check=True, cwd=HERE)
    with sync_playwright() as pw:
        browser = launch(pw)
        page = browser.new_page()
        for c in chars:
            pack(c, render_frames(page, c))
            portrait(page, c)
        browser.close()


if __name__ == "__main__":
    main()
