"""Makes the hero's A380: a real photograph of an Emirates Airbus A380, cut
out of its sky, livery and all.

  python3 scripts/a380/make-a380.py PHOTO [CHECK_DIR]

PHOTO is the original Unsplash file, 4848 x 1523: Emirates A380 A6-EUB on
approach to London Heathrow, by Francesco Albertazzi, free under the Unsplash
License. Download it from
  https://images.unsplash.com/photo-1728467135949-e16d2c46715e?fm=jpg&q=95
The script writes public/images/a380-{480,800,1200,1600,2000}.webp (the
plane on a transparent ground) and src/data/a380.json (its size, and where its
lights and fin are, for the page). With CHECK_DIR it also writes the
full-size master PNG there and copies on flat colours, to look at.
Needs numpy, scipy and Pillow.

The plane is not repainted or retouched: the Emirates livery, titles and
registration are as photographed. It was taken on approach, so its gear is
down. What the script does:
  1. Fits a smooth surface to the overcast sky (it darkens towards the
     corners) and keeps what differs from it: the largest such shape is the
     plane.
  2. Works out the soft edge: each edge pixel is split into sky and plane,
     so no grey-blue fringe is left round the outline.
  3. Lets the sky through where it shows between the wheels, the gear legs
     and the flap tracks.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[2]
W0, H0 = 4848, 1523


def luminance(C):
    return C[..., 0] * .2126 + C[..., 1] * .7152 + C[..., 2] * .0722


def basis(X, Y, deg=4):
    return [(X ** i) * (Y ** j) for i in range(deg + 1) for j in range(deg + 1 - i)]


def sky_model(A):
    """A degree-4 polynomial surface fitted to the sky, per channel."""
    H, W, _ = A.shape
    s = 6
    a = A[::s, ::s]
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    B = np.stack(basis((xx * s / W - .5) * 2, (yy * s / H - .5) * 2), -1)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    L = luminance(a)
    # The overcast is a slate blue-grey: bluer than any paint on the plane
    # that is as dark.
    sky = (b - r > 28) & (b - r < 60) & (L > 70) & (L < 140)
    for _ in range(6):
        coef = [np.linalg.lstsq(B[sky], a[..., c][sky], rcond=None)[0] for c in range(3)]
        model = np.stack([B @ cf for cf in coef], -1)
        sky = np.sqrt(((a - model) ** 2).sum(-1)) < 12
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cols = basis((xx / W - .5) * 2, (yy / H - .5) * 2)
    return np.stack([sum(c * cf[k] for k, c in enumerate(cols)) for cf in coef], -1).astype(np.float32)


def largest(mask):
    lab, n = ndi.label(mask)
    if not n:
        return mask
    return lab == 1 + int(np.argmax(ndi.sum(mask, lab, range(1, n + 1))))


def disk(r):
    y, x = np.mgrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def poly(shape, pts):
    img = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(img).polygon(pts, fill=255)
    return np.asarray(img) > 0


def main(photo, out_dir=None):
    if out_dir:
        out_dir = Path(out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
    P = np.asarray(Image.open(photo).convert('RGB')).astype(np.float32)
    assert P.shape[:2] == (H0, W0), f'expects the original {W0} x {H0} photo'
    Bm = sky_model(P)
    shape = P.shape

    # 1. The plane. Per pixel, the shaded underside (which mirrors the grey
    # sky) is hard to tell from the sky; averaged over a few pixels it is
    # not, because the sky is smooth and the paint is not its colour. So the
    # difference from the sky is blurred, and what stands out is the plane.
    R = P - Bm
    d = np.sqrt((R ** 2).sum(-1))
    Rs = np.stack([ndi.gaussian_filter(R[..., c], 3) for c in range(3)], -1)
    ds = np.sqrt((Rs ** 2).sum(-1))
    core = largest(ndi.binary_opening(ds > 13, iterations=2))
    # Anything enclosed is plane (the pale band along the fuselage, specks in
    # the paint), unless it is the sky's colour: a gap between wheels or
    # gear legs.
    solid = ndi.binary_fill_holes(ndi.binary_closing(core, structure=disk(6))) | core
    holes = solid & ~core
    hl, hn = ndi.label(holes)
    plane = solid.copy()
    for k, sl in enumerate(ndi.find_objects(hl), 1):
        m = hl[sl] == k
        if np.median(d[sl][m]) < 9 and np.median(ds[sl][m]) < 7:
            plane[sl] &= ~m
    plane = largest(plane)

    # 2. Soft edge: split each edge pixel into sky and plane colour, weighed
    # against the real sky just outside it and the paint just inside it.
    inner = ndi.binary_erosion(plane, iterations=5)
    band = ndi.binary_dilation(plane, iterations=4) & ~inner
    outer = (~ndi.binary_dilation(plane, iterations=6)).astype(np.float32)
    den = ndi.gaussian_filter(outer, 5)
    Bl = np.stack([ndi.gaussian_filter(P[..., c] * outer, 5) for c in range(3)], -1)
    Bl = np.where((den > .05)[..., None], Bl / np.maximum(den, 1e-6)[..., None], Bm)
    _, (iy, ix) = ndi.distance_transform_edt(~inner, return_indices=True)
    F = P[iy, ix]
    # The split is made on a lightly smoothed copy, so the photo's grain does
    # not leave specks along the outline; the colours come from the photo.
    Ps = np.stack([ndi.gaussian_filter(P[..., c], 1.2) for c in range(3)], -1)
    FB, PB = F - Bl, Ps - Bl
    fb2 = (FB * FB).sum(-1)
    alpha = np.clip((PB * FB).sum(-1) / np.maximum(fb2, 1), 0, 1)
    # Where the paint is close to the sky's colour the split is unsure:
    # there the outline found in step 1 decides, softened by a pixel.
    geo = ndi.gaussian_filter(plane.astype(np.float32), 1.0)
    alpha = np.where(fb2 < 30 ** 2, geo, alpha)
    alpha = np.where(alpha < .15, 0, alpha)
    alpha = np.where(inner, 1, np.where(band, alpha, 0)).astype(np.float32)
    # Nothing is left floating off the outline.
    alpha = np.where(~plane & ~ndi.binary_dilation(plane, iterations=2) & (alpha < .5), 0, alpha)

    # 3. The gear: the wheels, legs and struts are thin and the sky shows all
    # through them, so here each pixel is judged on its own colour.
    gear = poly(shape, GEAR_MAIN) | poly(shape, GEAR_NOSE)
    d1 = np.sqrt((np.stack([ndi.gaussian_filter(R[..., c], .8) for c in range(3)], -1) ** 2).sum(-1))
    ga = np.clip((d1 - 9) / 11, 0, 1)
    gzone = gear & (d1 < 20)
    alpha = np.where(gzone, ga, alpha)
    alpha = np.where(gear & ~ndi.binary_dilation(plane, iterations=6), 0, alpha)
    Bl = np.where(gear[..., None], Bm, Bl)
    PB = P - Bl

    unblend = np.clip(Bl + PB / np.maximum(alpha, .3)[..., None], 0, 255)
    w = np.clip((alpha - .2) / .6, 0, 1)[..., None]
    C = np.where((band | gzone)[..., None], w * unblend + (1 - w) * F, P).astype(np.float32)

    C = np.clip(C, 0, 255).astype(np.uint8)
    a8 = (alpha * 255).round().astype(np.uint8)
    rgba = np.dstack([C, a8])
    ys, xs = np.nonzero(a8 > 8)
    pad = 4
    box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad + 1, W0), min(ys.max() + pad + 1, H0))
    master = Image.fromarray(rgba, 'RGBA').crop(box)
    if out_dir:
        master.save(out_dir / 'a380-master.png', compress_level=3)
        for name, col in [('sunset', (230, 160, 120)), ('navy', (11, 41, 64)), ('white', (255, 255, 255))]:
            flat = Image.new('RGBA', master.size, col + (255,))
            flat.alpha_composite(master)
            flat.convert('RGB').resize((master.width // 3, master.height // 3), Image.LANCZOS).save(out_dir / f'a380-{name}.jpg', quality=88)
    export(master, box[0], box[1])


# Where the lights and the fin are, in photo pixels; written out as
# percentages of the finished image for the page to place them. Seen from
# below, the plane's right wing is the upper one: its tip shows the green
# navigation light in the photo. The lower (left) wingtip carries the red;
# each tip has a white strobe.
LIGHTS = {
    'tipFar': (1206, 178),      # upper (right) wingtip: green light and strobe
    'tipNear': (2300, 1285),    # lower (left) wingtip: red light and strobe
    'beacon': (3700, 1047),     # red beacon under the fuselage
    'nose': (4481, 973),        # landing light on the nose gear, lit in the photo
}
# The fin, carrying the Emirates flag.
FIN = [(327, 91), (621, 67), (1348, 721), (1000, 794), (673, 833)]
# The landing gear (photo pixels): the main gear under the wing and belly,
# and the nose gear.
GEAR_MAIN = [(2290, 1150), (2560, 1080), (2930, 1120), (2930, 1330), (2880, 1435), (2290, 1435)]
GEAR_NOSE = [(4425, 925), (4600, 925), (4600, 1150), (4425, 1150)]
WIDTHS = [480, 800, 1200, 1600, 2000]


def export(master, ox, oy):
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
        'source': 'https://unsplash.com/photos/a-large-jetliner-flying-through-a-cloudy-sky-Cmfg3_KmT4k',
        'credit': 'Francesco Albertazzi on Unsplash (Unsplash License): Emirates Airbus A380 A6-EUB on approach to London Heathrow, cut out of its sky',
    }
    (ROOT / 'src/data/a380.json').write_text(json.dumps(data, indent=2) + '\n')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(*sys.argv[1:3])
