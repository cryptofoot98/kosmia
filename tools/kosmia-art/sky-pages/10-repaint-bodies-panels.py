# Sky sub-pages, second pass: the three tile panels, the divider, the tile star, and the ten bodies
import sys,json,os;sys.path.insert(0,r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art')
from oai import edit
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
BG=(252,223,174);MG=(255,0,255)
FLAT=" Everything OUTSIDE the subject must be ONE perfectly flat, uniform solid colour, exactly #FCDFAE: no paper texture, no grain, no vignette, no gradient, no cast shadow. No text, no letters, no numbers, no interface icons. Clean, sharp, high-resolution hand-painted storybook artwork: antique gold with fine darker-gold outlines, gentle watercolour shading, calm muted colours (never orange, never neon)."
PANEL=("One horizontal card with generously rounded corners, the same shape, size and position as the card in the first reference image. It has the same border: a fine double antique-gold line with a tiny curled flourish in each corner. Inside the border the whole card is painted: soft billowing cream-gold clouds with a hint of pale blue sky in the two top corners, and a calm luminous ivory-cream sky filling the middle (this middle must stay plain and light, it will carry text later). ")
E={
 'p-land':(['card'],PANEL+"Along the bottom inside the card: the same wide landscape as the reference, lilac-blue mountains with pale peaks, golden-olive forests and meadows, a winding pale-blue river and a small warm sun low on the horizon at the right, its mist rising softly into the ivory sky. REMOVE all the text and REMOVE the gold star at the top centre."+FLAT),
 'p-book':(['card','wide'],PANEL+"Do NOT paint the landscape. Instead, along the bottom inside the card: at the lower LEFT an open antique book with cream pages and a tall golden quill feather standing in it (as glimpsed on the half-hidden left card of the second reference image); at the lower RIGHT a small brass inkwell with a short lit cream candle; low soft cream-gold mist joining them along the bottom edge, and a few tiny gold four-pointed stars. The upper two thirds of the card stay plain luminous ivory. No text, no large star at the top centre."+FLAT),
 'p-arm':(['card','wide'],PANEL+"Do NOT paint the landscape. Instead, along the bottom inside the card: at the lower RIGHT an antique gold armillary sphere on a small stand with a golden quill feather leaning behind it (as glimpsed on the half-hidden right card of the second reference image); at the lower LEFT a rolled parchment scroll with a small brass compass; low soft cream-gold mist joining them along the bottom edge, and a few tiny gold four-pointed stars. The upper two thirds of the card stay plain luminous ivory. No text, no large star at the top centre."+FLAT),
 'orn':(['orn'],"A horizontal ornamental divider, exactly as in the reference: one eight-pointed gold star in the centre, two gold crescent moons on each side of it (the inner ones larger, all opening toward the star as in the reference), and a long thin gold line on each side ending in a small arrow-like point toward the centre. Nothing else."+FLAT),
 'tstar':(['tstar'],"One eight-pointed antique-gold star with four long points and four short points, faceted like the reference. Nothing else."+FLAT),
}
BOD={'mercury':"the planet Mercury: a grey-beige stone globe covered in round craters",'venus':"the planet Venus: a warm golden-amber globe with soft swirling cloud bands and a few shallow craters",'mars':"the planet Mars: a rust-red globe with darker markings, craters and a pale polar cap",'jupiter':"the planet Jupiter: a globe with cream, tan and russet horizontal cloud bands and the oval Great Red Spot",'saturn':"the planet Saturn: a pale gold banded globe with its wide flat rings tilted, the rings passing in front and behind the globe",'uranus':"the planet Uranus: a smooth pale teal-green globe with faint soft bands",'neptune':"the planet Neptune: a deep blue globe with paler blue streaks of cloud",'pluto':"the dwarf planet Pluto: a pale beige-cream globe with soft brown patches and a lighter heart-shaped plain",'moon':"the full Moon: a pale silver-cream globe with soft grey seas and small craters, fully lit, no shadow",'sun':"the Sun: a radiant antique-gold sun with a calm classical face and a ring of alternating long and short pointed rays"}
def canvas(src,box,size,bg,frac=.86):
    im=Image.open(src).convert('RGBA');
    if box:im=im.crop(box)
    s=min(size[0]*frac/im.width,size[1]*frac/im.height);c=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    C=Image.new('RGB',size,bg);x0=(size[0]-c.width)//2;y0=(size[1]-c.height)//2;C.paste(c,(x0,y0),c);return C,dict(s=s,x0=x0,y0=y0,box=box)
def prep():
    R='ref/mercury.png';m={}
    im=Image.open(R).convert('RGB');d=ImageDraw.Draw(im);im.save('g/_r.png')
    C,m['card']=canvas('g/_r.png',(150,800,703,1262),(1536,1024),BG,.8);C.save('g/card-in.png')
    C,_=canvas('g/_r.png',(10,790,840,1270),(1536,1024),BG,.92);C.save('g/wide-in.png')
    C,m['orn']=canvas('g/_r.png',(135,560,715,618),(1536,1024),BG,.9);C.save('g/orn-in.png')
    C,m['tstar']=canvas('g/_r.png',(392,822,470,894),(1024,1024),BG,.6);C.save('g/tstar-in.png')
    C,_=canvas('g/_r.png',(325,262,525,462),(1024,1024),MG,.7);C.save('g/style-in.png')
    json.dump(m,open('g/meta2.json','w'),indent=1)
def run(n):
    if n in E:
        refs,pr=E[n];size='1024x1024' if n=='tstar' else '1536x1024'
        return n,edit(['g/%s-in.png'%r for r in refs],pr,'g/%s-gen.png'%n,size=size)
    src='C:/Users/eRic-/Downloads/kosmia/kosmia/public/v22/a/'+('fullmoon' if n=='moon' else 'p-'+n)+'.webp'
    C,_=canvas(src,None,(1024,1024),MG,.6 if n in('saturn','sun') else .7);C.save('b/%s-in.png'%n)
    pr=("Repaint the first image as sharp, high-resolution artwork: "+BOD[n]+". Keep its identity, colours and main features, the same size and position, centred. Paint it in the style of the globe in the second image: an antique hand-engraved storybook illustration with fine stippling and hatching, soft warm light from the upper left, gentle shading toward the lower right"+("" if n=='sun' else ", and a thin luminous pale-gold rim of light around the edge of the globe")+". Calm, muted, rich colours; never neon."
        " The background must be ONE perfectly flat, uniform solid magenta, exactly #FF00FF, everywhere outside the body: no glow, no halo, no shadow, no stars, no texture, no border. No text.")
    return n,edit(['b/%s-in.png'%n,'g/style-in.png'],pr,'b/%s-gen.png'%n,size='1024x1024')
if __name__=='__main__':
    prep();names=sys.argv[1:] or list(E)+list(BOD)
    with ThreadPoolExecutor(8) as ex:
        for n,ok in ex.map(run,names):print(n,ok)
