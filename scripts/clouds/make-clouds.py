"""Real clouds for the sky behind the home page hero and the inner-page banners.

Three banks of cloud drift across every sky (src/components/SkyScene.astro):
far, mid and near. Each is a strip of real cloud tops cut out of a photograph
of the sky above the clouds, free under the Unsplash License:

  far   So Viet, "Fluffy white clouds fill the sky above" (its left part)
        https://unsplash.com/photos/ilDM_AuRR-s
        download: https://images.unsplash.com/photo-1760959363932-5881db86df0d?fm=jpg&q=95
  mid   Vladimir Anikeev, "white sky photography"
        https://unsplash.com/photos/IM8ZyYaSW6g
        download: https://images.unsplash.com/photo-1504253163759-c23fccaebb55?fm=jpg&q=95
  near  Pero Kalimero, "nimbus clouds and blue calm sky"
        https://unsplash.com/photos/9BJRGlqoIUk
        download: https://images.unsplash.com/photo-1499346030926-9a72daac6c63?fm=jpg&q=95

For each: the cloud tops are found where the photo is textured (clear sky is
smooth: its grain is measured on the sky just above). In each column the bank
starts at the first row of cloud and is solid below it; columns where nothing
is found take their edge from their neighbours. A ball rolled over the tops
and then under them rounds the outline (real cloud tops are domes, never
walls), and wherever the photo shows cloud just beyond that outline, it is
kept too, as much as it stands out from the sky behind it. Near the edge the
shading is taken from the cloud beside it, so no rim of blue sky is left.
Haze too faint to tell from the sky is left out, so the page's own sky shows
there. To repeat with no seam, the strip runs forwards, then backwards from a
dip near its middle, with the three joins cross-faded, so a cloud never
stands beside its own mirror image.

Each file holds two things the website's CSS uses (global.css, "Clouds"):
  alpha  where the cloud is (the CSS mask of the bank)
  colour the cloud's light and shade, white where the sun falls on it and a
         little blue in its shadows (lit by the sky), which the CSS
         multiplies with the bank's colour, so a bank takes the colour of
         each section's sky (and of the night in dark mode) and keeps the
         texture of the real cloud. It fades to white over the strip's
         lower part, where the bank meets the page.

Run:  python3 scripts/clouds/make-clouds.py FAR.jpg MID.jpg NEAR.jpg [CHECK_DIR]
Writes src/assets/clouds/clouds-{far,mid,near}.webp and src/data/clouds.json.
Needs numpy, scipy and Pillow.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src' / 'assets' / 'clouds'

# Per bank, in fractions of the photo: sky, rows of clear sky whose grain
# sets the threshold; strip, the rows cut out (top, bottom); cols, the
# columns; k, how many times the sky's grain counts as cloud; height, the
# strip's height in the output (px).
BANKS = {
    'far': dict(sky=(0.18, 0.27), strip=(0.28, 0.52), cols=(0, 0.6), height=300, k=2.6,
                credit='So Viet', page='https://unsplash.com/photos/ilDM_AuRR-s'),
    'mid': dict(sky=(0.15, 0.27), strip=(0.29, 0.78), height=330, k=2.0,
                credit='Vladimir Anikeev', page='https://unsplash.com/photos/IM8ZyYaSW6g'),
    'near': dict(sky=(0.35, 0.42), strip=(0.405, 0.80), height=400, k=2.6,
                 credit='Pero Kalimero', page='https://unsplash.com/photos/9BJRGlqoIUk'),
}


def ball(radius):
    """A disc's upper half as a grey structuring element, for rolling a ball
    along the cloud tops (ndi.grey_opening / grey_closing)."""
    r = max(1, int(round(radius)))
    t = np.arange(-r, r + 1)
    return dict(structure=np.sqrt(r * r - t * t), footprint=np.ones(t.size, bool))


def colmean(rgb, r0, r1):
    """Per column, the mean colour of rows r0[x] to r1[x] (exclusive)."""
    cs = np.concatenate([np.zeros((1,) + rgb.shape[1:], rgb.dtype), np.cumsum(rgb, 0)], 0)
    xs = np.arange(rgb.shape[1])
    n = np.maximum(r1 - r0, 1)[:, None]
    return (cs[r1, xs] - cs[r0, xs]) / n


def bank(path, name, sky, strip, height, k, cols=(0, 1), round_=0.07, check=None, **_):
    img = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    w0 = img.shape[1]
    img = img[:, int(cols[0] * w0): int(cols[1] * w0)]
    h, w, _ = img.shape
    s0, s1 = int(sky[0] * h), int(sky[1] * h)
    t0, t1 = int(strip[0] * h), int(strip[1] * h)
    n = t1 - t0
    rows = np.arange(n)[:, None]
    L = 0.3 * img[..., 0] + 0.59 * img[..., 1] + 0.11 * img[..., 2]

    # 1. Where the cloud is: the photo's fine texture. Clear sky is smooth
    # (its grain is measured on the rows of sky above); a cloud is not.
    hp = L - ndi.gaussian_filter(L, 6)
    tex = np.sqrt(ndi.gaussian_filter(hp * hp, 3))
    grain = np.median(tex[s0:s1])
    cloud = ndi.gaussian_filter(tex[t0:t1], 3) > k * grain
    # padded at the sides, so the cleaning up does not eat the strip's ends
    cloud = np.pad(cloud, ((0, 0), (16, 16)), mode='edge')
    cloud = ndi.binary_closing(cloud, iterations=4)
    cloud = ndi.binary_opening(cloud, iterations=3)[:, 16:-16]
    lab, nl = ndi.label(cloud)
    if nl:  # drop specks
        sizes = ndi.sum(cloud, lab, range(1, nl + 1))
        cloud = np.isin(lab, 1 + np.flatnonzero(sizes > 0.002 * cloud.size))
    # in each column the bank starts at its first row of cloud; a column with
    # none takes its neighbours' edge; never lower than halfway down, where the
    # photo is cloud from side to side
    found = cloud.any(0)
    xs = np.arange(w)
    edge = np.where(found, cloud.argmax(0), np.nan).astype(np.float64)
    edge = np.interp(xs, xs[found], edge[found]) if found.any() else np.full(w, n / 2)
    edge = np.minimum(edge, n * 0.5)

    # 2. The outline: a ball rolled over the tops fills the notches, then one
    # rolled under them rounds them off, so there are no straight walls or
    # square corners: real cloud tops are domes.
    top = n - edge
    top = ndi.grey_closing(top, **ball(0.5 * round_ * n))
    top = ndi.grey_opening(top, **ball(round_ * n))
    smooth = n - top

    # 3. The edge itself: the outline above, softened by a pixel or two, and
    # wherever the photo shows cloud just beyond it (a turret the ball rolled
    # over, a wisp), that too, as much as it stands out from the sky behind:
    # the photo's colour between the sky's just above and the cloud's white.
    rgb = img[t0:t1]
    shape = rows >= smooth[None, :]
    g = max(2, int(0.01 * n))
    r1 = np.clip(t0 + np.floor(edge).astype(int) - 2 * g, 1, h - 1)
    r0 = np.clip(r1 - 4 * g, 0, h - 2)
    skyc = ndi.gaussian_filter1d(colmean(img, r0, r1), 0.01 * w, axis=0)  # (w, 3)
    white = np.percentile(rgb[shape], 99, axis=0) if shape.any() else rgb.reshape(-1, 3).max(0)
    d = white[None, :] - skyc
    mix = ((rgb - skyc[None]) * d[None]).sum(-1) / np.maximum((d * d).sum(-1), 1)[None]
    mix = np.clip((mix - 0.25) / 0.5, 0, 1)
    near = ndi.gaussian_filter((rows >= edge[None, :] - 2 * g).astype(np.float32), g)
    wisp = mix * near * np.clip(rows / 6.0, 0, 1)  # a soft ramp in from the top row

    # 4. Light and shade: the photo over its brightest cloud (column by column,
    # so a darker corner of the photo is evened out), sunlit tops white,
    # shadows keeping half their blue, deepened a little. Near the edge, where
    # a pixel is part sky, it takes the shade of the cloud beside it instead,
    # so no rim of sky is left round the cloud. Plain white from 66% of the
    # way down, fading in from 40%.
    solid = shape | (mix > 0.9)
    with np.errstate(all='ignore'):
        ref = np.nanpercentile(np.where(solid[..., None], rgb, np.nan), 97, axis=0)
    ref = np.where(np.isnan(ref), white[None, :], ref)
    ref = ndi.gaussian_filter1d(ref, 0.05 * w, axis=0)
    rel = np.clip(rgb / np.maximum(ref[None], 1), 0, 1)
    lum = (0.3 * rel[..., 0] + 0.59 * rel[..., 1] + 0.11 * rel[..., 2])[..., None]
    rel = np.clip(lum + 0.5 * (rel - lum), 0, 1) ** 1.25
    sure = ndi.binary_erosion(solid, iterations=3).astype(np.float32)
    # the shade of the cloud nearby, at two reaches; far from any, its average
    plain = rel[sure > 0].mean(0) if sure.any() else np.ones(3)
    fill = np.broadcast_to(plain, rel.shape).copy()
    for sg in (0.08 * n, max(2.0, 0.006 * n)):
        wt = ndi.gaussian_filter(sure, sg)
        near_fill = ndi.gaussian_filter(rel * sure[..., None], (sg, sg, 0)) / np.maximum(wt, 1e-6)[..., None]
        k_ = np.clip(wt / 0.05, 0, 1)[..., None]
        fill = k_ * near_fill + (1 - k_) * fill
    trust = ndi.gaussian_filter(sure, 1.0)[..., None]
    rel = np.clip(trust * rel + (1 - trust) * fill, 0.3, 1)
    fade = np.clip((0.66 * n - np.arange(n)) / (0.26 * n), 0, 1)[:, None, None]
    shade = 1 - (1 - rel) * fade

    # 5. To the output height
    ow = round(w * height / n)
    sc = height / n
    smooth = np.interp(np.linspace(0, w - 1, ow), xs, smooth) * sc
    wisp = np.asarray(Image.fromarray((np.clip(wisp, 0, 1) * 255).astype(np.uint8)).resize((ow, height), Image.LANCZOS)) / 255.0
    shade = np.asarray(Image.fromarray((np.clip(shade, 0, 1) * 255).astype(np.uint8), 'RGB').resize((ow, height), Image.LANCZOS)) / 255.0

    # 6. So that it repeats with no seam and no mirror image beside itself:
    # the strip runs forwards, then backwards from a dip near its middle to
    # its start, then backwards from its end to that dip, and each of the
    # three joins is a cross-fade of the two outlines and textures.
    o = round(0.08 * ow)
    lo = ndi.gaussian_filter1d(height - smooth, 0.01 * ow)
    q = int(0.35 * ow) + int(np.argmin(lo[int(0.35 * ow): int(0.65 * ow)]))
    pieces = [np.arange(0, ow), np.arange(q, -1, -1), np.arange(ow - 1, q, -1)]
    body = np.maximum((np.arange(height)[:, None] >= smooth[None, :]).astype(np.float32), wisp)
    P, Wp, S = [], [], []
    for i, c in enumerate(pieces):
        prev = pieces[i - 1]
        t = (np.arange(o) + 0.5) / o
        pa, pb = prev[-o:], c[:o]
        P.append((1 - t) * smooth[pa] + t * smooth[pb])
        Wp.append((1 - t) * wisp[:, pa] + t * wisp[:, pb])
        # each side's texture weighted by where its own cloud is
        wa = (1 - t) * (body[:, pa] + 0.02)
        wb = t * (body[:, pb] + 0.02)
        S.append((wa[..., None] * shade[:, pa] + wb[..., None] * shade[:, pb]) / (wa + wb)[..., None])
        core = c[o:len(c) - o]
        P.append(smooth[core])
        Wp.append(wisp[:, core])
        S.append(shade[:, core])
    prof = np.concatenate(P)
    wisp = np.concatenate(Wp, 1)
    shade = np.concatenate(S, 1)
    # the joined outline rounded once more, and the cloud below it solid
    top = ndi.grey_opening(height - prof, mode='wrap', **ball(0.5 * round_ * height))
    rows = np.arange(height)[:, None]
    body = ndi.gaussian_filter((rows >= height - top[None, :]).astype(np.float32), 1.2, mode=('nearest', 'wrap'))
    a = np.maximum(body, wisp)
    a[-max(2, round(0.03 * height)):] = 1  # the foot is always solid
    shade = np.where(a[..., None] > 0.004, shade, 1.0)
    A = (np.clip(a, 0, 1) * 255).round().astype(np.uint8)
    G = (np.clip(shade, 0, 1) * 255).round().astype(np.uint8)
    rgba = np.dstack([G, A])
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f'clouds-{name}.webp'
    Image.fromarray(rgba, 'RGBA').save(out, 'WEBP', quality=72, alpha_quality=85, method=6)
    print(f'{out.relative_to(ROOT)}  {rgba.shape[1]}x{rgba.shape[0]}  {out.stat().st_size // 1024} KB')
    if check:
        check = Path(check)
        check.mkdir(parents=True, exist_ok=True)
        # the cut-out on the site's navy and on its sunset, at half size
        for label, bg in (('navy', (11, 41, 64)), ('sunset', (207, 150, 110))):
            base = np.zeros((height, rgba.shape[1], 3), np.float32) + bg
            tint = np.array([255, 236, 222], np.float32)
            col = tint * (G / 255.0)
            al = A[..., None] / 255.0
            comp = (col * al + base * (1 - al)).astype(np.uint8)
            Image.fromarray(comp).resize((rgba.shape[1] // 2, height // 2)).save(check / f'{name}-{label}.jpg', quality=85)
    return rgba.shape[1], rgba.shape[0]


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    paths = dict(zip(('far', 'mid', 'near'), sys.argv[1:4]))
    check = sys.argv[4] if len(sys.argv) > 4 else None
    meta = {}
    for name, cfg in BANKS.items():
        wpx, hpx = bank(paths[name], name, check=check, **cfg)
        meta[name] = {'width': wpx, 'height': hpx, 'credit': f"{cfg['credit']} on Unsplash (Unsplash License)", 'source': cfg['page']}
    (ROOT / 'src' / 'data' / 'clouds.json').write_text(json.dumps(meta, indent=2) + '\n')


if __name__ == '__main__':
    main()
