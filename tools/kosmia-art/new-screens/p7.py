import proc
from proc import *
proc.O='../k13/new/a/'
import sys
def cut(n,cols,rows,names,w,pre):
    x=key(n);a=x[...,3]>40;lb,c=nd.label(nd.binary_dilation(a,iterations=6));sl=nd.find_objects(lb)
    sz=[(s[0].stop-s[0].start)*(s[1].stop-s[1].start) for s in sl];big=sorted(range(c),key=lambda i:-sz[i])[:cols*rows]
    H,W=a.shape;got={}
    for i in big:
        s=sl[i];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2;got[(min(rows-1,int(cy/H*rows)),min(cols-1,int(cx/W*cols)))]=i
    assert len(got)==cols*rows,(n,sorted(got))
    for k,(rc,i) in enumerate(sorted(got.items())):
        s=sl[i];y=x[s[0],s[1]].copy();y[...,3]*=(lb[s[0],s[1]]==i+1);y=trim(y)
        h,ww=y.shape[:2];S=max(h,ww);z=np.zeros((S,S,4),np.float32);z[(S-h)//2:(S-h)//2+h,(S-ww)//2:(S-ww)//2+ww]=y
        save(z,pre+names[k],w,88)
if 'cry' in sys.argv or len(sys.argv)<2:
    cut('cry0',3,2,['amazonite','amethyst','black-tourmaline','carnelian','citrine','clear-quartz'],240,'n-cx-')
    cut('cry1',3,2,['fluorite','garnet','green-aventurine','labradorite','lapis-lazuli','moonstone'],240,'n-cx-')
    cut('cry2',3,2,['obsidian','rose-quartz','selenite','smoky-quartz','sodalite','tigers-eye'],240,'n-cx-')
    cut('med0',3,1,['lily','temple','sun'],360,'n-md-')
    cut('med1',3,1,['olive','lantern','boat'],360,'n-md-')
if 'map' in sys.argv:
    y=trim(key('map'));y=(y+y[:,::-1])/2 if 0 else y;save(y,'n-map',1100,84);print(y.shape)
