import proc
from proc import *
proc.O='../k18/new/a/'
S=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces']
def rgb(n):return Image.open(f'raw/{n}.png').convert('RGB')
def spill(x):
    r,g,b=x[...,0],x[...,1],x[...,2];e=np.clip(np.minimum(r,b)-g-14,0,None);x[...,2]=b-e;x[...,0]=r-e*.45;return x
for i,s in enumerate(S):save(np.asarray(rgb('z-'+s).resize((620,620),Image.LANCZOS)).astype(np.float32),f'z-s{i}',None,83)
def quads(x,names):
    h,w=x.shape[:2]
    for i,n in enumerate(names):
        r,c=divmod(i,2);save(trim(x[r*h//2:(r+1)*h//2,c*w//2:(c+1)*w//2].copy()),'z-c-'+n,360,88)
def ivory(n):
    p=L(n);bg=np.median(p[:60].reshape(-1,3),axis=0);d=np.sqrt(((p-bg)**2).sum(2));d=nd.gaussian_filter(d,1.2)
    m=nd.binary_fill_holes(nd.binary_closing(d>26,iterations=6));m=nd.binary_opening(m,iterations=8);lb,c=nd.label(m);print('stones',c)
    a=nd.gaussian_filter(nd.binary_erosion(m,iterations=2).astype(np.float32),1.1);return np.dstack([p,a*255])
quads(ivory('zc-a'),['rose-quartz','amethyst','rhodonite','carnelian'])
quads(spill(key('zc-b')),['green-aventurine','aquamarine','tigers-eye','citrine'])
quads(key('zc-c'),['moonstone','obsidian','lapis-lazuli','smoky-quartz'])
for n in ('wheel','crescent'):
    im=rgb('z-'+n);im=im.crop((0,60 if n=='crescent' else 120,1120,60+800 if n=='crescent' else 920));save(np.asarray(im.resize((640,457),Image.LANCZOS)).astype(np.float32),'z-'+n,None,84)
save(trim(key('z-lily')),'z-lily',420);save(trim(key('z-sprig')),'z-sprig',300)
v=np.asarray(rgb('z-land').resize((1000,667),Image.LANCZOS)).astype(np.float32)[:,:]
m=np.median(v[:50,300:700].reshape(-1,3),axis=0);v=np.clip(v*(255/m),0,255);v=v[90:612,20:980];t=np.clip(np.arange(522)/110,0,1)[:,None,None];v=255*(1-t)+v*t;a=np.clip(1-(v.min(2)-6)/249,0,1);q=np.maximum(a,.01)[...,None];save(np.dstack([np.clip((v-(1-q)*255)/q,0,255),a*255]),'z-land',None,84)
W=Image.new('RGB',(12*190,190),(244,230,205))
for i,n in enumerate(['rose-quartz','amethyst','rhodonite','carnelian','green-aventurine','aquamarine','tigers-eye','citrine','moonstone','obsidian','lapis-lazuli','smoky-quartz']):
    q=Image.open(proc.O+f'z-c-{n}.webp').convert('RGBA');q.thumbnail((180,180));W.paste(q,(i*190+5,20),q)
W.save('../k15/b.png');print(sum(os.path.getsize(proc.O+x) for x in os.listdir(proc.O) if x.startswith('z-'))//1024,'KB')
