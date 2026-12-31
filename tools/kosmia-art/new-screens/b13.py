from PIL import ImageDraw
U='C:/Users/eRic-/.claude/uploads/bc3cbdaa-65c9-442e-b1c0-93681a283a18/'
CB=Image.open(U+'c6385d21-image.png').convert('RGB');sx=CB.width/957
def cc(n,b,s=1.0):
    p=f'raw/_g_{n}.png';im=CB.crop(tuple(round(v*sx) for v in b));im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).save(p);return p
CA=cc('cab',(30,380,935,1475));PE=cc('ped',(385,560,585,785),3);FL=cc('fl',(20,150,260,420),2.4)
A='../k19/new/a/'
def place(n,ls):
    p=f'raw/_g_{n}.png';o=None
    for l in ls:
        im=Image.open(A+l+'.webp').convert('RGBA')
        if o is None:o=Image.new('RGBA',im.size,(20,35,63,255))
        im=im.resize((o.width,round(im.height*o.width/im.width)),Image.LANCZOS);o.alpha_composite(im,(0,max(0,o.height-im.height)))
    o.convert('RGB').save(p);return p
P1=place('p1',['n-s-lily-sky','n-s-lily-land','n-s-lily-fg']);P2=place('p2',['n-s-temple-sky','n-s-temple-arch','n-s-temple-fg']);P3=place('p3',['n-s-sun-sky','n-s-sun-land','n-s-sun-fg'])
# the shared plan: 1024 x 1536, two storeys of three niches, the middle one above larger
X=(197,512,827)
def plan(n,cells,gate=None):
    im=Image.new('RGB',(1024,1536),(70,96,130));d=ImageDraw.Draw(im)
    d.rectangle((40,640,984,1536),fill=(150,112,58));d.pieslice((262,500,762,1000),180,360,fill=(150,112,58))
    def arch(x,w,t,b,c=(24,20,26)):
        d.rounded_rectangle((x-w//2,t,x+w//2,b),radius=w//2,fill=c);d.rectangle((x-w//2,(t+b)//2,x+w//2,b),fill=c)
    for c in cells:arch(*c)
    if gate:arch(*gate,(120,150,150))
    p=f'raw/_g_{n}.png';im.save(p);return p
SIX=[(X[0],250,690,1060),(X[1],280,590,1060),(X[2],250,690,1060)]+[(x,250,1130,1490) for x in X]
LA=plan('la',SIX);LB=plan('lb',[(X[0],270,760,1240),(X[2],270,760,1240)],(X[1],290,600,1400))
G=" The FIRST reference is only a flat layout plan: keep every dark arched opening at exactly the same place, size and proportion as in the plan, evenly spaced and seen straight from the front, perfectly level and symmetrical. The second reference shows the technique and the carved gold arches to follow; the third shows the mood of the place. The painting fills the whole tall canvas edge to edge. The top 38 percent is open sky and distant landscape; between 27 and 36 percent of the height the middle of the picture stays calm and dark enough for pale lettering. The arched openings are EMPTY: inside each only a smooth deep dusk-dark hollow with a soft warm glow falling from the top of the arch, NO shelf, NO pedestal, NO crystal, NO statue, NO vase, NO plaque inside them. Flowers and climbing plants grow over the pillars and between the arches but never cover the openings. It is one real place in a garden at dusk, not a cupboard: stone, water, leaves and carved antique gold belong together. NO people, NO faces."
j('g-c1',[LA,CA,P1],'1024x1536',"An enchanted moonlit water garden, called The Lily. A two-storey garden arcade of pale silver-ivory stone with slim antique gold columns and gold arch mouldings stands in a still reflecting pool: three arched niches above, three below, the middle upper niche larger and crowned with a small gold ornament of a lily. Large white lilies with sage leaves climb the pillars and stand at the foot. Behind and above it a full moon, soft silver clouds, dark cypresses and a quiet lake. Silver, sage and ivory with antique gold."+G)
j('g-c2',[LA,CA,P2],'1024x1536',"An enchanted temple garden at night, called The Temple. A two-storey classical arcade of ivory marble with fluted columns, bronze capitals and gold arch mouldings: three arched niches above, three below, the middle upper niche larger, under a small pediment with an engraved gold compass star. Laurel and olive branches with bronze berries climb the columns and gather at the foot. Behind and above it a deep sapphire starry sky with fine engraved constellation lines, hills and a distant small temple. Sapphire, ivory marble and antique bronze."+G)
j('g-c3',[LA,CA,P3],'1024x1536',"An enchanted golden garden at sunrise, called The Sun. A two-storey garden arcade of warm honey stone with antique gold columns and gold arch mouldings: three arched niches above, three below, the middle upper niche larger and crowned with a small gold sun with a calm rayed disc and no face. Sunflowers, amber roses and golden leaves climb the pillars and gather at the foot. Behind and above it a dusty blue morning sky, champagne clouds lit from below, soft rays of light, terraced hills and a lake. Amber, champagne and antique gold with dusty blue, soft, never orange."+G)
j('g-c4',[LB,CA,P1],'1024x1536',"The entrance of an enchanted celestial garden, called The Beginning. A garden wall of pale stone with antique gold mouldings: in the middle a tall open arched gateway through which a pale path leads between flowers to a softly shining garden with a fountain and one golden light; to the left and to the right of the gateway one single tall arched niche. White roses, jasmine and small white flowers climb the wall and gather at the foot. Above the wall a navy evening sky with a slender golden crescent moon and a few stars, soft golden light rising from the garden. Ivory, sage and soft gold."+G.replace('The arched openings are EMPTY','The two niches are EMPTY'))
PD=" One object alone, seen straight from the front at eye level, perfectly symmetrical, centred, filling most of the canvas width. Top: a flat empty stone and antique gold plinth where a gemstone could stand, its top surface just visible as a thin ellipse. Directly under it, in front of the base, a wide blank ivory parchment name plate in a carved antique gold frame with small scalloped corners, twice as wide as it is tall; the plate is completely EMPTY and evenly light. NO crystal."
j('g-ped',[PE,CA],'1024x1024',"Paint the small garden pedestal with its name plate, in the manner of the reference, simple and elegant, pale stone with gold mouldings."+PD,True)
j('g-ped1',[PE,P1],'1024x1024',"Paint a more precious version of the pedestal with its name plate in the manner of the reference: silver-ivory stone and gold, two small white lilies at its sides, and in the middle of the plinth above the plate a small dark blue engraved medallion with a constellation in the shape of a lily."+PD,True)
j('g-ped2',[PE,P2],'1024x1024',"Paint a more precious version of the pedestal with its name plate in the manner of the reference: marble, bronze and gold, two small laurel sprays at its sides, and in the middle of the plinth above the plate a small sapphire engraved medallion with a constellation in the shape of a little temple."+PD,True)
j('g-ped3',[PE,P3],'1024x1024',"Paint a more precious version of the pedestal with its name plate in the manner of the reference: honey stone and gold, two small sunflowers at its sides, and in the middle of the plinth above the plate a small amber and blue engraved medallion with a constellation in the shape of a rayed sun."+PD,True)
BL=" Everything else is pure flat black #000000."
j('g-halo',[CA],'1024x1024',"A soft circular halo of golden light with very fine engraved rays and tiny gold dust, brightest in a ring, open and dim in the centre, fading gently to nothing well before the edges, antique gold."+BL)
j('g-mist',[CA],'1024x1024',"A delicate veil of pale celestial mist, thin silver-blue curls of vapour with a few tiny stars, lying lower in the picture and fading to nothing at every edge."+BL)
FG=" A band of flowers for the very front of a painting: they grow up from the bottom edge, tall in the lower left and lower right corners and very low, only leaves and petals, in the middle half. The upper two thirds of the canvas are empty background."
j('g-f1',[FL,P1],'1536x1024',"White lilies with sage leaves, buds and a few reeds."+FG,True)
j('g-f2',[FL,P2],'1536x1024',"Laurel and olive branches with bronze berries and a few small ivory flowers."+FG,True)
j('g-f3',[FL,P3],'1536x1024',"Sunflowers, amber roses and golden leaves, soft champagne colours."+FG,True)
j('g-f4',[FL,CA],'1536x1024',"White roses, jasmine and small ivory flowers with soft green leaves."+FG,True)
DT=" A page ornament for an antique illustrated gemstone manuscript: a wide open wreath-like composition. In the middle a large EMPTY round space, about 46 percent of the canvas width, where a gemstone will be placed; around it one thin engraved gold astrolabe ring with fine tick marks, tiny stars and small moon phases. Outside the ring botanical engraving with light watercolour grows from the lower left and lower right and reaches gracefully up both sides, open at the top. The empty centre and everything around the ornament is background colour."
j('g-d1',[FL,CA],'1536x1024',"Plants: white lilies, buds and sage leaves; accents of silver and gold."+DT,True)
j('g-d2',[FL,P2],'1536x1024',"Plants: laurel and olive branches with bronze berries; accents of sapphire and bronze."+DT,True)
j('g-d3',[FL,P3],'1536x1024',"Plants: small sunflowers, amber roses and golden leaves; accents of champagne and gold."+DT,True)
j('g-d4',[FL,CA],'1536x1024',"Plants: white roses, jasmine and small leaves; accents of soft gold."+DT,True)
