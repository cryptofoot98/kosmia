# My Birth Chart: the page (sky lengthened, paper graded to the Ritual ivory, paper strip), the tab and pager pieces and
# the flanking lilies lifted to transparency
import numpy as np,sys
from key12 import *
def page():
    im=Image.open('g13/page.png').convert('RGB');E,C=76,16
    big=Image.new('RGB',(880,1920-C+E));big.paste(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g13/page-x.png')
    print(grade('g13/page-x.png','g13/page-g.png',[(0,0),(200,0),(340,1),(1500,1),(1640,0)]))
    g=Image.open('g13/page-g.png');g.save('out13/bc-page.png');g.save('out13/bc-page.webp',quality=90,method=6);print('page',g.size,os.path.getsize('out13/bc-page.webp')//1024,'KB')
    a=g.crop((0,1330,880,1530));t=Image.new('RGB',(880,400));t.paste(a,(0,0));t.paste(a.transpose(Image.FLIP_TOP_BOTTOM),(0,200));t.save('out13/bc-gap.webp',quality=90,method=6)
def put13(im,n):
    im.save('out13/%s.png'%n);im.save('out13/%s.webp'%n,quality=92,method=6,exact=True);print(n,im.size,os.path.getsize('out13/%s.webp'%n)//1024,'KB')
def bits():
    I,BG,dE=prep('g13/bits.png');bs=boxes(dE,close=15);print([tuple(int(v) for v in b) for b in bs])
    big=sorted([b for b in bs if b[3]-b[2]>400]);small=sorted([b for b in bs if b[3]-b[2]<=400 and (b[1]-b[0])>20],key=lambda b:b[2])
    for n,b,f in (('bc-tabon',big[0],.75),('bc-tab',big[1],.6)):
        P=crop(cut(I,BG,dE,b,f,pad=26),2,.03)
        if n=='bc-tabon':  # the glow a touch calmer: antique gold, never orange
            g=P[...,:3].mean(-1,keepdims=True);P[...,:3]=P[...,:3]*.82+g*.18
        put13(img(P),n)
    for n,b in zip(('bc-ar-l','bc-doton','bc-dot','bc-ar-r'),small):put13(img(crop(cut(I,BG,dE,b,1.0 if 'dot' in n else 0,pad=6),2,.05)),n)
def lil():
    I=np.asarray(Image.open('g13/lil.png').convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I)
    put13(img(crop(P[:,:W//2])),'bc-lil-l');put13(img(crop(P[:,W//2:])),'bc-lil-r')
if __name__=='__main__':
    for w in sys.argv[1:]:globals()[w]()
