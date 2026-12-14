# one tone for every Ritual page: the paper calmed toward Sacred Ivory, the gold kept antique, never orange
import numpy as np
from skimage import color
def tone(rgb,paper=1.0):
    """rgb: HxWx3 floats 0..1 -> same shape. Lowers the chroma of the warm band (paper most, gold less) and lifts the paper a little."""
    lab=color.rgb2lab(rgb);L,a,b=lab[...,0],lab[...,1],lab[...,2]
    C=np.hypot(a,b);h=np.degrees(np.arctan2(b,a))
    warm=np.clip(1-np.abs(h-72)/40,0,1)              # yellow-orange band, centred on parchment hue
    hi=np.clip((L-62)/24,0,1)                         # paper is light; gold lines are darker
    k=1-warm*(0.12+0.40*hi*paper)                     # paper keeps ~48% of its chroma, gold ~78%
    # pull the hue of the paper a little away from orange, toward ivory yellow
    h2=h+warm*hi*np.clip(80-h,-8,8)*0.6
    C2=C*k;a2=C2*np.cos(np.radians(h2));b2=C2*np.sin(np.radians(h2))
    L2=L+hi*warm*1.5
    return np.clip(color.lab2rgb(np.stack([L2,a2,b2],-1)),0,1)
def vignette(rgb,alpha=None,top=0,strength=0.10):
    """darker toward the edges like old parchment: sides most, bottom a little; warm tint at the edges"""
    H,W=rgb.shape[:2];y,x=np.mgrid[0:H,0:W].astype(float)
    dx=np.minimum(x,W-1-x)/W;dy=np.minimum(y-top,H-1-y)/W
    d=np.minimum(dx,dy*1.1)
    e=np.clip(1-d/0.30,0,1)**1.8                       # 0 in the middle, 1 at the very edge
    c=np.clip(1-np.hypot((x-W/2)/W,(y-H*.45)/H)*1.2,0,1)*0.025  # a breath of light in the middle
    f=np.stack([1-strength*e+c,1-strength*1.25*e+c,1-strength*1.7*e+c],-1)
    return np.clip(rgb*f,0,1)
