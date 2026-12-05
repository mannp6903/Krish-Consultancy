# Outline text into SVG paths, so the logo files need no web font.
# usage: outline.py FONT "TEXT" CAP_HEIGHT TRACKING_EM [axis=value ...]  -> JSON on stdout
# Coordinates: SVG units, y down, cap top at y=0, baseline at y=CAP. Each glyph's
# box is its ink bounds [left, top, right, bottom] in the same units.
import sys, json, io
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

font_path, text, cap, track = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
axes = dict((k, float(v)) for k, v in (a.split('=') for a in sys.argv[5:]))
f = TTFont(font_path)
if 'fvar' in f:
    f = instantiateVariableFont(f, axes, inplace=False)
buf = io.BytesIO(); f.flavor = None; f.save(buf)
upm = f['head'].unitsPerEm
capH = getattr(f['OS/2'], 'sCapHeight', 0) or upm * 0.7
s = cap / capH
hbf = hb.Font(hb.Face(buf.getvalue()))
b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
hb.shape(hbf, b, {'kern': True, 'liga': False})
gs = f.getGlyphSet(); order = f.getGlyphOrder()
num = lambda n: ('%.2f' % n).rstrip('0').rstrip('.')
glyphs = []; x = 0.0; n = len(b.glyph_infos); allpen = SVGPathPen(gs, ntos=num)
L, R = None, None
for i, (info, pos) in enumerate(zip(b.glyph_infos, b.glyph_positions)):
    name = order[info.codepoint]; g = gs[name]
    m = (s, 0, 0, -s, (x + pos.x_offset) * s, cap)
    pen = SVGPathPen(gs, ntos=num); g.draw(TransformPen(pen, m)); g.draw(TransformPen(allpen, m))
    bp = BoundsPen(gs); g.draw(bp); box = None
    if bp.bounds:
        gl, gr = (x + pos.x_offset + bp.bounds[0]) * s, (x + pos.x_offset + bp.bounds[2]) * s
        L = gl if L is None else min(L, gl); R = gr if R is None else max(R, gr)
        box = [round(gl, 2), round(cap - bp.bounds[3] * s, 2), round(gr, 2), round(cap - bp.bounds[1] * s, 2)]
    glyphs.append({'ch': text[info.cluster], 'x': round(x * s, 3), 'adv': round(g.width * s, 3), 'd': pen.getCommands(), 'box': box})
    x += pos.x_advance + (track * upm if i < n - 1 else 0)
print(json.dumps({'d': allpen.getCommands(), 'glyphs': glyphs, 'width': round(x * s, 3), 'inkLeft': round(L, 3), 'inkRight': round(R, 3), 'em': round(upm * s, 4), 'scale': s}))
