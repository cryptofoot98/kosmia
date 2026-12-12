# Sky sub-pages: seven pages graded and stripped; pieces lifted to layers
import numpy as np,sys,cv2
from key12 import *
import key15
os.makedirs('out17',exist_ok=True)
def put(im,n,q=90,w=None):
    if w and im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save('out17/%s.png'%n);im.save('out17/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out17/%s.webp'%n)//1024,'KB')
key15.put15=lambda im,n,q=90:put(im,n,q,1100)
SC=[(0,0),(250,0),(380,1),(400,1),(450,0),(770,0),(820,1)]
PG={'horo':(SC+[(1250,1),(1380,0)],(840,1000)),'event':(SC+[(1250,1),(1380,0)],(840,1000)),'ritual':(SC+[(1250,1),(1380,0)],(840,1000)),
    'moon':(SC+[(1180,1),(1300,0)],(840,1000)),'planets':(SC+[(1180,1),(1300,0)],(840,1000)),'lib':(SC+[(1280,1),(1400,0)],(850,1010)),
    'saved':([(0,0),(250,0),(380,1),(780,1),(900,0)],(480,700))}
def pages(*only):
    for n,(yw,(a,b)) in PG.items():
        if only and n not in only:continue
        im=Image.open('g17/%s.png'%n).convert('RGB');E,C=76,16
        mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
        p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
        sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
        ext=mir*(1-w)+sky*w
        big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g17/%s-x.png'%n)
        print(n,grade('g17/%s-x.png'%n,'g17/%s-g.png'%n,yw))
        g=Image.open('g17/%s-g.png'%n);g.save('out17/sy-%s.png'%n);g.save('out17/sy-%s.webp'%n,quality=90,method=6);print(n,g.size,os.path.getsize('out17/sy-%s.webp'%n)//1024,'KB')
        s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out17/sy-%s-gap.webp'%n,quality=90,method=6)
def boxes1():
    for n in ['navy','horop','pilln','plaque','card','retro','ribbon']:key15.big('g17/%s.png'%n,'sy-'+n,1.0)
def cats():
    I,BG,dE=prep('g17/cats.png');bs=[b for b in boxes(dE,close=9) if b[1]-b[0]>120];print(len(bs))
    bs=sorted(bs,key=lambda b:(b[0]>I.shape[0]//2,b[2]))
    for n,b in zip(['overview','love','family','health','career','money'],bs):put(img(crop(cut(I,BG,dE,b,1.0,pad=10),2,.05)),'sy-c-'+n,90,300)
def vigs():key15.cells('g17/vigs.png',['sy-v-shell','sy-v-ship','sy-v-lantern','sy-v-incense','sy-v-peaks','sy-v-bowl'],3,2,False)
def icons():
    I,BG,dE=prep('g17/icons.png');bs=[b for b in boxes(dE,thr=3.5,close=41) if (b[1]-b[0])>40];print(len(bs))
    bs=sorted(bs,key=lambda b:(b[0]>I.shape[0]//2,b[2]))
    for n,b in zip(['share','bell','speak','book','scope','star','glass','flame'],bs):put(img(crop(cut(I,BG,dE,b,0,pad=8),2,.05)),'sy-m-'+n,90,200)
def arch():key15.solid('g17/arch.png','sy-arch',False)
if __name__=='__main__':
    for w in sys.argv[1:] or ['pages','boxes1','cats','vigs','icons','arch']:
        if w.startswith('pages:'):pages(*w[6:].split(','))
        else:globals()[w]()
