# appends (or replaces) the second Oracle sub-pages block (oy) in or.css.src and rebuilds or.css; U(n) -> calc(var(--u)*n)
import re,subprocess,sys
SRC=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages/or.css.src'
A='/* ===== Oracle sub-pages II (oy) ===== */';Z='/* ===== end Oracle sub-pages II ===== */'
F="'EB Garamond',Georgia,serif"
INK='#231505';MAG='var(--k-magnolia,#FFF4DF)';CH='var(--k-champagne,#E7C88B)'
O='/k/a/o/oy-'
def pill(n,H,h):return 'border:0 solid transparent;border-image:url(%s%s.webp) 0 %d fill/0 U(%.1f)/0 stretch'%(O,n,H//2,h/2)
css=r'''
&.oy .nm-t{top:U(206)}&.oy .nm-lead{top:U(268);font-size:U(29)!important;white-space:nowrap}&.oy .nm-orn{display:none}
&.oy .nm-flow>*{position:relative}
&.oy .nm-flow{padding-bottom:U(30)}
&.oy-num .nm-flow{margin-top:U(-10);margin-bottom:U(-70)}
&.oy-sync .nm-t{top:U(214)}&.oy-sync .nm-lead{top:U(272);line-height:1.22!important}
&.oy-sync .nm-flow{margin-top:U(-10);margin-bottom:U(-150)}
&.oy-pat .nm-t{top:U(192);font-size:U(46)!important}&.oy-pat .nm-lead{top:U(248);font-size:U(26)!important;line-height:1.2!important}
&.oy-pat .nm-flow{margin-top:U(0);margin-bottom:U(-270)}
&.oy-nread .nm-t{top:U(186);font-size:U(44)!important;letter-spacing:.2em!important}&.oy-nread .nm-lead{top:U(244);font-size:U(26)!important}
&.oy-nread .nm-flow{margin-top:U(-30);margin-bottom:U(-30)}
&.oy-arch :is(.nm-t,.nm-lead,.oy-kick){padding-right:U(56)}&.oy-arch .nm-t{top:U(204);font-size:U(44)!important;letter-spacing:.14em!important;color:MAG;text-shadow:none!important}&.oy-arch .nm-lead{top:U(262);font-size:U(30)!important;line-height:1.22!important;color:MAG}
&.oy-arch .oy-kick{left:0;right:0;top:U(166);margin:0;font:500 U(21)/1 FONT;letter-spacing:.34em;text-transform:uppercase;text-align:center;color:CH}
&.oy-arch .nm-flow{margin-top:U(-56);margin-bottom:U(-240);min-height:U(560)}
&.oy-dream .nm-t{top:U(208);font-size:U(40)!important;letter-spacing:.14em!important}&.oy-dream .nm-lead{top:U(260);font-size:U(27)!important}
&.oy-dream .nm-flow{margin-top:U(16);margin-bottom:U(-70)}
'''
for k,T,B in [('num',720,580),('nread',700,840),('sync',860,580),('pat',680,520),('arch',640,620),('dream',640,360)]:
    css+='&.oy-%s .nm-gap{background-image:url(%s%s-gap.webp)}&.oy-%s .nm-gap::before{background-image:url(%s%s.webp);background-position:0 calc(var(--u)*-%d + 1px)}&.oy-%s .nm-gap::after{background-image:url(%s%s.webp);background-position:0 U(-%d)}\n'%(k,O,k,k,O,k,T,k,O,k,1980-B-140)
css+=r'''
/* forms */
&.oy .oy-form{padding:0 U(56)}
&.oy .oy-lb{display:block;margin:U(26) 0 U(10);padding:0;font:500 U(33)/1.2 FONT;letter-spacing:0;text-transform:none;color:INK;text-align:left}
&.oy .oy-lb.big{font-size:U(38)}
&.oy .oy-lb em{font:italic 400 U(29)/1.2 FONT;margin-left:U(10)}
&.oy .oy-in{box-sizing:border-box;display:flex;align-items:center;height:U(124);margin:0 U(-8)!important;padding:0 U(56) U(6)!important;border-radius:0!important;background:none!important;box-shadow:none!important;PILL_IN}
§.oy :is(.oy-in input,.oy-area textarea){box-sizing:border-box;display:block;flex:1;width:100%!important;max-width:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;outline:0!important;background:none!important;box-shadow:none!important;font:400 max(16px,U(33))/1.3 FONT!important;color:INK!important;-webkit-text-fill-color:INK!important;-webkit-appearance:none;appearance:none;resize:none}
§.oy .oy-in input{height:U(90)!important;padding:0!important}
§.oy .oy-area textarea{height:U(150)!important;padding:U(26) U(150) U(20) U(40)!important}
§.oy .oy-area.tall textarea{height:U(210)!important}
§.oy .oy-area:not(.qg):not(.qb) textarea{height:U(420)!important;padding-right:U(40)!important}
§.oy :is(.oy-in input,.oy-area textarea)::placeholder{font-style:italic;color:var(--ox-ink)!important;-webkit-text-fill-color:var(--ox-ink)!important;opacity:.78}
&.oy .oy-area{box-sizing:border-box;position:relative;margin:0 U(-8)!important;padding:U(6) U(6) U(14)!important;border-radius:0!important;background:none!important;box-shadow:none!important;border:0 solid transparent!important;border-image:url(/k/a/o/oy-area.webp) 80 fill/U(60)/0 stretch!important}
&.oy .oy-q{position:absolute;pointer-events:none;background:50% 100%/contain no-repeat}
&.oy .qg .oy-q{right:U(-34);bottom:U(-22);width:U(176);height:U(160)}
&.oy .qb .oy-q{right:U(18);bottom:U(22);width:U(104);height:U(150)}
&.oy .oy-coins{display:flex;justify-content:space-between;margin:U(4) U(4) 0}
&.oy .oy-coins button{all:unset;box-sizing:border-box;display:grid;place-items:center;width:U(100);height:U(103);padding-bottom:U(4);background:url(/k/a/o/oy-coin.webp) 50% 50%/100% 100% no-repeat;font:500 U(36)/1 FONT;color:CH;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s}
&.oy .oy-coins button.sm{font-size:U(29)}
&.oy .oy-coins button[aria-pressed=true]{color:MAG;transform:scale(1.1);filter:brightness(1.18)}
&.oy .oy-dv{display:block;margin:U(22) auto U(6);background:50% 50%/contain no-repeat}
&.oy .oy-dv.dn{width:U(560);height:U(62);background-image:url(/k/a/o/oy-div-num.webp)}
&.oy .oy-dv.ds{width:U(700);height:U(110);margin:U(-26) auto U(-6);background-image:url(/k/a/o/oy-div-sync.webp)}
&.oy .nm-flow .oy-st span{display:flex;align-items:center;gap:U(34)}
&.oy .oy-st span::before,&.oy .oy-st span::after{content:'';width:U(34);height:U(36);background:url(/k/a/j/pc-star.webp) 50%/contain no-repeat;filter:brightness(1.7) saturate(.6)}
&.oy .oy-disc{left:U(385);top:U(420);width:U(160);height:U(100);display:grid;place-items:center;margin:0;font:600 U(112)/1 FONT;color:#7a5312;text-shadow:0 0 U(14) rgba(255,246,214,.9)}
&.oy .oy-disc.sm{font-size:U(66)}&.oy .oy-disc.xs{font-size:U(46)}
&.oy .oy-rows{display:flex;flex-direction:column;gap:U(14);margin:0 U(40)}
&.oy .oy-form .oy-rows{margin:0 U(-8)}
&.oy .oy-row{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:U(26);min-height:U(118);padding:U(10) U(40) U(10) U(30);cursor:pointer;-webkit-tap-highlight-color:transparent;border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch}
&.oy .oy-rn{flex:none;display:grid;place-items:center;width:U(84);height:U(86);background:url(/k/a/o/oy-coin.webp) 50%/100% 100% no-repeat;font:500 U(30)/1 FONT;color:CH}
&.oy .oy-rn.sm{font-size:U(22)}
&.oy .oy-ri{flex:none;width:U(80);height:U(80);background:50%/contain no-repeat}
&.oy .oy-row .nm-chev{margin-left:auto}
/* synchronicities */
&.oy .oy-voice{all:unset;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:U(2);width:U(784);height:U(147);margin:U(10) U(-8) 0;padding:0 U(300) U(4) U(150);background:url(/k/a/o/oy-voice.webp) 50%/100% 100% no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.oy .oy-voice strong{font:500 U(35)/1.15 FONT;color:INK;white-space:nowrap}
&.oy .oy-voice span{font:italic 400 U(25)/1.15 FONT;color:var(--ox-ink);white-space:nowrap}
&.oy .oy-voice.on{filter:brightness(1.05) saturate(1.2)}
&.oy .oy-feels{display:grid;grid-template-columns:repeat(3,U(248));justify-content:space-between;row-gap:U(14);margin:U(6) U(-8) 0}
&.oy .oy-feels button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:U(4);width:U(248);height:U(108);padding-top:U(2);background:url(/k/a/o/oy-feel.webp) 50%/100% 100% no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.oy .oy-feels button[aria-checked=true]{background-image:url(/k/a/o/oy-feel-on.webp)}
&.oy .oy-fi{display:block;width:U(64);height:U(44);background:50%/contain no-repeat}
&.oy .oy-feels span{font:500 U(21)/1 FONT;letter-spacing:.2em;text-transform:uppercase;color:#2c1b09}
&.oy .oy-feels button[aria-checked=true] span{font-weight:700}
&.oy .oy-gom{all:unset;box-sizing:border-box;display:grid;place-items:center;width:U(740);height:U(150);margin:U(26) auto 0;padding-bottom:U(6);background:url(/k/a/o/oy-btnm.webp) 50%/100% 100% no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.oy .oy-gom span{font:500 U(28)/1 FONT;letter-spacing:.24em;text-transform:uppercase;color:MAG}
/* number reading */
&.oy .oy-mnum{left:U(343);top:U(367);width:U(200);height:U(190);display:grid;place-items:center;margin:0;font:italic 500 U(112)/1 FONT;color:#3a2208}
&.oy .oy-mnum.sm{font-size:U(78)}&.oy .oy-mnum.xs{font-size:U(52)}
&.oy .oy-rbn{left:U(183);top:U(540);width:U(520);height:U(90);overflow:visible}
&.oy .oy-rbn text{font-family:FONT;font-style:italic;font-weight:500;fill:#2a1908}
&.oy .oy-date{display:flex;align-items:center;justify-content:center;gap:U(18);margin:0 0 U(18)!important;font:italic 400 U(30)/1 FONT;color:INK}
&.oy .oy-dm{width:U(30);height:U(30);background:50%/contain no-repeat;filter:sepia(1) saturate(2.4) brightness(1.5)}
&.oy .oy-dm.r{transform:scaleX(-1)}
&.oy .nm-flow .oy-pn{margin-top:0!important;padding:U(26) U(56) U(26)}
&.oy .nm-flow .oy-pn .nm-sh{margin:0 0 U(12)!important}
&.oy .nm-flow .oy-pn p{font:400 U(31)/1.34 FONT!important}
&.oy .nm-flow .oy-pn .oy-when{margin-top:U(12)!important;font-size:U(27)!important;text-align:center!important}
&.oy .oy-when b{font-style:italic;font-weight:600;color:INK}
&.oy .nm-flow>.nm-div{margin:U(4) U(260)!important}
&.oy .oy-scroll{box-sizing:border-box;margin:U(6) U(40) 0;padding:U(24) U(30) U(34);border:0 solid transparent;border-image:url(/k/a/o/oy-scroll.webp) 44 110 56 110 fill/U(34) U(84) U(43) U(84)/0 stretch}
&.oy .nm-flow .oy-scroll h2{margin:0 0 U(8)!important;padding:0!important;border:0!important;background:none!important;font:500 U(25)/1.2 FONT!important;letter-spacing:.18em!important;text-transform:uppercase!important;color:#2a1908!important;text-align:center!important}
&.oy .nm-flow .oy-scroll p{margin:0!important;font:italic 400 U(29)/1.3 FONT!important;color:INK!important;text-align:center!important;text-wrap:balance}
&.oy .oy-end{position:absolute;left:0;right:0;top:U(366);bottom:auto!important;height:auto;margin:0!important;gap:U(14)!important}
&.oy .oy-end .nm-btn{width:U(560)!important}
/* dream patterns */
&.oy .oy-stats{display:flex;justify-content:space-between;margin:U(6) U(40) U(14)}
&.oy .oy-stat{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;width:U(392);height:U(92);padding:0 U(20) U(4) U(100);background:50%/100% 100% no-repeat}
&.oy .oy-stat.moon{background-image:url(/k/a/o/oy-stat-moon.webp)}&.oy .oy-stat.star{background-image:url(/k/a/o/oy-stat-star.webp)}
&.oy .oy-stat b{font:500 U(46)/.9 FONT;color:INK}
&.oy .oy-stat span{font:500 U(18)/1.2 FONT;letter-spacing:.16em;text-transform:uppercase;color:#2c1b09;white-space:nowrap}
&.oy .oy-tabs button[aria-selected=true]{color:INK;font-weight:700;border-image:url(/k/a/j/pc-tabon.webp) 14 fill/U(8)/U(4) 0 stretch}
&.oy .oy-pr{border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch}
&.oy .oy-pr>summary{box-sizing:border-box;display:flex;align-items:center;gap:U(26);min-height:U(124);padding:U(8) U(34) U(8) U(22);list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.oy .oy-pr>summary::-webkit-details-marker{display:none}
&.oy .oy-ov{flex:none;position:relative;display:block;width:U(126);height:U(104);background:url(/k/a/o/oy-fr-oval.webp) 50%/100% 100% no-repeat}
&.oy .oy-ov .oy-art{position:absolute;left:6.4%;top:6.6%;width:85.4%!important;height:82.2%!important;margin:0!important;border:0!important;border-radius:50%!important;box-shadow:none!important;object-fit:cover}
&.oy .oy-noart{position:absolute;left:28%;top:24%;width:44%;height:44%;background:50%/contain no-repeat;filter:brightness(2.4) sepia(1)}
&.oy .nm-flow .oy-pr .nm-at strong{font:500 U(37)/1.1 FONT!important;color:INK!important}
&.oy .nm-flow .oy-pr .nm-at>span{font:italic 400 U(26)/1.2 FONT!important;color:var(--ox-ink)!important}
&.oy .oy-n{margin-left:auto;font:400 U(28)/1 FONT;color:INK;white-space:nowrap}
&.oy .oy-pr .nm-chev{margin-left:U(4);transform:none}
&.oy .oy-pr[open]>summary .nm-chev{transform:rotate(90deg)}
&.oy .oy-pb{padding:U(4) U(44) U(26)}
&.oy .nm-flow .oy-pb p{margin:0 0 U(12)!important;font:400 U(29)/1.34 FONT!important;color:var(--ox-ink)!important;text-align:left!important}
&.oy .nm-flow .oy-pb p b{font-weight:600;color:INK}
&.oy .nm-flow .oy-pb .nm-k{margin-top:U(16)!important;color:INK!important}
&.oy .nm-flow .oy-pb .sy-q{text-align:center!important;font-style:italic!important}
&.oy .oy-ent{all:unset;display:block;margin:0 0 U(8);font:400 U(29)/1.25 FONT;color:INK;text-decoration:underline;text-decoration-color:var(--k-gold,#B88A40);text-underline-offset:U(6);cursor:pointer}
&.oy .oy-ent em{display:inline-block;min-width:U(190);font-style:italic;color:var(--ox-ink)}
&.oy .nm-flow>.oy-rows+.oy-scroll{margin-top:U(22)}
/* dream archive */
&.oy .oy-find{margin:0 U(46) U(20)!important}
&.oy .oy-list{display:flex;flex-direction:column;gap:U(12);margin:0 U(34)}
&.oy .oy-month{display:flex;align-items:center;justify-content:center;gap:U(24);margin:U(14) 0 U(6)!important}
&.oy .oy-month span{font:500 U(27)/1 FONT;letter-spacing:.22em;text-transform:uppercase;color:#2a1908;white-space:nowrap}
&.oy .oy-month i{flex:1;height:U(44);background:100% 50%/auto 100% no-repeat}
&.oy .oy-month.a i{background-image:url(/k/a/o/oy-month-a.webp)}&.oy .oy-month.b i{height:U(50);background-image:url(/k/a/o/oy-month-b.webp)}
&.oy .oy-month i+span+i{transform:scaleX(-1)}
&.oy .oy-card{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:U(30);min-height:U(214);padding:U(16) U(30) U(18) U(22);cursor:pointer;-webkit-tap-highlight-color:transparent;border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch}
&.oy .oy-af{flex:none;position:relative;display:block;width:U(150);height:U(175);background:url(/k/a/o/oy-fr-arch2.webp) 50%/100% 100% no-repeat}
&.oy .oy-af .oy-art{position:absolute;left:8.4%;top:6.2%;width:80.4%!important;height:82.4%!important;margin:0!important;border:0!important;border-radius:U(61) U(61) U(3) U(3)!important;box-shadow:none!important;object-fit:cover}
&.oy .oy-cb{flex:1;min-width:0;display:flex;flex-direction:column;gap:U(6)}
&.oy .oy-cb strong{display:flex;align-items:baseline;justify-content:space-between;gap:U(14);font:500 U(40)/1.1 FONT;color:INK}
&.oy .oy-cb strong em{flex:none;font:italic 400 U(23)/1 FONT;color:var(--ox-ink)}
&.oy .oy-cx{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:400 U(27)/1.24 FONT;color:INK;text-align:left}
&.oy .oy-cr{display:flex;align-items:center;gap:U(22);margin-top:U(8);min-height:U(50)}
&.oy .oy-ci{display:flex;align-items:center;gap:U(24);padding-right:U(22);background:url(/k/a/j/pc-vline.webp) 100% 50%/U(3) U(44) no-repeat}
&.oy .oy-di{display:block;width:U(42);height:U(42);background:50%/contain no-repeat}
&.oy .oy-tag{box-sizing:border-box;display:block;padding:U(6) U(22) U(8);font:italic 400 U(28)/1.1 FONT;color:INK;white-space:nowrap;border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(17)/U(3) stretch}
&.oy .oy-tag em{color:var(--ox-ink);margin-right:U(6)}
&.oy .oy-card>.nm-chev{flex:none}
&.oy .nm-flow .oy-rec{width:U(580)!important}
&.oy .oy-tail{background-position:0 100%;transform:scaleY(-1)}
&.oy :is(.oy-row,.oy-card) .nm-chev{transform:none}
&.oy .nm-flow .nm-sh i{background:url(/k/a/c/ci-star.webp) 100% 50%/U(24) auto no-repeat,url(/k/a/c/ci-line-l.webp) 0 50%/calc(100% - var(--u)*30) U(6) no-repeat}
&.oy .nm-flow .nm-sh i:last-child{background:url(/k/a/c/ci-star.webp) 0 50%/U(24) auto no-repeat,url(/k/a/c/ci-line-r.webp) 100% 50%/calc(100% - var(--u)*30) U(6) no-repeat}
/* your dream */
&.oy .oy-rb{all:unset;box-sizing:border-box;position:absolute;top:U(186);display:grid;place-items:center;width:U(78);height:U(82);padding-bottom:U(6);background:url(/k/a/o/oy-rb.webp) 50%/100% 100% no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent;z-index:3}
&.oy .oy-rb.l{left:U(92)}&.oy .oy-rb.r2{left:U(622)}&.oy .oy-rb.r1{left:U(708)}
&.oy .oy-rb:not(.r1)+.oy-rb.r2:last-of-type{left:U(708)}
&.oy .oy-rb .oy-ri{display:block;width:U(34);height:U(34);background:50%/contain no-repeat}
&.oy .oy-rb b{font:700 U(26)/1 FONT;letter-spacing:.08em;color:#3a2208}
&.oy .oy-menu{box-sizing:border-box;right:U(56);top:U(274);z-index:6;display:flex;flex-direction:column;width:U(430);padding:U(18) U(10);border:0 solid transparent;border-image:url(/k/a/j/pc-panel.webp) 60 fill/U(34)/0 stretch;border-radius:U(36);background:#f3e3c0;filter:drop-shadow(0 U(8) U(14) rgba(60,36,8,.28))}
&.oy .oy-menu button{all:unset;box-sizing:border-box;padding:U(16) U(34);font:400 U(31)/1.15 FONT;color:INK;cursor:pointer}
&.oy .oy-menu button+button{background:url(/k/a/j/pc-line.webp) 50% 0/86% U(3) no-repeat}
&.oy .oy-dt{display:flex;align-items:center;justify-content:center;gap:U(30);margin:0 U(40) U(4)!important;padding:0!important;border:0!important;background:none!important;font:italic 500 U(62)/1.1 FONT!important;letter-spacing:0!important;text-transform:none!important;color:INK!important;text-align:center!important}
&.oy .oy-ds{flex:none;width:U(40);height:U(44);background:50%/contain no-repeat}
&.oy .nm-flow .oy-dx{margin:0 U(70) U(22)!important;font:italic 400 U(34)/1.28 FONT!important;color:INK!important;text-align:center!important;text-wrap:balance;white-space:pre-line}
&.oy .oy-bar{box-sizing:border-box;display:grid;grid-template-columns:1fr 1.45fr;align-items:center;min-height:U(116);margin:0 U(40) U(26);padding:U(6) U(20);border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch}
&.oy .oy-bar>div{display:flex;align-items:center;gap:U(22);padding:0 U(26)}
&.oy .oy-bar>div+div{background:url(/k/a/j/pc-vline.webp) 0 50%/U(3) U(64) no-repeat}
&.oy .oy-bi{flex:none;width:U(44);height:U(44);background:50%/contain no-repeat;filter:sepia(1) saturate(2.4) brightness(1.5)}
&.oy .oy-bar span{display:flex;flex-direction:column;gap:U(4);min-width:0}
&.oy .oy-bar em{font:500 U(19)/1 FONT;font-style:normal;letter-spacing:.16em;text-transform:uppercase;color:#2c1b09}
&.oy .oy-bar b{font:500 U(31)/1.12 FONT;color:INK}
&.oy .oy-syms{display:flex;justify-content:center;gap:U(0);margin:0 U(44)}
&.oy .oy-sym{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:U(8);width:U(190);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.oy .oy-sf{position:relative;display:block;width:U(172);height:U(188);background:url(/k/a/o/oy-fr-round.webp) 50%/100% 100% no-repeat}
&.oy .oy-sf .oy-art{position:absolute;left:8.4%;top:6%;width:81.2%!important;height:66%!important;margin:0!important;border:0!important;border-radius:50%!important;box-shadow:none!important;object-fit:cover}
&.oy .oy-sf .oy-noart{left:30%;top:20%;width:40%;height:38%}
&.oy .oy-sf b{position:absolute;left:5%;right:6%;bottom:U(12);height:U(36);display:grid;place-items:center;font:500 U(17)/1 FONT;letter-spacing:.05em;text-transform:uppercase;color:#2a1908;white-space:nowrap}
&.oy .oy-sk{max-width:U(168);font:italic 400 U(21)/1.2 FONT;color:INK;text-align:center;text-wrap:balance}
&.oy .oy-sym[aria-expanded=true] .oy-sf{filter:brightness(1.08) drop-shadow(0 0 U(8) rgba(184,138,64,.7))}
&.oy .nm-flow .oy-sm2{margin:U(18) U(70) 0!important;font:400 U(28)/1.34 FONT!important;color:var(--ox-ink)!important;text-align:center!important}
&.oy .oy-sm2 b{font-weight:600;color:INK}
&.oy .nm-flow .oy-mean{margin-top:U(30)!important;padding:U(30) U(50) U(30) U(132)}
&.oy .nm-flow .oy-mean .nm-sh{margin:0 U(0) U(10) U(-80)!important}
&.oy .nm-flow .oy-mean p{font:400 U(30)/1.34 FONT!important}
&.oy .oy-lily{position:absolute;left:U(-30);top:U(-34);width:U(170);height:U(230);background:50% 0/contain no-repeat;pointer-events:none}
&.oy .oy-cloud{box-sizing:border-box;margin:U(22) U(34) 0;padding:U(14) U(0) U(18);min-height:U(150);display:flex;flex-direction:column;justify-content:center;gap:U(8);border:0 solid transparent;border-image:url(/k/a/o/oy-cloud.webp) 60 190 60 190 fill/U(38) U(120) U(38) U(120)/0 stretch}
&.oy .oy-cloud em{font:500 U(22)/1 FONT;font-style:normal;letter-spacing:.24em;text-transform:uppercase;color:#2a1908;text-align:center}
&.oy .nm-flow .oy-cloud p{margin:0!important;font:italic 400 U(30)/1.24 FONT!important;color:INK!important;text-align:center!important;text-wrap:balance}
&.oy .nm-flow .sy-two{margin-top:U(22)}
&.oy .nm-flow .sy-two{margin-left:U(30);margin-right:U(30);gap:U(16)}&.oy .nm-flow .sy-two .nm-btn{gap:U(14)}&.oy .nm-flow .sy-two .nm-btn .nm-bi{width:U(32);height:U(32)}&.oy .nm-flow .sy-two .nm-btn span{font-size:U(18)!important;letter-spacing:.08em!important;white-space:nowrap}
&.oy .oy-links{display:flex;justify-content:center;flex-wrap:wrap;margin:U(22) U(20) 0}
&.oy .oy-links button{all:unset;display:flex;align-items:center;gap:U(12);padding:U(8) U(22);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.oy .oy-links button+button{background:url(/k/a/j/pc-vline.webp) 0 50%/U(3) U(40) no-repeat}
&.oy .oy-li{flex:none;width:U(36);height:U(36);background:50%/contain no-repeat}
&.oy .oy-links span{font:italic 400 U(26)/1.1 FONT;color:INK;text-decoration:underline;text-decoration-color:var(--k-gold,#B88A40);text-underline-offset:U(6);white-space:nowrap}
&.oy .nm-flow .oy-fam{margin-top:U(18)!important}
&.oy .nm-flow .oy-none{margin:U(40) U(80)!important}
'''
css=css.replace('PILL_IN',pill('in',208,124))
css=re.sub(r'-webkit-text-fill-color:[^;}]+;?','',css)
css=re.sub(r'(?<![\w-])(font|color|letter-spacing|text-transform|text-align):([^;}!]+)(?=[;}])',r'\1:\2!important',css)
css=re.sub(r'(?<![\w-])color:([^;}]+)!important(?!;-webkit-text-fill)',r'color:\1!important;-webkit-text-fill-color:\1!important',css)
css=re.sub(r'U\((-?[\d.]+)\)',r'calc(var(--u)*\1)',css).replace('FONT',F).replace('INK',INK).replace('MAG',MAG).replace('CH',CH)
s=open(SRC,encoding='utf8').read()
if A in s:s=s[:s.index(A)]+s[s.index(Z)+len(Z):]
css=re.sub(r'([&§])\.oy(-\w+)? ',lambda m:m.group(1)+'.oy'+(m.group(2) or '')+'.oy.oy.oy ',css)
s=s.rstrip('\n')+'\n'+A+css+Z+'\n'
open(SRC,'w',encoding='utf8',newline='\n').write(s)
print(subprocess.run([sys.executable,'build-css.py'],cwd=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages',capture_output=True,text=True).stdout)
