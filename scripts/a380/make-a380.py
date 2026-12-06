"""Makes the hero's A380: a real photograph, cut out of its sky, with the
airline's marks painted out and Krish Consultancy's livery put on.

  python3 scripts/a380/make-a380.py PHOTO [CHECK_DIR]

PHOTO is the original Unsplash file, 5184 x 3456: a British Airways A380 over
Los Angeles by Max Okhuijsen, free under the Unsplash License. Download it from
  https://images.unsplash.com/photo-1786614751572-042d32d233bc?fm=jpg&q=95
The script writes public/images/a380-{480,800,1200,1600,2000}.webp (the
edited plane on a transparent ground) and src/data/a380.json (its size, and
where its lights and fin are, for the page). With CHECK_DIR it also writes the
full-size master PNG there and a small copy on a flat colour, to look at.
Needs numpy, scipy, Pillow and fontTools (with brotli), and the repo's
node_modules (for Montserrat).

What it does:
  1. Fits a smooth surface to the sky (it darkens towards the corners) and
     keeps what differs from it: the largest such shape is the plane.
  2. Works out the soft edge: each edge pixel is split into sky and plane,
     so no blue fringe is left round the outline.
  3. Paints out the airline's marks: the tail flag, the titles, the ribbon by
     the cockpit, the registration (tail and nose gear door), the engine
     maker's badge and the red tail cone. Each is filled from the paint around
     it, with the photo's grain added back.
  4. Paints the fin in Krish navy and puts the client's mark (the gold K and
     peacock feather, public/brand/krish-mark-clear.png) on it, turned and
     foreshortened to sit on the fin. Puts KRISH CONSULTANCY along the
     fuselage in Montserrat, the logo's typeface, with the windows showing
     through the letters as they do on a real livery.
  5. Shifts the navy of the belly and engines to Krish navy, so the plane
     wears one colour scheme.
"""
import sys
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[2]
MARK = ROOT / 'public/brand/krish-mark-clear.png'
FONT = ROOT / 'node_modules/@fontsource/montserrat/files/montserrat-latin-600-normal.woff2'

rng = np.random.default_rng(380)

# The part of the photo that holds the plane (photo pixels).
X0, Y0, X1, Y1 = 100, 820, 5060, 2900


def sky_model(A):
    """A degree-4 polynomial surface fitted to the sky, per channel."""
    H, W, _ = A.shape
    s = 8
    a = A[::s, ::s]
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w]

    def basis(X, Y):
        return [(X ** i) * (Y ** j) for i in range(5) for j in range(5 - i)]

    B = np.stack(basis((xx * s / W - .5) * 2, (yy * s / H - .5) * 2), -1)
    r, b = a[..., 0], a[..., 2]
    sky = (b - r > 50) & (b > 110)
    for _ in range(6):
        coef = [np.linalg.lstsq(B[sky], a[..., c][sky], rcond=None)[0] for c in range(3)]
        model = np.stack([B @ cf for cf in coef], -1)
        sky = np.sqrt(((a - model) ** 2).sum(-1)) < 18
    yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
    cols = basis((xx / W - .5) * 2, (yy / H - .5) * 2)
    return np.stack([sum(c * cf[k] for k, c in enumerate(cols)) for cf in coef], -1).astype(np.float32)


def poly_mask(shape, pts, grow=0):
    """A filled polygon given in photo pixels, as a mask of the working crop."""
    img = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(img).polygon([(x - X0, y - Y0) for x, y in pts], fill=255)
    m = np.asarray(img) > 0
    return ndi.binary_dilation(m, iterations=grow) if grow else m


def rect(shape, x0, y0, x1, y1):
    m = np.zeros(shape[:2], bool)
    m[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True
    return m


def fill(C, hole, known, sigmas=(4, 10, 24, 60)):
    """Fills `hole` from the `known` pixels around it (normalised Gaussian
    averaging, finest scale first), then adds grain like the photo's."""
    out = C.copy()
    todo = hole.copy()
    ys, xs = np.nonzero(hole)
    if not len(ys):
        return out
    pad = int(3 * sigmas[-1]) + 4
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, C.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, C.shape[1])
    sl = (slice(y0, y1), slice(x0, x1))
    k = (known & ~hole)[sl].astype(np.float32)
    for s in sigmas:
        den = ndi.gaussian_filter(k, s)
        ok = todo[sl] & (den > 0.08)
        if not ok.any():
            continue
        for c in range(3):
            num = ndi.gaussian_filter(C[sl][..., c] * k, s)
            out[sl][..., c][ok] = num[ok] / den[ok]
        todo[sl] &= ~ok
    if todo.any() and (known & ~hole).any():
        out[todo] = np.median(C[known & ~hole], axis=0)
    out[hole] += rng.normal(0, 2.2, (int(hole.sum()), 1)).astype(np.float32)
    return out


def luminance(C):
    return C[..., 0] * .2126 + C[..., 1] * .7152 + C[..., 2] * .0722


def main(photo, out_dir=None):
    if out_dir:
        out_dir = Path(out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
    A = np.asarray(Image.open(photo).convert('RGB')).astype(np.float32)
    assert A.shape[:2] == (3456, 5184), 'expects the original 5184 x 3456 photo'
    P = A[Y0:Y1, X0:X1]
    Bm = sky_model(A)
    shape = P.shape

    # 1. The plane: what stands out from the sky, largest shape only.
    d = np.sqrt(((P - Bm) ** 2).sum(-1))
    hard = ndi.binary_opening(d > 38, iterations=1)
    lab, n = ndi.label(hard)
    plane = lab == 1 + int(np.argmax(ndi.sum(hard, lab, range(1, n + 1))))
    # The photo was sharpened, which left a dark blue halo just outside the
    # bright edges: darker than the sky, but the sky's colour. It is not plane.
    Lp, Lb = luminance(P), luminance(Bm)
    halo = plane & ~ndi.binary_erosion(plane, iterations=5) \
        & (Lb - Lp > 8) & (Lb - Lp < 62) & (P[..., 2] - P[..., 0] > 28)
    plane &= ~halo
    plane = ndi.binary_opening(plane, iterations=1)
    lab, n = ndi.label(plane)
    plane = lab == 1 + int(np.argmax(ndi.sum(plane, lab, range(1, n + 1))))
    holes = ndi.binary_fill_holes(plane) & ~plane
    hl, hn = ndi.label(holes)
    small = np.isin(hl, 1 + np.nonzero(ndi.sum(holes, hl, range(1, hn + 1)) < 150)[0])
    plane |= small

    # Areas that will be repainted count as solid plane, whatever the sky did.
    ribbon = poly_mask(shape, [(3640, 1545), (3690, 1470), (4040, 1372), (4300, 1318), (4420, 1330),
                               (4420, 1470), (4300, 1470), (4100, 1478), (3880, 1520), (3700, 1555)])
    plane |= ndi.binary_fill_holes(plane) & ribbon

    # 2. Soft edge: split each edge pixel into sky and plane colour. The sky
    # right by the plane is a little brighter than the fitted surface (the
    # photo's processing left a glow), so each edge pixel is weighed against
    # the real sky just outside it, and against the paint just inside it.
    inner = ndi.binary_erosion(plane, iterations=3)
    band = ndi.binary_dilation(plane, iterations=4) & ~inner
    outer = (~ndi.binary_dilation(plane, iterations=6)).astype(np.float32)
    den = ndi.gaussian_filter(outer, 5)
    Bl = np.stack([ndi.gaussian_filter(P[..., c] * outer, 5) for c in range(3)], -1)
    Bl = np.where((den > .05)[..., None], Bl / np.maximum(den, 1e-6)[..., None], Bm)
    _, (iy, ix) = ndi.distance_transform_edt(~inner, return_indices=True)
    F = P[iy, ix]
    FB, PB = F - Bl, P - Bl
    alpha = np.clip((PB * FB).sum(-1) / np.maximum((FB * FB).sum(-1), 1), 0, 1)
    alpha = np.where(alpha < .12, 0, alpha)
    alpha = np.where(inner, 1, np.where(band, alpha, 0)).astype(np.float32)
    # Sky seen through narrow gaps (the slots between the flaps) is too thin
    # to have sky beside it: anything still the sky's colour is let through.
    gap = (d < 30) & ~ndi.binary_erosion(plane, iterations=12)
    alpha = np.where(gap, 0, np.where((d < 46) & ~inner, alpha * np.clip((d - 30) / 16, 0, 1), alpha))
    # Through the far wing's flap slots the sky shows brighter (glare); no
    # paint on the plane is that light sky blue, so it goes too.
    slots = poly_mask(shape, [(1330, 1300), (2720, 1930), (2700, 2080), (1300, 1460)])
    slots &= ~poly_mask(shape, [(1640, 1170), (2200, 1170), (2200, 1550), (1640, 1550)])
    slots &= ~poly_mask(shape, [(2560, 1460), (3120, 1460), (3120, 1840), (2560, 1840)])
    # and between the near wing's flaps
    slots |= poly_mask(shape, [(2600, 2380), (3290, 2380), (3290, 2840), (2600, 2840)])
    Lp = luminance(P)
    sky_blue = (P[..., 2] - P[..., 0] > 42) & (P[..., 1] - P[..., 0] > 28) & (P[..., 2] > 140) & (Lp > 105)
    slot_px = ndi.binary_dilation(slots & sky_blue, iterations=1) & slots
    alpha = np.where(slot_px, 0, alpha)
    unblend = np.clip(Bl + PB / np.maximum(alpha, .3)[..., None], 0, 255)
    w = np.clip((alpha - .2) / .6, 0, 1)[..., None]
    C = np.where(band[..., None], w * unblend + (1 - w) * F, P).astype(np.float32)
    # The lens left a dark blue rim round the bright edges. Within 4px of the
    # outline, a pixel much darker and bluer than the paint behind it is that
    # rim: give it the paint's colour and let half the sky through.
    inner4 = ndi.binary_erosion(plane, iterations=4)
    _, (jy, jx) = ndi.distance_transform_edt(~inner4, return_indices=True)
    F4 = C[jy, jx]
    rim = plane & ~inner4 & (luminance(C) < luminance(F4) - 45) & (C[..., 2] - C[..., 0] > 8) & (luminance(F4) > 140)
    C[rim] = F4[rim]
    alpha[rim] *= .5

    L = luminance(C)
    r, g, b = C[..., 0], C[..., 1], C[..., 2]
    white = (L > 160) & (np.abs(r - b) < 18) & (np.abs(r - g) < 14)
    tinted = ((r - g) > 14) | ((b - r) > 18)
    dark_neutral = (L < 120) & (b - r < 35)

    # 3a. The ribbon by the cockpit (red and blue): fill from the white round it.
    paint = ribbon & (((r - g) > 30) | (((b - r) > 30) & (L < 200)))
    paint = ndi.binary_dilation(paint, iterations=6) & ribbon & ndi.binary_dilation(plane, iterations=3)
    paint |= ribbon & tinted & ndi.binary_dilation(paint, iterations=4)
    C = fill(C, paint, white & plane & ~paint)

    # 3b. The titles: the navy letters, not the windows between them.
    titles = poly_mask(shape, [(3180, 1745), (3290, 1560), (4000, 1400), (4150, 1420), (4180, 1520),
                               (3800, 1640), (3400, 1760), (3300, 1790)])
    engine = poly_mask(shape, [(2560, 1520), (2800, 1440), (3112, 1515), (3118, 1700), (3000, 1765), (2600, 1720)])
    # Windows: small, solid, dark blobs. Anything else dark near the letters
    # (their outlines, split into red and cyan by the lens) goes with them.
    wl, wn = ndi.label(titles & dark_neutral)
    windows = np.zeros(shape[:2], bool)
    for k, sl in enumerate(ndi.find_objects(wl), 1):
        hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        area = int((wl[sl] == k).sum())
        if 60 <= area <= 900 and 7 <= ww <= 34 and 9 <= hh <= 42 and area / (hh * ww) > .5:
            windows[sl] |= wl[sl] == k
    windows = ndi.binary_dilation(windows, iterations=2)
    navy_ink = titles & ~engine & ((b - r) > 32) & (L < 170)
    near = ndi.binary_dilation(navy_ink, iterations=8)
    letters = ndi.binary_dilation(navy_ink, iterations=4) | (near & ~white)
    letters &= titles & ~engine & ~windows
    C = fill(C, letters, white & ~letters & ~windows)

    # 3c. Registration on the tail, the nose gear door's letters and red patch,
    # the engine maker's badge.
    reg = rect(shape, 1770, 2250, 1870, 2305) & ((L < 175) | tinted)
    reg = ndi.binary_dilation(reg, iterations=3)
    C = fill(C, reg, white & ~reg)
    door = rect(shape, 4618, 1690, 4720, 1758) & ((L > 95) | ((r - g) > 25))
    door |= rect(shape, 4570, 1745, 4655, 1800) & ((r - g) > 25)
    door = ndi.binary_dilation(door, iterations=3) & plane
    C = fill(C, door, plane & ~door & (L < 80) & ((r - g) < 10), sigmas=(3, 6, 12, 24))
    badge = rect(shape, 2922, 1555, 2975, 1612)
    C = fill(C, badge, plane & ~badge & (L < 110))

    # 3d. Tail cone: the red goes grey, keeping its light and shade.
    cone = rect(shape, 1020, 2350, 1260, 2500) & plane
    redness = np.clip(((r - g) - 8) / 30, 0, 1) * cone
    grey = np.clip(L * 1.45 + 18, 0, 235)[..., None] * np.array([.98, .99, 1.02], np.float32)
    C = C * (1 - redness[..., None]) + grey * redness[..., None]

    # 4a. The fin, in Krish navy with a little light on it and the photo's grain.
    # Generous on the sides that meet the sky (the soft edge decides there),
    # exact where the fin meets the fuselage and passes behind the tailplane.
    fin = poly_mask(shape, [(1076, 1716), (1150, 1694), (1255, 1661), (1290, 1664), (1314, 1680),
                            (1520, 1886), (1624, 1986), (1736, 2080), (1334, 2250), (1197, 2200)])
    stab = poly_mask(shape, [(1000, 2150), (1150, 2192), (1300, 2240), (1430, 2270), (1520, 2290),
                             (1520, 2400), (1000, 2400)])
    # The flag's lowest stripe runs a little below that line: it is fin too.
    below = poly_mask(shape, [(1334, 2250), (1736, 2080), (1770, 2110), (1460, 2300), (1330, 2290)])
    stripe = below & ((r - g) > 25)
    stripe = ndi.binary_fill_holes(ndi.binary_closing(stripe, iterations=4)) & below
    stripe = ndi.binary_dilation(stripe, iterations=3) & below
    fin = (fin | stripe) & ~stab
    fy, fx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
    # Along the fin's height (root to tip) and across it (trailing to leading edge).
    up = ((2250 - fy) / 560).clip(0, 1)
    across = ((fx - (1098 + (fy - 1733) * .234)) / 420).clip(0, 1)
    navy = np.array([14, 42, 72], np.float32)
    shade = (1 + .16 * up + .1 * across - .05 * up * across)[..., None]
    fin_paint = navy * shade + rng.normal(0, 2.6, shape).astype(np.float32)
    # The rudder hinge line, a little darker.
    hinge = np.abs((fx - (1150 + (fy - 1720) * .22))) < 2.2
    fin_paint[hinge] *= .82
    C = np.where(fin[..., None], fin_paint, C)

    mark = Image.open(MARK).convert('RGBA')
    mh = 330
    mark = mark.resize((round(mark.width * mh / mark.height * .92), mh), Image.LANCZOS)
    mark = mark.rotate(13, resample=Image.BICUBIC, expand=True)
    mark = mark.filter(ImageFilter.GaussianBlur(.7))
    mx, my = 1346, 1985  # centre, photo pixels
    layer = Image.new('RGBA', (shape[1], shape[0]), (0, 0, 0, 0))
    layer.paste(mark, (mx - X0 - mark.width // 2, my - Y0 - mark.height // 2), mark)
    M = np.asarray(layer).astype(np.float32)
    ma = (M[..., 3:] / 255) * fin[..., None]
    gold = M[..., :3] * .96 + rng.normal(0, 2.0, shape).astype(np.float32)
    C = C * (1 - ma) + gold * ma

    # 4b. KRISH CONSULTANCY along the fuselage, windows showing through.
    C = titles_on(C, shape, windows)

    # 5. Belly and engines: from the photo's blue-navy to Krish navy.
    C = navy_shift(C, plane & ~fin)

    C = np.clip(C, 0, 255).astype(np.uint8)
    a8 = (alpha * 255).round().astype(np.uint8)
    rgba = np.dstack([C, a8])
    ys, xs = np.nonzero(a8 > 0)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    master = Image.fromarray(rgba, 'RGBA').crop(box)
    ox, oy = int(box[0] + X0), int(box[1] + Y0)
    if out_dir:
        master.save(out_dir / 'a380-master.png', compress_level=3)
        flat = Image.new('RGBA', master.size, (230, 160, 120, 255))
        flat.alpha_composite(master)
        flat.convert('RGB').resize((master.width // 3, master.height // 3), Image.LANCZOS).save(out_dir / 'a380-check.jpg', quality=88)
    export(master, ox, oy)


# Where the lights and the fin are, in photo pixels; written out as
# percentages of the finished image for the page to place them.
LIGHTS = {
    'strobeFar': (205, 1040),   # far (left) wingtip: white strobe
    'navRed': (565, 955),       # far wingtip: red navigation light
    'tipNear': (2975, 2785),    # near (right) wingtip: green light and strobe
    'beacon': (3350, 2120),     # red beacon under the fuselage
    'nose': (4630, 1815),       # taxi light on the nose gear
}
FIN = [(1086, 1722), (1255, 1661), (1314, 1680), (1736, 2080), (1334, 2250), (1197, 2200)]
WIDTHS = [480, 800, 1200, 1600, 2000]


def export(master, ox, oy):
    import json
    W, H = master.size
    pct = lambda x, y: [round((x - ox) / W * 100, 2), round((y - oy) / H * 100, 2)]
    out = ROOT / 'public/images'
    for w in WIDTHS:
        h = round(H * w / W)
        im = master.resize((w, h), Image.LANCZOS)
        im.save(out / f'a380-{w}.webp', 'WEBP', quality=82, alpha_quality=88, method=6)
        print(f'a380-{w}.webp', (w, h), (out / f'a380-{w}.webp').stat().st_size // 1024, 'KB')
    data = {
        'width': W, 'height': H, 'widths': WIDTHS,
        'lights': {k: pct(*v) for k, v in LIGHTS.items()},
        'fin': [pct(*p) for p in FIN],
        'source': 'https://unsplash.com/photos/british-airways-airbus-a380-passenger-jet-bVb5nUo8Lfc',
        'credit': 'Max Okhuijsen on Unsplash (Unsplash License); airline marks removed, Krish Consultancy livery added',
    }
    (ROOT / 'src/data/a380.json').write_text(json.dumps(data, indent=2) + '\n')


def titles_on(C, shape, windows):
    """Draws the title flat, shears it onto the fuselage and lays it in."""
    from fontTools.ttLib import TTFont
    buf = BytesIO()
    f = TTFont(str(FONT))
    f.flavor = None
    f.save(buf)
    buf.seek(0)
    size = 84
    font = ImageFont.truetype(buf, size)
    text = 'KRISH CONSULTANCY'
    track = size * .07
    widths = [font.getlength(ch) for ch in text]
    total = sum(widths) + track * (len(text) - 1)
    cap = font.getbbox('H')
    th = cap[3] - cap[1]
    img = Image.new('L', (int(total) + 20, th + 20), 0)
    dr = ImageDraw.Draw(img)
    x = 10
    for ch, wch in zip(text, widths):
        dr.text((x, 10 - cap[1]), ch, font=font, fill=255)
        x += wch + track
    # Shear: the baseline follows the fuselage (rising to the right), stems
    # stay upright with a slight lean, as the old titles sat.
    slope, lean = -.226, .05
    W, H = img.size
    extra = int(abs(slope) * W) + 4
    sheared = img.transform((W + int(lean * H) + 2, H + extra), Image.AFFINE,
                            (1, lean, -lean * H, -slope, 1, -extra), resample=Image.BICUBIC)
    sheared = sheared.filter(ImageFilter.GaussianBlur(.6))
    # Bottom-left of the first letter sits here, in photo pixels.
    bx, by = 3368, 1716
    ox = bx - X0 - 10
    oy = by - Y0 - (H - 10) - extra + 2
    layer = np.zeros(shape[:2], np.float32)
    sh = np.asarray(sheared).astype(np.float32) / 255
    y0, x0 = max(oy, 0), max(ox, 0)
    layer[y0:y0 + sh.shape[0], x0:x0 + sh.shape[1]] = sh[y0 - oy:, x0 - ox:][:shape[0] - y0, :shape[1] - x0]
    ink = np.array([13, 40, 68], np.float32)
    ta = layer[..., None] * .96
    keep = C.copy()
    C = C * (1 - ta) + (ink + rng.normal(0, 2.0, shape).astype(np.float32)) * ta
    # Windows show through the paint.
    C = np.where(windows[..., None], keep, C)
    return C


def navy_shift(C, where):
    """Moves saturated blue-navy pixels towards Krish navy's hue (206 deg)."""
    import colorsys  # noqa: F401  (documentation of the maths below)
    r, g, b = C[..., 0] / 255, C[..., 1] / 255, C[..., 2] / 255
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    v, s = mx, np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    h = np.zeros_like(mx)
    dlt = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / dlt) % 6, h)
    h = np.where(mx == g, (b - r) / dlt + 2, h)
    h = np.where(mx == b, (r - g) / dlt + 4, h)
    h = h * 60
    blue = where & (h > 200) & (h < 250) & (s > .35) & (v < .75)
    wgt = np.clip((s - .35) / .25, 0, 1) * blue
    target = 210.0
    h2 = h + (target - h) * .85 * wgt
    s2 = s * (1 - .08 * wgt)
    # HSV back to RGB
    hh = (h2 / 60) % 6
    i = np.floor(hh).astype(int)
    f = hh - i
    p, q, t = v * (1 - s2), v * (1 - s2 * f), v * (1 - s2 * (1 - f))
    out = np.zeros_like(C)
    for k, (rr, gg, bb) in enumerate([(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]):
        m = i == k
        out[..., 0][m], out[..., 1][m], out[..., 2][m] = rr[m] * 255, gg[m] * 255, bb[m] * 255
    return np.where(blue[..., None], out, C)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(*sys.argv[1:3])
