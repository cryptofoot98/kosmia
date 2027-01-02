from proc import *
# the painted stars that fell behind the logo and the titles are quietly painted out
def calm(p,x0,x1,y0,y1,k=960):
    s=p.shape[1]/k;b=p.copy()
    X0,X1,Y0,Y1=[int(q*s) for q in(max(0,x0-40),x1+40,max(0,y0-40),y1+40)];o=p.copy();o[Y0:Y1,X0:X1]=np.dstack([nd.gaussian_filter(nd.median_filter(p[Y0:Y1,X0:X1,c],size=45),3) for c in range(3)])
    gr=(p-np.dstack([nd.gaussian_filter(p[...,c],3) for c in range(3)]));gr=np.clip(gr,-6,6)
    m=np.zeros(p.shape[:2]);m[int(y0*s):int(y1*s),int(x0*s):int(x1*s)]=1;m=nd.gaussian_filter(m,14)
    star=np.clip((p-o).max(2)/30-.7,0,1);star=nd.gaussian_filter(nd.maximum_filter(star,7),2)
    a=(m*np.clip(star*1.4,0,1))[...,None];return p*(1-a)+(o+gr)*a
save(calm(tone(L('pr-bg'),.95),230,730,70,330),'n-pr-bg',1170,82)
save(calm(tone(L('or-bg'),.92),340,740,120,345),'n-or-bg',1170,82)
save(calm(tone(L('sky-night'),.92),250,720,30,330),'n-sky-night',1170,82)
save(calm(tone(L('sky-dawn'),.80),250,720,50,700),'n-sky-dawn',1170,82)
# the practice paper joins the ivory of the other papers, from the foot of the hills down
p=calm(tone(L('pr-bg'),.95),230,730,70,330);h=p.shape[0];m=np.median(p[int(.5*h):int(.9*h),300:900].reshape(-1,3),axis=0);g=np.array([243,229,205.])/m;print('practice paper',m)
w=np.clip((np.arange(h)/h-.33)/.1,0,1)[:,None,None];w=w*w*(3-2*w);save(np.clip(p*(1+(g-1)*w),0,255),'n-pr-bg',1170,82)

def ivory(x,k=.75):
    l=x[...,:3].mean(2,keepdims=True)/IV.mean();x[...,:3]=np.clip(x[...,:3]*(1-k)+IV*np.power(np.clip(l,.02,2),np.array([.85,1.12,1.5]))*k,0,255);return x
save(ivory(paper(trim(key('pill-torn')),(.35,.35,.65,.6))),'n-pill',760)
y=paper(key('co-arch'),(.3,.4,.7,.7));y=(y+y[:,::-1])/2;save(y[700:2026],'n-archbody',1170)
