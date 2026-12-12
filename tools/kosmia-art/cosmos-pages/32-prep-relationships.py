from PIL import Image
k=724/667
C={'list':{'rows':(430,655,820,1245),'row':(35,655,820,800),'cmp':(35,1295,820,1405),'add':(35,390,820,545)},
 'compare':{'swans':(0,335,850,615),'sel':(55,770,795,970)},
 'empty':{'pic':tuple(int(v*k) for v in (40,335,630,885))},
 'daniel':{'scene':tuple(int(v*k) for v in (0,290,667,505)),'icons':tuple(int(v*k) for v in (55,550,125,910)),'exp':tuple(int(v*k) for v in (45,1232,155,1568)),'birth':tuple(int(v*k) for v in (30,718,640,978)),'conn':tuple(int(v*k) for v in (30,998,640,1168)),'btns':tuple(int(v*k) for v in (85,1598,585,1768))},
 'theo':{'add':tuple(int(v*k) for v in (30,722,635,1102)),'reads':tuple(int(v*k) for v in (30,1612,635,1748))},
 'remove':{'dlg':(25,630,830,1285)}}
for p,d in C.items():
    im=Image.open('ref/rl-%s.png'%p).convert('RGB')
    for n,b in d.items():
        c=im.crop(b);s=max(2,min(4,1200//max(c.size)));c.resize((c.width*s,c.height*s),Image.LANCZOS).save('g15/zr-%s-%s.png'%(p,n))
