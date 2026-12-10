# Archivo, trimmed to what this site uses, so the page's one font arrives
# sooner on a slow phone connection (it is fetched before the first paint).
# This writes src/assets/fonts/archivo-kc.woff2 from @fontsource-variable/
# archivo's Latin file (about 88 KB) as a file of about 33 KB:
#   - weights 400 to 720 and widths 76% to 100% (the full font goes from 100
#     to 900 and 62% to 125%; every page was checked for what it uses: 400,
#     500, 600, 650, 700 and 720, at 76%, 88% and 100%);
#   - the characters below: basic Latin, and the few others the pages use or
#     a visitor is likely to type.
# global.css declares it after @fontsource's faces, for these characters
# only, so any other character still shows in Archivo: the browser then
# fetches @fontsource's full file for it. A weight or width outside AXES would
# show as the nearest one, so widen AXES before a page uses one.
# Run it again after updating @fontsource-variable/archivo, or when the pages
# start using a new weight, width or character (needs Python with fontTools
# and brotli):
#   python scripts/make-archivo.py
# Archivo is under the SIL Open Font License, with no reserved font name;
# its licence travels with the file as archivo-kc-LICENSE.txt.
import pathlib
import shutil
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

root = pathlib.Path(__file__).resolve().parent.parent
pkg = root / 'node_modules/@fontsource-variable/archivo'
out = root / 'src/assets/fonts/archivo-kc.woff2'

AXES = {'wght': (400, 720), 'wdth': (76, 100)}
# Basic Latin, the no-break space, and: © · × é ‘ ’ “ ” – — … • € £ ₹ °
# Keep in step with the unicode-range of the @font-face in global.css.
CHARS = list(range(0x20, 0x7F)) + [
    0xA0, 0xA9, 0xB7, 0xD7, 0xE9, 0x2018, 0x2019, 0x201C, 0x201D,
    0x2013, 0x2014, 0x2026, 0x2022, 0x20AC, 0xA3, 0x20B9, 0xB0,
]

font = TTFont(pkg / 'files/archivo-latin-wdth-normal.woff2')
font = instancer.instantiateVariableFont(font, AXES)
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']  # kerning, tabular figures and the rest, as they were
opts.name_IDs = ['*']
opts.notdef_outline = True
sub = subset.Subsetter(opts)
sub.populate(unicodes=CHARS)
sub.subset(font)
font.flavor = 'woff2'
font.save(out)
shutil.copyfile(pkg / 'LICENSE', out.with_name('archivo-kc-LICENSE.txt'))
print(f'{out.relative_to(root)}: {out.stat().st_size:,} bytes')
