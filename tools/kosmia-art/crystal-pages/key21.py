# Crystal pages: each repainted stone is aligned to its base painting and kept only where the stone changed,
# so the patch lies over the shared page without a seam. Writes out21/cx-<page>-<stone>.webp (RGBA, at PGS box).
import sys,os,numpy as np,cv2
from PIL import Image
from scipy import ndimage as ndi
from gen21 import PGS,ST
def align(src,gen):
    g1=cv2.cvtColor(src,cv2.COLOR_RGB2GRAY);g2=cv2.cvtColor(gen,cv2.COLOR_RGB2GRAY)
    o=cv2.SIFT_create(6000);k1,d1=o.detectAndCompute(g1,None);k2,d2=o.detectAndCompute(g2,None)
    m=cv2.BFMatcher().knnMatch(d2,d1,k=2);good=[a for a,b in m if a.distance<.72*b.distance]
    p2=np.float32([k2[a.queryIdx].pt for a in good]);p1=np.float32([k1[a.trainIdx].pt for a in good])
    M,inl=cv2.estimateAffinePartial2D(p2,p1,method=cv2.RANSAC,ransacReprojThreshold=4)
    return M,int(inl.sum()),len(good)
def one(pg,st,show=False):
    box,_=PGS[pg];w,h=box[2]-box[0],box[3]-box[1]
    src=np.asarray(Image.open('g21/_src-%s.png'%pg).convert('RGB'));gen=np.asarray(Image.open('g21/%s-%s.png'%(pg,st)).convert('RGB').resize((src.shape[1],src.shape[0]),Image.LANCZOS))
    M,ni,ng=align(src,gen);al=cv2.warpAffine(gen,M,(src.shape[1],src.shape[0]),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    d=np.abs(al.astype(np.float32)-src.astype(np.float32)).max(2);d=cv2.GaussianBlur(d,(0,0),7)
    m=(d>26).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
    L,k=ndi.label(m);H,W=m.shape;keep=np.zeros_like(m)
    if k:
        sz=ndi.sum(m,L,range(1,k+1));cms=ndi.center_of_mass(m,L,range(1,k+1));big=sz.max()
        for i in range(k):
            cy,cx=cms[i]
            if sz[i]>=big*(.02 if pg=='origins' else .25) and .12*W<cx<.88*W and .1*H<cy<.95*H:keep|=(L==i+1).astype(np.uint8)
    keep=ndi.binary_fill_holes(keep).astype(np.uint8);keep=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    a=cv2.GaussianBlur(keep.astype(np.float32),(0,0),9);a=np.clip(a*1.15,0,1)
    edge=np.minimum.reduce([np.arange(W)[None,:]+0*a,(W-1-np.arange(W))[None,:]+0*a,np.arange(H)[:,None]+0*a,(H-1-np.arange(H))[:,None]+0*a]);a*=np.clip(edge/30.0,0,1)
    out=np.dstack([al,(a*255).round().astype(np.uint8)]);im=Image.fromarray(out,'RGBA').resize((w,h),Image.LANCZOS)
    ys,xs=np.where(np.asarray(im)[...,3]>3);bb=(int(xs.min())//2*2,int(ys.min())//2*2,int(xs.max())+2,int(ys.max())+2);im2=im.crop(bb)
    im2.save('out21/cx-%s-%s.webp'%(pg,st),quality=90,method=6,exact=False);im2.save('out21/cx-%s-%s.png'%(pg,st))
    comp=Image.open('g20/%s.png'%pg).convert('RGB');comp.paste(im,(box[0],box[1]),im);comp.crop(box).save('out21/_p-%s-%s.png'%(pg,st))
    return pg,st,ni,ng,[round(float(x),3) for x in M.ravel()],(box[0]+bb[0],box[1]+bb[1],bb[2]-bb[0],bb[3]-bb[1]),os.path.getsize('out21/cx-%s-%s.webp'%(pg,st))//1024
if __name__=='__main__':
    a=sys.argv[1:];pgs=a[0].split(',') if a and a[0]!='all' else list(PGS);sts=a[1].split(',') if len(a)>1 and a[1]!='all' else list(ST)
    import json;R={}
    for p in pgs:
        for s in sts:
            if not os.path.exists('g21/%s-%s.png'%(p,s)):continue
            r=one(p,s);print(r);R['%s-%s'%(p,s)]=r[5]
    J='out21/pos.json';o=json.load(open(J)) if os.path.exists(J) else {};o.update(R);json.dump(o,open(J,'w'))
