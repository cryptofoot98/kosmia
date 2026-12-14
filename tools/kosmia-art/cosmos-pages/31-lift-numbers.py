# My Numbers: the four pages (sky lengthened, paper graded to the Ritual ivory, paper strips) and every piece lifted to a layer
import numpy as np,sys,cv2
from key12 import *
os.makedirs('out14',exist_ok=True)
def put14(im,n,q=92):
    im.save('out14/%s.png'%n);im.save('out14/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out14/%s.webp'%n)//1024,'KB')
PG={'home':([(0,0),(250,0),(380,1),(1980,1)],(470,670)),
    'life':([(0,0),(250,0),(380,1),(1400,1),(1540,0)],(772,852)),
    'name':([(0,0),(250,0),(380,1),(1490,1),(1630,0)],(742,806)),
    'year':([(0,0),(250,0),(380,1),(1330,1),(1460,0),(1760,0),(1860,1)],(665,865))}
def pages(only=None):
    for n,(yw,(a,b)) in PG.items():
        if only and n!=only:continue
        im=Image.open('g14/%s.png'%n).convert('RGB');E,C=76,16
        mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
        p=np.asarray(im.crop((300,C,580,C+(60 if n=='life' else E))).resize((280,E),Image.LANCZOS)).astype(np.float32)  # clear starry sky from the middle, laid across, so no cloud is mirrored
        sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
        ext=mir*(1-w)+sky*w if n!='home' else mir
        big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g14/%s-x.png'%n)
        print(n,grade('g14/%s-x.png'%n,'g14/%s-g.png'%n,yw))
        g=Image.open('g14/%s-g.png'%n);g.save('out14/nm-%s.png'%n);g.save('out14/nm-%s.webp'%n,quality=90,method=6);print(n,g.size,os.path.getsize('out14/nm-%s.webp'%n)//1024,'KB')
        s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out14/nm-%s-gap.webp'%n,quality=90,method=6);t.save('out14/nm-%s-gap.png'%n)
def big(src,name,fill,pad=20):
    I,BG,dE=prep(src);bs=boxes(dE);b=max(bs,key=lambda b:(b[1]-b[0])*(b[3]-b[2]));put14(img(crop(cut(I,BG,dE,b,fill,pad=pad),2,.03)),name)
def cards():big('g14/card1.png','nm-card-lp',1.0);big('g14/card2.png','nm-card-nw',1.0)
def table():big('g14/table.png','nm-table',.55)
def solid(src,name,s=True):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;put14(img(crop(lift(I,s))),name)
def medal():solid('g14/medal.png','nm-medal')
def tablet():solid('g14/tablet.png','nm-tablet')
def vig():solid('g14/vig.png','nm-vig')
def icons():
    I,BG,dE=prep('g14/icons.png');bs=[b for b in boxes(dE,close=9) if b[1]-b[0]>60];print(len(bs))
    bs=sorted(bs,key=lambda b:(b[0]>I.shape[0]//2,b[2]))
    for n,b in zip(['star','peak','tree','birds','ball','sphere','moon'],bs):put14(img(crop(cut(I,BG,dE,b,1.0,pad=10),2,.05)),'nm-i-'+n)
def marks():
    I,BG,dE=prep('g14/marks.png');bs=[b for b in boxes(dE,thr=3.5,close=41) if (b[1]-b[0])>15];print([tuple(int(v) for v in b) for b in bs])
    bs=sorted(bs,key=lambda b:(b[0]>I.shape[0]//2,b[2]))
    for n,b in zip(['save','find','cal','ring','sun','bow'],bs):put14(img(crop(cut(I,BG,dE,b,0,pad=8),2,.05)),'nm-m-'+n)
def half(src,names,s,vert=False):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I,s)
    for i,n in enumerate(names):put14(img(crop(P[i*H//2:(i+1)*H//2] if vert else P[:,i*W//2:(i+1)*W//2])),n)
def nicons():half('g14/nicons.png',['nm-i-roses','nm-i-scroll'],True)
def stems():half('g14/stems.png',['nm-stem-l','nm-stem-r'],False)
def strips():half('g14/strips.png',['nm-strip-sun','nm-strip-peaks'],False,True)
def bans():
    for src,names in (('g14/ban1.png',['nm-ban-month','nm-ban-day']),('g14/ban2.png',['nm-ban-next','nm-ban-univ'])):
        im=Image.open(src).convert('RGB');a=np.asarray(im).astype(np.float32);bg=np.median(a[480:520].reshape(-1,3),0)
        row=np.abs(a-bg).max(-1).mean(1)>8;L,k=ndi.label(row);sl=[s[0] for s in ndi.find_objects(L) if s[0].stop-s[0].start>150];print(src,[(s.start,s.stop) for s in sl])
        for n,s in zip(names,sl):
            c=im.crop((6,s.start+8,im.width-6,s.stop-8));c.save('out14/%s.png'%n);c.save('out14/%s.webp'%n,quality=88,method=6);print(n,c.size,os.path.getsize('out14/%s.webp'%n)//1024,'KB')
if __name__=='__main__':
    for w in sys.argv[1:]:
        if w.startswith('pages:'):pages(w[6:])
        else:globals()[w]()
