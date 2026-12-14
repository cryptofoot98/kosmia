# My Relationships: the two pages (sky lengthened, paper graded to the Ritual ivory, paper strips) and every piece lifted to a layer
import numpy as np,sys,cv2
from key12 import *
os.makedirs('out15',exist_ok=True)
def put15(im,n,q=92):
    im.save('out15/%s.png'%n);im.save('out15/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out15/%s.webp'%n)//1024,'KB')
PG={'list':([(0,0),(250,0),(380,1),(1300,1),(1440,0)],(470,670)),
    'person':([(0,0),(250,0),(380,1),(440,1),(500,0),(800,0),(860,1),(1430,1),(1570,0)],(900,1050))}
def pages(only=None):
    for n,(yw,(a,b)) in PG.items():
        if only and n!=only:continue
        im=Image.open('g15/%s.png'%n).convert('RGB');E,C=76,16
        mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
        p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
        sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
        ext=mir*(1-w)+sky*w
        big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g15/%s-x.png'%n)
        print(n,grade('g15/%s-x.png'%n,'g15/%s-g.png'%n,yw))
        g=Image.open('g15/%s-g.png'%n);g.save('out15/rl-%s.png'%n);g.save('out15/rl-%s.webp'%n,quality=90,method=6);print(n,g.size,os.path.getsize('out15/rl-%s.webp'%n)//1024,'KB')
        s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out15/rl-%s-gap.webp'%n,quality=90,method=6);t.save('out15/rl-%s-gap.png'%n)
def big(src,name,fill,pad=20):
    I,BG,dE=prep(src);bs=boxes(dE);b=max(bs,key=lambda b:(b[1]-b[0])*(b[3]-b[2]));put15(img(crop(cut(I,BG,dE,b,fill,pad=pad),2,.03)),name)
def solid(src,name,s=True):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;put15(img(crop(lift(I,s))),name)
def cells(src,names,cols,rows,s=True):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I,s)
    for i,n in enumerate(names):
        r,c=divmod(i,cols);put15(img(crop(P[r*H//rows:(r+1)*H//rows,c*W//cols:(c+1)*W//cols])),n)
def vigs():cells('g15/vigs.png',['rl-v-sea','rl-v-flowers','rl-v-home','rl-v-olive','rl-v-roses','rl-v-stars'],3,2,False)
def sel():big('g15/sel.png','rl-sel',1.0)
def addb():big('g15/addb.png','rl-addb',1.0)
def dlg():big('g15/dlg.png','rl-dlg',1.0)
def pill():big('g15/pill.png','rl-pill',1.0)
def swans():solid('g15/swans.png','rl-swans',False)
def empty():solid('g15/empty.png','rl-empty')
def birth():solid('g15/birth.png','rl-birth',False)
def vines():cells('g15/vines.png',['rl-vine-l','rl-vine-r'],2,1,False)
def books():cells('g15/books.png',['rl-books','rl-lily-l','rl-lily-r'],3,1,True)
def icons():
    I,BG,dE=prep('g15/icons.png');bs=[b for b in boxes(dE,thr=3.5,close=41) if (b[1]-b[0])>15];print(len(bs))
    bs=sorted(bs,key=lambda b:(b[0]>I.shape[0]//2,b[2]))
    for n,b in zip(['person','heart','cal','clock','pin','bin','pencil','rings'],bs):put15(img(crop(cut(I,BG,dE,b,0,pad=8),2,.05)),'rl-m-'+n)
def exp():
    I,BG,dE=prep('g15/exp.png');bs=[b for b in boxes(dE,close=9) if b[1]-b[0]>60];print(len(bs))
    bs=sorted(bs,key=lambda b:b[2])
    for n,b in zip(['wheel','birds','moon'],bs):put15(img(crop(cut(I,BG,dE,b,1.0,pad=10),2,.05)),'rl-i-'+n)
if __name__=='__main__':
    for w in sys.argv[1:] or ['pages','vigs','sel','addb','dlg','pill','swans','empty','birth','vines','books','icons','exp']:
        if w.startswith('pages:'):pages(w[6:])
        else:globals()[w]()
def books2():
    I=np.asarray(Image.open('g15/books.png').convert('RGB')).astype(np.float32)/255;P=lift(I,True)
    col=(P[...,3]>.08).sum(0)>2;L,k=ndi.label(col);seg=[s[0] for s in ndi.find_objects(L) if s[0].stop-s[0].start>120];print([(s.start,s.stop) for s in seg])
    for n,s in zip(['rl-books','rl-lily-l','rl-lily-r'],seg):put15(img(crop(P[:,max(s.start-6,0):s.stop+6])),n)
