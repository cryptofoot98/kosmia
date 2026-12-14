# second pass: panels, divider, star (paper ground) and the ten bodies (magenta ground) -> transparent layers
import numpy as np,cv2,sys,os
from PIL import Image
from skimage import color
from col import tone
def load(p):return np.asarray(Image.open(p).convert('RGB')).astype(float)/255
def bgof(I):
    b=np.concatenate([I[:16].reshape(-1,3),I[-16:].reshape(-1,3),I[:,:16].reshape(-1,3),I[:,-16:].reshape(-1,3)]);return np.median(b,0)
def key(I,solid,lo=2.6,span=7.5):
    bg=bgof(I);dE=np.linalg.norm(color.rgb2lab(cv2.GaussianBlur(I,(0,0),.8))-color.rgb2lab(bg[None,None]),axis=-1)
    a=np.clip((dE-lo)/span,0,1);a=a*a*(3-2*a)
    strong=cv2.dilate((dE>9).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)));a*=cv2.GaussianBlur(strong.astype(float),(0,0),10)
    if solid:
        m=cv2.morphologyEx((a>.5).astype('uint8'),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        f=np.zeros_like(m);cv2.drawContours(f,[c for c in cs if cv2.contourArea(c)>2000],-1,1,-1);f=cv2.erode(f,np.ones((3,3),np.uint8))
        a=np.maximum(a,cv2.GaussianBlur(f.astype(float),(0,0),.8)*f)
    F=np.clip((I-(1-a[...,None])*bg)/np.maximum(a,.04)[...,None],0,1);w=np.clip((a-.9)/.1,0,1)[...,None];F=F*(1-w)+I*w
    return F,a
def bbox(a,pad=0):
    ys,xs=np.where(a>.03);return [max(xs.min()-pad,0),max(ys.min()-pad,0),min(xs.max()+pad+1,a.shape[1]),min(ys.max()+pad+1,a.shape[0])]
def save(F,a,bx,name,w=None,h=None):
    P=np.dstack([F*a[...,None],a])[bx[1]:bx[3],bx[0]:bx[2]]
    if w:
        h=h or round(P.shape[0]*w/P.shape[1]);P=cv2.resize(P,(w,h),interpolation=cv2.INTER_AREA)
    al=P[...,3:];rgb=np.where(al>1e-4,P[...,:3]/np.maximum(al,1e-4),0)
    im=Image.fromarray((np.clip(np.dstack([rgb,al[...,0]]),0,1)*255).round().astype('uint8'),'RGBA');im.save('out/%s.webp'%name,quality=92,method=6);im.save('out/%s.png'%name)
    print(name,im.size,os.path.getsize('out/%s.webp'%name)//1024,'KB')
which=sys.argv[1:]
for n in ['p-land','p-book','p-arm']:
    if which and n not in which:continue
    I=load('g/%s-gen.png'%n);F,a=key(I,True);F=tone(F);bx=bbox(a);print(n,'card px',bx[2]-bx[0],bx[3]-bx[1]);save(F,a,bx,n,949,792)
if not which or 'orn' in which:
    I=load('g/orn-gen.png');F,a=key(I,False);F=tone(F);save(F,a,bbox(a,8),'orn',915)
if not which or 'tstar' in which:
    I=load('g/tstar-gen.png');F,a=key(I,True);F=tone(F);save(F,a,bbox(a,6),'t-star',126)
for n in ['mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','moon','sun']:
    if which and n not in which:continue
    I=load('b/%s-gen.png'%n);F,a=key(I,False,lo=14,span=30)
    # no magenta left on the rim: pull the edge in a hair and let colour come from just inside
    a=cv2.erode(a,np.ones((3,3),np.uint8));a=cv2.GaussianBlur(a,(0,0),.7)
    r,g,b=F[...,0],F[...,1],F[...,2];sp=(np.minimum(r,b)-g>.12)&(a<.98);F[sp]=np.stack([r[sp]*.9,np.maximum(g[sp],np.minimum(r[sp],b[sp])*.85),b[sp]*.6],-1)
    bx=bbox(np.where(a>.5,1.,0.));save(F,a,bx,'b-'+n,{'saturn':820,'sun':700}.get(n,560))
