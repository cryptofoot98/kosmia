# Cuts the painted still lifes, ornaments and dial of the windows from their flat magenta. python cut2.py [out folder]
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
O = sys.argv[1] if len(sys.argv) > 1 else 'out/v/'
import keying
def keyed(sheet): return keying.keyed(np.asarray(Image.open(f'raw/{sheet}.png').convert('RGB')))
def save(c, a, mask, name, width, q=86, square=False):
    ys, xs = np.where(mask & (a > 0)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    im = Image.fromarray(np.dstack([c[y0:y1, x0:x1], np.where(mask, a, 0)[y0:y1, x0:x1] * 255]).astype(np.uint8), 'RGBA'); w0 = im.size
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS); im.save(O + name + '.webp', quality=q, method=6); print(f'{name:10}', w0, '->', im.size, os.path.getsize(O + name + '.webp') // 1024, 'KB')
def groups(a, pick):
    lb, n = nd.label(a > .2); cm = nd.center_of_mass(a > .2, lb, range(1, n + 1)); sz = nd.sum(a > .2, lb, range(1, n + 1)); big = [i for i in range(n) if sz[i] > 3000]; out = {}
    for i in range(n):
        if sz[i] < 6: continue
        # a loose petal or a moth belongs to the still life nearest to it
        k = pick(*(cm[i] if sz[i] > 3000 else cm[min(big, key=lambda j: gap(lb, i, j, cm))])); out.setdefault(k, []).append(i + 1)
    return {k: nd.binary_dilation(np.isin(lb, v), iterations=3) for k, v in out.items()}
def gap(lb, i, j, cm):
    return BOX[j][0].start - cm[i][0] if cm[i][0] < BOX[j][0].start else max(0, cm[i][0] - BOX[j][0].stop) + (max(0, BOX[j][1].start - cm[i][1]) + max(0, cm[i][1] - BOX[j][1].stop))
NAMES = {'va': ['day', 'cosmos', 'oracle'], 'vb': ['path', 'seer', 'moon'], 'vc': ['mirror', 'journal', 'almanac'], 'vd': ['meeting', 'treasure', 'lantern']}
for s, names in NAMES.items():
    c, a = keyed(s); BOX = nd.find_objects(nd.label(a > .2)[0]); g = groups(a, lambda y, x: int(y // 512))
    for i, n in enumerate(names): save(c, a, g[i], n, 760)
c, a = keyed('orn'); BOX = nd.find_objects(nd.label(a > .2)[0]); g = groups(a, lambda y, x: 'rule' if y < 250 else 'olive' if y < 480 else ('corner' if x < 560 else 'seal') if y < 1080 else 'garland')
save(c, a, g['rule'], 'rule', 640); save(c, a, g['olive'], 'olive', 640); save(c, a, g['corner'], 'corner', 200); save(c, a, g['seal'], 'seal', 150); save(c, a, g['garland'], 'garland', 720)
c, a = keyed('ring'); save(c, a, np.ones_like(a, bool), 'ring', 720)
ns = [n for v in NAMES.values() for n in v] + ['rule', 'olive', 'corner', 'seal', 'garland', 'ring']
for bg, tag in (((228, 218, 196), 'day'), ((26, 46, 68), 'night')):
    S = Image.new('RGB', (6 * 390, 3 * 260), bg)
    for i, n in enumerate(ns):
        im = Image.open(O + n + '.webp'); im.thumbnail((370, 245), Image.LANCZOS); S.paste(im, (i % 6 * 390 + 10, i // 6 * 260 + 6), im)
    S.save(f'_cv-{tag}.png')
