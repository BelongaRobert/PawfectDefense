"""Limb-safe rembg matte for STS-style grounded silhouettes.

Priority: keep limb pixels (including body-kept mid-legs and white socks),
clear cream in the belly/leg gap and under-paw platter outside limbs.

Run before cut-parts.py. Requires: pip install rembg onnxruntime
"""
from __future__ import annotations

import os
from PIL import Image, ImageDraw, ImageFilter
from rembg import remove, new_session

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src", "assets", "combat"))

# Keep in sync with cut-parts.py limb polys.
LIMBS = {
    "lead": [
        [(112, 368), (168, 356), (176, 440), (146, 470), (108, 462), (98, 410)],
        [(324, 356), (382, 344), (396, 430), (362, 470), (318, 464), (308, 410)],
    ],
    "stray": [
        [(318, 348), (372, 336), (384, 420), (348, 458), (312, 444), (304, 386)],
        [(156, 330), (214, 318), (224, 400), (190, 456), (150, 444), (140, 378)],
    ],
    "coyote": [
        [(318, 348), (374, 336), (388, 424), (350, 470), (312, 456), (302, 390)],
        [(156, 320), (220, 306), (232, 400), (196, 468), (152, 456), (140, 380)],
    ],
    "night": [
        [(322, 352), (378, 340), (392, 428), (354, 472), (316, 458), (306, 392)],
        [(154, 324), (218, 310), (230, 404), (194, 472), (150, 458), (138, 384)],
    ],
    "kit": [
        [(318, 330), (372, 318), (384, 400), (352, 436), (314, 424), (304, 370)],
        [(136, 312), (196, 300), (206, 380), (176, 428), (136, 416), (124, 360)],
    ],
    "raccoon": [
        [(116, 168), (164, 156), (178, 206), (156, 246), (124, 240), (112, 204)],
    ],
    "goose": [
        [(324, 392), (372, 384), (386, 448), (348, 470), (316, 444)],
    ],
}

# Body-kept standing legs inside the belly gap (not punched into hind/fore).
EXTRA_LIMBS = {
    "lead": [
        [(252, 368), (288, 358), (295, 448), (278, 475), (255, 470), (248, 400)],
    ],
}

# Facing-aware open space BETWEEN limb bboxes (not min/max of both).
GAPS = {
    "lead": (178, 308),
    "stray": (224, 304),
    "coyote": (232, 302),
    "night": (230, 306),
    "kit": (206, 304),
    "raccoon": (178, 250),
    "goose": (250, 340),
}


def is_paper(r: int, g: int, b: int, a: int) -> bool:
    if a < 12:
        return False
    avg = (r + g + b) / 3.0
    sat = max(r, g, b) - min(r, g, b)
    return avg >= 150 and sat <= 55


def is_fur(r: int, g: int, b: int, a: int) -> bool:
    if a < 40:
        return False
    return max(r, g, b) - min(r, g, b) >= 55


def limb_mask(name: str, size: tuple[int, int]) -> Image.Image:
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    for poly in LIMBS.get(name, []) + EXTRA_LIMBS.get(name, []):
        draw.polygon(poly, fill=255)
    return mask.filter(ImageFilter.MaxFilter(7))


def matte(name: str, session) -> None:
    path = os.path.join(ROOT, f"{name}.webp")
    src = Image.open(path).convert("RGBA")
    matted = remove(src, session=session)
    w, h = src.size
    sp, mp = src.load(), matted.load()
    lp = limb_mask(name, (w, h)).load()
    out = src.copy()
    op = out.load()
    gap = GAPS.get(name)
    cleared = 0

    for y in range(320, h):
        for x in range(w):
            sr, sg, sb, sa = sp[x, y]
            if sa < 8:
                continue
            ma = mp[x, y][3]
            in_limb = bool(lp[x, y])
            paper = is_paper(sr, sg, sb, sa)
            fur = is_fur(sr, sg, sb, sa)
            avg = (sr + sg + sb) / 3.0

            if in_limb:
                # Keep socks + fur. Only clear deep under-toe cream rembg calls bg.
                if y >= 450 and paper and ma < 80 and not fur and avg < 220:
                    op[x, y] = (sr, sg, sb, 0)
                    cleared += 1
                else:
                    op[x, y] = (sr, sg, sb, sa)
                continue

            in_gap = gap is not None and gap[0] <= x <= gap[1]
            if in_gap:
                if (ma < 100 or paper) and not fur:
                    op[x, y] = (sr, sg, sb, 0)
                    cleared += 1
                continue

            if ma < 45:
                op[x, y] = (sr, sg, sb, 0)
                cleared += 1
            elif paper and ma < 110:
                op[x, y] = (sr, sg, sb, 0)
                cleared += 1

    for y in range(448, h):
        x = 0
        while x < w:
            if lp[x, y] or not is_paper(*op[x, y]):
                x += 1
                continue
            x0 = x
            while x < w and not lp[x, y] and is_paper(*op[x, y]):
                x += 1
            if x - x0 >= 6:
                for xx in range(x0, x):
                    r, g, b, _a = op[xx, y]
                    op[xx, y] = (r, g, b, 0)
                    cleared += 1

    # Lossy VP8X only — VP8L (lossless) fails on iPad Safari.
    pix = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a == 0:
                pix[x, y] = (0, 0, 0, 0)
    out.save(path, "WEBP", quality=90, method=6, lossless=False)
    opaque_low = sum(1 for y in range(440, min(h, 480)) for x in range(w) if op[x, y][3] > 40)
    print(name, "cleared", cleared, "opaque_y440_480", opaque_low, "bbox", out.getbbox())


def main() -> None:
    session = new_session()
    for name in LIMBS:
        matte(name, session)


if __name__ == "__main__":
    main()
