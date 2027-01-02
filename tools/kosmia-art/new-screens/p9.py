import proc
from proc import *
proc.O='../k16/new/a/'
W_=1000;H_=1020
_key=key
def key(n):
    x=_key(n)
    if n in('sc-core','sc-lock') or 'arch' in n:return x
    r,g,b=x[...,0],x[...,1],x[...,2];e=np.clip(np.minimum(r,b)-g-14,0,None);x[...,2]=b-e;x[...,0]=r-e*.45;return x

def rgb(im):return np.asarray(im.convert('RGB')).astype(np.float32)
def fit(x):return np.asarray(Image.fromarray(np.clip(x,0,255).astype(np.uint8),'RGBA').convert('RGBa').resize((W_,H_),Image.LANCZOS).convert('RGBA')).astype(np.float32)
def crop_save(x,n,q=84):
    # keep only the rows that hold paint; the page places each layer from the bottom
    ys=np.where(x[...,3].max(1)>10)[0];t=max(0,ys.min()-2);y=x[t:];print(n,'top',round(t/H_,4));save(y,n,None,q);return t/H_
for s in('lily','temple','sun'):
    im=Image.open(f'raw/sc-{s}-sky.png').convert('RGB')
    if s=='lily':w,h=im.size;im=im.crop((int(w*.17),int(h*.15),w,h)) # the painted moon stays out: the moon hangs outside the window
    save(rgb(im.resize((W_,H_),Image.LANCZOS)),'n-s-'+s+'-sky',None,82)
save(rgb(Image.open('raw/sc-sun-sky0.png').resize((W_,H_),Image.LANCZOS)),'n-s-sun-sky0',None,82)
crop_save(fit(key('sc-lily-land')),'n-s-lily-land');crop_save(fit(key('sc-sun-land')),'n-s-sun-land')
crop_save(fit(key('sc-temple-arch2')),'n-s-temple-arch')
def pair(a,b,out,f=None):
    A,B=[fit(key(x)) for x in(a,b)]
    if f:A,B=f(A),f(B)
    t=min(np.where(x[...,3].max(1)>10)[0].min() for x in(A,B))-2;print(out,'top',round(t/H_,4));save(A[t:],out,None,84);save(B[t:],out+'0',None,84)
def halves(x,k=.76):
    o=Image.new('RGBA',(W_,H_));im=Image.fromarray(np.clip(x,0,255).astype(np.uint8),'RGBA')
    for l,b in((1,(0,0,W_//2,H_)),(0,(W_//2,0,W_,H_))):
        p=im.crop(b).convert('RGBa').resize((int(W_//2*k),int(H_*k)),Image.LANCZOS).convert('RGBA');o.paste(p,(0 if l else W_-p.width,H_-p.height))
    return np.asarray(o).astype(np.float32)
pair('sc-lily-fg','sc-lily-fg0','n-s-lily-fg');pair('sc-temple-fg','sc-temple-fg0','n-s-temple-fg',halves)
crop_save(fit(key('sc-sun-fg2')),'n-s-sun-fg')
save(trim(key('sc-core')),'n-s-core',260);save(trim(key('sc-lock')),'n-s-lock',560);save(trim(key('sc-bough')),'n-s-bough',420)
# the gold arch alone, taken from the present window, with 60 rows of its straight sides removed
f=np.asarray(Image.open('../k16/new/a/n-map.webp').convert('RGBA')).astype(np.float32)
sil=f[...,3]>128;sil=np.pad(sil,20);sil=nd.binary_fill_holes(sil);d=nd.distance_transform_edt(sil)[20:-20,20:-20]
print('ring profile',[f[600,i,:3].astype(int).tolist() for i in range(0,18,2)])
f[...,3]*=np.clip(12.5-d,0,1);f=np.concatenate([f[:480],f[538:]]);print('frame',f.shape);save(f,'n-s-frame',None,90)
