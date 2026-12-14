# Sky sub-pages: each element repainted alone on a flat ground -> g/<name>-gen.png
import sys,json,os;sys.path.insert(0,r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art')
from oai import edit
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
BG=(252,223,174)
STYLE=(" Repaint it as clean, sharp, high-resolution artwork in the same soft hand-painted storybook style: antique gold with fine darker-gold outlines, gentle watercolour shading, calm muted colours (never orange, never neon); blue stays a deep calm blue."
 " The background must be ONE perfectly flat, uniform solid colour, exactly #FCDFAE, everywhere outside the painted subject: no paper texture, no grain, no vignette, no gradient, no cast shadow, no border, no frame, no panel. No text, no letters, no numbers, no buttons, no interface icons. Crisp edges, fine detail.")
KEEP=" Keep the same subject, composition, position, size and proportions as the reference."
E={
 'arch':('mercury',(140,222,710,490),(1536,1024),[],"A semicircular arched window of deep-blue night sky, edged along its curved top by a thin double gold line with one eight-pointed gold star at the very top centre. Inside the sky: gold four-pointed stars, tiny star dots and a few fine gold elliptical orbit lines. Soft cream-gold clouds billow along the bottom of the arch at both sides and melt away downward into the background. REMOVE the planet from the centre completely (only empty night sky with orbit lines there), and REMOVE the white flowers, leaves and branches at the sides."+KEEP),
 'branch':('mercury',(0,225,850,530),(1536,1024),[(262,225,592,530)],"Two separate magnolia branches, one at the far left and one at the far right, mirrored: each has one large open white-cream magnolia flower with a golden centre, olive-green leaves and small cream-gold buds on thin gold-brown stems reaching upward and inward. Between them is a wide empty flat background: no sky, no arch, no clouds, no planet, no parchment curl."+KEEP),
 'land':('mercury',(165,1060,690,1250),(1536,1024),[],"A wide, low panoramic landscape strip: soft lilac-blue mountains with pale snowy peaks, golden-olive forests and meadows, a winding pale-blue river, and a small warm sun low on the horizon at the right. Above the mountains the pale cream sky melts completely into the flat background. The strip is a plain rectangle that runs edge to edge with square corners: no rounded corners, no gold border."),
 'clouds':('mercury',(165,812,690,915),(1536,1024),[(300,830,560,915)],"Two soft billowing cream-gold clouds with a hint of pale blue sky behind them, one in the top left corner and one in the top right corner, each melting away softly toward the centre and downward into the flat background. Nothing in the middle: no star, no gold border, no rounded frame."),
 'bowl':('mercury',(545,1385,812,1568),(1536,1024),[],"A small deep-blue bowl with a gold rim, a gold crescent moon and gold stars painted on it, holding a lit candle flame, with pale steam curling upward, and white-cream flowers with olive leaves at both sides of its gold foot. Nothing else."+KEEP),
 'book':('mercury',(165,1060,690,1250),(1536,1024),[],"IGNORE the landscape subject of the reference and use only its painting style and palette. Paint instead: an open antique book with cream pages lying at the lower left, a golden quill feather resting across it, a few tiny gold four-pointed stars above it, and a very soft low bank of cream-gold cloud stretching to the right along the bottom that melts into the flat background. The right two thirds stay mostly empty."),
 'arm':('mercury',(165,1060,690,1250),(1536,1024),[],"IGNORE the landscape subject of the reference and use only its painting style and palette. Paint instead: an antique gold armillary sphere (astronomer's ringed globe on a small stand) at the lower right, a few tiny gold four-pointed stars beside it, and a very soft low bank of cream-gold cloud stretching to the left along the bottom that melts into the flat background. The left two thirds stay mostly empty."),
}
def prep(n):
    ref,box,(cw,ch),blank,desc=E[n]
    im=Image.open('ref/%s.png'%ref).convert('RGB');d=ImageDraw.Draw(im)
    for r in blank:d.rectangle(r,fill=BG)
    bw,bh=box[2]-box[0],box[3]-box[1];s=min(cw*.88/bw,ch*.80/bh)
    c=im.crop(box).resize((round(bw*s),round(bh*s)),Image.LANCZOS)
    C=Image.new('RGB',(cw,ch),BG);x0=(cw-c.width)//2;y0=(ch-c.height)//2;C.paste(c,(x0,y0));C.save('g/%s-in.png'%n)
    return dict(s=s,x0=x0,y0=y0,box=box,canvas=[cw,ch])
def run(n):
    m=prep(n);cw,ch=E[n][2]
    ok=edit(['g/%s-in.png'%n],"The reference shows this, on old paper: "+E[n][4]+STYLE,'g/%s-gen.png'%n,size='%dx%d'%(cw,ch))
    return n,m,ok
if __name__=='__main__':
    names=sys.argv[1:] or list(E)
    meta=json.load(open('g/meta.json')) if os.path.exists('g/meta.json') else {}
    with ThreadPoolExecutor(7) as ex:
        for n,m,ok in ex.map(run,names):
            if ok:meta[n]=m
    json.dump(meta,open('g/meta.json','w'),indent=1)
