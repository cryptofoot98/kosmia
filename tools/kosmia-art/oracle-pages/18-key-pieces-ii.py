# Oracle sub-pages, second set: six pages graded with a paper strip each; pieces lifted to layers
import numpy as np,sys,cv2
from key12 import *
import key15
os.makedirs('out18',exist_ok=True)
W0=[1100]
def put(im,n,q=90,w=None):
    w=w or W0[0]
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save('out18/%s.png'%n);im.save('out18/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out18/%s.webp'%n)//1024,'KB')
key15.put15=lambda im,n,q=90:put(im,n,q)
PG={'num':([(0,0),(170,0),(200,1),(350,1),(370,0),(690,0),(740,1),(1480,1),(1560,0)],(800,960)),
    'pat':([(0,0),(150,0),(180,1),(300,1),(330,0),(650,0),(700,1),(1600,1),(1680,0)],(900,1200)),
    'sync':([(0,0),(200,0),(230,1),(390,1),(420,0),(740,0),(790,1),(1580,1),(1640,0)],(900,1200)),
    'nread':([(0,0),(700,0),(760,1),(1340,1),(1400,0),(1640,0),(1690,1),(1900,1),(1960,0)],(900,1200)),
    'arch':([(0,0),(520,0),(600,1),(1560,1),(1660,0)],(800,1100)),
    'dream':([(0,0),(150,0),(180,1),(290,1),(310,0),(590,0),(640,1),(1680,1),(1740,0)],(900,1200))}
def pages(*only):
    for n,(yw,(a,b)) in PG.items():
        if only and n not in only:continue
        im=Image.open('g18/%s.png'%n).convert('RGB');E,C=76,16
        mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
        p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
        sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
        ext=mir*(1-w)+sky*w
        big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g18/%s-x.png'%n)
        print(n,grade('g18/%s-x.png'%n,'g18/%s-g.png'%n,yw))
        g=Image.open('g18/%s-g.png'%n);g.save('out18/oy-%s.png'%n);g.save('out18/oy-%s.webp'%n,quality=90,method=6);print(n,g.size,os.path.getsize('out18/oy-%s.webp'%n)//1024,'KB')
        s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out18/oy-%s-gap.webp'%n,quality=90,method=6)
def bigs():
    for n,w in [('coin',220),('in',900),('area',900),('feel',520),('voice',1000),('btnm',1000),('scroll',1000),('cloud',1000)]:
        W0[0]=w;key15.big('g18/%s.png'%n,'oy-'+n,1.0)
def grids():
    W0[0]=320;key15.cells('g18/quills.png',['oy-quill-g','oy-quill-b'],2,1,True)
    W0[0]=140;key15.cells('g18/feelic.png',['oy-f-curious','oy-f-peaceful','oy-f-surprised','oy-f-hopeful','oy-f-unsettled','oy-f-confused'],3,2,True)
    W0[0]=760;key15.cells('g18/stats.png',['oy-stat-moon','oy-stat-star'],1,2,True)
    W0[0]=360;key15.cells('g18/frames.png',['oy-fr-oval','oy-fr-arch','oy-fr-round','oy-rb'],4,1,True)
    W0[0]=800;key15.cells('g18/divs.png',['oy-div-num','oy-div-sync','_m1','_m2'],1,4,False)
    for s,d in (('_m1','oy-month-a'),('_m2','oy-month-b')):
        im=Image.open('out18/%s.png'%s);a=np.asarray(im)[...,3];xs=np.where(a[:, :im.width//2].max(0)>10)[0];put(im.crop((0,0,xs.max()+4,im.height)),d)
def icons():
    W0[0]=120
    key15.cells('g18/icons.png',['oy-i-'+x for x in 'back share eye again mic cards moon spark quill heart bin book'.split()],4,3,False)
    key15.cells('g18/ds1.png',['oy-d-'+x for x in 'water flying snake house death falling teeth chase owl moon sun fire'.split()],4,3,False)
    key15.cells('g18/ds2.png',['oy-d-'+x for x in 'forest door key baby wedding exam lost bridge mountain mirror stairs money'.split()],4,3,False)
    key15.cells('g18/ds3.png',['oy-d-'+x for x in 'horse spider bird cat dog storm journey garden ocean star spiral drop'.split()],4,3,False)

def comp(src,names,cols,rows,s=True,close=45):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I,s)
    m=cv2.dilate((P[...,3]>.10).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close)));L,k=ndi.label(m);bb={}
    for i,sl in enumerate(ndi.find_objects(L)):
        if (L[sl]==i+1).sum()<close*close*1.5:continue
        cy,cx=(sl[0].start+sl[0].stop)/2,(sl[1].start+sl[1].stop)/2;c=(min(int(cy*rows/H),rows-1),min(int(cx*cols/W),cols-1))
        b=bb.get(c);bb[c]=(sl[0].start,sl[0].stop,sl[1].start,sl[1].stop) if not b else (min(b[0],sl[0].start),max(b[1],sl[0].stop),min(b[2],sl[1].start),max(b[3],sl[1].stop))
    for i,n in enumerate(names):
        b=bb.get(divmod(i,cols))
        if not b:print('MISSING',n);continue
        Q=P[b[0]:b[1],b[2]:b[3]].copy();l2,_=ndi.label(cv2.dilate((Q[...,3]>.10).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close))))
        keep=np.zeros(Q.shape[:2],bool);sizes=ndi.sum(np.ones_like(l2),l2,range(1,l2.max()+1));big=sizes.max()
        for j,z in enumerate(sizes):
            if z>big*.12:keep|=l2==j+1
        Q[...,3]*=keep;put(img(crop(Q)),n)
def grids2():
    W0[0]=360;comp('g18/frames.png',['oy-fr-oval','oy-fr-arch','oy-fr-round','oy-rb'],4,1,True,25)
def icons2():
    W0[0]=120
    comp('g18/icons.png',['oy-i-'+x for x in 'back share eye again mic cards moon spark quill heart bin book'.split()],4,3,False)
    comp('g18/ds1.png',['oy-d-'+x for x in 'water flying snake house death falling teeth chase owl moon sun fire'.split()],4,3,False)
    comp('g18/ds2.png',['oy-d-'+x for x in 'forest door key baby wedding exam lost bridge mountain mirror stairs money'.split()],4,3,False)
    comp('g18/ds3.png',['oy-d-'+x for x in 'horse spider bird cat dog storm journey garden ocean star spiral drop'.split()],4,3,False)
if __name__=='__main__':
    for w in sys.argv[1:]:
        if w.startswith('pages:'):pages(*w[6:].split(','))
        else:globals()[w]()
