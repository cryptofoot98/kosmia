import sys,threading
from PIL import Image
from oai import edit
E={'ritual':"deep celestial-navy night lake water with the moon's soft golden reflection continuing straight down",
'sky':"deep blue night lake water with the golden reflection continuing straight down, soft cloud reflections",
'oracle':"calm pale-blue lake water with the sun's golden reflection continuing straight down, soft cloud reflections",
'elements':"calm pale-blue lake water with the sun's golden reflection continuing straight down, soft cloud reflections",
'journal':"calm pale-blue lake water with the sun's golden reflection continuing straight down, soft cloud reflections",
'my-cosmos':"the grassy shore with small cream flowers, the stone and the hem of her dress on the left, and calm lake water with soft golden reflection on the right"}
def run(n):
    a=Image.open('A-%s.png'%n).convert('RGB');c=Image.new('RGB',(960,2080),(128,128,128));c.paste(a,(0,0));c.save('ext-in-%s.png'%n)
    m=Image.new('RGBA',(960,2080),(0,0,0,255));m.paste((0,0,0,0),(0,1568,960,2080));m.save('ext-mask.png')
    edit(['ext-in-%s.png'%n],"Only the grey band at the bottom of this canvas is unfinished. Leave the entire upper illustration exactly as it is, unchanged and in the same position, and paint only the grey band so the scene continues seamlessly downward: "+E[n]+". Same soft watercolour texture and colours. No objects, no text, no border.",'ext-%s.png'%n,size='960x2080',mask='ext-mask.png')
ts=[threading.Thread(target=run,args=(n,)) for n in (sys.argv[1:] or E)]
[t.start() for t in ts];[t.join() for t in ts]
