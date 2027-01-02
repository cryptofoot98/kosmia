import proc,json
from proc import *
proc.O='../k21/new/a/'
im=lambda x:Image.fromarray(np.clip(x,0,255).astype(np.uint8),'RGBA')
def sv(i,n,q=86):i.save(proc.O+n+'.webp',quality=q,method=6);print(n,i.size,os.path.getsize(proc.O+n+'.webp')//1024,'KB')
# the cabinet
x=key('h-six')
# where its labels are, measured from the pixels, in the picture's own pixels
p=x[...,:3];m=(p.min(2)>150)&(p[...,0]>200);m=nd.binary_opening(m,iterations=12);lb,n=nd.label(m);B=[]
for s in nd.find_objects(lb):
    h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
    if w>180 and h>40:B.append((s[1].start,s[0].start,s[1].stop,s[0].stop))
B.sort(key=lambda b:(round(b[1]/200),b[0]));print(len(B));print(B);json.dump(B,open('../k21/labels.json','w'))
# the labels grow a little taller (their words must be readable on a phone): the plain wall of each niche gives the height
from PIL import ImageDraw
U=24
for l,t,r,b in B:
    x0,x1=l-9,r+9;c=im(x[:,x0:x1]);w=x1-x0
    def put(a0,a1,b0,b1):
        q=c.crop((0,a0,w,a1)).resize((w,b1-b0),Image.LANCZOS);x[b0:b1,x0:x1]=np.asarray(q).astype(np.float32)
    put(t-190,t-56,t-190,t-56-U);put(t-56,t-8,t-56-U,t-8-U);put(t-8,b+8,t-8-U,b+8)
sv(im(x),'g-cab',84)
for n in 'lr':
    f=trim(key('h-'+n));e=np.clip(np.minimum(f[...,0],f[...,2])-f[...,1],0,255);f[...,0]-=e*.3;f[...,2]-=e*.9
    # the pale flowers lean to ivory, never to pink
    d=np.clip(f[...,0]-f[...,1]-14,0,60)*(f[...,1]>140);f[...,1]+=d*.35;save(f,'g-h'+n,330,86)
def stones(n,names):
    x=key(n);a=x[...,3]>40;lb,c=nd.label(nd.binary_dilation(a,iterations=6));sl=nd.find_objects(lb)
    sz=[(s[0].stop-s[0].start)*(s[1].stop-s[1].start) for s in sl];big=sorted(range(c),key=lambda i:-sz[i])[:6];H,W=a.shape;got={}
    for i in big:
        s=sl[i];got[(int((s[0].start+s[0].stop)/2/H*2),int((s[1].start+s[1].stop)/2/W*3))]=i
    assert len(got)==6
    for k,(rc,i) in enumerate(sorted(got.items())):
        s=sl[i];y=x[s[0],s[1]].copy();y[...,3]*=(lb[s[0],s[1]]==i+1);y=trim(y);h,ww=y.shape[:2];S=max(h,ww)
        z=np.zeros((S,S,4),np.float32);z[S-h:,(S-ww)//2:(S-ww)//2+ww]=y;print(ww,h,end=' ');sv(im(z),'g-cx-'+names[k],90)
        # still hidden: grey glass inside its true outline, with one fine gold edge
        A=np.asarray(im(z).convert('RGBa').resize((300,300),Image.LANCZOS).convert('RGBA'))[...,3].astype(np.float32)/255;A=nd.gaussian_filter((nd.gaussian_filter(A,3)>.5).astype(np.float32),.9)
        inn=nd.distance_transform_edt(A>.5);e=np.clip(1-np.abs(inn-1.6)/1.6,0,1)*(A>.3);yy=np.linspace(0,1,300)[:,None]
        f=A*(.30-.12*yy+.14*np.exp(-np.maximum(inn-1,0)/16));al=np.maximum(f,e*.62);t=(e*.62/np.maximum(al,1e-3))[...,None].clip(0,1)
        sv(im(np.dstack([np.array([150,150,166.])*(1-t)+np.array([184,152,98.])*t,al*255])),'g-sx-'+names[k],84)
stones('h-s0',['amazonite','amethyst','black-tourmaline','carnelian','citrine','clear-quartz'])
stones('h-s1',['fluorite','garnet','green-aventurine','labradorite','lapis-lazuli','moonstone'])
stones('h-s2',['obsidian','rose-quartz','selenite','smoky-quartz','sodalite','tigers-eye'])
