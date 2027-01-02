from proc import *
x=np.load('raw/_fc.npy')
def sym(k):
    N=760;o=np.zeros((N,N,4),np.float32)
    v,u=np.mgrid[:N,:N];U=np.maximum(u,v);V=np.minimum(u,v)
    yy=np.clip(V+max(k,0),0,1023);xx=np.clip(U+max(-k,0),0,1023);return x[yy,xx]
ims=[]
for k in(-10,40,68):
    s=sym(k);ims.append(Image.fromarray(s.astype(np.uint8),'RGBA'))
S=Image.new('RGB',(1560,520),(35,60,95))
for i,im in enumerate(ims):t=im.resize((515,515),Image.LANCZOS);S.paste(t,(i*520,0),t)
S.save('s6.png')
