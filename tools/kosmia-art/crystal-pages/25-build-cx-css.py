# appends (or replaces) the Crystal pages block (cx) in or.css.src and rebuilds or.css; U(n) -> calc(var(--u)*n)
import re,subprocess,sys
SRC=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages/or.css.src'
A='/* ===== Crystal pages (cx) ===== */';Z='/* ===== end Crystal pages ===== */'
F="'EB Garamond',Georgia,serif"
INK='#231505';MAG='var(--k-magnolia,#FFF4DF)'
CARD='border:0 solid transparent;border-image:url(/k/a/e/cx-card.webp) 106 fill/U(53)/U(7) U(10) U(17) stretch'
PG={'meaning':960,'uses':1020,'zodiac':1010,'chakra':1100,'origins':1110,'care':970};B=420
css=r'''
&.cx .ox-sl{position:relative}
&.cx .cx-st{position:absolute;display:block;height:auto;max-width:none;pointer-events:none}
&.cx .cx-back{all:unset;opacity:1!important;visibility:visible!important;pointer-events:auto!important;display:block!important;position:absolute;z-index:4;left:U(178);top:U(68);width:U(76);height:U(76);background:url(/k/a/o/oy-i-back.webp) 50%/U(44) auto no-repeat;filter:brightness(0) invert(1) sepia(.45) saturate(1.6) brightness(.97);cursor:pointer;-webkit-tap-highlight-color:transparent}
/* the overview */
&.cx .cx-name{position:absolute;left:0;right:0;top:U(212);margin:0;font:italic 500 U(86)/1 FONT;text-align:center;color:INK}
&.cx .cx-name.lg{top:U(224);font-size:U(62)}
&.cx .cx-kw{position:absolute;left:0;right:0;top:U(308);margin:0;font:400 U(28)/1.2 FONT;text-align:center;color:INK}
&.cx .cx-intro{position:absolute;left:U(170);width:U(540);top:U(716);height:U(180);margin:0;display:flex;align-items:center;justify-content:center;font:400 U(27.5)/1.3 FONT;text-align:center;color:INK}
&.cx .cx-exp{position:absolute;left:0;right:0;top:U(903)}
&.cx .cx-exp .nm-sh{display:flex;align-items:center;justify-content:center;gap:U(18);margin:0 U(110);padding:0;border:0;background:none;white-space:nowrap}
&.cx .cx-exp .nm-sh span{font:500 U(22)/1.2 FONT;letter-spacing:.2em;text-transform:uppercase;color:INK}
&.cx .cx-tile{all:unset;position:absolute;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;padding-top:U(164);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.cx .cx-tile b{font:italic 500 U(29)/1.1 FONT;color:INK;white-space:nowrap}
&.cx .cx-tile span{margin-top:U(6);font:400 U(19.5)/1.15 FONT;color:INK;text-align:center}
&.cx .cx-tile:active{filter:brightness(.96)}
&.cx .cx-keep{position:absolute!important;left:U(150)!important;top:U(1556)!important;width:U(580)!important;height:U(82)!important;margin:0!important;display:flex!important;align-items:center;justify-content:center;gap:U(18)}
&.cx .cx-keep i{width:U(34);height:U(30);background:50%/contain no-repeat;filter:brightness(0) invert(1) sepia(.35) saturate(1.4)}
&.cx .cx-keep span{font:500 U(23)/1 FONT;letter-spacing:.2em;text-transform:uppercase;color:MAG}
&.cx .cx-links{position:absolute;left:0;right:0;top:U(1656);margin:0;display:flex;align-items:center;justify-content:center;gap:U(22)}
&.cx .cx-links .sy-lk{margin:0;font-size:U(25)!important}
&.cx .cx-links i{width:U(14);height:U(14);background:url(/k/a/c/ci-star.webp) 50%/contain no-repeat}
/* a chapter */
&.cx .cx-top{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center}
&.cx .cx-bd{width:U(112);height:U(116);background:50%/contain no-repeat}
&.cx .cx-tt{margin:U(8) 0 0;font:italic 500 U(60)/1.02 FONT;text-align:center;color:INK}
&.cx .cx-tt.lg{font-size:U(52)}
&.cx .cx-ts{margin:U(14) 0 0;font:400 U(27)/1.2 FONT;text-align:center;color:INK}
&.cx .nm-flow{margin-top:U(-10);margin-bottom:U(-300);padding-bottom:U(30)}
&.cx .nm-flow>*{position:relative}
&.cx .cx-card{box-sizing:border-box;margin:0 U(56);padding:U(30) U(44) U(32);CARD;text-align:left}
&.cx .cx-p{margin:0;font:400 U(30.5)/1.34 FONT;color:INK;text-align:left}
&.cx .cx-p.sm{font-size:U(26);font-style:italic}
&.cx .nm-flow .nm-sh{margin-top:U(26);margin-bottom:U(14)}
&.cx .cx-h{margin:U(30) 0 U(14);font:500 U(21)/1.2 FONT;letter-spacing:.2em;text-transform:uppercase;text-align:center;color:INK}
&.cx .cx-card.rows{padding:U(6) U(40)}
&.cx .cx-r{display:flex;align-items:center;gap:U(30);padding:U(22) 0 U(24)}
&.cx .cx-r+.cx-r{background:url(/k/a/c/ci-line-l.webp) 0 0/116% U(4) no-repeat}
&.cx .cx-i{flex:none;width:U(58);height:U(58);background:50%/contain no-repeat}
&.cx .cx-r p{margin:0;display:flex;flex-direction:column;gap:U(3)}
&.cx .cx-r b{font:500 U(29)/1.15 FONT;color:INK}
&.cx .cx-r span{font:400 U(26)/1.3 FONT;color:INK}
&.cx .cx-r.ck{gap:U(22);padding:U(18) 0 U(20)}
&.cx .cx-r.ck .cx-i{width:U(34);height:U(34)}
&.cx .cx-r.ck span{font-size:U(27)}
/* uses and rituals */
&.cx .cx-uses{display:flex;flex-direction:column;gap:U(24)}
&.cx .cx-use{padding:0 U(34) 0 U(40)}
&.cx .cx-use>summary{display:flex;align-items:center;gap:U(30);padding:U(30) 0 U(32);list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.cx .cx-use>summary::-webkit-details-marker{display:none}
&.cx .cx-use .cx-i{width:U(64);height:U(64)}
&.cx .cx-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:U(3)}
&.cx .cx-tx b{font:500 U(30)/1.15 FONT;color:INK}
&.cx .cx-tx span{font:400 U(25.5)/1.28 FONT;color:INK}
&.cx .cx-use .nm-chev{transition:transform .25s;filter:invert(.62) sepia(1) saturate(2.4) hue-rotate(-12deg) brightness(.92)}
&.cx .cx-use[open]>summary .nm-chev{transform:rotate(90deg)}
&.cx .cx-more{margin:0 U(20) 0 U(94);padding:U(18) 0 U(28);background:url(/k/a/c/ci-line-l.webp) 0 0/116% U(4) no-repeat}
/* three across: signs and cleansing methods */
&.cx .cx-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:U(18);margin:0 U(56)}
&.cx .cx-three .cx-card{margin:0;padding:U(22) U(8) U(24);display:flex;flex-direction:column;align-items:center;text-align:center;border-image-width:U(38);border-image-outset:U(5) U(7) U(12)}
&.cx .cx-three i{width:U(112);height:U(112);background:50%/contain no-repeat}
&.cx .cx-cl i{width:U(120);height:U(104)}
&.cx .cx-three i.cx-zm{width:U(136);height:U(136)}
&.cx .cx-three b{margin-top:U(10);font:italic 500 U(30)/1.1 FONT;color:INK}
&.cx .cx-cl b{font-style:normal;font-size:U(27)}
&.cx .cx-three span{margin-top:U(6);font:400 U(21)/1.2 FONT;color:INK;text-align:center}
&.cx .cx-pills{display:flex;justify-content:center;gap:U(14);margin:0 U(56)}
&.cx .cx-pills span{box-sizing:border-box;flex:1 1 0;display:flex;align-items:center;justify-content:center;height:U(72);border:0 solid transparent;border-image:url(/k/a/c/bc-tabon.webp) 0 100 fill/0 U(38)/U(8) U(2) stretch;font:400 U(27)/1 FONT;color:INK}
/* chakra */
&.cx .cx-card.ctr{margin-top:U(26);display:flex;flex-direction:column;align-items:center;text-align:center}
&.cx .cx-em{width:U(150);height:U(118);background:50%/contain no-repeat}
&.cx .cx-cn{margin:U(10) 0 0;font:500 U(33)/1.15 FONT;color:INK;text-align:center}
&.cx .cx-ck{margin:U(6) 0 0;font:400 U(25)/1.2 FONT;color:INK;text-align:center}
&.cx .nm-flow .cx-note{margin:U(30) U(90) 0}
/* the reader's sign, a ritual begun, a question for the journal */
&.cx .cx-me{display:flex;align-items:center;gap:U(16);margin:U(18) 0 0;padding-top:U(18);background:url(/k/a/c/ci-line-l.webp) 0 0/116% U(4) no-repeat}
&.cx .cx-me .cx-i{width:U(40);height:U(40)}
&.cx .cx-me span{font:italic 500 U(27)/1.3 FONT;color:INK;text-align:left}
&.cx .cx-sg{position:relative}
&.cx .cx-sg.me{filter:drop-shadow(0 0 U(9) rgba(201,150,62,.7))}
&.cx .cx-three .cx-sg em{position:absolute;left:0;right:0;top:U(-15);margin:0 auto;width:U(170);height:U(32);display:flex;align-items:center;justify-content:center;border:0 solid transparent;border-image:url(/k/a/c/rl-pill.webp) 0 80 fill/0 U(16)/0 stretch;font:500 U(14.5)/1 FONT;font-style:normal;letter-spacing:.16em;text-transform:uppercase;color:MAG}
&.cx .cx-pills span.me{border-image:url(/k/a/c/rl-pill.webp) 0 80 fill/0 U(38)/U(6) U(4) stretch;color:MAG}
&.cx .cx-more p{margin:0;font:italic 400 U(25.5)/1.36 FONT;color:INK;text-align:left}
&.cx .cx-more .cx-go{display:flex!important;align-items:center;justify-content:center;width:U(470)!important;height:U(72)!important;margin:U(20) 0 0!important}
&.cx .cx-refl{display:flex;align-items:flex-start;gap:U(26)}
&.cx .cx-refl .cx-i{width:U(56);height:U(56);margin-top:U(4)}
&.cx .cx-refl>div{flex:1;min-width:0}
&.cx .cx-q{margin:0;font:italic 400 U(29)/1.32 FONT;color:INK;text-align:left}
&.cx .cx-refl .sy-lk{margin:U(12) 0 0;font-size:U(26)!important}
&.cx-rit .nm-flow .sy-steps{margin-top:U(10)}
'''.replace('CARD',CARD)
for n,T in PG.items():
    css+="&.cx-%s .nm-gap{background-image:url(/k/a/e/cx-%s-gap.webp)}\n&.cx-%s .nm-gap::before{background-image:url(/k/a/e/cx-%s.webp);background-position:0 calc(var(--u)*-%d + 1px)}\n&.cx-%s .nm-gap::after{background-image:url(/k/a/e/cx-%s.webp);background-position:0 U(-%d)}\n"%(n,n,n,n,T,n,n,1980-B-140)
css=re.sub(r'-webkit-text-fill-color:[^;}]+;?','',css)
css=re.sub(r'(?<![\w-])(font|color|letter-spacing|text-transform|text-align):([^;}!]+)(?=[;}])',r'\1:\2!important',css)
css=re.sub(r'(?<![\w-])color:([^;}]+)!important(?!;-webkit-text-fill)',r'color:\1!important;-webkit-text-fill-color:\1!important',css)
css=re.sub(r'U\((-?[\d.]+)\)',r'calc(var(--u)*\1)',css).replace('FONT',F).replace('INK',INK).replace('MAG',MAG)
s=open(SRC,encoding='utf8').read()
if A in s:s=s[:s.index(A)]+s[s.index(Z)+len(Z):]
css=re.sub(r'([&§])\.cx([ -])',lambda m:m.group(1)+('.cx.cx.cx.cx' if m.group(2)==' ' else '.cx.cx.cx.cx-')+('' if m.group(2)=='-' else ' '),css)
s=s.rstrip('\n')+'\n'+A+css+Z+'\n'
open(SRC,'w',encoding='utf8',newline='\n').write(s)
print(subprocess.run([sys.executable,'build-css.py'],cwd=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages',capture_output=True,text=True).stdout)
