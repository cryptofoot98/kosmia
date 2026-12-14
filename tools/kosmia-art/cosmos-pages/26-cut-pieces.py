# My Cosmic Identity: the small pieces off their sheet: divider star and its two lines, four triangles, bar track, four fills
import numpy as np
from key12 import *
I,BG,dE=prep('g12/bits.png')
D=cut(I,BG,dE,(114,165,91,933),0,pad=10);a=D[...,3];col=(a>.25).sum(0);xs=np.where(col>9)[0];x0,x1=xs.min(),xs.max();print('star cols',x0,x1,D.shape)
put(img(crop(D[:,x0-3:x1+4],2)),'ci-star')
L=D[:,:x0-8];R=D[:,x1+9:]
for n,P in (('ci-line-l',L),('ci-line-r',R)):
    ys=np.where((P[...,3]>.2).sum(1)>20)[0];put(img(P[ys.min()-2:ys.max()+3]),n)
for n,b in (('tri-earth',(374,458,156,259)),('tri-fire',(375,456,368,468)),('tri-water',(374,458,571,677)),('tri-air',(374,456,771,870))):put(img(crop(cut(I,BG,dE,b,0,pad=8),2)),n)
def bar(n,b,tint=None):
    # the painted colour of the bar, inside a clean rounded-end outline
    y0,y1,x0,x1=b;m=(dE[y0:y1,x0:x1]>6);ys=np.where(m.sum(1)>(x1-x0)*.6)[0];xs=np.where(m.sum(0)>(y1-y0)*.3)[0]
    y0,y1,x0,x1=y0+ys.min()+2,y0+ys.max()-1,x0+xs.min()+2,x0+xs.max()-1;H,W=y1-y0,x1-x0;S=4
    M=np.zeros((H*S,W*S),np.uint8);r=H*S//2;cv2.rectangle(M,(r,0),(W*S-r,H*S),255,-1);cv2.circle(M,(r,r),r,255,-1);cv2.circle(M,(W*S-r-1,r),r,255,-1)
    A=cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255;C=I[y0:y1,x0:x1].copy()
    C=cv2.GaussianBlur(C,(0,0),.6)
    if tint is not None:C=C*(1-tint[1])+np.array(tint[0])/255*tint[1]
    put(img(np.dstack([C,A])),n)
bar('bar-track',(551,602,95,928),((224,196,152),.5));bar('bar-earth',(692,746,94,486));bar('bar-fire',(692,747,537,927),((196,108,74),.45));bar('bar-water',(835,891,93,486));bar('bar-air',(835,891,536,927))
