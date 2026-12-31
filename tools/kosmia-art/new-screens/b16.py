CB=Image.open('C:/Users/eRic-/.claude/uploads/bc3cbdaa-65c9-442e-b1c0-93681a283a18/ee356572-image.png').convert('RGB')
CA='raw/_h_cab.png'
# six shelves out of the five that were painted: the exact plan for the second painting
a=Image.open('raw/h-cab.png').convert('RGB');k=1.28;T=248;P=352
ys=[round(v*k) for v in (194,506,820,1135,1450,1763)]
o=Image.new('RGB',(1120,2672),(255,0,255));o.paste(a.crop((0,0,1120,T)),(0,0))
for r in range(6):
    s=[0,1,2,3,2,4][r];q=a.crop((0,ys[s],1120,ys[s+1]))
    for x0,x1 in ((122,297),(349,525),(576,753)):
        l=q.crop((round((x0-3)*k),round(240*k),round((x1+3)*k),round(294*k)));c=round((x0+x1)/2*k);l=l.resize((258,82),Image.LANCZOS);q.paste(l,(c-129,round(296*k)-82))
    o.paste(q.resize((1120,P),Image.LANCZOS),(0,T+r*P))
o.paste(a.crop((0,ys[5],1120,2560)).resize((1120,2672-T-6*P),Image.LANCZOS),(0,T+6*P));o.save('raw/_h_six.png')
C=(" The FIRST reference is the exact design, roughly assembled: repaint it as ONE continuous finished painting with exactly the same composition: SIX shelves of three arched niches, eighteen niches in all, every niche, step, ivory label, shelf, crown and base at exactly the same place and size, straight from the front, level and symmetrical. Do not add or leave out a shelf. The climbing jasmine at the left and right must be repainted as one natural, irregular, unbroken plant from the base to the top of each pillar, light and airy, never covering a niche or a label. The SECOND reference gives the warmth and charm to come a little nearer to, but it has far too much gold: here the wood is warm dark walnut brown, matte, with slim turned wooden pillars between the niches with small plain carved wooden capitals; gold ONLY as one hair-thin worn antique line along each arch and along the crown, and the small muted sun. Nothing shiny. In every niche a soft WARM candle-like light falls from the top of the arch and fades down into deep dusk navy, a little lighter in the middle, so gemstones placed there later would stand out. The niches are EMPTY. The eighteen labels are blank soft ivory parchment with one hair-thin brown line inside the edge, wide, all the same size, completely EMPTY. Calm and noble; the gemstones that come later must be the only bright thing.")
j('h-six',['raw/_h_six.png',CA],'1120x2672',"One tall wooden collector's cabinet for gemstones, alone."+C,True)
j('h-six2',['raw/_h_six.png',CA],'1120x2672',"One tall antique walnut cabinet for eighteen gemstones, alone."+C,True)
