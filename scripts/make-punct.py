# Plus Jakarta Sans sets its comma, full stop, colon and semicolon well clear of
# the letter before them, which shows as a gap in big headlines ("Nairobi ,").
# This writes src/assets/fonts/kc-punct.woff2: just those four marks from the
# variable font, moved 0.08 em to the left. global.css loads it with a
# unicode-range in front of Plus Jakarta Sans, so only these marks change.
# Run once (needs Python with fontTools and brotli):
#   python scripts/make-punct.py
# Plus Jakarta Sans is under the SIL Open Font License; the modified file is
# renamed "KC Punct" as the license asks.
import pathlib
from fontTools.ttLib import TTFont
from fontTools import subset

root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'
out = root / 'src/assets/fonts/kc-punct.woff2'
MARKS = ',.:;'
SHIFT = 0.08  # em

f = TTFont(src)
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = []
opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]
opts.notdef_outline = False
sub = subset.Subsetter(opts)
sub.populate(unicodes=[ord(c) for c in MARKS])
sub.subset(f)

d = round(SHIFT * f['head'].unitsPerEm)
glyf, hmtx = f['glyf'], f['hmtx']
names = {f.getBestCmap()[ord(c)] for c in MARKS}
# Move every simple outline left; composites (the colon and semicolon are built
# from the stop and comma) move with them. Narrow every advance by the same.
for name in names | {c.glyphName for n in names if glyf[n].isComposite() for c in glyf[n].components}:
    g = glyf[name]
    if not g.isComposite() and g.numberOfContours > 0:
        g.coordinates.translate((-d, 0))
for name in hmtx.metrics:
    if name in names or any(name == c.glyphName for n in names if glyf[n].isComposite() for c in glyf[n].components):
        adv, lsb = hmtx[name]
        hmtx[name] = (adv - d, lsb - d)
for rec in f['name'].names:
    if rec.nameID in (1, 4, 16):
        rec.string = 'KC Punct'
    elif rec.nameID == 6:
        rec.string = 'KCPunct-Regular'
f.save(out)
print(f'wrote {out.relative_to(root)} ({out.stat().st_size} bytes), shift {d} units')
