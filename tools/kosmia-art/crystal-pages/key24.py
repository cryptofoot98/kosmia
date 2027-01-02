# the repainted tile medallions lifted as badges: cx-b-<chapter>-<stone>
import sys,os
import key22 as K
from key22 import *
def meds2(*only):
    from gen21 import ST
    for st in ST:
        if only and st not in only:continue
        for m in ['meaning','uses','zodiac','chakra','origins']:
            f='g24/%s-%s.png'%(m,st)
            if not os.path.exists(f):print('MISSING',f);continue
            I=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
            K.key18.W0[0]=200;K.put(K.key12.img(K.key12.crop(K.disc(K.key12.lift(I,True)))),'cx-b-%s-%s'%(m,st))
if __name__=='__main__':meds2(*sys.argv[1:])
