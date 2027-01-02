# Matches a page painting's paper to the Ritual parchment: pale ivory across the middle, softly toasted at the two edges.
# The painting's own paper colour is read column by column and exchanged for Ritual's; scenes, blues, saturated golds and
# the closing landscape keep their colours. Usage: grade(in,out,yw=[(y,weight),...],holes=[(x0,y0,x1,y1),...])
from PIL import Image,ImageFilter
import numpy as np
RIT=[(0,(210,158,93)),(8,(216,166,101)),(20,(232,202,159)),(40,(242,219,186)),(80,(247,227,196)),(195,(247,230,201))]  # css px from a side edge at 390 wide
def ss(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def target(W):
    d=np.minimum(np.arange(W),W-1-np.arange(W))*390.0/W
    xs=[p[0] for p in RIT];return np.stack([np.interp(d,xs,[p[1][c] for p in RIT]) for c in range(3)],1)
def grade(src,dst,yw=None,holes=(),q=None):
    im=Image.open(src).convert('RGB');a=np.asarray(im).astype(np.float32);H,W,_=a.shape
    R,G,B=a[...,0],a[...,1],a[...,2]
    lum=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)
    gy,gx=np.gradient(lum);flat=np.hypot(gx,gy)<2.2
    yv=np.ones(H,np.float32) if not yw else np.interp(np.arange(H),[p[0] for p in yw],[p[1] for p in yw]).astype(np.float32)
    sp=np.repeat(yv[:,None],W,1)
    for (x0,y0,x1,y1) in holes:
        m=Image.new('L',(W,H),0);m.paste(255,(x0,y0,x1,y1));m=np.asarray(m.filter(ImageFilter.GaussianBlur(28))).astype(np.float32)/255;sp=sp*(1-m)
    paper=flat&(R>165)&(R>=G-2)&(G>=B)&(R-B>22)&(R-B<165)&(sp>.6)
    P=np.zeros((W,3),np.float32);ok=np.zeros(W,bool)
    for x in range(W):
        c=a[:,x][paper[:,x]]
        if len(c)>60:P[x]=np.median(c,0);ok[x]=True
    xs=np.arange(W)
    for c in range(3):
        P[:,c]=np.interp(xs,xs[ok],P[ok,c]);k=np.exp(-.5*(np.arange(-30,31)/10.0)**2);k/=k.sum()
        P[:,c]=np.convolve(np.pad(P[:,c],30,'edge'),k,'valid')
    T=target(W);Gn=np.clip(T/P,.9,2.2)
    sat=(R-B)/np.maximum(R,1);satP=((P[:,0]-P[:,2])/P[:,0])[None,:]
    w=sp*ss(R-B,2,26)*(1-ss(sat-satP,.13,.30))*ss(lum,70,130)
    out=a*(1+w[...,None]*(Gn[None,:,:]-1))
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(dst)
    return P[[10,45,90,W//2]].astype(int).tolist()
if __name__=='__main__':
    J={'dreams':('g5/dreams3.png',[(0,1),(1600,1),(1770,0)],[]),
       'sync':('g5/sync-b.png',None,[]),
       'tarot':('g5/tarot.png',[(0,1),(1560,1),(1730,0)],[]),
       'kassandra':('g5/kassandra.png',[(0,0),(800,0),(960,1),(1330,1),(1500,0)],[]),
       'herbal':('g7/herbal.png',[(0,1),(1650,1),(1790,0)],[]),
       'crystals':('g7/crystals.png',[(0,1),(2090,1),(2240,0)],[]),
       'smoke':('g7/smoke.png',[(0,1),(1610,1),(1750,0)],[]),
       'chakras':('g7/chakras2.png',[(0,1),(1480,1),(1620,0)],[(130,170,750,700)])}
    import sys
    for n in (sys.argv[1:] or J):
        s,yw,h=J[n];print(n,grade(s,'g8/%s.png'%n,yw,h))
