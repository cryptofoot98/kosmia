from PIL import Image
k=724/667
K=lambda *v:tuple(int(x*k) for x in v)
C={'horo':{'cats':K(25,490,645,615),'panel':K(20,630,650,1058),'tabs':K(25,410,645,472),'pill':K(85,1660,585,1722),'top':K(0,0,667,400)},
 'event':{'themes':K(28,1150,640,1358),'shell':K(30,515,640,650),'ship':K(30,668,640,815),'lantern':K(30,828,640,1090),'bowl':K(30,1470,640,1690),'btns':K(30,1735,640,1860)},
 'moon':{'plaque':K(70,340,600,480),'insight':K(45,490,625,640),'ritual':K(45,655,625,750),'twins':K(55,770,615,870),'row':K(60,930,605,995),'top':K(0,0,667,470)},
 'planets':{'table':K(30,405,640,875),'retro':K(30,930,640,1110),'arch':K(430,1130,667,1500),'chips':K(75,1500,590,1585)},
 'saved':{'card':(30,520,822,790),'tabs':(38,375,815,447)},
 'ritual':{'steps':K(45,580,630,870)}}
for p,d in C.items():
    im=Image.open('ref/sy-%s.png'%p).convert('RGB')
    for n,b in d.items():
        c=im.crop(b);s=max(2,min(4,1200//max(c.size)));c.resize((c.width*s,c.height*s),Image.LANCZOS).save('g17/zr-%s-%s.png'%(p,n))
ov=Image.open('ref/sy-overview.png').convert('RGB');c=ov.crop((968,632,1255,1022));c.resize((c.width*3,c.height*3),Image.LANCZOS).save('g17/zr-lib.png')
