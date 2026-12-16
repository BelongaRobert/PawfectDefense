"""Slice the painted animal portraits into joint layers.

Each moving part is the original pixels inside a polygon. The body keeps
everything else, plus a small cap around the pivot so the joint stays covered
when the part rotates. At rest the layers stack back into the painting.
"""

from __future__ import annotations

import os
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


# Seed points between the legs where the painted cream paper still shows.
GAP_SEEDS: dict[str, list[tuple[int, int]]] = {
    'lead': [
        (248, 448), (210, 458), (290, 458), (160, 465), (340, 460),
        (230, 470), (270, 468), (200, 475), (300, 474), (250, 482),
    ],
    'kit': [
        (250, 430), (200, 440), (300, 438), (230, 448), (270, 446),
        (220, 452), (280, 450), (250, 456),
    ],
    'stray': [
        (250, 450), (200, 460), (300, 458), (170, 468), (330, 465),
        (235, 472), (215, 478), (275, 476),
    ],
    'coyote': [
        (250, 452), (200, 462), (300, 460), (170, 470), (330, 468),
        (235, 474), (215, 482), (275, 480), (255, 488),
        (220, 450), (280, 448), (240, 465), (260, 470), (250, 495),
    ],
    'night': [
        (250, 452), (200, 462), (300, 460), (170, 470), (330, 468),
        (235, 474), (215, 482), (275, 480), (255, 488),
        (220, 450), (280, 448), (240, 465), (260, 470), (250, 495),
    ],
    'raccoon': [
        (240, 430), (200, 440), (280, 438), (220, 450), (260, 448),
        (245, 460), (230, 468), (255, 466), (210, 455), (270, 454),
        (240, 475), (250, 482),
    ],
    'goose': [
        (300, 450), (260, 458), (340, 455), (290, 465), (320, 462),
        (280, 472), (310, 470), (295, 478), (270, 445), (330, 445),
        (250, 468), (350, 468), (300, 480),
    ],
}


def strip_ground(src: Image.Image, name: str) -> Image.Image:
    """Clear cream paper under and between the paws without eating the feet."""
    im = src.copy()
    w, h = im.size
    pix = im.load()
    protect = Image.new('L', (w, h), 0)
    pp = protect.load()

    def looks_like_paper(r: int, g: int, b: int, a: int, soft: bool = False) -> bool:
        if a < 12:
            return False
        avg = (r + g + b) / 3
        hi, lo = max(r, g, b), min(r, g, b)
        warm = r - b
        if soft:
            if avg < 118 or r < 112:
                return False
            if hi - lo > 86:
                return False
            if warm > 48 and avg < 175:
                return False
            return True
        if avg < 140 or r < 136 or b < 90:
            return False
        if hi - lo > 82:
            return False
        if warm > 50 and avg < 182:
            return False
        return True

    def looks_like_fur(r: int, g: int, b: int, a: int) -> bool:
        if a < 40:
            return False
        if looks_like_paper(r, g, b, a, soft=True):
            return False
        avg = (r + g + b) / 3
        hi, lo = max(r, g, b), min(r, g, b)
        warm = r - b
        if avg < 150:
            return True
        if warm > 34 and avg < 200 and hi - lo > 28:
            return True
        if hi - lo > 70 and avg < 210:
            return True
        return False

    # Seed protect on true fur only.
    for y in range(340, h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if looks_like_fur(r, g, b, a):
                pp[x, y] = 255

    stack: list[tuple[int, int]] = [(x, y) for y in range(340, h) for x in range(w) if pp[x, y]]
    while stack:
        x, y = stack.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y - 1), (x + 1, y - 1), (x - 1, y - 1)):
            if not (0 <= nx < w and 340 <= ny < h) or pp[nx, ny]:
                continue
            r, g, b, a = pix[nx, ny]
            if a < 30 or looks_like_paper(r, g, b, a, soft=True):
                continue
            pp[nx, ny] = 255
            stack.append((nx, ny))

    # White paws are paper-colored and often touch the cream strip. Protect a
    # narrow column under each fur foot, stopping once the paper fans out into
    # the wide ground platter.
    lowest_fur: dict[int, int] = {}
    for x in range(w):
        for y in range(h - 1, 339, -1):
            if not pp[x, y]:
                continue
            r, g, b, a = pix[x, y]
            if not looks_like_paper(r, g, b, a, soft=True):
                lowest_fur[x] = y
                break

    def paper_run(cx: int, cy: int) -> int:
        if not (0 <= cx < w and 0 <= cy < h):
            return 0
        r, g, b, a = pix[cx, cy]
        if not looks_like_paper(r, g, b, a, soft=True):
            return 0
        left = 0
        while cx - left - 1 >= 0:
            nr, ng, nb, na = pix[cx - left - 1, cy]
            if not looks_like_paper(nr, ng, nb, na, soft=True):
                break
            left += 1
        right = 0
        while cx + right + 1 < w:
            nr, ng, nb, na = pix[cx + right + 1, cy]
            if not looks_like_paper(nr, ng, nb, na, soft=True):
                break
            right += 1
        return left + right + 1

    for x, fy in lowest_fur.items():
        for dy in range(0, 34):
            y = fy + dy
            if y >= h:
                break
            run = paper_run(x, y)
            if run == 0:
                # Keep scanning a couple rows for gaps inside a paw.
                if dy < 4:
                    continue
                break
            if run > 22 and dy > 4:
                break
            for dx in range(-2, 3):
                nx = x + dx
                if not (0 <= nx < w) or pp[nx, y]:
                    continue
                r, g, b, a = pix[nx, y]
                if looks_like_paper(r, g, b, a, soft=True) and paper_run(nx, y) <= 26:
                    pp[nx, y] = 255

    # Gap seeds reopen between-leg cream that paw columns may have sealed.
    for seed in GAP_SEEDS.get(name, []):
        sx, sy = seed
        for dy in range(-14, 15):
            for dx in range(-14, 15):
                x, y = sx + dx, sy + dy
                if not (0 <= x < w and 380 <= y < h):
                    continue
                r, g, b, a = pix[x, y]
                if not looks_like_paper(r, g, b, a, soft=True):
                    continue
                if lowest_fur.get(x, -1) >= y - 8:
                    continue
                pp[x, y] = 0

    seen = bytearray(w * h)
    flood: list[tuple[int, int]] = []

    def enqueue(x: int, y: int) -> None:
        if 0 <= x < w and 360 <= y < h and not seen[y * w + x] and not pp[x, y]:
            r, g, b, a = pix[x, y]
            if looks_like_paper(r, g, b, a, soft=True):
                flood.append((x, y))

    # Start from every paper pixel that already touches empty space.
    for y in range(360, h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a < 12 or pp[x, y] or not looks_like_paper(r, g, b, a, soft=True):
                continue
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if not (0 <= nx < w and 0 <= ny < h) or pix[nx, ny][3] < 12:
                    flood.append((x, y))
                    break
    for seed in GAP_SEEDS.get(name, []):
        enqueue(*seed)
    while flood:
        x, y = flood.pop()
        i = y * w + x
        if not (0 <= x < w and 360 <= y < h) or seen[i] or pp[x, y]:
            continue
        r, g, b, a = pix[x, y]
        if not looks_like_paper(r, g, b, a, soft=True):
            continue
        seen[i] = 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            enqueue(nx, ny)

    # Shallow arch: only clear cream under the belly, never punch through chest fur.
    belly_arches: dict[str, tuple[int, int, int, int]] = {
        # left, right, peak_y, edge_y — peak stays below white chest mass
        'lead': (175, 330, 430, 475),
        'stray': (195, 335, 435, 478),
        'coyote': (190, 340, 438, 482),
        'night': (190, 340, 438, 482),
        'kit': (175, 305, 420, 455),
        'raccoon': (190, 290, 425, 468),
        'goose': (245, 355, 445, 485),
    }
    arch = belly_arches.get(name)
    if arch:
        left, right, peak_y, edge_y = arch
        span = max(1, right - left)
        for x in range(left, right + 1):
            t = (x - left) / span
            arch_y = int(peak_y + (edge_y - peak_y) * ((2 * t - 1) ** 2))
            for y in range(arch_y, h):
                i = y * w + x
                if seen[i]:
                    continue
                keep_paw = False
                for fx, fy in lowest_fur.items():
                    if abs(x - fx) <= 16 and y >= fy - 4:
                        keep_paw = True
                        break
                if keep_paw:
                    continue
                r, g, b, a = pix[x, y]
                if a < 12 or looks_like_paper(r, g, b, a, soft=True):
                    seen[i] = 1

    # Sweep orphan cream shreds at the feet.
    for y in range(400, h):
        for x in range(w):
            i = y * w + x
            if seen[i] or pp[x, y]:
                continue
            r, g, b, a = pix[x, y]
            if a < 40 or not looks_like_paper(r, g, b, a, soft=True):
                continue
            empty = 0
            for nx, ny in (
                (x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1),
                (x + 1, y + 1), (x - 1, y + 1), (x + 1, y - 1), (x - 1, y - 1),
            ):
                if not (0 <= nx < w and 0 <= ny < h) or pix[nx, ny][3] < 20 or seen[ny * w + nx]:
                    empty += 1
            if empty >= 5:
                seen[i] = 1

    out = im.copy()
    op = out.load()
    for y in range(h):
        row = y * w
        for x in range(w):
            if seen[row + x]:
                r, g, b, _a = op[x, y]
                op[x, y] = (r, g, b, 0)

    # Recolor leftover cream masses under the belly so they read as shaded fur /
    # dirt contact — never leave a bright paper slab over the floor.
    belly = belly_arches.get(name)
    if belly:
        left, right, _peak, _edge = belly
        for y in range(380, h):
            for x in range(left, right + 1):
                r, g, b, a = op[x, y]
                if a < 30:
                    continue
                avg = (r + g + b) / 3
                hi, lo = max(r, g, b), min(r, g, b)
                warm = r - b
                if avg < 165 or hi - lo > 78:
                    continue
                # Keep true white chest higher up; only recolor the lower slab.
                if y < 405 and avg > 210 and warm < 40:
                    continue
                depth = min(1.0, (y - 380) / 90)
                shade = 0.9 - 0.28 * depth
                op[x, y] = (
                    max(0, min(255, int(r * shade + 22 * depth))),
                    max(0, min(255, int(g * shade + 12 * depth))),
                    max(0, min(255, int(b * shade + 4 * depth))),
                    a,
                )
    # Soft rim fade wherever light pixels kiss empty space.
    for y in range(390, h):
        for x in range(w):
            r, g, b, a = op[x, y]
            if a < 30 or (r + g + b) / 3 < 155:
                continue
            near_empty = False
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if not (0 <= nx < w and 0 <= ny < h) or op[nx, ny][3] < 24:
                    near_empty = True
                    break
            if near_empty:
                op[x, y] = (r, g, b, max(0, min(255, int(a * 0.78))))
    return out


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
    return layers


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
