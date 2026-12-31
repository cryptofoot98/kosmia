import proc
from proc import *
proc.O='../k17/new/a/'
os.makedirs('../k17/new/a',exist_ok=True)
def spill(x):
    r,g,b=x[...,0],x[...,1],x[...,2];e=np.clip(np.minimum(r,b)-g-14,0,None);x[...,2]=b-e;x[...,0]=r-e*.45;return x
def rgb(n,box=None):
    im=Image.open(f'raw/{n}.png').convert('RGB');return im.crop(box) if box else im
def put(im,n,s,q=84):save(np.asarray(im.resize(s,Image.LANCZOS)).astype(np.float32),n,None,q)
for i in range(1,6):put(rgb(f'sp-m{i}'),f'n-p-m{i}',(460,460))
put(rgb('sp-m3b'),'n-p-m3b',(460,460));put(rgb('sp-m4b'),'n-p-m4b',(460,460))
f=trim(key('sp-fly'));w=f.shape[1]//2*2;save(f[:,:w],'n-p-fly',300)
save(trim(key('sp-ring')),'n-p-ring',760)
h=np.asarray(rgb('sp-horizon').resize((1100,733),Image.LANCZOS)).astype(np.float32);save(h,'n-p-horizon',None,84)
for i in range(1,6):
    v=np.asarray(rgb(f'sp-v{i}').resize((1000,667),Image.LANCZOS)).astype(np.float32);m=np.median(v[:60,300:700].reshape(-1,3),axis=0);v=np.clip(v*(255/m),0,255)
    t=np.clip((np.arange(667)-90)/110,0,1)[:,None,None];v=255*(1-t)+v*t;save(v[90:],f'n-p-v{i}',None,82)
E=spill(key('sp-emb'));a=E[...,3]>40;lb,c=nd.label(nd.binary_dilation(a.any(1),iterations=14));print('emblems',c)
for i in range(1,c+1):
    ys=np.where(lb==i)[0];save(trim(E[ys.min():ys.max()+1]),f'n-p-e{i}',520)
for k in 'abcde':
    n=0
    for s in (1,2):
        p=L(f'sp-{k}{s}');m=(np.minimum(p[...,0],p[...,2])-p[...,1])<110;m=nd.binary_opening(m,iterations=9);lb,c=nd.label(m);ob=[o for i,o in enumerate(nd.find_objects(lb)) if (o[0].stop-o[0].start)*(o[1].stop-o[1].start)>40000]
        assert len(ob)==12,(k,s,len(ob))
        ob=sorted(ob,key=lambda o:o[0].start);ob=[o for r in range(4) for o in sorted(ob[r*3:r*3+3],key=lambda o:o[1].start)]
        for o in ob:
            n+=1;y=p[o[0].start+5:o[0].stop-5,o[1].start+5:o[1].stop-5];H,W=y.shape[:2];t=2.1
            if W/H>t:d=int((W-H*t)/2);y=y[:,d:W-d]
            else:d=int((H-W/t)/2);y=y[d:H-d]
            Image.fromarray(y.astype(np.uint8)).resize((420,200),Image.LANCZOS).save(proc.O+f'q-{k}{n}.webp',quality=80,method=6)
print(sum(os.path.getsize(proc.O+x) for x in os.listdir(proc.O))//1024,'KB')
