# My Relationships, second round: five pages graded and stripped; door cards and the swans band lifted to layers
import numpy as np,sys,cv2
from key12 import *
import importlib;key15=importlib.import_module("34-lift-relationships")
key15.os.makedirs('out16',exist_ok=True)
SC=[(0,0),(250,0),(380,1),(400,1),(450,0)]
PG={'form':(SC+[(740,0),(800,1),(1430,1),(1570,0)],(800,950)),'hub':(SC+[(700,0),(760,1),(1430,1),(1570,0)],(760,900)),
    'zod':(SC+[(830,0),(880,1),(1430,1),(1570,0)],(880,1030)),'ins':(SC+[(760,0),(810,1),(1430,1),(1570,0)],(810,940)),'cht':(SC+[(880,0),(920,1),(1430,1),(1570,0)],(915,1030))}
def pages():
    for n,(yw,(a,b)) in PG.items():
        im=Image.open('g16/%s.png'%n).convert('RGB');E,C=76,16
        mir=np.asarray(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32)
        p=np.asarray(im.crop((300,C,580,C+E))).astype(np.float32)
        sky=np.concatenate([p[:,::-1],p,p[:,::-1],p[:,:40]],1)[::-1];w=np.clip((E-np.arange(E))/22.0-.15,0,1)[:,None,None];w=w*w*(3-2*w)
        ext=mir*(1-w)+sky*w
        big=Image.new('RGB',(880,1920-C+E));big.paste(Image.fromarray(ext.round().astype('uint8')),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g16/%s-x.png'%n)
        print(n,grade('g16/%s-x.png'%n,'g16/%s-g.png'%n,yw))
        g=Image.open('g16/%s-g.png'%n);g.save('out16/rl-%s.png'%n);g.save('out16/rl-%s.webp'%n,quality=90,method=6);print(n,g.size,os.path.getsize('out16/rl-%s.webp'%n)//1024,'KB')
        s=g.crop((0,a,880,b));h=b-a;t=Image.new('RGB',(880,2*h));t.paste(s,(0,0));t.paste(s.transpose(Image.FLIP_TOP_BOTTOM),(0,h));t.save('out16/rl-%s-gap.webp'%n,quality=90,method=6)
def put16(im,n,w=None):
    if w and im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save('out16/%s.png'%n);im.save('out16/%s.webp'%n,quality=88,method=6,exact=True);print(n,im.size,os.path.getsize('out16/%s.webp'%n)//1024,'KB')
def doors():
    for i in (1,2,3):
        I,BG,dE=prep('g16/door%d.png'%i);bs=boxes(dE);b=max(bs,key=lambda b:(b[1]-b[0])*(b[3]-b[2]));put16(img(crop(cut(I,BG,dE,b,1.0,pad=20),2,.03)),'rl-door%d'%i,1100)
def swans():
    I=np.asarray(Image.open('g16/swans.png').convert('RGB')).astype(np.float32)/255;put16(img(crop(lift(I,True))),'rl-swans',1100)
if __name__=='__main__':
    for w in sys.argv[1:] or ['pages','doors','swans']:globals()[w]()
