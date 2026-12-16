# Archivo, trimmed to what this site uses, so the page's one font arrives
# sooner on a slow phone connection (it is fetched before the first paint).
# This writes two files from @fontsource-variable/archivo's Latin files:
#
# src/assets/fonts/archivo-kc.woff2, the upright (about 88 KB as a file of
# about 33 KB):
#   - weights 400 to 720 and widths 76% to 100% (the full font goes from 100
#     to 900 and 62% to 125%; every page was checked for what it uses: 400,
#     500, 600, 650, 700 and 720, at 76%, 88% and 100%);
#   - the characters below: basic Latin, and the few others the pages use or
#     a visitor is likely to type.
#
# src/assets/fonts/archivo-kc-italic.woff2, the italic, used only for the
# gold half of the client's slogan, "Cleared For Takeoff" (the home page's
# headline and the sign-off at the top of every footer): one weight (720)
# at full width, the same characters (about 100 KB as a file of about 10 KB).
#
# global.css declares both after @fontsource's faces, for these characters
# only, so any other character still shows in Archivo: the browser then
# fetches @fontsource's full file for it. A weight or width outside AXES would
# show as the nearest one, so widen AXES before a page uses one.
# Run it again after updating @fontsource-variable/archivo, or when the pages
# start using a new weight, width or character (needs Python with fontTools
# and brotli):
#   python scripts/make-archivo.py
# Archivo is under the SIL Open Font License, with no reserved font name;
# its licence travels with the files as archivo-kc-LICENSE.txt.
import pathlib
import shutil
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

root = pathlib.Path(__file__).resolve().parent.parent
pkg = root / 'node_modules/@fontsource-variable/archivo'
fonts = root / 'src/assets/fonts'

# Basic Latin, the no-break space, and: © · × é ‘ ’ “ ” – — … • € £ ₹ °
# Keep in step with the unicode-range of the @font-face rules in global.css.
CHARS = list(range(0x20, 0x7F)) + [
    0xA0, 0xA9, 0xB7, 0xD7, 0xE9, 0x2018, 0x2019, 0x201C, 0x201D,
    0x2013, 0x2014, 0x2026, 0x2022, 0x20AC, 0xA3, 0x20B9, 0xB0,
]

CUTS = [
    ('archivo-latin-wdth-normal.woff2', 'archivo-kc.woff2', {'wght': (400, 720), 'wdth': (76, 100)}),
    ('archivo-latin-wdth-italic.woff2', 'archivo-kc-italic.woff2', {'wght': 720, 'wdth': 100}),
]

for source, name, axes in CUTS:
    out = fonts / name
    font = TTFont(pkg / 'files' / source)
    font = instancer.instantiateVariableFont(font, axes)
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
    print(f'{out.relative_to(root)}: {out.stat().st_size:,} bytes')

shutil.copyfile(pkg / 'LICENSE', fonts / 'archivo-kc-LICENSE.txt')
