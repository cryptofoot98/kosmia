from proc import *
save(tone(L('sky-dawn'),.80),'n-sky-dawn',1170,82);save(tone(L('sky-day'),.82,.96),'n-sky-day',1170,82);save(tone(L('sky-gold'),.80),'n-sky-gold',1170,82);save(tone(L('sky-night'),.92),'n-sky-night',1170,82)
for a,b in(('land-day2','n-land-day'),('land-night','n-land-night')):save(tone(key(a),.95),b,1170,82)
save(black('sun'),'n-sun',900);save(black('smoke'),'n-smoke',300)
m=L('moon');h,w,_=m.shape;g=m.max(2)>40;ys,xs=np.where(g);cy,cx=(ys.min()+ys.max())/2,(xs.min()+xs.max())/2;r=(xs.max()-xs.min())/2-3
Y,X=np.mgrid[:h,:w];a=np.clip(r-np.hypot(Y-cy,X-cx)+.5,0,1)*255;save(trim(np.dstack([m,a]),0),'n-moon',420)
box=(.35,.35,.65,.6)
for n in 'persp intent horo reflect closing unwind'.split():save(paper(trim(key('card-'+n)),box),'n-card-'+n,640)
save(paper(trim(key('pill-torn')),box),'n-pill',620);save(paper(trim(key('path-strip')),box),'n-path',1050);save(paper(trim(key('step-strip')),box),'n-step',1000)
for n,w in(('cushion',760),('incense',420),('lily-branch',420),('lily-corner',520),('emb-lotus',300),('emb-six',240),('book',480),('compass',240),('phases',700),('h-tarot',800),('h-arm',620),('h-dream',700),('h-sign',700),('or-table',1170),('ball',330),('star',160)):save(trim(key(n)),'n-'+n,w)
save(paper(trim(key('rec-card')),(.4,.3,.9,.8)),'n-rec',1050);save(paper(trim(key('or-parch')),box),'n-orparch',1100)
save(paper(trim(key('tile')),box),'n-tile',300);save(paper(trim(key('plaque')),box),'n-plaque',620)
for n in('btn-dark','btn-gold','btn-ivory'):
    x=trim(key(n));x=(x+x[:,::-1])/2;save(x,'n-'+n,620)
for n in 'ic path portrait blue'.split():save(trim(key('w-'+n)),'n-w-'+n,560)
