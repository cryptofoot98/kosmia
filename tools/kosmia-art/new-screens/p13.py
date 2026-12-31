import proc
from proc import *
proc.O='../k20/new/a/'
im=lambda x:Image.fromarray(np.clip(x,0,255).astype(np.uint8),'RGBA')
def sv(i,n,w=None,q=86):
    if w and w<i.width:
        i=i.convert('RGBa').resize((w,round(i.height*w/i.width)),Image.LANCZOS).convert('RGBA') if i.mode=='RGBA' else i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(proc.O+n+'.webp',quality=q,method=6);print(n,i.size,os.path.getsize(proc.O+n+'.webp')//1024,'KB')
# the four gardens
# in The Lily and The Temple the middle arch holds no stone: through it one sees the path of the first garden
def path_in(a,g,fl):
    a=a.astype(float);h,w=a.shape[:2];k=w/960;x0,x1,y0,y1=int(372*k),int(588*k),int(1004*k),int(fl*k)
    r=a[y0:y1,x0:x1];na=np.clip((r[...,2]-r[...,0]-8)/16,0,1)*np.clip((92-r.mean(2))/20,0,1);l,n=nd.label(na>.5);z=nd.sum(na>.5,l,range(1,n+1));m=np.where(l==1+int(np.argmax(z)),na,0)
    cap=int(118*k)
    for y in range(cap):
        q=np.where(m[y]>.5)[0]
        if len(q)>6:m[y,q[0]:q[-1]+1]=1
    top=np.where((m>.5).any(1))[0][0];mid=(x1-x0)//2
    m=nd.gaussian_filter(nd.grey_closing(m,size=(5,5)),.8)
    H=y1-y0;sc=H/((1352-905)*k);p=Image.fromarray(g.astype('uint8')).crop((int(480*k-(x1-x0)/sc/2),int(905*k),int(480*k+(x1-x0)/sc/2),int(1352*k))).resize((x1-x0,H),Image.LANCZOS)
    p=np.array(p).astype(float)*np.array([.86,.9,1.]);fade=np.clip((np.arange(H)-top-8*k)/(70*k),0,1)[:,None]*m
    a[y0:y1,x0:x1]=r*(1-fade[...,None])+p*fade[...,None];return a.clip(0,255).astype('uint8')
g0=np.array(Image.open('raw/g-c4.png').convert('RGB')).astype(float)
for i,n in enumerate(['g-c4','g-c1','g-c2','g-c3w']):
    b=Image.open(f'raw/{n}.png').convert('RGB')
    if i in (1,2):b=Image.fromarray(path_in(np.array(b),np.array(Image.fromarray(g0.astype('uint8')).resize(b.size,Image.LANCZOS)).astype(float),(0,1338,1368)[i]))
    sv(b,f'g-b{i}',q=80)
# pedestals
for i,n in enumerate(['g-ped','g-ped1','g-ped2','g-ped3']):
    x=trim(key(n));print(n,x.shape);save(x,f'g-ped{i}' if i else 'g-ped',460,88)
# halo, mist
h=black('g-halo');h[...,3]=np.clip(h[...,3]*1.25,0,255);save(h,'g-halo',520,80)
m=black('g-mist');m[...,3]=np.clip(m[...,3]*1.3,0,255);save(trim(m),'g-mist',560,82)
# flowers of the foreground: the two corners
for i,n in enumerate(['g-f4','g-f1','g-f2','g-f3']):
    x=key(n);w=x.shape[1]
    for s,c in (('l',x[:,:int(w*.33)]),('r',x[:,int(w*.67):])):save(trim(c),f'g-f{i}{s}',340,84)
# the ornament of a page: what differs from the paper keeps its colour, the paper goes
for i,n in enumerate(['g-d4','g-d1','g-d2','g-d3']):
    p=L(n);hh,ww=p.shape[:2];bg=np.dstack([nd.zoom(nd.median_filter(nd.zoom(p[...,c],.125,order=1),61),(hh/round(hh*.125),ww/round(ww*.125)),order=1)[:hh,:ww] for c in range(3)]) if 0 else np.median(p.reshape(-1,3),axis=0)[None,None]*np.ones_like(p)
    # paper drifts a little from side to side
    for c in range(3):
        lo=p[...,c].copy();d0=np.abs(p-bg).max(2)>16;lo[d0]=np.nan;W=nd.gaussian_filter(np.where(np.isnan(lo),0,1.),40);bg[...,c]=nd.gaussian_filter(np.nan_to_num(lo),40)/np.maximum(W,1e-3)
    d=np.abs(p-bg).max(2);a=np.clip((d-15)/20,0,1);ll,kk=nd.label(a>.05);zz=nd.sum(a>.05,ll,range(1,kk+1));a[np.isin(ll,[j+1 for j,q in enumerate(zz) if q<26])]=0;fill=nd.binary_closing(a>.5,iterations=2);lb,k=nd.label(~fill);sz=nd.sum(~fill,lb,range(1,k+1));small=np.isin(lb,[j+1 for j,s in enumerate(sz) if s<9000]);a=np.maximum(a,nd.gaussian_filter(small.astype(np.float32),1.2))
    al=np.maximum(a,.05)[...,None];col=np.clip((p-(1-a[...,None])*bg)/al,0,255);col[a<=0]=0;x=np.dstack([col,a*255]);sv(im(x),f'g-d{i}',1000,78)
# torn paper: the edge over a garden, and its two sides
p=key('d-parch');a=p[...,3]>128;top=int(np.argmax(a.any(1)));q=p[top:top+190][::-1].copy();hh,ww=q.shape[:2]
q[...,3]*=np.clip(np.arange(hh)/70,0,1)[:,None]
# a soft shadow under the torn edge; the paper itself melts into the sheet it lies on
sh=nd.gaussian_filter(np.roll(q[...,3],7,0),7)*.5*(1-q[...,3]/255)*(np.arange(hh)>90)[:,None];pa=q[...,3]>=sh
q[...,:3]=np.where(pa[...,None],q[...,:3],np.array([18,18,32.]));q[...,3]=np.maximum(q[...,3],sh)
t1=im(q);sv(t1,'g-torn',1010,88);sv(t1.transpose(Image.ROTATE_90).resize((110,1240),Image.LANCZOS),'g-torn2',None,88)
# the stones, twice as large, from the same originals; and their silhouettes
def stones(n,cols,rows,names):
    x=key(n);a=x[...,3]>40;lb,c=nd.label(nd.binary_dilation(a,iterations=6));sl=nd.find_objects(lb)
    sz=[(s[0].stop-s[0].start)*(s[1].stop-s[1].start) for s in sl];big=sorted(range(c),key=lambda i:-sz[i])[:cols*rows];H,W=a.shape;got={}
    for i in big:
        s=sl[i];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2;got[(min(rows-1,int(cy/H*rows)),min(cols-1,int(cx/W*cols)))]=i
    assert len(got)==cols*rows
    for k,(rc,i) in enumerate(sorted(got.items())):
        s=sl[i];y=x[s[0],s[1]].copy();y[...,3]*=(lb[s[0],s[1]]==i+1);y=trim(y);h,ww=y.shape[:2];S=max(h,ww)
        z=np.zeros((S,S,4),np.float32);z[S-h:,(S-ww)//2:(S-ww)//2+ww]=y;sv(im(z),'g-cx-'+names[k],440,88)
        # the silhouette: smoke inside its true outline, with a fine gold edge
        A=np.asarray(im(z).convert('RGBa').resize((280,280),Image.LANCZOS).convert('RGBA'))[...,3].astype(np.float32)/255;A=nd.gaussian_filter(A,.7)
        inn=nd.distance_transform_edt(A>.5);e=np.clip(1-np.abs(inn-1.6)/1.7,0,1)*(A>.3);yy=np.linspace(1,0,280)[:,None]
        f=A*(.07+.10*yy+.40*np.exp(-np.maximum(inn-1,0)/15));al=np.maximum(f,e*.8);c0=np.array([176,194,226.]);c1=np.array([206,170,104.]);t=(e*.8/np.maximum(al,1e-3))[...,None].clip(0,1)
        sv(im(np.dstack([c0*(1-t)+c1*t,al*255])),'g-sx-'+names[k],280,84)
stones('cry0',3,2,['amazonite','amethyst','black-tourmaline','carnelian','citrine','clear-quartz'])
stones('cry1',3,2,['fluorite','garnet','green-aventurine','labradorite','lapis-lazuli','moonstone'])
stones('cry2',3,2,['obsidian','rose-quartz','selenite','smoky-quartz','sodalite','tigers-eye'])
g=[f for f in os.listdir(proc.O) if f.startswith('g-')];print(len(g),sum(os.path.getsize(proc.O+f) for f in g)//1024,'KB')
S=Image.new('RGB',(2400,1500),(26,34,58));x=0
for i,n in enumerate(['g-ped','g-ped1','g-ped2','g-ped3','g-halo','g-mist']):q=Image.open(proc.O+n+'.webp').convert('RGBA');q.thumbnail((390,330));S.paste(q,(i*400,5),q)
N=['clear-quartz','labradorite','rose-quartz','amazonite','citrine','selenite','smoky-quartz','moonstone']
for i,n in enumerate(N):
    for r,pre in enumerate(('g-cx-','g-sx-')):q=Image.open(proc.O+pre+n+'.webp').convert('RGBA');q.thumbnail((270,270));S.paste(q,(i*300,350+r*290),q)
P=Image.new('RGB',(2400,560),(244,230,205));S.paste(P,(0,940))
for i in range(4):q=Image.open(proc.O+f'g-d{i}.webp').convert('RGBA');q.thumbnail((590,500));S.paste(q,(i*600,950),q)
q=Image.open(proc.O+'g-torn.webp').convert('RGBA');q.thumbnail((900,150));S.paste(q,(0,1340),q)
S.save('../k15/b.png')
