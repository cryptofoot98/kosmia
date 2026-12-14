from PIL import Image,ImageDraw
import numpy as np,cv2,os
OUT=r'C:/Users/eRic-/Downloads/kosmia/kosmia/public/k/a/'
ns=['ritual','sky','oracle','elements','journal','my-cosmos']
# scenes: A (reference proportions) + extension, blended in the water
for n in ns:
    a=np.asarray(Image.open('A-%s.png'%n).convert('RGB')).astype(float);e=np.asarray(Image.open('ext-%s.png'%n).convert('RGB')).astype(float)
    w=np.clip((np.arange(1632)-1540)/80,0,1)[:,None,None];out=e.copy();out[:1632]=a*(1-w)+e[:1632]*w
    out=out.round().astype('uint8')
    if n in('oracle','my-cosmos'):   # the painted star where the shared header divider's star goes
        m=np.zeros(out.shape[:2],'uint8');cv2.circle(m,(480,350),30,255,-1)
        if n=='oracle':m[372:]=0
        out=cv2.cvtColor(cv2.inpaint(cv2.cvtColor(out,cv2.COLOR_RGB2BGR),m,9,cv2.INPAINT_TELEA),cv2.COLOR_BGR2RGB)
    Image.fromarray(out).save('S-%s.png'%n);Image.fromarray(out).save(OUT+'s-%s.webp'%n.replace('my-',''),quality=88,method=6)
# frame
F=np.load('frame-k.npy');al=(F[...,3]>.2).astype('uint8')
nc,lab,st,_=cv2.connectedComponentsWithStats(al,8)
for i in range(1,nc):
    if st[i,cv2.CC_STAT_AREA]<60:F[lab==i,3]=0
F[533:1022,60:900,3]=0            # the inner laurel sprigs belong to Oracle's own art, not the shared border
F[900:1022,20:60,3]*=np.clip((np.arange(900,1022)-985)/30,0,1)[:,None]*0+ (np.arange(900,1022)>=1000)[:,None]
img=Image.fromarray((F*255).round().astype('uint8'),'RGBA')
img.crop((0,0,960,500)).save(OUT+'frame-top.webp',quality=92,method=6)
img.crop((0,990,960,1632)).save(OUT+'frame-bot.webp',quality=92,method=6)
img.crop((0,504,960,512)).save(OUT+'frame-side.webp',lossless=True)
img.save('frame-final.png')
for f in sorted(os.listdir(OUT)):print(f,os.path.getsize(OUT+f)//1024,'KB')
# journal grid
im=Image.open('S-journal.png').convert('RGB').crop((0,350,960,1650));d=ImageDraw.Draw(im)
for y in range(350,1650,50):
    d.line((0,y-350,960,y-350),fill=(255,0,0) if y%100==0 else (0,200,0))
    if y%100==0:d.rectangle((2,y-350,46,y-334),fill=(255,255,255));d.text((4,y-348),str(y),fill=(255,0,0))
for x in range(0,960,50):
    d.line((x,0,x,1300),fill=(255,0,0) if x%100==0 else (0,200,0))
    if x%100==0:d.rectangle((x,0,x+30,14),fill=(255,255,255));d.text((x+2,1),str(x),fill=(255,0,0))
im.resize((640,867)).save('gridj.jpg',quality=82)
