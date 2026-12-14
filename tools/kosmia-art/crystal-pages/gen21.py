# Crystal pages: the same painting with only the stone repainted, once for each crystal and page
import sys,os
from gen14 import edit,ThreadPoolExecutor
from PIL import Image
E='c:/Users/eRic-/Downloads/kosmia/kosmia/public/k/a/e/'
ST={
 'clear-quartz':'a cluster of clear, colourless, glass-like quartz crystal points with pale silvery-white facets and faint cool highlights',
 'rose-quartz':'a large rough natural chunk of soft pale pink rose quartz, translucent and milky, with gentle facets',
 'citrine':'a cluster of golden-yellow citrine crystal points, warm honey-yellow (never orange), on a pale base',
 'black-tourmaline':'a cluster of black tourmaline: glossy jet-black columns with fine lengthwise striations and soft grey highlights',
 'selenite':'a cluster of white selenite: long, silky, satin-white translucent blades and wands with fine fibrous lines',
 'labradorite':'a large rough piece of labradorite: dark grey stone whose faces flash with luminous blue, teal and a little gold',
 'moonstone':'a large rounded piece of moonstone: milky translucent white with a soft blue inner glow',
 'tigers-eye':'a large piece of tiger\u2019s eye: silky golden-brown stone with shimmering bands of gold and dark brown',
 'carnelian':'a large piece of carnelian: glossy translucent warm red-orange stone with soft lighter bands',
 'lapis-lazuli':'a large rough piece of lapis lazuli: deep royal blue stone flecked with tiny gold pyrite and a few white veins',
 'green-aventurine':'a large rough piece of green aventurine: soft translucent sage-green stone with a faint sparkle',
 'smoky-quartz':'a cluster of smoky quartz crystal points: translucent grey-brown, like smoke, darker at the tips',
 'obsidian':'a large piece of obsidian: glossy black volcanic glass with smooth curved shell-like fracture faces and bright highlights',
 'amazonite':'a large rough piece of amazonite: calm blue-green turquoise stone with fine pale white streaks',
 'sodalite':'a large rough piece of sodalite: deep blue stone with white veins and patches',
 'garnet':'a cluster of garnet crystals: deep wine-red, faceted rounded crystals on a dark rocky base',
 'fluorite':'a cluster of fluorite: translucent cubic crystals banded in soft green and violet',
}
# page: (crop box in the 880x1920 painting, what to change)
PGS={
 'home':((120,300,760,748),'the large purple amethyst cluster in the centre of the picture, resting on the stone ledge between the white flowers'),
 'meaning':((120,440,760,888),'the large purple amethyst cluster resting on the clouds'),
 'uses':((40,500,680,948),'the large purple amethyst cluster resting on the clouds at the left of the candle bowl'),
 'zodiac':((120,520,760,968),'the large purple amethyst cluster resting on the clouds in front of the zodiac wheel'),
 'care':((120,400,760,848),'the purple amethyst cluster resting in the golden bowl'),
 'origins':((0,480,880,1040),None),
}
def job(pg,st):
    box,what=PGS[pg];base=Image.open('g20/%s.png'%pg).convert('RGB');c=base.crop(box);w,h=c.size
    src='g21/_src-%s.png'%pg
    if not os.path.exists(src):c.resize((w*2,h*2),Image.LANCZOS).save(src)
    ref='g21/_ref-%s.png'%st
    if not os.path.exists(ref):
        i=Image.open(E+'st-%s.webp'%st).convert('RGBA');b=Image.new('RGB',(512,512),(247,228,198));i=i.resize((440,round(i.height*440/i.width)),Image.LANCZOS);b.paste(i,(36,(512-i.height)//2),i);b.save(ref)
    d=ST[st]
    if pg=='origins':
        p=("Repaint the first picture EXACTLY as it is, in the same soft hand-painted storybook watercolour style, the same size, the same composition, the same mountains, sky, clouds, rocky ground and soft faded edges, changing ONLY the mineral: instead of the two broken-open geodes lined with purple amethyst, paint in the same places on the rocky ground, at the same sizes, natural raw rock outcrops of the stone of the second picture: at the RIGHT a large rough brown rock broken open to show "+d+" inside it, and at the LEFT a smaller broken rock showing the same stone, with a few small fragments of it on the ground between them. The stone must look like the second picture: same colour and character. Nothing purple remains unless the stone itself is purple. Do not move, add or remove anything else. No text.")
    else:
        p=("Repaint the first picture EXACTLY as it is, in the same soft hand-painted storybook watercolour style, the same size and the same composition, with every other thing unchanged (clouds, glow, flowers, leaves, objects, background, soft faded edges), changing ONLY one thing: replace "+what+" with "+d+", the same stone as in the second picture (same colour and character), painted large, sharp and luminous, in exactly the same place, about the same width and height as the amethyst it replaces, resting naturally with the same soft shadow beneath it. Nothing purple remains of the amethyst. Do not move, add or remove anything else. No text.")
    out='g21/%s-%s.png'%(pg,st)
    if os.path.exists(out) and '-f' not in sys.argv:return pg,st,'kept'
    return pg,st,edit([src,ref],p,out,size='%dx%d'%(w*2,h*2))
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='-f'];pgs=a[0].split(',') if a and a[0]!='all' else list(PGS);sts=a[1].split(',') if len(a)>1 and a[1]!='all' else list(ST)
    jobs=[(p,s) for p in pgs for s in sts]
    for r in ThreadPoolExecutor(12).map(lambda j:job(*j),jobs):print(r)
