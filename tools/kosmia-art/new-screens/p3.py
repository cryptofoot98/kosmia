from proc import *
x=np.load('raw/_fc.npy')
N=760;v,u=np.mgrid[:N,:N];U=np.maximum(u,v);V=np.minimum(u,v);s=x[V+68,U].copy()
lb,n=nd.label(s[...,3]>30);l=lb[:30,700].max();s[lb==l]=0        # the outer line goes; it is redrawn as one clean curve
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
def low(u_):
    r_=runs(s[:u_,u_,3]);return r_[-1] if r_ else (0,0)
def runs(v_):
    r_=[];k_=None
    for i,t_ in enumerate(v_>110):
        if t_ and k_ is None:k_=i
        if not t_ and k_ is not None:r_.append((k_,i));k_=None
    return r_
us=[400,440,480,520,560,600,640,680];cs=[sum(low(q_))/2 for q_ in us];print('inner line',cs)
cv=CubicSpline(us+[N-1],cs+[115-68],bc_type=((2,0.),(1,0.)))
for u_ in range(400,N):# take the painted line away from here on, keeping the leaves
    c_=float(cv(u_));l_,h_=low(u_);
    if abs((l_+h_)/2-c_)<9:s[l_-5:h_+6,u_]=0
s=np.where((v<=u)[...,None],s,np.transpose(s,(1,0,2)))
tu=np.linspace(398,N+40,4000);tv=np.where(tu<N-1,cv(np.minimum(tu,N-1)),115-68);TR=cKDTree(np.c_[tu,tv]);dd,ii=TR.query(np.c_[U.ravel(),V.ravel()],distance_upper_bound=14)
dd=np.where(np.isfinite(dd),dd,14);ii=np.minimum(ii,len(tv)-1);sg=np.where(V.ravel()>tv[ii],1,-1);DI=(dd*sg).reshape(N,N)
# colour across the two painted lines, averaged along their length and made even on both sides
def prof(a,b):
    q=x[a:b,960:1016];al=q[...,3].mean(1);c=(q[...,:3]*q[...,3:]).sum(1)/np.maximum(q[...,3:].sum(1),1);return c,al
c1,a1=prof(76,92);c2,a2=prof(107,123)
mid1=84-68;mid2=115-68
def line(d,c,al):# d = signed distance from the line's middle
    i=np.clip(d+8,0,15);r=np.dstack([np.interp(i,range(16),c[:,k]) for k in range(3)]);a=np.interp(np.abs(d),[0,3.6,5.2,6],[255,255,60,0]);return r,a
def rr(X,Y,o,R):# distance to a rounded corner line at offset o, radius R (positive inside)
    q=np.where((X<o+R)&(Y<o+R),R-np.hypot(X-o-R,Y-o-R),np.minimum(X,Y)-o);return q
def over(b,r,a):
    a=a[...,None]/255;ba=b[...,3:]/255;oa=a+ba*(1-a);c=(r*a+b[...,:3]*ba*(1-a))/np.maximum(oa,1e-4);return np.dstack([c,oa*255])
Vf,Uf=v.astype(float),u.astype(float)
gold=np.array([196,154,86.])
tint=lambda c:c*0+np.clip(c*np.array([.95,.93,.86]),0,255)
r,a=line(rr(Uf,Vf,mid1,95),tint(c1),a1);top=over(s,r,a);r2,a2_=line(DI,tint(c2),a2);top=over(top,r2,a2_)
bot=np.zeros((N,N,4));bot=over(bot,r,a);r,a=line(rr(Uf,Vf,mid2,62),tint(c2),a2);bot=over(bot,r,a)
# the inner line of the top corner may not have reached its straight run at the tile's end: settle it exactly
T=np.zeros((2*N+8,2*N+8,4));
top=tone(top,.85);bot=tone(bot,.85)
T[:N,:N]=top;T[:N,-N:]=top[:,::-1];T[-N:,:N]=bot[::-1];T[-N:,-N:]=bot[::-1,::-1]
e=bot[:,N-1:N]                                            # straight cross-section
# blend the last 60 px of every corner into the straight section so that nothing steps
w=np.clip((np.arange(N)-(N-14))/12,0,1)[None,:,None]
def settle(c):c=c*(1-w)+e*w;c=np.transpose(np.transpose(c,(1,0,2))*(1-w)+e*w,(1,0,2));return c
t2=settle(top);T[:N,:N]=t2;T[:N,-N:]=t2[:,::-1]
T[:N,N:N+8]=e;T[-N:,N:N+8]=e[::-1];T[N:N+8,:N]=np.transpose(e,(1,0,2));T[N:N+8,-N:]=np.transpose(e,(1,0,2))[:,::-1]
g_=T[...,:3];k_=(g_[...,0]>g_[...,1]*1.12)&(g_[...,1]>g_[...,2]*1.12);T[...,:3]=np.where(k_[...,None],np.clip(g_*np.array([.93,.96,.86]),0,255),g_)
im=Image.fromarray(np.clip(T,0,255).astype(np.uint8),'RGBA').convert('RGBa').resize((568,568),Image.LANCZOS).convert('RGBA');im.save(O+'n-frame.png')
print('frame corner px',568*N/(2*N+8),'symmetric',np.abs(np.asarray(im).astype(int)-np.asarray(im)[:,::-1]).max())
b=Image.new('RGB',(568,568),(35,60,95));b.paste(im,(0,0),im);b.resize((1136,1136)).save('s7.png')
# menu icons: one shape each, coloured by the page
n=L('nav');d=np.clip((247-n.mean(2))/(247-50),0,1)
for k,(a,b) in zip('today practice oracle journal cosmos'.split(),[(136,332),(401,578),(693,877),(981,1156),(1267,1462)]):
    c=(a+b)//2;q=d[144:344,c-110:c+110]*255;save(np.dstack([q*0,q*0,q*0,q]),'n-nav-'+k,220,95)
# journal: the page body once, and three tops that melt into it
P=[key(n) for n in('j-page','j-page2','j-page3')]
def body(y):# top line of the page itself, measured clear of the tabs
    a=y[...,3];return a
xs=[(23,1189),(26,1188),(24,1188)]
import math
out=[]
tops=[178,200,184]
for y,(a,b),t in zip(P,xs,tops):
    im=Image.fromarray(np.clip(y,0,255).astype(np.uint8),'RGBA').convert('RGBa').crop((a,0,b+1,2032)).resize((1100,1918),Image.LANCZOS).convert('RGBA')
    out.append((np.asarray(im).astype(np.float32),round((tops[0]-t)*1918/2032)))
base=paper(out[0][0].copy(),(.3,.4,.7,.7));save(base[440:],'n-j-body',1100)
for i,(y,dy) in enumerate(out):
    y=paper(y.copy(),(.3,.4,.7,.7));t=np.zeros((440,1100,4),np.float32);src=y[max(0,-dy):440-dy] if dy<=0 else y[:440-dy];t[max(0,dy):max(0,dy)+len(src)]=src
    w=np.clip((np.arange(440)-300)/130,0,1)[:,None,None];w=w*w*(3-2*w);t=t*(1-w)+base[:440]*w;save(t,f'n-j-top{i+1}',1100)
# my cosmos: arch
y=paper(key('co-arch'),(.3,.4,.7,.7));y=(y+y[:,::-1])/2;save(y[:700],'n-arch',1170);save(y[700:1000,:],'n-archbody',1170)
save(tone(L('pr-bg'),.95),'n-pr-bg',1170,82);save(tone(L('or-bg'),.92),'n-or-bg',1170,82)
