import proc
from proc import *
proc.O='../k19/new/a/'
W,H=760,1080
def fit(im,w,h):
    r=max(w/im.width,h/im.height);q=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS);x=(q.width-w)//2;y=(q.height-h)//2;return q.crop((x,y,x+w,y+h))
# one rim for every card: the drawn upper half, straight lines below
r=trim(key('d-rim'),0);r[...,1]=np.maximum(r[...,1],r[...,0]*.66);r[...,2]=np.minimum(r[...,2],r[...,1]*.8);h,w=r.shape[:2];print('rim',w,h)
yy,xx=np.mgrid[0:h,0:w];R=.075*w
def edge(w,h,yy,xx,R):
    qx=np.abs(xx-(w-1)/2)-(w/2-R);qy=np.abs(yy-(h-1)/2)-(h/2-R);return -(np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-R)
d=edge(w,h,yy,xx,R);t=np.clip((yy/h-.40)/.06,0,1);lim=.0205*w;r[...,3]*=1-t*np.clip((d-lim)/3+1,0,1)
want=round(w*H/W);cut=h-want;m=int(h*.52);print('cut',cut)
if cut>0:r=np.concatenate([r[:m],r[m+cut:]],0)
rim=Image.fromarray(np.clip(r,0,255).astype(np.uint8),'RGBA').convert('RGBa').resize((W,H),Image.LANCZOS).convert('RGBA')
yy,xx=np.mgrid[0:H,0:W];d=edge(W,H,yy,xx,.072*W);mask=Image.fromarray((np.clip(d-1,0,1)*255).astype(np.uint8))
def out(im,n,q=86):
    a=Image.fromarray(np.minimum(np.asarray(im.split()[3]),np.asarray(mask)));im.putalpha(a);im.save(proc.O+n+'.webp',quality=q,method=6);print(n,os.path.getsize(proc.O+n+'.webp')//1024,'KB')
for i in (1,2,3):
    b=Image.open(f'raw/d-b{i}.png').convert('RGB').crop((0,0,1024,round(1024*H/W))).resize((W,H),Image.LANCZOS).convert('RGBA');b.alpha_composite(rim);out(b,f'd-back{i}')
p=key('d-parch');P=Image.fromarray(np.clip(p,0,255).astype(np.uint8),'RGBA');a=p[...,3]>128;top=int(np.argmax(a.any(1)));P=P.crop((0,top,P.width,P.height));P=P.resize((round(W*1.25),round(P.height*W*1.25/P.width)),Image.LANCZOS)
f=Image.new('RGBA',(W,H),(0,0,0,0));y0=418;need=H-y0
if P.height<need:
    q=P.crop((0,60,P.width,P.height)).resize((P.width,need-60),Image.LANCZOS);N=Image.new('RGBA',(P.width,need));N.paste(P.crop((0,0,P.width,60)),(0,0));N.paste(q,(0,60));P=N
sh=np.zeros((H,W),np.float32);al=np.zeros((H,W),np.float32);c=np.asarray(P.crop((80,0,80+W,need)));al[y0:]=c[...,3]/255.;sh=nd.gaussian_filter(np.roll(al,-5,0),9)*.55*(1-al)
f=Image.fromarray(np.dstack([np.full((H,W),14),np.full((H,W),18),np.full((H,W),36),sh*255]).astype(np.uint8),'RGBA');f.alpha_composite(P.crop((80,0,80+W,need)),(0,y0));f.alpha_composite(rim);out(f,'d-face',90)
for k in ('presence','gratitude','awareness','emotion','confidence','boundaries','relationships','creativity','courage','living'):
    q=L('d-c-'+k);m=((np.minimum(q[...,0],q[...,2])-q[...,1])>110).mean(1)>.5;lb,c=nd.label(~m);b=[o[0] for o in nd.find_objects(lb) if o[0].stop-o[0].start>300];assert len(b)==3,(k,len(b))
    for i,s in enumerate(b):
        z=q[s.start+8:s.stop-8];Image.fromarray(z.astype(np.uint8)).resize((820,round(820*z.shape[0]/z.shape[1])),Image.LANCZOS).save(proc.O+f'd-{k}{i+1}.webp',quality=80,method=6)
save(trim(key('d-lock')),'d-lock',300,90);save(trim(key('d-seal')),'d-seal',340,90);save(trim(key('d-ribbon')),'d-ribbon',760,88)
v=black('d-veil');v[...,3]*=1.5;save(v,'d-veil',560,80)
s=[x for x in os.listdir(proc.O) if x.startswith('d-')];print(len(s),sum(os.path.getsize(proc.O+x) for x in s)//1024,'KB')
S=Image.new('RGB',(5*400,570),(244,230,205))
for i,n in enumerate(['d-back1','d-back2','d-back3','d-face']):
    q=Image.open(proc.O+n+'.webp').convert('RGBA');q.thumbnail((390,560));S.paste(q,(i*400,5),q)
S.save('../k15/b.png')
