# appends (or replaces) the Sky sub-pages block in or.css.src and rebuilds or.css; U(n) -> calc(var(--u)*n)
import re,subprocess,sys
SRC=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages/or.css.src'
A='/* ===== Sky sub-pages (sy) ===== */';Z='/* ===== end Sky sub-pages ===== */'
F="'EB Garamond',Georgia,serif"
INK='#231505';MAG='var(--k-magnolia,#FFF4DF)';CH='var(--k-champagne,#E7C88B)'
css=r'''
&.sy .nm-t{top:U(250)}&.sy .nm-lead{top:U(314);font-size:U(30)!important}&.sy .nm-orn{top:U(356)}
&.sy-planets .nm-t{top:U(226)!important}&.sy-planets .nm-lead{top:U(290)!important}&.sy-planets .nm-orn{top:U(332)!important;left:U(330)!important;width:U(220)!important}
&.sy-horo .nm-t{top:U(236)!important}&.sy-horo .nm-lead{top:U(300)!important}&.sy-horo .nm-orn{top:U(344)!important}
&.sy .rl-tt.sy-long{top:U(222)}&.sy .rl-tt.sy-long+.nm-lead{top:U(288);font:500 U(42)/1.1 FONT!important;font-style:normal!important;color:INK!important;white-space:nowrap}&.sy .rl-tt.sy-long~.nm-orn{top:U(346)}
&.sy .rl-tt.sy-two-l+.nm-lead{top:U(292);left:U(150);right:U(150);line-height:1.15!important;text-wrap:balance}&.sy .rl-tt.sy-two-l~.nm-orn{display:none}
&.sy .nm-flow{margin-bottom:U(-300);padding-bottom:U(40)}
&.sy .nm-flow>*{position:relative}
'''
for k,T,B in [('horo',830,720),('event',830,720),('ritual',830,720),('moon',830,800),('planets',830,800),('lib',830,700),('saved',470,1180)]:
    css+='&.sy-%s .nm-gap{background-image:url(/k/a/s/sy-%s-gap.webp)}&.sy-%s .nm-gap::before{background-image:url(/k/a/s/sy-%s.webp);background-position:0 calc(var(--u)*-%d + 1px)}&.sy-%s .nm-gap::after{background-image:url(/k/a/s/sy-%s.webp);background-position:0 U(-%d)}\n'%(k,k,k,k,T,k,k,1980-B-140)
css+=r'''
&.sy-saved .nm-flow{margin-bottom:U(-520);min-height:U(700)}
/* shared pieces */
&.sy .sy-tabs{box-sizing:border-box;display:flex;align-items:stretch;height:U(84);margin:0 U(40) U(26)!important;padding:U(8) U(10);border:0 solid transparent;border-image:url(/k/a/j/pc-btn.webp) 0 80 fill/0 U(50)/0 stretch}
&.sy .sy-tabs button{all:unset;box-sizing:border-box;flex:1 1 0;display:grid;place-items:center;min-width:0;padding:0 U(10);font:500 U(23)/1 FONT;letter-spacing:.16em;text-transform:uppercase;color:#2c1b09;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;border:0 solid transparent}
&.sy .sy-tabs button+button{background:url(/k/a/j/pc-vline.webp) 0 50%/U(3) U(40) no-repeat}
&.sy .sy-tabs button[aria-selected=true]{color:MAG;-webkit-text-fill-color:MAG;background:none;border-image:url(/k/a/s/sy-pilln.webp) 0 90 fill/0 U(34)/0 stretch}
&.sy .sy-tabs button[aria-selected=true]+button{background:none}
&.sy .sy-tabs.sy-t4 button{font-size:U(21);letter-spacing:.12em}
&.sy .nm-btn.nv{border-image:url(/k/a/s/sy-pilln.webp) 0 90 fill/0 U(38)/U(4) 0 stretch!important}
&.sy .nm-btn.nv span{color:CH!important;-webkit-text-fill-color:CH!important}
&.sy .nm-btn .nm-bi{width:U(38);height:U(38)}
&.sy .nm-flow .nm-btns{margin:U(26) 0 0!important;gap:U(20)}
&.sy .nm-flow .nm-btns.sy-one{margin-top:U(20)!important}
&.sy .sy-two{display:flex;justify-content:center;gap:U(20);margin:U(26) U(40) 0}
&.sy .nm-flow .sy-two .nm-btn{flex:1 1 0;width:auto!important}
&.sy .nm-flow .nm-sh{margin:U(44) U(56) U(20)!important}
&.sy .sy-lk{all:unset;display:block;width:max-content;max-width:80%;margin:U(26) auto 0;padding:U(8) U(10);font:italic 400 U(30)/1.2 FONT;color:INK;text-decoration:underline;text-decoration-color:var(--k-gold,#B88A40);text-underline-offset:U(7);text-align:center;cursor:pointer}
&.sy .nm-flow .sy-sm{margin:U(10) 0 0!important;font:italic 400 U(25)/1.36 FONT!important;color:var(--ox-ink)!important}
&.sy .nm-flow .sy-q{margin:U(10) 0!important;font:italic 400 U(32)/1.3 FONT!important;text-align:center!important;text-wrap:balance;color:INK!important}
&.sy .nm-flow .nm-note{margin:U(26) U(80) 0!important;white-space:normal!important}
&.sy .sy-panel{box-sizing:border-box;margin:U(26) U(40) 0!important;padding:U(30) U(46) U(30);border:0 solid transparent;border-image:url(/k/a/j/pc-panel.webp) 60 fill/U(34)/0 stretch}
&.sy .sy-panel::after{content:'';display:block;clear:both}
&.sy .nm-flow .sy-panel p{margin:0 0 U(10)!important;font:400 U(30)/1.34 FONT!important;color:var(--ox-ink)!important;text-align:left!important}
&.sy .nm-flow .sy-panel p b{font-weight:600;color:INK}
&.sy .nm-flow :is(.sy-ph,.sy-navy h2){margin:0!important;padding:0!important;border:0!important;background:none!important;font:500 U(27)/1.2 FONT!important;letter-spacing:.2em!important;text-transform:uppercase!important;color:#2a1908!important;-webkit-text-fill-color:#2a1908!important;text-align:center!important;text-shadow:none!important}
&.sy .nm-flow .sy-panel .nm-div{margin:U(8) U(60) U(14)!important}
&.sy .sy-pv{float:left;width:U(190);height:U(190);margin:U(-6) U(24) U(4) U(-22);background:50% 50%/contain no-repeat}
&.sy .sy-rib{box-sizing:border-box;display:grid;place-items:center;width:U(520);height:U(62);margin:U(34) auto U(-28)!important;padding:0!important;z-index:2;border:0 solid transparent!important;background:none!important;border-image:url(/k/a/s/sy-ribbon.webp) 0 150 fill/0 U(56)/0 stretch!important}
&.sy .nm-flow .sy-rib span{font:500 U(22)/1 FONT!important;letter-spacing:.2em!important;text-transform:uppercase!important;color:MAG!important;-webkit-text-fill-color:MAG!important;white-space:nowrap}
&.sy .sy-rib+.sy-panel{margin-top:0!important;padding-top:U(52)}
&.sy .sy-rib+.sy-evs{margin-top:U(46)}
&.sy .sy-navy{box-sizing:border-box;margin:U(30) U(30) 0!important;padding:U(40) U(46) U(34);border:0 solid transparent;border-image:url(/k/a/s/sy-navy.webp) 70 fill/U(48)/0 stretch}
&.sy .nm-flow .sy-navy h2{color:CH!important;-webkit-text-fill-color:CH!important}
&.sy .nm-flow .sy-navy .nm-div{margin:U(8) U(120) U(10)!important;filter:brightness(1.5)}
&.sy .sy-navy .nm-chev{margin-left:auto;filter:brightness(1.9) saturate(.7)}
/* event rows */
&.sy .sy-evs{display:flex;flex-direction:column;gap:U(14);margin:0 U(40)}
&.sy .sy-ev{border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch}
&.sy .sy-evb{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:U(26);width:100%;min-height:U(124);padding:U(10) U(40) U(10) U(30);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-eva{flex:none;display:block;width:U(92);height:U(92)}
&.sy :is(.sy-eva,.sy-ring,.sy-ca,.sy-moon) :is(img,svg,i){display:block;width:100%!important;height:100%!important;margin:0!important;border:0!important;border-radius:50%!important;box-shadow:none!important;object-fit:cover;background-size:cover}
&.sy .nm-flow .nm-at em{display:block;font:500 U(20)/1.2 FONT;font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--ox-ink)}
&.sy .nm-flow .sy-ev .nm-at>span{font-style:italic!important}
&.sy .sy-ev.open .nm-chev{transform:rotate(-90deg)}
&.sy .sy-evx{padding:0 U(40) U(30)}
&.sy .nm-flow .sy-evx p{margin:0 0 U(10)!important;font:400 U(29)/1.34 FONT!important;color:var(--ox-ink)!important;text-align:left!important}
&.sy .nm-flow .sy-evx .nm-k{margin-top:U(14)!important;color:INK!important}
&.sy .nm-flow .sy-evx .nm-btn{width:U(600)!important}
&.sy .sy-evh{margin:0 U(40);width:auto;border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch}
/* horoscope */
&.sy .sy-fig{position:absolute;left:U(54);top:U(388);width:U(232);height:U(232);border-radius:50%;background:50% 60%/112% auto no-repeat}
&.sy .sy-hn{position:absolute;left:U(326);top:U(408);margin:0!important;font:italic 600 U(92)/1 FONT!important;color:INK!important;-webkit-text-fill-color:INK!important;text-shadow:none!important;white-space:nowrap}
&.sy .sy-hd{position:absolute;left:U(330);top:U(504);margin:0!important;font:400 U(32)/1 FONT!important;color:INK!important;-webkit-text-fill-color:INK!important;white-space:nowrap}
&.sy .sy-hg{position:absolute;right:U(86);top:U(404);font:400 U(84)/1 'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols',FONT;color:var(--k-gold,#B88A40);font-variant-emoji:text}
&.sy-horo .nm-flow{margin-top:U(-150);margin-bottom:U(-330)}
&.sy .sy-cats{display:flex;justify-content:space-between;margin:0 U(34) U(28)}
&.sy .sy-cat{all:unset;display:flex;flex-direction:column;align-items:center;gap:U(10);width:U(128);padding-bottom:U(14);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-ci{display:block;width:U(112);height:U(116);background:50% 50%/contain no-repeat}
&.sy .sy-cat span{font:500 U(20)/1 FONT;letter-spacing:.14em;text-transform:uppercase;color:#2a1908}
&.sy .sy-cat.on{background:url(/k/a/j/pc-rule.webp) 50% 100%/U(96) U(6) no-repeat}
&.sy .sy-cat:not(.on) .sy-ci{opacity:.78}
&.sy .sy-read{box-sizing:border-box;margin:0 U(30)!important;padding:U(64) U(124) U(290);border:0 solid transparent;border-image:url(/k/a/s/sy-horop.webp) 110 90 450 90 fill/U(82) U(67) U(335) U(67)/0 stretch}
&.sy .nm-flow .sy-read h2{margin:0!important;padding:0!important;border:0!important;background:none!important;font:italic 500 U(50)/1.1 FONT!important;letter-spacing:0!important;text-transform:none!important;text-align:center!important;color:CH!important;-webkit-text-fill-color:CH!important;text-shadow:none!important}
&.sy .nm-flow .sy-read .nm-div{margin:U(12) U(150) U(18)!important;filter:brightness(1.5)}
&.sy .nm-flow .sy-read :is(.read p,.sy-sm){margin:0 0 U(16)!important;font:400 U(33)/1.36 FONT!important;color:MAG!important;-webkit-text-fill-color:MAG!important;text-align:left!important;text-shadow:none!important}
&.sy .nm-flow .sy-read .sy-sm{font-style:italic!important;font-size:U(26)!important}
&.sy .sy-tools{display:flex;justify-content:center;gap:U(70);margin:U(30) 0 0}
&.sy .sy-tool{all:unset;display:flex;flex-direction:column;align-items:center;gap:U(8);cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-ti{display:block;width:U(60);height:U(60);background:50% 50%/contain no-repeat}
&.sy :is(.sy-tool,.sy-sq) span{font:500 U(19)/1.15 FONT;letter-spacing:.16em;text-transform:uppercase;color:#2a1908;text-align:center}
&.sy .sy-tool.on span{color:var(--k-gold,#B88A40)}
/* cosmic event */
&.sy .sy-ring{position:absolute;left:U(300);top:U(431);width:U(270);height:U(270);border-radius:50%;overflow:hidden}
&.sy-event .nm-flow{margin-top:U(-60);margin-bottom:U(-330)}&.sy-event .nm-t{top:U(250)!important}&.sy-event .nm-lead{top:U(312)!important}&.sy-event .nm-orn{top:U(366)!important}
&.sy .sy-info{box-sizing:border-box;margin:0 U(40)!important;padding:U(26) U(30) U(24);border:0 solid transparent;border-image:url(/k/a/j/pc-panel.webp) 60 fill/U(34)/0 stretch;text-align:center}
&.sy .nm-flow .sy-info p{margin:0 0 U(8)!important;font:400 U(29)/1.3 FONT!important;color:INK!important;text-align:center!important}
&.sy .sy-info .sy-when{display:flex;flex-wrap:wrap;justify-content:center;gap:U(6) U(40)}
&.sy .sy-info :is(.sy-when span,.sy-st){display:flex;align-items:center;justify-content:center;gap:U(12)}
&.sy .sy-ii{flex:none;display:block;width:U(34);height:U(34);background:50% 50%/contain no-repeat}
&.sy .nm-flow .sy-info .sy-th{font-style:italic!important;font-size:U(31)!important;text-wrap:balance}
&.sy .nm-flow .sy-info .sy-mode{margin:0!important;font:500 U(20)/1.2 FONT!important;letter-spacing:.18em!important;text-transform:uppercase!important}
&.sy .nm-list.rl-chap{margin-top:U(30)}
&.sy .nm-flow .nm-ab :is(p,li){font:400 U(30)/1.36 FONT!important;color:var(--ox-ink)!important;text-align:left!important}
&.sy .nm-flow .nm-ab .sy-kw{font-style:italic!important}
&.sy .nm-flow .sy-prep{margin:0!important;padding:0 0 0 U(34)!important;list-style:none}
&.sy .nm-flow .sy-prep li{position:relative;margin:0 0 U(10)}
&.sy .sy-prep li::before{content:'';position:absolute;left:U(-36);top:U(8);width:U(24);height:U(24);background:url(/k/a/c/ci-star.webp) 50% 50%/contain no-repeat}
&.sy .sy-thr{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:U(22);width:100%;min-height:U(104);padding:U(8) 0;background:url(/k/a/j/pc-line.webp) 50% 0/100% U(4) no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-thi{flex:none;display:block;width:U(74);height:U(74);background:50% 50%/contain no-repeat}
&.sy .sy-thr em{flex:none;width:U(150);font:italic 500 U(32)/1.1 FONT;color:CH}
&.sy .sy-thr span{flex:1;font:400 U(28)/1.26 FONT;color:MAG}
&.sy .sy-paths{clear:both;display:flex;flex-direction:column;gap:U(12);margin:U(18) U(-16) 0}
&.sy .sy-path{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:U(22);min-height:U(120);padding:U(12) U(90) U(12) U(28);border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-pi{flex:none;display:block;width:U(66);height:U(66);background:50% 50%/contain no-repeat}
&.sy .sy-path::after{content:'';position:absolute;right:U(30);top:50%;width:U(42);height:U(42);margin-top:U(-21);background:url(/k/a/c/rl-box.webp) 50% 50%/contain no-repeat}
&.sy .sy-path[aria-checked=true]::after{background-image:url(/k/a/j/pc-check.webp)}
&.sy .nm-flow .sy-path .nm-at strong{font-size:U(31)!important}&.sy .nm-flow .sy-path .nm-at>span{font-size:U(25)!important}
&.sy .nm-flow .sy-rit .nm-btn{width:U(640)!important;max-width:100%}
&.sy .sy-three{display:flex;gap:U(16);margin:0 U(40)}
&.sy .sy-sq{all:unset;box-sizing:border-box;flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:U(10);min-height:U(150);padding:U(14) U(12);border:0 solid transparent;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-sq .sy-ti{width:U(48);height:U(48)}
&.sy .sy-rem .row{display:flex;align-items:center;gap:U(18);margin:U(12) 0;font:400 U(30)/1.2 FONT;color:INK}
/* event ritual */
&.sy-ritual .nm-flow{margin-top:U(-40)}&.sy-ritual .nm-flow .nm-note{margin:U(26) U(150) 0!important}&.sy-ritual .nm-t{top:U(282)!important}&.sy-ritual .rl-tt.sy-two-l+.nm-lead{top:U(342)!important}
&.sy-saved .nm-t{top:U(286)!important}&.sy-saved .nm-lead{top:U(348)!important}&.sy-saved .nm-orn{top:U(392)!important}
&.sy-lib .nm-t{top:U(268)!important}&.sy-lib .nm-lead{top:U(330)!important}&.sy-lib .nm-orn{top:U(370)!important}
&.sy .nm-flow .sy-rn{margin-top:0!important}
&.sy .sy-steps{display:flex;justify-content:center;margin:U(24) U(40) 0;padding:0;list-style:none}
&.sy .sy-steps li{position:relative;flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:U(10);min-width:0}
&.sy .sy-steps li+li::before{content:'';position:absolute;right:calc(50% + U(40));left:calc(-50% + U(40));top:U(34);height:U(5);background:url(/k/a/j/pc-line.webp) 50% 50%/100% 100% no-repeat}
&.sy .sy-steps b{display:grid;place-items:center;width:U(70);height:U(70);background:url(/k/a/c/nm-m-ring.webp) 50% 50%/contain no-repeat;font:500 U(32)/1 FONT;color:INK}
&.sy .sy-steps li.on b{width:U(88);height:U(88);margin:U(-9) 0;font:600 U(40)/1 FONT}
&.sy .sy-steps li.done b{opacity:.6}
&.sy .sy-steps span{font:500 U(18)/1.15 FONT;letter-spacing:.1em;text-transform:uppercase;color:#2a1908;text-align:center;text-wrap:balance}
&.sy .sy-steps li:not(.on) span{opacity:.66}
&.sy .nm-flow .sy-count{margin:U(22) 0 0!important;font:500 U(21)/1 FONT!important;letter-spacing:.2em!important;text-transform:uppercase!important;text-align:center!important;color:var(--ox-ink)!important}
&.sy .sy-step,&.sy .sy-fin{text-align:center;padding-top:U(34)}
&.sy :is(.sy-si,.sy-fi){display:block;width:U(120);height:U(120);margin:0 auto U(10);background:50% 50%/contain no-repeat}
&.sy .nm-flow .sy-step h2.rl-h,&.sy .nm-flow .sy-fin h2.rl-h{font-size:U(54)!important}
&.sy .nm-flow .sy-step .sy-ss{margin:U(6) 0 0!important;font-style:italic!important;text-align:center!important}
&.sy .nm-flow :is(.sy-step,.sy-fin) p{text-align:center!important;text-wrap:pretty}
&.sy .sy-step .field{margin-top:U(18)}
/* saved events */
&.sy-saved .nm-flow>.nm-div{margin:U(4) U(120) U(26)!important}
&.sy .sy-card{position:relative;box-sizing:border-box;width:U(820);min-height:U(350);margin:0 auto U(22);padding:U(46) U(50) U(40) U(292);background:url(/k/a/s/sy-card.webp) 50% 50%/100% 100% no-repeat}
&.sy .sy-cm{all:unset;display:block;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-ca{position:absolute;left:U(88);top:U(77);width:U(196);height:U(196);border-radius:50%;overflow:hidden}
&.sy .sy-cm em{display:block;font:italic 400 U(28)/1.2 FONT;color:CH}
&.sy .sy-cm strong{display:block;margin:U(6) 0 U(8);font:500 U(42)/1.1 FONT;color:MAG}
&.sy .sy-cs{display:block;padding-left:U(40);background:url(/k/a/s/sy-m-bell.webp) 0 50%/U(28) auto no-repeat;font:500 U(20)/1.3 FONT;letter-spacing:.12em;text-transform:uppercase;color:MAG;opacity:.9}
&.sy .sy-cl{display:flex;flex-wrap:wrap;gap:U(6) U(30);margin-top:U(16)}
&.sy .sy-cl button{all:unset;font:400 U(28)/1.3 FONT;color:MAG;text-decoration:underline;text-decoration-color:CH;text-underline-offset:U(6);cursor:pointer}
&.sy .nm-flow .sy-empty{margin:U(20) U(90) U(10)!important}
&.sy .sy-moons{display:block;height:U(70);margin:U(20) U(150) 0;background:url(/k/a/j/or-moons.webp) 50% 50%/contain no-repeat}
&.sy-saved .rl-ov{padding-top:U(420)}
/* the moon */
&.sy .sy-moon{position:absolute;left:U(331);top:U(386);width:U(214);height:U(214);border-radius:50%;overflow:hidden}
&.sy-moon .nm-flow{margin-top:U(-140)}
&.sy .sy-plq{box-sizing:border-box;width:U(760);margin:0 auto U(26);padding:U(40) U(110) U(36);border:0 solid transparent;border-image:url(/k/a/s/sy-plaque.webp) 120 150 fill/U(83) U(104)/0 stretch;text-align:center}
&.sy .nm-flow .sy-plq p{margin:U(4) 0 0!important;font:400 U(30)/1.3 FONT!important;color:INK!important;text-align:center!important}
&.sy .nm-flow .sy-plq h2.rl-h{font-size:U(58)!important}
&.sy .sy-twins{display:flex;gap:U(20);margin:U(26) U(40) 0}
&.sy .sy-plq.sm{position:relative;flex:1 1 0;width:auto;margin:0;padding:U(36) U(40) U(34) U(138);border-image-width:U(52) U(64);text-align:left}
&.sy .nm-flow .sy-plq.sm p{text-align:left!important;font-size:U(27)!important}
&.sy .nm-flow .sy-plq.sm .nm-k{margin:0 0 U(4)!important;font-size:U(17)!important;letter-spacing:.1em!important;white-space:nowrap;color:INK!important}
&.sy .sy-mi{position:absolute;left:U(62);top:50%;margin-top:U(-32);width:U(64);height:U(64);background:50% 50%/contain no-repeat}
&.sy .sy-pic{min-height:U(210)}
/* planets */
&.sy-planets .nm-flow{margin-top:U(-90)}
&.sy .sy-tbl{box-sizing:border-box;margin:0 U(40);padding:U(18) U(26) U(14);border:0 solid transparent;border-image:url(/k/a/j/pc-panel.webp) 60 fill/U(34)/0 stretch}
&.sy .sy-th0{display:flex;padding:U(8) 0 U(12) U(40);font:500 U(21)/1 FONT;letter-spacing:.2em;text-transform:uppercase;color:#2a1908}
&.sy .sy-th0 span:first-child{width:U(300)}
&.sy .sy-pr{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:U(16);width:100%;height:U(78);background:url(/k/a/j/pc-line.webp) 50% 0/100% U(4) no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent}
&.sy .sy-pb{flex:none;display:block;width:U(74);height:U(62);background:50% 50%/contain no-repeat}
&.sy .sy-pg{flex:none;width:U(44);font:400 U(36)/1 'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols',FONT;color:INK;text-align:center;font-variant-emoji:text}
&.sy .sy-pr strong{flex:none;width:U(150);font:500 U(33)/1 FONT;color:INK}
&.sy .sy-pp{flex:none;width:U(240);font:400 U(31)/1 FONT;color:INK;white-space:nowrap}
&.sy .sy-pr em{flex:1;font:italic 400 U(24)/1 FONT;color:var(--ox-ink);white-space:nowrap}
&.sy .sy-how{margin:U(18) U(80) 0;text-align:center}
&.sy .sy-how summary{display:inline-block;list-style:none;font:italic 400 U(27)/1.2 FONT;color:INK;text-decoration:underline;text-decoration-color:var(--k-gold,#B88A40);text-underline-offset:U(6);cursor:pointer}
&.sy .sy-how summary::-webkit-details-marker{display:none}
&.sy .nm-flow .sy-how p{margin:U(10) 0 0!important;font:400 U(27)/1.3 FONT!important;text-align:center!important}
&.sy .sy-rx{position:relative}
&.sy .sy-rx::before{content:'';position:absolute;left:U(10);top:U(10);width:U(300);height:U(290);background:url(/k/a/s/sy-retro.webp) U(-16) U(-16)/U(800) auto no-repeat;-webkit-mask-image:radial-gradient(closest-side at 44% 46%,#000 50%,transparent 100%);mask-image:radial-gradient(closest-side at 44% 46%,#000 50%,transparent 100%);pointer-events:none}
&.sy .sy-rx>*{position:relative}
&.sy .nm-flow .sy-rx h2{margin-left:U(240)!important}&.sy .nm-flow .sy-rx .nm-div{margin-left:U(300)!important;margin-right:U(60)!important}
&.sy .sy-rw{margin:0 0 0 U(240);background:url(/k/a/j/pc-line.webp) 50% 0/100% U(3) no-repeat}
&.sy .sy-rw:first-of-type{background:none}
&.sy .sy-rw summary{display:flex;align-items:center;gap:U(12);padding:U(12) 0;list-style:none;cursor:pointer}
&.sy .sy-rw summary::-webkit-details-marker{display:none}
&.sy .sy-st4{flex:none;width:U(24);height:U(24);background:url(/k/a/c/ci-star.webp) 50% 50%/contain no-repeat;filter:brightness(1.4)}
&.sy .sy-rw strong{flex:none;width:U(118);font:500 U(29)/1.1 FONT;color:CH}
&.sy .sy-rw summary span{flex:1;font:400 U(24)/1.2 FONT;color:MAG}
&.sy .sy-rw summary b{margin-left:U(10);font:500 U(17)/1 FONT;letter-spacing:.16em;text-transform:uppercase;color:CH}
&.sy .nm-flow .sy-rw p{margin:0 0 U(14) U(36)!important;font:italic 400 U(27)/1.3 FONT!important;color:MAG!important;-webkit-text-fill-color:MAG!important;text-align:left!important}
&.sy .nm-flow .sy-rx>p{color:MAG!important;text-align:center!important}
&.sy .sy-ing{position:relative}
&.sy .sy-ing.few{padding-right:U(250);margin-right:U(20)}
&.sy .sy-arch{position:absolute;right:U(-30);top:U(-10);width:U(300);height:U(660);background:100% 50%/contain no-repeat;pointer-events:none}
&.sy .sy-ing.few .sy-evb{min-height:U(112);padding:U(8) U(24) U(8) U(22);gap:U(18)}
&.sy .sy-ing.few .sy-eva{width:U(76);height:U(76)}
&.sy .nm-flow .sy-ing.few .nm-at strong{font-size:U(29)!important}
&.sy .sy-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:U(14) U(12);margin:0 U(60)}
&.sy .sy-chips button{all:unset;box-sizing:border-box;display:grid;place-items:center;height:U(62);border:0 solid transparent;border-image:url(/k/a/j/pc-btn.webp) 0 80 fill/0 U(40)/0 stretch;font:500 U(19)/1 FONT;letter-spacing:.14em;text-transform:uppercase;color:#2c1b09;cursor:pointer;-webkit-tap-highlight-color:transparent}
/* library */
&.sy-lib .nm-flow{margin-top:U(-40)}
&.sy .sy-scroll{overflow-x:auto;scrollbar-width:none;margin:0 0 U(22);padding:0 U(40)}
&.sy .sy-scroll::-webkit-scrollbar{display:none}
&.sy .sy-scroll .sy-tabs{width:max-content;margin:0!important}
&.sy .sy-scroll .sy-tabs button{flex:none;padding:0 U(26)}
&.sy .sy-find{margin:0 U(40) U(24)!important}
&.sy .sy-lib{display:flex;flex-direction:column;gap:U(14);margin:0 U(40)}
&.sy .sy-lib .acc{margin:0!important;padding:0!important;border:0 solid transparent!important;border-radius:0!important;background:none!important;box-shadow:none!important;border-image:url(/k/a/j/pc-row.webp) 60 fill/U(36)/U(6) stretch!important}
&.sy .sy-lib .acc>summary{box-sizing:border-box;display:flex!important;align-items:center;gap:U(26);min-height:U(128);padding:U(12) U(36) U(12) U(26)!important;border:0!important;background:none!important;list-style:none;cursor:pointer}
&.sy .sy-lib .acc>summary::-webkit-details-marker{display:none}
&.sy .sy-lib .acc>summary::before,&.sy .sy-lib .acc>summary::after{display:none!important}
&.sy .sy-lib .lr-i{flex:none;display:grid;place-items:center;width:U(100);height:U(100);margin:0!important}
&.sy .sy-lib .lr-i img{display:block;width:100%!important;height:100%!important;margin:0!important;object-fit:cover;border:0!important;border-radius:U(14)!important;box-shadow:none!important}
&.sy .sy-lib .lr-i img.round{border-radius:50%!important}
&.sy .sy-lib .lr-i :is(.glyph,.hn){font:400 U(60)/1 FONT!important;color:var(--k-gold,#B88A40)!important;-webkit-text-fill-color:var(--k-gold,#B88A40)!important;font-variant-emoji:text}
&.sy .sy-lib .lr-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:U(4)}
&.sy .nm-flow .sy-lib .lr-t strong{font:500 U(34)/1.15 FONT!important;color:INK!important}
&.sy .nm-flow .sy-lib .lr-t>span{font:italic 400 U(25)/1.2 FONT!important;color:var(--ox-ink)!important}
&.sy .sy-lib .lr-c{flex:none;display:block;width:U(34);height:U(40);background:url(/k/a/c/bc-ar-r.webp) 50% 50%/auto U(26) no-repeat;transform:rotate(90deg);transition:transform .25s}
&.sy .sy-lib .lr-c svg{display:none}
&.sy .sy-lib .acc[open] .lr-c{transform:rotate(-90deg)}
&.sy .sy-lib .acc-b{padding:0 U(40) U(30)!important;border:0!important;background:none!important}
&.sy .nm-flow .sy-lib .acc-b p{margin:0 0 U(12)!important;font:400 U(30)/1.36 FONT!important;color:var(--ox-ink)!important;text-align:left!important}
&.sy .nm-flow .sy-lib .acc-b :is(.kick,.keys){font:500 U(21)/1.3 FONT!important;letter-spacing:.16em!important;text-transform:uppercase!important;color:INK!important}
&.sy .nm-flow .sy-lib .acc-b .quote{font-style:italic!important}
&.sy .sy-lib .acc-b .link{all:unset;font:italic 400 U(29)/1.3 FONT;color:INK;text-decoration:underline;text-decoration-color:var(--k-gold,#B88A40);text-underline-offset:U(6);cursor:pointer}
&.sy .nm-flow .sy-lib>p{font:italic 400 U(30)/1.3 FONT!important;text-align:center!important}
'''
css=re.sub(r'-webkit-text-fill-color:[^;}]+;?','',css)
css=re.sub(r'(?<![\w-])(font|color|letter-spacing|text-transform|text-align):([^;}!]+)(?=[;}])',r'\1:\2!important',css)
css=re.sub(r'(?<![\w-])color:([^;}]+)!important(?!;-webkit-text-fill)',r'color:\1!important;-webkit-text-fill-color:\1!important',css)
css=re.sub(r'U\((-?[\d.]+)\)',r'calc(var(--u)*\1)',css).replace('FONT',F).replace('INK',INK).replace('MAG',MAG).replace('CH',CH)
s=open(SRC,encoding='utf8').read()
if A in s:s=s[:s.index(A)]+s[s.index(Z)+len(Z):]
css=re.sub(r'&\.sy(-\w+)? ',lambda m:'&.sy'+(m.group(1) or '')+'.sy.sy ',css)
s=s.rstrip('\n')+'\n'+A+css+Z+'\n'
open(SRC,'w',encoding='utf8',newline='\n').write(s)
print(subprocess.run([sys.executable,'build-css.py'],cwd=r'c:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art/oracle-pages',capture_output=True,text=True).stdout)
