# Traces the feather of the client's reference logo (scripts/logo/reference-k.jpg)
# into strands for the mark, so the drawn feather follows the same lines.
#
#   pip install numpy scipy pillow
#   python3 scripts/logo/make-feather.py      (then: npm run logo)
#
# How: the strands are told apart from the navy ground and the gold K by colour;
# a structure tensor gives the direction they run at every pixel; evenly spaced
# streamlines (Jobard and Lefer) are traced along that field, joined where they
# continue one another, and each is given a colour from the peacock palette and
# its base end (the end nearer the quill or the eye). Three sets are written to
# scripts/logo/feather.json: full (logo files), small (the website) and tiny
# (favicons), each sparser and broader than the last. The K, the eye and the
# quill come from mark.mjs, so the strands stop at the eye and the quill.
import colorsys, json, math, os, subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
S, OX, OY = 0.825, 425, 313   # K units -> reference pixels (cap height 1000 -> 825 px)
geo = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import { K, EYE, QUILL } from './mark.mjs'; console.log(JSON.stringify({ k: K.d, eye: EYE.outer, quill: QUILL }))"], cwd=HERE))
im = np.asarray(Image.open(os.path.join(HERE, 'reference-k.jpg')).convert('RGB')).astype(float) / 255
H, W = im.shape[:2]

def flatten(d, steps=16):
    import re
    toks = re.findall(r'[MLHVCZ]|-?\d*\.?\d+', d); polys, cur, i, x, y, cmd = [], [], 0, 0.0, 0.0, None
    def num():
        nonlocal i
        i += 1; return float(toks[i - 1])
    while i < len(toks):
        if toks[i] in 'MLHVCZ': cmd = toks[i]; i += 1
        if cmd == 'M':
            if cur: polys.append(cur)
            x, y = num(), num(); cur = [(x, y)]; cmd = 'L'
        elif cmd == 'L': x, y = num(), num(); cur.append((x, y))
        elif cmd == 'H': x = num(); cur.append((x, y))
        elif cmd == 'V': y = num(); cur.append((x, y))
        elif cmd == 'C':
            x1, y1, x2, y2, x3, y3 = [num() for _ in range(6)]
            for s in range(1, steps + 1):
                t = s / steps; a, b, c, e = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
                cur.append((a * x + b * x1 + c * x2 + e * x3, a * y + b * y1 + c * y2 + e * y3))
            x, y = x3, y3
        elif cmd == 'Z':
            if cur: polys.append(cur)
            cur = []
    if cur: polys.append(cur)
    return polys

def bez(p, n=80):
    out = []
    for k in range(n + 1):
        t = k / n; b = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]
        out.append((sum(bb * q[0] for bb, q in zip(b, p)), sum(bb * q[1] for bb, q in zip(b, p))))
    return out
px = lambda pts: [(x * S + OX, y * S + OY) for x, y in pts]

def raster(polys, grow=0, line=0):
    m = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(m)
    for p in polys:
        if line: dr.line(px(p), fill=255, width=line)
        else: dr.polygon(px(p), fill=255)
    a = np.asarray(m) > 127
    if grow > 0: a = ndi.binary_dilation(a, iterations=grow)
    if grow < 0: a = ndi.binary_erosion(a, iterations=-grow)
    return a

# ---------- strand strength: how far each pixel is from its ground ----------
kpolys = flatten(geo['k'])
kcore, kband = raster(kpolys, -3), None
kband = raster(kpolys, 4) & ~kcore
eyem = raster([geo['eye']], -2)
navy = np.array([12, 36, 80]) / 255
gA, gB = np.array([250, 222, 142]) / 255, np.array([200, 150, 70]) / 255
def dseg(c, a, b):
    ab = b - a; t = np.clip(((c - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(c - (a + t[..., None] * ab), axis=-1)
F = np.where(kcore, dseg(im, gA, gB), np.linalg.norm(im - navy, axis=-1))
_, (iy, ix) = ndi.distance_transform_edt(kband, return_indices=True)   # bridge the K's soft edge
F = F[iy, ix]
THR = 0.22
fm = F > THR
roi = np.zeros_like(fm); roi[370:1125, 365:1075] = True
fm &= roi
lab, n = ndi.label(fm); sizes = ndi.sum(fm, lab, range(1, n + 1))
fm = np.isin(lab, 1 + np.flatnonzero(sizes >= 40))
vane = ndi.binary_closing(fm, iterations=2) & ~ndi.binary_dilation(eyem, iterations=1)
barrier = raster([bez(geo['quill'])], line=3)
density = ndi.gaussian_filter(fm.astype(float), 5)
quill = np.array(px(bez(geo['quill'])))
spine = np.array(px([(140, 90), (160, 200), (176, 300), (188, 420)])) .tolist() + quill.tolist()
spine = np.array(spine)

def dspine(p):
    a, b = spine[:-1], spine[1:]; ab = b - a; t = np.clip(((p - a) * ab).sum(1) / (ab * ab).sum(1), 0, 1)
    return np.min(np.linalg.norm(p - (a + t[:, None] * ab), axis=1))

def trace_set(DSEP, SIG):
    gx, gy = ndi.sobel(F, 1), ndi.sobel(F, 0)
    J11, J22, J12 = (ndi.gaussian_filter(v, SIG) for v in (gx * gx, gy * gy, gx * gy))
    th = 0.5 * np.arctan2(2 * J12, J11 - J22) + np.pi / 2
    VX, VY = np.cos(th), np.sin(th)
    def field(x, y, ref):
        xi, yi = int(x), int(y)
        if xi < 0 or yi < 0 or xi >= W - 1 or yi >= H - 1: return None
        fx, fy = x - xi, y - yi; vx = vy = 0.0
        for dx, dy, wgt in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
            ax, ay = VX[yi + dy, xi + dx], VY[yi + dy, xi + dx]
            if ax * ref[0] + ay * ref[1] < 0: ax, ay = -ax, -ay
            vx += wgt * ax; vy += wgt * ay
        l = math.hypot(vx, vy)
        return (vx / l, vy / l) if l > 1e-6 else None
    cell, grid = DSEP, {}
    def near(x, y, r, own=None):
        cx, cy = int(x // cell), int(y // cell)
        for i in range(cx - 1, cx + 2):
            for j in range(cy - 1, cy + 2):
                for (qx, qy, sid) in grid.get((i, j), ()):
                    if sid != own and (qx - x) ** 2 + (qy - y) ** 2 < r * r: return True
        return False
    def ok(x, y):
        xi, yi = int(round(x)), int(round(y))
        return 0 <= xi < W and 0 <= yi < H and vane[yi, xi] and not barrier[yi, xi]
    def trace(x0, y0, sid):
        pts = {1: [], -1: []}; v0 = (VX[int(y0), int(x0)], VY[int(y0), int(x0)])
        for sgn in (1, -1):
            x, y, ref = x0, y0, (v0[0] * sgn, v0[1] * sgn)
            for _ in range(900):
                a = field(x, y, ref)
                if a is None: break
                b = field(x + a[0] * 0.5, y + a[1] * 0.5, a)
                if b is None or a[0] * ref[0] + a[1] * ref[1] < 0.6: break
                nx, ny = x + b[0], y + b[1]
                if not ok(nx, ny) or near(nx, ny, DSEP * 0.3, sid): break
                x, y, ref = nx, ny, b; pts[sgn].append((x, y))
        return pts[-1][::-1] + [(x0, y0)] + pts[1]
    lines, queue, sid = [], [], [0]
    def add(pts):
        for (x, y) in pts: grid.setdefault((int(x // cell), int(y // cell)), []).append((x, y, sid[0]))
        lines.append(pts); queue.append(pts); sid[0] += 1
    def seed_ok(x, y): return ok(x, y) and not near(x, y, DSEP * 0.95)
    cand = np.argwhere(vane & (F > 0.35)); order = np.argsort(-F[vane & (F > 0.35)])
    for idx in order[::7]:
        y, x = cand[idx]
        if not seed_ok(x, y): continue
        p = trace(float(x), float(y), sid[0])
        if len(p) < 6: continue
        add(p)
        while queue:
            L = queue.pop(0)
            for k in range(0, len(L), 3):
                x1, y1 = L[k]; x2, y2 = L[k + 1] if k + 1 < len(L) else L[k - 1]
                tx, ty = x2 - x1, y2 - y1; l = math.hypot(tx, ty) or 1
                for s in (1, -1):
                    sx, sy = x1 - ty / l * DSEP * s, y1 + tx / l * DSEP * s
                    if seed_ok(sx, sy):
                        p2 = trace(sx, sy, sid[0])
                        if len(p2) >= 6: add(p2)
    return lines

def ends(L):
    P = np.array(L); a = P[min(4, len(P) - 1)] - P[0]; b = P[-1] - P[max(0, len(P) - 5)]
    return P, a / (np.hypot(*a) or 1), b / (np.hypot(*b) or 1)

def join(lines, G):
    """Join fragments that carry on from one another."""
    lines = [[tuple(p) for p in L] for L in lines if len(L) > 2]
    for _ in range(6):
        E = np.array([(L[k][0], L[k][1], i, e) for i, L in enumerate(lines) for e, k in ((0, 0), (1, -1))])
        used, out, merged = set(), [], 0
        for i, L in enumerate(lines):
            if i in used: continue
            P, a, b = ends(L); best = None
            d = np.hypot(E[:, 0] - P[-1][0], E[:, 1] - P[-1][1])
            for k in np.flatnonzero(d < G):
                j, e = int(E[k, 2]), int(E[k, 3])
                if j == i or j in used: continue
                Q, qa, qb = ends(lines[j]); B, db = (Q, qa) if e == 0 else (Q[::-1], -qb)
                g = B[0] - P[-1]; gl = np.hypot(*g)
                if b @ db > 0.88 and (gl < 1 or (g / gl) @ b > 0.85) and (best is None or gl < best[0]): best = (gl, j, B)
            used.add(i)
            if best: used.add(best[1]); out.append(L + [tuple(p) for p in best[2]]); merged += 1
            else: out.append(L)
        lines = out
        if not merged: break
    return lines

HUE = {'green': 140, 'teal': 172, 'sea': 188, 'blue': 205, 'indigo': 225}
rnd = np.random.default_rng(5)
def colour(c):
    h, s, v = colorsys.rgb_to_hsv(*c); h *= 360
    if 30 <= h <= 62 and s > 0.3 and v > 0.6: return 'gold'
    if s < 0.25 and v > 0.6: return 'pale' if rnd.random() < 0.5 else 'gold'
    if s > 0.25 and v > 0.35:
        k = min(HUE, key=lambda k: abs(HUE[k] - h))
        return 'tealLight' if k == 'teal' and v > 0.62 else k
    return str(rnd.choice(['teal', 'teal', 'tealLight', 'green', 'sea']))

def smooth(P, k=3):
    out = P.copy()
    for i in range(len(P)): out[i] = P[max(0, i - k):i + k + 1].mean(0)
    out[0], out[-1] = P[0], P[-1]; return out

def simplify(P, tol):
    if len(P) < 3: return list(range(len(P)))
    a, b = P[0], P[-1]; ab = b - a; l = np.hypot(*ab) or 1
    d = np.abs(ab[0] * (P[:, 1] - a[1]) - ab[1] * (P[:, 0] - a[0])) / l; i = int(np.argmax(d))
    if d[i] > tol: L = simplify(P[:i + 1], tol); R = simplify(P[i:], tol); return L + [j + i for j in R[1:]]
    return [0, len(P) - 1]

LEVELS = {'full': (4.2, 5.5, 22, 0.45), 'small': (10, 6, 44, 1.4), 'tiny': (20, 7, 70, 2)}
out = {}
for name, (DSEP, SIG, MINLEN, TOL) in LEVELS.items():
    strands = []
    for L in join(trace_set(DSEP, SIG), DSEP * 2.6):
        P = np.array(L)
        if np.sum(np.hypot(*np.diff(P, axis=0).T)) < MINLEN: continue
        if dspine(P[-1]) < dspine(P[0]): P = P[::-1]          # base first
        xi, yi = P[:, 0].round().astype(int), P[:, 1].round().astype(int)
        f = F[yi, xi]; cols = im[yi, xi][f >= max(THR, np.quantile(f, 0.6))]
        if len(cols) < 3: continue
        Q = smooth(P, 3)[simplify(smooth(P, 3), TOL)]
        strands.append({'k': colour(np.median(cols, 0)), 'd': round(float(density[yi, xi].mean()), 2),
                        'p': [[round((x - OX) / S, 1), round((y - OY) / S, 1)] for x, y in Q]})
    out[name] = {'spacing': round(DSEP / S, 2), 'strands': strands}
    print(name, len(strands), 'strands', sum(len(s['p']) for s in strands), 'points')
with open(os.path.join(HERE, 'feather.json'), 'w') as fh:
    fh.write('{\n' + ',\n'.join(f'"{k}": {{"spacing": {v["spacing"]}, "strands": [\n' + ',\n'.join(json.dumps(s, separators=(',', ':')) for s in v['strands']) + '\n]}' for k, v in out.items()) + '\n}\n')
