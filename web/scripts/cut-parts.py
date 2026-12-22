"""Slice the painted animal portraits into joint layers.

Each moving part is the original pixels inside a polygon. The body keeps
everything else, plus a small cap around the pivot so the joint stays covered
when the part rotates. At rest the layers stack back into the painting.
"""

from __future__ import annotations

import os
import statistics
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'combat'))
OUT = os.path.join(ROOT, 'parts')
SIZE = (520, 520)

# Polygons are in source pixels. `behind` draws under the body.
# pivot is the joint the layer rotates around.
ANIMALS = {
    # Polygons stay on the limb. The body keeps a cap around the pivot so a
    # small turn does not open a hole in the painting.
    'lead': {
        'tail': {'poly': [(22, 300), (58, 286), (96, 308), (90, 356), (40, 358), (18, 328)], 'pivot': (92, 324), 'behind': True, 'cap': 22},
        'hind': {'poly': [(112, 368), (168, 356), (176, 440), (146, 470), (108, 462), (98, 410)], 'pivot': (146, 372), 'cap': 30},
        'fore': {'poly': [(324, 356), (382, 344), (396, 430), (362, 470), (318, 464), (308, 410)], 'pivot': (352, 360), 'cap': 30},
        'head': {'poly': [(268, 44), (320, 28), (378, 30), (412, 52), (434, 90), (436, 132), (418, 162), (370, 188), (300, 194), (248, 168), (232, 112), (246, 68)], 'pivot': (268, 168), 'cap': 50},
        'jaw': {'poly': [(332, 152), (396, 146), (414, 174), (364, 194), (320, 174)], 'pivot': (336, 160), 'cap': 16, 'of': 'head'},
    },
    'kit': {
        'tail': {'poly': [(338, 188), (386, 104), (446, 72), (486, 124), (470, 198), (424, 246), (368, 228)], 'pivot': (348, 214), 'behind': True, 'cap': 26},
        'hind': {'poly': [(318, 330), (372, 318), (384, 400), (352, 436), (314, 424), (304, 370)], 'pivot': (340, 336), 'cap': 26},
        'fore': {'poly': [(136, 312), (196, 300), (206, 380), (176, 428), (136, 416), (124, 360)], 'pivot': (168, 318), 'cap': 26},
        'head': {'poly': [(58, 108), (112, 92), (172, 112), (196, 162), (176, 214), (112, 228), (64, 196), (52, 148)], 'pivot': (178, 198), 'cap': 36},
        'jaw': {'poly': [(70, 186), (118, 180), (132, 206), (96, 220), (64, 204)], 'pivot': (118, 188), 'cap': 14, 'of': 'head'},
    },
    'stray': {
        'tail': {'poly': [(400, 268), (452, 286), (468, 340), (436, 372), (396, 348)], 'pivot': (404, 300), 'behind': True, 'cap': 24},
        'hind': {'poly': [(318, 348), (372, 336), (384, 420), (348, 458), (312, 444), (304, 386)], 'pivot': (342, 354), 'cap': 26},
        'fore': {'poly': [(156, 330), (214, 318), (224, 400), (190, 456), (150, 444), (140, 378)], 'pivot': (188, 336), 'cap': 26},
        'head': {'poly': [(44, 74), (118, 58), (178, 90), (196, 148), (170, 204), (108, 218), (48, 186), (32, 128)], 'pivot': (176, 176), 'cap': 38},
        'jaw': {'poly': [(48, 164), (100, 156), (116, 184), (78, 204), (42, 184)], 'pivot': (104, 164), 'cap': 14, 'of': 'head'},
    },
    'coyote': {
        'tail': {'poly': [(372, 268), (436, 286), (468, 350), (440, 404), (392, 376)], 'pivot': (378, 304), 'behind': True, 'cap': 26},
        'hind': {'poly': [(318, 348), (374, 336), (388, 424), (350, 470), (312, 456), (302, 390)], 'pivot': (344, 356), 'cap': 28},
        'fore': {'poly': [(156, 320), (220, 306), (232, 400), (196, 468), (152, 456), (140, 380)], 'pivot': (192, 328), 'cap': 28},
        'head': {'poly': [(32, 24), (112, 18), (184, 62), (208, 128), (186, 190), (112, 208), (44, 164), (24, 96)], 'pivot': (188, 164), 'cap': 40},
        'jaw': {'poly': [(36, 148), (96, 140), (114, 170), (74, 192), (30, 170)], 'pivot': (100, 152), 'cap': 14, 'of': 'head'},
    },
    'night': {
        'tail': {'poly': [(378, 270), (444, 292), (474, 356), (444, 412), (396, 384)], 'pivot': (384, 308), 'behind': True, 'cap': 26},
        'hind': {'poly': [(322, 352), (378, 340), (392, 428), (354, 472), (316, 458), (306, 392)], 'pivot': (348, 360), 'cap': 28},
        'fore': {'poly': [(154, 324), (218, 310), (230, 404), (194, 472), (150, 458), (138, 384)], 'pivot': (190, 332), 'cap': 28},
        'head': {'poly': [(36, 32), (118, 24), (188, 70), (212, 136), (190, 198), (116, 216), (46, 172), (26, 104)], 'pivot': (192, 170), 'cap': 40},
        'jaw': {'poly': [(40, 154), (100, 146), (118, 176), (78, 198), (34, 176)], 'pivot': (104, 158), 'cap': 14, 'of': 'head'},
    },
    'raccoon': {
        'tail': {'poly': [(292, 328), (360, 342), (424, 378), (436, 424), (372, 432), (312, 392)], 'pivot': (304, 348), 'behind': True, 'cap': 30},
        'fore': {'poly': [(116, 168), (164, 156), (178, 206), (156, 246), (124, 240), (112, 204)], 'pivot': (166, 186), 'cap': 22},
        'head': {'poly': [(156, 32), (232, 24), (296, 72), (302, 142), (246, 186), (176, 172), (146, 112)], 'pivot': (240, 168), 'cap': 36},
        'jaw': {'poly': [(158, 140), (206, 132), (220, 160), (184, 176), (150, 160)], 'pivot': (204, 144), 'cap': 14, 'of': 'head'},
    },
    'goose': {
        'wing': {'poly': [(270, 44), (360, 32), (452, 72), (490, 140), (450, 196), (360, 188), (286, 140), (258, 86)], 'pivot': (308, 176), 'behind': True, 'cap': 32},
        'foot': {'poly': [(324, 392), (372, 384), (386, 448), (348, 470), (316, 444)], 'pivot': (346, 400), 'cap': 18},
        'neck': {'poly': [(36, 124), (108, 104), (176, 142), (228, 206), (248, 268), (196, 246), (132, 186), (72, 180), (40, 156)], 'pivot': (228, 258), 'cap': 36},
        'beak': {'poly': [(34, 160), (86, 154), (96, 180), (48, 190)], 'pivot': (88, 164), 'cap': 12, 'of': 'neck'},
    },
    'fleas': {
        'bug1': {'poly': [(78, 150), (160, 140), (190, 200), (150, 250), (80, 230)], 'pivot': (140, 200), 'cap': 8, 'punch': False},
        'bug2': {'poly': [(100, 240), (190, 230), (210, 300), (160, 340), (96, 310)], 'pivot': (150, 280), 'cap': 8, 'punch': False},
        'bug3': {'poly': [(120, 310), (200, 300), (220, 360), (170, 390), (110, 360)], 'pivot': (160, 340), 'cap': 8, 'punch': False},
        'bug4': {'poly': [(250, 160), (340, 140), (370, 220), (300, 250), (240, 210)], 'pivot': (300, 190), 'cap': 8, 'punch': False},
    },
}


def raster(poly: list[tuple[int, int]]) -> Image.Image:
    mask = Image.new('L', SIZE, 0)
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    return mask


def circle(pivot: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new('L', SIZE, 0)
    x, y = pivot
    ImageDraw.Draw(mask).ellipse((x - radius, y - radius, x + radius, y + radius), fill=255)
    return mask


def apply_mask(src: Image.Image, mask: Image.Image) -> Image.Image:
    out = src.copy()
    alpha = out.getchannel('A')
    alpha = Image.frombytes('L', SIZE, bytes(min(a, m) for a, m in zip(alpha.tobytes(), mask.tobytes())))
    out.putalpha(alpha)
    return out


def subtract(base: Image.Image, cut: Image.Image) -> Image.Image:
    data = bytes(0 if c > 0 else b for b, c in zip(base.tobytes(), cut.tobytes()))
    return Image.frombytes('L', SIZE, data)


def union(a: Image.Image, b: Image.Image) -> Image.Image:
    data = bytes(max(x, y) for x, y in zip(a.tobytes(), b.tobytes()))
    return Image.frombytes('L', SIZE, data)


# Under-belly paper tunnel (left, right, peak_y, edge_y).
# Only cream PAPER below this arch is cleared — never body-kept legs.
# peak_y is the highest (smallest y) clear line under the belly mid-gap.
BELLY_ARCHES: dict[str, tuple[int, int, int, int]] = {
    'lead': (178, 308, 328, 455),
    'stray': (220, 308, 345, 450),
    'coyote': (228, 316, 350, 460),
    'night': (226, 318, 350, 460),
    'kit': (200, 308, 340, 440),
    'raccoon': (178, 252, 360, 455),
    'goose': (250, 345, 390, 460),
}

GAP_SEEDS: dict[str, list[tuple[int, int]]] = {
    'lead': [
        (248, 448), (210, 458), (290, 458), (160, 465), (340, 460),
        (230, 470), (270, 468), (200, 475), (300, 474), (250, 482),
        (120, 490), (380, 490), (250, 500), (180, 495), (320, 495),
    ],
    'kit': [
        (250, 430), (200, 440), (300, 438), (230, 448), (270, 446),
        (220, 452), (280, 450), (250, 456), (190, 460), (310, 460),
    ],
    'stray': [
        (250, 450), (200, 460), (300, 458), (170, 468), (330, 465),
        (235, 472), (215, 478), (275, 476), (150, 485), (360, 485),
        (250, 490),
    ],
    'coyote': [
        (250, 452), (200, 462), (300, 460), (170, 470), (330, 468),
        (235, 474), (215, 482), (275, 480), (255, 488),
        (140, 500), (370, 500), (250, 495),
    ],
    'night': [
        (250, 452), (200, 462), (300, 460), (170, 470), (330, 468),
        (235, 474), (215, 482), (275, 480), (255, 488),
        (140, 500), (370, 500), (250, 495),
    ],
    'raccoon': [
        (240, 430), (200, 440), (280, 438), (220, 450), (260, 448),
        (245, 460), (230, 468), (255, 466), (210, 455), (270, 454),
        (240, 475), (250, 482), (190, 485), (300, 485),
    ],
    'goose': [
        (300, 450), (260, 458), (340, 455), (290, 465), (320, 462),
        (280, 472), (310, 470), (295, 478), (270, 445), (330, 445),
        (250, 468), (350, 468), (300, 480), (240, 490), (360, 490),
    ],
}


def _limb_protect_mask(name: str) -> Image.Image:
    mask = Image.new('L', SIZE, 0)
    draw = ImageDraw.Draw(mask)
    for part, cfg in ANIMALS.get(name, {}).items():
        if part in ('hind', 'fore', 'foot'):
            draw.polygon(cfg['poly'], fill=255)
            x, y = cfg['pivot']
            rad = max(16, int(cfg.get('cap', 24) * 0.55))
            draw.ellipse((x - rad, y - rad, x + rad, y + rad), fill=255)
    # Mild grow so paw tips survive; keep tight so cream platter is not protected.
    return mask.filter(ImageFilter.MaxFilter(5))


def _arch_y(arch: tuple[int, int, int, int], x: int) -> int:
    left, right, peak_y, edge_y = arch
    span = max(1, right - left)
    t = (max(left, min(right, x)) - left) / span
    return int(peak_y + (edge_y - peak_y) * ((2 * t - 1) ** 2))


def strip_ground(src: Image.Image, name: str) -> Image.Image:
    """Clear cream platter + between-leg paper after matte-feet.py.

    STS rubric: dirt must read through the belly/leg gap; paws sit on dirt,
    not on a cream platter. Never clear inside limb polys (paws/socks stay).
    """
    out = src.copy()
    w, h = out.size
    op = out.load()
    limb = Image.new('L', SIZE, 0)
    draw = ImageDraw.Draw(limb)
    hind_xs: list[int] = []
    fore_xs: list[int] = []
    for part, cfg in ANIMALS.get(name, {}).items():
        if part in ('hind', 'fore', 'foot'):
            draw.polygon(cfg['poly'], fill=255)
            xs = [p[0] for p in cfg['poly']]
            if part == 'hind':
                hind_xs = xs
            if part in ('fore', 'foot'):
                fore_xs = xs
    # Lead keeps a middle standing leg on the body (not punched into fore/hind).
    if name == 'lead':
        draw.polygon(
            [(252, 368), (288, 358), (295, 448), (278, 475), (255, 470), (248, 400)],
            fill=255,
        )
    # Core limbs only for gap clear — no grow (grow was shielding cream walls).
    lp = limb.load()
    limb_soft = limb.filter(ImageFilter.MaxFilter(5))
    lsp = limb_soft.load()

    def is_paper(r: int, g: int, b: int, a: int) -> bool:
        if a < 12:
            return False
        avg = (r + g + b) / 3.0
        sat = max(r, g, b) - min(r, g, b)
        return avg >= 155 and sat <= 52

    # Gap = open space BETWEEN limb bboxes (facing-aware). Never min/max of both.
    arch = BELLY_ARCHES.get(name)
    if name == 'goose':
        gap = (250, 340)
    elif hind_xs and fore_xs:
        h_lo, h_hi = min(hind_xs), max(hind_xs)
        f_lo, f_hi = min(fore_xs), max(fore_xs)
        if h_hi < f_lo:
            gap = (h_hi + 2, f_lo - 2)
        elif f_hi < h_lo:
            gap = (f_hi + 2, h_lo - 2)
        elif arch:
            gap = (arch[0], arch[1])
        else:
            gap = None
    elif arch:
        gap = (arch[0], arch[1])
    else:
        gap = None

    def is_fur(r: int, g: int, b: int, a: int) -> bool:
        if a < 40:
            return False
        return max(r, g, b) - min(r, g, b) >= 55

    if gap:
        left, right = gap
        for x in range(left, right + 1):
            y0 = _arch_y(arch, x) if arch else 335
            for y in range(y0, h):
                if lp[x, y]:
                    continue
                r, g, b, a = op[x, y]
                if a < 12 or is_fur(r, g, b, a):
                    continue
                avg = (r + g + b) / 3.0
                sat = max(r, g, b) - min(r, g, b)
                # Under belly: clear any flat cream so dirt reads through (STS).
                if y < 400:
                    if avg < 165 or sat > 55:
                        continue
                elif not is_paper(r, g, b, a):
                    continue
                op[x, y] = (r, g, b, 0)

    # Flood paper from under-foot seeds (platter), stopping at soft limbs / non-paper.
    seen = bytearray(w * h)
    flood: list[tuple[int, int]] = []
    for sx, sy in GAP_SEEDS.get(name, []):
        if 0 <= sx < w and 0 <= sy < h and not lsp[sx, sy] and is_paper(*op[sx, sy]):
            flood.append((sx, sy))
            seen[sy * w + sx] = 1
    for x in range(w):
        for y in range(h - 1, max(450, h - 40), -1):
            if lsp[x, y]:
                break
            if is_paper(*op[x, y]):
                i = y * w + x
                if not seen[i]:
                    seen[i] = 1
                    flood.append((x, y))
                break
    while flood:
        x, y = flood.pop()
        if lsp[x, y] or not is_paper(*op[x, y]):
            continue
        r, g, b, _a = op[x, y]
        op[x, y] = (r, g, b, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if not (0 <= nx < w and 420 <= ny < h):
                continue
            if lsp[nx, ny]:
                continue
            i = ny * w + nx
            if seen[i]:
                continue
            if is_paper(*op[nx, ny]):
                seen[i] = 1
                flood.append((nx, ny))

    # Wide paper under feet outside soft limbs (platter shelves).
    for y in range(448, h):
        x = 0
        while x < w:
            if lsp[x, y] or not is_paper(*op[x, y]):
                x += 1
                continue
            x0 = x
            while x < w and not lsp[x, y] and is_paper(*op[x, y]):
                x += 1
            if x - x0 >= 6:
                for xx in range(x0, x):
                    r, g, b, _a = op[xx, y]
                    op[xx, y] = (r, g, b, 0)

    # Deep platter leftovers far below toes, outside soft limbs only.
    for y in range(475, h):
        for x in range(w):
            if lsp[x, y]:
                continue
            r, g, b, a = op[x, y]
            if is_paper(r, g, b, a):
                op[x, y] = (r, g, b, 0)
    return out



def strip_limb_paper(layer: Image.Image, min_y: int = 400) -> Image.Image:
    """Flood-clear cream paper upward from the bottom of a limb/body layer.

    White socks stay: only warm flat cream (not bright fur) is cleared.
    """
    im = layer.copy()
    w, h = im.size
    pix = im.load()
    bbox = im.getbbox()
    if not bbox:
        return im

    def is_platter(r: int, g: int, b: int, a: int) -> bool:
        if a < 12:
            return False
        avg = (r + g + b) / 3.0
        sat = max(r, g, b) - min(r, g, b)
        # Warm cream platter — exclude bright white socks (avg > 232).
        if avg < 155 or avg > 232 or sat > 50:
            return False
        return r >= b - 2

    seen = bytearray(w * h)
    flood: list[tuple[int, int]] = []
    _, _, _, bottom = bbox
    for x in range(w):
        for y in range(min(h - 1, bottom), max(min_y, bottom - 45), -1):
            if is_platter(*pix[x, y]):
                flood.append((x, y))
                seen[y * w + x] = 1
                break
    while flood:
        x, y = flood.pop()
        if not is_platter(*pix[x, y]):
            continue
        if y < min_y:
            continue
        r, g, b, _a = pix[x, y]
        pix[x, y] = (r, g, b, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if not (0 <= nx < w and min_y <= ny < h):
                continue
            i = ny * w + nx
            if seen[i]:
                continue
            if is_platter(*pix[nx, ny]):
                seen[i] = 1
                flood.append((nx, ny))
    return im



def build(name: str, src: Image.Image) -> dict[str, Image.Image]:
    if name != 'fleas':
        src = strip_ground(src, name)
    spec = ANIMALS[name]
    animal = src.getchannel('A').point(lambda a: 255 if a > 16 else 0)
    owned: dict[str, Image.Image] = {}
    for part, cfg in spec.items():
        owned[part] = raster(cfg['poly'])

    # A jaw (or beak) is cut out of its parent, not out of the body.
    child_of: dict[str, list[str]] = {}
    for part, cfg in spec.items():
        parent = cfg.get('of')
        if parent:
            child_of.setdefault(parent, []).append(part)

    layers: dict[str, Image.Image] = {}
    body_cut = Image.new('L', SIZE, 0)
    for part, cfg in spec.items():
        if cfg.get('of'):
            continue
        core = owned[part]
        for child in child_of.get(part, []):
            # Parent keeps a hinge cap of the child and loses the child's core.
            child_core = subtract(owned[child], circle(spec[child]['pivot'], spec[child]['cap']))
            core = subtract(core, child_core)
        cap = circle(cfg['pivot'], cfg['cap'])
        # The layer owns its polygon. The body keeps only the pivot cap.
        rim = core.filter(ImageFilter.MaxFilter(3))
        layers[part] = apply_mask(src, rim)
        if cfg.get('punch', True):
            body_cut = union(body_cut, subtract(owned[part], cap))
        for child in child_of.get(part, []):
            child_core = subtract(owned[child], circle(spec[child]['pivot'], spec[child]['cap']))
            layers[child] = apply_mask(src, child_core)

    body_mask = subtract(animal, body_cut)
    layers['body'] = apply_mask(src, body_mask)
    for part, layer in list(layers.items()):
        if part in ('hind', 'fore', 'foot'):
            layers[part] = strip_limb_paper(layer, min_y=448)
            layers[part] = sculpt_paw_column(layers[part])
            layers[part] = recolor_sock_tips(layers[part])
        elif part == 'body':
            layers[part] = strip_limb_paper(layer, min_y=448)
    return layers


def sculpt_paw_column(
    layer: Image.Image,
    ankle_y: int = 380,
    half: int = 11,
    start_y: int = 385,
) -> Image.Image:
    """Below the ankle, keep a narrow paw column and drop side cream slabs.

    Painted white socks share cream tones with the paper platter; rembg cannot
    separate them. Narrowing the silhouette under the ankle removes the
    rectangular pedestal while keeping a grounded toe contact.
    """
    im = layer.copy()
    w, h = im.size
    pix = im.load()
    xs: list[int] = []
    for y in range(max(0, ankle_y - 15), min(h, ankle_y + 5)):
        for x in range(w):
            if pix[x, y][3] > 50:
                xs.append(x)
    if not xs:
        return im
    axis = int(statistics.median(xs))
    for y in range(start_y, h):
        t = half + (2 if y > start_y + 15 else 0)
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a < 12:
                continue
            if abs(x - axis) <= t:
                continue
            pix[x, y] = (r, g, b, 0)
    return im


def recolor_sock_tips(layer: Image.Image, y0: int = 400) -> Image.Image:
    """Warm cream sock paint reads as paper; shift tips toward cooler white fur."""
    im = layer.copy()
    w, h = im.size
    pix = im.load()
    for y in range(y0, h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a < 20:
                continue
            avg = (r + g + b) / 3.0
            sat = max(r, g, b) - min(r, g, b)
            if sat > 55 or avg < 150:
                continue
            nr = min(255, int(r * 0.35 + 236 * 0.65))
            ng = min(255, int(g * 0.35 + 232 * 0.65))
            nb = min(255, int(b * 0.25 + 228 * 0.75))
            if y >= 448:
                nr, ng, nb = int(nr * 0.82), int(ng * 0.82), int(nb * 0.82)
            pix[x, y] = (nr, ng, nb, a)
    return im


def paste_rot(base: Image.Image, layer: Image.Image, pivot: tuple[int, int], angle: float) -> None:
    if angle == 0:
        base.alpha_composite(layer)
        return
    # Rotate around the pivot: shift pivot to center, rotate, shift back.
    shifted = Image.new('RGBA', SIZE, (0, 0, 0, 0))
    cx, cy = SIZE[0] // 2, SIZE[1] // 2
    shifted.paste(layer, (cx - pivot[0], cy - pivot[1]))
    spun = shifted.rotate(angle, resample=Image.Resampling.BICUBIC, expand=False)
    placed = Image.new('RGBA', SIZE, (0, 0, 0, 0))
    placed.paste(spun, (pivot[0] - cx, pivot[1] - cy))
    base.alpha_composite(placed)


def preview(name: str, src: Image.Image, layers: dict[str, Image.Image]) -> Image.Image:
    spec = ANIMALS[name]
    rest = Image.new('RGBA', SIZE, (18, 64, 52, 255))
    posed = Image.new('RGBA', SIZE, (18, 64, 52, 255))
    order = [p for p, cfg in spec.items() if cfg.get('behind')]
    order.append('body')
    order += [p for p, cfg in spec.items() if not cfg.get('behind') and not cfg.get('of')]
    order += [p for p, cfg in spec.items() if cfg.get('of')]
    spins = {'tail': 14, 'hind': -8, 'fore': -16, 'head': -12, 'jaw': 18, 'neck': 10, 'beak': 14, 'wing': -10, 'foot': -8, 'bug1': 0, 'bug2': 0, 'bug3': 0, 'bug4': 0}
    for part in order:
        rest.alpha_composite(layers[part])
        angle = spins.get(part, 0)
        pivot = (SIZE[0] // 2, SIZE[1] // 2) if part == 'body' else spec[part]['pivot']
        paste_rot(posed, layers[part], pivot, angle)
    sheet = Image.new('RGB', (SIZE[0] * 2 + 12, SIZE[1]), (12, 40, 32))
    sheet.paste(rest.convert('RGB'), (0, 0))
    sheet.paste(posed.convert('RGB'), (SIZE[0] + 12, 0))
    return sheet


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    os.makedirs('/tmp/cut-preview', exist_ok=True)
    for name in ANIMALS:
        src = Image.open(os.path.join(ROOT, f'{name}.webp')).convert('RGBA')
        layers = build(name, src)
        for part, im in layers.items():
            im.save(os.path.join(OUT, f'{name}-{part}.webp'), 'WEBP', quality=82, method=6)
        preview(name, src, layers).save(f'/tmp/cut-preview/{name}.png')
        print(name, ', '.join(f'{p} {os.path.getsize(os.path.join(OUT, f"{name}-{p}.webp"))//1024}kb' for p in layers))


if __name__ == '__main__':
    main()
