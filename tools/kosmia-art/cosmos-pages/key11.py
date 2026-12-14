# Journal furniture lifted off the flat sheets as layers: outlines and shadows by colour-to-alpha, washes kept at `fill`
import numpy as np,cv2,os
from PIL import Image
from skimage import color
from scipy import ndimage as ndi
os.makedirs('out11',exist_ok=True)
def prep(src):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255
    b=np.concatenate([I[:10].reshape(-1,3),I[-10:].reshape(-1,3),I[:,:10].reshape(-1,3),I[:,-10:].reshape(-1,3)]);bg=np.median(b,0)
    dE=np.linalg.norm(color.rgb2lab(cv2.GaussianBlur(I,(0,0),1.0))-color.rgb2lab(bg[None,None]),axis=-1)
    plain=(dE<2.5).astype(np.float32);num=cv2.GaussianBlur(I*plain[...,None],(0,0),40);den=cv2.GaussianBlur(plain,(0,0),40)[...,None]
    BG=np.where(den>.05,num/np.maximum(den,1e-4),bg)
    return I,BG,dE
def boxes(dE,thr=4.5,close=31):
    m=cv2.morphologyEx((dE>thr).astype('uint8'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(close,9)))
    m=ndi.binary_fill_holes(m);L,n=ndi.label(m);out=[]
    for i,s in enumerate(ndi.find_objects(L)):
        if (L[s]==i+1).sum()>400:out.append((s[0].start,s[0].stop,s[1].start,s[1].stop))
    return sorted(out)
def cut(I,BG,dE,box,fill,pad=14):
    y0,y1,x0,x1=box;y0=max(y0-pad,0);x0=max(x0-pad,0);y1+=pad;x1+=pad
    i,B,d=I[y0:y1,x0:x1],BG[y0:y1,x0:x1],dE[y0:y1,x0:x1]
    df=i-B;a=np.where(df<0,-df/B,df/np.maximum(1-B,.16)).max(-1);a=np.clip((a-.02)/.98,0,1)
    if fill:
        core=ndi.binary_fill_holes(cv2.morphologyEx((d>4.5).astype('uint8'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))).astype('uint8')
        core=cv2.erode(core,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
        a=np.maximum(a,fill*cv2.GaussianBlur(core.astype(np.float32),(0,0),.9))
    a=np.clip(a,0,1);F=np.clip((i-(1-a[...,None])*B)/np.maximum(a,.02)[...,None],0,1)
    return np.dstack([F,a])
def save(P,name):
    a=P[...,3];ys,xs=np.where(a>.03);P=P[max(ys.min()-2,0):ys.max()+3,max(xs.min()-2,0):xs.max()+3]
    im=Image.fromarray((P*255).round().astype('uint8'),'RGBA');im.save('out11/%s.png'%name);im.save('out11/%s.webp'%name,quality=93,method=6,exact=True);print(name,im.size,os.path.getsize('out11/%s.webp'%name)//1024,'KB');return im
if __name__=='__main__':
    for src in ('g11/pcA.png','g11/pcB2.png'):
        I,BG,dE=prep(src);print(src,[tuple(int(v) for v in b) for b in boxes(dE)])
