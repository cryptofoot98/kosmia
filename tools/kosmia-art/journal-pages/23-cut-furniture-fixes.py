import numpy as np,cv2
from PIL import Image
from key11 import prep,cut,save
A=prep('g11/pcA.png');B=prep('g11/pcB2.png');F=.86
sw=cut(*B,(141,261,92,938),F,pad=14);r=sw[:,-300:];save(np.concatenate([r[:,::-1],r],1),'pc-sw')
g=cut(*B,(141,261,92,548),1.0,pad=14)[:,:230];save(np.concatenate([g,g[:,::-1]],1),'pc-swon')
save(cut(*B,(357,500,68,362),.92,pad=3),'pc-tabon')
save(cut(*B,(357,500,376,653),F,pad=2),'pc-tab')
w=np.asarray(Image.open('out11/pc-write.png')).astype(np.float32)/255
# medallion: find the ring by its gold (saturated) pixels in the left 170 px
sub=w[:,:175];a=sub[...,3];yy,xx=np.mgrid[:sub.shape[0],:sub.shape[1]]
hsv=cv2.cvtColor((sub[...,:3]*255).astype('uint8'),cv2.COLOR_RGB2HSV);gold=(hsv[...,1]>110)&(a>.5)
best=None
for cx in range(60,110):
    for cy in range(60,90):
        for rr in range(50,74):
            d=np.abs(np.hypot(xx-cx,yy-cy)-rr)<2.2;s=(gold&d).sum()/max(d.sum(),1)
            if best is None or s>best[0]:best=(s,cx,cy,rr)
print(best);_,cx,cy,rr=best
m=np.clip(rr+3.5-np.hypot(xx-cx,yy-cy),0,1);med=sub.copy();med[...,3]=np.maximum(a,.0)*m;med[...,3]=np.where(m>0,np.maximum(med[...,3],m*(np.hypot(xx-cx,yy-cy)<rr)),0)
save(med,'pc-quill')
ch=w[:,800:870].copy();save(ch*np.dstack([np.ones_like(ch[...,:3]),(ch[...,:3].max(-1)<.45).astype(np.float32)]),'pc-chev')
names=['pc-sw','pc-swon','pc-tabon','pc-tab','pc-quill','pc-chev','pc-btn']
bg=Image.open('g10/readings.png').convert('RGB').crop((100,1000,780,1300)).resize((2040,900))
y=10;x=10
for n in names:
    im=Image.open('out11/%s.png'%n)
    if x+im.width>2030:x=10;y+=170
    bg.paste(im,(x,y),im);x+=im.width+20
bg.save('out11/sheet2.jpg',quality=92)
