# repaint every Ritual sub-page element as its own layer: reference crop on a flat ground -> image model -> rp/<name>-gen.png
import sys,json,os;sys.path.insert(0,r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art')
from oai import edit
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
BG=(252,223,174)
STYLE=(" Repaint it as clean, sharp, high-resolution artwork in the same soft hand-painted storybook style: antique gold with fine darker-gold outlines, gentle watercolour shading, calm muted colours (never orange, never neon). Keep the same subject, composition, position, size and proportions as the reference."
 " The background must be ONE perfectly flat, uniform solid colour, exactly #FCDFAE, everywhere: no paper texture, no grain, no vignette, no gradient, no cast shadow on the background, no border, no frame, no panel. No text, no letters, no numbers, no buttons, no interface icons. Crisp edges, fine detail.")
# name: (ref, box, canvas, blank rects in design px, description)
E={
 'crown':('reflect',(40,225,812,425),(1536,1024),[(60,300,800,425),(640,225,812,300)],"A small ornament: one eight-pointed gold star in the top centre, with one long, very thin, elegant gold arc line sweeping out from each side of the star and curving gently downward toward the left and right edges, each line tapering to a fine point. Nothing else."),
 'h-head':('horo',(40,225,812,392),(1536,1024),[(640,225,812,300),(0,225,90,300)],"A radiant gold sun with a calm face in the centre, three gold crescent moons on each side descending in an arc (the left ones opening right, the right ones opening left), two tiny four-pointed stars, and one long thin gold arc line on each side above the moons. The lower rays of the sun are complete. Nothing else."),
 'h-med':('horo',(130,520,722,800),(1536,1024),[(130,752,722,800)],"A round medallion with a gold rim holding an EMPTY deep-blue night sky with only a few tiny gold stars (remove the zodiac symbol completely, nothing in the centre), set in front of two half-domes of pale blue starry sky, with soft cream clouds at both sides and small white flowers with green leaves at the foot of the medallion. Each cloud is a complete, rounded, billowing cloud with a soft curved underside that melts away into the background; no cloud is cut off in a straight line, and there is empty background below the clouds."),
 'h-moon':('horo',(238,1585,616,1712),(1536,1024),[],"A small golden full moon with soft craters, a little cream cloud at its lower right, tiny gold four-pointed stars and fine dots to the left and right of it. Nothing else."),
 'i-lotus':('intent',(92,300,760,600),(1536,1024),[],"A pale pink-cream lotus flower glowing in a gold bowl decorated with moon phases, a thin gold halo circle with fine light rays and little stars behind it, a lit cream candle in a gold holder on each side, green leafy sprigs with small white flowers around, and a very faint soft ground shadow beneath. No star ornament or arc line above the halo."),
 'i-feather':('intent',(652,955,768,1118),(1024,1024),[],"One slender golden quill feather, its nib pointing down-left, drawn with fine gold lines and soft cream-gold barbs. Nothing else."),
 'q-mirror':('reflect',(150,688,700,1082),(1536,1024),[],"An ornate oval gold standing mirror whose glass shows a full moon over a calm blue sea with a path of moonlight and soft clouds, white magnolia flowers with green leaves at both sides of its foot, a few tiny gold four-pointed stars around it, and a very faint soft ground shadow. Nothing else."),
 'q-sprigs':('reflect',(64,602,788,702),(1536,1024),[(170,602,665,702)],"Two separate, very pale and delicate botanical sketches in faint cream-gold line: a small flower with leaves at the far left, and a small leafy sprig with a flower at the far right. Wide empty flat background between them. Keep them pale and faint."),
 'u-medal':('unwind',(115,315,730,480),(1536,1024),[],"A round medallion with a gold rim holding a golden full moon in a blue-grey starry night sky, with soft cream-lilac clouds drifting behind and in front at both sides, and a few gold four-pointed stars left and right. The clouds fade softly into the background. Nothing else."),
 'u-moons':('unwind',(148,815,706,948),(1536,1024),[],"Three separate small golden moons in a row with wide gaps between them: a round full moon with soft craters on the left, a crescent moon with a gentle sleeping face in profile in the middle, and a round full moon with soft craters on the right. Each has a fine darker-gold outline. Nothing else, nothing between them."),
 'u-bowl':('unwind',(165,1095,690,1440),(1536,1024),[],"A deep-blue tea bowl decorated with a gold crescent moon and stars, pale steam curling up from it, a lit cream candle at its right, sprigs of lavender at the left, small white flowers and green leaves at its foot, a soft cream cloth beneath, and a very faint warm glow behind. The glow fades softly into the background."),
 'w-card':('whisper',(235,714,611,1256),(1024,1536),[],"The back of one tarot card, upright and perfectly straight, with rounded corners and a thin gold edge: deep navy blue with a radiant gold sun with a calm face in the centre inside a fine gold circle, a small crescent moon above and below, white lilies with green leaves in the four corners, tiny gold stars. The card has no shadow and no glow around it."),
}
def prep(n):
    ref,box,(cw,ch),blank,desc=E[n]
    im=Image.open('ref/%s.png'%ref).convert('RGB');d=ImageDraw.Draw(im)
    for r in blank:
        # blank with the local paper colour so no text reaches the model
        d.rectangle(r,fill=im.getpixel((r[0]+2,r[1]+2)) if n!='crown' else im.getpixel((120,440)))
    bw,bh=box[2]-box[0],box[3]-box[1];s=min(cw*.88/bw,ch*.80/bh)
    c=im.crop(box).resize((round(bw*s),round(bh*s)),Image.LANCZOS)
    C=Image.new('RGB',(cw,ch),BG);x0=(cw-c.width)//2;y0=(ch-c.height)//2;C.paste(c,(x0,y0));C.save('rp/%s-in.png'%n)
    return dict(s=s,x0=x0,y0=y0,box=box,canvas=[cw,ch])
def run(n):
    m=prep(n);cw,ch=E[n][2]
    ok=edit(['rp/%s-in.png'%n],"The reference shows this, on old paper: "+E[n][4]+STYLE,'rp/%s-gen.png'%n,size='%dx%d'%(cw,ch))
    return n,m,ok
if __name__=='__main__':
    names=sys.argv[1:] or list(E)
    meta=json.load(open('rp/meta.json')) if os.path.exists('rp/meta.json') else {}
    with ThreadPoolExecutor(6) as ex:
        for n,m,ok in ex.map(run,names):
            if ok:meta[n]=m
    json.dump(meta,open('rp/meta.json','w'),indent=1)
