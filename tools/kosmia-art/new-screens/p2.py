from proc import *
# frame: the painted corner made exactly symmetrical about its diagonal, then used for all sides
x=key('frame-corner');h=x.shape[0]
al=x[...,3]
def runs(v):
    r=[];s=None
    for i,t in enumerate(v>110):
        if t and s is None:s=i
        if not t and s is not None:r.append((s,i));s=None
    return r
print('right edge',runs(al[:,-3]),'bottom edge',runs(al[-3,:]))
np.save('raw/_fc.npy',x)
for n in('j-page','j-page2','j-page3','co-arch'):
    y=key(n);a=y[...,3];print(n,y.shape,'cols@50%',runs(a[y.shape[0]//2]),'top at x', [int(np.argmax(a[:,int(q*1200)]>128)) for q in(.03,.1,.2,.3,.4,.5,.6,.7,.8,.9,.96)],'bottom',int(np.max(np.where(a[:,600]>128))))
n=L('nav');d=255-n.mean(2);c=(d>60).any(0);r=[];s=None
for i,t in enumerate(c):
    if t and s is None:s=i
    if not t and s is not None:
        if r and s-r[-1][1]<40:r[-1]=(r[-1][0],i)
        else:r.append((s,i))
        s=None
print('nav',r,np.where((d>60).any(1))[0][[0,-1]])
