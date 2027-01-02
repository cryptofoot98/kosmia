# Cosmic Calendar almanac: the page graded and stripped, the pieces lifted to layers
import numpy as np,sys,cv2
from key12 import *
import key15
os.makedirs('out27',exist_ok=True)
def put(im,n,q=90,w=None):
    if w and im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save('out27/%s.png'%n);im.save('out27/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out27/%s.webp'%n)//1024,'KB')
key15.put15=lambda im,n,q=90:put(im,n,q,1100)
def page():
    n='cal';yw=[(0,0),(370,0),(500,1),(1980,1)];a,b=900,1100
    im=Image.open('g27/page3.png').convert('RGB');E,C=140,16
    mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
    p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
    sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
    ext=mir*(1-w)+sky*w
    big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big=big.crop((0,0,880,1980));big.save('g27/cal-x.png')
    print(grade('g27/cal-x.png','g27/cal-g.png',yw))
    g=Image.open('g27/cal-g.png');g.save('out27/sy-cal.png');g.save('out27/sy-cal.webp',quality=90,method=6);print(g.size,os.path.getsize('out27/sy-cal.webp')//1024,'KB')
    s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out27/sy-cal-gap.webp',quality=90,method=6)
def tiles():
    I,BG,dE=prep('g27/tiles.png');bs=[b for b in boxes(dE,close=9) if b[1]-b[0]>120];print(len(bs));bs=sorted(bs,key=lambda b:b[2])
    for n,b in zip(['sy-f-tile','sy-f-tileon'],bs):put(img(crop(cut(I,BG,dE,b,1.0,pad=10),2,.05)),n,92)
def icons():
    I,BG,dE=prep('g27/icons.png');bs=[b for b in boxes(dE,thr=3.5,close=41) if (b[1]-b[0])>40];print(len(bs))
    bs=sorted(bs,key=lambda b:(b[0]>I.shape[0]//2,b[2]))
    for n,b in zip(['all','moons','eclipses','retro','seasons','planets'],bs):
        im=img(crop(cut(I,BG,dE,b,0,pad=8),2,.05));put(im,'sy-f-'+n,90,200)
        a=np.asarray(im).copy();a[...,:3]=(255,244,223);a[...,3]=np.clip(a[...,3].astype(np.float32)*1.25,0,255).astype(np.uint8);put(Image.fromarray(a),'sy-f-'+n+'-on',90,200)
def bits():
    I,BG,dE=prep('g27/bits.png');bs=[b for b in boxes(dE,close=9) if b[1]-b[0]>80];print(len(bs));bs=sorted(bs,key=lambda b:b[2])
    for (n,f),b in zip([('sy-cal-day',1.0),('sy-cal-ring',0),('sy-cal-arrow',1.0)],bs):put(img(crop(cut(I,BG,dE,b,f,pad=10),2,.05)),n,92,300)
def panel():key15.big('g27/panel.png','sy-cal-panel',1.0)
def bans():
    key15.cells('g27/ban1.png',['sy-cal-winter','sy-cal-spring'],1,2,False);key15.cells('g27/ban2.png',['sy-cal-summer','sy-cal-autumn'],1,2,False)
if __name__=='__main__':
    for w in sys.argv[1:] or ['page','tiles','icons','bits','panel','bans']:globals()[w]()
