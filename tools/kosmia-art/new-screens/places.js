/* ---------- the five places ---------- */
const V9=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const AR='<i class="ar">'+V9('<path d="M9.500 5l6.500 7l-6.500 7"/>')+'</i>',TK='<i class="ar">'+V9('<path d="M5.500 12.500l4 4l9-9.500"/>')+'</i>',GT=V9('<path d="M9 4.500l7 7.500l-7 7.500"/>');
const BK='<path d="M12 6.500C9.500 4.800 6 4.500 3 5v13.500c3-.5 6.500-.2 9 1.500c2.500-1.700 6-2 9-1.500V5c-3-.5-6.500-.2-9 1.500zM12 6.500V20"/>';
const lay=(c,s='')=>`<i class="L ${c}"${s?` style="${s}"`:''}></i>`;
/* Today's invitations, three for each half of the day: one in front, the other two behind it */
const ROWS={am:[['perspective','persp','Daily<br>Perspective'],['horoscope','horo','My<br>Horoscope'],['intention','intent','My<br>Intention']],pm:[['reflect','reflect','Reflect on<br>Your Day'],['closing','closing','Closing<br>Reflection'],['unwind','unwind','Unwind']]};
/* what the Oracle shows in front, one at a time */
const ORC=[['sky','h-arm','Celestial<br>Cycles','Celestial Cycles','The Sky Today','The Moon, the planets, and what is coming.','Open the Sky','left:318px;top:16px;width:324px;height:417px'],
 ['tarot','h-tarot','Tarot','Tarot reading','A Message for You','Draw a card and receive today’s guidance.','Draw a Card','left:203px;top:16px;width:554px;height:427px'],
 ['dreams','h-dream','Dreams','Dreams','What the Night Left You','Tell a dream and look at its symbols.','Tell a Dream','left:235px;top:26px;width:490px;height:403px'],
 ['synchro','h-sign','Synchronicities','Synchronicities','A Sign Worth Noticing','A coincidence that keeps returning.','Look at a Sign','left:245px;top:30px;width:470px;height:387px']];
const CW=[['ic','ic','Inner Cosmos','Waxing crescent',82,0],['path','path','My Path','First quarter',486,0],['portrait','portrait','My Soul Portrait','Full moon',82,352],['blueprint','blue','My Celestial Blueprint','Waning crescent',486,352]];
const NI=k=>`--m:url(${new URL('a/n-nav-'+k+'.webp',location.href).href})`;
st.innerHTML=`
<section class="scr" id="s-today" aria-label="Today">
 ${['day','dawn','gold','night'].map(k=>`<i class="hv" id="sk-${k}" style="background-image:url(a/n-sky-${k}.webp)"></i>`).join('')}
 <i id="sun"></i><div id="mon"><img src="a/n-moon.webp" alt=""><svg viewBox="0 0 100 100"><path fill="#12223f" fill-opacity=".9"/></svg></div>
 ${['day','night'].map((k,i)=>`<div class="land ${i?'ln2':'ld'}"><u></u><i class="b" style="background-image:url(a/n-land-${k}.webp)"></i><i class="a" style="background-image:url(a/n-land-${k}.webp)"></i></div>`).join('')}
 <p class="t-date"></p>
 <div class="t-mode"><i class="pp"></i><button data-mode="am">${V9('<path d="M2.500 17h19M6.500 17a5.500 5.500 0 0 1 11 0M12 4v4M4.500 8.500l2.500 2.300M19.500 8.500l-2.500 2.300M8 5.500l1.300 3M16 5.500l-1.300 3"/>')}Morning</button><button data-mode="pm">Evening${V9('<path d="M17.500 15.500A8 8 0 0 1 9 4.500a8.200 8.200 0 1 0 8.500 11z"/>')}</button></div>
 <div id="car-t">${['am','pm'].map(m=>`<div class="cset" data-m="${m}">${ROWS[m].map(([k,a],i)=>`<button class="nc" data-k="${k}" data-i="${i}" style="background-image:url(a/n-card-${a}.webp)"></button>`).join('')}</div>`).join('')}</div>
 <div class="dots3"><i></i><i></i><i></i></div>
 <div id="t-path"></div>
</section>
<section class="scr" id="s-practice" aria-label="Practice">
 ${lay('p-bg')}${lay('top')}
 <h1 class="ttl" style="top:calc(142px + var(--x)*.04)">Mindful Practices</h1><p class="tts lc" style="top:calc(216px + var(--x)*.06);font-size:20px">Rituals for a more aligned life</p>
 ${lay('p-moons')}${lay('br','left:-34px;top:calc(300px + var(--x)*.3)')}${lay('br R','right:-34px;top:calc(300px + var(--x)*.3)')}${lay('p-cush')}${lay('p-smo')}${lay('p-inc')}
 <button class="po" data-go="need" style="left:72px"><i class="e" style="background-image:url(a/n-emb-lotus.webp)"></i><b>Find a Practice</b><span class="lc">Search by feeling<br>or need</span>${AR}</button>${lay('p-div')}
 <button class="po" data-go="qualities" style="left:508px"><i class="e" style="background-image:url(a/n-emb-six.webp)"></i><b>The Six Areas</b><span class="lc">Explore all areas<br>of wellbeing</span>${AR}</button>
 ${lay('br','left:-40px;bottom:150px;width:150px;height:370px')}
 <button id="p-rec" data-go="practice"></button>
 <button class="bp iv" data-go="allp" style="left:250px;top:calc(1344px + var(--x)*.84);width:460px;height:90px">${V9(BK)}Practice Library${GT}</button>
</section>
<section class="scr" id="s-oracle" aria-label="Oracle">
 ${lay('o-b')}${lay('o-a')}${lay('top')}
 <h1 class="ttl" style="top:calc(136px + var(--x)*.04);font-size:58px">Oracle</h1><p class="tts" style="top:calc(202px + var(--x)*.06);font:italic 500 31px/1 var(--k-font-read)">Seek &nbsp;·&nbsp; Reflect &nbsp;·&nbsp; Receive</p>
 <div class="hero" id="hero">${ORC.map(o=>`<img class="hh" src="a/n-${o[1]}.webp" alt="" style="${o[7]}">`).join('')}${lay('o-tb')}</div>
 <div class="o-pa" id="o-pa"></div>
 ${ORC.map(([k,a,t],i)=>`<button class="o-tl" data-or="${i}" style="left:${[86,291,495,700][i]}px"><i style="background-image:url(a/n-${a}.webp)"></i><span${i==3?' style="font-size:25px"':''}>${t}</span></button>`).join('')}
</section>
<section class="scr" id="s-journal" aria-label="Journal" data-tab="0">
 <i class="hv" style="opacity:1;background-image:url(a/n-sky-night.webp)"></i>${lay('j-moon')}
 <h1 class="ttl" style="top:calc(138px + var(--x)*.03);font-size:52px">Journal</h1>
 <div class="L jp"><i class="b"></i>${[1,2,3].map(i=>`<i class="t t${i}" style="background-image:url(a/n-j-top${i}.webp)"></i>`).join('')}</div>
 ${lay('br j-l1')}${lay('br R j-l2')}${lay('j-book')}
 <div class="j-tabs">${[['Today’s Page',BK],['My Days','<path d="M4 7.500l9-3l7 2.500l-9 3.200zM4 7.500v3.500l7 2.800l9-3.300V7M4 12v3.500l7 2.800l9-3.300v-3.500"/>'],['Calendar','<rect x="4" y="5.500" width="16" height="14.500" rx="1.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M8 13.500h.01M12 13.500h.01M16 13.500h.01M8 16.800h.01M12 16.800h.01"/>']].map(([t,s],i)=>`<button data-tab="${i}">${V9(s)}<span>${t}</span></button>`).join('')}</div>
 <div class="pgw"><div class="pg" id="pg"></div></div>
</section>
<section class="scr" id="s-cosmos" aria-label="My Cosmos">
 <i class="hv" style="opacity:1;background-image:url(a/n-sky-night.webp)"></i>
 <h1 class="ttl" style="top:calc(132px + var(--x)*.02);font-size:44px;z-index:2">My Cosmos</h1>
 ${lay('c-body')}${lay('c-arch')}
 ${[[196,208,0],[122,262,1],[62,332,3]].map(([x,y,n])=>['left','right'].map((s,r)=>lay('c-m',`${s}:${x-32}px;top:calc(${y-32}px + var(--x)*.1);background-image:url(a/n-ph${r?4-n:n}.webp)`)).join('')).join('')}
 <div class="c-in" id="c-in" style="top:calc(222px + var(--x)*.22)"></div>
 ${lay('br','left:-46px;top:calc(1010px + var(--x)*.5);width:170px;height:419px')}${lay('br R','right:-46px;top:calc(880px + var(--x)*.5);width:170px;height:419px')}
 <div class="c-x"><svg viewBox="0 0 960 720" fill="none" stroke="#b8904a" stroke-width="2"><path d="M480 20V690M474 363H60M486 363H900" opacity=".75"/></svg>
  ${CW.map(([g,a,t,s,x,y])=>`<button class="cw" ${g=='portrait'?'data-a="mir"':`data-go="${g}"`} style="left:${x}px;top:${y}px"><i class="L a" style="background-image:url(a/n-w-${a}.webp)"></i><i class="L p"></i><b>${t}</b><span class="lc">${s}</span>${GT}</button>`).join('')}${lay('c-cmp')}</div>
 <button id="c-lv" data-a="lsp"></button>
 <button class="c-set" data-go="preferences"><i></i>Settings</button>
 <button class="bp dk" id="c-go" data-a="mir" style="left:236px;top:calc(1326px + var(--x)*.8);width:488px;height:104px"></button>
</section>
<div id="logo"><i class="s"></i><b>KOSMIA</b><i></i></div>
<div id="sheet" class="win" role="dialog" aria-hidden="true"><div class="sh-bg"></div><div class="sh-head"><button class="sh-b"></button><button class="sh-x">Close${XI}</button><h1></h1><p class="sub"></p></div><div class="body"></div><div class="dock"></div></div>
<div id="tst" role="status" aria-live="polite"></div>
<nav id="nav" aria-label="Kosmia">${PL.map((k,i)=>`<button data-place="${k}"><i class="ic" style="${NI(k)}"></i>${NAVL[i]}</button>`).join('')}</nav>
<button id="orb" data-go="oracle" aria-label="Ask Kassandra"><img src="a/n-ball.webp" alt=""></button>
<div id="frame"></div>`;

/* ---------- places ---------- */
let cur='today',scale=1;
const T={mode:'am',i:{am:0,pm:0}},O={i:1};
function show(k){if(!PL.includes(k))k='today';cur=k;for(const s of PL)$('#s-'+s).classList.toggle('on',s==k);
 $$('#nav button').forEach(b=>b.dataset.place==k?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(k=='today')heavens();st.dataset.at=k;try{history.replaceState(null,'','#'+k)}catch(_){}}
/* a sideways swipe over one part of a screen; it never moves by itself, and a tap does the same */
function swipe(root,fn,skip){let x0=null,y0=0,sw=0;root.addEventListener('pointerdown',e=>{x0=skip&&e.target.closest(skip)?null:e.clientX;y0=e.clientY;sw=0});
 root.addEventListener('pointerup',e=>{if(x0==null)return;const dx=(e.clientX-x0)/scale,dy=(e.clientY-y0)/scale;x0=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){sw=1;setTimeout(()=>{sw=0},60);fn(dx<0?1:-1)}});
 root.addEventListener('pointercancel',()=>{x0=null});root.addEventListener('click',e=>{if(sw){sw=0;e.stopPropagation();e.preventDefault()}},true)}

/* Today: the sky keeps the hour. The sun leaves the hills at sunrise, is highest halfway to six in the evening and is down by then;
   from six until sunrise the moon is up, in its own phase. */
const sT=$('#s-today');
const CITY={'Europe/London':[51.5,-.1],'Europe/Dublin':[53.3,-6.3],'Europe/Lisbon':[38.7,-9.1],'Atlantic/Madeira':[32.7,-16.9],'Atlantic/Azores':[37.7,-25.7],'Europe/Madrid':[40.4,-3.7],'Europe/Paris':[48.9,2.3],'Europe/Brussels':[50.8,4.4],'Europe/Amsterdam':[52.4,4.9],'Europe/Berlin':[52.5,13.4],'Europe/Zurich':[47.4,8.5],'Europe/Rome':[41.9,12.5],'Europe/Vienna':[48.2,16.4],'Europe/Prague':[50.1,14.4],'Europe/Warsaw':[52.2,21],'Europe/Copenhagen':[55.7,12.6],'Europe/Oslo':[59.9,10.8],'Europe/Stockholm':[59.3,18.1],'Europe/Helsinki':[60.2,24.9],'Europe/Athens':[38,23.7],'Europe/Istanbul':[41,29],'Africa/Johannesburg':[-26.2,28],'Africa/Luanda':[-8.8,13.2],'Africa/Maputo':[-26,32.6],'Asia/Dubai':[25.2,55.3],'Asia/Kolkata':[22.6,77],'Asia/Calcutta':[22.6,77],'Asia/Singapore':[1.4,103.8],'Asia/Hong_Kong':[22.3,114.2],'Asia/Tokyo':[35.7,139.7],'Australia/Perth':[-32,115.9],'Australia/Adelaide':[-34.9,138.6],'Australia/Brisbane':[-27.5,153],'Australia/Sydney':[-33.9,151.2],'Australia/Melbourne':[-37.8,145],'Pacific/Auckland':[-36.8,174.8],'America/Sao_Paulo':[-23.5,-46.6],'America/Bahia':[-13,-38.5],'America/Fortaleza':[-3.7,-38.5],'America/Recife':[-8.1,-34.9],'America/Manaus':[-3.1,-60],'America/Argentina/Buenos_Aires':[-34.6,-58.4],'America/Santiago':[-33.4,-70.7],'America/Bogota':[4.7,-74.1],'America/Lima':[-12,-77],'America/Mexico_City':[19.4,-99.1],'America/New_York':[40.7,-74],'America/Toronto':[43.7,-79.4],'America/Chicago':[41.9,-87.6],'America/Denver':[39.7,-105],'America/Los_Angeles':[34,-118.2],'America/Vancouver':[49.3,-123.1]};
const hrs=d=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:D.TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return +p.hour+p.minute/60};
const nowH=()=>{const q=/^(\d\d?):?(\d\d)?$/.exec(q0.get('t')||'');return q?+q[1]+(+q[2]||0)/60:hrs(new Date())};
let sunR=[0,6.5];/* sunrise where the phone's clock is set, to the city; half past six when the zone is not in the list */
function rise(){const k=D.today();if(sunR[0]===k)return sunR[1];let r=6.5;try{const c=CITY[D.TZ],A=window.Astronomy;if(c){const h=hrs(new Date()),from=new Date(Date.now()-h*36e5),t=A.SearchRiseSet(A.Body.Sun,new A.Observer(c[0],c[1],0),1,from,1.2);if(t)r=Math.min(9.5,Math.max(4,hrs(t.date)))}}catch(e){}sunR=[k,r];return r}
const isEve=h=>h>=18||h<rise();
/* the sun's road: out of the valley, up beside the words, down behind the temple's hill */
const WAY=[[522,404],[652,374],[772,312],[818,196],[806,262],[768,330],[716,398]];
const along=f=>{f=Math.min(.9999,Math.max(0,f))*(WAY.length-1);const i=Math.floor(f),t=f-i,p=j=>WAY[Math.max(0,Math.min(WAY.length-1,j))],c=k=>{const [a,b,d,e]=[p(i-1)[k],p(i)[k],p(i+1)[k],p(i+2)[k]];return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)};return [c(0),c(1)]};
const stp=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function heavens(){const h=nowH(),R=rise(),eve=T.mode=='pm',nt=isEve(h),ex=parseFloat(st.style.getPropertyValue('--x'))||0,lift=y=>404+ex*.42-(404-y)*(1+ex/443*.75);
 const f=nt?.05:(h-R)/(18-R),n=nt?((h-18+24)%24)/(R+6):.45,op=(k,v)=>{$('#sk-'+k).style.opacity=v};
 const [x,y]=along(f),[a,b]=[800+36*n,222-104*n*(1-n)*1.35],lo=1-Math.sin(Math.PI*Math.min(1,Math.max(0,f)));
 op('day',1);op('dawn',f<.5?1-stp(.12,.34,f):0);op('gold',f>.5?stp(.66,.86,f):0);op('night',eve?1:0);
 const s=$('#sun'),m=$('#mon');s.style.transform=`translate(${x.toFixed(1)}px,${(eve?lift(y)+150:lift(y)).toFixed(1)}px) scale(${(.62+.5*lo).toFixed(3)})`;s.style.opacity=eve?0:1;
 m.style.transform=`translate(${a.toFixed(1)}px,${(eve?lift(b):lift(b)+120).toFixed(1)}px)`;m.style.opacity=eve?1:0;
 $('.ln2').style.opacity=eve?1:0;$('.ld').style.filter=`brightness(${(1+.22*(1-lo)).toFixed(2)})`;
 let g=180;try{g=K.moon(new Date()).ang}catch(e){}
 /* the unlit part of the disc: its dark edge, and the terminator back */
 const c=Math.cos(g*Math.PI/180),wax=g<180;$('#mon path').setAttribute('d',`M50 .5A49.500 49.500 0 0 ${wax?0:1} 50 99.500A${(Math.abs(c)*49.5).toFixed(1)} 49.500 0 0 ${wax===c>0?0:1} 50 .5z`)}
function mode(m){T.mode=m;sT.classList.toggle('dusk',m=='pm');$$('.t-mode button').forEach(b=>b.classList.toggle('on',b.dataset.mode==m));$$('.cset').forEach(c=>c.classList.toggle('off',c.dataset.m!=m));heavens();turnT()}
/* the three cards stand in a ring: the one in front, and one behind at each side */
function turnT(i){const m=T.mode;if(i!=null)T.i[m]=(i+3)%3;const k=T.i[m];$$(`.cset[data-m="${m}"] .nc`).forEach((e,j)=>{const d=(j-k+3)%3;e.classList.toggle('r',d==1);e.classList.toggle('l',d==2);e.classList.toggle('cur',!d)});$$('.dots3 i').forEach((e,j)=>e.classList.toggle('on',j==k))}
swipe($('#car-t'),d=>turnT(T.i[T.mode]+d));swipe(sT,d=>mode(d>0?'pm':'am'),'#car-t');
/* Oracle: the chosen one stands on the cloth */
const orc=i=>{O.i=(i+4)%4;const o=ORC[O.i];$$('.hero .hh').forEach((e,j)=>e.classList.toggle('on',j==O.i));$$('.o-tl').forEach((e,j)=>{e.classList.toggle('on',j==O.i);e.setAttribute('aria-pressed',j==O.i)});
 $('#o-pa').innerHTML=`<p class="lc k">${o[3]}</p><h2>${o[4]}</h2><p>${o[5]}</p><button class="bp dk" data-go="${o[0]}">${O.i==1?V9('<rect x="9" y="5" width="10" height="15" rx="1.200" transform="rotate(8 14 12)"/><path d="M8.500 7L5 8l3 11.500l1.500-.3M14 9.500l.7 2.200l2.200.7l-2.200.7l-.7 2.200l-.7-2.200l-2.200-.7l2.200-.7z"/>'):V9('<path d="M12 3l1.700 6.300L20 11l-6.300 1.700L12 19l-1.700-6.300L4 11l6.300-1.700z"/>')}${o[6]}</button>`};
swipe($('#hero'),d=>orc(O.i+d));
/* what the places say today */
function today5(){const d=D.day(),dn=d.done||{},p=D.path(),live=D.live(),pt=D.portrait(),pg=D.dayPage(),wr=!!(pg&&pg.body.trim()),sg=D.sunSign(),pr=D.practice(),nd=D.doneCh().length;
 const say={perspective:dn.perspective?'Read this morning.':persp().t,intention:d.int?'“'+d.int+'”':'Choose the direction of your day.',horoscope:dn.horoscope?'Read this morning.':sg?'For '+cap(sg)+', from today’s sky.':'Choose your sign.',reflect:wr?'Written. Add to it if you like.':d.int?'You chose: “'+d.int+'”':'Close the day in your own words.',closing:dn.closing?'The day is closed.':'A few words to end the day.',unwind:dn.unwind?'Done for tonight.':'A few quiet minutes before sleep.'};
 const ok={perspective:dn.perspective,intention:!!d.int,horoscope:dn.horoscope,reflect:wr,closing:dn.closing,unwind:dn.unwind};
 for(const m in ROWS)ROWS[m].forEach(([k,,t])=>{const e=$(`.nc[data-k="${k}"]`);e.classList.toggle('ok',!!ok[k]);e.innerHTML=`<h2>${t}</h2><span class="dvs"><i></i></span><p${say[k].length>74?' style="font-size:27px"':''}>${esc(say[k])}</p>${ok[k]?TK:AR}`});
 T.ok=ok;
 const P=(at,l,b,e,w)=>`<button class="t-path" ${at}><span class="lc">${l}</span><b>${b}</b><em>${e}</em>${w!=null?`<span class="vn"><i style="width:${w}%"></i></span>`:''}${AR}</button>`;
 $('#t-path').innerHTML=(live?P('data-go="path"','My Path',esc(p.seasons[D.season()].t),`Season ${D.season()+1} &nbsp;·&nbsp; ${p.status==='paused'?'Paused on day':'Day'} ${D.pathDay()} of 90 &nbsp;·&nbsp; Week ${D.weekN()}`,Math.round(Math.min(90,D.pathDay())/90*100))
  :pt?P('data-go="path"','My Path','Ninety Days','Three seasons, drawn from your Soul Portrait.<br>Begin when you like.')
  :nd?P('data-go="portrait"','Inner Cosmos','Your Portrait Is Ready',`${nd} of 5 chapters complete. Draw it, or go on.`,nd*20)
  :P('data-a="iccont"','Inner Cosmos',Object.keys(D.ans()).length?'Continue Your Cosmos':'Begin Your Cosmos','The questions that make Kosmia yours. Ten to begin.'))
  +`<button class="t-step${pr.t.length>24?' lg':''}" data-go="practice"><span class="lc">${live?'Today’s step':'Today’s practice'}${dn.practice?' · explored':''}</span><b>${esc(pr.t)}</b>${pr.sub?`<em>${esc(pr.sub)}</em>`:''}${AR}</button>`}
function paint(){const k=D.today(),pt=D.portrait(),dc=D.doneCh().length;
 $('.t-date').textContent=D.say(k,{day:'numeric',month:'long'});today5();
 {const r=D.practice(),dn=prsOf(D.day()).includes(r.t),e=$('#p-rec'),x=X.PRAC.find(y=>y.id===r.id);e.dataset.go=x?'pd|'+x.id:'practice';
  e.innerHTML=`<span class="h lc"><i></i>${dn?'Explored today':'Recommended for you'}<i></i></span><b>${esc(r.t)}</b><span class="m lc">${x?(x.m?x.m+' min':esc(x.k))+' · '+areaN(x):r.wk?'This week’s invitation':'For today'}</span><em>${esc(dn?'Write about it, or find another above.':r.sub||r.why||'The one you chose for today.')}</em><i class="pbt">${V9('<path d="M7 4.500v15l13-7.500z"/>')}</i>`}
 const nm=pt?pt.title:dc?'Ready to Draw':'Yet to Be Drawn';
 $('#c-in').innerHTML=`<p class="lc k">My Soul Portrait</p><h2 style="font-size:${Math.min(66,Math.round(66*19/Math.max(19,nm.length)))}px">${esc(nm)}</h2><span class="dvs" style="--w:118px;margin-top:12px"><i></i></span><p style="margin-top:8px">${esc(pt?String(pt.line||'').replace(/([^.!?])$/,'$1.'):dc?dc+(dc===1?' chapter':' chapters')+' of your Inner Cosmos complete. Your portrait can be drawn.':'It is drawn from your own answers in Inner Cosmos. Ten questions are enough to begin.')}</p>`;
 $('#c-lv').innerHTML=`<span class="lc">The Living Soul Portrait</span><p>${V.lsp?'Written by Kosmia from your answers, only with your permission. You can correct every part of it.':'A dynamic reflection of who you are, your patterns, gifts and becoming, evolving with your journey.'}</p><i>i</i>`;
 $('#c-go').innerHTML=(pt?'Explore My Portrait':dc?'Draw My Portrait':'Begin My Portrait')+GT;
 const pf=D.get('prefs',{});st.classList.toggle('rm',!!pf.rm);st.classList.toggle('big',!!pf.big)}
const did=k=>{D.did(k);paint()};
