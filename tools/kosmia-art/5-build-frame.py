# master frame: key the magenta, clean spill, fill outside the gold line with ivory, slice into top / bottom / side pieces
import sys,numpy as np,cv2
from PIL import Image
SRC=sys.argv[1] if len(sys.argv)>1 else 'frame-b.png'
OUT=r'C:/Users/eRic-/Downloads/kosmia/kosmia/public/k/a/'
A=np.asarray(Image.open(SRC).convert('RGB')).astype(float)/255
r,g,b=A[...,0],A[...,1],A[...,2];mx=np.maximum(np.maximum(r,b),1e-3)
k=np.clip((np.minimum(r,b)-g)/(0.80*mx),0,1);alpha=np.clip((1-k-.10)/.80,0,1)
sel=(np.minimum(r,b)-g)>.6;bg=np.median(A[sel],axis=0);print('bg',bg.round(3))
C=np.clip((A-(1-alpha[...,None])*bg)/np.maximum(alpha,1e-3)[...,None],0,1)
R,G,B=C[...,0].copy(),C[...,1].copy(),C[...,2].copy();sp=B>G*0.98;B[sp]=G[sp]*.6;R[sp]=np.minimum(R[sp],G[sp]*1.45)
F=np.dstack([R,G,B,alpha])
# specks
al=(F[...,3]>.2).astype('uint8');nc,lab,st,_=cv2.connectedComponentsWithStats(al,8)
for i in range(1,nc):
    if st[i,cv2.CC_STAT_AREA]<60:F[lab==i,3]=0
# outside the frame: the transparent region that touches the image border becomes ivory paper
tr=(F[...,3]<.5).astype('uint8');nc,lab=cv2.connectedComponents(tr,connectivity=4)
border=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);border.discard(0)
out=np.isin(lab,list(border))&(tr==1)
out=cv2.dilate(out.astype('uint8'),np.ones((3,3),'uint8'))>0
out&=(F[...,3]<.95)
iv=np.array([247,235,212])/255
print('outside px',int(out.sum()),'inside transparent px',int((tr==1).sum()-out.sum()))
a=F[...,3:4];F[...,:3]=np.where(out[...,None],F[...,:3]*a+iv*(1-a),F[...,:3]);F[...,3]=np.where(out,1,F[...,3])
np.save('frame-final.npy',F)
img=Image.fromarray((F*255).round().astype('uint8'),'RGBA');img.save('frame-final.png')
def piece(y0,y1,f0,f1,name):     # rows y0..y1, alpha ramps 0→1 from row f0 to f1 (either direction)
    P=F[y0:y1].copy();yy=np.arange(y0,y1)[:,None];w=np.clip((yy-f0)/(f1-f0),0,1)
    inner=np.zeros(P.shape[:2],bool);inner[:,24:936]=True       # the gold side lines never fade
    P[...,3]=np.where(inner,P[...,3]*w,P[...,3]);Image.fromarray((P*255).round().astype('uint8'),'RGBA').save(OUT+name,quality=92,method=6)
piece(0,856,856,776,'frame-top.webp')
piece(696,1632,696,776,'frame-bot.webp')
S=F[796:804].copy();S[:,24:936,3]=0;Image.fromarray((S*255).round().astype('uint8'),'RGBA').save(OUT+'frame-side.webp',lossless=True)
for name,col in (('ivory',(247,235,212)),('navy',(23,54,80))):
    Bk=Image.new('RGB',img.size,col);Bk.paste(img,(0,0),img);Bk.save('frame-on-%s.png'%name)
c=Image.new('RGB',(1930,1632));c.paste(Image.open('frame-on-ivory.png'),(0,0));c.paste(Image.open('frame-on-navy.png'),(970,0));c.resize((965,816)).save('frame-chk.jpg',quality=88)
