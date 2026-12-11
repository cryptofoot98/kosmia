# Elements: the single stones and herbs for the sign's pick, lifted off their flat ivory sheet as transparent layers.
# Colour-to-alpha against the sheet's ground, so rims and shadows carry no halo and take the tone of the page's paper;
# stones are made solid inside (they sit on painted leaves), herbs stay pure colour-to-alpha.
import numpy as np,cv2,os
from PIL import Image
from skimage import color
from scipy import ndimage as ndi
ST=['clear-quartz','amethyst','rose-quartz','citrine','black-tourmaline','selenite','labradorite','moonstone','tigers-eye','carnelian','lapis-lazuli','green-aventurine','smoky-quartz','obsidian','amazonite','sodalite','garnet','fluorite']
HB=['rosemary','lavender','garden-sage','cedar','juniper','mugwort','bay-leaf','frankincense','myrrh']
def run(src,names,cols,rows,pre,solid):
    I=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;H,W,_=I.shape
    b=np.concatenate([I[:10].reshape(-1,3),I[-10:].reshape(-1,3),I[:,:10].reshape(-1,3)]);bg=np.median(b,0)
    # the sheet's ground drifts a little: follow it with a wide blur of the plain pixels
    dE=np.linalg.norm(color.rgb2lab(cv2.GaussianBlur(I,(0,0),1.2))-color.rgb2lab(bg[None,None]),axis=-1)
    plain=(dE<3.5).astype(np.float32);num=cv2.GaussianBlur(I*plain[...,None],(0,0),40);den=cv2.GaussianBlur(plain,(0,0),40)[...,None]
    BG=np.where(den>.05,num/np.maximum(den,1e-4),bg)
    d=I-BG;a=np.where(d<0,-d/BG,d/np.maximum(1-BG,.16)).max(-1);a=np.clip((a-.03)/.97,0,1)
    near=cv2.GaussianBlur(cv2.dilate((dE>7).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))).astype(np.float32),(0,0),9);a=a*near
    core=cv2.morphologyEx((dE>12).astype('uint8'),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25) if solid else (41,41)))
    core=ndi.binary_fill_holes(core).astype('uint8');core=cv2.morphologyEx(core,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    if solid:a=np.maximum(a,cv2.GaussianBlur(cv2.erode(core,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))).astype(np.float32),(0,0),1.4))
    a=np.clip(a,0,1);F=np.clip((I-(1-a[...,None])*BG)/np.maximum(a,.02)[...,None],0,1)
    lab,nn=ndi.label(core);sz=sorted([(ndi.sum(core,lab,i+1),i+1) for i in range(nn)])[-len(names):];ids=[i for _,i in sz]
    seed=np.where(np.isin(lab,ids),lab,0);dist,(iy,ix)=ndi.distance_transform_edt(seed==0,return_indices=True);near_l=np.where(dist<70,seed[iy,ix],0)
    obs=ndi.find_objects(near_l);bxs=[(i,obs[i-1]) for i in ids];bxs.sort(key=lambda t:(round((t[1][0].start+t[1][0].stop)/2/(H/rows)-.5),(t[1][1].start+t[1][1].stop)/2))
    for n,(i,o) in zip(names,bxs):
        al=a*(near_l==i);ys,xs=np.where(al>.05);o=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));P=np.dstack([F,al])[max(o[0].start-4,0):o[0].stop+4,max(o[1].start-4,0):o[1].stop+4]
        im=Image.fromarray((P*255).round().astype('uint8'),'RGBA');im.save('out7/%s%s.webp'%(pre,n),quality=92,method=6,exact=True);im.save('out7/%s%s.png'%(pre,n))
        print(pre+n,im.size,os.path.getsize('out7/%s%s.webp'%(pre,n))//1024,'KB')
run('g7/stones.png',ST,6,3,'st-',True);run('g7/herbs.png',HB,3,3,'hb-',False)
# contact sheet over ivory and over a dark ground, to check rims
for pre,names in (('st-',ST),('hb-',HB)):
    c=Image.new('RGB',(len(names)*150,320),(247,228,198));c.paste((40,50,90),(0,160,len(names)*150,320))
    for i,n in enumerate(names):
        im=Image.open('out7/%s%s.png'%(pre,n));im.thumbnail((140,140))
        for y in (10,170):c.paste(im,(i*150+5,y),im)
    c.save('out7/sheet-%s.jpg'%pre.strip('-'),quality=90)
