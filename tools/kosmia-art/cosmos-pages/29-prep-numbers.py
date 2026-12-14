from PIL import Image
C={'home':{'card1':(14,340,710,590),'card2':(14,624,710,880)},
 'life':{'medal':(25,478,335,792),'icons':(30,1030,172,1712),'marks':(205,1745,300,1960),'compass':(15,235,270,470)},
 'name':{'sec':(0,400,724,850),'icons':(40,860,250,1425),'tablet':(40,1505,485,1730),'bow':(225,1798,505,1850),'still':(20,240,260,420)},
 'year':{'vig':(28,268,255,545),'disc':(262,298,398,422),'b1':(28,790,698,922),'b2':(28,966,698,1090),'b3':(28,1132,698,1252),'b4':(28,1292,698,1416),'strip':(40,680,690,745),'table':(40,1500,686,1762)}}
for p,d in C.items():
    im=Image.open('ref/nm-%s.png'%p).convert('RGB')
    for n,b in d.items():
        c=im.crop(b);s=max(2,min(4,1200//max(c.size)));c.resize((c.width*s,c.height*s),Image.LANCZOS).save('g14/zr-%s-%s.png'%(p,n))
