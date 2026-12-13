# the chapter panel as in the model: a raised ivory card with a lit upper rim, a tan edge and a soft shadow beneath
import sys,numpy as np,cv2
from PIL import Image
S=sys.argv[1];W,H=900,520;L,T,R,B=20,14,20,34;RAD=72;SS=3
def rr(l,t,r,b,rad):
    m=np.zeros((H*SS,W*SS),np.uint8);l,t,r,b,rad=[int(v*SS) for v in (l,t,r,b,rad)]
    cv2.rectangle(m,(l+rad,t),(r-rad,b),255,-1);cv2.rectangle(m,(l,t+rad),(r,b-rad),255,-1)
    for cx,cy in ((l+rad,t+rad),(r-rad,t+rad),(l+rad,b-rad),(r-rad,b-rad)):cv2.circle(m,(cx,cy),rad,255,-1,cv2.LINE_AA)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
face=rr(L,T,W-R,H-B,RAD)
tex=np.array(Image.open(S+'/fx/cx-card.orig.webp').convert('RGB').crop((60,60,840,320)).resize((W,H),Image.LANCZOS)).astype(np.float32)
tex=tex/cv2.GaussianBlur(tex,(0,0),40)                         # the painted grain only
yy=np.linspace(0,1,H)[:,None,None]
col=np.array([255,246,225],np.float32)*(1-yy*np.array([.035,.041,.055],np.float32))
rgb=np.clip(col*tex,0,255)
# lit rim inside the upper edge, a warmer turn inside the lower edge
inner=rr(L+3,T+3,W-R-3,H-B-3,RAD-3)
up=np.clip(face-np.roll(inner,5,0),0,1);lo=np.clip(face-np.roll(inner,-6,0),0,1)
up=cv2.GaussianBlur(up,(0,0),1.6);lo=cv2.GaussianBlur(lo,(0,0),2.2)
rgb=rgb+(255-rgb)*np.clip(up*1.1,0,1)[...,None]*.9
rgb=rgb*(1-np.clip(lo,0,1)[...,None]*np.array([.05,.085,.15]))
# edge line and shadows, all in a warm tan
sh=np.array([150,104,52],np.float32)
edge=np.clip(cv2.GaussianBlur(rr(L-2,T-2,W-R+2,H-B+2,RAD+2),(0,0),1.2)-face,0,1)*.55
s1=np.roll(cv2.GaussianBlur(rr(L+4,T+4,W-R-4,H-B,RAD),(0,0),5),7,0)*.42      # contact shadow
s2=np.roll(cv2.GaussianBlur(rr(L+8,T+10,W-R-8,H-B-4,RAD),(0,0),13),18,0)*.30   # soft cast shadow
under=np.clip(np.maximum(edge,np.maximum(s1,s2)),0,1)*(1-face)
a=face+under*(1-face);out=(rgb*face[...,None]+sh*(under*(1-face))[...,None])/np.maximum(a,1e-4)[...,None]
Image.fromarray(np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8),'RGBA').save('public/k/a/e/cx-card.webp',quality=92,method=6)
bg=np.array(Image.open('public/k/a/e/cx-uses-gap.webp').convert('RGB'))
bg=np.tile(bg,(H//bg.shape[0]+1,1,1))[:H];bg=cv2.resize(bg,(W,H)).astype(np.float32)
Image.fromarray((bg*(1-a[...,None])+out*a[...,None]).astype(np.uint8)).save(S+'/fx/card-new.png')
