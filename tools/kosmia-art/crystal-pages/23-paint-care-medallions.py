# Crystal pages: the small Care medallion (a crystal on its lotus) repainted with each stone
import sys,os
from gen14 import edit,ThreadPoolExecutor
from gen21 import ST
from PIL import Image
BOX=(597,1190,797,1390)
def job(st):
    src='g23/_src.png'
    if not os.path.exists(src):Image.open('g20/home.png').convert('RGB').crop(BOX).resize((1024,1024),Image.LANCZOS).save(src)
    out='g23/%s.png'%st
    if os.path.exists(out) and '-f' not in sys.argv:return st,'kept'
    p=("Repaint the first picture EXACTLY as it is, in the same soft hand-painted storybook watercolour style, the same size and composition: the same round medallion with its fine antique-gold rim and three tiny gold points, the same deep violet-blue starry sky with small gold stars inside it, the same pale lotus petals at the bottom and the same pale ivory paper around it. Change ONLY the crystal standing on the lotus inside the medallion: instead of the purple amethyst points paint "+ST[st]+", the same stone as in the second picture (same colour and character), small, sharp and softly glowing, in the same place and about the same size. Nothing purple remains of the amethyst crystal. Do not move, add or remove anything else. No text.")
    return st,edit([src,'g21/_ref-%s.png'%st],p,out,size='1024x1024')
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-f'] or list(ST)
    for r in ThreadPoolExecutor(8).map(job,a):print(r)
