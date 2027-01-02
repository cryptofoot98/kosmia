# Crystal pages: the seven pages graded to the Ritual ivory with a paper strip each; every stone patch graded with its
# page (same paper reading) so it lies in without a seam; the pieces lifted to layers. Writes out22/cx-*.webp
import numpy as np,sys,cv2,os,json
from PIL import Image,ImageFilter
from scipy import ndimage as ndi
from grade import ss,target
os.makedirs('out22',exist_ok=True)
E,C=76,16
CH=[(0,0),(170,0),(260,1),(1980,1)]
YW={'home':[(0,0),(200,0),(260,1),(330,1),(380,0),(640,0),(700,1),(1540,1),(1620,0)],'origins':[(0,0),(170,0),(260,1),(470,1),(520,0),(1000,0),(1080,1),(1980,1)]}
GAP=(1180,1480)
def ext(im):
    mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
    p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
    sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
    e=mir*(1-w)+sky*w
    big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(e.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));return big
def gradeP(im,yw,P=None):
    a=np.asarray(im).astype(np.float32);H,W,_=a.shape;R,G,B=a[...,0],a[...,1],a[...,2]
    lum=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)
    yv=np.interp(np.arange(H),[p[0] for p in yw],[p[1] for p in yw]).astype(np.float32);sp=np.repeat(yv[:,None],W,1)
    if P is None:
        gy,gx=np.gradient(lum);flat=np.hypot(gx,gy)<2.2
        paper=flat&(R>165)&(R>=G-2)&(G>=B)&(R-B>22)&(R-B<165)&(sp>.6)
        P=np.zeros((W,3),np.float32);ok=np.zeros(W,bool)
        for x in range(W):
            c=a[:,x][paper[:,x]]
            if len(c)>60:P[x]=np.median(c,0);ok[x]=True
        xs=np.arange(W)
        for c in range(3):
            P[:,c]=np.interp(xs,xs[ok],P[ok,c]);k=np.exp(-.5*(np.arange(-30,31)/10.0)**2);k/=k.sum()
            P[:,c]=np.convolve(np.pad(P[:,c],30,'edge'),k,'valid')
    T=target(W);Gn=np.clip(T/P,.9,2.2)
    sat=(R-B)/np.maximum(R,1);satP=((P[:,0]-P[:,2])/P[:,0])[None,:]
    w=sp*ss(R-B,2,26)*(1-ss(sat-satP,.13,.30))*ss(lum,70,130)
    out=a*(1+w[...,None]*(Gn[None,:,:]-1))
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8)),P
def sv(im,n,q=90):
    im.save('out22/%s.png'%n);im.save('out22/%s.webp'%n,quality=q,method=6,exact=True);return os.path.getsize('out22/%s.webp'%n)//1024
PS={}
def page(n):
    im=Image.open('g20/%s.png'%n).convert('RGB');g,P=gradeP(ext(im),YW.get(n,CH));PS[n]=P;np.save('out22/_P-%s.npy'%n,P)
    print(n,g.size,sv(g,'cx-'+n),'KB',P[[10,45,90,440]].astype(int).tolist())
    if n!='home':
        a,b=GAP;s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));sv(t,'cx-%s-gap'%n)
def pages():
    for n in ['home','meaning','uses','zodiac','chakra','origins','care']:page(n)
def patches(*only):
    pos=json.load(open('out21/pos.json'));O={}
    for k,(x,y,w,h) in sorted(pos.items()):
        pg,st=k.split('-',1)
        if only and pg not in only:continue
        p=Image.open('out21/cx-%s.png'%k).convert('RGBA');base=Image.open('g20/%s.png'%pg).convert('RGB');base.paste(p,(x,y),p)
        g,_=gradeP(ext(base),YW.get(pg,CH),np.load('out22/_P-%s.npy'%pg))
        c=g.crop((x,y+60,x+w,y+60+h)).convert('RGBA');c.putalpha(p.getchannel('A'));kb=sv(c,'cx-%s'%k,88);O[k]=[x,y+60,w,h];print(k,O[k],kb,'KB')
        g.crop((0,max(y-140,0),880,min(y+h+260,1980))).save('out22/_v-%s.jpg'%k,quality=88)
    J='out22/pos.json';o=json.load(open(J)) if os.path.exists(J) else {};o.update(O);json.dump(o,open(J,'w'))
def chak():
    from key21 import align
    box=(88,500,792,1012);w,h=704,512;O={}
    src=np.asarray(Image.open('g22/_src-chakra.png').convert('RGB'));P=np.load('out22/_P-chakra.npy')
    for c in ['crown','throat','heart','solar-plexus','sacral','root']:
        gen=np.asarray(Image.open('g22/ck-%s.png'%c).convert('RGB').resize((src.shape[1],src.shape[0]),Image.LANCZOS))
        M,ni,ng=align(src,gen)
        if ni<80:
            # few matching points (the whole halo changed colour): align on the edges of the picture's clouds instead
            M=np.eye(2,3)
        al=cv2.warpAffine(gen,M,(src.shape[1],src.shape[0]),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
        d=np.abs(al.astype(np.float32)-src.astype(np.float32)).max(2);d=cv2.GaussianBlur(d,(0,0),7)
        m=(d>20).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
        L,k=ndi.label(m);sz=ndi.sum(m,L,range(1,k+1));keep=(L==1+int(np.argmax(sz))).astype(np.uint8)
        keep=ndi.binary_fill_holes(keep).astype(np.uint8);keep=cv2.dilate(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))
        a=cv2.GaussianBlur(keep.astype(np.float32),(0,0),11);a=np.clip(a*1.15,0,1);H,W=a.shape
        edge=np.minimum.reduce([np.arange(W)[None,:]+0*a,(W-1-np.arange(W))[None,:]+0*a,np.arange(H)[:,None]+0*a,(H-1-np.arange(H))[:,None]+0*a]);a*=np.clip(edge/36.0,0,1)
        p=Image.fromarray(np.dstack([al,(a*255).round().astype(np.uint8)]),'RGBA').resize((w,h),Image.LANCZOS)
        base=Image.open('g20/chakra.png').convert('RGB');base.paste(p,box[:2],p);g,_=gradeP(ext(base),CH,P)
        ys,xs=np.where(np.asarray(p)[...,3]>3);bb=(int(xs.min())//2*2,int(ys.min())//2*2,int(xs.max())+2,int(ys.max())+2)
        x,y=box[0]+bb[0],box[1]+bb[1]+60;cw,chh=bb[2]-bb[0],bb[3]-bb[1]
        cimg=g.crop((x,y,x+cw,y+chh)).convert('RGBA');cimg.putalpha(p.crop(bb).getchannel('A'));kb=sv(cimg,'cx-chakra-'+c,88);O['chakra-'+c]=[x,y,cw,chh];print(c,ni,ng,O['chakra-'+c],kb,'KB')
        g.crop((0,420,880,1180)).save('out22/_v-chakra-%s.jpg'%c,quality=88)
    J='out22/pos.json';o=json.load(open(J)) if os.path.exists(J) else {};o.update(O);json.dump(o,open(J,'w'))

import key12,key15,key18
def put(im,n,q=90,w=None):
    w=w or key18.W0[0]
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    print(n,im.size,sv(im,n,q),'KB')
key18.put=put;key15.put15=lambda im,n,q=90:put(im,n,q)
def pieces():
    W0=key18.W0
    W0[0]=900;key15.big('g22/card.png','cx-card',1.0)
    W0[0]=120;key18.comp('g22/icons1.png',['cx-i-'+x for x in 'spark stars leaf sun sit moon sprout pin check heart drop flame'.split()],4,3,False)
    W0[0]=220;key18.comp('g22/icons2.png',['cx-c-'+x for x in 'moon smoke selenite water sound earth sun wind'.split()],4,2,True,25)
    W0[0]=200
    key18.comp('g22/zod1.png',['cx-z-'+x for x in 'aries taurus gemini cancer leo virgo'.split()],3,2,True,25)
    key18.comp('g22/zod2.png',['cx-z-'+x for x in 'libra scorpio sagittarius capricorn aquarius pisces'.split()],3,2,True,25)
    im=Image.open('g22/sym.png');im.crop((0,0,1536,512)).save('g22/_sym1.png');im.crop((0,512,1536,1024)).save('g22/_sym2.png')
    W0[0]=220
    key18.comp('g22/_sym1.png',['cx-k-root','cx-k-sacral','cx-k-solar-plexus','cx-k-heart'],4,1,True,25)
    key18.comp('g22/_sym2.png',['cx-k-throat','cx-k-third-eye','cx-k-crown'],3,1,True,25)
def meds():
    # the six tile medallions of the overview, lifted as badges; the Care one once for each stone
    g=Image.open('out22/cx-home.png').convert('RGB')
    for n,(cx,cy) in zip(['meaning','uses','zodiac','chakra','origins','care'],[(176,985),(437,985),(697,985),(176,1290),(437,1290),(697,1290)]):
        c=g.crop((cx-100,cy+60-100,cx+100,cy+60+100)).resize((800,800),Image.LANCZOS);I=np.asarray(c).astype(np.float32)/255
        key18.W0[0]=200;put(key12.img(key12.crop(disc(key12.lift(I,True)))),'cx-b-'+n)
    from gen21 import ST
    for st in ST:
        I=np.asarray(Image.open('g23/%s.png'%st).convert('RGB')).astype(np.float32)/255
        key18.W0[0]=200;put(key12.img(key12.crop(disc(key12.lift(I,True)))),'cx-b-care-'+st)
def disc(P):
    a=P[...,3];L,k=ndi.label(a>.3);
    if k:
        sz=ndi.sum(np.ones_like(L),L,range(1,k+1));m=L==1+int(np.argmax(sz));m=cv2.dilate(m.astype('uint8'),np.ones((9,9),np.uint8)).astype(bool);P=P.copy();P[...,3]*=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)
    return P
if __name__=='__main__':
    for w in sys.argv[1:]:
        if ':' in w:f,a=w.split(':');globals()[f](*a.split(','))
        else:globals()[w]()
