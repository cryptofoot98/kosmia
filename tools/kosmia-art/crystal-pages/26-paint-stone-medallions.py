# Crystal pages: the five tile medallions (Meaning, Uses, Zodiac, Chakra, Origins) repainted for each stone in its own colours
import sys,os
from gen14 import edit,ThreadPoolExecutor
from gen21 import ST
from PIL import Image
M={'meaning':((176,985),'a lotus flower under a small crescent moon','the lotus petals and the soft glow and mist around the flower'),
   'uses':((437,985),'a golden crescent moon above soft clouds','the bank of clouds and the glow on the horizon, with a few tiny crystals of the stone resting on the clouds'),
   'zodiac':((697,985),'golden constellations joined by fine lines','the soft nebula clouds and glow low in the sky behind the constellations'),
   'chakra':((176,1290),'a fine sacred-geometry mandala of thin lines with a small light at its centre','the mandala lines, the light at the centre and the glow behind it'),
   'origins':((437,1290),'a full golden moon over a mountain peak','the mountain, its slopes and the mist at its foot, as if the mountain were made of the stone')}
def job(a):
    st,m=a;(cx,cy),what,where=M[m];src='g24/_src-%s.png'%m
    if not os.path.exists(src):Image.open('g20/home.png').convert('RGB').crop((cx-100,cy-100,cx+100,cy+100)).resize((1024,1024),Image.LANCZOS).save(src)
    out='g24/%s-%s.png'%(m,st)
    if os.path.exists(out) and '-f' not in sys.argv:return a,'kept'
    p=("Repaint the first picture in the same soft hand-painted storybook watercolour style, the same size and composition: the same round medallion with its fine antique-gold rim and three tiny gold points, showing "+what+", on the same pale ivory paper. Keep the deep navy night sky with its small gold stars and keep every gold detail gold. "
       "The medallion was painted for an amethyst, so its accents are violet and lilac. Repaint it for another stone: "+ST[st]+" (the second picture shows this stone). Paint "+where+" in the true, rich, natural colours of this stone, luminous and colourful with a lively variety of tones, lights and shadows, as a painter would, never as a flat single-colour wash or a tinted filter. "
       "Nothing violet, purple or lilac remains anywhere. The sky stays deep navy blue, the rim and stars stay antique gold. Do not add text. Do not change the rim, the size or the position of the medallion.")
    return a,edit([src,'g21/_ref-%s.png'%st],p,out,size='1024x1024')
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-f'];sts=[x for x in a if x in ST] or list(ST);ms=[x for x in a if x in M] or list(M)
    for r in ThreadPoolExecutor(8).map(job,[(s,m) for s in sts for m in ms]):print(r,flush=True)
