import numpy as np
from PIL import Image
from key11 import prep,cut,save
A=prep('g11/pcA.png');B=prep('g11/pcB2.png');F=.86
P={}
P['pc-search']=save(cut(*A,(121,235,68,955),F),'pc-search')
P['pc-write']=save(cut(*A,(310,443,65,958),F),'pc-write')
P['pc-row']=save(cut(*A,(517,746,71,952),F),'pc-row')
P['pc-btn']=save(cut(*A,(1168,1298,68,955),F),'pc-btn')
P['pc-rule']=save(cut(*A,(1363,1412,104,916),0),'pc-rule')
sw=cut(*B,(141,261,92,938),F,pad=14)            # whole switch
W=sw.shape[1];gold=sw[:,:480].copy();right=sw[:,W//2:];empty=np.concatenate([right[:,::-1],right],1)
P['pc-sw']=save(empty,'pc-sw')
g=cut(*B,(141,261,92,548),1.0,pad=14);P['pc-swon']=save(g[:,:g.shape[1]-10],'pc-swon')
P['pc-tabon']=save(cut(*B,(355,502,66,366),.92,pad=8),'pc-tabon')
P['pc-tab']=save(cut(*B,(355,502,372,656),F,pad=4),'pc-tab')
P['pc-panel']=save(cut(*B,(587,923,82,944),F),'pc-panel')
P['pc-medal']=save(cut(*B,(997,1106,747,855),1.0),'pc-medal')
P['pc-heart-o']=save(cut(*B,(1011,1100,169,262),0),'pc-heart-o')
P['pc-heart']=save(cut(*B,(1013,1095,375,462),0),'pc-heart')
P['pc-check']=save(cut(*B,(1016,1086,577,644),1.0),'pc-check')
P['pc-title']=save(cut(*B,(1171,1261,218,810),0),'pc-title')
P['pc-div']=save(cut(*B,(1338,1402,134,895),0),'pc-div')
bg=Image.open('g10/readings.png').convert('RGB').crop((0,900,880,1500)).resize((1320,900))
c=Image.new('RGB',(1320*2,900));c.paste(bg,(0,0));c.paste(bg,(1320,0))
x=y=20;col=0
for n,im in P.items():
    im=im.copy();im.thumbnail((620,200))
    if y+im.height>880:col+=1;y=20
    c.paste(im,(20+col*660,y),im);y+=im.height+16
c.save('out11/sheet.jpg',quality=90)
