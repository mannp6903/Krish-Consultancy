"""Makes the hero's A380: a 3D model of an Airbus A380-800 in plain white, with
no airline's livery, titles or logo, rendered in Blender's Cycles under the
hero's sunset.

  python make-a380.py OUT_DIR            the sunset picture
  python make-a380.py OUT_DIR --night    the moonlit one, cabin lit

Needs Blender as a Python module (pip install bpy, on Python 3.11; it brings
numpy) and Pillow. Each run renders into OUT_DIR (a380.png or
a380-night.png, 2400px wide on a transparent ground, about three minutes on
four cores), then writes the five sizes the page uses to
public/images/a380[-night]-{480,800,1200,1600,2000}.webp and, for the sunset
picture, src/data/a380.json: its size and where the plane's lights are on it.
With --export-only it skips the render and exports what is in OUT_DIR;
with --lights-only it works out the framing and the lights again, then exports.
--preview renders small and quickly, to OUT_DIR only.

The model is drawn from the A380-800's published dimensions (72.7 m long,
79.8 m span, a 7.1 by 8.4 m double-deck fuselage, four engines on pylons,
wingtip fences) and built from lofted surfaces: the fuselage is a stack of
oval rings, the wings and tail are airfoil sections swept and stacked, the
engines are turned profiles. Two rows of cabin windows, the doors and the
cockpit glass are painted onto the fuselage from a texture computed here.
It flies with its wheels up, climbing, seen from a little above as from a
camera plane alongside. The sun is low, behind it and to the right, so the
crown catches the light, the near side is in soft shade and the wing throws
its shadow on the fuselage; the sky it reflects runs from navy overhead to
gold on the horizon, over a sea of cloud that lights the belly from below.
The paint is a little uneven from panel to panel, the skin shows its
joints, the wings are Airbus's light grey with a worn metal leading edge,
so it reads as a real aircraft and sits in the hero's sunset rather than on
it.
"""
import json
import math
import sys
from pathlib import Path

import bpy  # first: bmesh and mathutils come with it
import bmesh
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
WIDTHS = [480, 800, 1200, 1600, 2000]
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OUT = Path(ARGS[0] if ARGS else 'out')
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW = '--preview' in sys.argv
NIGHT = '--night' in sys.argv
VIEW = next((a.split('=')[1] for a in sys.argv if a.startswith('--view=')), 'hero')

VIEW_CFG = {}
L = 72.7          # fuselage length, nose tip at x = 0, tail at x = L
HW = 3.57         # fuselage half width
TOP = 8.40        # crown height above the keel
ZC = 3.85         # height of the widest line


# ----------------------------------------------------------------------------
# Small helpers
# ----------------------------------------------------------------------------
def pchip(xs, ys):
    """Monotone cubic interpolation (Fritsch-Carlson): no overshoot."""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    h = np.diff(xs)
    d = np.diff(ys) / h
    m = np.zeros_like(ys)
    for k in range(1, len(xs) - 1):
        if d[k - 1] * d[k] > 0:
            w1, w2 = 2 * h[k] + h[k - 1], h[k] + 2 * h[k - 1]
            m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k])
    m[0], m[-1] = d[0], d[-1]
    # flat ends where the curve is meant to start or end level
    if abs(d[0]) < 1e-9:
        m[0] = 0
    if abs(d[-1]) < 1e-9:
        m[-1] = 0

    def f(x):
        x = np.clip(np.asarray(x, float), xs[0], xs[-1])
        k = np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1)
        t = (x - xs[k]) / h[k]
        h00, h10 = 2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t
        h01, h11 = -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2
        return h00 * ys[k] + h10 * h[k] * m[k] + h01 * ys[k + 1] + h11 * h[k] * m[k + 1]
    return f


def ell(x, length, p=2.0):
    """0 at x = 0 rising to 1 at x = length with a vertical start: a rounded nose."""
    u = np.clip(np.asarray(x, float) / length, 0, 1)
    return (1 - (1 - u) ** p) ** (1 / p)


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1.0,)


def mesh_object(name, verts, faces, mat=None, smooth=True, uvs=None, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate()
    if uvs is not None:
        uv = me.uv_layers.new(name='UVMap')
        loops = np.zeros(len(me.loops) * 2)
        vi = np.zeros(len(me.loops), dtype=int)
        me.loops.foreach_get('vertex_index', vi)
        # uvs given per face corner, in face order
        uv.data.foreach_set('uv', np.asarray(uvs, float).ravel())
    me.shade_smooth() if smooth else None
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if mat is not None:
        ob.data.materials.append(mat)
    if parent is not None:
        ob.parent = parent
    return ob


# ----------------------------------------------------------------------------
# The fuselage: a stack of oval rings
# ----------------------------------------------------------------------------
Z_TIP = 3.40       # the nose tip's height


def rounded(radius, z0, sign, pts, upto):
    """A profile that starts as a circle of this radius (a blunt, rounded
    nose) and then runs through the given points."""
    xs = [0.0, 0.0005, 0.002, 0.008, 0.02, 0.05, 0.1, 0.2, 0.35]
    xs = [x for x in xs if x < upto] + [upto]
    head = [(x, z0 + sign * math.sqrt(max(0.0, radius ** 2 - (radius - x) ** 2))) for x in xs]
    P = head + pts
    return pchip([p[0] for p in P], [p[1] for p in P])


nose_top = rounded(1.3, Z_TIP, 1, [(1.0, 4.72), (1.6, 5.04), (2.4, 5.48), (3.3, 6.04), (4.4, 6.78), (5.8, 7.46),
                                    (7.4, 7.98), (9.2, 8.3), (11.0, 8.4), (60, 8.4)], 0.6)
nose_bot = rounded(1.6, Z_TIP, -1, [(1.5, 1.55), (2.5, 0.98), (4.0, 0.46), (6.0, 0.15), (8.0, 0.02), (9.5, 0.0), (60, 0.0)], 0.8)
nose_hw = rounded(1.5, 0.0, 1, [(1.2, 1.68), (2.0, 2.15), (3.0, 2.58), (4.5, 3.0), (6.5, 3.33), (8.5, 3.5), (10.5, HW), (60, HW)], 0.7)
nose_zc = pchip([0, 3, 8, 60], [Z_TIP, 3.62, ZC, ZC])
tail_bot = pchip([44, 48.5, 53, 58, 64, 69, L], [0, 0, 0.42, 1.55, 3.0, 4.35, 5.15])
tail_top = pchip([50, 55, 60, 64, 68, 71, L], [TOP, TOP, 8.12, 7.62, 6.92, 6.25, 5.85])
tail_hw = pchip([46, 50, 55, 60, 65, 69, 71.5, L], [HW, HW, 3.36, 2.82, 2.02, 1.22, 0.62, 0.3])
tail_zc = pchip([46, 50, 58, 64, 70, L], [ZC, ZC, 4.15, 4.75, 5.35, 5.5])


def fus_profile(x):
    x = np.asarray(x, float)
    top = np.where(x < 50, nose_top(x), tail_top(x))
    bot = np.where(x < 44, nose_bot(x), tail_bot(x))
    hw = np.where(x < 46, nose_hw(x), tail_hw(x))
    zc = np.where(x < 46, nose_zc(x), tail_zc(x))
    return top, bot, hw, zc


def fus_point(x, th):
    """A point on the fuselage. th = 0 at the crown, pi/2 on the +y side,
    pi under the keel."""
    top, bot, hw, zc = fus_profile(x)
    s, c = np.sin(th), np.cos(th)
    nu, nl, ns = 2.0, 2.25, 2.1
    y = hw * np.sign(s) * np.abs(s) ** (2 / ns)
    up = c >= 0
    z = np.where(up, zc + (top - zc) * np.abs(c) ** (2 / nu), zc - (zc - bot) * np.abs(c) ** (2 / nl))
    return np.stack(np.broadcast_arrays(np.asarray(x, float) + 0 * th, y, z), -1)


def build_fuselage(mat):
    # stations: close together at the nose and tail
    xs = np.unique(np.round(np.concatenate([
        np.geomspace(0.003, 3.0, 40), np.linspace(3.0, 64.0, 300), np.linspace(64.0, L, 60)]), 5))
    nth = 192
    th = np.linspace(0, 2 * np.pi, nth, endpoint=False)
    X, TH = np.meshgrid(xs, th, indexing='ij')
    P = fus_point(X, TH)                       # (nx, nth, 3)
    nx = len(xs)
    # tail cap: rings shrinking to a point, a rounded APU exhaust
    top, bot, hw, zc = fus_profile(L)
    cz = (top + bot) / 2
    caps = []
    for k, a in enumerate([0.75, 0.42, 0.12]):
        ring = P[-1].copy()
        ring[:, 1] *= a
        ring[:, 2] = cz + (ring[:, 2] - cz) * a
        ring[:, 0] = L + 0.12 * (k + 1)
        caps.append(ring)
    P = np.concatenate([P, np.stack(caps)], 0)
    xs_all = np.concatenate([xs, L + 0.12 * np.arange(1, 4)])
    nx = len(xs_all)
    verts = P.reshape(-1, 3).tolist()
    tail_pole = len(verts)
    verts.append([L + 0.45, 0, cz])
    nose_pole = len(verts)
    verts.append([0.0, 0, float(Z_TIP)])
    faces, uvs = [], []
    U = np.clip(xs_all / L, 0, 1)
    for j in range(nth):
        j2 = (j + 1) % nth
        faces.append((nose_pole, j2, j))
        uvs.extend([(0, j / nth), (U[0], (j + 1) / nth), (U[0], j / nth)])
    for i in range(nx - 1):
        for j in range(nth):
            j2 = (j + 1) % nth
            a, b, c, d = i * nth + j, i * nth + j2, (i + 1) * nth + j2, (i + 1) * nth + j
            faces.append((a, d, c, b))
            v1, v2 = j / nth, (j + 1) / nth
            uvs.extend([(U[i], v1), (U[i + 1], v1), (U[i + 1], v2), (U[i], v2)])
    last = (nx - 1) * nth
    for j in range(nth):
        j2 = (j + 1) % nth
        faces.append((last + j, tail_pole, last + j2))
        uvs.extend([(1, j / nth), (1, j / nth), (1, (j + 1) / nth)])
    ob = mesh_object('fuselage', verts, faces, mat, uvs=uvs)
    return ob


# ----------------------------------------------------------------------------
# Wings, tailplane and fin: airfoil sections, swept and stacked
# ----------------------------------------------------------------------------
def airfoil(n, t, camber=0.0, p=0.45):
    """A closed airfoil loop from the trailing edge over the top to the
    leading edge and back underneath: (chordwise 0..1, thickness offset)."""
    beta = np.linspace(0, np.pi, n)
    xc = (1 - np.cos(beta)) / 2
    yt = 5 * t * (0.2969 * np.sqrt(xc) - 0.1260 * xc - 0.3516 * xc ** 2 + 0.2843 * xc ** 3 - 0.1036 * xc ** 4)
    yc = np.where(xc < p, camber / p ** 2 * (2 * p * xc - xc ** 2), camber / (1 - p) ** 2 * (1 - 2 * p + 2 * p * xc - xc ** 2))
    upper = np.stack([xc, yc + yt], -1)[::-1]   # TE -> LE
    lower = np.stack([xc, yc - yt], -1)[1:]     # LE -> TE
    loop = np.concatenate([upper, lower[:-1]])  # TE shared once
    return loop


def surface_lines(kind, n, spans, W=2048, H=4096):
    """The lines between a surface's fixed part and its moving parts (flaps,
    spoilers, slats, ailerons, elevators, rudder), as a texture on the
    surface's UVs: u runs round the airfoil from the trailing edge over the
    top to the leading edge and back underneath, v along the span."""
    loop = airfoil(n, 0.1)
    m = len(loop)
    u = (np.arange(W) + 0.5) / W
    j = u * m
    xc = np.interp(j, np.arange(m + 1), np.concatenate([loop[:, 0], loop[:1, 0]]))
    upper = j < (n - 1)
    s0, s1 = spans[0], spans[-1]
    sv = s0 + (np.arange(H) + 0.5) / H * (s1 - s0)
    XC, S = np.meshgrid(xc, sv)
    UP = np.broadcast_to(upper, XC.shape)
    out = np.zeros_like(XC)
    le = np.zeros_like(XC)
    px = 1.0 / W * m / (n - 1) * 0.9          # a texel, in chord fractions (roughly)
    ps = (s1 - s0) / H

    def chord_line(c, a, b, side):
        hit = (S > a) & (S < b) & (UP if side == 'up' else ~UP if side == 'down' else True)
        return np.where(hit, np.clip(1 - np.abs(XC - c) / (px * 1.6), 0, 1), 0)

    def span_breaks(ss, ca, cb, side):
        hit = (XC > ca) & (XC < cb) & (UP if side == 'up' else ~UP if side == 'down' else True)
        r = np.zeros_like(XC)
        for b in ss:
            r = np.maximum(r, np.clip(1 - np.abs(S - b) / (ps * 1.6 + 0.012), 0, 1))
        return np.where(hit, r, 0)
    if kind == 'wing':
        out = np.maximum(out, chord_line(0.745, 4.6, 37.6, 'up'))
        out = np.maximum(out, span_breaks([4.6, 14.6, 21.5, 27.5, 31.5, 34.6, 37.6], 0.745, 1.0, 'up'))
        out = np.maximum(out, chord_line(0.60, 7.0, 27.5, 'up'))
        out = np.maximum(out, span_breaks([7.0, 9.6, 12.2, 14.6, 17.0, 19.4, 21.5, 23.6, 25.6, 27.5], 0.60, 0.745, 'up'))
        out = np.maximum(out, chord_line(0.12, 15.6, 38.8, 'up'))
        out = np.maximum(out, span_breaks([15.6, 20.6, 25.2, 29.6, 34.2], 0.0, 0.12, 'up'))
        out = np.maximum(out, chord_line(0.76, 4.6, 37.6, 'down'))
        out = np.maximum(out, 0.45 * chord_line(0.16, 4.0, 39.0, 'up'))
        out = np.maximum(out, 0.45 * chord_line(0.55, 4.0, 39.0, 'up'))
        # the skin's joints over the spars and ribs, fainter
        out = np.maximum(out, 0.3 * chord_line(0.32, 4.0, 39.0, 'up'))
        out = np.maximum(out, 0.25 * span_breaks(np.arange(5.0, 39.0, 2.2), 0.12, 0.60, 'up'))
        out = np.maximum(out, 0.3 * chord_line(0.45, 4.0, 39.0, 'down'))
        # the leading edge, worn to bare metal by the air
        le = np.clip((0.022 - XC) / (px * 2.0) + 0.5, 0, 1)
    elif kind == 'htail':
        out = np.maximum(out, chord_line(0.70, 2.4, 15.0, None))
        out = np.maximum(out, span_breaks([2.4, 8.6, 15.0], 0.70, 1.0, None))
    elif kind == 'fin':
        out = np.maximum(out, chord_line(0.68, 8.6, 20.6, None))
        out = np.maximum(out, span_breaks([8.6, 14.6, 20.6], 0.68, 1.0, None))
    img = np.stack([out, le, np.zeros_like(out), np.ones_like(out)], -1).astype(np.float32)
    im = bpy.data.images.new(f'lines_{kind}', W, H, alpha=True, float_buffer=False)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(img.ravel())
    im.pack()
    return im


def lined(name, color, rough, coat, img, line='#8f959d', metal_edge=None):
    m = principled(name, srgb(color), rough, coat=coat)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Cubic'
    uvn = nt.nodes.new('ShaderNodeUVMap')
    nt.links.new(uvn.outputs['UV'], tex.inputs['Vector'])
    sep = nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(tex.outputs['Color'], sep.inputs['Color'])
    f, a, bb, o = mix_rgb(nt)
    nt.links.new(varied(nt, srgb(color)), a)
    bb.default_value = srgb(line)
    nt.links.new(sep.outputs['Red'], f)
    rough_out = varied_rough(nt, rough)
    if metal_edge:
        ef, ea, eb, eo = mix_rgb(nt)
        nt.links.new(o, ea)
        eb.default_value = srgb(metal_edge)
        nt.links.new(sep.outputs['Green'], ef)
        nt.links.new(eo, b.inputs['Base Color'])
        mm = nt.nodes.new('ShaderNodeMath')
        mm.operation = 'MULTIPLY'
        mm.inputs[1].default_value = 0.5
        nt.links.new(sep.outputs['Green'], mm.inputs[0])
        nt.links.new(mm.outputs[0], b.inputs['Metallic'])
        mr = nt.nodes.new('ShaderNodeMapRange')
        nt.links.new(sep.outputs['Green'], mr.inputs['Value'])
        nt.links.new(rough_out, mr.inputs['To Min'])
        mr.inputs['To Max'].default_value = 0.34
        nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    else:
        nt.links.new(o, b.inputs['Base Color'])
        nt.links.new(rough_out, b.inputs['Roughness'])
    return m


def noise_fac(nt, scale, detail=4.0):
    """A soft cloudy pattern over the part, in metres (object space)."""
    key = f'_noise{scale}'
    if key in nt.nodes:
        return nt.nodes[key].outputs['Fac']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.name = key
    nz.inputs['Scale'].default_value = scale
    nz.inputs['Detail'].default_value = detail
    nz.inputs['Roughness'].default_value = 0.55
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    return nz.outputs['Fac']


def varied(nt, color, amount=0.035, scale=0.09):
    """The colour, a little lighter and darker from panel to panel, as real
    paint is after a few years in the sun."""
    mr = nt.nodes.new('ShaderNodeMapRange')
    nt.links.new(noise_fac(nt, scale), mr.inputs['Value'])
    mr.inputs['From Min'].default_value = 0.3
    mr.inputs['From Max'].default_value = 0.7
    mr.inputs['To Min'].default_value = 1 - amount
    mr.inputs['To Max'].default_value = 1 + amount * 0.4
    cc = nt.nodes.new('ShaderNodeCombineColor')
    for k in ('Red', 'Green', 'Blue'):
        nt.links.new(mr.outputs['Result'], cc.inputs[k])
    f, a, b, o = mix_rgb(nt)
    f.node.blend_type = 'MULTIPLY'
    f.default_value = 1.0
    a.default_value = color
    nt.links.new(cc.outputs['Color'], b)
    return o


def varied_rough(nt, rough, amount=0.07, scale=0.23):
    """The gloss, uneven: polished in places, duller in others."""
    mr = nt.nodes.new('ShaderNodeMapRange')
    nt.links.new(noise_fac(nt, scale, 6.0), mr.inputs['Value'])
    mr.inputs['From Min'].default_value = 0.3
    mr.inputs['From Max'].default_value = 0.7
    mr.inputs['To Min'].default_value = max(0.02, rough - amount)
    mr.inputs['To Max'].default_value = rough + amount
    return mr.outputs['Result']


def lifting_surface(name, spans, sec, place, mat, n=56, camber=0.0, mirror=True, cap_root=False):
    """spans: spanwise stations. sec(s) -> (x_le, chord, t, twist_deg).
    place(x, s, h) -> world xyz for chordwise x, span s and thickness offset h."""
    rows = []
    for s in spans:
        x_le, c, t, tw = sec(s)
        loop = airfoil(n, t, camber)
        a = math.radians(tw)
        xr = loop[:, 0] - 0.25
        hx = xr * math.cos(a) + loop[:, 1] * math.sin(a)
        hy = -xr * math.sin(a) + loop[:, 1] * math.cos(a)
        rows.append([place(x_le + c * (hx[k] + 0.25), s, c * hy[k]) for k in range(len(loop))])
    rows = np.asarray(rows)
    m = rows.shape[1]
    objs = []
    for side in ([1, -1] if mirror else [1]):
        R = rows.copy()
        R[..., 1] *= side
        verts = R.reshape(-1, 3).tolist()
        faces, uvs = [], []
        vv = (np.asarray(spans) - spans[0]) / (spans[-1] - spans[0])
        for i in range(len(spans) - 1):
            for j in range(m):
                j2 = (j + 1) % m
                f = (i * m + j, i * m + j2, (i + 1) * m + j2, (i + 1) * m + j)
                cu = [(j / m, vv[i]), ((j + 1) / m, vv[i]), ((j + 1) / m, vv[i + 1]), (j / m, vv[i + 1])]
                faces.append(f if side == 1 else f[::-1])
                uvs.extend(cu if side == 1 else cu[::-1])
        # tip cap (and root cap if asked)
        tip = list(range((len(spans) - 1) * m, len(spans) * m))
        faces.append(tuple(tip[::-1]) if side == 1 else tuple(tip))
        uvs.extend([(0.5, 1.0)] * m)
        if cap_root:
            root = list(range(m))
            faces.append(tuple(root) if side == 1 else tuple(root[::-1]))
            uvs.extend([(0.5, 0.0)] * m)
        objs.append(mesh_object(f'{name}{"" if side == 1 else "_r"}', verts, faces, mat, uvs=uvs))
    return objs


# wing planform
def x_le_w(s):
    return 27.4 + (s - HW) * 0.700


def x_te_w(s):
    return 45.0 + (s - HW) * (2.0 / (14.5 - HW)) if s <= 14.5 else 47.0 + (s - 14.5) * 0.386


def z_w(s):
    return 1.60 + (s - HW) * 0.098


TIP = 39.4


def wing_sec(s):
    c = x_te_w(s) - x_le_w(s)
    t = float(np.interp(s, [0, 4, 14.5, TIP], [0.14, 0.14, 0.108, 0.086]))
    tw = float(np.interp(s, [0, TIP], [1.5, -2.5]))
    return x_le_w(s), c, t, tw


def wing_lower_z(s, xfrac=0.4):
    x_le, c, t, tw = wing_sec(s)
    return z_w(s) - c * t * 0.48


# ----------------------------------------------------------------------------
# Engines: turned profiles
# ----------------------------------------------------------------------------
def revolve(name, prof, center, mat_for_seg, mats, nseg=112, tilt=0.0, close_axis=False):
    """prof: list of (s, r) along the axis (s backwards from the inlet).
    center: (x0, y, z) of the inlet's centre. mat_for_seg(k) -> material index."""
    prof = np.asarray(prof, float)
    phi = np.linspace(0, 2 * np.pi, nseg, endpoint=False)
    a = math.radians(tilt)
    verts = []
    for s, r in prof:
        for p in phi:
            x, y, z = s, r * math.sin(p), r * math.cos(p)
            # nose-down tilt about the inlet centre
            x, z = x * math.cos(a) - z * math.sin(a), x * math.sin(a) + z * math.cos(a)
            verts.append((center[0] + x, center[1] + y, center[2] + z))
    faces, fm = [], []
    for k in range(len(prof) - 1):
        for j in range(nseg):
            j2 = (j + 1) % nseg
            faces.append((k * nseg + j, k * nseg + j2, (k + 1) * nseg + j2, (k + 1) * nseg + j))
            fm.append(mat_for_seg(k))
    ob = mesh_object(name, verts, faces)
    for m in mats:
        ob.data.materials.append(m)
    ob.data.polygons.foreach_set('material_index', fm)
    return ob


def build_engine(tag, y, M):
    ay = abs(y)
    x_le = x_le_w(ay)
    z_low = wing_lower_z(ay)
    R = 1.76
    zc = z_w(ay) - 0.5 - R
    x0 = x_le - 5.2
    lip = [(1.10, 1.37), (0.55, 1.385), (0.20, 1.40), (0.06, 1.425), (0.0, 1.47), (0.02, 1.52), (0.10, 1.56), (0.30, 1.61)]
    outer = [(0.7, 1.67), (1.3, 1.725), (2.2, 1.76), (3.2, 1.745), (4.2, 1.67), (5.2, 1.53), (6.0, 1.38), (6.45, 1.29)]
    inner_back = [(6.5, 1.24), (6.2, 1.25), (5.0, 1.30), (3.0, 1.34), (1.10, 1.37)]
    prof = lip + outer + inner_back
    n_lip = len(lip)
    n_out = n_lip + len(outer)

    def mseg(k):
        if k < n_lip - 1 or k == n_lip - 1:
            return 1          # bare metal lip
        if k < n_out - 1:
            return 0          # painted cowl
        return 2              # inner duct / nozzle lining
    revolve(f'nacelle{tag}', prof, (x0, y, zc), mseg, [M['white'], M['lip'], M['duct']])
    core = [(5.9, 0.0), (5.9, 1.0), (6.4, 0.99), (7.2, 0.9), (8.1, 0.76), (8.85, 0.62)]
    revolve(f'core{tag}', core, (x0, y, zc), lambda k: 0 if k > 0 else 0, [M['core']])
    plug = [(8.6, 0.62), (8.85, 0.47), (9.3, 0.34), (9.7, 0.14), (9.85, 0.0)]
    revolve(f'plug{tag}', plug, (x0, y, zc), lambda k: 0, [M['plug']])
    # the fan face and the spinner
    fan = [(1.12, 1.38), (1.12, 0.46)]
    revolve(f'fan{tag}', fan, (x0, y, zc), lambda k: 0, [M['fan']], nseg=144)
    spin = [(1.10, 0.47), (0.88, 0.40), (0.66, 0.28), (0.50, 0.14), (0.42, 0.0)]
    revolve(f'spinner{tag}', spin, (x0, y, zc), lambda k: 0, [M['spinner']])
    # the pylon: a slender, rounded blade from the cowl up into the wing
    x_a, x_b = x0 + 1.4, x_le + 0.42 * (x_te_w(ay) - x_le)
    z_a, z_b = zc + R - 0.25, z_w(ay) + 0.1
    pylon(f'pylon{tag}', y, x_a, x_b, z_a, z_b, x0, M['white'])
    # its fairing under the wing, behind the engine
    ellipsoid(f'pylon_aft{tag}', (x0 + 7.2, y, z_low - 0.05), (3.6, 0.42, 0.55), M['white'], pitch=4)
    return x0, zc


def pylon(name, y, x_a, x_b, z_a, z_b, x0, mat):
    bm = bmesh.new()
    w = 0.36
    # side profile: the front edge leans forward over the inlet
    pts = [(x_a, z_a), (x_b + 1.0, z_a + 0.15), (x_b, z_b), (x_a + 2.4, z_b)]
    vs = []
    for sy in (-w, w):
        vs.append([bm.verts.new((px, y + sy, pz)) for px, pz in pts])
    bm.faces.new(vs[0][::-1])
    bm.faces.new(vs[1])
    for k in range(4):
        k2 = (k + 1) % 4
        bm.faces.new((vs[0][k], vs[0][k2], vs[1][k2], vs[1][k]))
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(mat)
    b = ob.modifiers.new('bevel', 'BEVEL')
    b.width, b.segments = 0.3, 5
    s = ob.modifiers.new('sub', 'SUBSURF')
    s.levels = s.render_levels = 2
    me.shade_smooth()
    return ob


def ellipsoid(name, c, r, mat, pitch=0.0, n=(48, 24), ex=2.0):
    uu = np.linspace(0, 2 * np.pi, n[0], endpoint=False)
    vv = np.linspace(0, np.pi, n[1] + 1)
    verts, faces = [], []
    a = math.radians(pitch)
    for v in vv[1:-1]:
        for u in uu:
            sx = math.cos(v)
            sy = math.sin(v) * math.cos(u)
            sz = math.sin(v) * math.sin(u)
            f = lambda q: math.copysign(abs(q) ** (2 / ex), q)
            x, y, z = r[0] * sx, r[1] * f(sy), r[2] * f(sz)
            x, z = x * math.cos(a) - z * math.sin(a), x * math.sin(a) + z * math.cos(a)
            verts.append((c[0] + x, c[1] + y, c[2] + z))
    nu, nv = n[0], n[1] - 1
    for i in range(nv - 1):
        for j in range(nu):
            j2 = (j + 1) % nu
            faces.append((i * nu + j, i * nu + j2, (i + 1) * nu + j2, (i + 1) * nu + j))
    p0 = len(verts)
    verts.append((c[0] - r[0] * math.cos(a), c[1], c[2] - r[0] * math.sin(a)))
    verts.append((c[0] + r[0] * math.cos(a), c[1], c[2] + r[0] * math.sin(a)))
    for j in range(nu):
        j2 = (j + 1) % nu
        faces.append((p0 + 1, j2, j))
        faces.append((p0, (nv - 1) * nu + j, (nv - 1) * nu + j2))
    return mesh_object(name, verts, faces, mat)


# ----------------------------------------------------------------------------
# The fuselage's markings: windows, doors and cockpit glass, as a texture
# ----------------------------------------------------------------------------
def rrect_sdf(px, pz, cx, cz, hw, hh, r):
    qx = np.abs(px - cx) - (hw - r)
    qz = np.abs(pz - cz) - (hh - r)
    return np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) + np.minimum(np.maximum(qx, qz), 0) - r


MAIN_DOORS = [10.4, 21.2, 33.4, 46.6, 57.6]
UPPER_DOORS = [17.6, 37.4, 51.6]
Z_MAIN, Z_UP = 3.45, 6.18


def fuselage_texture(W=8192, H=4096):
    """R: glass (windows), G: lines (doors and panel joints), B: the cockpit's
    glass (dark at night, when the cabin windows glow)."""
    glass = np.zeros((H, W), np.float32)
    lines = np.zeros((H, W), np.float32)
    cockpit = np.zeros((H, W), np.float32)
    rows = 256
    for r0 in range(0, H, rows):
        v = (np.arange(r0, min(H, r0 + rows)) + 0.5) / H
        u = (np.arange(W) + 0.5) / W
        U, V = np.meshgrid(u, v)
        P = fus_point(U * L, V * 2 * np.pi)
        x, y, z = P[..., 0], P[..., 1], P[..., 2]
        side = np.abs(y) > 0.35 * fus_profile(x)[2]
        aa = L / W * 0.9     # one texel, in metres along the fuselage
        g = np.zeros_like(x)
        ln = np.zeros_like(x)
        # cabin windows: two rows, a window every 0.533 m, none at the doors
        for zrow, x0, x1, doors in ((Z_MAIN, 8.4, 64.5, MAIN_DOORS), (Z_UP, 13.6, 57.2, UPPER_DOORS)):
            pitch = 0.533
            cx = x0 + np.round((x - x0) / pitch) * pitch
            d = rrect_sdf(x, z, cx, zrow, 0.135, 0.19, 0.12)
            ok = side & (x > x0) & (x < x1)
            for dx in doors:
                ok &= np.abs(cx - dx) > 0.8
            # the main deck has no windows over the wing box
            if zrow == Z_MAIN:
                ok &= ~((cx > 38.0) & (cx < 41.2))
            g = np.maximum(g, np.where(ok, np.clip(0.5 - d / aa, 0, 1), 0))
        # doors: an outline, and a window in each
        for doors, zrow in ((MAIN_DOORS, Z_MAIN), (UPPER_DOORS, Z_UP)):
            for dx in doors:
                zc = zrow - 0.45
                d = rrect_sdf(x, z, dx, zc, 0.54, 0.97, 0.18)
                ln = np.maximum(ln, np.where(side, np.clip(1 - np.abs(d) / 0.022, 0, 1), 0))
                dw = rrect_sdf(x, z, dx, zrow, 0.12, 0.17, 0.11)
                g = np.maximum(g, np.where(side, np.clip(0.5 - dw / aa, 0, 1), 0))
        # cockpit glass: two panes on each side of the nose, the windscreen
        # wrapping round the front
        cock = np.zeros_like(x)
        panes = [(1.50, 2.52, 4.62, 5.14, 4.70, 5.36), (2.66, 3.50, 4.72, 5.40, 4.78, 5.58), (3.64, 4.16, 4.80, 5.58, 4.84, 5.62)]
        for xa, xb, za0, za1, zb0, zb1 in panes:
            t = np.clip((x - xa) / (xb - xa), 0, 1)
            zlo = za0 + (zb0 - za0) * t
            zhi = za1 + (zb1 - za1) * t
            dx = np.maximum(xa - x, x - xb)
            dz = np.maximum(zlo - z, z - zhi)
            d = np.maximum(dx, dz) + 0.02
            inside = np.clip(0.5 - d / aa, 0, 1)
            if xa < 2:
                inside *= np.clip((np.abs(y) - 0.07) / aa + 0.5, 0, 1)   # the centre post
            cock = np.maximum(cock, inside * (y != 0))
        g = np.maximum(g, cock)
        # the skin's joints: the sections round the fuselage, the panels
        # between them, and the lap joints along it above and below each row
        # of windows; faint, as on a real airliner
        for jx in (6.6, 13.2, 19.4, 27.1, 33.8, 40.2, 48.3, 54.2, 60.6, 66.1):
            ln = np.maximum(ln, 0.5 * np.clip(1 - np.abs(x - jx) / 0.018, 0, 1))
        for jx in np.arange(4.4, 68.0, 2.2):
            ln = np.maximum(ln, 0.2 * np.clip(1 - np.abs(x - jx) / 0.015, 0, 1))
        for zj in (Z_MAIN - 0.66, Z_MAIN + 0.62, Z_UP - 0.64, Z_UP + 0.66):
            lap = np.clip(1 - np.abs(z - zj) / 0.02, 0, 1) * (x > 4.6) * (x < 66.0)
            ln = np.maximum(ln, np.where(side, 0.3 * lap, 0))
        glass[r0:r0 + rows] = g
        lines[r0:r0 + rows] = ln
        cockpit[r0:r0 + rows] = cock
    img = np.stack([glass, lines, cockpit, np.ones_like(glass)], -1)
    im = bpy.data.images.new('fuselage_marks', W, H, alpha=True, float_buffer=False)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(img.ravel())
    im.pack()
    return im


# ----------------------------------------------------------------------------
# Materials
# ----------------------------------------------------------------------------
def principled(name, color, rough, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.08
    return m


def mix_rgb(nt):
    n = nt.nodes.new('ShaderNodeMix')
    n.data_type = 'RGBA'
    fac = n.inputs[0]
    a = [i for i in n.inputs if i.name == 'A' and i.type == 'RGBA'][0]
    b = [i for i in n.inputs if i.name == 'B' and i.type == 'RGBA'][0]
    out = [o for o in n.outputs if o.type == 'RGBA'][0]
    return fac, a, b, out


def paint_with_marks(img):
    m = principled('fuselage', srgb('#f4f4f2'), 0.24, coat=0.7)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Cubic'
    uvn = nt.nodes.new('ShaderNodeUVMap')
    nt.links.new(uvn.outputs['UV'], tex.inputs['Vector'])
    sep = nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(tex.outputs['Color'], sep.inputs['Color'])
    # base colour: paint, darkened along the lines, dark glass in the windows
    lf, la, lb, lo = mix_rgb(nt)
    nt.links.new(varied(nt, srgb('#f4f4f2')), la)
    lb.default_value = srgb('#a9adb3')
    nt.links.new(sep.outputs['Green'], lf)
    gf, ga, gb, go = mix_rgb(nt)
    nt.links.new(lo, ga)
    gb.default_value = srgb('#232c3b')
    nt.links.new(sep.outputs['Red'], gf)
    nt.links.new(go, b.inputs['Base Color'])
    rough = nt.nodes.new('ShaderNodeMapRange')
    nt.links.new(varied_rough(nt, 0.24), rough.inputs['To Min'])
    rough.inputs['To Max'].default_value = 0.06
    nt.links.new(sep.outputs['Red'], rough.inputs['Value'])
    nt.links.new(rough.outputs['Result'], b.inputs['Roughness'])
    if NIGHT:
        # at night the cabin is lit: the windows glow warm (the cockpit's
        # glass stays dark)
        b.inputs['Emission Color'].default_value = srgb('#ffc77a')
        cab = nt.nodes.new('ShaderNodeMath')
        cab.operation = 'SUBTRACT'
        cab.use_clamp = True
        nt.links.new(sep.outputs['Red'], cab.inputs[0])
        nt.links.new(sep.outputs['Blue'], cab.inputs[1])
        em = nt.nodes.new('ShaderNodeMath')
        em.operation = 'MULTIPLY'
        em.inputs[1].default_value = 3.0
        nt.links.new(cab.outputs[0], em.inputs[0])
        nt.links.new(em.outputs[0], b.inputs['Emission Strength'])
    return m


def fan_material():
    m = principled('fan', srgb('#16181c'), 0.32, metal=0.85)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    # blades: a bump that turns with the angle round the axis
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    at = nt.nodes.new('ShaderNodeMath')
    at.operation = 'ARCTAN2'
    nt.links.new(sep.outputs['Y'], at.inputs[0])
    nt.links.new(sep.outputs['Z'], at.inputs[1])
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = 22
    nt.links.new(at.outputs[0], mul.inputs[0])
    sn = nt.nodes.new('ShaderNodeMath')
    sn.operation = 'SINE'
    nt.links.new(mul.outputs[0], sn.inputs[0])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.6
    nt.links.new(sn.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def materials(img):
    return {
        'paint': paint_with_marks(img),
        'white': principled('cowl', srgb('#f2f2f0'), 0.24, coat=0.7),
        'wing': principled('wing', srgb('#c9ced5'), 0.36, coat=0.25),
        'lip': principled('lip', srgb('#d4d6d9'), 0.28, metal=1.0),
        'duct': principled('duct', srgb('#3a3e45'), 0.55),
        'core': principled('core', srgb('#a9acb1'), 0.3, metal=1.0),
        'plug': principled('plug', srgb('#4b4d52'), 0.4, metal=1.0),
        'fan': fan_material(),
        'spinner': principled('spinner', srgb('#c9ccd1'), 0.22, metal=0.7),
        'fence': principled('fence', srgb('#f2f2f0'), 0.24, coat=0.7),
        'fairing': principled('fairing', srgb('#e2e3e4'), 0.3, coat=0.5),
    }


# ----------------------------------------------------------------------------
# Build
# ----------------------------------------------------------------------------
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    img = fuselage_texture(*( (4096, 2048) if PREVIEW else (8192, 4096) ))
    M = materials(img)
    parts = []
    parts.append(build_fuselage(M['paint']))
    # belly fairing under the wing box
    parts.append(ellipsoid('belly', (36.2, 0, 1.05), (16.2, 3.62, 1.5), M['fairing'], n=(96, 48), ex=2.6))
    # wings
    spans = np.concatenate([np.linspace(1.6, 6, 10), np.linspace(6.2, TIP, 90)])
    wing_mat = lined('wing_lined', '#b4bac2', 0.26, 0.5, surface_lines('wing', 56, spans), metal_edge='#c4c8cd')
    parts += lifting_surface('wing', spans, wing_sec, lambda x, s, h: (x, s, z_w(s) + h), wing_mat, camber=0.012)
    # wingtip fences
    for side in (1, -1):
        x_le, c, t, tw = wing_sec(TIP)
        zt = z_w(TIP)
        up = [(x_le - 0.15, zt), (x_le + 2.6, zt + 1.22), (x_le + c + 0.35, zt + 1.25), (x_le + c + 0.2, zt)]
        dn = [(x_le + 0.25, zt), (x_le + 2.7, zt - 1.05), (x_le + c + 0.05, zt - 1.0), (x_le + c, zt)]
        for k, poly in enumerate((up, dn)):
            bm = bmesh.new()
            w = 0.07
            vs = [[bm.verts.new((px, side * (TIP + dy), pz)) for px, pz in poly] for dy in (-w, w)]
            bm.faces.new(vs[0][::-1])
            bm.faces.new(vs[1])
            for i in range(4):
                i2 = (i + 1) % 4
                bm.faces.new((vs[0][i], vs[0][i2], vs[1][i2], vs[1][i]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            me = bpy.data.meshes.new('fence')
            bm.to_mesh(me)
            ob = bpy.data.objects.new(f'fence{side}{k}', me)
            bpy.context.collection.objects.link(ob)
            ob.data.materials.append(M['fence'])
            bv = ob.modifiers.new('bevel', 'BEVEL')
            bv.width, bv.segments = 0.06, 3
            me.shade_smooth()
    # tailplane
    def hsec(s):
        x_le = 58.4 + (s - 1.2) * 0.76
        c = float(np.interp(s, [1.2, 15.2], [9.3, 3.1]))
        return x_le, c, 0.10, 0.0
    hz = lambda s: 4.95 + (s - 1.2) * 0.07
    hspans = np.linspace(1.0, 15.2, 50)
    htail_mat = lined('htail_lined', '#b4bac2', 0.26, 0.5, surface_lines('htail', 56, hspans, 1024, 1024))
    parts += lifting_surface('htail', hspans, hsec, lambda x, s, h: (x, s, hz(s) + h), htail_mat)
    # fin
    def fsec(s):
        # a little fillet where it meets the fuselage
        fillet = 2.6 * math.exp(-(s - 6.6) / 0.9) if s < 9.5 else 0.0
        x_le = 54.4 + (s - 6.6) * 0.88 - fillet
        x_te = 68.4 + (s - 6.6) * 0.28
        return x_le, x_te - x_le, 0.095, 0.0
    fspans = np.concatenate([np.linspace(6.4, 9.5, 24), np.linspace(9.6, 21.0, 38)])
    fin_mat = lined('fin_lined', '#f2f2f0', 0.24, 0.7, surface_lines('fin', 56, fspans, 1024, 1024), line='#b3b7bd')
    parts += lifting_surface('fin', fspans, fsec, lambda x, s, h: (x, h, s), fin_mat, mirror=False)
    # engines
    engines = {}
    for tag, y in (('1', 25.8), ('2', 14.6), ('3', -14.6), ('4', -25.8)):
        engines[tag] = build_engine(tag, y, M)
    # flap track fairings
    for s in (9.2, 20.6, 31.4):
        for side in (1, -1):
            x_te = x_te_w(s)
            ellipsoid(f'ftf{side}{s}', (x_te - 0.6, side * s, wing_lower_z(s) - 0.16), (3.7, 0.3, 0.52), M['white'], pitch=3)
    for ob in bpy.context.scene.objects:
        if ob.type != 'MESH':
            continue
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(ob.data)
        bm.free()
        ob.data.shade_smooth()
    return M, engines


# ----------------------------------------------------------------------------
# Scene: the rig, the sky, the sun and the camera
# ----------------------------------------------------------------------------
def world_sky(night=False, V=None, sun=(1.0, 0.0, 0.0)):
    """The sky the plane sits in, seen only in its reflections and in the light
    it gives: navy overhead, gold on the horizon, and below it the sea of
    cloud, lit by the low sun, which lights the belly from underneath as
    real clouds do. Around the sun the sky and the clouds glow warm."""
    V = V or {}
    w = bpy.data.worlds.new('sky')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nrm = nt.nodes.new('ShaderNodeVectorMath')
    nrm.operation = 'NORMALIZE'
    nt.links.new(tc.outputs['Generated'], nrm.inputs[0])
    D = nrm.outputs['Vector']
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(D, sep.inputs['Vector'])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1
    mr.inputs['From Max'].default_value = 1
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    if night:
        stops = V.get('stops') or [(0.0, '#2a3a52'), (0.42, '#3d5170'), (0.5, '#4a6283'), (0.56, '#2a4060'), (0.75, '#122a44'), (1.0, '#081a2e')]
        cloud = V.get('cloud') or [(0.3, '#1a2840'), (0.7, '#5b7091')]
        glow_c, glow_k = '#a9bde0', 0.35
    else:
        # z = -1 (straight down, into the cloud) to z = 1 (overhead)
        stops = V.get('stops') or [(0.0, '#a9a3a4'), (0.40, '#d5c3b2'), (0.5, '#f4d8a8'), (0.53, '#ddb98e'), (0.58, '#99979f'),
                                   (0.66, '#5d6c88'), (0.78, '#2b4a70'), (1.0, '#17385b')]
        cloud = V.get('cloud') or [(0.3, '#9c97a3'), (0.7, '#f6e2c8')]
        glow_c, glow_k = '#ffc98a', V.get('glow', 1.4)
    cr = ramp.color_ramp
    cr.elements[0].position, cr.elements[0].color = stops[0][0], srgb(stops[0][1])
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], srgb(stops[-1][1])
    for p, c in stops[1:-1]:
        e = cr.elements.new(p)
        e.color = srgb(c)
    # the cloud tops: the direction carried down onto a floor, with a pattern
    neg = nt.nodes.new('ShaderNodeMath')
    neg.operation = 'MULTIPLY'
    neg.inputs[1].default_value = -1.0
    nt.links.new(sep.outputs['Z'], neg.inputs[0])
    mx = nt.nodes.new('ShaderNodeMath')
    mx.operation = 'MAXIMUM'
    mx.inputs[1].default_value = 0.03
    nt.links.new(neg.outputs[0], mx.inputs[0])
    inv = nt.nodes.new('ShaderNodeMath')
    inv.operation = 'DIVIDE'
    inv.inputs[0].default_value = 1.0
    nt.links.new(mx.outputs[0], inv.inputs[1])
    flo = nt.nodes.new('ShaderNodeVectorMath')
    flo.operation = 'SCALE'
    nt.links.new(D, flo.inputs[0])
    nt.links.new(inv.outputs[0], flo.inputs['Scale'])
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.1
    nz.inputs['Detail'].default_value = 7.0
    nz.inputs['Roughness'].default_value = 0.6
    nt.links.new(flo.outputs['Vector'], nz.inputs['Vector'])
    cramp = nt.nodes.new('ShaderNodeValToRGB')
    cc = cramp.color_ramp
    cc.elements[0].position, cc.elements[0].color = cloud[0][0], srgb(cloud[0][1])
    cc.elements[1].position, cc.elements[1].color = cloud[1][0], srgb(cloud[1][1])
    nt.links.new(nz.outputs['Fac'], cramp.inputs['Fac'])
    below = nt.nodes.new('ShaderNodeMapRange')
    below.inputs['From Min'].default_value = -0.015
    below.inputs['From Max'].default_value = -0.2
    below.inputs['To Max'].default_value = 0.85
    nt.links.new(sep.outputs['Z'], below.inputs['Value'])
    f, a, b, o = mix_rgb(nt)
    nt.links.new(below.outputs['Result'], f)
    nt.links.new(ramp.outputs['Color'], a)
    nt.links.new(cramp.outputs['Color'], b)
    # the glow round the sun (or the moon)
    dot = nt.nodes.new('ShaderNodeVectorMath')
    dot.operation = 'DOT_PRODUCT'
    nt.links.new(D, dot.inputs[0])
    dot.inputs[1].default_value = sun
    gm = nt.nodes.new('ShaderNodeMapRange')
    gm.inputs['From Min'].default_value = 0.55
    gm.inputs['From Max'].default_value = 1.0
    nt.links.new(dot.outputs['Value'], gm.inputs['Value'])
    pw = nt.nodes.new('ShaderNodeMath')
    pw.operation = 'POWER'
    pw.inputs[1].default_value = 2.2
    nt.links.new(gm.outputs['Result'], pw.inputs[0])
    gk = nt.nodes.new('ShaderNodeMath')
    gk.operation = 'MULTIPLY'
    gk.inputs[1].default_value = glow_k
    nt.links.new(pw.outputs[0], gk.inputs[0])
    f2, a2, b2, o2 = mix_rgb(nt)
    f2.node.blend_type = 'ADD'
    nt.links.new(gk.outputs[0], f2)
    nt.links.new(o, a2)
    b2.default_value = srgb(glow_c)
    nt.links.new(o2, bg.inputs['Color'])
    bg.inputs['Strength'].default_value = V.get('env', 0.55 if night else 1.0)


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def setup(night=False):
    scn = bpy.context.scene
    rig = bpy.data.objects.new('rig', None)
    scn.collection.objects.link(rig)
    for ob in list(scn.objects):
        if ob.type == 'MESH':
            ob.parent = rig
    # centre the model on the wing so it turns about it
    centre = Vector((37.0, 0, 3.0))
    for ob in scn.objects:
        if ob.parent == rig:
            ob.location -= centre
    # heading: to the right and a little towards the camera, climbing,
    # banked a touch
    V = {
        # seen from a little above, as from a camera ship flying alongside;
        # by day the low sun is behind the plane and to the right, so its
        # crown catches the light and its near side is in soft shade, lit
        # from below by the clouds; by night the moon is high on the right
        'hero': dict(alpha=20, pitch=6, bank=-4, elev=12, dist=205, lens=85, sun_az=0, sun_el=32, sun_e=8, env=0.5, exp=0.55)
        if not NIGHT else dict(alpha=20, pitch=6, bank=-4, elev=12, dist=205, lens=85, sun_az=-10, sun_el=40, sun_e=2.2, env=0.7, exp=0.3),
        'side': dict(alpha=6, pitch=6, bank=-3, elev=-6, dist=210, lens=85, sun_az=-25, sun_el=10),
        'front': dict(alpha=40, pitch=7, bank=-8, elev=-10, dist=200, lens=85, sun_az=-15, sun_el=9),
    }[VIEW]
    for arg in sys.argv:
        if arg.startswith('--cfg='):
            V.update(json.loads(arg[6:]))
    a = V['alpha']
    rig.rotation_mode = 'XYZ'
    rig.rotation_euler = Euler((math.radians(V['bank']), math.radians(V['pitch']), math.radians(180 - a)), 'XYZ')
    # the camera: on the -y side looking +y (screen right is +x), below
    cam_data = bpy.data.cameras.new('cam')
    cam_data.lens = V['lens']
    cam = bpy.data.objects.new('cam', cam_data)
    scn.collection.objects.link(cam)
    e = math.radians(V['elev'])
    cam.location = Vector((0, -V['dist'] * math.cos(e), V['dist'] * math.sin(e)))
    look_at(cam, (0, 0, 0))
    scn.camera = cam
    # the sun: low, ahead of the plane and to the right of the picture,
    # a little towards the camera
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.angle = math.radians(1.2)
    if night:
        sun.color = srgb(V.get('sun_c', '#c4d6f5'))[:3]
        sun.energy = V.get('sun_e', 1.4)
    else:
        sun.color = srgb(V.get('sun_c', '#ffdcae'))[:3]
        sun.energy = V.get('sun_e', 5.5)
    so = bpy.data.objects.new('sun', sun)
    scn.collection.objects.link(so)
    az, el = math.radians(V['sun_az']), math.radians(V['sun_el'])
    # direction the light travels: from +x (right), from -y side by az
    src = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
    so.rotation_euler = (-src).to_track_quat('-Z', 'Y').to_euler()
    world_sky(night, V, tuple(src))
    VIEW_CFG.update(V)
    return rig, cam


def project_bbox(cam):
    scn = bpy.context.scene
    dg = bpy.context.evaluated_depsgraph_get()
    xs, ys = [], []
    for ob in scn.objects:
        if ob.type != 'MESH':
            continue
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        mw = ev.matrix_world
        co = np.empty(len(me.vertices) * 3)
        me.vertices.foreach_get('co', co)
        co = co.reshape(-1, 3)
        step = max(1, len(co) // 4000)
        for v in co[::step]:
            p = world_to_camera_view(scn, cam, mw @ Vector(v))
            xs.append(p.x)
            ys.append(p.y)
        ev.to_mesh_clear()
    return min(xs), max(xs), min(ys), max(ys)


def model_point(rig, p):
    centre = Vector((37.0, 0, 3.0))
    return rig.matrix_world @ (Vector(p) - centre)


def main():
    M, engines = build()
    rig, cam = setup(NIGHT)
    scn = bpy.context.scene
    bpy.context.view_layer.update()
    scn.render.engine = 'CYCLES'
    scn.cycles.device = 'CPU'
    scn.cycles.samples = int(next((a.split('=')[1] for a in sys.argv if a.startswith('--spp=')), 24 if PREVIEW else 160))
    scn.cycles.use_adaptive_sampling = True
    scn.cycles.use_denoising = True
    scn.render.film_transparent = True
    scn.view_settings.view_transform = 'AgX'
    for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
        try:
            scn.view_settings.look = look
            break
        except TypeError:
            pass
    scn.view_settings.exposure = float(next((a.split('=')[1] for a in sys.argv if a.startswith('--exp=')), VIEW_CFG.get('exp', 0.0)))
    W = int(next((a.split('=')[1] for a in sys.argv if a.startswith('--w=')), 1000 if PREVIEW else 3200))
    scn.render.resolution_x = W
    scn.render.resolution_y = int(W * 0.5)
    scn.render.resolution_percentage = 100
    # frame the plane: fit the lens to its outline, centre it, then crop the
    # picture's height to it (a 3% margin all round)
    scn.render.resolution_y = W
    cam.data.sensor_fit = 'HORIZONTAL'
    x0, x1, y0, y1 = project_bbox(cam)
    cam.data.lens /= (x1 - x0) * 1.06
    bpy.context.view_layer.update()
    x0, x1, y0, y1 = project_bbox(cam)
    cam.data.shift_x += (x0 + x1 - 1) / 2
    cam.data.shift_y += (y0 + y1 - 1) / 2
    bpy.context.view_layer.update()
    x0, x1, y0, y1 = project_bbox(cam)
    # a narrow margin above and below, so on a phone the plane takes no more
    # height than it needs
    scn.render.resolution_y = int(round(W * (y1 - y0) + W * 0.025 * (x1 - x0)))
    bpy.context.view_layer.update()
    NAME = next((a.split('=')[1] for a in sys.argv if a.startswith('--name=')), 'a380-night' if NIGHT else 'a380')
    scn.render.filepath = str(OUT / (NAME + '.png'))
    scn.render.image_settings.file_format = 'PNG'
    scn.render.image_settings.color_mode = 'RGBA'
    scn.render.image_settings.color_depth = '16'

    # where the lights are, as percentages of the picture
    def at(p):
        v = world_to_camera_view(scn, cam, model_point(rig, p))
        return [round(v.x * 100, 2), round((1 - v.y) * 100, 2)]
    x_le, c, t, tw = wing_sec(TIP)
    tip_x = x_le + 0.7 * c
    lights = {
        'starboard': at((tip_x, TIP + 0.1, z_w(TIP) + 0.05)),   # the near tip, green
        'port': at((tip_x, -TIP - 0.1, z_w(TIP) + 0.05)),       # the far tip, red
        'beacon': at((31.0, 0, TOP + 0.1)),     # on the crown: the view is from a little above
        'tail': at((L + 0.3, 0, 5.6)),
    }
    if '--lights-only' not in sys.argv:
        bpy.ops.render.render(write_still=True)
    info = {'width': scn.render.resolution_x, 'height': scn.render.resolution_y, 'lights': lights}
    (OUT / (NAME + '.json')).write_text(json.dumps(info, indent=2))
    print('WROTE', scn.render.filepath, info)


def export(name):
    """The page's sizes: resized with the colour premultiplied by alpha, so the
    outline keeps no dark or light fringe, and saved as WebP with alpha."""
    from PIL import Image
    im = Image.open(OUT / f'{name}.png').convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255
    pre = np.concatenate([a[..., :3] * a[..., 3:], a[..., 3:]], -1)
    for w in WIDTHS:
        h = round(im.height * w / im.width)
        ch = [np.asarray(Image.fromarray(pre[..., k]).resize((w, h), Image.LANCZOS)) for k in range(4)]
        r = np.clip(np.stack(ch, -1), 0, 1)
        rgb = np.where(r[..., 3:] > 1e-4, r[..., :3] / np.maximum(r[..., 3:], 1e-4), 0)
        out = np.concatenate([np.clip(rgb, 0, 1), r[..., 3:]], -1)
        Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(
            ROOT / f'public/images/{name}-{w}.webp', quality=84, method=6, alpha_quality=90)
    if name == 'a380':
        info = json.loads((OUT / f'{name}.json').read_text())
        data = {
            'width': info['width'], 'height': info['height'], 'widths': WIDTHS,
            'lights': {k: info['lights'][k] for k in ('starboard', 'port', 'beacon')},
            'made': 'A 3D model of an Airbus A380-800 in plain white, rendered by scripts/a380/make-a380.py',
        }
        (ROOT / 'src/data/a380.json').write_text(json.dumps(data, indent=2) + '\n')


if '--export-only' not in sys.argv:
    main()       # with --lights-only: the framing and the lights, no render
if not PREVIEW:
    export('a380-night' if NIGHT else 'a380')
