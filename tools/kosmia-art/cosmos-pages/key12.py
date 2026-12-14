# My Cosmic Identity: the page (sky lengthened at the top, paper graded to the Ritual ivory, paper strip), and every small
# painting lifted off its flat sheet as a transparent layer (colour-to-alpha against the sheet's ground; solid inside)
import numpy as np,cv2,os,sys
from PIL import Image
from skimage import color
from scipy import ndimage as ndi
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','journal-pages'))
from grade import grade
from key11 import prep,boxes,cut
os.makedirs('out12',exist_ok=True)
def put(im,name,q=92):
    im.save('out12/%s.png'%name);im.save('out12/%s.webp'%name,quality=q,method=6,exact=True);print(name,im.size,os.path.getsize('out12/%s.webp'%name)//1024,'KB')
def lift(I,solid=True):
    b=np.concatenate([I[:10].reshape(-1,3),I[-10:].reshape(-1,3),I[:,:10].reshape(-1,3),I[:,-10:].reshape(-1,3)]);bg=np.median(b,0)
    dE=np.linalg.norm(color.rgb2lab(cv2.GaussianBlur(I,(0,0),1.2))-color.rgb2lab(bg[None,None]),axis=-1)
    plain=(dE<3.0).astype(np.float32);num=cv2.GaussianBlur(I*plain[...,None],(0,0),40);den=cv2.GaussianBlur(plain,(0,0),40)[...,None]
    BG=np.where(den>.05,num/np.maximum(den,1e-4),bg)
    d=I-BG;a=np.where(d<0,-d/BG,d/np.maximum(1-BG,.16)).max(-1);a=np.clip((a-.025)/.975,0,1)
    near=cv2.GaussianBlur(cv2.dilate((dE>5).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))).astype(np.float32),(0,0),9);a=a*near
    core=cv2.morphologyEx((dE>12).astype('uint8'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    core=ndi.binary_fill_holes(core).astype('uint8');core=cv2.morphologyEx(core,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    if solid:a=np.maximum(a,cv2.GaussianBlur(cv2.erode(core,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(np.float32),(0,0),2.2))
    a=np.clip(a,0,1);F=np.clip((I-(1-a[...,None])*BG)/np.maximum(a,.02)[...,None],0,1)
    return np.dstack([F,a])
def crop(P,pad=4,thr=.04):
    a=P[...,3];ys,xs=np.where(a>thr);return P[max(ys.min()-pad,0):ys.max()+pad+1,max(xs.min()-pad,0):xs.max()+pad+1]
def img(P):return Image.fromarray((np.clip(P,0,1)*255).round().astype('uint8'),'RGBA')
def grid(src,names,cols,rows):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape;P=lift(I)
    for i,n in enumerate(names):
        if not n:continue
        r,c=divmod(i,cols);put(img(crop(P[r*H//rows:(r+1)*H//rows,c*W//cols:(c+1)*W//cols])),n)
def page():
    im=Image.open('g12/page.png').convert('RGB');E,C=76,16  # the top rows are a dark vignette: drop them, then lengthen the sky
    big=Image.new('RGB',(880,1920-C+E));big.paste(im.crop((0,C,880,C+E)).transpose(Image.FLIP_TOP_BOTTOM),(0,0));big.paste(im.crop((0,C,880,1920)),(0,E));big.save('g12/page-x.png')
    print(grade('g12/page-x.png','g12/page-g.png',[(0,0),(430,0),(560,1),(1430,1),(1570,0)]))
    g=Image.open('g12/page-g.png');g.save('out12/ci-page.png');g.save('out12/ci-page.webp',quality=90,method=6);print('page',g.size,os.path.getsize('out12/ci-page.webp')//1024,'KB')
    a=g.crop((0,880,880,1120));t=Image.new('RGB',(880,480));t.paste(a,(0,0));t.paste(a.transpose(Image.FLIP_TOP_BOTTOM),(0,240));t.save('out12/ci-gap.webp',quality=90,method=6);t.save('out12/ci-gap.png')
def one(src,name,fill,fade=0):
    I,BG,dE=prep(src);bs=boxes(dE);b=max(bs,key=lambda b:(b[1]-b[0])*(b[3]-b[2]));P=cut(I,BG,dE,b,fill,pad=16)
    if fade:
        H=P.shape[0];y=np.arange(H)/H;P[...,3]*=np.clip((1-y)/fade,0,1)[:,None]
    put(img(crop(P,2,.03)),name)
def bits():
    I,BG,dE=prep('g12/bits.png');bs=boxes(dE,close=15);print([tuple(int(v) for v in b) for b in bs]);return I,BG,dE,bs
if __name__=='__main__':
    for w in sys.argv[1:]:
        if w=='page':page()
        if w=='vig':grid('g12/vig.png',['ci-sphere','ci-crystals0','ci-peak0','ci-sea','ci-staff',None],3,2)
        if w=='vig2':grid('g12/vig2.png',['ci-crystals','ci-peak'],2,1)
        if w=='zod':
            grid('g12/zodA.png',['zn-aries','zn-taurus','zn-gemini','zn-cancer','zn-leo','zn-virgo'],3,2)
            grid('g12/zodB.png',['zn-libra','zn-scorpio','zn-sagittarius','zn-capricorn','zn-aquarius','zn-pisces'],3,2)
        if w=='panel':one('g12/panel.png','ci-panel',.5)
        if w=='card':one('g12/card.png','ci-card',.4,fade=.42)
        if w=='bits':bits()
