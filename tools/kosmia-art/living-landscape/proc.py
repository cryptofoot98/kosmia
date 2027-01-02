# Cuts the painted layers of the living landscape out of their placeholders and saves them for the scene.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
O='../app/a/s/'; NEW='C:/Users/eRic-/Downloads/kosmia/kosmia/public/new/a/'
L=lambda n:np.asarray(Image.open(f'raw/{n}.png').convert('RGB')).astype(np.float32)
def key(p,near=6):   # the magenta key used for every painted layer of Kosmia
    h,w,_=p.shape; m=np.minimum(p[...,0],p[...,2])-p[...,1]; core=m>150
    K=np.median(p[core],axis=0); mk=min(K[0],K[2])-K[1]
    lb,c=nd.label(core); sz=nd.sum(core,lb,range(1,c+1)); core=np.isin(lb,[i+1 for i,s in enumerate(sz) if s>3])
    z=nd.binary_dilation(core,iterations=near)
    a=np.ones((h,w),np.float32); a[z]=np.clip(1-(m[z]-6)/(mk-22),0,1); a[core&(m>mk-26)]=0
    al=np.maximum(a,.02)[...,None]; c=np.clip((p-(1-a[...,None])*K)/al,0,255)
    sp=np.minimum(c[...,0],c[...,2])-c[...,1]; t=z&(sp>8); c[...,0][t]-=(sp[t]-8); c[...,2][t]-=(sp[t]-8)
    return np.clip(c,0,255),a
def heal(c,a):
    # the rim of the cut and any speck of placeholder left inside a tree take the colour of the paint beside them
    out=a<.5; band=nd.binary_dilation(out,iterations=2)&~out
    m=np.minimum(c[...,0],c[...,2])-c[...,1]; top=np.zeros_like(out); top[:int(out.shape[0]*.45)]=True   # above the terrace nothing is violet by intent: the crystals are lower down
    speck=(((m>60)&nd.binary_dilation(out,iterations=14))|((m>30)&top))&~out
    lb,n=nd.label(speck); sz=nd.sum(speck,lb,range(1,n+1)); speck=np.isin(lb,[i+1 for i,v in enumerate(sz) if v<40]); speck=nd.binary_dilation(speck,iterations=1)&~out
    bad=band|speck|(a<.97); good=~bad&~nd.binary_dilation(out,iterations=3)
    idx=nd.distance_transform_edt(~good,return_distances=False,return_indices=True)
    c=c.copy(); c[bad]=c[idx[0][bad],idx[1][bad]]; print('  healed',int(band.sum()),'rim and',int(speck.sum()),'speck pixels'); return c
def sat(c,k):
    g=c.mean(2,keepdims=True); return np.clip(g+(c-g)*k,0,255)
def save(rgb,a,n,w=960,q=88):
    x=np.dstack([rgb,a*255]).astype(np.uint8); im=Image.fromarray(x,'RGBA')
    if w and im.width!=w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,method=6); import os; print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB')
# the land, three lights, one outline (the daytime one, so nothing shifts when the light changes)
cd,ad=key(L('land-day')); cd=heal(cd,ad); save(sat(cd,.88),ad,'land-day')
cg,ag=key(L('land-gold')); cg=heal(cg,ad); save(sat(cg,.92),ad,'land-gold')
cn,an=key(L('land-night')); cn=heal(cn,ad); cn=sat(cn,.9); save(cn,ad,'land-night')
# the little lights of the night, apart, so they can glimmer
warm=(cn[...,0]-cn[...,2]>38)&(cn[...,0]>120)&(ad>.9); g=nd.gaussian_filter(warm.astype(np.float32),2.2)
glow=np.clip(cn*np.clip(g*2.2,0,1)[...,None]*.9,0,255); im=Image.fromarray(glow.astype(np.uint8),'RGB').resize((640,960),Image.LANCZOS); im.save(O+'land-lights.webp',quality=80,method=6)
# the water, from the flat map: the open bay only, a little inside its shores, soft at the edge
m=L('land-mask'); wtr=(m[...,1]-np.maximum(m[...,0],m[...,2]))>90
lb,c=nd.label(wtr); sz=nd.sum(wtr,lb,range(1,c+1)); wtr=lb==(1+int(np.argmax(sz)))
wtr=nd.binary_fill_holes(wtr); wtr=nd.binary_erosion(wtr,iterations=3)
wa=nd.gaussian_filter(wtr.astype(np.float32),2.5); wa[~nd.binary_dilation(wtr,iterations=2)]=0
# leave the very horizon line still
ys=np.where(wtr.any(1))[0]; print('water rows',ys.min(),ys.max(),'of',wtr.shape[0],'horizon',ys.min()/wtr.shape[0])
Image.fromarray(np.dstack([np.full(wa.shape+(3,),255),wa*255]).astype(np.uint8),'RGBA').resize((512,768),Image.LANCZOS).save(O+'water.webp',quality=80,method=6)
# six clouds from the black sheet
p=L('clouds'); lum=p.max(2); body=nd.gaussian_filter(lum,3)>26
lb,c=nd.label(body); sz=nd.sum(body,lb,range(1,c+1)); top=np.argsort(sz)[::-1][:6]
ob=nd.find_objects(lb); boxes=sorted([ob[i] for i in top],key=lambda s:(s[0].start//300,s[1].start))
for i,(sy,sx) in enumerate(boxes):
    pad=26; y0,y1,x0,x1=max(0,sy.start-pad),min(p.shape[0],sy.stop+pad),max(0,sx.start-pad),min(p.shape[1],sx.stop+pad)
    q=p[y0:y1,x0:x1]; l=nd.gaussian_filter(q.max(2),1.2); a=np.clip((l-20)/120,0,1)**1.15
    # fade to nothing at the border of the cut, whatever is there
    e=np.ones_like(a); f=18
    for k in range(f): v=k/f; e[k,:]=np.minimum(e[k,:],v); e[-1-k,:]=np.minimum(e[-1-k,:],v); e[:,k]=np.minimum(e[:,k],v); e[:,-1-k]=np.minimum(e[:,-1-k],v)
    a*=e
    # the soft rim takes the colour of the cloud beside it, not the black it was painted on
    w=(a>.93).astype(np.float32); med=np.median(q[w>0],axis=0); near=(nd.gaussian_filter(q*w[...,None],(7,7,0))+med*.03)/(nd.gaussian_filter(w,7)+.03)[...,None]
    k=np.clip((a-.8)/.19,0,1)[...,None]; col=np.clip(q*k+near*(1-k)+4,0,255)
    Image.fromarray(np.dstack([col,a*255]).astype(np.uint8),'RGBA').save(O+f'cloud-{i+1}.webp',quality=84,method=6); print('cloud',i+1,q.shape[1],q.shape[0])
# the approved skies, sun and moon of the painted rebuild
for a,b in [('n-sky-dawn','sky-dawn'),('n-sky-day','sky-day'),('n-sky-gold','sky-gold'),('n-sky-night','sky-night')]:
    Image.open(NEW+a+'.webp').convert('RGB').resize((1024,1024),Image.LANCZOS).save(O+b+'.webp',quality=84,method=6)
Image.open(NEW+'n-moon.webp').save(O+'moon.webp',quality=90,method=6); Image.open(NEW+'n-sun.webp').resize((480,480),Image.LANCZOS).save(O+'sun.webp',quality=88,method=6)
import os; print('total KB',sum(os.path.getsize(O+f) for f in os.listdir(O))//1024)
