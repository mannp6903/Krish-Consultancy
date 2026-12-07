"""Make the skylines behind the inner-page banners (src/data/skylines.json).

Each banner keeps the home page's sunset sky and cloud sea, and in it stands
something that belongs to the page: Toronto's CN Tower on the Canada visa page,
the Taj Mahal on the OCI pages, and so on. Six of the outlines are traced from
the site's own photographs in public/images (the sky is told apart from the
buildings by colour or brightness, the top edge of the buildings is followed
column by column, and the outline is simplified). Three are drawn here from
simple geometry: the Sydney Opera House and Harbour Bridge, the Maasai Mara
with a balloon, and overwater villas in the Maldives. Two are groups of the
others: the visa countries, and the places the guides are about.

Run from the repository root:  python3 scripts/skylines/make-skylines.py
Needs numpy, scipy and Pillow. Add --preview to write a contact sheet.
"""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

IMAGES = 'public/images/'
OUT = 'src/data/skylines.json'

# ---------------------------------------------------------------- tracing

def load(name):
    return np.asarray(Image.open(f'{IMAGES}{name}-1464.webp').convert('RGB')).astype(float) / 255

def basis(X, Y, deg=3):
    return np.stack([(X ** i) * (Y ** j) for i in range(deg + 1) for j in range(deg + 1 - i)], -1)

def sky_model(A, seed):
    """A smooth model of the sky's colour, fitted to the pixels marked as sky."""
    H, W, _ = A.shape
    yy, xx = np.mgrid[0:H, 0:W]
    B = basis(xx / W, yy / H)
    s = seed[::3, ::3]
    coef = np.linalg.lstsq(B[::3, ::3][s], A[::3, ::3][s], rcond=None)[0]
    return B @ coef

def top_edge(name, c):
    """For each column, the first row (from the top) that is building, not sky."""
    A = load(name)
    H, W, _ = A.shape
    lum = A @ [.299, .587, .114]
    mx, mn = A.max(-1), A.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = A[..., 0], A[..., 1], A[..., 2]
    t0, t1 = int(c.get('roi_top', 0) * H), int(c['roi_bottom'] * H)
    if c['method'] == 'model':        # far from the fitted sky colour
        seed = np.zeros((H, W), bool); seed[:int(c.get('seed', .08) * H)] = True
        for _ in range(4):
            d = np.sqrt(((A - sky_model(A, seed)) ** 2).sum(-1))
            seed = d < c['thr']
            lab, _ = ndi.label(seed); seed = np.isin(lab, np.unique(lab[0][lab[0] > 0]))
        solid = ~seed
    elif c['method'] == 'dark':       # darker than the fitted sky
        seed = np.zeros((H, W), bool); seed[:max(4, int(c.get('seed', .05) * H))] = True
        for _ in range(4):
            Ml = sky_model(A, seed) @ [.299, .587, .114]
            solid = lum < Ml - c['delta']
            seed = ~solid; seed[t1:] = False
    else:                             # a colour rule for the sky
        solid = ~eval(c['sky'], {}, dict(lum=lum, sat=sat, r=r, g=g, b=b))
    solid[:t0] = False; solid[t1:] = True
    o = c.get('open', 1)
    if o: solid = ndi.binary_opening(solid, structure=np.ones((o * 2 + 1,) * 2))
    cl = c.get('close', 0)
    if cl: solid = ndi.binary_closing(solid, structure=np.ones((cl * 2 + 1,) * 2))
    solid[t1:] = True
    lab, _ = ndi.label(solid)                       # keep what stands on the ground
    solid = np.isin(lab, np.unique(lab[-1][lab[-1] > 0]))
    top = np.argmax(solid, axis=0).astype(float)
    k = c.get('med', 3)
    if k > 1: top = ndi.median_filter(top, size=k, mode='nearest')
    return np.minimum(top, t1), t1

def rdp(pts, eps):
    """Ramer-Douglas-Peucker simplification (iterative)."""
    pts = np.asarray(pts, float)
    keep = np.zeros(len(pts), bool); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i0, i1 = stack.pop()
        if i1 - i0 < 2: continue
        a, b = pts[i0], pts[i1]; ab = b - a; n = np.hypot(*ab) + 1e-9
        seg = pts[i0 + 1:i1]
        d = np.abs(ab[0] * (seg[:, 1] - a[1]) - ab[1] * (seg[:, 0] - a[0])) / n
        k = int(np.argmax(d))
        if d[k] > eps:
            m = i0 + 1 + k; keep[m] = True; stack += [(i0, m), (m, i1)]
    return pts[keep]

def elizabeth_tower(cx, base, w):
    """Big Ben's tower, drawn: the photograph cuts off its spire."""
    H = w * 7.6; y = lambda f: base - f * H
    return [
        rect(cx - w / 2, y(.60), cx + w / 2, base),                          # the shaft
        rect(cx - w * .58, y(.71), cx + w * .58, y(.60)),                    # the clock stage
        rect(cx - w * .62, y(.722), cx + w * .62, y(.708)),                  # its cornice
        rect(cx - w * .5, y(.79), cx + w * .5, y(.72)),                      # the belfry
        np.array([(cx - w * .52, y(.79)), (cx - w * .3, y(.885)), (cx + w * .3, y(.885)), (cx + w * .52, y(.79))]),  # the roof
        rect(cx - w * .17, y(.915), cx + w * .17, y(.88)),                   # the lantern
        np.array([(cx - w * .17, y(.915)), (cx, y(.985)), (cx + w * .17, y(.915))]),   # the spire
        rect(cx - 1.6, y(1), cx + 1.6, y(.97)),                              # the finial
    ] + [np.array([(x - w * .07, y(t0)), (x, y(t1)), (x + w * .07, y(t0))])  # corner pinnacles
         for x in (cx - w * .55, cx + w * .55) for t0, t1 in ((.71, .76), (.79, .835))]

def traced(name, c):
    top, base = top_edge(name, c)
    extra = []
    if 'flatten' in c:                    # take out a part of the photo, to draw it instead
        a, b, h = c['flatten']; top[a:b] = h
    if name == 'london':
        extra = elizabeth_tower(1054, base, 84)
    x0, x1 = (int(f * len(top)) for f in c.get('crop', (0, 1)))
    top = top[x0:x1]
    pts = [(0, base)]
    for x, y in enumerate(top):           # a step outline keeps the sides of towers upright
        pts += [(x, y), (x + 1, y)]
    pts.append((len(top), base))
    return [rdp(pts, .6)] + [e - (x0, 0) for e in extra]

TRACE = {
    'taj-mahal': {'method': 'model', 'thr': .11, 'roi_bottom': .62},
    'new-york': {'method': 'dark', 'delta': .06, 'roi_top': .05, 'roi_bottom': .66, 'med': 1},
    'toronto': {'method': 'color', 'sky': 'lum > 0.36', 'roi_top': .17, 'roi_bottom': .49, 'open': 0, 'close': 1, 'med': 1, 'crop': (0, .78)},
    'dubai': {'method': 'dark', 'delta': .05, 'roi_bottom': .62, 'med': 1, 'seed': .02, 'crop': (.215, 1)},
    'london': {'method': 'color', 'sky': '((sat < 0.2) & (lum > 0.5)) | ((b > r + 0.04) & (lum > 0.35))', 'roi_bottom': .80, 'open': 1, 'med': 3, 'crop': (0, .79), 'flatten': (962, 1146, 572)},
    'ha-long-bay': {'method': 'color', 'sky': '(lum > 0.56) | ((b > g + 0.05) & (lum > 0.42))', 'roi_bottom': .52, 'crop': (.1, .93), 'open': 2, 'med': 3},
}

# ---------------------------------------------------------------- drawing

def ccw(poly):
    """Every outline turns the same way, so overlapping shapes join up."""
    p = np.asarray(poly, float)
    area = np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1])
    return p if area < 0 else p[::-1]

def bez(p0, p1, p2, p3=None, n=24):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2 = map(np.asarray, (p0, p1, p2))
    if p3 is None:
        return (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2
    p3 = np.asarray(p3)
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3

def rect(x0, y0, x1, y1):
    return np.array([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], float)

def ellipse(cx, cy, rx, ry, n=48, a0=0, a1=2 * math.pi):
    t = np.linspace(a0, a1, n)
    return np.stack([cx + rx * np.cos(t), cy + ry * np.sin(t)], -1)

def stroke(line, w0, w1=None):
    """A tapering band along a centre line (for trunks, fronds, cables)."""
    line = np.asarray(line, float); w1 = w0 if w1 is None else w1
    d = np.gradient(line, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    nrm = np.stack([-d[:, 1], d[:, 0]], -1)
    w = np.linspace(w0, w1, len(line))[:, None] / 2
    return np.vstack([line + nrm * w, (line - nrm * w)[::-1]])

def sydney():
    """The Harbour Bridge on the left and the Opera House on its point."""
    B = 420; parts = []
    # the bridge: two granite pylons, the deck, and the steel arch
    for x in (40, 545):
        parts.append(np.array([(x, B), (x, 262), (x + 8, 250), (x + 52, 250), (x + 60, 262), (x + 60, B)]))
        parts.append(rect(x + 16, 236, x + 44, 252))
    parts.append(rect(0, 324, 640, 336))
    xs = np.linspace(100, 545, 60)
    top = 312 - 132 * (1 - ((xs - 322.5) / 222.5) ** 2) ** .9   # upper chord, flatter
    bot = 356 - 156 * (1 - ((xs - 322.5) / 222.5) ** 2) ** .7   # lower chord springs from below the deck
    parts.append(np.vstack([np.stack([xs, top], -1), np.stack([xs, bot], -1)[::-1]]))
    for x in np.arange(130, 530, 26):                            # hangers from the arch to the deck
        k = np.interp(x, xs, bot)
        if k < 322: parts.append(rect(x - 1.4, k, x + 1.4, 326))
    # the Opera House: a stepped podium and its shells, which lean out over the harbour
    parts.append(np.array([(690, B), (708, 372), (1338, 372), (1362, B)]))
    parts.append(np.array([(708, 372), (716, 362), (1330, 362), (1338, 372)]))
    def shell(bx0, bx1, ax, ay, base=364):
        # a sail: a hollow, steep front edge whose tip leans out past the base,
        # and a full curve down the back. Given right to left, it faces the other way.
        h, w = base - ay, bx1 - bx0
        lead = bez((bx0, base), (bx0 + w * .1, ay + h * .3), (ax, ay))
        back = bez((ax, ay), (ax + w * .55, ay - h * .1), (bx1 + w * .06, ay + h * .5), (bx1, base))
        return np.vstack([lead, back[1:]])
    for s in [(728, 774, 716, 330), (744, 800, 730, 310),                                   # the restaurant
              (790, 900, 772, 282), (822, 962, 800, 222), (862, 1032, 840, 166), (1052, 962, 1068, 252),   # the Concert Hall
              (1072, 1160, 1056, 292), (1096, 1214, 1078, 238), (1130, 1276, 1112, 198), (1300, 1214, 1314, 278)]:   # the theatre
        parts.append(shell(*s))
    return 1370, B, parts

def acacia(cx, ground, width, height, seed):
    """An umbrella thorn: a forked trunk under a wide, flat crown."""
    rnd = np.random.default_rng(seed); parts = []
    ctop = ground - height
    cw = width / 2
    puffs = 7
    for i in range(puffs):
        f = (i + .5) / puffs * 2 - 1
        x = cx + f * cw * .9
        ry = height * (.13 + .05 * rnd.random()) * (1 - .35 * f * f)
        parts.append(ellipse(x, ctop + height * .1 + abs(f) * height * .06, cw / puffs * 1.5, ry))
    parts.append(ellipse(cx, ctop + height * .12, cw * .78, height * .1))
    tw = max(width * .035, 2.5)
    fork = ground - height * .48
    parts.append(stroke(bez((cx, ground), (cx + width * .02, ground - height * .25), (cx, fork)), tw * 1.3, tw))
    for dx in (-.55, -.18, .22, .58):
        parts.append(stroke(bez((cx, fork), (cx + dx * cw * .35, fork - height * .2), (cx + dx * cw * .85, ctop + height * .14)), tw * .9, tw * .45))
    return parts

def kenya():
    """The Maasai Mara at dusk: a low hill, acacias and a balloon."""
    W, B = 1464, 600; parts = []
    xs = np.linspace(0, W, 80)
    horizon = 548 - 6 * np.sin(xs / 210) - 4 * np.sin(xs / 77 + 1)
    hill = np.where(xs < 520, 34 * np.exp(-((xs - 170) / 210) ** 2), 0)
    parts.append(np.vstack([np.stack([xs, horizon - hill], -1), [(W, B), (0, B)]]))
    for cx, w, h, s in [(1060, 330, 205, 1), (1300, 190, 128, 2), (835, 120, 84, 3), (650, 66, 46, 4), (1420, 70, 50, 5)]:
        g = np.interp(cx, xs, horizon) + 3
        parts += acacia(cx, g, w, h, s)
    # the balloon, kept apart so the page can let it drift
    cx, r = 380, 78
    env = np.vstack([ellipse(cx, 150, r, r * 1.02, 40, math.pi, 2 * math.pi),
                     bez((cx + r, 150), (cx + r, 205), (cx + 30, 236), (cx + 21, 262), 20),
                     [(cx + 21, 270), (cx - 21, 270)],
                     bez((cx - 21, 262), (cx - 30, 236), (cx - r, 205), (cx - r, 150), 20)])
    balloon = [env, rect(cx - 13, 296, cx + 13, 316)]
    for x0, x1 in ((-19, -11), (19, 11), (-6, -4), (6, 4)):
        balloon.append(stroke([(cx + x0, 268), (cx + x1, 297)], 2.2))
    return W, B, parts, balloon

def palm(base, lean, height, seed):
    rnd = np.random.default_rng(seed); parts = []
    bx, by = base
    top = (bx + lean, by - height)
    trunk = bez((bx, by), (bx + lean * .2, by - height * .55), top, n=30)
    parts.append(stroke(trunk, 13, 7))
    for k in range(9):
        a = -math.pi / 2 + (k - 4) * .42 + rnd.normal(0, .06)
        L = height * (.36 + .08 * rnd.random())
        dx, dy = math.cos(a) * L, math.sin(a) * L
        droop = abs(math.cos(a)) * L * .55 + L * .1
        end = (top[0] + dx, top[1] + dy * .45 + droop)
        mid = (top[0] + dx * .55, top[1] + dy * .75 - L * .05)
        parts.append(stroke(bez(top, mid, end, n=20), L * .13, 1.2))
    parts.append(ellipse(top[0], top[1] + 4, 9, 7))
    return parts

def maldives():
    """Overwater villas on a jetty, and palms on a sandbank."""
    W, B = 1464, 430; parts = []
    parts.append(np.vstack([bez((0, 404), (120, 372), (330, 392)), [(330, B), (0, B)]]))
    parts.append(rect(300, 382, 1464, 389))                        # the jetty
    for x in np.arange(306, 1464, 34):
        parts.append(rect(x, 389, x + 3, B))
    for x0, w in [(370, 168), (590, 146), (785, 128), (960, 112), (1115, 98), (1250, 86), (1370, 76)]:
        h = w * .3; deck = 376 - (168 - w) * .04
        parts.append(rect(x0 - 6, deck, x0 + w + 6, deck + 6))   # deck
        parts.append(rect(x0 + w * .1, deck - h, x0 + w * .9, deck))   # walls
        for sx in np.linspace(x0, x0 + w, 5):                       # stilts
            parts.append(rect(sx - 1.6, deck + 6, sx + 1.6, B))
        eave = deck - h + 4; ridge = eave - w * .36
        parts.append(np.vstack([bez((x0 - w * .06, eave), (x0 + w * .22, eave - w * .06), (x0 + w * .38, ridge)),
                                bez((x0 + w * .62, ridge), (x0 + w * .78, eave - w * .06), (x0 + w * 1.06, eave))]))
    parts += palm((150, 392), 48, 250, 1)
    parts += palm((215, 388), -40, 196, 2)
    parts += palm((90, 398), -26, 150, 3)
    return W, B, parts

# ---------------------------------------------------------------- output

def rdp_closed(p, eps):
    """Simplify a closed outline: split it at the point farthest from its start."""
    p = np.asarray(p, float)
    k = int(np.argmax(np.hypot(*(p - p[0]).T)))
    if k == 0: return p
    a = rdp(p[:k + 1], eps); b = rdp(np.vstack([p[k:], p[:1]]), eps)
    return np.vstack([a, b[1:-1]])

def to_d(parts, dx=0, dy=0, s=1):
    out = []
    for p in parts:
        p = ccw(rdp_closed(p, .35)) * s + (dx, dy)
        q = np.round(p).astype(int)
        q = q[np.r_[True, np.any(q[1:] != q[:-1], axis=1)]]
        if len(q) < 3: continue
        cmd = [f'M{q[0][0]} {q[0][1]}']
        for (x0, y0), (x1, y1) in zip(q[:-1], q[1:]):
            ddx, ddy = x1 - x0, y1 - y0
            cmd.append(f'v{ddy}' if ddx == 0 else f'h{ddx}' if ddy == 0 else f'l{ddx} {ddy}')
        out.append(''.join(cmd).replace(' -', '-') + 'z')
    return ''.join(out)

def bounds(parts):
    a = np.vstack(parts); return a[:, 0].min(), a[:, 1].min(), a[:, 0].max(), a[:, 1].max()

def scene(parts, base, float_parts=None, beacon=False, pad=6):
    """Fit the outline to its own box: from its highest point down to the ground line."""
    allp = parts + (float_parts or [])
    x0, y0, x1, _ = bounds(allp)
    y0 -= pad
    w, h = x1 - x0, base - y0
    out = {'w': int(round(w)), 'h': int(round(h)), 'd': to_d(parts, -x0, -y0)}
    if float_parts: out['float'] = to_d(float_parts, -x0, -y0)
    if beacon:   # the warning light on the tallest point
        a = np.vstack(parts); i = np.argmin(a[:, 1])
        out['beacon'] = [round((a[i, 0] - x0) / w * 100, 2), round((a[i, 1] - y0) / h * 100, 2)]
    return out

def group(pieces, gap=-10):
    """Several outlines side by side on one ground line, scaled by height."""
    parts, x = [], 0
    for ps, base, height in pieces:
        x0, y0, x1, _ = bounds(ps)
        s = height / (base - y0)
        parts += [(p - (x0, base)) * s + (x, 0) for p in ps]
        x += (x1 - x0) * s + gap
    return parts

def crop(parts, base, x0, x1):
    """The part of a traced outline between two fractions of its width."""
    p = parts[0]; w = p[:, 0].max()
    a, b = x0 * w, x1 * w
    q = p[(p[:, 0] > a) & (p[:, 0] < b)]
    ya, yb = np.interp(a, p[1:-1, 0], p[1:-1, 1]), np.interp(b, p[1:-1, 0], p[1:-1, 1])
    keep = [e - (a, 0) for e in parts[1:] if e[:, 0].min() >= a and e[:, 0].max() <= b]
    return [np.vstack([[(a, base), (a, ya)], q, [(b, yb), (b, base)]]) - (a, 0)] + keep

if __name__ == '__main__':
    data, raw = {}, {}
    for name, c in TRACE.items():
        parts = traced(name, c)
        base = parts[0][:, 1].max()
        raw[name] = (parts, base)
        data[name] = scene(parts, base, beacon=name in ('toronto', 'dubai', 'new-york'))
    w, b, p = sydney(); raw['sydney'] = (p, b); data['sydney'] = scene(p, b)
    # these two are drawn with their tallest things on the left; the banner's
    # words are on the left, so they are turned round to stand on the right
    mirror = lambda parts, w: [np.c_[w - q[:, 0], q[:, 1]] for q in parts]
    w, b, p, f = kenya(); data['kenya'] = scene(mirror(p, w), b, mirror(f, w))
    w, b, p = maldives(); data['maldives'] = scene(mirror(p, w), b)
    opera = [q for q in raw['sydney'][0] if q[:, 0].min() >= 680]
    # the visa countries: Canada, the USA, the UK, Kenya (an acacia, as on the
    # Maasai Mara), India and Australia
    thorn = acacia(0, 0, 330, 205, 1)
    world = group([
        (crop(*raw['toronto'], .5, .7), raw['toronto'][1], 300),
        (crop(*raw['new-york'], .3, .56), raw['new-york'][1], 200),
        (crop(*raw['london'], .78, .99), raw['london'][1], 290),
        (thorn, 0, 130),
        (crop(*raw['taj-mahal'], .12, .88), raw['taj-mahal'][1], 170),
        (opera, raw['sydney'][1], 105),
    ], gap=26)
    data['world'] = scene(world, 0)
    # the guides: OCI (India), the US visa and the UK document checklist
    guides = group([
        (crop(*raw['london'], .62, .99), raw['london'][1], 300),
        (crop(*raw['taj-mahal'], .05, .95), raw['taj-mahal'][1], 190),
        (crop(*raw['new-york'], .3, .62), raw['new-york'][1], 230),
    ], gap=30)
    data['guides'] = scene(guides, 0)
    json.dump(data, open(OUT, 'w'), separators=(',', ':'))
    print({k: (v['w'], v['h'], len(v['d'])) for k, v in data.items()})

    if '--preview' in sys.argv:
        rows = []
        for k, v in data.items():
            S = 600 / max(v['w'], v['h'] * 2.2)
            im = Image.new('RGB', (620, int(v['h'] * S) + 20), (230, 175, 120)); d = ImageDraw.Draw(im)
            # re-parse the path for the preview
            import re
            for key in ('d', 'float'):
                for sub in v.get(key, '').split('z'):
                    if not sub: continue
                    toks = re.findall(r'[MhvlHVL]|-?\d+', sub); pts = []; i = 0; x = y = 0
                    while i < len(toks):
                        t = toks[i]
                        if t == 'M': x, y = int(toks[i + 1]), int(toks[i + 2]); i += 3
                        elif t == 'h': x += int(toks[i + 1]); i += 2
                        elif t == 'v': y += int(toks[i + 1]); i += 2
                        elif t == 'l': x += int(toks[i + 1]); y += int(toks[i + 2]); i += 3
                        pts.append((10 + x * S, 10 + y * S))
                    if len(pts) > 2: d.polygon(pts, fill=(20, 36, 60))
            rows.append(im)
        sheet = Image.new('RGB', (620 * 2, sum(r.size[1] for r in rows[::2]) + 40), (255, 255, 255))
        y = [0, 0]
        for i, r in enumerate(rows):
            c = i % 2; sheet.paste(r, (c * 620, y[c])); y[c] += r.size[1]
        sheet.crop((0, 0, 1240, max(y))).save(sys.argv[sys.argv.index('--preview') + 1])
