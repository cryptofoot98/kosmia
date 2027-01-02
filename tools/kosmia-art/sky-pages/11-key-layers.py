# flat-ground repaint -> transparent layer (soft alpha from colour distance to the ground), toned like the paper, tight-cropped
import numpy as np,cv2,json,sys
from PIL import Image
from skimage import color
from col import tone
meta=json.load(open('g/meta.json'));OUT={}
SOLID={'land'}          # objects with no see-through parts: holes inside the outline are filled
def key(n):
    I=np.asarray(Image.open('g/%s-gen.png'%n).convert('RGB')).astype(float)/255
    b=np.concatenate([I[:16].reshape(-1,3),I[-16:].reshape(-1,3),I[:,:16].reshape(-1,3),I[:,-16:].reshape(-1,3)]);bg=np.median(b,0)
    Is=cv2.GaussianBlur(I,(0,0),.8)
    dE=np.linalg.norm(color.rgb2lab(Is)-color.rgb2lab(bg[None,None]),axis=-1)
    a=np.clip((dE-2.6)/7.5,0,1);a=a*a*(3-2*a)
    # drop specks: keep only what is attached to something clearly painted
    strong=(dE>9).astype('uint8');strong=cv2.dilate(strong,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
    a*=cv2.GaussianBlur(strong.astype(float),(0,0),14)
    # inside the painted silhouette pale paint (candles, petals, moons) is solid paint, not paper: a much lower threshold there
    m=cv2.morphologyEx((a>.5).astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    sil=np.zeros_like(m);cv2.drawContours(sil,[c for c in cs if cv2.contourArea(c)>300],-1,1,-1)
    sil=cv2.GaussianBlur(cv2.erode(sil,np.ones((7,7),np.uint8)).astype(float),(0,0),2)
    dr=np.linalg.norm(color.rgb2lab(I)-color.rgb2lab(bg[None,None]),axis=-1)
    a2=np.clip((np.maximum(dE,cv2.GaussianBlur(dr,(0,0),2.5))-1.3)/2.2,0,1);a=np.maximum(a,a2*sil)
    if n in SOLID:
        m=(a>.5).astype('uint8');cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        f=np.zeros_like(m);cv2.drawContours(f,[c for c in cs if cv2.contourArea(c)>400],-1,1,-1)
        f=cv2.erode(f,np.ones((3,3),np.uint8));a=np.maximum(a,cv2.GaussianBlur(f.astype(float),(0,0),.7)*(f>0))
    F=np.clip((I-(1-a[...,None])*bg)/np.maximum(a,.04)[...,None],0,1)
    F=tone(F)
    return np.dstack([F,a])
def save(P,name,box,s):
    # box in gen px (x0,y0,x1,y1); s = gen px per design px; keep at most 1.6 px per design px (about 3.5 px per point)
    P=P[box[1]:box[3],box[0]:box[2]];k=min(1,1.6/s)
    im=Image.fromarray((np.clip(P,0,1)*255).round().astype('uint8'),'RGBA')
    if k<1:
        # premultiplied resize so edges stay clean
        A=np.asarray(im).astype(float)/255;pm=np.dstack([A[...,:3]*A[...,3:],A[...,3]]);w,h=round(A.shape[1]*k),round(A.shape[0]*k)
        pm=cv2.resize(pm,(w,h),interpolation=cv2.INTER_AREA);al=pm[...,3:];rgb=np.where(al>1e-4,pm[...,:3]/np.maximum(al,1e-4),0)
        im=Image.fromarray((np.clip(np.dstack([rgb,al[...,0]]),0,1)*255).round().astype('uint8'),'RGBA')
    im.save('out/%s.webp'%name,quality=92,method=6,exact=False);im.save('out/%s.png'%name)
    m=meta[name.split('.')[0]] if name in meta else None
    return im.size
def bbox(a,pad=10):
    ys,xs=np.where(a>.02);H,W=a.shape
    return [max(xs.min()-pad,0),max(ys.min()-pad,0),min(xs.max()+pad+1,W),min(ys.max()+pad+1,H)]
def design(n,box):
    m=meta[n];s=m['s'];return [round((box[0]-m['x0'])/s+m['box'][0],1),round((box[1]-m['y0'])/s+m['box'][1],1),round((box[2]-box[0])/s,1),round((box[3]-box[1])/s,1)]
NM={'land':'t-land','clouds':'t-clouds','book':'t-book','arm':'t-arm'}
for n in (sys.argv[1:] or list(meta)):
    P=key(n);a=P[...,3];s=meta[n]['s']
    if n=='branch':
        col=(a>.05).any(0);xs=np.where(col)[0];gaps=np.where(np.diff(xs)>120)[0];segs=np.split(xs,gaps+1);assert len(segs)==2,len(segs)
        for sg,nm in zip(segs,['br-l','br-r']):
            Q=P.copy();Q[:,:max(sg[0]-12,0),3]=0;Q[:,sg[-1]+12:,3]=0;bx=bbox(Q[...,3]);sz=save(Q,nm,bx,s);OUT[nm]=dict(d=design(n,bx),px=sz)
    elif n=='land':
        # a strip that runs edge to edge: solid below the skyline, its sky melting upward; trimmed to the painted rows
        rows=np.where((a>.9).mean(1)>.97)[0];y1=rows.max()-2;ys=np.where((a>.05).mean(1)>.02)[0];y0=max(ys.min()-6,0)
        I0=tone(np.asarray(Image.open('g/land-gen.png').convert('RGB')).astype(float)/255)
        yy=np.arange(a.shape[0],dtype=float)[:,None];r=np.clip((yy-(y0+45/1.0))/((y1-y0)*.52),0,1);r=r*r*(3-2*r)+0*a
        w=(1-np.clip((a-.5)/.5,0,1))[...,None];P[...,:3]=P[...,:3]*(1-w)+I0*w;P[...,3]=np.maximum(a,r);bx=[6,y0,a.shape[1]-6,y1];sz=save(P,NM[n],bx,s);OUT[NM[n]]=dict(d=design(n,bx),px=sz)
    else:
        nm=NM.get(n,n);bx=bbox(a);sz=save(P,nm,bx,s);OUT[nm]=dict(d=design(n,bx),px=sz)
    # edge check: alpha along the border of the saved layer must be ~0 (except the card, which is solid to its own edge)
old=json.load(open('out/sizes.json')) if __import__('os').path.exists('out/sizes.json') else {}
old.update(OUT);json.dump(old,open('out/sizes.json','w'),indent=1)
import os
for k,v in OUT.items():
    A=np.asarray(Image.open('out/%s.png'%k)).astype(float)/255;e=np.concatenate([A[0,:,3],A[-1,:,3],A[:,0,3],A[:,-1,3]])
    print(k,v,'edge alpha max %.3f'%e.max(),os.path.getsize('out/%s.webp'%k)//1024,'KB')
