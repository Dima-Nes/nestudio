"""Small copies of the portfolio covers for phones and narrow columns.

A card on the portfolio is 170-360 px wide, its cover is up to 800-1200 px. For every cover on index.html this writes
a 400 px copy next to it, in an "s" folder: media/p/<id>.webp -> media/p/s/<id>.webp. The generator
(tools/build_video_pages.py) then adds srcset, and the browser picks the copy that fits the screen.
The full cover stays where it is: link previews, the player's poster and old browsers keep using it.

Run after adding new works, before the generator:
    python -I tools/make_small_covers.py
    python -I tools/build_video_pages.py
Needs Pillow (pip install pillow). A copy is redone only when its cover is newer.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WIDTH = 400          # 2 columns on a phone at 2x density; desktop at 2x takes the full cover
QUALITY = 74


def covers():
    s = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    seen = []
    for m in re.finditer(r'<img\b[^>]*\ssrc="/?(media/[^"]+\.webp)"', s):
        if m.group(1) not in seen and "/s/" not in m.group(1):   # not a copy of a copy
            seen.append(m.group(1))
    # the strips in the tiles of the lines of work show every website and every 3D frame, small
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from sites_data import SITES
    from models_data import MODELS
    extra = [f"media/sites/{k}-{v}.webp" for k in SITES for v in ("d", "m")]
    extra += [sh[0].lstrip("/") for m in MODELS for sh in list(m.get("shots", [])) + [x for t in m.get("tabs", []) for x in t.get("shots", [])]]
    for p in extra:
        if p not in seen and os.path.exists(os.path.join(ROOT, p)):
            seen.append(p)
    return seen


def small_path(path):
    d, f = os.path.split(path)
    return f"{d}/s/{f}"


def main():
    try:
        from PIL import Image
    except ImportError:
        sys.exit("Нужен Pillow: python -m pip install pillow")
    made = kept = skipped = 0
    saved = 0
    for path in covers():
        src = os.path.join(ROOT, path)
        if not os.path.exists(src):
            print("нет файла:", path)
            continue
        dst = os.path.join(ROOT, small_path(path))
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            kept += 1
            continue
        with Image.open(src) as im:
            if im.width <= WIDTH * 1.2:          # already small: the full cover is enough
                skipped += 1
                continue
            h = round(im.height * WIDTH / im.width)
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            small = im.resize((WIDTH, h), Image.LANCZOS)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        small.save(dst, "WEBP", quality=QUALITY, method=6)
        if os.path.getsize(dst) >= os.path.getsize(src):   # no gain: drop it, the generator then keeps the cover alone
            os.remove(dst)
            skipped += 1
            continue
        saved += os.path.getsize(src) - os.path.getsize(dst)
        made += 1
    print(f"Новых копий: {made}, без изменений: {kept}, не нужны: {skipped}, экономия на новых: {saved // 1024} КБ")


if __name__ == "__main__":
    main()
