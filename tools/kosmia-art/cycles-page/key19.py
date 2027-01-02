# My Cosmic Cycles: the page graded with its paper strip; pieces lifted to layers
import numpy as np,sys,cv2
from key12 import *
import key15
from importlib import import_module
k18=import_module('key18')
os.makedirs('out19',exist_ok=True)
W0=k18.W0
def put(im,n,q=90,w=None):
    w=w or W0[0]
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save('out19/%s.png'%n);im.save('out19/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out19/%s.webp'%n)//1024,'KB')
k18.put=put;key15.put15=lambda im,n,q=90:put(im,n,q)
YW,(A,B)=[(0,0),(190,0),(300,1),(1480,1),(1560,0)],(560,820)
def pages():
    im=Image.open('g19/page.png').convert('RGB');E,C=76,16
    mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
    p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
    sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
    ext=mir*(1-w)+sky*w
    big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g19/page-x.png')
    print(grade('g19/page-x.png','g19/page-g.png',YW))
    g=Image.open('g19/page-g.png');g.save('out19/cy-cyc.png');g.save('out19/cy-cyc.webp',quality=90,method=6);print(g.size,os.path.getsize('out19/cy-cyc.webp')//1024,'KB')
    s=g.crop((0,A,880,B));h=B-A;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out19/cy-cyc-gap.webp',quality=90,method=6);t.save('out19/cy-cyc-gap.png')
def pieces():
    for n,w in [('card',900),('tl',1000)]:
        W0[0]=w;key15.big('g19/%s.png'%n,'cy-'+n,1.0)
    W0[0]=820;k18.comp('g19/bars.png',['cy-bar-g','cy-bar-b','cy-bar-v','cy-dots','cy-tri'],1,5,True,9)
    W0[0]=320
    k18.comp('g19/med1.png',['cy-m-sun','cy-m-mercury','cy-m-venus'],3,1,True,25)
    k18.comp('g19/med2.png',['cy-m-mars','cy-m-jupiter','cy-m-saturn'],3,1,True,25)
    k18.comp('g19/med3.png',['_u','cy-m-neptune','cy-m-pluto'],3,1,True,25)
    k18.comp('g19/medu.png',['cy-m-uranus'],1,1,True,25)
if 0:
    for w in sys.argv[1:]:globals()[w]()
def thirds(src,names):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I,True)
    for i,n in enumerate(names):
        if n.startswith('_'):continue
        Q=P[:,i*W//3:(i+1)*W//3].copy();l2,k=ndi.label(cv2.dilate((Q[...,3]>.10).astype('uint8'),np.ones((5,5),np.uint8)))
        sizes=ndi.sum(np.ones_like(l2),l2,range(1,k+1));Q[...,3]*=(l2==1+int(np.argmax(sizes)));put(img(crop(Q)),n)
def meds():
    W0[0]=320
    thirds('g19/med1.png',['cy-m-sun','cy-m-mercury','cy-m-venus']);thirds('g19/med2.png',['cy-m-mars','cy-m-jupiter','cy-m-saturn']);thirds('g19/med3.png',['_u','cy-m-neptune','cy-m-pluto'])
def meds2():
    W0[0]=320
    for n in ['sun','mercury','venus','pluto','uranus']:k18.comp('g19/m-%s.png'%n if n!='uranus' else 'g19/medu.png',['cy-m-'+n],1,1,True,25)
if __name__=='__main__':
    for w in sys.argv[1:]:globals()[w]()
