# Cuts the painted icon sheets (3 columns by 4 rows on flat magenta) into single transparent icons.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
O = sys.argv[1] if len(sys.argv) > 1 else 'out/i/'
NAMES = {
 'zodiac': ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'],
 'planets': ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'rising', 'star'],
 'ui1': ['today', 'cosmos', 'oracle', 'journey', 'kassandra', 'profile', 'lily', 'compass', 'evening', 'lantern', 'wheel', 'orbit'],
 'ui2': ['almanac', 'moons', 'rings', 'cards', 'journal', 'mirror', 'key', 'bell', 'gem', 'scroll', 'casket', 'feather'],
}
SIZE = {'zodiac': 320, 'planets': 320, 'ui1': 176, 'ui2': 176}
import keying
def cut(sheet):
    c, a = keying.keyed(np.asarray(Image.open(f'raw/{sheet}.png').convert('RGB'))); h, w = a.shape
    lb, n = nd.label(a > .25); cw, ch = w / 3, h / 4; S = SIZE[sheet]
    for i, name in enumerate(NAMES[sheet]):
        r, q = divmod(i, 3); ids = [j + 1 for j, cm in enumerate(nd.center_of_mass(a > .25, lb, range(1, n + 1))) if int(cm[1] // cw) == q and int(cm[0] // ch) == r and (lb == j + 1).sum() > 30]
        mask = np.isin(lb, ids); ys, xs = np.where(nd.binary_dilation(mask, iterations=3) & (a > 0))
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        own = nd.binary_dilation(mask, iterations=4)
        aa = np.where(own, a, 0)[y0:y1, x0:x1]; cc = c[y0:y1, x0:x1]
        side = max(y1 - y0, x1 - x0) + 8; im = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        im.paste(Image.fromarray(np.dstack([cc, aa * 255]).astype(np.uint8), 'RGBA'), ((side - (x1 - x0)) // 2, (side - (y1 - y0)) // 2))
        im = im.resize((S, S), Image.LANCZOS); f = f'{O}{name}.webp'; im.save(f, quality=90, method=6)
        print(f'{sheet:8}{name:12}{x1 - x0:4}x{y1 - y0:<4}{len(ids):3} parts {os.path.getsize(f) // 1024:3} KB')
for s in NAMES: cut(s)
b = Image.open('raw/back.png').convert('RGB'); b = b.crop((6, 9, 1018, 1527)).resize((480, 720), Image.LANCZOS); b.save(O + 'back.webp', quality=86, method=6); print('back', os.path.getsize(O + 'back.webp') // 1024, 'KB')
# a contact sheet on day glass and on night glass, to look at the edges
import glob
fs = [O + n + '.webp' for s in NAMES for n in NAMES[s]]
for bg, tag in (((236, 230, 216), 'day'), ((24, 44, 64), 'night')):
    S = Image.new('RGB', (12 * 150, 4 * 150), bg)
    for i, f in enumerate(fs):
        im = Image.open(f).resize((130, 130), Image.LANCZOS); S.paste(im, (i % 12 * 150 + 10, i // 12 * 150 + 10), im)
        sm = im.resize((30, 30), Image.LANCZOS); S.paste(sm, (i % 12 * 150 + 112, i // 12 * 150 + 112), sm)
    S.save(f'out/_contact-{tag}.png')
