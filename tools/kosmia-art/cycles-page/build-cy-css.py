# appends (or replaces) the My Cosmic Cycles block (cy) in or.css.src and rebuilds or.css; U(n) -> calc(var(--u)*n)
import re,subprocess,sys
SRC=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages/or.css.src'
A='/* ===== My Cosmic Cycles (cy) ===== */';Z='/* ===== end My Cosmic Cycles ===== */'
F="'EB Garamond',Georgia,serif"
INK='#231505';MAG='var(--k-magnolia,#FFF4DF)'
C='/k/a/c/'
CARD='border:0 solid transparent;border-image:url(/k/a/c/cy-card.webp) 80 fill/U(38)/0 stretch'
T,B=560,1120
css=r'''
&.cy .nm-orn{display:none}
&.cy .nm-t{top:U(194);font-size:U(48)!important;letter-spacing:.16em!important}
&.cy .cy-who{position:absolute;left:0;right:0;top:U(254);margin:0;font:500 U(22)/1.3 FONT;letter-spacing:.2em;text-transform:uppercase;text-align:center;color:INK}
&.cy .nm-lead{top:U(322);font-size:U(29)!important}
&.cy .nm-flow>*{position:relative}
&.cy .nm-flow{margin-top:U(-178);margin-bottom:U(-640);padding-bottom:U(20)}
&.cy .nm-gap{background-image:url(/k/a/c/cy-cyc-gap.webp)}
&.cy .nm-gap::before{background-image:url(/k/a/c/cy-cyc.webp);background-position:0 calc(var(--u)*-TT + 1px)}
&.cy .nm-gap::after{background-image:url(/k/a/c/cy-cyc.webp);background-position:0 U(-BB)}
/* tabs */
&.cy .cy-tabs{display:flex;justify-content:center;margin:0 U(80) U(8)}
&.cy .cy-tabs button{all:unset;box-sizing:border-box;flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:U(16);height:U(76);margin:0 U(-5);border:0 solid transparent;border-image:url(/k/a/c/bc-tabon.webp) 0 100 fill/0 U(40)/U(8) U(2) stretch;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.cy .cy-tabs button[aria-checked=true]{z-index:1;border-image:url(/k/a/c/rl-pill.webp) 0 80 fill/0 U(40)/U(6) U(4) stretch}
&.cy .cy-tabs span{font:500 U(25)/1 FONT;letter-spacing:.2em;text-transform:uppercase;color:INK}
&.cy .cy-tabs [aria-checked=true] span{color:MAG}
&.cy .cy-tabs button::before,&.cy .cy-tabs button::after{content:'';width:U(17);height:U(17);background:url(/k/a/c/ci-star.webp) 50%/contain no-repeat;opacity:.95}
&.cy .cy-tabs [aria-checked=true]::before,&.cy .cy-tabs [aria-checked=true]::after{filter:brightness(1.7) saturate(.6)}
/* chapter rows */
&.cy .cy-rows{display:flex;flex-direction:column;gap:U(14);margin:0 U(66) 0 U(72)}
&.cy .cy-row{box-sizing:border-box;CARD}
&.cy .cy-row>summary{display:flex;align-items:center;gap:U(16);padding:U(14) U(22) U(16) 0;list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.cy .cy-row>summary::-webkit-details-marker{display:none}
&.cy .cy-med{flex:none;width:U(168);height:U(162);margin:U(-6) 0 U(-8) U(-30);background:50% 50%/contain no-repeat}
&.cy .cy-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:U(4);text-align:left}
&.cy .cy-k{font:500 U(17)/1.25 FONT;letter-spacing:.1em;text-transform:uppercase;color:INK}
&.cy .cy-row strong{font:500 U(34)/1.1 FONT;color:INK}
&.cy .cy-c{font:500 U(18)/1.25 FONT;letter-spacing:.17em;text-transform:uppercase;color:INK}
&.cy .cy-d{margin:U(2) 0 0;font:400 U(24)/1.3 FONT;color:INK}
&.cy .cy-row .nm-chev,&.cy .cy-chip .nm-chev{transition:transform .25s}
&.cy .cy-row[open]>summary .nm-chev{transform:rotate(90deg)}
&.cy .cy-more{margin:0 U(30) 0 U(168);padding:U(16) 0 U(24);background:url(/k/a/c/ci-line-l.webp) 0 0/100% U(5) no-repeat}
&.cy .cy-more p{margin:0 0 U(6);font:italic 400 U(23)/1.35 FONT;color:INK;text-align:left}
&.cy .cy-more .sy-lk{margin:U(10) 0 0;font-size:U(25)!important}
/* short-term */
&.cy .cy-sh{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:U(12);margin:0 U(56)}
&.cy .cy-chip{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:U(7);min-height:U(112);padding:U(14) U(8) U(14) U(12);CARD;border-image-width:U(30);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.cy .cy-pl{flex:none;width:U(50);height:U(50);background:50%/contain no-repeat;filter:drop-shadow(0 U(2) U(3) rgba(60,36,8,.35))}
&.cy .cy-chip .cy-tx{gap:U(1);overflow-wrap:anywhere}
&.cy .cy-chip strong{font:500 U(24)/1.1 FONT;color:INK}
&.cy .cy-h{font:400 U(23)/1.1 FONT;color:INK}
&.cy .cy-chip .cy-c{margin-top:U(4);font-size:U(12.5);letter-spacing:.03em;overflow-wrap:normal;line-height:1.3}
&.cy .cy-chip .nm-chev{width:U(16);margin-left:U(-2);background-size:auto U(20)}
&.cy .cy-chip[aria-expanded=true]{filter:drop-shadow(0 0 U(8) rgba(201,150,62,.55))}
&.cy .cy-chip[aria-expanded=true] .nm-chev{transform:rotate(90deg)}
&.cy .cy-open{box-sizing:border-box;margin:U(14) U(56) 0;padding:U(24) U(40) U(10);CARD;text-align:left}
&.cy .cy-open p{margin:0}
&.cy .cy-open .cy-t{margin:U(4) 0;font:500 U(34)/1.1 FONT;color:INK}
&.cy .cy-open .cy-d{margin-top:U(6)}
&.cy .cy-open .cy-more{margin:U(14) 0 0}
/* the chapters ahead */
&.cy .cy-tl{box-sizing:border-box;margin:0 U(50);padding:U(30) U(46) U(40) U(44);border:0 solid transparent;border-image:url(/k/a/c/cy-tl.webp) 100 fill/U(48)/0 stretch}
&.cy .cy-th,&.cy .cy-tr{display:grid;grid-template-columns:U(230) 1fr;align-items:center}
&.cy .cy-th>span:last-child{position:relative;height:U(34)}
&.cy .cy-th em{position:absolute;top:0;transform:translateX(-50%);font:400 U(21)/1 FONT;font-style:normal;color:INK;white-space:nowrap}
&.cy .cy-th em:nth-child(1){left:0}&.cy .cy-th em:nth-child(2){left:50%}&.cy .cy-th em:nth-child(3){left:100%;transform:translateX(-80%)}
&.cy .cy-tb{position:relative;padding-top:U(14)}
&.cy .cy-g{position:absolute;top:0;bottom:U(-12);left:calc(var(--u)*223);right:U(-7);background:url(/k/a/c/cy-tri.webp) 0 0/U(14) U(12) no-repeat,url(/k/a/c/cy-tri.webp) 50% 0/U(14) U(12) no-repeat,url(/k/a/c/cy-tri.webp) 100% 0/U(14) U(12) no-repeat,url(/k/a/c/cy-dotsv.webp) U(5) U(12)/U(4) 100% no-repeat,url(/k/a/c/cy-dotsv.webp) 50% U(12)/U(4) 100% no-repeat,url(/k/a/c/cy-dotsv.webp) calc(100% - var(--u)*5) U(12)/U(4) 100% no-repeat;opacity:.85}
&.cy .cy-tr{min-height:U(44)}
&.cy .cy-tr>span{padding-right:U(10);font:400 U(23)/1.15 FONT;color:INK;text-align:left}
&.cy .cy-tr>i{position:relative;display:block;height:U(18)}
&.cy .cy-tr b{position:absolute;top:0;bottom:0;border:0 solid transparent;border-image:url(/k/a/c/cy-bar-g.webp) 0 20 fill/0 U(9)/0 stretch}
&.cy .cy-tr b.md{border-image-source:url(/k/a/c/cy-bar-b.webp)}
&.cy .nm-flow .cy-disc{margin:U(26) U(90) 0}
&.cy .nm-flow .cy-none{margin:U(30) U(90)}
&.cy .nm-flow .cy-need{margin-top:U(60)}
/* continue your journey, on the closing lake */
&.cy .cy-end{position:absolute;left:0;right:0;top:U(690)}
&.cy .cy-end .nm-sh{display:flex;align-items:center;justify-content:center;gap:U(22);margin:0 U(90) U(18);padding:0;border:0;background:none;white-space:nowrap}
&.cy .cy-end .nm-sh span{font:500 U(24)/1.2 FONT;letter-spacing:.17em;text-transform:uppercase;color:INK}
&.cy .cy-go{display:flex;justify-content:center;gap:U(18)}
&.cy .cy-end .cy-pill{display:flex!important;align-items:center;justify-content:center;width:U(320)!important;height:U(80)!important;margin:0!important;padding:0!important;border:0 solid transparent!important;border-image:url(/k/a/c/bc-tabon.webp) 0 100 fill/0 U(40)/U(8) U(2) stretch!important;background:none!important;box-shadow:none!important}
&.cy .cy-end .cy-pill span{font:500 U(22)/1 FONT;letter-spacing:.18em;text-transform:uppercase;color:INK}
'''.replace('CARD',CARD).replace('TT',str(T)).replace('BB',str(1980-B-140))
css=re.sub(r'-webkit-text-fill-color:[^;}]+;?','',css)
css=re.sub(r'(?<![\w-])(font|color|letter-spacing|text-transform|text-align):([^;}!]+)(?=[;}])',r'\1:\2!important',css)
css=re.sub(r'(?<![\w-])color:([^;}]+)!important(?!;-webkit-text-fill)',r'color:\1!important;-webkit-text-fill-color:\1!important',css)
css=re.sub(r'U\((-?[\d.]+)\)',r'calc(var(--u)*\1)',css).replace('FONT',F).replace('INK',INK).replace('MAG',MAG)
s=open(SRC,encoding='utf8').read()
if A in s:s=s[:s.index(A)]+s[s.index(Z)+len(Z):]
css=re.sub(r'([&§])\.cy ',lambda m:m.group(1)+'.cy.cy.cy.cy ',css)
s=s.rstrip('\n')+'\n'+A+css+Z+'\n'
open(SRC,'w',encoding='utf8',newline='\n').write(s)
print(subprocess.run([sys.executable,'build-css.py'],cwd=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages',capture_output=True,text=True).stdout)
