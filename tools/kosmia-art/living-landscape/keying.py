# The magenta key for painted icons and still lifes: thin gold, leaves and rays keep their own colour.
import numpy as np
from scipy import ndimage as nd
def keyed(p):
    p = p.astype(np.float32); m = np.minimum(p[..., 0], p[..., 2]) - p[..., 1]; core = m > 150; K = np.median(p[core], axis=0); mk = min(K[0], K[2]) - K[1]
    far = 1 - np.clip((m - 40) / (mk - 70), 0, 1)          # well inside a shape: lilac and blue are paint
    near = 1 - np.clip((m + 32) / (mk + 32 - 24), 0, 1)     # beside the placeholder: gold, sage and ivory hold less red and blue than green, so more of what is seen is placeholder
    dist = nd.distance_transform_edt(m < 70); w = np.clip((dist - 2.2) / 2, 0, 1); w[m >= 70] = 0
    a = near * (1 - w) + far * w
    c = np.clip((p - (1 - a[..., None]) * K) / np.maximum(a, .06)[..., None], 0, 255)
    sp = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; t = (w < 1) & (sp > 0); c[..., 0][t] -= sp[t] * .5; c[..., 2][t] -= sp[t]
    lim = np.where(c[..., 2] > c[..., 0], (c[..., 0] + c[..., 2]) / 2 + 2, c[..., 0] + 14); t = (w < 1) & (c[..., 1] > lim); c[..., 1][t] = lim[t]   # and no green edge on crystal or water
    a = np.clip((a - .06) / .86, 0, 1); return c, a
