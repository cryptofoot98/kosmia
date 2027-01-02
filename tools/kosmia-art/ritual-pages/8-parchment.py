# the Ritual parchment in three layers: torn top, a seamless paper tile, and the vines with the magnolia foot (bottom-anchored)
import numpy as np,cv2
from PIL import Image
from col import tone
F=np.load('sheetF.npy')
# flatten the paper's own shading (the CSS layer gives every sheet the same soft edge darkening)
from skimage import color
rgb=F[...,:3];lab=color.rgb2lab(rgb);ref=np.median(lab[700:1500,300:660].reshape(-1,3),0)
paper=(np.linalg.norm(lab[...,1:]-ref[1:],axis=-1)<14)&(np.abs(lab[...,0]-ref[0])<12)&(F[...,3]>.99)
sm=8;small=cv2.resize(rgb,(120,260),interpolation=cv2.INTER_AREA);pm=cv2.resize(paper.astype(float),(120,260),interpolation=cv2.INTER_AREA)
hole=(pm<.6).astype('uint8');fld=cv2.inpaint((small*255).astype('uint8'),hole,6,cv2.INPAINT_TELEA).astype(float)/255
fld=cv2.GaussianBlur(fld,(0,0),3);fld=cv2.resize(fld,(960,2080),interpolation=cv2.INTER_CUBIC)
cen=np.median(rgb[700:1500,300:660].reshape(-1,3),0)
k=np.clip(cen/np.maximum(fld,1e-3),0.85,1.35)
F[...,:3]=np.clip(rgb*k,0,1)
F[...,:3]=tone(F[...,:3])
def save(P,name):Image.fromarray((np.clip(P,0,1)*255).round().astype('uint8'),'RGBA').save('out/'+name,quality=90,method=6)
def ramp(n,a,b):x=np.arange(n,dtype=float);return np.clip((x-a)/(b-a),0,1)
# top: rows 190..415, fades to nothing over its last 50 rows
T=F[190:415].copy();T[...,3]*=(1-ramp(225,175,225))[:,None];save(T,'rp-top.webp')
# tile: centre paper from a large plain area, sides from the plain band under the curls; mirrored so it repeats without a seam
cen=F[600:1500,280:680].copy()                                       # plain paper, 400 wide
row=np.concatenate([cen[:,::-1],cen,cen[:,::-1]],1)[:,(1200-960)//2:(1200-960)//2+960]   # mirrored out to the full width
til=row.copy()
g=np.median(F[700:1500],axis=0)                                      # the straight gold border line: one profile per column
for xs in (slice(0,34),slice(926,960)):
    gl=g[xs];pa=til[:,xs];wt=np.clip((np.abs(np.arange(960)[xs]-479.5)-457.5)/6,0,1)[None,:,None]
    til[:,xs]=pa*(1-wt)+gl[None]*wt
til[...,3]=1;til=np.concatenate([til,til[::-1]]);save(til,'rp-tile.webp')
# bottom: rows 520..2080; above 1500 only the side bands (with the vines) are kept
B=F[520:2080].copy();n=B.shape[0];x=np.arange(960)
sa=np.clip(np.maximum(260-x,x-700)/30,0,1)[None,:]                  # side bands, feathered inward
va=ramp(n,1500-520,1560-520)[:,None]                                 # full width from row 1560
a=np.maximum(sa,va)*ramp(n,0,120)[:,None];B[...,3]*=a;save(B,'rp-bot.webp')
for f in ['rp-top.webp','rp-tile.webp','rp-bot.webp']:
    import os;print(f,Image.open('out/'+f).size,os.path.getsize('out/'+f)//1024,'KB')
# the side columns beside the curls: the sheet's own gold border line under them, never the place behind
T=np.asarray(Image.open('out/rp-top.webp')).astype(float)/255;L=np.asarray(Image.open('out/rp-tile.webp')).astype(float)/255
y0=40;sub=T[y0:].copy();til=L[:sub.shape[0]]
x=np.arange(960);side=((x<34)|(x>925))[None,:]
dark=((sub[...,:3].mean(-1)<.35)|(sub[...,1]>sub[...,0]*.97))&side
a=sub[...,3:4];comp=sub[...,:3]*a+til[...,:3]*(1-a);comp[dark]=til[...,:3][dark]
w=np.clip(np.maximum(34-x,x-925)/6,0,1)[None,:,None]
sub[...,:3]=sub[...,:3]*(1-w)+comp*w;sub[...,3]=np.maximum(sub[...,3],w[...,0]*np.ones(sub.shape[0])[:,None])
T[y0:]=sub;Image.fromarray((T*255).round().astype('uint8'),'RGBA').save('out/rp-top.webp',quality=90,method=6)
