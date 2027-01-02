import os,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
O='../k12/new/a/';os.makedirs(O,exist_ok=True)
L=lambda n:np.asarray(Image.open(f'raw/{n}.png').convert('RGB')).astype(np.float32)
def key(n,near=6):
    p=L(n);h,w,_=p.shape
    m=np.minimum(p[...,0],p[...,2])-p[...,1]
    core=m>150
    K=np.median(p[core],axis=0);mk=min(K[0],K[2])-K[1]
    # specks of magenta noise are not background: keep regions of some size only
    lb,c=nd.label(core);sz=nd.sum(core,lb,range(1,c+1));core=np.isin(lb,[i+1 for i,s in enumerate(sz) if s>30])
    z=nd.binary_dilation(core,iterations=near)
    a=np.ones((h,w),np.float32);a[z]=np.clip(1-(m[z]-6)/(mk-22),0,1);a[core&(m>mk-26)]=0
    al=np.maximum(a,.02)[...,None];c=np.clip((p-(1-a[...,None])*K)/al,0,255)
    sp=np.minimum(c[...,0],c[...,2])-c[...,1];t=z&(sp>8);c[...,0][t]-=(sp[t]-8);c[...,2][t]-=(sp[t]-8)
    lb,n_=nd.label(a>.04);sz=nd.sum(a>.04,lb,range(1,n_+1));a[np.isin(lb,[i+1 for i,s in enumerate(sz) if s<140])]=0
    return np.dstack([np.clip(c,0,255),a*255])
def trim(x,pad=2):
    ys,xs=np.where(x[...,3]>24);h,w=x.shape[:2]
    return x[max(0,ys.min()-pad):min(h,ys.max()+pad+1),max(0,xs.min()-pad):min(w,xs.max()+pad+1)]
def black(n):
    p=L(n);p=np.clip(p-7,0,255)*255/248;a=p.max(2);return np.dstack([np.where(a[...,None]>0,p/np.maximum(a,1)[...,None]*255,0),a])
IV=np.array([245,231,208.])
def paper(x,box,to=IV,amt=1.):
    h,w=x.shape[:2];a,b,c,d=box;m=np.median(x[int(b*h):int(d*h),int(a*w):int(c*w),:3].reshape(-1,3),axis=0)
    g=to/m;print('  paper',m.round(),'->',to);lum=x[...,:3].mean(2,keepdims=True)/255
    # full correction on light paper, none in the dark painted parts
    k=np.clip((lum-.45)/.35,0,1)*amt;x[...,:3]=np.clip(x[...,:3]*(1+(g-1)*k),0,255);return x
def save(x,n,w=None,q=86):
    im=Image.fromarray(np.clip(x,0,255).astype(np.uint8),'RGBA' if x.shape[2]==4 else 'RGB')
    if w and w<im.width:
        if im.mode=='RGBA':im=im.convert('RGBa').resize((w,round(im.height*w/im.width)),Image.LANCZOS).convert('RGBA')
        else:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,method=6);print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB')
def tone(x,s=1,b=1):
    g=x[...,:3].mean(2,keepdims=True);x[...,:3]=np.clip((g+(x[...,:3]-g)*s)*b,0,255);return x
