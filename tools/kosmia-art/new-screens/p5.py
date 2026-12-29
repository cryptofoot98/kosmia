from proc import *
x=trim(key('phases'));l=x[...,:3].mean(2)/255;l=np.clip((l-.35)/.6,0,1)[...,None]
a=np.array([128,88,38.]);b=np.array([214,172,98.]);save(np.dstack([a*(1-l)+b*l,x[...,3]]),'n-phases-gold',700)
save(tone(paper(trim(key('pill-torn')),(.35,.35,.65,.6)),.8),'n-pill',760)
