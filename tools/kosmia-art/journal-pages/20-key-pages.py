# Journal: small paintings lifted off their flat ivory sheets as transparent layers (colour-to-alpha against the sheet's
# ground, so rims and shadows carry no halo). Icons are made solid inside; cloud vignettes and ornaments stay pure.
import numpy as np,cv2,os
from PIL import Image
from skimage import color
from scipy import ndimage as ndi
def lift(I,solid):
    H,W,_=I.shape;b=np.concatenate([I[:10].reshape(-1,3),I[-10:].reshape(-1,3),I[:,:10].reshape(-1,3),I[:,-10:].reshape(-1,3)]);bg=np.median(b,0)
    dE=np.linalg.norm(color.rgb2lab(cv2.GaussianBlur(I,(0,0),1.2))-color.rgb2lab(bg[None,None]),axis=-1)
    plain=(dE<3.0).astype(np.float32);num=cv2.GaussianBlur(I*plain[...,None],(0,0),40);den=cv2.GaussianBlur(plain,(0,0),40)[...,None]
    BG=np.where(den>.05,num/np.maximum(den,1e-4),bg)
    d=I-BG;a=np.where(d<0,-d/BG,d/np.maximum(1-BG,.16)).max(-1);a=np.clip((a-.025)/.975,0,1)
    near=cv2.GaussianBlur(cv2.dilate((dE>5).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))).astype(np.float32),(0,0),9);a=a*near
    core=cv2.morphologyEx((dE>12).astype('uint8'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    core=ndi.binary_fill_holes(core).astype('uint8');core=cv2.morphologyEx(core,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    if solid:a=np.maximum(a,cv2.GaussianBlur(cv2.erode(core,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))).astype(np.float32),(0,0),1.4))
    a=np.clip(a,0,1);F=np.clip((I-(1-a[...,None])*BG)/np.maximum(a,.02)[...,None],0,1)
    return np.dstack([F,a])
def save(P,name):
    a=P[...,3];ys,xs=np.where(a>.04);P=P[max(ys.min()-4,0):ys.max()+5,max(xs.min()-4,0):xs.max()+5]
    im=Image.fromarray((P*255).round().astype('uint8'),'RGBA');im.save('out9/%s.webp'%name,quality=92,method=6,exact=True);im.save('out9/%s.png'%name);print(name,im.size,os.path.getsize('out9/%s.webp'%name)//1024,'KB')
def grid(src,names,cols,rows,solid):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I,solid)
    for i,n in enumerate(names):
        r,c=divmod(i,cols);Q=P[r*H//rows:(r+1)*H//rows,c*W//cols:(c+1)*W//cols];save(Q,n)
IC=['ic-lotus','ic-moons','ic-hourglass','ic-sun','ic-moon','ic-dove','ic-ball','ic-star','ic-quill']
grid('g9/icons.png',IC,3,3,True)
grid('g9/moons.png',['mn-new','mn-full','mn-waxing','mn-half'],2,2,False)
grid('g9/orn.png',['or-ribbon','or-moons','or-peaks'],1,3,False)
names=IC+['mn-new','mn-full','mn-waxing','mn-half','or-ribbon','or-moons','or-peaks']
c=Image.new('RGB',(len(names)*200,440),(247,228,198));c.paste((40,50,90),(0,220,len(names)*200,440))
for i,n in enumerate(names):
    im=Image.open('out9/%s.png'%n);im.thumbnail((190,200))
    for y in (10,230):c.paste(im,(i*200+5,y),im)
c.save('out9/sheet.jpg',quality=90)
