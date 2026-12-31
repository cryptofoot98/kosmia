/* The five-tab design, on real data. The screens' look lives in index.html and /a; what they say comes from data.js (the
   account, the sky, the reader's own notes) and content.js. One parchment opens over a place; W holds what it can show. */
(function(){
'use strict';
const D=window.KD,X=window.KTEXT,K=window.KosmiaSky,C=window.KosmiaCloud,DAY=864e5,q0=new URLSearchParams(location.search);
const I={search:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>',tick:'<circle cx="12" cy="12" r="9"/><path d="M7.800 12.300l2.900 2.900l5.500-6"/>',lock:'<rect x="5.500" y="10.500" width="13" height="10" rx="1.500" fill="#8b5e1c"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>'};
const sv=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const paras=(s,c='rd')=>String(s||'').split(/\n+/).filter(x=>x.trim()).map(p=>`<p class="${c}">${esc(p)}</p>`).join('');
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const PL=['today','practice','oracle','journal','cosmos'],NAVL=['Today','Practice','Oracle','Journal','My Cosmos'];
const st=document.getElementById('st');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const im=(n,w,h,x='')=>`<i class="p" style="width:${w}px;height:${h}px;background-image:url(a/${n}.webp);${x}"></i>`;
const pic=(n,s='')=>`<i class="pic" style="background-image:url(a/${n}.webp);${s}"></i>`;
const STAR='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 0l2.600 14.200L29 11l-3.200 6.400L40 20l-14.200 2.600L29 29l-6.400-3.200L20 40l-2.600-14.200L11 29l3.200-6.400L0 20l14.200-2.600L11 11l6.400 3.200z"/></svg>';
const XI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',BI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8l8 8"/></svg>';
const ch='<i class="chev"></i>';
/* V is what the open windows hold for the moment: typed words (f), opened notes (w), work in progress (busy) */
const V={f:{},w:{},busy:{},cal:{view:'list',f:'All',n:1,m:''},evs:{},kas:[],flt:'All',need:'Restless',pf:'All',find:''};
const abt=t=>`What did “${String(t).replace(/\.$/,'')}” show you?`;
/* the six areas of practice, and what a day remembers of the practices explored on it */
const areaOf=p=>Object.keys(X.AREA).find(k=>X.AREA[k][2].includes(p.q))||'presence',areaN=p=>esc(X.AREA[areaOf(p)][0]);
const prsOf=d=>(d.prs&&d.prs.length?d.prs:(d.done||{}).practice&&d.pr?[d.pr]:[]).map(x=>x.t);
const durOk=(p,f)=>f==='All'||(f==='5 minutes or less'?p.m&&p.m<=5:f==='Kept'?D.get('kept',{})[p.id]:!p.m);

/* ---------- the pieces windows are made of ---------- */
const sh=(l,t,s)=>`<div class="sh"${s?` style="${s}"`:''}><p class="lab">${l}</p>${t?`<p class="tag">${t}</p>`:''}</div>`;
const at=o=>(o.go?` data-go="${esc(o.go)}"`:'')+(o.a?` data-a="${o.a}"`:'')+(o.v!=null?` data-v="${esc(o.v)}"`:'');
const ln=(t,s,o={})=>`<${o.go||o.a?'button':'div'} class="pn ln"${at(o)}>${o.k?`<span class="k">${o.k}</span>`:''}<b>${t}</b>${s?`<span>${s}</span>`:''}${o.tag!=null?o.tag:o.go||o.a?ch:''}</${o.go||o.a?'button':'div'}>`;
const pl=(a,on,act)=>`<div class="pills">${a.map(m=>{const [v,l]=Array.isArray(m)?m:[m,m];return `<button class="pn pill${v===on?' on':''}" data-a="${act}" data-v="${esc(v)}" aria-pressed="${v===on}">${l}</button>`}).join('')}</div>`;
const bt=(l,o={},c='g')=>`<button class="btn ${c}"${at(o)}${o.off?' disabled':''}>${l}</button>`;
const acts=(...b)=>`<div class="acts">${b.join('')}</div>`;
const lk=(...a)=>`<div class="links">${a.filter(Boolean).map(([l,o])=>`<button${at(o)}><u>${l}</u></button>`).join('')}</div>`;
const lkl=(...a)=>lk(...a).replace('class="links"','class="links l"');
const ta=(id,ph,h=190,v)=>`<div class="pn wr"><textarea data-f="${id}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" style="min-height:${h}px">${esc(V.f[id]!=null?V.f[id]:v||'')}</textarea></div>`;
const inp=(id,l,type,v,x='')=>`<label class="fld"><span class="lab">${l}</span><span class="pn"><input data-f="${id}" type="${type}" value="${esc(V.f[id]!=null?V.f[id]:v||'')}" ${x}></span></label>`;
const sw=(l,s,on,act,v)=>`<div class="pn tg"><div>${l}<span>${s}</span></div><button class="sw${on?' on':''}" role="switch" aria-checked="${!!on}" aria-label="${esc(l)}" data-a="${act}" data-v="${v}"></button></div><div class="gap"></div>`;
const note=t=>`<p class="note">${t}</p>`,mini=t=>`<p class="mini" style="margin-top:22px">${t}</p>`,rd=t=>`<p class="rd">${t}</p>`,g2='<div class="gap2"></div>';
const wh=(l,t,x='')=>`<div class="pn wh">${l?`<span class="lab">${l}</span>`:''}<p${String(t).length>90?' style="font-size:41px"':''}>${t}</p>${x}</div>`;
const why=(id,t)=>V.w[id]?`<p class="mini l">${t}</p>`:'';
const wait=t=>`<p class="note wt">${STAR}<br>${t}</p>`;
let tT=0;function toast(m){const e=$('#tst');e.textContent=m;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),Math.max(2800,String(m).length*60))}
const val=(id,d='')=>String(V.f[id]!=null?V.f[id]:d).trim();
const dayN=k=>{const n=D.diff(D.today(),k);return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':'on '+D.say(k)};
const when=d=>`${dayN(D.today(d))} at ${D.clock(d)}`;
const sgn=i=>K.SIGN_NAMES[i];
const first=()=>(D.S.profile.name||'').trim().split(/\s+/)[0]||'';
const fem=()=>D.get('prefs',{}).names!=='neutral';
const arch=a=>(X.ARCH[a]||X.ARCH.sage)[fem()?0:1];
const CARE = /\b(suicid\w*|kill (?:my|him|her|them)self|self[- ]?harm\w*|end (?:it all|my life)|take my (?:own )?life|want(?:ed)? to die|wish i (?:was|were) dead|better off dead|hurt(?:ing)? myself|cut(?:ting)? myself|(?:do not|don[’']?t|didn[’']?t|not|no longer|never) want to (?:be alive|exist|be here any ?more|wake up|live(?! (?:in|at|with|near|here|there|like|alone)\b)))\b/i;
const careBox=`<div class="pn kr"><span class="lab">Before anything else</span>What you wrote sounds heavy, and it deserves a person and not an app. If you might be in danger, please call your local emergency number now. In the UK and Ireland, Samaritans answer day and night on 116 123. Elsewhere, findahelpline.com lists free lines by country.<em>Is there someone you could tell today?</em></div>`;

/* ---------- the sky, in sentences ---------- */
function skyLine(now=new Date()){const m=K.moon(now),i=K.moonIngress(now),p=K.lunarPhases(now,new Date(+now+4*DAY))[0];
 return `The Moon is ${m.name.toLowerCase()}, ${Math.round(m.ill*100)}% lit, in ${sgn(m.sign)}. It enters ${sgn(i.sign)} ${when(i.date)}.${p?` The ${p.name.replace(' Moon','')} Moon is ${when(p.date)}, in ${sgn(p.sign)}.`:''}`}
const evRef=e=>e.k+':'+(e.planet||'')+(e.planet2||'')+':'+e.date.toISOString().slice(0,13);
const evName=e=>esc(e.name)+(e.type==='moon'||e.type==='eclipse'?` in ${sgn(e.sign)}`:'');
const evOk=(e,f)=>f==='All'||(f==='Moon'?e.type==='moon':f==='Eclipses'?e.type==='eclipse':f==='Retrogrades'?e.type==='retrograde':f==='Seasons'?e.type==='season':['ingress','conjunction','planet'].includes(e.type));
const evs=(a,b)=>K.events(a,b).map(e=>{V.evs[evRef(e)]=e;return e});
const evLn=e=>ln(evName(e),e.approx?'Best after midnight. The date is approximate.':`At ${D.clock(e.date)}.`,{k:D.say(D.today(e.date)),go:'event|'+evRef(e)});
const moonNow=()=>{const n=new Date(),l=K.lunarPhases(new Date(+n-1.2*DAY),new Date(+n+9*DAY));return l[0]};

/* ---------- windows ---------- */
const W={};
/* Today */
const persp=(k=D.today())=>X.PERSP[Math.abs(D.dn(k))%X.PERSP.length];
W.perspective=()=>{const p=persp(),c=D.whisper(),f=D.fortune(D.today()),h=D.get('persp',null),mine=h&&h.day===D.today()&&!D.get('prefs',{}).noPersonal?h:null,q=mine&&mine.q||p.q;
 return {cur:0,t:'Daily Perspective',s:D.say(D.today()),b:`${wh('',esc(p.t))}${g2}${paras(p.b)}${V.busy.psp?wait('Kosmia is bringing it closer to you.'):mine?sh('For you','written for you today')+paras(mine.b):''}${sh('A question for today')}<p class="qq" style="font-size:${q.length>80?40:46}px">${esc(q)}</p><div class="gap2"></div>
 ${acts(bt(D.day().int?'See my intention':'Carry it into my intention',{go:'intention'}))}${lk(['Write about it',{a:'topage',v:q}],['Why this?',{a:'why',v:'ps'}])}
 ${why('ps',mine?`The perspective is one of Kosmia’s own, the same for everyone today. The lines “for you” were written from the goals you chose${D.live()?', your season':''}${inPt()?' and your Soul Portrait':''}. Your pages were not read.`:'One of Kosmia’s own reflections, the same for everyone today. It is not written from your pages, your answers or your chart.')}
 ${g2}${g2}${wh('Your whisper','“'+esc(c.msg)+'”')}${lk([f&&f.saved?'Kept in your Journal':'Keep this whisper',{a:'keepw'}])}`}};
W.perspective.on=()=>{D.turnWhisper(D.today());did('perspective');const k=D.today(),h=D.get('persp',null),f=D.get('focus',[]).filter(x=>x&&x.t);if(h&&h.day===k||V.busy.psp||V.noPsp===k||!C.user||D.get('prefs',{}).noPersonal||!(inPt()||f.length))return;
 V.busy.psp=1;redraw();const p=persp(),pa=D.path();D.inner({kind:'perspective',title:p.t,text:p.b,portrait:D.may('answers')?D.portraitText():'',focus:f.map(x=>x.t+(x.s?': '+x.s:'')),season:D.live()?pa.seasons[D.season()].t+': '+pa.seasons[D.season()].s:'',intention:D.day().int||''})
  .then(r=>{if(r&&r.b)D.set('persp',{day:k,b:r.b,q:r.q||''});else V.noPsp=k},()=>{V.noPsp=k}).finally(()=>{V.busy.psp=0;redrawIf('perspective')})};
const fc=(s,c)=>{try{return KosmiaForecast.write(K,s,c,'daily',K.period('daily',D.TZ),D.TZ).body||''}catch(_){return ''}};
W.horoscope=()=>{const k=D.today(),own=D.sunSign(),s=V.hs||own,other=!!s&&s!==own,d=D.get('daily',null),mine=!other&&d&&d.day===k?d:null,off=D.get('prefs',{}).noPersonal,busy=V.busy.daily&&!other,g=s&&!mine&&!busy?fc(s,'overview'):'';
 return {cur:0,t:'My Horoscope',s:D.say(k),b:`<div class="pills"><button class="pn pill on" data-a="hsopen" aria-expanded="${!!V.hso}">${s?cap(s)+(other?'':' &nbsp;·&nbsp; your sign'):'Choose a sign'}</button></div>${V.hso?'<div class="gap"></div>'+pl(K.SIGN_NAMES.map(n=>[n.toLowerCase(),n]),s,'hs'):lk(['See another sign',{a:'hsopen'}])}
 ${sh('In the sky','calculated for '+esc(D.city()))}${rd(skyLine())}
 ${s?`${sh(other?'For '+cap(s):'For you',mine?'written for you today':other?'a general reading':'from your Sun sign')}
 ${busy?wait('Kosmia is writing your morning.'):mine?paras(mine.body):g?rd(esc(g)):''}
 ${busy?'':[['career','Work'],['love','Relationships'],['health','Wellbeing']].map(([c,l])=>{const t=fc(s,c);return t?sh(l,'from the sign')+rd(esc(t)):''}).join('')}
 ${mine&&mine.carry&&mine.carry[0]?g2+wh('An invitation','“'+esc(mine.carry[0])+'”')+lk(['Make it my intention',{a:'hsint',v:mine.carry[0]}]):''}
 ${busy?'':lkl(['Why this?',{a:'why',v:'ins'}],other||!own?null:[off?'Write it for me':'Turn this off',{a:'pers'}])}
 ${why('ins',mine?`Written from today’s sky, your birth placements${D.get('focus',[]).some(x=>x&&x.t)?', the themes you chose':''}${D.may('answers')&&D.portrait()?', your Soul Portrait':''}${D.may('pages')?' and your recent pages':''}. Symbolic, never a prediction.${D.may('pages')?'':' Your pages were not read.'}`:'Written from the position of the Moon and the Sun sign alone. Symbolic, never a prediction.')}
 ${other?mini('Looking at another sign never changes your own chart or your path.'):''}`:rd('Choose a sign above, or add your date of birth and these words become your own.')+lkl(['Add my birth date',{go:'birth'}])}`}};
W.horoscope.on=()=>{if(D.sunSign())did('horoscope');const d=D.get('daily',null);if(d&&d.day===D.today()||V.busy.daily||V.noDaily===D.today()||!C.user||!D.sunSign()||D.get('prefs',{}).noPersonal)return;
 V.busy.daily=1;redraw();D.daily().then(r=>{V.busy.daily=0;if(!r)V.noDaily=D.today();redrawIf('horoscope');redrawIf('intention')})};
const intents=()=>{const k=D.today(),d=D.get('daily',null),t=D.get('tomorrow',null),l=[];if(t&&t.for===k)l.push(t.t);if(d&&d.day===k)l.push(...d.carry);
 let i=0;const h=D.hash(k);while(l.length<3){const x=X.INTENT[(h+i++*5)%X.INTENT.length];if(!l.includes(x))l.push(x)}return l.slice(0,3)};
W.intention=()=>{const d=D.day(),l=intents(),cur=V.int!=null?V.int:d.int||'',own=cur&&!l.includes(cur);
 return {cur:0,t:'My Intention',s:'Three suggestions, or your own words',b:`${D.live()?note(`For your season of ${esc(D.path().seasons[D.season()].t)}.`)+g2:''}${l.map(t=>`<button class="pn opt one${cur===t?' on':''}" data-a="pickint" data-v="${esc(t)}" aria-pressed="${cur===t}"><i class="m"></i><span>${esc(t)}</span></button>`).join('')}<div class="gap"></div>${ta('int','Or write your own…',100,own?cur:'')}
 ${lk(['Why these?',{a:'why',v:'it'}])}${why('it',(()=>{const t=D.get('tomorrow',null),d=D.get('daily',null),k=D.today();return (t&&t.for===k?'The first is the one you kept last night. ':'')+(d&&d.day===k?'The others were written for you this morning, with your horoscope.':'These are Kosmia’s own suggestions, the same for everyone today.')})())}${mini('You will meet it again this evening, and at the top of today’s page in your Journal.')}${acts(bt('Not today',{a:'close'},'t'),bt('Keep this intention',{a:'keepint'}))}`}};
W.practice=()=>{const p=D.practice(),d=D.day(),done=(d.done||{}).practice,live=D.live(),pa=D.path();
 return {cur:0,t:'Today’s Practice',s:p.id&&X.PRAC.find(x=>x.id===p.id)?X.PRAC.find(x=>x.id===p.id).k:'At your own pace',b:`${wh(p.wk?'From this week’s invitations':'Chosen for today',esc(p.t),p.sub?`<span class="sb">${esc(p.sub)}</span>`:'')}
 ${p.why||live?sh('Why this one')+rd(esc(p.why||`It belongs to your season, ${pa.seasons[D.season()].t}: ${pa.seasons[D.season()].s}`)):''}
 ${sh('How')}${p.how.map(h=>rd(esc(h))).join('')}
 ${done?mini('You explored this today.')+acts(bt('Write about it',{a:'topage',v:abt(p.t)})):acts(bt('Set aside',{a:'pskip'},'t'),bt('I explored this',{a:'pdone'}))}
 ${lk(['Choose another',{go:'need'}],done?null:['Write about it',{a:'topage',v:abt(p.t)}])}`}};
W.closing=()=>{const d=D.day(),p=D.dayPage(),has=!!(p&&p.body.trim()),r=has&&(p.data||{}).k;
 return {cur:0,t:'Closing Reflection',s:D.say(D.today()),b:`${d.int?wh('This morning you chose','“'+esc(d.int)+'”')+sh('How did it guide you today?')+pl(['It stayed with me','It came and went','I forgot it, and that is fine'],V.rev!=null?V.rev:d.rev,'rev'):note('You did not set an intention today, and nothing is missing. The day was whole without one.')}
 ${sh('Tonight’s page')}${!has?rd('Still empty. You can close the day without it, or write a few lines first.')+lkl(['Write tonight’s page',{a:'topage',v:'guided'}])
 :V.busy.ref?wait('Kosmia is reading your page.'):V.careR?careBox:r?`<div class="pn kr"><span class="lab">Kosmia reflects</span>${esc(r.reflect)}<em>${esc(r.question)}</em></div>${r.tomorrow&&!r.no?g2+wh('For tomorrow, if you like','“'+esc(r.tomorrow)+'”',`<div class="pills" style="margin:18px 0 0">${r.yes?'<p class="pn pill on">Kept for tomorrow</p>':`<button class="pn pill" data-a="tomyes">Keep it</button><button class="pn pill" data-a="tomno">Not this</button>`}</div>`):''}${r.of!==D.hash(p.body)?lk(['Your page has changed. Reflect again',{a:'reflect'}]):''}`
 :rd('Written. Kosmia reads it only if you ask.')+lkl(['Ask Kosmia to reflect on it',{a:'reflect'}],['Add to my page',{a:'topage',v:'guided'}])}
 ${g2}${wh('To close the day',esc(X.CLOSE[Math.abs(D.dn(D.today()))%X.CLOSE.length]))}${acts(bt('Not tonight',{a:'close'},'t'),bt((d.done||{}).closing?'The day is closed':'Close the day',{a:'keeprev'}))}${lk(['Unwind first',{go:'unwind'}])}${mini('Nothing here is counted. Tomorrow begins clean.')}`}};
const tonight=()=>X.UNWIND[Math.abs(D.dn(D.today()))%X.UNWIND.length];
W.unwind=()=>{const u=tonight();return {cur:0,t:'Unwind',s:'A few quiet minutes before the page',b:`${wh('Tonight',u.t)}${g2}<button class="pn play" data-a="listen"><i class="pb${V.au==='on'?' ps':''}"></i><span><b>${V.au==='on'?'Pause':V.au==='load'?'One moment…':'Listen'}</b><span>A quiet voice reads the steps</span></span></button>
 ${sh('Or read the steps',u.k)}${u.how.map(h=>rd(h)).join('')}${mini('A practice for rest. It is not a treatment for anything.')}${acts(bt('Not tonight',{a:'close'},'t'),bt('Evening reflection',{a:'unwound'}))}`}};
W.capture=()=>({cur:0,t:'Capture a Moment',s:'A thought, a feeling, something you saw',b:`${ta('cap',V.capq||'What just happened?',260)}${sh('Or begin from')}${pl([['Something beautiful I saw: ','Something beautiful'],['Something I felt: ','Something I felt'],['Something I want to remember: ','Something I want to remember']],'','capfrom')}${mini('It is kept on today’s page in your Journal, with the time.')}${acts(bt('Keep this moment',{a:'keepcap'}))}`});

/* Journey */
const inPt=()=>D.may('answers')&&D.portrait();
/* My Path is one card a day. It waits face down, opens at a touch, shows its steps one at a time, and is sealed when the reader
   marks it complete; tomorrow's lies beside it, still closed. Everything about the ninety days as a whole lives in W.ninety */
const focusLn=()=>ln('What I am growing toward',D.get('focus',[]).filter(f=>f&&f.t).map(f=>esc(f.t)).join(' · ')||'Up to three goals, in your own words.',{go:'focus'});
const R3=['I','II','III'];
const med=(s,on,at='',o=0,sk=skyN())=>`<button class="mdl${on?' on':''}" style="--o:${o}" ${at} aria-label="${figOf(sk,s)[1]}"><img src="a/n-md-${figOf(sk,s)[0]}.webp" alt=""></button>`;
/* three seasons, one described at a time */
const threeB=(L,extra='')=>{const s=V.sn||0,x=L[s];return `<div class="tri">${[0,1,2].map(i=>med(i,i===s,`data-a="sn" data-v="${i}"`,(i-s+4)%3-1)).join('')}</div><div class="one fadein"><span class="lab">Season ${R3[s]} &nbsp;·&nbsp; days ${s*30+1} to ${s*30+30}</span><h2>${esc(x.t)}</h2><p>${esc(x.s)}</p>${x.why?`<em>${esc(x.why)}</em>`:''}${extra}</div>`};
const minsOf=p=>{const x=X.PRAC.find(y=>y.id===p.id);return x?(x.m?x.m+(x.m===1?' minute':' minutes'):x.k):''};
/* the celestial deck. Every card has the same rim and the same size: a painted back for its season, and a face where a scene stands above
   torn parchment. The scene belongs to the kind of practice and grows through three moments; nothing of a card's meaning is in the picture. */
const CATQ={presence:'presence',balance:'emotion',acceptance:'emotion',courage:'courage',compassion:'emotion',discipline:'living',gratitude:'gratitude',purpose:'awareness',clarity:'awareness'},
 CATI={'one-conversation':'relationships','ten-breaths':'presence','long-exhale':'presence','set-it-down':'awareness','one-thing-undone':'living','as-they-are':'relationships','one-preference':'confidence','ask-for-it':'relationships','unfinished-share':'creativity','quiet-wish':'relationships','reach-out':'relationships','ten-with-no-one':'creativity','one-no':'boundaries','the-other-side':'relationships'},
 CATW=[['boundaries',/\b(say no|decline|boundar\w*|limits?|protect\w*|turn down)\b/],['gratitude',/\b(thank\w*|grateful|gratitude|appreciat\w*|good things?)\b/],['creativity',/\b(draw|paint|sketch|creat\w*|make something|sing|doodle|compose|poem|play)\b/],['confidence',/\b(confiden\w*|proud|strengths?|did well|compliment|prefer\w*|good at)\b/],['courage',/\b(brave|courage\w*|afraid|fears?|putting off|avoid\w*|dare|begin the)\b/],['relationships',/\b(friend|someone|person|call|message|listen to|together|love[ds]?|partner|family|neighbour)\b/],['presence',/\b(breath\w*|breathe|sit still|silen\w*|quiet|listen|walk|taste|sounds?|slow\w*|phone)\b/],['emotion',/\b(feel\w*|sad\w*|ang\w*|cry|worr\w*|comfort|kind\w*|gentle|heart)\b/],['awareness',/\b(notice|write|ask yourself|name|patterns?|remember|mirror|look back)\b/]],
 catOf=p=>{const x=p&&X.PRAC.find(y=>y.id===p.id||y.t===p.t);if(x)return CATI[x.id]||CATQ[x.q]||'living';for(const s of [(p&&p.t)||'',((p&&p.how)||[]).join(' ')]){const m=CATW.find(w=>w[1].test(s.toLowerCase()));if(m)return m[0]}return 'living'};
const snOf=n=>Math.min(2,Math.floor((n-1)/30)),orL='<i class="orl"></i>';
const cardBack=(n,say)=>`<div class="bk" style="background-image:url(a/d-back${snOf(n)+1}.webp)"><span class="dn"><i></i>Day ${n}<i></i></span><em>${say}</em>${orL}</div>`;
const cardLock=(n,td)=>`<div class="bk lk" style="background-image:url(a/d-back${snOf(n)+1}.webp)"><i class="vl"></i><i class="vl b"></i><span class="dn"><i></i>Day ${n}<i></i></span><i class="pdl"></i><h3>${td?'A new reflection awaits you tomorrow.':'A new page is waiting for you.'}</h3>${orL}<p>${td?'Return tomorrow to open the next card and continue your journey.':'It opens the day after you complete today’s card.'}</p></div>`;
/* c kind of practice, m which of its moments (1 to 3), all: keep the three ready, so one can melt into the next */
const cardFace=(c,m,txt,x='',all)=>`<div class="fc" data-c="${c}"><span class="wn">${(all?[1,2,3]:[m]).map(i=>`<i class="sc${i===m?' on':''}" data-m="${i}" style="background-image:url(a/d-${c}${i}.webp)"></i>`).join('')}</span><i class="fr"></i>${x}<div class="ft">${txt}</div></div>`;
const fTx=(k,t,s,x='')=>`<span class="lab">${k}</span><h2${t.length>52?' class="xs"':t.length>26?' class="sm"':''}>${esc(t)}</h2>${s?`<p>${esc(s)}</p>`:''}${x}`,seal='<i class="dsl"></i>',feltS=f=>f?`<span class="fltd"><i></i>It felt ${esc(f.toLowerCase())}.</span>`:'';
const stM=(s,n)=>s==null?1:n<2?3:1+Math.round(s/(n-1)*2);
function nowTx(){const d=D.day(),p=D.practice(),h=p.how||[],s=V.step,no=litToday()?litN():litN()+1;
 if(litToday())return fTx('Day '+no,p.t,'Complete.',feltS(d.felt));
 if(s!=null)return `<span class="stl"><span>${s+1} of ${h.length}</span></span><p class="how">${esc(h[s])}</p><span class="dts" role="img" aria-label="Step ${s+1} of ${h.length}">${h.map((_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</span>`;
 return fTx(`Day ${no}${minsOf(p)?' &nbsp;·&nbsp; '+minsOf(p):''}`,p.t,p.sub||'',V.w.wy&&p.why?`<em>${esc(p.why)}</em>`:orL)}
function deck(){const l=D.lit(),n=l.length,td=litToday(),no=td?n:n+1,d=D.day(),p=D.practice(),from=Math.floor((no-1)/7)*7+1,o=[],nb=(i,t)=>`<button class="nb" data-a="daygo" data-v="${i}" aria-label="${t}"></button>`;
 for(let i=from;i<no;i++){const q=D.day(l[i-1]),r=q.pr||prsOb(q),pt=r.t||(q.int?'An intention':'A page in your journal'),dt=D.say(l[i-1],{day:'numeric',month:'long'});
  o.push(`<div class="dc past" data-n="${i}"><div class="in">${cardFace(r.t?catOf(r):'awareness',3,fTx(dt,pt,r.sub||'',feltS(q.felt)),`<span class="rbn">Day ${i}</span>${seal}`)}</div>${nb(i,`Day ${i}, ${dt}, completed`)}</div>`)}
 const h=p.how||[],face=cardFace(catOf(p),td?3:stM(V.step,h.length),nowTx(),td?seal:'',!td);
 o.push(`<div class="dc now${td||d.open?' open':''}${td?' done':''}" data-n="${no}"><i class="hal"></i><div class="in">${cardBack(no,V.busy.week?'Being chosen for you…':'Touch to open')}${face}</div>${td||d.open?'':`<button class="hit" data-a="dayopen" aria-label="Open the card for day ${no}"></button>`}${nb(no,'Today’s card')}</div>`);
 if(no<90)o.push(`<div class="dc lock" data-n="${no+1}"><div class="in">${cardLock(no+1,td)}</div>${nb(no+1,`Day ${no+1}, not open yet`)}</div>`);
 return `<div class="deck" tabindex="0" role="group" aria-label="Your cards. The left and right arrow keys move between them.">${o.join('')}</div>`}
const prsOb=q=>{const x=(q.prs||[])[0];return x?Object.assign({},X.PRAC.find(y=>y.id===x.id)?{sub:X.PRAC.find(y=>y.id===x.id).s}:{},x):{}};
/* long words are made to fit their parchment, never cut */
function fitCards(){$$('.dc .ft',sheet).forEach(e=>{let z=Math.max(1,Math.min(1.25,$('.deck',sheet).offsetHeight/808));e.style.setProperty('--z',z.toFixed(2));while(e.scrollHeight>e.clientHeight+1&&z>.66){z-=.04;e.style.setProperty('--z',z.toFixed(2))}})}
/* a step changes the words and lets the scene melt into its next moment; the card itself stays where it is */
function stepIn(still){const f=$('.dc.now .fc',sheet);if(!f)return redraw();const m=litToday()?3:stM(V.step,(D.practice().how||[]).length);$$('.sc',f).forEach(e=>e.classList.toggle('on',+e.dataset.m===m));const t=$('.ft',f);t.innerHTML=nowTx();t.classList.remove('turn');if(!still){void t.offsetWidth;t.classList.add('turn')}$('.dft[data-for="now"]',sheet).innerHTML=deckFoot();fitCards()}
function deckFoot(){const d=D.day(),p=D.practice(),n=litN(),h=p.how||[],s=V.step;
 if(litToday())return d.felt?`<p class="fsay">${n%7?'Day '+(n+1)+' opens tomorrow.':'Seven days, and a new crystal. That is a whole week.'}</p>${lk(['Write about it',{a:'topage',v:abt((d.pr||p).t)}],n%7?null:['Look back at this week',{go:'wreview'}])}`:`<p class="fsay">How did it feel?</p>${pl(['Light','Steady','Difficult'],'','felt')}`;
 if(!d.open)return '<svg class="tap" viewBox="0 0 44 46" aria-hidden="true"><path d="M18 28V14a3 3 0 0 1 6 0v11l8 1.600a4 4 0 0 1 3.200 4.400L34 38a6 6 0 0 1-6 5h-5a7 7 0 0 1-5.600-2.800L11 31.500a2.600 2.600 0 0 1 4-3.300L18 31M14.500 17a8 8 0 1 1 13 0M11 20A13 13 0 1 1 31 20"/></svg><p class="fsay">One small thing for today.</p>';
 if(s!=null)return acts(bt('Back',{a:'step',v:s-1},'t'),s<h.length-1?bt('Next',{a:'step',v:s+1}):bt('Mark as complete',{a:'daydone'}));
 return `${acts(d.seen||!h.length?bt('Mark as complete',{a:'daydone'}):bt('Show me how',{a:'step',v:0}))}${lk(d.seen?['The steps again',{a:'step',v:0}]:h.length?['Mark as complete',{a:'daydone'}]:null,p.why?['Why this one?',{a:'why',v:'wy'}]:null,['Another for today',{a:'dayswap'}])}`}
W.path=()=>{const p=D.path(),dr=D.get('pathdraft',null),o={cur:4,t:'My Path',s:'Ninety days, one card a day'};
 if(V.busy.path)return Object.assign(o,{b:wait('Kosmia is drawing your path.')});
 if(dr){const s=V.sn||0;return Object.assign(o,{t:'Your Three Seasons',s:dr.ai?`Drawn from ${inPt()?'your Soul Portrait':'the goals you chose'}`:'A path anyone can walk',b:`${threeB(dr.seasons)}${acts(s<2?bt('Next season',{a:'sn',v:s+1}):bt('Begin my path',{a:'beginpath'}))}${lk(['Not now',{a:'dropdraft'}],s<2?['Begin now',{a:'beginpath'}]:null)}`})}
 if(D.live(p))return Object.assign(o,{pg:'deck',s:`Season ${R3[D.season(p)]} &nbsp;·&nbsp; ${esc(p.seasons[D.season(p)].t)}`,b:`<div class="wkt">${weekStars()}<p>${weekSay()}</p></div>${deck()}<div class="dft" data-for="now">${deckFoot()}</div><div class="dft" data-for="past" hidden><p class="fsay s">A day you gave to yourself.</p>${acts(bt('Today’s card'+GT,{a:'totday'}))}${lk(['Open this day',{a:'pastday'}])}</div><div class="dft" data-for="lock" hidden><p class="fsay">${litToday()?'It opens in the morning.':'Complete today’s card, and this one opens tomorrow.'}</p>${acts(bt('Today’s card'+GT,{a:'totday'}))}</div>${lk(['My ninety days',{go:'ninety'}])}`});
 if(myPath()&&litN()>=90)return Object.assign(o,{t:'Your Sky Is Complete',s:'Ninety stars, three constellations',b:skyEnd(p)+lk(['My ninety days',{go:'ninety'}])});
 return Object.assign(o,{b:`<div class="tri rest">${[0,1,2].map(i=>med(i,i===1,'disabled',i-1)).join('')}</div><div class="one"><h2>${p&&p.start?'Another path, when you like':'One small thing a day'}</h2><p>Each day a card waits for you. Open it, do what it asks, and a star is lit. Ninety stars make your sky.</p></div>${acts(bt('Draw my path',{a:'mkpath'}))}<div class="gap2"></div>${focusLn()}${evo().length?lk(['What lies behind me',{go:'history'}]):''}`})};
/* the card in the middle decides what is said below */
W.path.drawn=()=>{const b=$('.body',sheet),k=$('.deck',b);if(!k)return;b.classList.add('still');const now=$('.dc.now',k),mid=e=>e.offsetLeft+e.offsetWidth/2-k.clientWidth/2;
 const look=()=>{const c=k.scrollLeft+k.clientWidth/2;let best=now,bd=1e9;$$('.dc',k).forEach(e=>{const q=(e.offsetLeft+e.offsetWidth/2-c)/e.offsetWidth,a=Math.min(1,Math.abs(q));e.style.setProperty('--f',a.toFixed(3));e.style.setProperty('--s',(Math.sign(q)*a).toFixed(3));if(Math.abs(q)<bd){bd=Math.abs(q);best=e}});
  const w=best.classList.contains('now')?'now':best.classList.contains('lock')?'lock':'past';V.dkn=+best.dataset.n;$$('.dc',k).forEach(e=>{e.classList.toggle('mid',e===best);$('.nb',e).disabled=e===best});$$('.dft',b).forEach(e=>{e.hidden=e.dataset.for!==w})};
 k.scrollLeft=mid(now);look();k.addEventListener('scroll',look,{passive:true});V.goDay=n=>{const e=$(`.dc[data-n="${n}"]`,k);if(e)k.scrollTo({left:mid(e),behavior:st.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};V.toDay=()=>V.goDay(now.dataset.n);
 k.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(!d)return;e.preventDefault();V.goDay(V.dkn+d)});fitCards();
 /* today’s pictures are ready before the card is touched */
 const fc=$('.fc',now);if(fc)['d-face',...[1,2,3].map(i=>'d-'+fc.dataset.c+i)].forEach(n=>{const i=new Image();(V.keep=V.keep||{})[n]=i;i.src=`a/${n}.webp`;i.decode&&i.decode().catch(()=>{})})};
W.path.on=()=>{const w=D.week();if(D.day().open||!w.soft||!D.live()||V.busy.week||!C.user||V.triedWk===D.weekKey()||!(inPt()||D.get('focus',[]).some(f=>f&&f.t)))return;const k=V.triedWk=D.weekKey();V.busy.week=1;redraw();
 mkWeek(D.weekN(),D.season()).then(r=>{if(r&&!D.get(k,null))D.set(k,{inv:r,ai:1})}).finally(()=>{V.busy.week=0;redrawIf('path')})};
W.ninety=()=>{const p=myPath(),n=litN(),o={cur:4,t:'My Ninety Days',s:p?`${n} ${n===1?'star':'stars'} lit`:''};if(!p)return Object.assign(o,{b:note('There is no path yet.')+acts(bt('My Path',{go:'path'}))});
 if(V.sn==null)V.sn=Math.min(2,Math.floor(Math.min(89,n)/30));const s=V.sn,k=Math.max(0,Math.min(30,n-s*30));
 return Object.assign(o,{b:`${threeB(p.seasons.map(x=>({t:x.t,s:x.s})),`<span class="bar"><i style="width:${k/30*100}%"></i></span><small>${k===30?'Complete':k?`${k} of 30 stars`:s*30>n?'Still ahead':'About to begin'}</small>`)}${k===30?acts(bt(chTitle(s),{go:'chapter|'+s})):''}<div class="gap2"></div>${focusLn()}${ln('What lies behind me','Everything you have explored.',{go:'history'})}${ln('Look back at this week','What helped, and what did not.',{go:'wreview'})}
 ${n<90?lk(['Draw it again',{a:'redrawpath'}],[V.w.end?'Tap again to end it':'End this path',{a:'endpath'}]):''}`})};
W.history=()=>{const l=evo();return {cur:4,t:'Behind You',s:'What you have explored',b:`${skies().length?skies().map(skyRow).join('')+g2:''}${l.slice(0,V.w.hist?80:6).map(x=>ln(x.t,x.s,{k:x.at===D.today()?'Today':D.say(x.at,{day:'numeric',month:'long'}),go:x.go})).join('')||note('Nothing yet. It begins with one card.')}${l.length>6&&!V.w.hist?lk(['Show all '+l.length,{a:'why',v:'hist'}]):''}`}};
W.wreview=()=>{const r=D.week().review||{};return {cur:4,t:'Look Back at This Week',s:'No score, only a look back',b:`${sh('What helped?','','margin-top:0')}${ta('wh','Something you would like more of…',150,r.help)}${sh('What did not?')}${ta('wn','Something you would leave out…',150,r.not)}${mini(D.live()?'Next week’s cards take this into account.':'Kept with this week.')}${acts(bt('Keep this',{a:'keepwr'}))}`}};
W.focus=()=>{const f=[0,1,2].map(i=>D.get('focus',[])[i]||{}),p=D.portrait(),sug=(p&&p.themes?p.themes.map(t=>t.t):['To finish what I begin','To say what I need','To rest without earning it','To trust myself','To be more present']).filter(t=>!f.some(x=>x.t===t));
 return {cur:1,t:'My Focus',s:'Up to three themes, in your own words',b:`${f.map((x,i)=>`<div class="pn ln fo"><input data-f="fo${i}" value="${esc(V.f['fo'+i]!=null?V.f['fo'+i]:x.t||'')}" placeholder="${['A theme…','A second, if you like…','A third, if you like…'][i]}" aria-label="Theme ${i+1}" maxlength="60"><input class="s" data-f="fs${i}" value="${esc(V.f['fs'+i]!=null?V.f['fs'+i]:x.s||'')}" placeholder="A few words about it" aria-label="About theme ${i+1}" maxlength="110"></div>`).join('')}
 ${sh(p?'Suggested from your Soul Portrait':'Some people begin with')}${pl(sug.slice(0,5),'','addfo')}${mini('Your themes are yours to change. A path that is already running changes only if you draw it again.')}${acts(bt('Save my focus',{a:'keepfo'}))}`}};
const evo=()=>{const o=[],p=D.path();
 (D.get('pathlog',[])||[]).forEach(x=>o.push({c:'Weeks',at:x.end,k:x.end,t:'You closed a path',s:`After ${x.days} ${x.days===1?'day':'days'}.`}));
 if(p&&p.start)o.push({c:'Weeks',at:p.start,t:'You began your path',s:`Season I, ${esc(p.seasons[0].t)}.`});
 Object.keys(D.S.D).filter(k=>k.startsWith('wk:')).forEach(k=>{const w=D.get(k,null);if(!w||!w.inv)return;const d=w.inv.filter(i=>i.st==='done').length,s=w.inv.filter(i=>i.st==='skip').length;if(!d&&!s&&!w.review)return;const now=k===D.weekKey(),a=k.split(':'),nw=['No','One','Two','Three','Four','Five'];
  o.push({c:'Weeks',at:w.at||D.today(),t:(a[1]==='free'?'A week of invitations':'Week '+a[2]+' of your path')+(now?', in progress':''),s:`${nw[d]} explored${s?`, ${nw[s].toLowerCase()} set aside`:''}.${w.review?' Reviewed.':''}`,go:now?'':'pastweek|'+k})});
 Object.entries(D.get('gp',{})).forEach(([id,g])=>{if(X.GUIDED[id]&&g.start)o.push({c:'Weeks',at:g.end||g.start,t:X.GUIDED[id].t,s:g.end?'Completed.':`${g.n||0} of ${X.GUIDED[id].d.length} days.`})});
 D.doneCh().forEach(c=>{const x=D.chap(c);o.push({c:'Illuminations',at:x.done.slice(0,10),t:KBANK[c].t,s:'You answered this part of your portrait.',go:'illum|'+c})});
 D.ptN().forEach((n,i)=>{const x=D.portrait(n);o.push({c:'Portrait',at:x.at.slice(0,10),t:esc(x.title),s:`Your Soul Portrait${i?`, version ${n}`:''}.`,go:'pread|'+n})});
 const pt=D.get('patterns',null);if(pt)pt.list.forEach((x,i)=>o.push({c:'Patterns',at:pt.at.slice(0,10),t:esc(x.t),s:esc(x.s),go:'pattern|'+i}));
 return o.sort((a,b)=>a.at<b.at?1:a.at>b.at?-1:0)};
W.pastweek=k=>{const w=D.get(k,{inv:[]}),r=w.review||{};return {cur:1,t:'A Past Week',s:w.at?'From '+D.say(w.at,{day:'numeric',month:'long'}):'',b:`${w.inv.map(i=>`<div class="pn pr ${i.st||''}"><i class="m"></i><div><b>${esc(i.t)}</b>${i.st?`<span>${i.st==='done'?'Explored':'Set aside'}</span>`:''}</div></div>`).join('')}${r.help?sh('What helped')+paras(r.help):''}${r.not?sh('What did not')+paras(r.not):''}`}};
W.pattern=i=>{const x=(D.get('patterns',{list:[]}).list)[+i]||{days:[]};return {cur:1,t:'A Pattern',s:'Something that returns',b:`${wh('',esc(x.t))}${g2}${paras(x.s)}${sh('The pages it came from')}${x.days.map(d=>ln(D.say(d),'',{a:'openday',v:d})).join('')}${mini('A pattern is an observation. You decide whether it is true.')}`}};

/* Explore */
W.sky=()=>{const now=new Date(),p=K.positions(now),m=K.moon(now),bd=V.bd&&p.some(x=>x.n===V.bd)?W.body(V.bd):null;
 return {cur:2,t:'Celestial Cycles',s:'The sky on '+D.say(D.today()),b:`${sh('Sky fact','calculated for '+esc(D.city()),'margin-top:0')}${rd(skyLine(now))}<div class="bd">${p.map(x=>`<button class="pn${V.bd===x.n?' on':''}" data-a="bd" data-v="${x.n}" aria-expanded="${V.bd===x.n}"><b>${x.n}</b><span>${sgn(x.sign)}${x.retro?' · retrograde':''}</span>${ch}</button>`).join('')}</div>
 ${bd?`<i id="bdx"></i>${sh(bd.t,bd.s)}${bd.b.replace(/<div class="sh" style="margin-top:0">.*?<\/div>/,'')}${lk(['Close',{a:'bd',v:V.bd}])}`:''}
 ${sh('Symbolic reading','from tradition')}${rd(`The Moon in ${sgn(m.sign)} invites you ${X.SIGN[m.sign].to}. The Sun in ${sgn(p[0].sign)} colours these weeks: a time ${X.SIGN[p[0].sign].to}.`)}
 ${sh('Cosmic Calendar','times are for '+esc(D.city()))}${calB()}${g2}
 ${ln('Moon rituals','A small ritual for each turn of the Moon.',{go:'moonrit'})}${ln('Your transits','How today’s sky meets your chart, in My Celestial Blueprint.',{go:'transits'})}`}};
W.body=n=>{const now=new Date(),p=K.positions(now).find(x=>x.n===n)||K.positions(now)[0],s=X.SIGN[p.sign],rx=n!=='Sun'&&n!=='Moon'?K.retrogrades(now,new Date(+now+300*DAY)).find(w=>w.planet===n):null,ing=n==='Moon'?K.moonIngress(now):K.planetEvents(now,new Date(+now+120*DAY)).filter(e=>e.k==='ingress'&&e.planet===n).sort((a,b)=>a.date-b.date)[0],m=n==='Moon'?K.moon(now):null;
 const long=d=>D.say(D.today(d),{day:'numeric',month:'long',year:'numeric'});
 return {cur:2,t:n==='Sun'||n==='Moon'?'The '+n:n,s:`${Math.floor(p.deg)}° ${sgn(p.sign)}${p.retro?' · retrograde':''}`,b:`${sh('Sky fact','','margin-top:0')}${rd([m?`${m.name}, ${Math.round(m.ill*100)}% lit.`:'',`${n==='Sun'||n==='Moon'?'The '+n:n} is at ${Math.floor(p.deg)}° of ${sgn(p.sign)}${ing?`, and enters ${sgn(ing.sign)} ${when(ing.date)}`:''}.`,rx?(rx.start&&rx.start>now?`It next turns retrograde on ${long(rx.start)}.`:`It is retrograde${rx.start?' since '+long(rx.start):''}${rx.end?' until '+long(rx.end):''}: seen from Earth, it appears to move backwards.`):''].filter(Boolean).join(' '))}
 ${sh('What it stands for','from tradition')}${rd(`${cap(X.PLANET[n][0])}. In a birth chart it speaks of ${X.PLANET[n][1]}.`)}${rd(`In ${s.n}, it is said to work ${s.how}. The invitation is ${s.to}; the gift is ${s.gift}.`)}${D.chart()?ln('Meet it in my chart','Your transits, in My Celestial Blueprint.',{go:'transits'}):''}`}};
const calB=()=>{const c=V.cal,F=['All','Moon','Eclipses','Retrogrades','Planets','Seasons'],now=new Date();let b;
 if(c.view==='list'){const l=evs(now,new Date(+now+c.n*60*DAY)).filter(e=>evOk(e,c.f));b=l.map(evLn).join('')||note('Nothing of this kind in the next weeks.');b+=c.n<6?lk(['Look further ahead',{a:'calmore'}]):''}
 else{const m=c.m||D.today().slice(0,7),[y,mo]=m.split('-').map(Number),n=new Date(Date.UTC(y,mo,0)).getUTCDate(),o=(new Date(Date.UTC(y,mo-1,1)).getUTCDay()+6)%7,E={};
  evs(new Date(Date.UTC(y,mo-1,1)-DAY),new Date(Date.UTC(y,mo,1)+DAY)).filter(e=>evOk(e,c.f)).forEach(e=>{const k=D.today(e.date);(E[k]=E[k]||[]).push(e)});
  const sel=c.d&&c.d.startsWith(m)?c.d:D.today().startsWith(m)?D.today():'';
  b=`<div class="mh"><button data-a="calm" data-v="-1" aria-label="Previous month">‹</button><p>${D.say(m+'-15',{month:'long',year:'numeric'})}</p><button data-a="calm" data-v="1" aria-label="Next month">›</button></div><div class="mg">${['M','T','W','T','F','S','S'].map(x=>`<i>${x}</i>`).join('')}${'<span></span>'.repeat(o)}${Array.from({length:n},(_,i)=>{const k=`${m}-${String(i+1).padStart(2,'0')}`,e=E[k]||[],mn=e.find(x=>x.type==='moon');return `<button data-a="cald" data-v="${k}" class="${k===D.today()?'td ':''}${k===sel?'on':''}" aria-label="${D.say(k)}${e.length?', '+e.length+(e.length===1?' event':' events'):''}">${i+1}${mn?`<em class="mo ${mn.k}"></em>`:e.length?'<em></em>':''}</button>`}).join('')}</div>${g2}${sel?(E[sel]||[]).map(evLn).join('')||note(`Nothing marked ${dayN(sel)}.`):note('Choose a day.')}`}
 return `<div class="pn sel sm">${[['list','List'],['month','Month']].map(([k,l])=>`<button class="${c.view===k?'on':''}" data-a="calv" data-v="${k}" aria-pressed="${c.view===k}">${l}</button>`).join('')}</div><div class="gap"></div>${pl(F,c.f,'calf')}${g2}${b}`};
W.calendar=()=>({cur:2,t:'Cosmic Calendar',s:'Times are for '+esc(D.city()),b:calB()});
const findEv=r=>{if(V.evs[r])return V.evs[r];const d=new Date(r.split(':').slice(2).join(':')+':00:00Z');if(isNaN(d))return null;evs(new Date(+d-DAY),new Date(+d+DAY));return V.evs[r]};
W.event=r=>{const e=findEv(r);if(!e)return {cur:2,t:'Cosmic Calendar',s:'',b:note('This event could not be found.')};const tx=(X.EVENT[e.k]||(()=>''))(e),mr=X.MOONRIT[e.k]||(e.k==='lunar_eclipse'?X.MOONRIT.full_moon:e.k==='solar_eclipse'?X.MOONRIT.new_moon:null);
 return {cur:2,t:evName(e),s:D.say(D.today(e.date),{weekday:'long',day:'numeric',month:'long',year:'numeric'}),b:`${sh('When','','margin-top:0')}${rd(e.approx?'Around this night. The best hours are usually after midnight.':`At ${D.clock(e.date)}, in ${esc(D.city())}.${/eclipse/.test(e.k)?' Whether you can see it depends on where you are.':''}`)}${sh(['equinox','solstice','meteor','elongation','perihelion','aphelion','opposition'].includes(e.k)?'What it is':'What it may mean',['equinox','solstice','meteor','elongation','perihelion','aphelion','opposition'].includes(e.k)?'':'symbolic, from tradition')}${rd(tx)}${mr?ln(mr.t,'Ten quiet minutes.',{go:'moonrit|'+Object.keys(X.MOONRIT).find(k=>X.MOONRIT[k]===mr)}):''}${acts(bt('Write about it',{a:'topage',v:'What does this moment in the sky bring up for you?'}))}`}};
W.moonrit=k=>{const n=moonNow(),id=k||n.k,r=X.MOONRIT[id],l=n.k===id?`${n.name} in ${sgn(n.sign)}, ${when(n.date)}`:({new_moon:'New Moon',first_quarter:'First Quarter',full_moon:'Full Moon',last_quarter:'Last Quarter'}[id]);
 return {cur:2,t:'Moon Rituals',s:'A small ritual for each turn of the Moon',b:`${wh(l,r.t)}${sh('What it may mean','from tradition')}${rd(r.s)}${sh('Ten minutes')}${r.how.map(rd).join('')}${acts(bt('Write my answer',{a:'ritwrite',v:id}))}${sh('The other turns')}${Object.entries(X.MOONRIT).filter(([x])=>x!==id).map(([x,y])=>ln({new_moon:'New Moon',first_quarter:'First Quarter',full_moon:'Full Moon',last_quarter:'Last Quarter'}[x],y.t+'.',{go:'moonrit|'+x})).join('')}${ln('Cosmic Calendar','When each turn of the Moon arrives.',{go:'calendar'})}${mini('Symbolic practices from tradition. They promise nothing.')}`}};
const hay=p=>(p.t+' '+p.s+' '+p.need.join(' ')+' '+X.QUAL[p.q][0]+' '+X.AREA[areaOf(p)][0]).toLowerCase(),found=w=>w?X.PRAC.filter(p=>hay(p).includes(w)):X.PRAC.filter(p=>p.need.includes(V.need));
const prLn=(p,x)=>ln(p.t,p.s,{k:(x?areaN(p)+' · ':'')+p.k,go:'pd|'+p.id});
W.need=()=>{const w=V.find.trim().toLowerCase(),l=found(w);return {cur:1,t:'Find a Practice',s:'For how you are right now',b:`<div class="pn find">${sv('search')}<input data-f="find" data-live="need" value="${esc(V.find)}" placeholder="Restless, tired, stuck…" aria-label="Search practices"></div><div class="gap"></div>${pl(Object.keys(X.NEED),w?'':V.need,'need')}${g2}<div id="res">${needRes(l,w)}</div>${lk(['The six areas',{go:'qualities'}],['All practices',{go:'allp'}])}`}};
const needRes=(l,w)=>`${note(w?(l.length?'What Kosmia found.':'Nothing by that name yet. Try one of the words above.'):X.NEED[V.need])}${g2}${l.map(p=>prLn(p,1)).join('')}`;
W.qualities=()=>({cur:1,t:'Six Areas',s:'Where would you like to practise?',b:Object.entries(X.AREA).map(([k,a])=>ln(esc(a[0]),a[1],{k:X.PRAC.filter(p=>a[2].includes(p.q)).length+' practices',go:'practices|'+k})).join('')+lk(['Find by how I feel',{go:'need'}],['All practices',{go:'allp'}])});
W.practices=k=>{const a=X.AREA[k]||X.AREA.presence,f=V.pf,l=X.PRAC.filter(p=>a[2].includes(p.q)&&durOk(p,f));return {cur:1,t:esc(a[0]),s:a[1],b:`${pl(['All','5 minutes or less','During the day','Kept'],f,'pf')}${g2}${l.map(p=>prLn(p)).join('')||note(f==='Kept'?'Practices you keep will gather here.':'Nothing of this length here. Try another.')}`}};
W.allp=()=>{const f=V.pf,l=X.PRAC.slice().sort((a,b)=>(a.m||99)-(b.m||99)).filter(p=>durOk(p,f));return {cur:1,t:'All Practices',s:'Every practice, shortest first',b:`${pl(['All','5 minutes or less','During the day','Kept'],f,'pf')}${g2}${l.map(p=>prLn(p,1)).join('')||note('Practices you keep will gather here.')}`}};
W.pd=id=>{const p=X.PRAC.find(x=>x.id===id)||X.PRAC[0],k=D.get('kept',{})[p.id],dn=prsOf(D.day()).includes(p.t);return {cur:1,t:p.t,s:areaN(p)+' &nbsp;·&nbsp; '+p.k,b:`${note(p.s)}${sh('How')}${p.how.map(rd).join('')}${dn?mini('You explored this today. It is on today’s page in your Journal.')+acts(bt('Write about it',{a:'topage',v:abt(p.t)})):acts(bt('Not now',{a:'back'},'t'),bt('I explored this',{a:'pddone',v:p.id}))}${lk([k?'Kept with your practices':'Keep this practice',{a:'pdkeep',v:p.id}],dn?null:['Write about it',{a:'topage',v:abt(p.t)}],dn?null:['Make it today’s step',{a:'pdtoday',v:p.id}])}`}};
W.oracle=()=>{const m=V.kas;return {cur:2,t:'Kassandra',s:'A companion for a question',b:`${m.length?`<div class="kt">${m.map(x=>x.role==='user'?`<p class="me2">${esc(x.content)}</p>`:`<div class="pn kr">${x.content.split(/\n+/).filter(Boolean).map(esc).join('<br><br>')}</div>`).join('')}${V.careK?careBox:''}${V.busy.kas?wait('Kassandra is looking into it.'):''}</div>`:note('Kassandra offers a way of looking and a practice. She does not predict, and she cannot know what another person feels.')+g2}
 ${V.busy.kas?'':ta('kas',m.length?'Answer her, or ask again…':'What is on your mind?',m.length?110:190)+acts(bt(m.length?'Send':'Ask Kassandra',{a:'askk'}))}
 ${m.length?(V.busy.kas?'':lk([V.kid?'Kept in your Journal':'Keep this conversation',{a:'keepk'}],['Begin again',{a:'newk'}])):sh('Or begin from')+pl([['I have a decision to make: ','A decision'],['Something is difficult: ','A difficulty'],['There is someone close to me: ','Someone close to me'],['I have a feeling I cannot name: ','A feeling I cannot name']],'','kfrom')}
 ${mini(D.may('pages')||D.may('chart')||D.may('answers')?'She knows what you have allowed in Settings.':'She knows only what you write here. You can let her know more in Settings.')}`}};
const DK=window.KOSMIA_TAROT||[],card=id=>DK.find(c=>c.id===id)||{name:'',up:'',rev:'',upm:'',revm:''},POS=['Your situation','What to understand','Your guidance'];
const tcs=(cs)=>`<div class="tcs">${cs.map((c,i)=>`<figure><img src="/art/deck/${esc(c.id)}.webp" alt=""${c.rv?' class="rv"':''}><figcaption><span class="lab">${esc(c.pos||POS[i]||'')}</span>${esc(c.name||card(c.id).name)}${c.rv?', reversed':''}</figcaption></figure>`).join('')}</div>`;
const tarRes=d=>{const r=d.r||{};return `${tcs(d.cards||[])}${d.q?sh('You asked')+rd(esc(d.q)):''}${sh(r.title?esc(r.title):'The reading')}${paras(r.message||r.whole)}${(d.cards||[]).map((c,i)=>(r.cards||[])[i]?sh(esc(c.name||card(c.id).name),esc(c.pos||''))+paras(r.cards[i]):'').join('')}${r.connect?sh('How they speak together')+paras(r.connect):''}${r.guidance?sh('Something to try')+paras(r.guidance):''}${r.reflection?g2+wh('A question to keep',esc(r.reflection)):''}`};
W.tarot=()=>{const t=V.tar,dc=D.day().card,c=dc&&card(dc.id).name?dc:null,nm=c&&card(c.id).name;return {cur:2,t:'Tarot',s:'Cards read as images and not as fate',b:!t?`${sh('Today’s card','one picture for the day','margin-top:0')}${c?`${tcs([{id:c.id,rv:c.rv,pos:' '}]).replace('class="tcs"','class="tcs one"')}<div class="gap"></div>${rd(esc(c.rv?card(c.id).revm:card(c.id).upm))}${lk(['Write about it',{a:'topage',v:`What does ${nm} show you today?`}],['Ask Kassandra about it',{a:'askabout',v:`Today I turned ${nm}${c.rv?', reversed':''}. `}])}`:rd('Turn one card and carry its picture through the day. It stays the same until tomorrow.')+acts(bt('Turn today’s card',{a:'daycard'}))}
 ${sh('Explore a question','three cards')}${ta('tq','What would you like to look at?',150)}${acts(bt('Draw three cards',{a:'draw'},c?'g':'t'))}${mini('Each card is a picture to think with. Kosmia describes what is in it and asks what you see. It does not tell you what will happen. A reading you keep goes to its day in your Journal.')}`
 :V.busy.tar?tcs(t.cards)+wait('Kosmia is looking at your cards.'):`${tarRes(t)}${acts(bt('Draw again',{a:'newt'},'t'),bt(t.kept?'Kept in your Journal':'Keep this reading',{a:'keept'}))}${lk(['Write about it',{a:'topage',v:'What did you see first in these three cards?'}],['Ask Kassandra about it',{a:'askabout',v:`I drew ${t.cards.map(x=>x.name+(x.rv?' reversed':'')).join(', ')}${t.q?' for the question: '+t.q+' ':'. '}`}])}`}};
const drRes=d=>{const r=d.interp||{};return `${sh('Your dream','','margin-top:0')}${paras(d.text)}${(r.symbols||[]).length?sh('Its symbols')+r.symbols.map(s=>`<div class="pn ln"><b>${esc(s.name)}</b><span>${esc(s.meaning)}</span></div>`).join(''):''}${r.beneath||r.meaning?sh('What may lie beneath','one way to read it')+paras(r.beneath||r.meaning):''}${r.reflection?g2+wh('A question to keep',esc(r.reflection)):''}`};
W.dreams=()=>{const d=V.dr;return {cur:2,t:d&&d.interp?esc(d.interp.title||'Your Dream'):'Dreams',s:d&&d.interp?(d.interp.keywords||[]).map(esc).join(' &nbsp;·&nbsp; '):'Tell a dream and look at its symbols',b:V.busy.dr?wait('Kosmia is looking at your dream.'):d?`${d.care?careBox:drRes(d)}${acts(bt('Another dream',{a:'newd'},'t'),d.care?'':bt(d.kept?'Kept in your Journal':'Keep this dream',{a:'keepd'}))}${d.care?'':lk(['Write about it',{a:'topage',v:'What stays with you from this dream?'}],['Ask Kassandra about it',{a:'askabout',v:'I dreamed: '+String(d.text||'').replace(/\s+/g,' ').slice(0,400)+' '}])}`:`${ta('dt','Last night I dreamed…',240)}${acts(bt('Look at this dream',{a:'readd'}))}${lkl(['Your kept dreams, in the Journal',{a:'lib',v:'Dreams'}])}${mini('Kosmia offers possible meanings. You decide which, if any, are yours.')}`}};
const syRes=d=>{const r=d.r||{};return `${sh('You noticed','','margin-top:0')}${paras(d.type==='number'?((d.context||'').includes(d.shown||d.number)?d.context:(d.shown||d.number)+(d.context?'\n'+d.context:'')):d.text)}${sh('What it is often linked with','from tradition')}${paras(r.symbolism)}${sh('One way to read it')}${paras(r.deeper||r.meaning)}${r.action?sh('Something to try')+paras(r.action):''}${r.reflection?g2+wh('A question to keep',esc(r.reflection)):''}`};
W.synchro=()=>{const d=V.sy;return {cur:2,t:d&&d.r?esc(d.r.title||'Synchronicity'):'Synchronicities',s:d?'':'A coincidence you keep noticing',b:V.busy.sy?wait('Kosmia is thinking about it.'):d?`${d.care?careBox:syRes(d)}${acts(bt('Something else',{a:'news'},'t'),d.care?'':bt(d.kept?'Kept in your Journal':'Keep this',{a:'keeps'}))}${d.care?'':lk(['Write about it',{a:'topage',v:'What does it remind you of?'}],['Ask Kassandra about it',{a:'askabout',v:'I keep noticing: '+String(d.text||d.context||d.shown||d.number||'').replace(/\s+/g,' ').slice(0,300)+' '}])}`:`${ta('st','What keeps appearing?',190)}${sh('It is')}${pl(['A number','A name','An animal','A song','Something else'],V.syk||'','syk')}${acts(bt('Reflect on it',{a:'reads'}))}${mini('Kosmia asks what it reminds you of. It does not claim the world is sending a message.')}`}};

/* Journal */
W.kref=()=>{const p=D.dayPage(),r=p&&(p.data||{}).k,m=p&&(p.data||{}).mood;return {cur:3,t:'Reflect with Kosmia',s:'On today’s page, only because you asked',b:!p||!p.body.trim()?note('Today’s page is still empty. Write a few lines first, and Kosmia can reflect on them.')+acts(bt('Open today’s page',{a:'topage'})):`${sh('How are you arriving?','optional','margin-top:0')}${pl(['Calm','Tender','Restless','Heavy','Bright'],m,'mood')}${g2}
 ${V.busy.ref?wait('Kosmia is reading your page.'):V.careR?careBox:r?`<div class="pn kr"><span class="lab">Kosmia reflects</span>${esc(r.reflect)}<em>${esc(r.question)}</em></div>${g2}${r.tomorrow&&!r.no?wh('For tomorrow, if you like','“'+esc(r.tomorrow)+'”',`<div class="pills" style="margin:18px 0 0">${r.yes?'<p class="pn pill on">Kept for tomorrow</p>':`<button class="pn pill" data-a="tomyes">Keep it</button><button class="pn pill" data-a="tomno">Not this</button>`}</div>`):''}${r.of!==D.hash(p.body)?lk(['Your page has changed. Reflect again',{a:'reflect'}]):''}`:acts(bt('Reflect on this page',{a:'reflect'}))}
 ${mini('Kosmia reads only this page, because you asked. If you keep the intention, it is the first suggestion tomorrow.')}`}};
const collect=(o,l=[])=>{if(typeof o==='string'){if(o.length>24&&!/^\d{4}-|^[0-9a-f-]{30,}$/.test(o))l.push(o)}else if(o&&typeof o==='object')Object.values(o).forEach(v=>collect(v,l));return l};
const LBL={tarot:'Reading',dream:'Dream',sign:'Synchronicity',chat:'Kassandra',horoscope:'Horoscope',event:'Event',conn:'Relationship'};
const bmTitle=b=>{const d=b.data||{};return b.kind==='tarot'?(d.r&&d.r.title)||d.q||'Tarot reading':b.kind==='dream'?(d.interp&&d.interp.title)||'A dream':b.kind==='sign'?(d.r&&d.r.title)||'Something noticed':b.kind==='chat'?d.title||'A conversation':d.title||d.name||LBL[b.kind]||'Kept'};
W.item=a=>{const [t,...z]=a.split(':'),id=z.join(':'),o={cur:3,t:'Kept',s:''};
 if(t==='w'){const f=D.fortune(id),c=f&&D.whisper(id);return Object.assign(o,{t:'A Whisper',s:D.say(id),b:c?`${wh('','“'+esc(c.msg)+'”')}${f.note?sh('What you wrote')+paras(f.note):''}${sh('A question to keep')}${rd(esc(c.ref))}${lk([f.saved?'Take it out of my Journal':'Keep it again',{a:'unw',v:id}])}`:note('This whisper could not be found.')})}
 if(t==='r'){const j=D.S.journal.find(x=>x.id===id),r=j&&(j.data||{}).k;return Object.assign(o,{t:'Kosmia’s Reflection',s:j?D.say(j.day):'',b:r?`<div class="pn kr">${esc(r.reflect)}<em>${esc(r.question)}</em></div>${acts(bt('Open the page',{a:'openpage',v:id}))}`:note('The page this came from is no longer here.')})}
 if(t==='t'){const r=D.S.readings.find(x=>x.id===id);return Object.assign(o,{t:'A Tarot Reading',s:r?D.say(r.day):'',b:r?`${tcs((r.cards||[]).map(c=>({id:c.id,rv:c.rv||c.reversed,pos:c.pos||' '})))}${r.question?sh('You asked')+rd(esc(r.question)):''}${r.note?sh('What you wrote')+paras(r.note):''}`:note('This reading could not be found.')})}
 const b=D.S.bookmarks.find(x=>x.id===id);if(!b)return Object.assign(o,{b:note('This is no longer in your Journal.')});const d=b.data||{};
 o.t=esc(bmTitle(b));o.s=(LBL[b.kind]||'Kept')+' &nbsp;·&nbsp; '+D.say(d.day||(b.at||'').slice(0,10)||D.today(),{day:'numeric',month:'long',year:'numeric'});
 o.b=(b.kind==='tarot'?tarRes(d):b.kind==='dream'?drRes(d):b.kind==='sign'?syRes(d):b.kind==='chat'?`<div class="kt">${(d.msgs||[]).map(x=>x.role==='user'?`<p class="me2">${esc(x.content)}</p>`:`<div class="pn kr">${esc(x.content).replace(/\n+/g,'<br><br>')}</div>`).join('')}</div>`:collect(d).map(s=>paras(s)).join('')||note('Kept from the earlier design.'))+(d.note?sh('What you wrote')+paras(d.note):'')+lk([V.w.del===id?'Tap again to delete it for good':'Delete',{a:'delbm',v:id}]);return o};

/* My Cosmos */
const RN=['I','II','III','IV','V'],CS=['Who you are at first light.','Your emotional world.','What drives you.','How you love and are loved.','Who you are growing into.'];
/* My Soul Portrait is one place: the portrait in the middle, and the five parts of a person around it, answered in any order.
   Touch one and it comes to the front; the lines below speak only of what is in front. V.sel is a part, or 'me' */
const selOf=()=>{if(V.sel==null){const L=[0,1,2,3,4],o=L.find(i=>D.answered(i)&&!D.chap(i).done),n=L.find(i=>!D.chap(i).done);V.sel=o!=null?o:D.portrait()||D.doneCh().length||!L.some(i=>D.answered(i))?'me':n!=null?n:'me'}return V.sel};
function selB(){const s=selOf(),p=D.portrait(),dn=D.doneCh(),NX=t=>t+GT;
 if(s==='me'){if(V.busy.pt)return `<div class="one"><h2>One moment</h2><p>Kosmia is drawing your portrait. It can take half a minute.</p></div>`;
  const more=p&&p.chs&&dn.length>p.chs.length,ask=D.may('answers')?'':'<div class="gap2"></div>'+sw('Let Kosmia read my answers','To draw your portrait. The same switch lives in your Profile.',false,'allow','answers');
  if(p)return `<div class="one fadein"><h2>${esc(p.title)}</h2><p>${esc(p.line)}</p></div>${more?ask:''}${acts(bt(NX('Read my portrait'),{go:'pread'}))}${more?lk(['Let it grow with my new answers',{a:'mkpt'}]):dn.length<5?mini('Touch a part you have not answered, and your portrait can grow.'):''}`;
  if(dn.length)return `<div class="one fadein"><h2>Ready to be drawn</h2><p>${dn.length<5?'A first version, from what you have told so far. It grows as you add more.':'All five parts are answered.'}</p></div>${ask}${acts(bt(NX('Draw my portrait'),{a:'mkpt',off:!D.may('answers')}))}`;
  return `<div class="one fadein"><h2>Yet to be drawn</h2><p>${KBANK.reduce((a,c)=>a+c.q.length,0)} questions, in five parts. Answer any one part, and your portrait begins.</p></div>${acts(bt(NX('Begin your journey'),{a:'chapter',v:0}))}`}
 const B=KBANK[s],n=D.answered(s),x=D.chap(s);
 return `<div class="one fadein"><h2>${B.t}</h2><p>${CS[s]}</p>${sky(s,-1)}<small>${x.done?'Complete':n?`${n} of ${B.q.length} answered`:B.q.length+' questions. Stop whenever you like.'}</small></div>${acts(bt(NX(x.done?'What Kosmia saw':n?'Continue':'Begin'),{a:'chapter',v:s}))}${x.done?lk(['Change my answers',{a:'review',v:s}]):''}`}
/* a little constellation, one star for each question: lit when it is answered */
const sky=(c,at)=>{const N=KBANK[c].q.length,x=i=>30+i*(700/(N-1)),y=i=>30+Math.sin(i*1.9+c)*9,on=i=>!!(D.ans()[D.QID(c,i)]||'').length;
 return `<span class="csk" role="img" aria-label="${D.answered(c)} of ${N} answered"><svg viewBox="0 0 760 60"><path d="${Array.from({length:N},(_,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(i).toFixed(1)).join('')}"/>${Array.from({length:N},(_,i)=>on(i)?`<image href="a/n-star.webp" x="${x(i)-17}" y="${y(i)-17}" width="34" height="34"/>`:`<circle cx="${x(i)}" cy="${y(i)}" r="6.500"/>`).join('')}${at>=0?`<circle class="at" cx="${x(at)}" cy="${y(at)}" r="19"/>`:''}</svg></span>`};
/* the five living medallions. --p is how much of a part has been answered: the painting wakes with it */
const medal=(i,x='')=>{const n=D.chap(i).done?1:Math.min(.92,D.answered(i)/KBANK[i].q.length),L=[`<i class="im" style="background-image:url(a/n-p-m1.webp)"></i><i class="mir"></i>`,`<i class="im" style="background-image:url(a/n-p-m2.webp)"></i><i class="mln"></i><i class="sea"></i>`,`<i class="im" style="background-image:url(a/n-p-m3b.webp)"></i><i class="im up" style="background-image:url(a/n-p-m3.webp)"></i><i class="ray3"></i>`,`<i class="im" style="background-image:url(a/n-p-m4b.webp)"></i><i class="im up blo" style="background-image:url(a/n-p-m4.webp)"></i>`,`<i class="im" style="background-image:url(a/n-p-m5.webp)"></i><span class="wng"><i></i><i class="r"></i></span>`][i];
 return `<span class="mdn m${i+1}${n===1?' ok':n?' some':''}${x}" style="--p:${n.toFixed(2)}"><span class="cc">${L}</span><i class="rg"></i><i class="st"></i></span>`};
W.portrait=()=>{const p=D.portrait(),s=selOf(),dn=D.doneCh().length;
 return {cur:4,night:1,t:'My Soul Portrait',s:'Five parts of you, in any order',b:`<div class="orbit"><svg viewBox="0 0 960 700" aria-hidden="true"><ellipse cx="480" cy="304" rx="330" ry="214"/><ellipse class="b" cx="480" cy="304" rx="341" ry="225"/><path d="M480 60V640"/></svg><button class="ctr${s==='me'?' on':''}" style="--p:${p?1:(dn/5).toFixed(2)}" data-a="sel" data-v="me" aria-label="My Soul Portrait"><i class="wo"></i><i class="rg"></i></button>${KBANK.map((c,i)=>`<button class="pt" data-a="sel" data-v="${i}" aria-label="${esc(c.t)}${D.chap(i).done?', complete':''}">${medal(i)}<span class="nm"><b>${esc(c.t)}</b></span></button>`).join('')}</div><div id="selb">${selB()}</div>${lk(['What returns in my pages',{go:'returns'}],['About my answers',{go:'welcome'}])}`}};
/* the wheel: Becoming, Beneath, Heart, Flame, Essence, clockwise. It turns until the chosen part stands in front;
   when the portrait itself is chosen, no part stands in front and the Becoming is at the top, as in the painting */
const WO=[4,1,3,2,0];let ringA=null,ringT=0;
function ringTo(s,go){const E=$$('.orbit .pt',sheet);if(!E.length)return;const want=s==='me'?180:-WO.indexOf(s)*72;if(ringA==null)ringA=want;const a0=ringA,d=((want-a0)%360+540)%360-180;
 const put=a=>E.forEach((e,i)=>{const q=(90+WO.indexOf(i)*72+a)*Math.PI/180,z=(Math.sin(q)+1)/2,f=i===s,near=f?Math.max(0,z-.9)*10:0;e.style.transform=`translate(${(480+330*Math.cos(q)-110).toFixed(1)}px,${(304+214*Math.sin(q)-110).toFixed(1)}px) scale(${(.86+.08*z+.26*near).toFixed(3)})`;e.style.zIndex=f?6:z>.5?4:3;e.classList.toggle('on',f)});
 cancelAnimationFrame(ringT);if(!go||st.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches||!d){ringA=a0+d;put(ringA);return}
 const t0=performance.now(),T=480+Math.abs(d)*3,tick=t=>{const u=Math.max(0,Math.min(1,(t-t0)/T));ringA=a0+d*(1-Math.pow(1-u,3));put(ringA);if(u<1)ringT=requestAnimationFrame(tick)};ringT=requestAnimationFrame(tick)}
W.portrait.drawn=()=>{ringTo(selOf(),false);[1,2,3,4,5].forEach(i=>{new Image().src=`a/n-p-e${i}.webp`})};
W.returns=()=>({cur:4,t:'What Returns',s:'Themes in your own pages',b:patB()});
W.welcome=()=>{const p=D.get('prefs',{});return {cur:4,t:'Before You Begin',s:'Seventy questions, in five parts',b:`${rd('You choose what is true for you. Kosmia reflects it back, one part at a time, and draws your Soul Portrait: a picture you can correct.')}${sh('What to know')}${rd('<b>Your own words only.</b> Every insight comes from what you choose here. Never from your birth chart, and never from how you use the app.')}${rd('<b>A reflection, not a diagnosis.</b> Archetypes are symbols. You may disagree with any of it, and change it.')}${rd('<b>Private, and yours.</b> Your answers stay in your account. You can export or delete them whenever you wish.')}
 ${sh('Your choices')}${sw('Let Kosmia read my answers','To write your illuminations and Soul Portrait. They are sent to an AI service for that moment only. You can answer without this. The same switch lives in your Profile.',D.may('answers'),'allow','answers')}<p class="mini" style="margin-bottom:12px">How should the archetypes be named? You can change it later in your Profile.</p>${nameSel()}${acts(bt('Not now',{a:'back'},'t'),bt(D.get('icw',0)?'Continue':'Begin',{a:'icgo'}))}`}};
const nameSel=()=>`<div class="pn sel"><button class="${fem()?'on':''}" data-a="names" data-v="fem" aria-pressed="${fem()}">Feminine<small>Huntress · Queen · Maiden</small></button><button class="${fem()?'':'on'}" data-a="names" data-v="neutral" aria-pressed="${!fem()}">Neutral<small>Explorer · Sovereign · Wonderer</small></button></div>`;
/* how each question is shown. r: a picture beside each answer; c: small cards; p: two pictures that belong together; nothing: words alone,
   for long answers and tender questions. The pictures illustrate an answer, never judge it. The words, their order and the rules are the bank's. */
const QV={'0.0':['r',1,2,3,4,5,6],'0.3':['r',7,8,9,10,11],'0.4':['r',12,13,14,15,4],'0.5':['c',16,17,18,22,19,20],'0.7':['r',1,2,21,22,16,23],'0.8':['p',[17,20],[21,2],[1,23],[12,13],[10,5],[24,4]],'0.9':['c',16,17,24,22,18,5],
 '1.0':['r',1,2,3,4,5,6],'1.4':['r',7,8,9,10,11],'1.11':['r',12,13,14,15,16,17],'1.13':['c',18,19,20,21,22,23],
 '2.0':['r',1,2,3,4,5,6],'2.2':['r',7,8,9,10,11,12],'2.4':['r',4,13,14,15,16,17],'2.5':['r',18,17,13,19,20,8],'2.7':['r',9,21,6,16,2,11],'2.11':['r',14,3,18,19,16,7],'2.12':['r',21,5,2,9,13,10],'2.14':['r',23,1,7,3,6,8],
 '3.0':['r',1,2,3,4,5,6],'3.1':['r',24,8,9,10,11,12],'3.2':['r',13,14,15,16,17,18],'3.4':['r',9,2,19,20,10,21],'3.8':['p',[3,13],[22,24],[1,8],[10,21]],'3.9':['r',9,23,19,12,1,24],
 '4.0':['r',1,2,3,4,5,6],'4.1':['r',7,8,9,10,11,12],'4.2':['c',13,6,14,9,16,17],'4.3':['r',4,11,20,2,14],'4.4':['r',18,15,23,14,8],'4.6':['r',21,16,11,17,22,12],'4.7':['c',19,18,20,21,10,17],'4.11':['r',18,2,6,20,22,4],'4.14':['r',24,3,21,6,12,5],'4.15':['c',5,3,4,11,20,19]};
const emb=c=>`<i class="emb" style="background-image:url(a/n-p-e${+c+1}.webp)"></i>`,qpic=(c,n)=>`url(a/q-${'abcde'[c]}${n}.webp)`;
W.q=a=>{const [c,i]=a.split('.').map(Number),B=KBANK[c],q=B.q[i],on=D.ans()[D.QID(c,i)]||'',v=QV[c+'.'+i],k=v?v[0]:'t';
 return {cur:4,t:'',s:'',up:'My Soul Portrait',dim:c,qz:1,b:`<div class="qw">${emb(c)}<p class="s2"><b>${B.t}</b>Question ${i+1} of ${B.q.length}</p><p class="qq"${q[0].length>70?' style="font-size:43px"':''}>${esc(q[0])}</p><p class="mini">${q[2]?'Choose one.':'Choose all that feel true.'}</p><div class="qas ${k} n${q[1].length}">${q[1].map((t,x)=>{const l='ABCDEF'[x],s=on.includes(l),w=v&&v[x+1];
  return `<button class="qa${s?' on':''}" data-a="ans" data-v="${c}.${i}.${l}" aria-pressed="${s}">${k==='p'?`<span class="pr2"><i style="background-image:${qpic(c,w[0])}"></i><i style="background-image:${qpic(c,w[1])}"></i></span>`:w?`<i class="pc" style="background-image:${qpic(c,w)}"></i>`:''}<span class="tx">${esc(t)}</span><i class="dot"></i></button>`}).join('')}</div></div>`,
 dock:sky(c,i)+acts(bt(i?'Back':'Later',{a:'qb',v:a},'t'),V.qedit?'':bt('Skip',{a:'qs',v:a},'t'),bt((V.qedit?'Done':'Next')+GT,{a:'qn',v:a}))}};
/* only the answer that was touched changes: the page is not painted again, so nothing jumps */
W.q.on=()=>{const w=$('.qw',sheet);if(w)w.classList.add('come');const k=stack[stack.length-1].slice(2).split('.').map(Number),v=QV[k[0]+'.'+(k[1]+1)];if(v)v.slice(1).flat().forEach(n=>{new Image().src=`a/q-${'abcde'[k[0]]}${n}.webp`})};
W.qnote=c=>{c=+c;return {cur:4,dim:c,t:KBANK[c].t,s:'One more, if you like',b:`${emb(c)}${wh('In your own words',esc(KBANK[c].n))}${g2}${ta('qn'+c,'Begin here…',260,D.get('notes',{})[c])}${acts(bt('Back',{a:'qnb',v:c},'t'),bt('Look over my answers',{a:'qnn',v:c}))}`}};
W.qreview=c=>{c=+c;const n=D.answered(c);return {cur:4,dim:c,t:KBANK[c].t,s:`${n} of ${KBANK[c].q.length} answered`,b:`${emb(c)}${note('Tap any answer to change it.')}${g2}${KBANK[c].q.map((q,i)=>{const a=D.chosen(D.QID(c,i));return ln(esc(q[0]),a.map(esc).join(' · ')||'Skipped',{a:'qedit',v:c+'.'+i,tag:'<i class="ed">Edit</i>'})}).join('')}${n<3?mini('Answer at least three to finish this part.'):''}${acts(bt('Finish this part',{a:'chdone',v:c,off:n<3}))}`}};
W.illum=c=>{c=+c;const x=D.chap(c),r=x.il,B=KBANK[c],o={cur:4,dim:c,t:B.t,s:'What Kosmia saw in your answers'};const nx=[0,1,2,3,4].find(i=>!D.chap(i).done);
 const foot=`${V.ob?acts(bt('Enter Kosmia',{a:'obend'})):acts(bt('Back to my portrait',{a:'tome'}))}${lk(V.ob&&nx!=null?['Answer another part',{a:'tome'}]:null,['My answers',{a:'review',v:c}],r?['Write it again',{a:'mkil',v:c}]:null)}`;
 if(V.busy['il'+c])return Object.assign(o,{b:wait('Kosmia is reading what you chose.')});
 if(!x.done)return Object.assign(o,{s:'Not finished yet',b:note('This part is still open.')+acts(bt('Continue',{a:'chapter',v:c}))});
 if(!r)return Object.assign(o,{b:`${note('Your answers are kept.')}${sh('Your illumination')}${D.may('answers')?rd('Kosmia can write what it sees in them.')+acts(bt('Write my illumination',{a:'mkil',v:c})):rd('If you allow it, Kosmia reads this part and writes back what it sees. Nothing is written until you choose.')+sw('Let Kosmia read my answers','To write your illuminations and Soul Portrait. The same switch lives in your Profile.',false,'allow','answers')}${foot}`});
 return Object.assign(o,{b:`${sh('A first sketch',`from ${D.answered(c)} answers`,'margin-top:0')}${paras(r.sketch)}${sh('What you told Kosmia')}${r.told.map((t,i)=>`${i?'<div class="gap2"></div>':''}${rd(esc(t.t))}${evid('il'+c+i,t.q)}`).join('')}
 ${(r.arch||[]).length?sh('Archetypes that may be emerging')+`<div class="r2">${r.arch.map(a=>role(a.id,'Candidate',a.why)).join('')}</div>`:''}${r.tension?sh('A tension to hold')+paras(r.tension):''}${r.open?sh('Still open')+paras(r.open):''}${g2}<div class="gap"></div>
 ${wh('','Does this resonate?',`<div class="pills" style="margin:18px 0 0">${['Yes','Partly','Not really'].map(p=>`<button class="pn pill${x.fb===p?' on':''}" data-a="ilfb" data-v="${c}.${p}">${p}</button>`).join('')}</div>`)}
 ${x.fb&&x.fb!=='Yes'||V.w.cor?g2+ta('cor'+c,'What would you correct?',130,x.corr)+acts(bt('Keep my correction',{a:'keepcor',v:c})):lk(['Correct something',{a:'why',v:'cor'}])}${foot}`})};
const evid=(id,q)=>(q||[]).length?`${lkl(['Why this?',{a:'why',v:id}])}${V.w[id]?`<div class="ev"><span>You chose</span>${q.flatMap(D.chosen).map(a=>`“${esc(a)}”`).join(' · ')||'An answer you have since changed.'}</div>`:''}`:'';
const role=(a,l,s)=>`<div class="pn">${pic('ar-'+a)}<span class="lab">${l}</span><b>${arch(a)}</b><span>${esc(s)}</span></div>`;
const GRP=[['Identity and inner constellation','Your three selves, gifts and shadows'],['Values and fears','What you move toward, and away from'],['Aspirations and growth themes','The self you are growing toward'],['Strengths and shadows','Each gift, with the risk it carries'],['Personality and inner nature','Tentative, with other ways to read it'],['Relationships and communication','Needs, patterns and boundaries'],['Work and purpose','The conditions in which you do well'],['Growth edges and integration','Blind spots, and a next step']];
/* what returns in the reader's pages lives beside the portrait: both are pictures of the same person */
const patB=()=>{const on=D.may('pages'),pt=D.get('patterns',null);return `${sh('What returns in your pages')}${sw('Let Kosmia read my past pages','To find what returns, and to know you better in your morning words and with Kassandra. Off until you choose. The same switch lives in your Profile.',on,'allow','pages')}${on?(V.busy.pat?wait('Kosmia is reading your pages.'):(pt?pt.list.map((x,i)=>ln(esc(x.t),esc(x.s),{go:'pattern|'+i})).join(''):'')+acts(bt(pt?'Look again':'Look for themes in my pages',{a:'mkpat'}))):''}`};
/* the portrait itself is read a page at a time, sideways */
const ROL=['dominant','secondary','expressive','protective','growth','shadow'],ROLS={dominant:'What leads you',secondary:'What stands beside it',expressive:'How you show yourself',protective:'What keeps you safe',growth:'What you are growing into',shadow:'What you find hard to see'};
const GRS=['Who you are','Values and fears','What you hope for','Strengths and shadows','Outside and inside','With others','Work and purpose','Blind spots'];
W.pread=n=>{n=+n||0;const p=D.portrait(n),o={cur:4,t:'My Soul Portrait',s:'Drawn from your own answers'};if(!p)return Object.assign(o,{b:note('Your portrait is not drawn yet.')+acts(bt('My Soul Portrait',{go:'portrait'}))});
 const N=n||D.ptN()[0],cur=N===D.ptN()[0],R=p.roles||{},rl=ROL.filter(k=>R[k]),ro=rl.includes(V.ro)?V.ro:rl[0],G=p.groups||[],low=s=>s?s[0].toLowerCase()+s.slice(1):'';
 const pg=[`<div class="cov"><i></i><h2>${esc(p.title)}</h2><p>${esc(p.line)}</p><small>${D.say(p.at.slice(0,10),{day:'numeric',month:'long',year:'numeric'})}${cur?'':' · an earlier version'}<br>A reflection, not a diagnosis.</small></div>`]
  .concat(p.body.map((x,i)=>`<div class="par"><span class="lab">${['What you return to','You, with others','What you hope for'][i]||''}</span><p>${esc(x)}</p></div>`));
 if(rl.length)pg.push(`<div class="rls"><span class="lab">Your inner constellation</span><i class="big" style="background-image:url(a/ar-${R[ro].id}.webp)"></i><h2>${arch(R[ro].id)}</h2><p>${ROLS[ro]}: ${esc(low(R[ro].why).replace(/\.$/,''))}.</p><div class="rrow">${rl.map(k=>`<button data-a="ro" data-v="${k}" class="${k===ro?'on':''}" aria-label="${arch(R[k].id)}"><i style="background-image:url(a/ar-${R[k].id}.webp)"></i></button>`).join('')}</div></div>`);
 pg.push(`<div class="cls"><span class="lab">Look closer</span>${V.busy.grp?wait('Kosmia is writing eight closer looks.'):G.length?`<div class="cl2">${GRS.map((t,i)=>G.some(g=>g.g===i+1)?`<button class="pn" data-go="group|${N}.${i+1}">${t}</button>`:'').join('')}</div>${G.length<8&&cur?lk(['Write the missing ones',{a:'mkgrp'}]):''}`:cur?`<p>Eight closer looks, from your values to your blind spots.</p>${acts(bt('Write them',{a:'mkgrp'}))}`:'<p>This version has no closer looks.</p>'}</div>`);
 if(cur)pg.push(`<div class="cls"><span class="lab">It is yours to correct</span>${V.w.ren?inp('ren','Another name for you','text',p.title,'maxlength="26"')+acts(bt('Use this name',{a:'keepren'})):V.w.pcor?ta('pcor','What would you correct?',200,p.corr)+acts(bt('Keep my correction',{a:'keeppcor'})):`<h2>Is this you?</h2>${ln('Change its name','',{a:'why',v:'ren'})}${ln(p.corr?'My correction':'Correct something','',{a:'why',v:'pcor'})}${ln('Draw it again','From everything you have told so far.',{a:'mkpt2'})}${acts(bt(D.live()?'Today’s card':'My Path',{go:'path'}))}`}</div>`);
 return Object.assign(o,{t:'',s:'',up:'My Soul Portrait',b:`<div class="rdr">${pg.map(x=>`<section>${x}</section>`).join('')}</div>`,dock:`<div class="rdt"><button data-a="rdg" data-v="-1" aria-label="The page before">${GT}</button><span>${pg.map(()=>'<i></i>').join('')}</span><button data-a="rdg" data-v="1" aria-label="The next page">${GT}</button></div>`})};
W.pread.drawn=()=>{$('.body',sheet).classList.add('still');const r=$('.rdr',sheet);if(!r)return;const dt=$$('.rdt i',sheet),B=$$('.rdt button',sheet),look=()=>{const i=V.rp=Math.round(r.scrollLeft/r.clientWidth);dt.forEach((e,j)=>e.classList.toggle('on',j===i));B[0].disabled=!i;B[1].disabled=i===dt.length-1};r.scrollLeft=(V.rp||0)*r.clientWidth;look();r.addEventListener('scroll',look,{passive:true})};
W.group=a=>{const [n,g]=a.split('.').map(Number),p=D.portrait(n)||{groups:[]},x=(p.groups||[]).find(y=>y.g===g)||{obs:[]};return {cur:4,t:GRP[g-1][0],s:GRP[g-1][1],b:`${x.obs.map((o,i)=>`${i?g2:''}${rd(esc(o.t))}${evid('g'+g+i,o.q)}`).join('')}${g===3&&(p.themes||[]).length?sh('Growth themes')+p.themes.map(t=>ln(esc(t.t),esc(t.s))).join('')+ln('My Focus','Choose the ones to live with, on My Path.',{go:'focus'}):''}${x.alt?sh('Another way to read it')+rd(esc(x.alt)):''}`}};
const noBirth=t=>`${rd(t)}${acts(bt('Add my birth details',{go:'birth'}))}`;
/* My Celestial Blueprint: one page of an illustrated manuscript. The twelve plates and twelve stones are separate paintings; only this person's are ever loaded. */
const GLY=['M20 78C20 50 8 46 8 28 8 12 28 10 36 26 42 38 44 60 44 84 44 60 46 38 52 26 60 10 80 12 80 28 80 46 68 50 68 78','M14 10C20 32 32 36 44 36 56 36 68 32 74 10M44 36A23 23 0 1 0 44.1 36','M14 12C34 22 54 22 74 12M14 82C34 72 54 72 74 82M32 19V75M56 19V75','M10 36C18 14 56 10 78 24M34 36A12 12 0 1 1 33.900 35M78 58C70 80 32 84 10 70M78 58A12 12 0 1 1 77.900 57','M28 58A11 11 0 1 1 27.900 57M27 54C20 34 22 10 44 10 68 10 68 34 60 48 52 62 50 82 64 82 72 82 76 78 78 72','M10 20C18 14 20 24 20 34V74M20 30C28 10 38 16 38 34V74M38 30C46 10 56 16 56 34V66C56 80 66 86 76 86M56 40C68 24 82 34 76 52 72 64 60 74 46 84','M10 80H78M10 64H32C20 54 20 22 44 22 68 22 68 54 56 64H78','M10 20C18 14 20 24 20 34V74M20 30C28 10 38 16 38 34V74M38 30C46 10 56 16 56 34V70C56 82 68 82 78 74M68 72L79 73 76 84','M14 80L74 16M46 14H76V44M22 46L48 72','M8 18C18 14 22 28 22 42V66M22 38C30 12 44 16 44 36V68C44 82 36 88 28 86M44 62C48 46 74 46 74 64 74 82 48 80 44 62','M8 40L24 26 36 40 52 26 64 40 80 26M8 68L24 54 36 68 52 54 64 68 80 54','M18 12C36 30 36 66 18 84M70 12C52 30 52 66 70 84M12 48H76'];
const gly=i=>`<svg class="gly" viewBox="0 0 88 94" aria-hidden="true"><path d="${GLY[i]}"/></svg>`,zimg=(i,x='')=>`<i class="zim${x}" style="background-image:url(a/z-s${i}.webp)"></i>`,zcr=k=>`<img src="a/z-c-${k}.webp" alt="">`,dots=a=>a.join('\u00a0· ');
const BST='<svg viewBox="0 0 88 94" class="gly" aria-hidden="true"><path d="';
const BMOON=BST+'M54 10C18 12 8 50 28 72 42 86 66 84 78 68 50 72 34 44 54 10"/></svg>',BRISE=BST+'M6 66H82M22 66C22 36 66 36 66 66M44 10V28M14 28L24 38M74 28L64 38M24 82H64"/></svg>';
const risOf=c=>c.ang?K.signIdx(c.ang.asc):null,mooOf=c=>c.moonRange?null:c.pl[1].sign;
W.blueprint=()=>{const c=D.chart(),b=D.S.profile.birth||{},o={cur:4,t:'My Celestial Blueprint',s:'The sky at the moment you were born'};if(!c)return Object.assign(o,{b:noBirth('Kosmia needs your date of birth to calculate your chart. With the time and place, it can add your Rising sign and houses.')});
 const s=c.pl[0].sign,Z=X.ZOD[s],m=mooOf(c),r=risOf(c),med=(k,l,i,t,bd)=>`<button class="mrb" data-go="placement|${k}"><span class="mrm">${i==null?`<i class="zim un"></i>`:zimg(i)}<i class="zrg"></i><i class="zbg">${bd}</i></span><span class="mrt"><span class="lab">${l}</span><b${t.length>12?' class="sm"':''}>${t}</b></span></button>`;
 const pan=(go,pic,t,sub)=>`<button class="pn bpp" data-go="${go}"><i style="background-image:url(a/z-${pic}.webp)"></i><span><b>${t}</b><em>${sub}</em></span>${ch}</button>`;
 return Object.assign(o,{pg:'bp',b:`<div class="bp1"><button class="zmd" data-go="placement|sun" aria-label="Your Sun sign, ${sgn(s)}"><i class="zgl"></i>${zimg(s)}<i class="zrg"></i><i class="zbg">${gly(s)}</i></button>
 <button class="zsn" data-go="placement|sun"><span class="lab">Your Sun sign</span><h2${sgn(s).length>8?' class="sm"':''}>${sgn(s)}</h2><p class="zt">${Z.t}</p><p class="ze">${dots([Z.e,Z.m,Z.r])}</p><p class="zq">${dots(Z.q)}</p></button>
 <button class="zcr" data-go="zcrystal"><span class="lab">Your crystal</span><span class="zst">${zcr(Z.x[0])}<i style="-webkit-mask-image:url(a/z-c-${Z.x[0]}.webp);mask-image:url(a/z-c-${Z.x[0]}.webp)"></i></span><b>${Z.x[1]}</b><p>${dots(Z.x[2])}</p></button></div>
 <div class="orn"><i></i></div>
 <div class="mrs">${med('moon','Moon',m,c.moonRange?c.moonRange.map(sgn).join(' or '):sgn(m),BMOON)}${med('rising','Rising',r,r==null?'Not yet known':sgn(r),BRISE)}</div>
 ${pan('chart','wheel','Birth Chart','The wheel, your placements'+(c.ang?' and houses.':'.'))}${pan('transits','crescent','Your Transits Now','How today’s sky meets your chart.')}
 <div class="bdt">${sh('Birth details')}<p class="bd1">${D.say(b.date,{day:'numeric',month:'long',year:'numeric'})}${b.unk||!b.time?', time unknown':', '+esc(b.time)}${b.place?',<br>'+esc(b.place):''}.</p><p class="bd2">Tropical zodiac${c.ang?', whole-sign houses':''}.${c.ang?'':' Without the time and place, the Rising sign and houses stay empty. Kosmia never guesses.'}</p><button class="bde" data-go="birth"><u>Edit birth details</u></button></div>
 <p class="note bdn">A symbolic map. It is never used as evidence about who you are.</p><i class="bpl"></i>`})};
/* one placement, opened from its medallion */
W.placement=k=>{const c=D.chart();if(!c)return W.blueprint();const i=k==='sun'?c.pl[0].sign:k==='moon'?mooOf(c):risOf(c),L={sun:['Your Sun','Sun'],moon:['Your Moon','Moon'],rising:['Your Rising Sign','Ascendant']}[k],P=X.PLANET[L[1]];
 if(i==null)return {cur:4,t:L[0],s:k==='moon'?c.moonRange.map(sgn).join(' or '):'Not yet known',b:`${rd(k==='moon'?'The Moon changed sign on the day you were born. With the time of birth, Kosmia can tell which side of the change is yours.':'The Rising sign is the part of the zodiac that was coming over the horizon at your first breath. It needs the time and place of your birth. Kosmia never guesses.')}${acts(bt('Add my birth details',{go:'birth'}))}`};
 const Z=X.ZOD[i],S=X.SIGN[i];return {cur:4,pg:'pl',t:`${k==='rising'?'Rising':L[1]} in ${sgn(i)}`,s:Z.t,b:`<div class="zmd big"><i class="zgl"></i>${zimg(i)}<i class="zrg"></i><i class="zbg">${k==='sun'?gly(i):k==='moon'?BMOON:BRISE}</i></div><p class="ze c">${dots([Z.e,Z.m,Z.r])}</p>${rd(Z.d)}${sh('In this place of your chart')}${rd(`${k==='sun'?'The Sun':k==='moon'?'The Moon':'The Rising sign'} is traditionally linked with ${P[0]}: ${P[1]}. In ${sgn(i)}, it is said to work ${S.how}. The invitation is ${S.to}; the gift is ${S.gift}.`)}${mini('Symbolic, from tradition. You decide what fits.')}`}};
/* the crystal of the Sun sign. It is not a reward: if the same stone also lives in My Crystals, its place there is only told */
W.zcrystal=()=>{const c=D.chart();if(!c)return W.blueprint();const s=c.pl[0].sign,[k,n,q,a,b]=X.ZOD[s].x,e=CX[k]?earned()[k]||[]:null;
 return {cur:4,pg:'pl',t:n,s:'Your celestial crystal',b:`<div class="zst big">${zcr(k)}<i style="-webkit-mask-image:url(a/z-c-${k}.webp);mask-image:url(a/z-c-${k}.webp)"></i></div><p class="ze c">${dots(q)}</p>${rd(a)}${sh('Beside '+sgn(s))}${rd(b)}${e?sh('In My Crystals')+(e.length?ln('Collected',e.map(esc).join('<br>'),{go:'crystal|'+k}):ln('Still to be found',hintOf(k)+'.')):''}${mini('A symbolic pairing chosen by Kosmia. It does not add a stone to your collection.')}`}};
const GL=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
function wheel(c){const R=400,base=c.ang?c.ang.asc:0,P=(l,r)=>{const a=(180+l-base)*Math.PI/180;return [(430+r*Math.cos(a)).toFixed(1),(430-r*Math.sin(a)).toFixed(1)]},L=(l,a,b,x='')=>{const p=P(l,a),q=P(l,b);return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${x}/>`};
 let s=`<circle cx="430" cy="430" r="${R}" fill="rgba(255,250,236,.65)"/><circle cx="430" cy="430" r="322"/><circle cx="430" cy="430" r="212"/>`;for(let i=0;i<12;i++){s+=L(i*30,R,c.ang?212:322);const t=P(i*30+15,361);s+=`<text x="${t[0]}" y="${t[1]}" class="z">${GL[i]}\uFE0E</text>`}
 c.asp.filter(a=>PLN.includes(a.a.n)&&PLN.includes(a.b.n)&&!(c.moonRange&&(a.a.n==='Moon'||a.b.n==='Moon'))).slice(0,16).forEach(a=>{const p=P(a.a.lon,212),q=P(a.b.lon,212);s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" opacity=".55"/>`});
 const l=c.pl.map(p=>({n:p.n,g:p.g,l:p.lon,d:p.lon})).sort((a,b)=>a.l-b.l);for(let k=0;k<40;k++)for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],g=((b.d-a.d)%360+540)%360-180;if(Math.abs(g)<11){const m=(11-Math.abs(g))/2+.05;a.d-=m;b.d+=m}}
 l.forEach(p=>{const t=P(p.d,268);s+=L(p.l,322,308)+`<text x="${t[0]}" y="${t[1]}">${p.g}</text>`});if(c.ang)s+=L(c.ang.asc,R,212,'stroke-width="5"')+L(c.ang.mc,R,212,'stroke-width="3.5" stroke-dasharray="10 7"');
 return `<svg class="whl" viewBox="0 0 860 860" role="img" aria-label="Your birth chart wheel. The placements are listed below.">${s}</svg>`}
const PLN=K.PLANETS;
W.chart=()=>{const c=D.chart();return {cur:4,t:'Birth Chart',s:'Your placements, in plain words',b:!c?noBirth('Your chart needs your date of birth.'):`${wheel(c)}${sh('Placements')}${c.pl.map(p=>p.n==='Moon'&&c.moonRange?ln('Moon in '+c.moonRange.map(sgn).join(' or '),'The Moon changed sign that day. The time of birth would settle it.'):ln(`${p.n} in ${sgn(p.sign)}`,`${cap(X.PLANET[p.n][1])}: ${X.SIGN[p.sign].how}.`,{k:`${Math.floor(p.deg)}°${p.retro?' · retrograde':''}${p.house?` · house ${p.house}, ${X.HOUSE[p.house-1]}`:''}`})).join('')}${c.ang?ln('Rising in '+sgn(K.signIdx(c.ang.asc)),`${cap(X.PLANET.Ascendant[1])}: ${X.SIGN[K.signIdx(c.ang.asc)].how}.`,{k:Math.floor(c.ang.asc%30)+'°'})+ln('Midheaven in '+sgn(K.signIdx(c.ang.mc)),`${cap(X.PLANET.Midheaven[1])}: ${X.SIGN[K.signIdx(c.ang.mc)].how}.`,{k:Math.floor(c.ang.mc%30)+'°'}):''}
 ${sh('Closest aspects')}${c.asp.filter(a=>PLN.includes(a.a.n)&&PLN.includes(a.b.n)&&!(c.moonRange&&(a.a.n==='Moon'||a.b.n==='Moon'))).slice(0,6).map(a=>ln(`${a.a.n} ${X.ASPECT[a.n][0]} ${a.b.n}`,`${cap(X.PLANET[a.a.n][0])}, with ${X.PLANET[a.b.n][0]}. It ${X.ASPECT[a.n][1]}.`,{k:`${a.n} · ${a.orb.toFixed(1)}° apart from exact`})).join('')}${mini('Symbolic, from tradition.')}`}};
W.transits=()=>{const c=D.chart();let l=[];if(c){const now=K.positions(new Date());now.forEach(t=>c.pl.forEach(n=>{if(n.n==='Moon'&&c.moonRange)return;const a=K.aspectBetween(t.lon,n.lon,{conjunction:3,sextile:2,square:3,trine:3,opposition:3});if(a)l.push({t:t.n,n:n.n,a:a.n,o:a.orb})}));l.sort((a,b)=>a.o-b.o)}
 return {cur:4,t:'Your Transits Now',s:'How today’s sky meets your chart',b:!c?noBirth('Your transits compare today’s sky with the sky at your birth, so Kosmia needs your date of birth.'):`${l.slice(0,8).map(x=>ln(x.t===x.n?`${x.t} ${X.ASPECT[x.a][0]} its place at your birth`:`${x.t} ${X.ASPECT[x.a][0]} your ${x.n}`,`${cap(X.PLANET[x.t][0])}, touching ${X.PLANET[x.n][1]}. It ${X.ASPECT[x.a][1]}.`,{k:`${x.a} · ${x.o.toFixed(1)}° from exact`})).join('')||note('A quiet sky for your chart today.')}${mini('Calculated for this moment. Symbolic, never a prediction.')}`}};
W.birth=()=>{const p=D.S.profile,b=V.b||(V.b=Object.assign({date:'',time:'',unk:false,place:'',lat:'',lon:'',tz:''},p.birth||{}));const P=V.places;return {cur:4,t:V.fresh?'When Were You Born?':'Birth Details',s:V.fresh?'It gives you your own sky':'Used only for your chart and your morning words',b:`${V.ob&&V.fresh?ob4():''}${inp('bname','Your name','text',p.name,'autocomplete="name" maxlength="60"')}${inp('bdate','Date of birth','date',b.date,'min="1900-01-01" max="'+D.today()+'"')}${b.unk?'':inp('btime','Time of birth, local time','time',b.time)}<div class="gap"></div>${sw('I don’t know the time','Your Rising sign and houses will stay empty.',b.unk,'bunk','')}
 <label class="fld"><span class="lab">Place of birth</span><span class="pn"><input data-f="bplace" type="text" value="${esc(V.f.bplace!=null?V.f.bplace:b.place)}" placeholder="Town or city" autocomplete="off"><button class="ed" data-a="bfind">${V.busy.place?'…':'Find'}</button></span></label>${P?(P.length?P.map((r,i)=>ln(esc([r.name,r.admin1,r.country].filter(Boolean).join(', ')),'',{a:'bpick',v:i})).join(''):note('No place found. Try a larger town nearby.')):b.tz?mini(`${esc(b.place)} · ${esc(b.tz)}`):''}
 ${g2}${sw('Keep these in my account','So they are there on all your devices. Otherwise they stay on this phone.',V.bcons!=null?V.bcons:p.birth?p.consent:true,'bcons','')}${acts(bt(V.fresh?'Skip':'Not now',{a:V.ob?'obnext':V.fresh?'close':'back'},'t'),bt('Save',{a:'keepb'}))}`}};
W.preferences=()=>{const n=(D.S.profile.name||'').trim(),sg=D.sunSign();return {cur:4,t:n?esc(n):'My Profile',s:sg?'Sun in '+cap(sg):'Profile and settings',b:`${ln('My details','Your name, and when and where you were born.',{go:'birth'})}${ln('Account and security',C.user?esc(D.S.email):'Sign in',{go:C.user?'account':'signin'})}${ln('Privacy and my data','What Kosmia may read. Export or delete everything.',{go:'privacy'})}${ln('Display','Text size, clock, motion and names.',{go:'display'})}${lk(['Open the present Kosmia',{a:'old'}],C.user?['Sign out',{a:'signout'}]:null)}`}};
W.account=()=>({cur:4,t:'Account and Security',s:esc(D.S.email),b:V.w.pw?`${inp('npw','A new password','password','','autocomplete="new-password"')}${mini('At least 8 characters, with a letter and a number.')}${acts(bt('Not now',{a:'why',v:'pw'},'t'),bt(V.busy.pw?'One moment…':'Change it',{a:'newpw',off:V.busy.pw}))}`:`${ln('Change my password','',{a:'why',v:'pw'})}${ln('Send me a link instead','To choose a new password from your email.',{a:'reset',v:D.S.email})}${ln('Sign out','Everything you kept will be here when you return.',{a:'signout'})}${ln('Delete my account','',{go:'delacc'})}`});
W.display=()=>{const p=D.get('prefs',{});return {cur:4,t:'Display',s:'How Kosmia looks and speaks',b:`<p class="mini" style="margin-bottom:12px">Archetype names</p>${nameSel()}${g2}${sw('Larger text','In the parchment windows.',p.big,'pref','big')}${sw('Twelve-hour clock','9:30 pm instead of 21:30.',p.clock==='12','pref','clock')}${sw('Reduce motion','No sliding, turning or glow.',p.rm,'pref','rm')}`}};
W.privacy=()=>({cur:4,t:'Privacy and My Data',s:'Each of these is yours to turn on or off',b:`${sw('Read my answers about myself','To write your Soul Portrait and your path.',D.may('answers'),'allow','answers')}${sw('Read my past pages','To find patterns, and to know you in your morning words and with Kassandra.',D.may('pages'),'allow','pages')}${sw('Tell Kassandra my birth chart','Your placements, when you ask her something.',D.may('chart'),'allow','chart')}${sw('Write my morning words for me','From your sign, your placements and the themes you chose.',!D.get('prefs',{}).noPersonal,'pers','')}
 ${mini('When Kosmia writes for you, what you allowed is sent to an AI service for that request. “Reflect with Kosmia” reads one page, each time you ask.')}${sh('My data')}${ln('Export everything','A file with your pages, answers and readings.',{a:'export'})}${ln(V.w.dq?'Tap again to delete them':'Delete my Soul Portrait','Your answers, and everything written from them.',{a:'delic'})}${ln('Delete my account','Everything, in both the new and the present Kosmia.',{go:'delacc'})}`});
W.delacc=()=>({cur:4,t:'Delete My Account',s:'This cannot be undone',b:`${rd('Your pages, readings, whispers, answers, Soul Portraits and birth details will be deleted, here and in the present Kosmia.')}${rd('If you would like to keep a copy, export it first.')}${lkl(['Export everything',{a:'export'}])}${g2}${inp('del','Type DELETE to confirm','text','','autocapitalize="characters" autocomplete="off"')}${acts(bt('Keep my account',{a:'back'},'t'),bt('Delete it',{a:'delacc'}))}`});
/* the first minutes: a welcome, up to three goals, birth details, then the first ten questions. Every step can be skipped */
const GOALS=['To feel calmer','To know myself better','To trust myself','To finish what I begin','To be more present','To say what I need','To rest without earning it','To love with less fear'];
W.hello=()=>({cur:0,t:first()?'Welcome, '+esc(first()):'Welcome',s:'The art of becoming yourself',b:`${rd('Kosmia is a quiet place to understand yourself through small daily practice: a thought for the morning, an intention to carry, and a page in the evening.')}${rd('The next few minutes make it yours. You can skip any step, and change everything later.')}${sh('Four stars to your first light')}${ob4()}${mini('Your wishes, your sky and ten first questions. The fourth star brings your first crystal, and opens your path.')}${acts(bt('Skip for now',{a:'obend'},'t'),bt('Begin',{a:'to',v:'goals'}))}`});
W.goals=()=>{const g=V.obg||(V.obg=D.get('focus',[]).filter(f=>f&&f.t).map(f=>f.t));return {cur:0,t:'What Brings You Here?',s:'Choose up to three, or write your own',b:`${V.ob?ob4():''}<div class="pills">${GOALS.concat(g.filter(x=>!GOALS.includes(x))).map(t=>`<button class="pn pill${g.includes(t)?' on':''}" data-a="obg" data-v="${esc(t)}" aria-pressed="${g.includes(t)}">${esc(t)}</button>`).join('')}</div>${g2}${inp('obown','Or in your own words','text','','maxlength="60"')}${mini('These become My Focus. Your path and your morning words are drawn from them, and you can change them whenever you like.')}${acts(bt('Skip',{a:'obnext',v:'birth'},'t'),bt('Continue',{a:'keepobg'}))}`}};
/* the door */
W.signin=()=>({cur:0,lock:1,t:'Welcome to Kosmia',s:'The art of becoming yourself',b:`<form data-a="signin">${inp('em','Email','email','','autocomplete="email" autocapitalize="off" required')}${inp('pw','Password','password','','autocomplete="current-password" required')}${V.err?`<p class="note er" role="alert">${esc(V.err)}</p>`:''}${acts(`<button class="btn g" type="submit"${V.busy.auth?' disabled':''}>${V.busy.auth?'One moment…':'Sign in'}</button>`)}</form>${lk(['Create an account',{a:'to',v:'signup'}],['I forgot my password',{a:'reset'}])}${mini('It is the same account as the present Kosmia. Your pages and readings are already here.')}`});
W.signup=()=>({cur:0,lock:1,t:'Begin Your Journey',s:'An account keeps your pages private and safe',b:`<form data-a="signup">${inp('nm','What should Kosmia call you?','text','','autocomplete="given-name" maxlength="60"')}${inp('em','Email','email','','autocomplete="email" autocapitalize="off" required')}${inp('pw','Password','password','','autocomplete="new-password" required minlength="8"')}<p class="mini" style="margin-top:12px">At least 8 characters, with a letter and a number.</p>${V.err?`<p class="note er" role="alert">${esc(V.err)}</p>`:''}${acts(`<button class="btn g" type="submit"${V.busy.auth?' disabled':''}>${V.busy.auth?'One moment…':'Create my account'}</button>`)}</form>${lk(['I already have an account',{a:'to',v:'signin'}])}`});

/* ---------- the sky: ninety stars, a crystal for each week, a constellation for each season ---------- */
/* A star is lit on a day when a practice is explored, one a day; the path moves only then. Nothing here is stored twice:
   stars are counted from the days themselves, crystals from the stars. Only what has already been celebrated is remembered. */
const CX={'clear-quartz':['Clear Quartz','Beginning','For the first clear look at yourself.'],labradorite:['Labradorite','Becoming','For the self that showed its colours when it was turned to the light.'],
 'rose-quartz':['Rose Quartz','Gentleness','A soft start is still a start.'],amazonite:['Amazonite','Calm truth','For saying what is so, without hurry.'],citrine:['Citrine','Warmth','For the light you bring to ordinary days.'],
 'green-aventurine':['Green Aventurine','Growth','For what is quietly taking root.'],carnelian:['Carnelian','Courage','For beginning before you felt ready.'],sodalite:['Sodalite','Clear thought','For seeing your own mind more plainly.'],
 fluorite:['Fluorite','Focus','For returning to what matters.'],'tigers-eye':['Tiger’s Eye','Steadiness','For holding your ground with open eyes.'],'smoky-quartz':['Smoky Quartz','Release','For what you have set down.'],
 garnet:['Garnet','Devotion','For coming back, again and again.'],'black-tourmaline':['Black Tourmaline','Protection','For the boundaries you have drawn.'],obsidian:['Obsidian','Honesty','For looking at what is difficult.'],
 amethyst:['Amethyst','Peace','For the quiet you have made.'],moonstone:['Moonstone','New cycles','For a season completed, and another opening.'],'lapis-lazuli':['Lapis Lazuli','Wisdom','For what sixty days have taught you.'],
 selenite:['Selenite','Clarity','For a whole sky, walked to its end.']};
const WKX=['rose-quartz','amazonite','citrine','green-aventurine','carnelian','sodalite','fluorite','tigers-eye','smoky-quartz','garnet','black-tourmaline','obsidian','amethyst'],SSX=['moonstone','lapis-lazuli','selenite'];
const CXO=['clear-quartz','labradorite'].concat(WKX.slice(0,4),SSX[0],WKX.slice(4,8),SSX[1],WKX.slice(8),SSX[2]);
const FIG=[['lily','The Lily'],['temple','The Temple'],['sun','The Sun'],['olive','The Olive Branch'],['lantern','The Lantern'],['boat','The Moon Boat']],ORD=['first','second','third','fourth','fifth','sixth'],NUM=['','One','Two','Three','Four','Five','Six'];
const wkDay=w=>Math.min(90,w*7),skies=()=>(D.get('pathlog',[])||[]).filter(x=>x.stars>=90),skyN=()=>skies().length,figOf=(sk,s)=>FIG[((sk%2)*3+s)%6];
const myPath=()=>{const p=D.path();return p&&p.start&&p.status!=='ended'?p:null},litN=()=>{const p=myPath();return p?D.lit(p).length:0},litToday=()=>{const l=myPath()?D.lit():[];return l[l.length-1]===D.today()};
function earned(){const o={},add=(k,w)=>(o[k]=o[k]||[]).push(w);if(D.chap(0).done)add('clear-quartz','Your first ten answers');if(D.portrait())add('labradorite','Your Soul Portrait');
 const one=(n,sk)=>{for(let w=1;w<=13;w++)if(n>=wkDay(w))add(WKX[w-1],`Stars ${(w-1)*7+1} to ${wkDay(w)} of your ${ORD[sk]||'next'} sky`);for(let s=0;s<3;s++)if(n>=(s+1)*30)add(SSX[s],figOf(sk,s)[1]+', complete')};
 let sk=0;(D.get('pathlog',[])||[]).forEach(x=>{if(x.stars)one(x.stars,sk);if(x.stars>=90)sk++});if(myPath())one(litN(),sk);return o}
const hintOf=k=>k==='clear-quartz'?'Your first ten answers':k==='labradorite'?'Your Soul Portrait':WKX.includes(k)?`Stars ${WKX.indexOf(k)*7+1} to ${wkDay(WKX.indexOf(k)+1)}`:'Complete '+figOf(skyN(),SSX.indexOf(k))[1];
const cxi=(k,x='')=>`<img class="cxi${x}" src="a/n-cx-${k}.webp" alt="">`;
/* what has been celebrated on this account; the first look only takes note, so nothing old is celebrated late */
const gNow=()=>{const p=myPath(),e=earned();return {id:p?p.id:'',n:litN(),c:Object.fromEntries(Object.keys(e).map(k=>[k,e[k].length]))}};
const gameSync=()=>D.set('game',gNow());
function gameCheck(){if(!V.gready||V.busy.day||V.busy.rev)return;const g=D.get('game',null),now=gNow();if(!g){D.set('game',now);return}let q=[];const sk=skyN(),KQ={'clear-quartz':'Ten honest looks at yourself. That is how a sky begins.','rose-quartz':'Seven times you came back to yourself. Keep this one near.'};
 if(now.id&&now.id===g.id&&now.n===g.n+1&&litToday()){const n=now.n,w=Math.floor(n/7)+1,left=wkDay(Math.min(13,w))-n;
  q.push({i:'n-star',k:`Star ${n} of 90`,t:n===1?'Your First Star':'A New Star',s:left>0&&n<90?`${NUM[left]||left} more ${left===1?'star':'stars'}, and ${CX[WKX[Math.min(13,w)-1]][0]} is yours.`:'It completes the seven.',c:'star'})}
 Object.keys(now.c).forEach(k=>{if(now.c[k]>(g.c&&g.c[k]||0)){const e=earned()[k];q.push({i:'n-cx-'+k,k:e[e.length-1],t:CX[k][0],s:CX[k][2]+' It is kept in My Crystals.',c:'cx',q:e.length===1?KQ[k]:''})}});
 if(now.id&&now.id===g.id)for(let s=0;s<3;s++)if(now.n>=(s+1)*30&&g.n<(s+1)*30){const f=figOf(sk,s);q.push({i:'n-md-'+f[0],k:`Season ${['I','II','III'][s]} complete`,t:f[1],s:s<2?`Thirty stars, and the constellation is whole. ${figOf(sk,s+1)[1]} opens above it.`:'Ninety stars. Your sky is complete.',c:'md',end:s===2,ch:s,q:s<2?'Thirty lights, each one a choice you made. Look what they have drawn.':'Ninety lights, and not one of them was given to you. You lit them all.'})}
 if(JSON.stringify(now)!==JSON.stringify(g))D.set('game',now);if(q.filter(x=>x.c==='cx').length>2)q=[];const st1=q[0]&&q[0].c==='star'?q.shift():null;
 if(st1){V.newStar=now.n;setTimeout(()=>{V.newStar=0},3200);if(!q.length&&!V.quiet)litFlash(st1.k,now.n===1?'Every sky begins with one light.':st1.s)}if(q.length){V.cer=(V.cer||[]).concat(q);cerShow()}}
/* the portrait is revealed: the parts circle the woman once more, their light gathers in her, and the name appears.
   A touch anywhere skips to the end; with motion turned off there is only the end */
function reveal(r){return new Promise(ok=>{const e=document.createElement('div'),still=st.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches;e.id='rev';e.setAttribute('role','dialog');e.setAttribute('aria-label','Your Soul Portrait');
 e.innerHTML=`<i class="hv" style="opacity:1;background-image:url(a/n-sky-night.webp)"></i><div class="sc"><i class="ray"></i><span class="wh2">${WO.map((i,n)=>`<span class="sp" style="--a:${n*72}deg"><span class="in">${medal(i)}</span></span>`).join('')}</span><span class="wom"><i class="wo"></i><i class="rg"></i></span></div><div class="tt"><p class="lc">My Soul Portrait</p><h2>${esc(r.title)}</h2><p class="tx">${esc(r.line)}</p><button class="bp gd">Continue</button></div><button class="skp"><u>Skip</u></button>`;
 st.appendChild(e);st.classList.add('cr');let t=0;const end=()=>{clearTimeout(t);e.classList.add('end')};void e.offsetWidth;if(still)end();else{e.classList.add('go');t=setTimeout(end,6200)}
 e.addEventListener('click',x=>{x.stopPropagation();if(!e.classList.contains('end'))return end();if(!x.target.closest('.bp'))return;e.classList.add('off');st.classList.remove('cr');setTimeout(()=>e.remove(),still?0:450);ok()})})}
let lfT=0;function litFlash(k,s){const e=$('#lit');e.innerHTML=`<i class="ray"></i><img src="a/n-star.webp" alt=""><span><b>${esc(k)}</b><em>${esc(s)}</em></span>`;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');clearTimeout(lfT);lfT=setTimeout(()=>e.classList.remove('go'),3400)}
function cerShow(){const e=$('#cer'),c=(V.cer||[])[0];if(!c){e.classList.remove('on');st.classList.remove('cr');return}
 e.className='on c-'+c.c;st.classList.add('cr');e.innerHTML=`<i class="hv" style="opacity:1;background-image:url(a/n-sky-night.webp)"></i><i class="ray"></i><img class="ci" src="a/${c.i}.webp" alt=""><p class="lc">${esc(c.k)}</p><h2>${esc(c.t)}</h2><p class="tx">${esc(c.s)}</p>${c.q?`<p class="kq"><img src="a/n-ball.webp" alt=""><span>“${esc(c.q)}”<small>Kassandra</small></span></p>`:''}<button class="bp gd" data-a="cernext">${c.end?'See My Sky':'Continue'}</button>`}

/* the map: each season is a painted place in layers, and its thirty stars draw that season's figure.
   A figure is thirty points in the order they are lit, and the lines between them; a line is lit when both its stars are. */
const GEO=(()=>{const G={};
 /* the lily: up the stem, round each petal; [x,y] inside a line is a bend without a star */
 G.lily={p:[[357,606],[368,550],[372,490],[329,425],[255,433],[180,499],[184,429],[276,366],[336,380],[348,296],[307,271],[247,250],[128,328],[214,323],[399,436],[374,223],[422,188],[493,218],[489,278],[471,326],[545,274],[670,296],[691,351],[631,331],[583,354],[528,385],[575,422],[595,465],[572,528],[400,508]],
  l:[[1,2,3,15],[3,4,5,6,7,[212,398],8,9,15],[8,14,13,[176,262],12,11,10,15],[10,16,17,18,19,20,15],[20,21,[606,258],22,23,24,25,26,15],[26,27,28,29,[532,476],[468,440],30,15],[3,30]],c:1,
  st:{6:[206,392],13:[172,262],20:[606,256],27:[474,438]},lock:[392,470],
  x:'M398 428C396 372 388 326 377 284M399 428C402 368 408 316 418 268M401 428C410 376 424 334 442 298M396 428C388 398 374 366 358 340M403 428C412 398 424 370 438 344',an:[[377,280],[418,263],[443,294],[356,336],[439,340]]};
 /* the temple: the feet of the columns first, the top of the roof last */
 {const C=[168,313,464,616],w=22,p=[];C.forEach(x=>p.push([x-w,538],[x+w,538]));C.forEach((x,i)=>p.push([x+(i%2?w:-w),446]));C.forEach(x=>p.push([x-w,358],[x+w,358]));
  p.push([124,298],[258,302],[392,302],[526,302],[660,298],[213,265],[571,265],[302,239],[482,239],[392,212]);
  const l=[[21,22,23,24,25],[21,26,28,30],[25,27,29,30]];C.forEach((x,i)=>{const b=i*2+1,m=9+i,t=13+i*2;l.push(i%2?[b,t]:[b,m,t],i%2?[b+1,m,t+1]:[b+1,t+1],[b,b+1],[t,t+1])});
  G.temple={p,l,st:{4:[389,540],11:[690,440],18:[664,246],25:[120,246]},lock:[392,430]}}
 /* the sun: a hand of light goes round, beginning where the dawn begins */
 {const X=395,Y=380,p=[],A=(a,rx,ry)=>[X-Math.sin(a*Math.PI/180)*rx,Y+Math.cos(a*Math.PI/180)*ry].map(Math.round),o=[],l=[];
  for(let i=0;i<10;i++){const a=i*36-18;p.push(A(a,130,106),A(a-9+18,218,170),A(a+27,218,170))}
  for(let i=0;i<10;i++){const b=i*3+1;l.push([A((i*36-18),52,52),b],[A(i*36-9,52,52),b+1],[A(i*36+9,52,52),b+2]);o.push(b+1,b+2)}
  G.sun={p,l,ring:o,el:[X,Y,218,170],st:{2:A(9,262,206),9:A(90,268,206),16:A(171-18,262,186),23:A(243,262,206)},core:[X,Y],lock:[X,Y]}}
 /* the second sky */
 {const p=[],l=[],S=i=>[190+i*42,600-i*36+Math.sin(i*.7)*14],stem=[];for(let i=0;i<10;i++){const [x,y]=S(i),k=78-i*2;stem.push(i*3+1);p.push([x,y],[x-k*.35,y-k],[x+k,y+k*.12]);l.push([i*3+1,[x-k*.35,y-k*.5],i*3+2],[i*3+1,[x+k*.5,y+k*.22],i*3+3])}
  l.push(stem);G.olive={p:p.map(q=>q.map(Math.round)),l,c:1,lock:[470,560]}}
 {const N={h:[395,206],hl:[352,232],hr:[438,232],c:[395,264],cl:[334,288],cr:[456,288],el:[280,326],er:[510,326],a1:[296,384],b1:[494,384],a2:[302,440],b2:[488,440],a3:[308,496],b3:[482,496],s1:[280,548],s2:[338,552],s3:[395,554],s4:[452,552],s5:[510,548],f1:[322,602],f2:[468,602],w:[395,506],i1:[360,470],i2:[430,470],o1:[350,420],o2:[440,420],t1:[372,376],t2:[418,376],t:[395,332],m:[395,434]},
   k=Object.keys(N).sort((a,b)=>N[b][1]-N[a][1]||N[a][0]-N[b][0]),n=x=>k.indexOf(x)+1;
  G.lantern={p:k.map(x=>N[x]),l:['c hl h hr c','el cl c cr er el','el a1 a2 a3 s1','er b1 b2 b3 s5','s1 s2 s3 s4 s5','s2 f1 s1','s4 f2 s5','w i1 o1 t1 t t2 o2 i2 w m t'].map(s=>s.split(' ').map(n)),lock:[395,430]}}
 {const p=[],R=a=>a*Math.PI/180;for(let i=0;i<11;i++){const a=R(172-i*16.4);p.push([395+Math.cos(a)*240,402+Math.sin(a)*184])}for(let i=0;i<7;i++){const a=R(28+i*20.7);p.push([395+Math.cos(a)*196,418+Math.sin(a)*82])}
  p.push([395,440],[395,382],[395,324],[395,266],[395,208],[450,256],[508,318],[532,386],[462,398],[334,318],[284,386],[340,396]);
  G.boat={p:p.map(q=>q.map(Math.round)),l:[[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,1],[19,20,21,22,23],[23,24,25,26,27,20],[22,28,29,30,20]],st:{2:[166,556],16:[300,438],23:[516,236]},lock:[395,520]}}
 /* a smooth line through its points, cut into one piece for each pair of stars */
 for(const k in G){const g=G[k],P=a=>Array.isArray(a)?a:g.p[a-1],r=n=>Math.round(n*10)/10;g.s=[];g.l.forEach(c=>{const q=c.map(P);let from=typeof c[0]==='number'?c[0]:0,d='M'+q[0];
  for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],e=q[i+1],f=q[i+2]||e,t=g.c?.16:0;d+=g.c?`C${r(b[0]+(e[0]-a[0])*t)} ${r(b[1]+(e[1]-a[1])*t)} ${r(e[0]-(f[0]-b[0])*t)} ${r(e[1]-(f[1]-b[1])*t)} ${e}`:'L'+e;if(typeof c[i+1]==='number'){g.s.push([Math.max(from,c[i+1]),d]);from=c[i+1];d='M'+e}}});
  if(g.ring){const [X,Y,a,b]=g.el;g.ring.forEach((n,i)=>{const m=g.ring[(i+1)%20];g.s.push([Math.max(n,m),`M${g.p[n-1]}A${a} ${b} 0 0 1 ${g.p[m-1]}`])})}}
 return G})();
const PLACE=[{k:'lily',t:{land:.2451,fg:.4598},o:['sky','land','mist','fg0','fg']},{k:'temple',t:{arch:.1784,fg:.4245},o:['sky','arch','mist','fg0','fg']},{k:'sun',t:{land:.4127,fg:.701},o:['sky0','sky','land','mist','fg']}];
const place=(s,sk)=>{const P=PLACE[s],top=l=>{const t=P.t[l.replace('0','')];return t?`style="top:${t*100}%;background-image:url(a/n-s-${P.k}-${l}.webp)"`:l==='mist'?'':`style="background-image:url(a/n-s-${P.k}-${l}.webp)"`};
 return P.o.filter(l=>!(l==='arch'&&sk%2)).map(l=>`<i class="L q-${l}" ${top(l)}></i>`).join('')+(s===1?'<i class="L q-glow a"></i><i class="L q-glow b"></i>':'<i class="L q-glow a"></i>')+`<span class="L q-motes">${Array.from({length:9},(_,i)=>`<i style="left:${9+(i*37)%82}%;top:${52+(i*23)%38}%;--d:${(i*1.7).toFixed(1)}s"></i>`).join('')}</span><div class="dyn"></div>`};
function skyMap(dir){const p=myPath(),n=litN(),sk=skyN(),done=n>=90,cs=p?Math.min(2,Math.floor(Math.min(89,n)/30)):0;if(V.ms==null||V.ms>2)V.ms=cs;const s=V.ms,f=figOf(sk,s),g=GEO[f[0]],td=litToday(),l=p?D.lit(p):[],k=Math.max(0,Math.min(30,n-s*30)),lock=!!p&&!done&&s>cs,whole=n>=(s+1)*30,M=$('#map');
 if(!$('.win',M))M.innerHTML=`<i class="mo"></i><i class="bough"></i><i class="bough r"></i><div class="win"></div><i class="fr"></i><i class="cr"></i><div class="nv"></div>`;
 const w=$('.win',M),id=f[0]+s;let e=$('.scn:not(.out)',w);
 if(!e||e.dataset.id!==id){const old=e;e=document.createElement('div');e.dataset.id=id;e.innerHTML=place(s,sk);e.className='scn s'+(s+1);if(old){$$('.scn.out',w).forEach(x=>x.remove());const d=dir>0?1:-1;old.style.setProperty('--w',-d);old.classList.add('out');e.style.setProperty('--w',d);e.classList.add('in');setTimeout(()=>{old.remove();e.classList.remove('in')},1150)}w.appendChild(e)}
 M.dataset.s=s+1;e.classList.toggle('asleep',lock);e.style.setProperty('--g',lock||!k?0:(.12+.88*k/30).toFixed(3));
 let h=`<svg viewBox="0 0 784 800" fill="none" stroke-linecap="round" stroke-linejoin="round">${g.el?`<ellipse class="orb" cx="${g.el[0]}" cy="${g.el[1]}" rx="322" ry="246"/>`:''}${g.x?`<path class="dm${k>=15?' on':''}" d="${g.x}"/>${g.an.map(([x,y])=>`<ellipse class="an${k>=15?' on':''}" cx="${x}" cy="${y}" rx="6" ry="8.500"/>`).join('')}`:''}${g.s.map(([m,d])=>m<=k?`<path class="ha" d="${d}"/><path class="on${s*30+m===V.newStar?' new':''}" pathLength="1" d="${d}"/>`:`<path class="dm" d="${d}"/>`).join('')}</svg>`;
 if(g.core)h+=`<i class="core" style="left:${g.core[0]}px;top:${g.core[1]}px"><i></i></i>`;
 g.p.forEach(([x,y],i)=>{const q=s*30+i+1,on=q<=n,nx=p&&!done&&q===n+1&&!td;h+=`<button class="sr${on?' on':nx?' nx':''}${q===V.newStar?' new':''}${i%4===1?' tw':''}" style="left:${x}px;top:${y}px;--d:${(i%7)*.6}s" ${on?`data-go="star|${l[q-1]}" aria-label="Star ${q}, lit"`:nx?`data-go="path" aria-label="Star ${q}, today’s"`:`disabled aria-label="Star ${q}"`}><i></i></button>`});
 for(let v=1;v<=12;v++){const q=wkDay(v),i=q-s*30-1;if(i<0||i>29)continue;const [x,y]=g.p[i],[a,b]=(g.st||{})[i]||(()=>{const u=x-395||1,z=y-390,r=Math.hypot(u,z);return [Math.max(70,Math.min(714,x+u/r*58)),y+z/r*58]})();h+=`<i class="mc${n>=q?' on':''}" style="left:${a}px;top:${b}px;--d:${v*.9}s;background-image:url(a/n-cx-${WKX[v-1]}.webp)"></i>`}
 h+=`<i class="mc big${whole?' on':''}" style="left:252px;top:100px;background-image:url(a/n-cx-${SSX[s]}.webp)"></i>${s===2?`<i class="mc big${n>=90?' on':''}" style="left:534px;top:100px;--d:2s;background-image:url(a/n-cx-${WKX[12]}.webp)"></i>`:''}`;
 h+=`<button class="md${whole?' on':''}" data-go="${whole?'chapter|'+s:'ninety'}" aria-label="${f[1]}"><img src="a/n-md-${f[0]}.webp" alt=""></button>`;
 if(lock)h+=`<i class="slk" style="left:${g.lock[0]}px;top:${g.lock[1]}px"></i>`;
 const in30=k,ti=p?esc(p.seasons[s].t):['The first season','The second season','The third season'][s];
 const say=!p?(D.get('pathdraft',null)?'Your path is drawn. Begin it, and light the first star.':'Ninety stars wait to be lit, one for each day you give to yourself.'):done?`Ninety stars. Your ${ORD[sk]||'next'} sky is complete.`:s>cs?`Opens when ${figOf(sk,s-1)[1]} is whole.`:s<cs?'Thirty stars. The constellation is whole.':in30===0&&!td?'Light the first star today.':td?`Star ${in30} of 30 is lit. The next one waits for tomorrow.`:`Star ${in30+1} of 30 waits for you today.`;
 h+=`<div class="mcap"><span class="lc">Season ${['I','II','III'][s]} &nbsp;·&nbsp; ${ti}</span><b>${f[1]}</b><em>${say}</em></div>`;$('.dyn',e).innerHTML=h;
 $('.nv',M).innerHTML=`<button class="mv" data-a="mapturn" data-v="-1"${s?'':' disabled'} aria-label="The season before">${V9('<path d="M14.500 5l-6.500 7l6.500 7"/>')}</button><button class="mv r" data-a="mapturn" data-v="1"${s<2?'':' disabled'} aria-label="The next season">${V9('<path d="M9.500 5l6.500 7l-6.500 7"/>')}</button>`;if(cur==='cosmos')placeAhead()}
/* the other two places are fetched quietly, so that turning to them never shows an empty window */
let plOnce=0;const placeAhead=()=>{if(plOnce)return;plOnce=1;setTimeout(()=>PLACE.forEach(P=>P.o.forEach(l=>{if(l!=='mist')new Image().src=`a/n-s-${P.k}-${l}.webp`})),1200)};
function cosmos5(){const pt=D.portrait(),dc=D.doneCh().length,p=myPath(),n=litN(),done=n>=90,got=Object.keys(earned()).length,nm=pt?pt.title:dc?'Ready to Be Drawn':'Yet to Be Drawn';
 $('#c-in').innerHTML=`<span class="lc">My Soul Portrait</span><b style="font-size:${Math.min(50,Math.round(50*22/Math.max(22,nm.length)))}px">${esc(nm)}</b>`;skyMap();
 const DR=[['pt','n-w-portrait','Soul Portrait','','data-a="mir"'],['bl','n-w-blue','My Blueprint','','data-go="blueprint"'],['cx','n-w-cx','My Crystals','','data-go="crystals"']];
 $('#c-dr').innerHTML=DR.map(([k,a,t,s,at])=>`<button class="cd" ${at}><i class="a" style="background-image:url(a/${a}.webp)"></i><i class="p"></i><b>${t}</b>${s}</button>`).join('');
 const g=$('#c-go'),set=(l,at)=>{g.removeAttribute('data-go');g.removeAttribute('data-a');g.setAttribute(at[0],at[1]);g.innerHTML=l+GT};
 done?set('Draw My Next Sky',['data-go','path']):p?(litToday()?set('Today’s Card',['data-go','path']):set('Open Today’s Card',['data-go','path'])):D.get('pathdraft',null)?set('Begin My Path',['data-go','path']):pt||dc||D.get('focus',[]).some(f=>f&&f.t)?set('Draw My Path',['data-go','path']):set('Begin My Portrait',['data-a','iccont'])}
/* the week on Today: seven stars and the crystal they bring */
function weekStars(){const n=litN(),td=litToday(),w=Math.min(13,Math.floor((td?n-1:n)/7)+1),a=(w-1)*7,len=wkDay(w)-a;return `<span class="ws">${Array.from({length:len},(_,i)=>`<i class="${a+i<n?'on':a+i===n&&!td?'nx':''}"></i>`).join('')}<i class="x${n>=wkDay(w)?' on':''}" style="background-image:url(a/n-cx-${WKX[w-1]}.webp)"></i></span>`}
const weekSay=()=>{const n=litN(),td=litToday(),w=Math.min(13,Math.floor((td?n-1:n)/7)+1),left=wkDay(w)-n;return left>0?`${left} ${left===1?'star':'stars'} to ${CX[WKX[w-1]][0]}`:CX[WKX[w-1]][0]+' is yours'};
/* the first light: four stars before the path */
const ob4=()=>{const f=D.get('focus',[]).some(x=>x&&x.t),b=!!((D.S.profile.birth||{}).date||D.S.profile.sign),q=!!D.chap(0).done,L=[['Your name',1],['Your wishes',f],['Your sky',b],['Ten questions',q]];return `<div class="ob4">${L.map(([t,on])=>`<span class="${on?'on':''}"><i></i>${t}</span>`).join('')}${cxi('clear-quartz',q?'':' off')}</div>`};

/* a season's chapter: what thirty stars showed. Kosmia writes it from the reader's own pages, intentions and practices,
   only when asked; every line can be corrected, and the whole chapter removed */
const chKey=s=>`ch:${myPath().id}:${s}`,chOf=s=>myPath()?D.get(chKey(s),null):null,seasonDone=s=>litN()>=(s+1)*30,lowThe=x=>x.replace(/^The /,'the '),chTitle=s=>`What ${lowThe(figOf(skyN(),s)[1])} Taught You`;
const chStuff=s=>{const l=D.lit().slice(s*30,s*30+30),a=l[0],z=l[l.length-1];return {pages:D.may('pages')?D.pages().filter(x=>x.day>=a&&x.day<=z&&x.text.length>30).slice(0,60).map(x=>({day:x.day,text:x.text})):[],intentions:[...new Set(l.map(k=>D.day(k).int).filter(Boolean))].slice(0,30),practices:[...new Set(l.flatMap(k=>prsOf(D.day(k))))].slice(0,30)}};
const chNotes=()=>[0,1,2].map(chOf).filter(Boolean).map(c=>'A finished season of their path showed: '+[c.found,c.practised,c.open].filter(Boolean).join(' ')+(c.corr?' Their correction of it: '+c.corr:''));
const chLinks=()=>[0,1,2].filter(seasonDone).map(i=>ln(chTitle(i),chOf(i)?'Your chapter of this season.':'Ready to be written, when you ask.',{k:'Chapter '+['I','II','III'][i],go:'chapter|'+i})).join('');
W.chapter=s=>{s=+s||0;const p=myPath(),sk=skyN(),f=figOf(sk,s),o={cur:4,t:chTitle(s),s:`Your ${ORD[sk]||'next'} sky &nbsp;·&nbsp; Chapter ${['I','II','III'][s]}`};if(!p)return Object.assign(o,{t:'A Chapter',s:'',b:note('There is no path yet.')});
 const md=`<div class="skm one"><img src="a/n-md-${f[0]}.webp" alt=""></div>`,c=chOf(s),left=(s+1)*30-litN();
 if(!seasonDone(s))return Object.assign(o,{t:f[1],b:`${md}${note(`This chapter is written when ${lowThe(f[1])} is whole. ${left} ${left===1?'star':'stars'} to go.`)}<div style="height:22px"></div>${rd('When the thirtieth star is lit, Kosmia can read what you wrote, carried and practised in this season, and write back what it showed. Only if you ask, and you can correct every line.')}`});
 if(V.busy['ch'+s])return Object.assign(o,{b:md+wait('Kosmia is reading this season.')});
 if(!c)return Object.assign(o,{b:`${md}${note(`Thirty stars under ${lowThe(f[1])}. The season of ${esc(p.seasons[s].t)} is whole.`)}${sh('Your chapter')}${rd('Kosmia can read what you wrote, carried and practised in these thirty days, and write back what it sees: what you found, what you began, and what is still open. Nothing is written until you ask.')}<div style="height:26px"></div>${sw('Let Kosmia read my past pages','Without it, the chapter is written from your intentions and practices alone. The same switch lives in your Profile.',D.may('pages'),'allow','pages')}${acts(bt('Write my chapter',{a:'mkch',v:s}))}`});
 return Object.assign(o,{b:`${md}${[['What you found',c.found],['What you began to practise',c.practised],['What is still open',c.open],['What comes next',c.next]].filter(x=>x[1]).map(([h,t],i)=>sh(h,'',i?'':'margin-top:0')+paras(t)).join('')}${g2}<div class="gap"></div>
 ${wh('','Does this resonate?',`<div class="pills" style="margin:18px 0 0">${['Yes','Partly','Not really'].map(x=>`<button class="pn pill${c.fb===x?' on':''}" data-a="chfb" data-v="${s}.${x}">${x}</button>`).join('')}</div>`)}
 ${V.w.chc?sh('Correct Kosmia')+ta('chc'+s,'What did it get wrong, or miss?',150,c.corr)+acts(bt('Keep my correction',{a:'keepchc',v:s})):''}${lk(V.w.chc?null:[c.corr?'My correction':'Correct this',{a:'why',v:'chc'}],['Write it again',{a:'mkch',v:s}],[V.w.chd?'Tap again to remove it':'Remove this chapter',{a:'delch',v:s}])}
 ${mini('Written by Kosmia from your own words, on '+D.say(c.at,{day:'numeric',month:'long'})+'. A reflection, never a diagnosis. It becomes part of your next Soul Portrait.')}`})};
/* the garden of crystals: the same eighteen stones in the same order, in four places one walks between. Every garden has the same arches,
   so a stone, its pedestal and its words are placed by the same measure; whether it is hidden, near or found is decided only by earned() */
const CHX=[{t:'The Beginning',k:CXO.slice(0,2),y:[1345,1345]},...[0,1,2].map(s=>({t:FIG[s][1],s,ss:SSX[s],k:s<2?WKX.slice(s*4,s*4+4):WKX.slice(8),y:[[974,1337],[988,1352],[988,1352]][s]}))];
const cxCh=k=>Math.max(0,CHX.findIndex(c=>c.ss===k||c.k.includes(k)));
/* where the reader stands now */
const cxHere=()=>{const e=earned(),n=litN();return !e['clear-quartz']&&!n?0:!myPath()?(e.labradorite?1:0):n>=90?3:CHX.findIndex(c=>c.k.includes(WKX[Math.min(13,Math.floor(n/7)+1)-1]))};
/* the stone that is nearest, and what is truly left; it changes how the pedestal is lit, never when a stone is earned */
const cxNear=k=>{const n=litN(),w=WKX.indexOf(k),s=SSX.indexOf(k),st=x=>`${x} ${x===1?'star':'stars'} to go`;
 if(k==='clear-quartz'){const a=D.answered?D.answered(0):0;return a?`${a} of 10 answers`:''}
 if(k==='labradorite')return D.doneCh().length>=5?'Ready to be drawn':'';
 if(!myPath())return '';if(w>=0)return n>=w*7&&n<wkDay(w+1)?st(wkDay(w+1)-n):'';const l=(s+1)*30-n;return s>=0&&l>0&&l<=7?st(l):''};
const cxCell=(k,x,y,e,big,nw)=>{const c=CX[k],on=!!e[k],near=on?'':cxNear(k),s=SSX.indexOf(k),nm=on?c[0]:'Still hidden',sub=on?c[1]+(e[k].length>1?` · ${e[k].length} times`:''):hintOf(k),al=on?`${c[0]}, ${c[1]}. Read what it keeps`:`A stone still hidden. ${sub}${near?', '+near:''}`;
 return `<${on?'button data-a="cxopen" data-v="'+k+'"':'div role="img"'} class="gc${on?' on':near?' gnr':' ghd'}${s>=0?' gsea sn'+(s+1):''}${big?' gbg':''}${nw?' gnw':''}" data-k="${k}" style="left:${x}px;bottom:${1440-y}px" aria-label="${esc(al)}">${on?'<i class="gl"></i>':'<i class="gdk"></i>'}${near||nw?'<i class="gha"></i>':''}<i class="gpe" style="background-image:url(a/g-ped${s>=0?s+1:''}.webp)"></i><span class="ge">${on?`<i class="gsh"></i><i class="gim" style="background-image:url(a/g-cx-${k}.webp)"></i><i class="gfl" style="-webkit-mask-image:url(a/g-cx-${k}.webp);mask-image:url(a/g-cx-${k}.webp)"></i>`:`<i class="gim" style="background-image:url(a/g-sx-${k}.webp)"></i>`}</span>${on?'':'<i class="gmi"></i>'}${near?`<span class="glf">${near}</span>`:''}<span class="gpl"><b${nm.length>14?' class="s"':''}>${nm}</b><em${on&&sub.length>21?' style="font-size:21px"':''}>${sub}</em></span></${on?'button':'div'}>`};
const cxSeen=e=>{const now=Object.keys(e),old=D.get('cxseen',null);if(!old){D.set('cxseen',now);return []}return now.filter(k=>!old.includes(k))};
W.crystals=()=>{const e=earned(),n=Object.keys(e).length,nw=V.cxnew||(V.cxnew=cxSeen(e)),p=myPath(),X3=[207,480,752];
 const sec=CHX.map((c,i)=>{const cs=i?[[c.k[0],0,0],[c.ss,1,0],[c.k[1],2,0],[c.k[2],0,1],...(c.k[4]?[[c.k[3],1,1],[c.k[4],2,1]]:[[c.k[3],2,1]])]:[[c.k[0],0,0],[c.k[1],2,0]];
  const sub=i?`Season ${['I','II','III'][c.s]} &nbsp;·&nbsp; ${p&&p.seasons&&p.seasons[c.s]?esc(p.seasons[c.s].t):['The first thirty stars','The second thirty stars','The third thirty stars'][c.s]}`:n<18?'Eighteen stones in all. A whole sky brings every one of them.':'All eighteen are yours. In your next sky, each one can be earned again.';
  return `<section class="g${i}" aria-label="${c.t}"><div class="gw"><i class="bg" style="background-image:url(a/g-b${i}.webp)"></i>${cs.map(([k,x,r])=>cxCell(k,X3[x],c.y[r],e,!i,nw.includes(k))).join('')}</div><div class="gf"><i style="background-image:url(a/g-f${i}l.webp)"></i><i class="r" style="background-image:url(a/g-f${i}r.webp)"></i></div><header><h2>${c.t}</h2><p${i?'':' class="s"'}>${sub}</p></header></section>`}).join('');
 return {cur:4,pg:'cx',t:'My Crystals',s:`${n} of 18 collected`,b:`${note(n?'Each one marks something you did. Tap a stone to read what it keeps.':'Every seven stars bring a stone, and every season a rarer one. The first comes with your first ten answers.')}<div class="gx"><div class="gr" tabindex="0" role="group" aria-label="Four gardens. The left and right arrow keys move between them.">${sec}</div><i class="tn t"></i><i class="tn l"></i><i class="tn r"></i><button class="ga" data-a="cxg" data-v="-1" aria-label="The garden before">${GT}</button><button class="ga r" data-a="cxg" data-v="1" aria-label="The next garden">${GT}</button><span class="gdt" aria-hidden="true">${CHX.map(()=>'<i></i>').join('')}</span></div>`}};
const cxStill=()=>st.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches;
W.crystals.drawn=()=>{const b=$('.body',sheet),r=$('.gr',b),S=$$('section',r),dt=$$('.gdt i',b),B=$$('.ga',b);b.classList.add('still');$('.gx',b).classList.toggle('tall',r.clientHeight>1240);if(V.cxp==null)V.cxp=(V.cxnew||[]).length?Math.max(...V.cxnew.map(cxCh)):Math.max(0,cxHere());
 const look=()=>{const w=r.clientWidth,x=r.scrollLeft/w,i=Math.max(0,Math.min(3,Math.round(x)));S.forEach((e,j)=>{const q=Math.max(-1,Math.min(1,j-x));e.style.setProperty('--q',q.toFixed(3))});if(i!==V.cxi||!S[i].classList.contains('gcr')){V.cxi=V.cxp=i;S.forEach((e,j)=>{e.classList.toggle('gcr',j===i);e.inert=j!==i});dt.forEach((e,j)=>e.classList.toggle('on',j===i));$('.gx',b).classList.toggle('g3',i===3);B[0].disabled=!i;B[1].disabled=i===3}};
 r.scrollLeft=V.cxp*r.clientWidth;V.cxi=-1;look();r.addEventListener('scroll',look,{passive:true});
 V.cxgo=i=>r.scrollTo({left:Math.max(0,Math.min(3,i))*r.clientWidth,behavior:cxStill()?'auto':'smooth'});
 r.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(d){e.preventDefault();V.cxgo(V.cxi+d)}});
 const c=S[V.cxp];if(V.cxin){V.cxin=0;if(!cxStill()){c.classList.add('gwk');$$('.gc.on',c).forEach((g,i)=>g.style.setProperty('--i',i));setTimeout(()=>c.classList.remove('gwk'),2200)}}
 if(V.cxb){const g=$(`.gc[data-k="${V.cxb}"]`,r);V.cxb=null;if(g&&!cxStill()){g.classList.add('gdn');setTimeout(()=>g.classList.remove('gdn'),700)}}
 /* a new stone is greeted once, when its garden is first seen */
 if((V.cxnew||[]).length){D.set('cxseen',Object.keys(earned()));setTimeout(()=>{V.cxnew=[]},2600)}};
const carried=k=>{const l=myPath()?D.lit():[],w=WKX.indexOf(k),s=SSX.indexOf(k),r=w>=0?l.slice(w*7,wkDay(w+1)):s>=0?l.slice(s*30,s*30+30):[];return [...new Set(r.map(d=>D.day(d).int).filter(Boolean))].slice(-2)};
W.crystal=k=>{const c=CX[k],e=earned()[k]||[],m=e.length?carried(k):[],i=cxCh(k);return {cur:4,pg:'cxd',t:c[0],s:c[1],b:`<div class="gl1 d${i}"><i class="or" style="background-image:url(a/g-d${i}.webp)"></i><i class="gim" style="background-image:url(a/g-${e.length?'c':'s'}x-${k}.webp)"></i></div><p class="gq">${c[2]}</p>${m.length?sh('What you carried while you earned it')+m.map(t=>rd('“'+esc(t)+'”')).join(''):''}${sh('How it came to you')}${e.map(x=>`<p class="gh"><i></i>${esc(x)}</p>`).join('')||rd('It is still hidden.')}`}};
W.star=k=>{
 const l=myPath()?D.lit():[],n=l.indexOf(k)+1,d=D.day(k),pr=prsOf(d),pg=D.dayPage(k),tx=pg&&pg.body.trim();
 return {cur:4,t:n?'Star '+n:'A Star',s:dd(k),b:`${pr.length?sh('What you practised','','margin-top:0')+pr.map(t=>ln(esc(t),'')).join(''):''}${d.int?sh('What you carried','',pr.length?'':'margin-top:0')+rd('“'+esc(d.int)+'”'):''}${tx?sh('From your page')+rd(esc(cut(tx,260))):''}${lk([tx?'Open this day in my Journal':'Open this day',{a:'starday',v:k}])}`}};
/* after ninety: the sky is kept, the portrait is drawn again from who you are now, and another sky begins */
const skyRow=(x,i)=>`<div class="pn skr"><span>${[0,1,2].map(s=>`<img src="a/n-md-${figOf(i,s)[0]}.webp" alt="">`).join('')}</span><b>Your ${ORD[i]||'next'} sky</b><em>${D.say(x.start,{day:'numeric',month:'long'})} to ${D.say(x.end,{day:'numeric',month:'long',year:'numeric'})} · ${(x.t||[]).map(esc).join(', ')}</em></div>`;
const skyEnd=p=>{const l=D.lit(p),sk=skyN(),pgs=D.pages().filter(x=>x.day>=l[0]&&x.day<=l[l.length-1]).length,prs=new Set(l.flatMap(k=>prsOf(D.day(k)))).size,nx=[0,1,2].map(s=>figOf(sk+1,s)[1]);
 return `<div class="skm">${[0,1,2].map(s=>`<img src="a/n-md-${figOf(sk,s)[0]}.webp" alt="">`).join('')}</div>${note(`Ninety stars, from ${D.say(l[0],{day:'numeric',month:'long'})} to ${D.say(l[l.length-1],{day:'numeric',month:'long'})}. This sky is yours to keep.`)}
 ${sh('What it holds')}${ln('Ninety days of practice',`${prs} different practices explored.`)}${ln(pgs===1?'One page written':pgs+' pages written','Every one is still in your Journal.')}${ln('Three constellations',p.seasons.map(s=>esc(s.t)).join(', ')+'.')}${ln('Eighteen crystals','The whole cabinet.',{go:'crystals'})}
 ${sh('Its three chapters')}${chLinks()}
 ${sh('What comes next')}${rd('You are not who you were ninety days ago. Let your Soul Portrait be drawn again from who you are now, and then draw a new sky from it: three new seasons, under '+nx.slice(0,2).join(', ')+' and '+nx[2]+'.')}${rd('Your crystals stay, and each can be earned again. Your finished sky is kept in What Lies Behind Me.')}
 ${acts(bt('My Soul Portrait',{go:'portrait'},'t'),bt('Draw my next sky',{a:'mkpath'}))}`};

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
 <button id="c-in" data-a="mir"></button>
 <div id="map"></div>
 <div id="c-dr"></div>
 <button class="bp dk" id="c-go"></button>
</section>
<div id="logo"><i class="s"></i><b>KOSMIA</b><i></i></div>
<button id="me" data-go="preferences" aria-label="Profile and settings">${V9('<circle cx="12" cy="9" r="3.7"/><path d="M4.800 20c.6-4 3.500-6 7.200-6s6.600 2 7.200 6"/>')}</button>
<div id="sheet" class="win" role="dialog" aria-hidden="true"><i class="sh-nt"></i><div class="sh-bg"></div><i class="sh-land"></i><i class="sh-bo"></i><div class="sh-head"><button class="sh-b"></button><button class="sh-x">Close${XI}</button><h1></h1><p class="sub"></p></div><div class="body"></div><div class="dock"></div></div>
<div id="cer" role="dialog" aria-live="polite"></div><div id="lit" aria-live="polite"></div>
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
function today5(){const d=D.day(),dn=d.done||{},p=D.path(),live=D.live(),pt=D.portrait(),pg=D.dayPage(),wr=!!(pg&&pg.body.trim()),sg=D.sunSign(),pr=D.practice(),nd=D.doneCh().length,hid=live&&!dn.practice&&!d.open;
 const say={perspective:dn.perspective?'Read this morning.':persp().t,intention:d.int?'“'+d.int+'”':'Choose the direction of your day.',horoscope:dn.horoscope?'Read this morning.':sg?'For '+cap(sg)+', from today’s sky.':'Choose your sign.',reflect:wr?'Written. Add to it if you like.':d.int?'You chose: “'+d.int+'”':'Close the day in your own words.',closing:dn.closing?'The day is closed.':'A few words to end the day.',unwind:dn.unwind?'Done for tonight.':'A few quiet minutes before sleep.'};
 const ok={perspective:dn.perspective,intention:!!d.int,horoscope:dn.horoscope,reflect:wr,closing:dn.closing,unwind:dn.unwind};
 for(const m in ROWS)ROWS[m].forEach(([k,,t])=>{const e=$(`.nc[data-k="${k}"]`);e.classList.toggle('ok',!!ok[k]);e.innerHTML=`<h2>${t}</h2><span class="dvs"><i></i></span><p${say[k].length>74?' style="font-size:27px"':''}>${esc(say[k])}</p>${ok[k]?TK:AR}`});
 T.ok=ok;
 const P=(at,l,b,e,w)=>`<button class="t-path" ${at}><span class="lc">${l}</span><b>${b}</b><em>${e}</em>${w!=null?`<span class="vn"><i style="width:${w}%"></i></span>`:''}${AR}</button>`;
 $('#t-path').innerHTML=(live?P('data-a="tosky"','My Path',`Day ${D.pathDay()} of 90`,weekStars()+weekSay())
  :myPath()&&litN()>=90?P('data-go="path"','My Path','Your Sky Is Complete','Ninety stars. Draw the next one when you are ready.')
  :pt?P('data-go="path"','My Path','Ninety Days','Three seasons, drawn from your Soul Portrait.<br>Begin when you like.')
  :nd?P('data-go="portrait"','My Soul Portrait','Ready to Be Drawn',`${nd} of 5 parts answered. Draw it, or go on.`,nd*20)
  :P('data-a="iccont"','My Soul Portrait',Object.keys(D.ans()).length?'Continue Your Portrait':'Begin Your Portrait','The questions that make Kosmia yours. Ten to begin.'))
  +`<button class="t-step${pr.t.length>24?' lg':''}" data-go="practice"><span class="lc">${live?'Today’s card':'Today’s practice'}${dn.practice?' · complete':''}</span><b>${hid?'Waiting to Be Opened':esc(pr.t)}</b>${hid?'<em>One small thing for today.</em>':pr.sub?`<em>${esc(pr.sub)}</em>`:''}${live&&dn.practice?TK:AR}</button>`}
function paint(){const k=D.today(),pt=D.portrait(),dc=D.doneCh().length;
 $('.t-date').textContent=D.say(k,{day:'numeric',month:'long'});today5();
 {const r=D.practice(),dn=prsOf(D.day()).includes(r.t),e=$('#p-rec'),x=X.PRAC.find(y=>y.id===r.id);const hid=D.live()&&!D.day().open&&!dn;e.dataset.go=D.live()?'path':x?'pd|'+x.id:'practice';
  e.innerHTML=`<span class="h lc"><i></i>${dn?'Complete for today':D.live()?'Today on your path':'Recommended for you'}<i></i></span><b>${hid?'Today’s Card':esc(r.t)}</b><span class="m lc">${hid?'Day '+D.pathDay():x?(x.m?x.m+' min':esc(x.k))+' · '+areaN(x):r.wk?'This week’s invitation':'For today'}</span><em>${esc(hid?'It waits for you to open it.':dn?'Write about it, or find another above.':r.sub||r.why||'The one you chose for today.')}</em><i class="pbt">${V9('<path d="M7 4.500v15l13-7.500z"/>')}</i>`}
 cosmos5();gameCheck();
 const pf=D.get('prefs',{});st.classList.toggle('rm',!!pf.rm);st.classList.toggle('big',!!pf.big)}
const did=k=>{D.did(k);paint()};

/* ---------- Journal: the living book ---------- */
const J={tab:0,mode:'free',writing:false,draft:'',read:null,edit:null,flt:'All',sav:'',dk:null,m:''};
const DR=()=>'kosmia.n5.draft:'+((C.user&&C.user.id)||'device');
const pg=$('#pg'),sJ=$('#s-journal'),orn='<div class="orn"></div>';
const askQ=()=>{const d=D.get('daily',null);return d&&d.day===D.today()&&d.question?d.question:X.ASK[Math.abs(D.dn(D.today()))%X.ASK.length]};
const pageQ=()=>{const p=D.dayPage();return p&&(p.data||{}).q||askQ()};
function loadDraft(){let o=null;try{o=JSON.parse(localStorage.getItem(DR())||'null')}catch(_){}const p=D.dayPage();
 if(o&&o.t&&o.day!==D.today()){const y=D.dayPage(o.day);if(!y||y.body!==o.t)D.writeDay(o.day,o.t);o=null;try{localStorage.removeItem(DR())}catch(_){}}
 J.day=D.today();J.draft=o?o.t:p?p.body:'';J.base=!p?'':o&&o.t!==p.body?o.b||'':p.body}
const saveDraft=()=>{try{localStorage.setItem(DR(),JSON.stringify({day:J.day,t:J.draft,b:J.base||''}))}catch(_){}};
let jT=0;/* if the page grew elsewhere (another phone, the present Kosmia) since this draft began, both texts are kept */
function commit(){clearTimeout(jT);const p=D.dayPage(J.day),B=J.base||'';let t=J.draft;if(p&&p.body!==B&&p.body!==t){t=t===B||!t.trim()?p.body:p.body.replace(/\s+$/,'')+'\n\n'+(B&&t.startsWith(B)?t.slice(B.length):t).trim();J.draft=t;const e=$('#ta');if(e)e.value=t}J.base=t;if((p?p.body:'')===t)return Promise.resolve(true);if(!t.trim()){if(p)D.dropPage(p.id);try{localStorage.removeItem(DR())}catch(_){}return Promise.resolve(true)}
 return D.writeDay(J.day,t,J.mode==='guided'?{q:pageQ()}:J.mode==='about'&&J.about?{q:J.about}:{}).then(r=>{if(r.ok&&J.draft===t)try{localStorage.removeItem(DR())}catch(_){}did('reflect');return r.ok})}
const KND={reflection:'',synchronicity:'Synchronicity',intention:'Intention',gratitude:'Gratitude',whisper:'Whisper'};
/* what was kept from a reading, a dream, a whisper or a conversation, each with the day it belongs to */
const keptOf=()=>{const o=[];D.S.fortunes.filter(f=>f.saved).forEach(f=>o.push(['Readings','Whisper',f.day,'“'+D.whisper(f.day).msg+'”','item|w:'+f.day]));
 D.S.bookmarks.forEach(b=>{if(!LBL[b.kind])return;o.push([b.kind==='dream'?'Dreams':'Readings',LBL[b.kind],(b.data||{}).day||(b.at||'').slice(0,10),bmTitle(b),'item|b:'+b.id])});
 D.S.readings.forEach(r=>o.push(['Readings','Tarot',r.day,r.question||'A tarot reading','item|t:'+r.id]));return o};
/* every day that holds something: its pages, what was kept, the intention carried and the practices explored */
const days=()=>{const M={},at=k=>M[k]||(M[k]={k,pages:[],kept:[],d:D.day(k)});D.pages().forEach(p=>at(p.day).pages.push(p));keptOf().forEach(x=>{if(/^\d{4}-\d\d-\d\d$/.test(x[2]||''))at(x[2]).kept.push(x)});
 Object.keys(D.S.D).forEach(k=>{if(!k.startsWith('day:'))return;const d=D.get(k,null);if(d&&(d.int||prsOf(d).length||d.card))at(k.slice(4))});return Object.values(M).sort((a,b)=>a.k<b.k?1:-1)};
const dayOk=(x,f)=>f==='All'||(f==='Pages'?x.pages.length>0:f==='Practices'?prsOf(x.d).length>0:x.kept.some(y=>y[0]===f));
const cut=(t,n)=>t.length>n?t.slice(0,n-2).replace(/\s\S*$/,'')+'…':t;
const dayRow=x=>{const p=x.pages[0],pr=prsOf(x.d),bits=[x.pages.length>1?x.pages.length+' pages':'',pr.length?(pr.length===1?'1 practice':pr.length+' practices'):'',x.kept.length?x.kept.length+' kept':''].filter(Boolean).join(' · '),
 e=p?(p.title?p.title+'. ':'')+p.text:x.d.int?'I carried: “'+x.d.int+'”':pr.length?'Explored: '+pr.join(', '):x.kept.length?x.kept[0][1]+': '+x.kept[0][3]:'';
 return `<button data-day="${x.k}"><span class="k">${x.k===D.today()?'Today':D.say(x.k,{weekday:'short',day:'numeric',month:'long',year:x.k.slice(0,4)===D.today().slice(0,4)?undefined:'numeric'})}${bits?' &nbsp;·&nbsp; '+bits:''}</span><span class="e">${esc(cut(e.replace(/\s+/g,' '),76))}</span></button>`};
const dd=k=>D.say(k,{weekday:'long',day:'numeric',month:'long',year:k.slice(0,4)===D.today().slice(0,4)?undefined:'numeric'});
/* what the day already holds, shown at the top of its page */
const carry=()=>{const d=D.day(),pr=prsOf(d);return d.int||pr.length?`<p class="ji">${d.int?'Today I carry: “'+esc(d.int)+'”':''}${d.int&&pr.length?'<br>':''}${pr.length?'Explored: '+pr.map(esc).join(' · '):''}</p>`:''};
function jr(){let h='';const t=D.today(),day=D.say(t,{day:'numeric',month:'long'}),Q=J.mode=='about'&&J.about?J.about:J.mode=='free'?'What is on your mind today?':pageQ(),qs=Q.length>75?' style="font-size:36px"':'';
 if(J.tab==0&&J.writing)h=`<p class="sm">${day}</p>${orn}<p class="q" style="font-size:${Q.length>75?33:40}px">${esc(Q)}</p><textarea id="ta" placeholder="Begin here…" aria-label="Today’s page">${esc(J.draft)}</textarea><div class="wbar"><button class="tx" data-j="close">Close</button><button class="pb" data-j="save">Save</button></div><p class="svd">${STAR}<span>Saved to today’s page</span></p>`;
 else if(J.tab==0){const w=J.draft.trim(),gd=J.mode!='free',F=V9('<path d="M20 4C12 4.500 7 9 6 17M6 17c4 .5 8-1 10-4.500c-1.500.3-2.500.2-3.500-.2c3-.3 5-1.500 6-3.500M4.500 20.500L6 17"/>'),N=V9('<path d="M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500zM14 6.500l3.500 3.500"/>');
  h=`<h2>${day}</h2>${orn}<div class="jph"></div><p class="q"${Q.length>75?' style="font-size:35px"':Q.length>44?' style="font-size:41px"':''}>${esc(Q)}</p>${carry()||(gd?'':'<p class="q2">A space to reflect, explore and be honest with yourself.</p>')}<div class="lines">${esc(J.draft)}</div><div class="jbt">${w?`<button class="bp iv" data-go="closing" style="left:0;width:338px">Closing reflection</button>`:`<button class="bp iv" data-j="${gd?'free':'guided'}" style="left:0;width:338px">${F}${gd?'Free writing':'Guided reflection'}</button>`}<button class="bp gd" data-j="write" style="right:0;width:372px">${N}${w?'Continue':'Begin writing'}</button></div>`}
 else if(J.edit!=null){const x=J.read==='new'?{day:J.dk}:D.pages().find(y=>y.id===J.read);if(!x){J.edit=null;J.read=null;return jr()}
  h=`<p class="sm">${dd(x.day)}</p>${orn}<textarea id="tae" aria-label="This page" placeholder="Begin here…">${esc(J.edit)}</textarea><div class="wbar"><button class="tx" data-j="ecl">Close</button><button class="pb" data-j="esv">Save</button>${J.read==='new'?'':`<button class="tx" data-j="edl">${J.del?'Tap again':'Delete'}</button>`}</div>`}
 else if(J.dk){const L=days(),x=L.find(y=>y.k===J.dk)||{k:J.dk,pages:[],kept:[],d:D.day(J.dk)},d=x.d,pr=prsOf(d),cd=d.card&&card(d.card.id).name,lb=s=>`<p class="lab dl">${s}</p>`,none=!x.pages.length&&!x.kept.length&&!d.int&&!pr.length&&!cd;
  h=`<div class="pnav"><button data-j="list">‹ ${J.tab==2?'Calendar':'My Days'}</button><button data-j="older"${L.some(y=>y.k<x.k)?'':' disabled'}>Earlier ›</button></div><p class="sm" style="margin-top:0">${x.k===t?'Today':dd(x.k)}</p>${orn}<div class="rdt">${none?`<p class="q" style="margin-top:34px;font-size:38px;text-align:center">${x.k===t?'Today is still open.':'Nothing was kept on this day.'}</p>`:''}
  ${d.int?lb('Intention')+`<p>“${esc(d.int)}”${d.rev?`<br><i>${esc(d.rev)}</i>`:''}</p>`:''}${pr.length?lb(pr.length>1?'Practices explored':'Practice explored')+`<p>${pr.map(esc).join('<br>')}</p>`:''}${cd?lb('Card of the day')+`<p>${esc(cd)}${d.card.rv?', reversed':''}</p>`:''}
  ${x.pages.map(y=>`<p class="lab dl">${esc(y.mood||KND[y.kind]||'Page')}${y.kind!=='whisper'?`<button data-j="edit" data-id="${esc(y.id)}">Edit</button>`:''}</p><p>${y.title?`<b>${esc(y.title)}</b><br>`:''}${esc(y.text).replace(/\n/g,'<br>')}</p>${y.j&&y.j.data&&y.j.data.k?lb('Kosmia reflected')+`<p><i>${esc(y.j.data.k.reflect)}</i></p>`:''}`).join('')}
  ${x.kept.length?lb('Kept this day')+x.kept.map(([c,kd,_,tt,go])=>`<button class="kp" data-go="${esc(go)}"><span class="k">${kd}</span><span class="e">${esc(cut(tt,92))}</span></button>`).join(''):''}</div>
  <div class="pnav"><button data-j="newer"${L.some(y=>y.k>x.k)?'':' disabled'}>‹ Later</button>${x.k===t?`<button data-j="totoday">Today’s page</button>`:x.k<t&&!D.dayPage(x.k)?`<button data-j="addn">Add a note</button>`:'<span style="min-width:150px"></span>'}</div>`}
 else if(J.tab==1){const L=days().filter(x=>dayOk(x,J.flt));h=`<p class="sm">Your days, as you lived them</p><div class="flt">${['All','Pages','Practices','Readings','Dreams'].map(f=>`<button data-flt="${f}"${f==J.flt?' class="on"':''}><span>${f}</span></button>`).join('')}</div><div class="lst">${L.slice(0,300).map(dayRow).join('')||`<p class="q" style="margin-top:40px;font-size:38px;text-align:center">${J.flt=='All'?'Your first day is waiting.':'Nothing of this kind yet.'}</p>`}</div>`}
 else{const m=J.m||t.slice(0,7),[y,mo]=m.split('-').map(Number),n=new Date(Date.UTC(y,mo,0)).getUTCDate(),o=(new Date(Date.UTC(y,mo-1,1)).getUTCDay()+6)%7,has=new Set(days().map(x=>x.k));
  h=`<div class="mh"><button data-j="mprev" aria-label="Previous month">‹</button><p>${D.say(m+'-15',{month:'long',year:'numeric'})}</p><button data-j="mnext" aria-label="Next month"${m>=t.slice(0,7)?' disabled':''}>›</button></div><div class="mg">${['M','T','W','T','F','S','S'].map(x=>`<i>${x}</i>`).join('')}${'<span></span>'.repeat(o)}${Array.from({length:n},(_,i)=>{const k=`${m}-${String(i+1).padStart(2,'0')}`;return `<button data-day="${k}"${k===t?' class="td"':''}${k>t?' disabled':''} aria-label="${D.say(k)}${has.has(k)?', something kept':''}">${i+1}${has.has(k)?'<em></em>':''}</button>`}).join('')}</div>`}
 pg.innerHTML=h;pg.classList.toggle('home',J.tab==0&&!J.writing);sJ.classList.toggle('wr',!!J.writing);sJ.dataset.tab=J.tab;placeTabs();$$('.j-tabs button').forEach((b,i)=>b.classList.toggle('on',i==J.tab));
 const a=$('#ta');if(a)a.addEventListener('input',()=>{J.draft=a.value;saveDraft();clearTimeout(jT);jT=setTimeout(commit,4000)});const e=$('#tae');if(e)e.addEventListener('input',()=>{J.edit=e.value})}
/* the tab in front is the wide one; the other two take what is left */
const TABX=[[[62,350],[412,222],[632,220]],[[92,190],[284,310],[648,190]],[[92,208],[302,214],[546,300]]];
const placeTabs=()=>$$('.j-tabs button').forEach((b,i)=>{const [x,w]=TABX[J.tab][i];b.style.left=x+'px';b.style.width=w+'px'});
function turn(fn){const sel=String(getSelection&&getSelection()||'');if(J.writing||J.edit!=null||sel||st.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches){fn();jr();return}
 pg.classList.add('out');setTimeout(()=>{fn();jr();pg.classList.remove('out');pg.classList.add('in');setTimeout(()=>pg.classList.remove('in'),230)},200)}
const step=n=>{if(!J.dk)return;const L=days(),y=n>0?L.find(x=>x.k<J.dk):L.slice().reverse().find(x=>x.k>J.dk);if(y)turn(()=>{J.dk=y.k})};
let px0=null;pg.addEventListener('pointerdown',e=>{px0=J.tab&&J.dk&&J.edit==null?e.clientX:null});
pg.addEventListener('pointerup',e=>{if(px0==null)return;const d=(e.clientX-px0)/scale;px0=null;if(d<-90)step(1);else if(d>90)step(-1)});

/* ---------- the parchment ---------- */
const sheet=$('#sheet'),stack=[];
const win=k=>{const i=k.indexOf('|'),f=W[i<0?k:k.slice(0,i)];return f&&f(i<0?undefined:k.slice(i+1))};
const base=k=>k.split('|')[0];
let shown=null;
function draw(top=true){const k=stack[stack.length-1],P=win(k),ae=document.activeElement,fid=!top&&ae&&ae.dataset&&ae.dataset.f,ss=fid&&ae.type!=='date'&&ae.type!=='time'&&ae.type!=='email'?[ae.selectionStart,ae.selectionEnd]:null;
 $('h1',sheet).innerHTML=P.t;$('h1',sheet).hidden=!P.t;$('.sub',sheet).innerHTML=P.s||'';$('.sub',sheet).hidden=!P.s;sheet.setAttribute('aria-label',(P.t||P.up||'Kosmia').replace(/<[^>]+>|&amp;/g,''));
 const b=$('.sh-b',sheet);b.hidden=stack.length<2||!!P.lock;if(stack.length>1){const o=win(stack[stack.length-2]);b.innerHTML=BI+`<span>${o.t&&o.t.length<20?o.t:'Back'}</span>`}
 $('.sh-x',sheet).hidden=!!P.lock;sheet.classList.toggle('lock',!!P.lock);
 sheet.classList.toggle('night',!!P.night);sheet.classList.toggle('qz',!!P.qz);if(P.pg)sheet.dataset.pg=P.pg;else delete sheet.dataset.pg;if(P.dim!=null){sheet.dataset.dim=P.dim;$('.sh-land',sheet).style.backgroundImage=`url(a/n-p-v${P.dim+1}.webp)`}else delete sheet.dataset.dim;const body=$('.body',sheet),y=body.scrollTop;body.innerHTML=P.b;body.scrollTop=top?0:y;$('.dock',sheet).innerHTML=P.dock||'';$('.dock',sheet).hidden=!P.dock;st.classList.toggle('ko',!!P.lock||base(k)==='oracle');st.classList.toggle('kd',!!P.dock);shown=k;body.classList.remove('still');const dr=W[base(k)].drawn;if(dr)dr();
 $$('textarea[data-f]',body).forEach(grow);if(fid){const e=$(`[data-f="${fid}"]`,body);if(e){e.focus({preventScroll:true});if(ss)try{e.setSelectionRange(...ss)}catch(_){}}}}
const grow=t=>{t.style.height='auto';t.style.height=Math.max(t.scrollHeight,0)+'px'};
const redraw=()=>{if(stack.length)draw(false)},redrawIf=n=>{if(stack.length&&base(stack[stack.length-1])===n)draw(false)};
const hook=k=>{const f=W[base(k)];if(f&&f.on)f.on()};
const locked=()=>sheet.classList.contains('lock')&&stack.length>0;
function openW(k,swap){if(k==='week'||k==='star|today'||(k==='practice'&&D.live()))k='path';if(k==='ic')k='portrait';if(base(k)==='pread'&&!stack.includes(k))V.rp=0;if(k==='path'&&!stack.length)V.step=null;if(k==='crystals'){V.cxp=V.cxnew=V.cxb=null;V.cxin=1}if(k==='portrait'&&!stack.length&&V.sel!=='me')V.sel=null;if(!W[base(k)])return;V.w={};if(!stack.length||base(k)!=='birth')V.places=null;const n=stack.indexOf(k);if(n>=0)stack.length=n;else if(swap)stack.pop();stack.push(k);draw();sheet.style.transform='';sheet.classList.add('open');st.classList.add('so');sheet.setAttribute('aria-hidden','false');hook(k)}
function closeW(all){V.w={};V.qedit=null;if(!all&&stack.length>1){stack.pop();draw();return}stack.length=0;sheet.classList.remove('lock');sheet.style.transform='';sheet.classList.remove('open');st.classList.remove('so');sheet.setAttribute('aria-hidden','true');V.b=null;V.places=null;V.hs=null;V.hso=0;st.classList.remove('ko','kd');V.fresh=0;V.ob=0;V.bd='';V.bcons=null;stopAu();if(document.activeElement&&sheet.contains(document.activeElement))document.activeElement.blur();if(cur==='journal'&&!J.writing&&J.edit==null)jr();paint()}
{let y0=null,dy=0;const hd=$('.sh-head',sheet);
 hd.addEventListener('pointerdown',e=>{if(e.target.closest('button')||locked())return;y0=e.clientY;dy=0;sheet.classList.add('drag');hd.setPointerCapture(e.pointerId)});
 hd.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,(e.clientY-y0)/scale);sheet.style.transform=`translateY(${dy}px)`});
 const up=()=>{if(y0==null)return;y0=null;sheet.classList.remove('drag');sheet.style.transform='';if(dy>150)closeW(true)};
 hd.addEventListener('pointerup',up);hd.addEventListener('pointercancel',up)}
sheet.addEventListener('input',e=>{const f=e.target.dataset&&e.target.dataset.f;if(!f)return;V.f[f]=e.target.value;if(e.target.tagName==='TEXTAREA')grow(e.target);
 if(f==='int'){V.int=e.target.value.trim()||null;$$('.opt',sheet).forEach(o=>o.classList.remove('on'))}
 if(f==='find'){V.find=e.target.value;const w=V.find.trim().toLowerCase(),l=found(w);$('#res').innerHTML=needRes(l,w);$$('.pill',sheet).forEach(p=>p.classList.toggle('on',!w&&p.dataset.v===V.need))}
 if(f==='bdate'&&V.b)V.b.date=e.target.value;if(f==='btime'&&V.b)V.b.time=e.target.value});
sheet.addEventListener('submit',e=>{e.preventDefault();const a=e.target.dataset.a;if(A[a])A[a]()});
/* "Write about it" opens today's page with its subject as the question */
function toPage(mode,about){closeW(true);show('journal');J.tab=0;J.dk=null;J.read=null;J.edit=null;if(about){J.mode='about';J.about=about}else J.mode=mode||(J.mode==='about'?'free':J.mode);J.writing=false;jr()}

/* ---------- what each tap does ---------- */
const err=e=>toast(e&&e.status===429?e.message:e&&e.message&&e.status?e.message:'That did not reach Kosmia. Check your connection and try again.');
const need=()=>{if(C.user)return true;toast('Sign in for this.');return false};
const mkWeek=(n,s)=>{const p=D.path(),had=[];for(let i=1;i<n;i++){const w=D.get(`wk:${p.id}:${i}`,null);if(w)w.inv.forEach(x=>had.push(x.t))}const r=(D.week()||{}).review;
 return D.inner({kind:'week',n,season:p.seasons[s].t+': '+p.seasons[s].s,portrait:D.may('answers')?D.portraitText():'',focus:D.get('focus',[]).filter(f=>f&&f.t).map(f=>f.t+(f.s?': '+f.s:'')),done:had,review:[r?`Helped: ${r.help||'-'}. Did not: ${r.not||'-'}.`:'',D.lit().slice(-7).map(k=>D.day(k)).filter(d=>d.felt&&d.pr).map(d=>`“${d.pr.t}” felt ${d.felt.toLowerCase()}.`).join(' ')].filter(Boolean).join(' ')}).then(x=>x.week).catch(()=>null)};
const corr=()=>[0,1,2,3,4].map(c=>D.chap(c).corr).concat((D.portrait()||{}).corr).filter(Boolean).join('\n');
const setInv=(x,s)=>{const w=D.week();w.inv[x].st=s;w.at=w.at||D.today();delete w.soft;D.setWeek(w)};
/* a practice explored is written once on its day, and ticked once on the week when it is one of the invitations */
const explored=p=>{const d=D.day();D.setDay({prs:(d.prs||[]).filter(x=>x.t!==p.t).concat({id:p.id||'',t:p.t})});const w=D.week(),x=w.inv.findIndex(i=>(p.id&&i.id===p.id)||i.t===p.t);if(x>=0&&w.inv[x].st!=='done')setInv(x,'done')};
/* Kassandra is told where she was called from */
const kAt=()=>{const k=stack[stack.length-1];if(k&&base(k)==='oracle')return;const w=k?win(k):null,pn=NAVL[PL.indexOf(cur)];V.kat={section:pn,view:w&&w.t?String(w.t).replace(/<[^>]+>|&[a-z]+;/g,' ').replace(/\s+/g,' ').trim().slice(0,40):'the '+pn+' screen'}};
let au=null;function stopAu(){if(au){au.pause();au=null}V.au=''}
const A={
 close(){closeW(true)},back(){closeW()},lsp(){V.lsp=!V.lsp;paint()},
 mir(){A.iccont()},tome(){V.sel=null;closeW(true);show('cosmos');openW('portrait')},
 bd(v){V.bd=V.bd===v?'':v;redraw();const e=$('#bdx');if(e)$('.body',sheet).scrollTo({top:Math.max(0,e.offsetTop-40),behavior:st.classList.contains('rm')?'auto':'smooth'})},
 daycard(){const ids=DK.map(c=>c.id),r=crypto.getRandomValues(new Uint32Array(2));if(!ids.length)return;D.setDay({card:{id:ids[r[0]%ids.length],rv:r[1]%4===0}});redraw()},
 askabout(v){kAt();if(!V.busy.kas)V.f.kas=v;openW('oracle')},
 obg(v){const g=V.obg||(V.obg=[]),i=g.indexOf(v);if(i>=0)g.splice(i,1);else if(g.length>=3)return toast('Three is enough to begin with. Clear one first.');else g.push(v);redraw()},
 keepobg(){const own=val('obown'),g=(V.obg||[]).slice(),o=D.get('focus',[]);if(own&&!g.includes(own)){if(g.length>=3)return toast('Three is enough to begin with. Clear one first.');g.push(own)}D.set('focus',g.map(t=>o.find(x=>x&&x.t===t)||{t,s:''}));delete V.f.obown;V.obg=null;V.fresh=1;openW('birth',1)},
 obnext(v){if(v==='birth'){V.obg=null;delete V.f.obown;V.fresh=1;openW('birth',1)}else{V.b=null;V.fresh=0;openW('welcome',1)}},
 obend(){closeW(true);show(D.chap(0).done?'cosmos':'today')},
 why(v){V.w[v]=!V.w[v];v==='wy'&&$('.dc.now.open .fc',sheet)?stepIn(1):redraw()},
 to(v){V.err='';openW(v,1)},
 pers(){const p=D.get('prefs',{});D.patch('prefs',{noPersonal:!p.noPersonal});D.set('daily',null);V.noDaily='';redraw();hook(stack[stack.length-1])},
 keepw(){const k=D.today(),f=D.fortune(k);D.turnWhisper(k,!(f&&f.saved));redraw()},unw(k){D.turnWhisper(k,!D.fortune(k).saved);redraw()},
 hsopen(){V.hso=!V.hso;redraw()},hs(v){V.hs=v;V.hso=0;redraw()},hsint(v){V.int=v;V.f.int='';openW('intention')},
 iccont(){if(!D.get('icw',0))return openW('welcome');openW('portrait')},
 pickint(v){V.int=v;V.f.int='';redraw()},
 keepint(){const v=(V.f.int||'').trim()||V.int||D.day().int;if(!v)return toast('Choose one, or write your own.');D.setDay({int:v});V.int=null;delete V.f.int;did('intention');closeW(true);toast('Kept for today')},
 pskip(){const p=D.practice();if(p.wk){const x=D.week().inv.findIndex(i=>i.t===p.t);if(x>=0)setInv(x,'skip')}else D.setDay({pr:null});redraw();toast('Set aside')},
 pdone(){const p=D.practice();explored(p);D.setDay({pr:Object.assign({},p)});did('practice');closeW(true);toast('Explored')},
 topage(v){v==='guided'?toPage('guided'):v?toPage(null,v):toPage()},
 rev(v){V.rev=v;redraw()},keeprev(){D.setDay({rev:V.rev||D.day().rev||'',line:val('rline',D.day().line)});V.rev=null;delete V.f.rline;did('closing');closeW(true);toast('The day is closed')},
 unwound(){did('unwind');toPage('guided')},
 async listen(){if(V.au==='on'){au.pause();V.au='paused';return redraw()}if(V.au==='paused'&&au){au.play();V.au='on';return redraw()}if(V.au==='load'||!need())return;
  const a=au=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=');a.play().catch(()=>{});V.au='load';redraw();
  try{const u=tonight(),b=await C.speak((u.t+'. ... '+u.how.join(' ... ... ')).slice(0,1450));if(au!==a)return;a.src=URL.createObjectURL(b);a.onended=()=>{if(au===a){stopAu();redrawIf('unwind')}};
   try{await a.play();V.au='on'}catch(e){V.au='paused';toast('Ready. Tap Listen once more.')}}catch(e){if(au===a)stopAu();err(e)}redrawIf('unwind')},
 capfrom(v){V.f.cap=(V.f.cap||'')+(V.f.cap?'\n':'')+v;redraw();const t=$('[data-f="cap"]');t.focus();t.setSelectionRange(9e4,9e4)},
 keepcap(){const t=val('cap');if(!t)return toast('Write a word or two first.');if(J.day!==D.today())loadDraft();J.draft=(J.draft.trim()?J.draft.replace(/\s+$/,'')+'\n\n':'')+(V.capq?V.capq+'\n':'')+`${D.clock(new Date())} · ${t}`;saveDraft();delete V.f.cap;V.capq='';commit();jr();closeW(true);toast('Kept on today’s page')},
 ritwrite(v){V.capq=X.MOONRIT[v].q;openW('capture')},
 async mkpath(){V.busy.path=1;redraw();let d=null;const f=D.get('focus',[]).filter(x=>x&&x.t).map(x=>x.t+(x.s?': '+x.s:''));if(C.user&&(inPt()||f.length))try{d=await D.inner({kind:'path',portrait:D.may('answers')?D.portraitText():'',focus:f});d.ai=1}catch(e){err(e)}
  D.set('pathdraft',d||{seasons:X.SEASONS.map(s=>({a:s.a,t:s.t,s:s.s,why:''}))});V.busy.path=0;redrawIf('path')},
 dropdraft(){D.set('pathdraft',null);redraw()},
 beginpath(){const d=D.get('pathdraft'),p=D.path();if(p&&p.start&&p.status!=='ended')logPath(p);const id=D.uuid().slice(0,8);D.set('path',{id,seasons:d.seasons,start:D.today(),status:'active',off:0,ai:d.ai||0,one:D.today()});if(d.week)D.set(`wk:${id}:1`,{inv:d.week,ai:1,at:D.today()});D.set('pathdraft',null);D.setDay({pr:null,open:0,seen:0,felt:'',done:Object.assign({},D.day().done,{practice:0})});V.step=null;V.sn=null;paint();redraw();toast('Your path begins today')},
 endpath(){if(!V.w.end){V.w.end=1;return redraw()}const p=D.path();logPath(p);D.set('path',Object.assign({},p,{status:'ended',endedOn:D.today()}));V.w={};paint();redraw()},
 keepwr(){const w=D.week(),r=w.review||{};w.review={help:val('wh',r.help),not:val('wn',r.not)};w.at=w.at||D.today();delete w.soft;D.setWeek(w);delete V.f.wh;delete V.f.wn;closeW();toast('Kept with this week')},
 addfo(v){const f=[0,1,2].map(i=>V.f['fo'+i]!=null?V.f['fo'+i]:(D.get('focus',[])[i]||{}).t||''),i=f.findIndex(x=>!x.trim());if(i<0)return toast('Three themes is enough. Clear one first.');V.f['fo'+i]=v;redraw()},
 keepfo(){const o=D.get('focus',[]);D.set('focus',[0,1,2].map(i=>({t:val('fo'+i,(o[i]||{}).t),s:val('fs'+i,(o[i]||{}).s)})).filter(x=>x.t));[0,1,2].forEach(i=>{delete V.f['fo'+i];delete V.f['fs'+i]});closeW();toast('Your focus is saved')},
 async mkpat(){if(!need())return;const l=D.pages().filter(x=>x.text.length>30).slice(0,60).map(x=>({day:x.day,text:x.text}));if(l.length<3)return toast('Kosmia needs at least three pages to look for themes.');V.busy.pat=1;redraw();try{const r=await D.inner({kind:'patterns',pages:l});if(D.may('pages'))D.set('patterns',{at:D.today(),list:r.patterns});toast(r.patterns.length?'Found '+r.patterns.length+(r.patterns.length===1?' theme':' themes'):'Nothing returns clearly yet. Look again after more pages.')}catch(e){err(e)}V.busy.pat=0;redrawIf('returns')},
 openday(d){closeW(true);show('journal');J.tab=1;J.dk=d;J.read=null;J.edit=null;J.writing=false;jr()},openpage(id){const p=D.pages().find(x=>x.id===id);if(!p)return toast('That page is no longer here.');A.openday(p.day)},
 calv(v){V.cal.view=v;redraw()},calf(v){V.cal.f=v;redraw()},calmore(){V.cal.n++;redraw()},cald(v){V.cal.d=v;redraw()},calm(v){const [y,m]=(V.cal.m||D.today().slice(0,7)).split('-').map(Number);V.cal.m=new Date(Date.UTC(y,m-1+ +v,1)).toISOString().slice(0,7);redraw()},
 need(v){V.need=v;V.find='';delete V.f.find;redraw()},pf(v){V.pf=v;redraw()},
 pdtoday(id){const p=X.PRAC.find(x=>x.id===id),d=D.day();if(D.live()&&litToday())return toast('Today’s card is already complete. Keep this one for another day.');D.setDay({open:1,seen:0,pr:{id,t:p.t,sub:p.s,how:p.how,why:''},done:Object.assign({},d.done,{practice:0})});closeW(true);show('today');toast('It is today’s practice')},
 pddone(id){const p=X.PRAC.find(x=>x.id===id);const had=D.live()&&litToday();explored(p);if(!had)D.setDay({open:1,pr:{id,t:p.t,sub:p.s,how:p.how,why:''}});did('practice');redraw();toast('Explored')},
 pdkeep(id){const k=D.get('kept',{});D.patch('kept',{[id]:k[id]?null:D.today()});redraw()},
 kfrom(v){V.f.kas=v;redraw();const t=$('[data-f="kas"]');t.focus();t.setSelectionRange(9e4,9e4)},
 async askk(){const t=val('kas');if(!t)return toast('Write your question first.');if(!need())return;V.kas.push({role:'user',content:t.slice(0,1200)});V.f.kas='';if(CARE.test(t)){V.careK=1;redraw();return bottom()}V.careK=0;V.busy.kas=1;redraw();bottom();
  const c=D.chart(),me=D.may('chart')&&c?`${first()}. Sun ${sgn(c.pl[0].sign)}, Moon ${c.moonRange?'uncertain':sgn(c.pl[1].sign)}${c.ang?', Rising '+sgn(K.signIdx(c.ang.asc)):''}. ${c.pl.slice(2).map(p=>p.n+' '+sgn(p.sign)).join(', ')}`:'';
  const po=[D.may('answers')&&D.portrait()?'Their Soul Portrait: '+D.portraitText():'',D.may('pages')?D.pages().slice(0,14).map(x=>`${x.day}: ${x.text.replace(/\s+/g,' ').slice(0,420)}`).join('\n'):''].filter(Boolean).join('\n\n');
  try{const r=await C.kassandra(V.kas.slice(-12),Object.assign({section:'Oracle',view:'a question for Kassandra'},V.kat,{portrait:po,personal:me}));V.kas.push({role:'assistant',content:r.reply});if(V.kid)A.keepk(1)}catch(e){V.kas.pop();V.f.kas=t;err(e)}V.busy.kas=0;redrawIf('oracle');bottom()},
 keepk(q){if(V.kid&&q!==1)return;V.kid=V.kid||D.uuid();D.saveBm('chat',V.kid,{title:(V.kas.find(m=>m.role==='user')||{content:''}).content.slice(0,60),msgs:V.kas.slice(-40)});if(q!==1)toast('Kept in your Journal');redraw()},newk(){V.kas=[];V.kid=null;V.careK=0;redraw()},
 async draw(){const ids=DK.map(c=>c.id),cs=[];while(cs.length<3){const r=crypto.getRandomValues(new Uint32Array(2)),id=ids.splice(r[0]%ids.length,1)[0];cs.push({id,name:card(id).name,pos:POS[cs.length],rv:r[1]%4===0})}
  const q=val('tq').slice(0,300),t=V.tar={id:D.uuid(),type:'ask',q,open:!q,focus:'general',day:D.today(),at:new Date().toISOString(),cards:cs};V.busy.tar=1;redraw();
  const local=()=>({title:'Three Pictures',message:'Kosmia’s own book has read your cards this time.',cards:cs.map(c=>c.rv?card(c.id).revm:card(c.id).upm),guidance:card(cs[2].id).growth||'',reflection:'What do I see first in these three pictures?'});
  try{t.r=C.user&&!CARE.test(q)?await C.interpret('ask',q,cs.map(c=>({id:c.id,reversed:c.rv})),'general'):local()}catch(e){t.r=local();if(e.status===429)err(e)}V.busy.tar=0;redrawIf('tarot')},
 newt(){V.tar=null;delete V.f.tq;redraw()},keept(){const t=V.tar;if(t.kept)return;const {kept,...d}=t;D.saveBm('tarot',t.id,d);t.kept=1;redraw();toast('Kept in your Journal')},
 async readd(){const t=val('dt');if(t.length<8)return toast('Tell a few more words of your dream first.');if(CARE.test(t)){V.dr={care:1};return redraw()}if(!need())return;V.busy.dr=1;redraw();try{const r=await C.dream({text:t,mood:'',symbols:[],dictionary:[]});V.dr={id:D.uuid(),day:D.today(),at:new Date().toISOString(),text:t,mood:'',symbols:[],interp:Object.assign({ai:true},r),note:''};delete V.f.dt}catch(e){err(e)}V.busy.dr=0;redrawIf('dreams')},
 newd(){V.dr=null;redraw()},keepd(){const t=V.dr;if(t.kept)return;const {kept,...d}=t;D.saveBm('dream',t.id,d);t.kept=1;redraw();toast('Kept in your Journal')},
 syk(v){V.syk=v;redraw()},
 async reads(){const t=val('st'),n=t.replace(/[^0-9]/g,'').slice(0,12),num=V.syk==='A number'&&n;if(!num&&t.length<8)return toast('Tell a little more first.');if(CARE.test(t)){V.sy={care:1};return redraw()}if(!need())return;V.busy.sy=1;redraw();
  try{const r=await C.signs(num?{kind:'number',number:n,context:t===n?'':t,themes:[]}:{kind:'sync',text:(V.syk&&V.syk!=='Something else'?V.syk+': ':'')+t,feel:'',themes:[]});V.sy=Object.assign({id:D.uuid(),type:num?'number':'sync',day:D.today(),at:new Date().toISOString(),r:Object.assign({ai:true},r),themes:[]},num?{number:n,shown:(t.match(/\d[\d:.\/-]*\d|\d/)||[n])[0],context:t===n?'':t}:{text:t,feel:''});delete V.f.st;V.syk=''}catch(e){err(e)}V.busy.sy=0;redrawIf('synchro')},
 news(){V.sy=null;redraw()},keeps(){const t=V.sy;if(t.kept)return;const {kept,...d}=t;D.saveBm('sign',t.id,d);t.kept=1;redraw();toast('Kept in your Journal')},
 lib(f){closeW(true);show('journal');J.tab=1;J.dk=null;J.read=null;J.edit=null;J.writing=false;J.flt=f;jr()},
 mood(v){const p=D.dayPage();D.writeDay(p.day,p.body,{mood:p.data.mood===v?'':v});redraw()},
 async reflect(){if(!need())return;await commit();const p=D.dayPage();if(!p)return redraw();if(CARE.test(p.body)){V.careR=1;return redraw()}V.careR=0;V.busy.ref=1;redraw();const of=D.hash(p.body);
  try{const r=await D.inner({kind:'reflect',text:p.body,question:p.data.q||'',mood:p.data.mood||'',intention:D.day(p.day).int||''});if(r.care)V.careR=1;else{const n=D.dayPage(p.day)||p;D.writeDay(p.day,n.body,{k:Object.assign(r,{of})})}}catch(e){err(e)}V.busy.ref=0;redrawIf('kref');redrawIf('closing')},
 tomyes(){const p=D.dayPage(),r=p.data.k;D.set('tomorrow',{for:D.addD(D.today(),1),t:r.tomorrow});D.writeDay(p.day,p.body,{k:Object.assign({},r,{yes:1})});redraw()},tomno(){const p=D.dayPage();D.writeDay(p.day,p.body,{k:Object.assign({},p.data.k,{no:1})});redraw()},
 delbm(id){if(V.w.del!==id){V.w.del=id;return redraw()}const b=D.S.bookmarks.find(x=>x.id===id);D.dropBm(b);closeW();toast('Deleted')},
 /* Inner Cosmos */
 allow(k){D.allow(k,!D.may(k));if(k==='pages'&&!D.may(k)){D.set('memory',null);D.set('patterns',null)}redraw()},
 names(v){D.patch('prefs',{names:v});redraw()},
 icgo(){const f=!D.get('icw',0);D.set('icw',1);if(f)startCh(D.doneCh().length?[0,1,2,3,4].find(i=>!D.chap(i).done)||0:0);else openW('portrait',1)},
 chapter(v){v=+v;if(!D.get('icw',0))return openW('welcome');if(D.chap(v).done)return openW('illum|'+v);startCh(v)},
 ans(v){const [c,i,l]=v.split('.'),id=D.QID(+c,+i),q=KBANK[c].q[i],a=D.ans(),o=a[id]||'';D.set('ans',Object.assign({},a,{[id]:q[2]?(o===l?'':l):o.includes(l)?o.replace(l,''):[...o+l].sort().join('')}));const now=D.ans()[id]||'';$$('.qa',sheet).forEach(b=>{const s=now.includes(b.dataset.v.split('.')[2]);b.classList.toggle('on',s);b.setAttribute('aria-pressed',s)});const k=$('.dock .csk',sheet);if(k)k.outerHTML=sky(+c,+i)},
 qn(v){const [c,i]=v.split('.').map(Number);if(V.qedit){V.qedit=null;return openW('qreview|'+c,1)}i+1<KBANK[c].q.length?openW(`q|${c}.${i+1}`,1):openW('qnote|'+c,1)},
 qs(v){const [c,i]=v.split('.').map(Number),a=Object.assign({},D.ans());delete a[D.QID(c,i)];D.set('ans',a);A.qn(v)},
 qb(v){const [c,i]=v.split('.').map(Number);if(V.qedit){V.qedit=null;return openW('qreview|'+c,1)}i?openW(`q|${c}.${i-1}`,1):closeW()},
 qnb(c){keepNote(c);openW(`q|${c}.${KBANK[c].q.length-1}`,1)},qnn(c){keepNote(c);openW('qreview|'+c,1)},
 qedit(v){V.qedit=1;openW('q|'+v,1)},review(c){openW('qreview|'+c)},
 chdone(c){D.patch('chap:'+c,{done:D.chap(c).done||new Date().toISOString()});paint();openW('illum|'+c,1);if(D.may('answers'))A.mkil(c)},
 async mkil(c){if(!need())return;if(!D.may('answers'))return toast('Turn on “Let Kosmia read my answers” first.');V.busy['il'+c]=1;redraw();const n=D.get('notes',{})[c]||'',er=D.doneCh().filter(x=>x<+c&&D.chap(x).il).map(x=>D.chap(x).il.sketch).join('\n');
  try{const r=await D.inner({kind:'illum',chapter:KBANK[c].t,answers:D.forAI([+c]),note:n,earlier:er,corrections:corr()});D.patch('chap:'+c,{il:r,fb:''})}catch(e){err(e)}V.busy['il'+c]=0;redrawIf('illum')},
 ilfb(v){const [c,f]=v.split('.');D.patch('chap:'+c,{fb:f});redraw()},keepcor(c){D.patch('chap:'+c,{corr:val('cor'+c,D.chap(c).corr)});delete V.f['cor'+c];V.w={};redraw();toast('Kept. It outranks what Kosmia wrote.')},
 async mkpt(){if(!need())return;if(!D.may('answers'))return toast('Turn on “Let Kosmia read my answers” first.');V.busy.pt=1;redraw();const ch=D.doneCh();
  try{const r=await D.inner({kind:'portrait',answers:D.forAI(ch),notes:ch.map(c=>D.get('notes',{})[c]).filter(Boolean).concat(chNotes()),corrections:corr()});const n=(D.ptN()[0]||0)+1;D.set('pt:'+n,Object.assign(r,{at:new Date().toISOString(),chs:ch}));V.busy.pt=0;V.sel='me';V.rp=0;if(base(stack[stack.length-1]||'')==='portrait'){V.busy.rev=1;A.mkgrp();openW('portrait',1);await reveal(r);V.busy.rev=0;paint();return}paint();return A.mkgrp()}catch(e){err(e)}V.busy.pt=0;redrawIf('portrait')},
 async mkgrp(){const n=D.ptN()[0],p=D.portrait();if(!p||V.busy.grp)return;V.busy.grp=1;redrawIf('pread');const ch=p.chs||D.doneCh(),have=p.groups||[],b={kind:'groups',answers:D.forAI(ch),notes:ch.map(c=>D.get('notes',{})[c]).filter(Boolean).concat(chNotes()),corrections:corr(),title:p.title};
  const r=await Promise.all([1,2].map(h=>have.some(g=>h===1?g.g<5:g.g>4)?{groups:have.filter(g=>h===1?g.g<5:g.g>4)}:D.inner(Object.assign({half:h},b)).catch(e=>{err(e);return {groups:[]}})));
  if(D.get('pt:'+n,null))D.patch('pt:'+n,{groups:r.flatMap(x=>x.groups)});V.busy.grp=0;redrawIf('pread')},
 keepren(){const v=val('ren');if(v)D.patch('pt:'+D.ptN()[0],{title:v});V.w={};delete V.f.ren;paint();redraw()},keeppcor(){D.patch('pt:'+D.ptN()[0],{corr:val('pcor',D.portrait().corr)});V.w={};delete V.f.pcor;redraw();toast('Kept. It guides everything written from now on.')},
 /* birth, preferences, account */
 bunk(){V.b.unk=!V.b.unk;redraw()},bcons(){const p=D.S.profile;V.bcons=!(V.bcons!=null?V.bcons:p.birth?p.consent:true);redraw()},
 async bfind(){const q=val('bplace');if(q.length<2)return toast('Type a town or city first.');V.busy.place=1;redraw();try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=${encodeURIComponent(q)}`),j=await r.json();V.places=(j.results||[]).filter(x=>x.timezone)}catch(e){toast('The place search is not available just now.')}V.busy.place=0;redraw()},
 bpick(i){const r=V.places[+i];Object.assign(V.b,{place:[r.name,r.admin1,r.country].filter(Boolean).join(', '),lat:r.latitude,lon:r.longitude,tz:r.timezone});V.places=null;delete V.f.bplace;redraw()},
 async keepb(){const b=V.b,p=D.S.profile,name=val('bname',p.name),typed=V.f.bplace!=null?V.f.bplace.trim():b.place;if(!b.date&&!V.fresh&&!name)return toast('Add your date of birth.');
  if(typed!==b.place){if(typed)return toast('Tap Find, and choose your place from the list.');Object.assign(b,{place:'',lat:'',lon:'',tz:''})}
  if(b.date&&(b.date>D.today()||b.date<'1900'))return toast('Check the date of birth.');const cons=V.bcons!=null?V.bcons:p.birth?p.consent:true,o={name};if(b.date){o.birth=Object.assign({},b,{time:b.unk?'':b.time});o.consent=cons}
  Object.assign(p,o);if(b.date){const c=D.chart();if(c&&!p.sign)o.sign=K.SIGN_NAMES[c.pl[0].sign].toLowerCase()}
  ['bname','bdate','btime','bplace'].forEach(k=>delete V.f[k]);const fr=V.fresh;V.b=null;V.noDaily='';D.set('daily',null);if(V.ob){V.fresh=0;openW('welcome',1)}else{closeW(fr?true:undefined);if(fr)show('today')}try{await D.saveProfile(o);toast('Saved')}catch(e){toast('Saved on this phone. It did not reach your account; try again later.')}paint()},
 pref(k){const p=D.get('prefs',{});D.patch('prefs',k==='clock'?{clock:p.clock==='12'?'24':'12'}:{[k]:!p[k]});paint();redraw()},
 old(){location.href='/'},
 export(){const S=D.S,b=new Blob([JSON.stringify({exported:new Date().toISOString(),account:S.email,profile:S.profile,journal:S.journal,whispers:S.fortunes,readings:S.readings,kept:S.bookmarks,innerCosmos:KBANK.map((c,i)=>({chapter:c.t,answers:D.forAI([i]),note:D.get('notes',{})[i]||'',illumination:D.chap(i).il||null})),notes:Object.fromEntries(Object.entries(S.D).filter(([k,x])=>x.d!=null).map(([k,x])=>[k,x.d]))},null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`kosmia-${D.today()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},
 delic(){if(!V.w.dq){V.w.dq=1;return redraw()}Object.keys(D.S.D).filter(k=>/^(ans|notes|chap:|pt:|pathdraft)/.test(k)).forEach(k=>D.set(k,null));V.w={};paint();redraw();toast('Your Soul Portrait and its answers are deleted')},
 async signout(){await commit();await D.push();const late=D.S.late||D.S.journal.some(j=>j.dy);if(late&&!V.w.so){V.w.so=1;return toast('Some words have not reached your account yet. Tap again to sign out anyway.')}const id=C.user&&C.user.id;try{await C.signOut()}catch(e){}D.wipe(id);location.replace('/new/')},
 reset(v){const em=v||val('em');if(!/^\S+@\S+\.\S+$/.test(em))return toast('Write your email first.');C.resetPassword(em).then(()=>toast('If an account exists for that email, a link is on its way.'),err)},
 async delacc(){if(val('del').toUpperCase()!=='DELETE')return toast('Type DELETE to confirm.');const id=C.user&&C.user.id;try{await C.deleteAccount();D.wipe(id);try{localStorage.removeItem('kosmia.v1')}catch(e){}location.replace('/new/')}catch(e){err(e)}},
 async signin(){V.err='';V.busy.auth=1;const em=val('em'),pw=V.f.pw||'';redraw();try{await C.signIn(em,pw);delete V.f.pw;V.busy.auth=0}catch(e){V.busy.auth=0;V.err=authMsg(e);redraw()}},
 async signup(){const em=val('em'),pw=V.f.pw||'';if(pw.length<8||!/\d/.test(pw)||!/[a-z]/i.test(pw)){V.err='The password needs at least 8 characters, with a letter and a number.';return redraw()}V.err='';V.busy.auth=1;redraw();V.join=val('nm')||' ';
  try{const r=await C.signUp(em,pw,'');V.busy.auth=0;delete V.f.pw;if(!r.session){V.join='';V.err='Almost there. Open the link we sent to your email, then sign in.';openW('signin',1)}}catch(e){V.busy.auth=0;V.join='';V.err=authMsg(e);redraw()}}
};
const logPath=p=>D.set('pathlog',(D.get('pathlog',[])||[]).concat({start:p.start,end:D.today(),days:Math.min(90,D.pathDay(p)),stars:D.lit(p).length,id:p.id,t:p.seasons.map(s=>s.t)}));
const keepNote=c=>{const k='qn'+c;if(V.f[k]!=null){D.patch('notes',{[c]:V.f[k].trim()});delete V.f[k]}};
const startCh=c=>{const n=KBANK[c].q.findIndex((_,i)=>!D.ans()[D.QID(c,i)]);openW(n<0?'qreview|'+c:`q|${c}.${n}`,base(stack[stack.length-1]||'')==='welcome')};
const bottom=()=>setTimeout(()=>{const b=$('.body',sheet),l=$$('.kt>*',b).pop();if(l)b.scrollTo({top:Math.max(0,l.offsetTop-60),behavior:st.classList.contains('rm')?'auto':'smooth'})},30);
const authMsg=x=>{const m=(x&&x.message)||'';return /invalid login/i.test(m)?'That email and password don’t match.':/not confirmed/i.test(m)?'Please open the link we emailed you first.':/already (registered|exists)/i.test(m)?'An account already exists for this email. Sign in instead.':/rate limit|too many/i.test(m)?'Too many attempts. Please wait a minute and try again.':m||'Something went wrong. Please try again.'};

/* whatever can light a star, bring a crystal or begin a path is followed by a look at the sky */
['pdone','pddone','chdone','mkpt','beginpath','endpath'].forEach(k=>{const f=A[k];A[k]=function(){const r=f.apply(A,arguments);Promise.resolve(r).then(()=>{if(k==='beginpath'||k==='endpath'){V.ms=null;if(k==='beginpath'&&skyN())toast('Kassandra: “This is not starting over. You begin from everything you have learned.”')}paint()});return r}});
Object.assign(A,{
 /* the day's card */
 tosky(){closeW(true);V.ms=null;show('cosmos');skyMap()},
 dayopen(){if(V.busy.week)return toast('One moment. Kosmia is choosing this week’s cards.');const c=$('.dc.now',sheet);if(!c||c.classList.contains('open'))return;D.setDay({open:1,pr:Object.assign({},D.practice())});c.classList.add('open','lft');$('.dft[data-for="now"]',sheet).classList.add('hush');/* the turn plays to its end; then only the words below change, so that the painting never leaves the screen */
 let end=0;const foot=()=>{const f=$('.dft[data-for=now]',sheet);if(f&&sheet.contains(c)){f.innerHTML=deckFoot();f.classList.remove('hush')}},fin=()=>{if(end++)return;c.classList.remove('lft');const b=$('.hit',c);b&&b.remove();foot();paint()};
 if(st.classList.contains('rm')||matchMedia('(prefers-reduced-motion:reduce)').matches)return fin();
 c.addEventListener('animationend',e=>{if(e.animationName==='flp')fin()});setTimeout(()=>{if(!end)foot()},800);setTimeout(fin,2000)},
 step(v){v=+v;V.step=v<0?null:v;if(v===(D.practice().how||[]).length-1)D.setDay({seen:1});stepIn()},daygo(v){V.goDay&&V.goDay(+v)},
 dayswap(){const p=D.practice(),w=D.week(),all=X.PRAC.filter(x=>x.t!==p.t&&!w.inv.some(i=>i.t===x.t)),x=all[Math.floor(Math.random()*all.length)],n={id:x.id,t:x.t,sub:x.s,how:x.how,why:''},c=$('.dc.now',sheet);
  const go=()=>{const q=w.inv.findIndex(i=>i.t===p.t);if(q>=0){w.inv[q]=n;w.at=w.at||D.today();delete w.soft;D.setWeek(w)}D.setDay({pr:n,seen:0});V.step=null;V.w={};redrawIf('path');paint()};
  if(st.classList.contains('rm')||!c)return go();c.classList.remove('open');setTimeout(()=>{go();const e=$('.dc.now',sheet);if(e){e.classList.add('flip0');e.classList.remove('open');void e.offsetWidth;e.classList.remove('flip0');e.classList.add('open')}},640)},
 /* sealed: the day is written at once; the star then travels from the card to its place in the week */
 daydone(){if(V.busy.day||litToday())return;const p=D.practice(),c=$('.dc.now',sheet),to=$('.wkt .ws i.nx',sheet),rm=st.classList.contains('rm');V.busy.day=1;explored(p);D.setDay({open:1,pr:Object.assign({},p)});did('practice');V.step=null;
  const end=()=>{V.busy.day=0;V.quiet=1;redrawIf('path');paint();V.quiet=0;const s=$$('.wkt .ws i.on:not(.x)',sheet).pop();if(s&&!rm)s.classList.add('lit1')};if(rm||!c)return end();
  c.insertAdjacentHTML('beforeend','<i class="seal drop"></i>');c.classList.add('glow');$('.dft[data-for="now"]',sheet).classList.add('hush');
  setTimeout(()=>{if(!to||!to.isConnected||!c.isConnected)return;const a=c.getBoundingClientRect(),b=to.getBoundingClientRect(),o=sheet.getBoundingClientRect(),e=document.createElement('i');e.className='fly';sheet.append(e);const x0=(a.left+a.width/2-o.left)/scale,y0=(a.top+a.height*.62-o.top)/scale,x1=(b.left+b.width/2-o.left)/scale,y1=(b.top+b.height/2-o.top)/scale,T=(x,y,s,r)=>`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
   e.animate([{transform:T(x0,y0,.3,0),opacity:0},{transform:T(x0,y0-40,1.5,40),opacity:1,offset:.25},{transform:T((x0+x1)/2+90,(y0+y1)/2-30,1.1,150),opacity:1,offset:.65},{transform:T(x1,y1,.5,270),opacity:1}],{duration:1000,easing:'cubic-bezier(.45,.05,.3,1)'}).onfinish=()=>e.remove()},620);setTimeout(end,1640)},
 felt(v){D.setDay({felt:v});$('.dc.now.done .fc',sheet)?stepIn(1):redraw()},totday(){V.toDay&&V.toDay()},pastday(){const k=D.lit()[V.dkn-1];if(k)openW('star|'+k)},
 sn(v){v=+v;if(v===(V.sn||0)||V.busy.sn)return;V.sn=v;if(st.classList.contains('rm'))return redraw();$$('.mdl',sheet).forEach((e,i)=>{e.style.setProperty('--o',(i-v+4)%3-1);e.classList.toggle('on',i===v)});$('.one',sheet).style.cssText='opacity:0;transition:opacity .2s';V.busy.sn=1;setTimeout(()=>{V.busy.sn=0;redraw()},480)},async redrawpath(){V.sn=0;openW('path');await A.mkpath()},
 /* the portrait */
 sel(v){const n=v==='me'?'me':+v,again=n===V.sel;V.sel=n;V.w={};if(again){if(n==='me'&&D.portrait())openW('pread');return}$('.orbit .ctr',sheet).classList.toggle('on',n==='me');$('#selb').innerHTML=selB();ringTo(n,true)},
 ro(v){V.ro=v;redraw()},cxg(v){V.cxgo&&V.cxgo(V.cxi+ +v)},
 /* the stone is lifted, the light goes over it, the garden steps back, and its page opens */
 cxopen(k){const g=$(`.gc[data-k="${k}"]`,sheet);if(!g||V.cxt)return;const go=()=>{V.cxt=0;V.cxnew=[];if(stack[stack.length-1]!=='crystals')return;V.cxb=k;const p=V.cxi;openW('crystal|'+k);V.cxp=p};if(cxStill())return go();g.classList.add('gup');g.closest('.gw').classList.add('grc');V.cxt=setTimeout(go,560)},rdg(v){const r=$('.rdr',sheet);r.scrollTo({left:(Math.round(r.scrollLeft/r.clientWidth)+ +v)*r.clientWidth,behavior:st.classList.contains('rm')?'auto':'smooth'})},
 mkpt2(){if(!need())return;if(!D.may('answers'))return toast('Turn on “Read my answers about myself” in your Profile first.');V.sel='me';openW('portrait');A.mkpt()},
 async newpw(){const pw=V.f.npw||'';if(pw.length<8||!/\d/.test(pw)||!/[a-z]/i.test(pw))return toast('At least 8 characters, with a letter and a number.');V.busy.pw=1;redraw();try{await C.updatePassword(pw);delete V.f.npw;V.w={};toast('Your password is changed')}catch(e){toast(authMsg(e))}V.busy.pw=0;redraw()}
});
A.towrite=()=>toPage('free');
{let x0=null;sheet.addEventListener('pointerdown',e=>{x0=e.target.closest('.orbit')?e.clientX:null});sheet.addEventListener('pointerup',e=>{if(x0==null)return;const dx=(e.clientX-x0)/scale;x0=null;if(Math.abs(dx)<70)return;const k=selOf();A.sel(k==='me'?(dx<0?3:2):WO[(WO.indexOf(k)+(dx<0?4:1))%5])})}
A.cernext=()=>{const c=V.cer.shift();cerShow();if(c&&!V.cer.length&&(c.end||c.ch!=null)){closeW(true);show('cosmos');openW(c.end?'path':'chapter|'+c.ch)}};
A.mkch=async s=>{s=+s;if(!need())return;const m=chStuff(s);if(m.pages.length+m.intentions.length+m.practices.length<3)return toast('There is too little from this season to write from yet.');V.busy['ch'+s]=1;redraw();const p=myPath(),sk=skyN(),old=chOf(s)||{},k=chKey(s);
 try{const r=await D.inner(Object.assign({kind:'chapter',figure:figOf(sk,s)[1],season:p.seasons[s].t+': '+p.seasons[s].s,next:s<2?figOf(sk,s+1)[1]+', the season of '+p.seasons[s+1].t+': '+p.seasons[s+1].s:'',portrait:D.may('answers')?D.portraitText():'',corrections:[corr(),old.corr].filter(Boolean).join('\n')},m));if(!r||!r.found)throw r&&r.error?{message:r.error,status:1}:{};D.set(k,Object.assign(r,{at:D.today(),corr:old.corr||''}))}catch(e){err(e)}V.busy['ch'+s]=0;redrawIf('chapter')};
A.chfb=v=>{const [s,f]=v.split('.');D.patch(chKey(+s),{fb:f});redraw()};
A.keepchc=s=>{D.patch(chKey(+s),{corr:val('chc'+s,(chOf(+s)||{}).corr)});delete V.f['chc'+s];V.w={};redraw();toast('Kept. It guides what Kosmia writes next.')};
A.delch=s=>{if(!V.w.chd){V.w.chd=1;return redraw()}D.set(chKey(+s),null);V.w={};redraw();toast('Removed')};
A.mapturn=v=>{V.ms=Math.max(0,Math.min(2,(V.ms||0)+ +v));skyMap(+v)};
A.starday=k=>{closeW(true);show('journal');J.tab=1;J.read=null;J.edit=null;turn(()=>{J.dk=k})};
/* stars stand close together: a touch opens the nearest one that can be opened */
$('#map').addEventListener('click',e=>{if(!e.isTrusted||e.target.closest('.mv,.md'))return;const m=$('#map'),r=m.getBoundingClientRect(),z=784/r.width,x=(e.clientX-r.left)*z,y=(e.clientY-r.top)*z;let b=null,o=62;$$('.scn:not(.out) .sr:not([disabled])',m).forEach(q=>{const d=Math.hypot(parseFloat(q.style.left)-x,parseFloat(q.style.top)-y);if(d<o){o=d;b=q}});if(b){e.stopPropagation();b.click()}});
swipe($('#map'),d=>A.mapturn(d));
addEventListener('click',e=>{const t=e.target,c=s=>t.closest(s);let b;
 if(st.classList.contains('cr')&&!c('#cer'))return;
 if(locked()&&!sheet.contains(t))return;
 if(b=c('#nav button')){if(J.writing)commit();closeW(true);show(b.dataset.place);return}
 if(c('.sh-x')){closeW(true);return}
 if(c('.sh-b')){closeW();return}
 if(b=c('[data-mode]')){mode(b.dataset.mode);return}
 if(b=c('.nc')){if(b.classList.contains('cur')){const k=b.dataset.k;k=='reflect'?toPage('guided'):openW(k)}else turnT(+b.dataset.i);return}
 if(b=c('.o-tl')){const i=+b.dataset.or;i===O.i?openW(ORC[i][0]):orc(i);return}
 if(b=c('.j-tabs button')){const n=+b.dataset.tab;if(J.writing)commit();if(n!=J.tab||J.dk||J.edit!=null)turn(()=>{J.tab=n;J.dk=null;J.read=null;J.edit=null;J.writing=J.writing&&n==0});return}
 if(b=c('[data-day]')){if(!b.disabled)turn(()=>{J.dk=b.dataset.day});return}
 if(b=c('[data-flt]')){J.flt=b.dataset.flt;jr();return}
 if(b=c('[data-j]')){const a=b.dataset.j;if(b.disabled)return;
  if(a=='free'||a=='guided'){J.mode=a;jr()}else if(a=='write'){if(J.day!==D.today())loadDraft();J.writing=true;jr();const x=$('#ta');x&&x.focus()}
  else if(a=='close'){commit();J.writing=false;jr()}else if(a=='list')turn(()=>{J.dk=null});else if(a=='totoday')turn(()=>{J.tab=0;J.dk=null});else if(a=='mprev'||a=='mnext'){const [y,m]=(J.m||D.today().slice(0,7)).split('-').map(Number);J.m=new Date(Date.UTC(y,m-1+(a=='mprev'?-1:1),1)).toISOString().slice(0,7);jr()}else if(a=='addn'){J.read='new';J.edit='';J.del=0;jr();const x=$('#tae');x&&x.focus()}else if(a=='older')step(1);else if(a=='newer')step(-1);
  else if(a=='save'){if(!J.draft.trim())return toast('Write a few words first.');commit().then(ok=>{const s=$('.svd span');if(s)s.textContent=ok?'Saved to today’s page':'Kept on this phone for now';pg.classList.add('fx');setTimeout(()=>pg.classList.remove('fx'),2400)})}
  else if(a=='edit'){J.read=b.dataset.id;J.edit=(D.pages().find(x=>x.id===J.read)||{}).text||'';J.del=0;jr()}else if(a=='ecl'){J.edit=null;J.read=null;jr()}
  else if(a=='esv'){if(J.read==='new'){if(!J.edit.trim())return toast('Write a few words first.');D.writeDay(J.dk,J.edit).then(r=>toast(r.ok?'Saved':'Kept on this phone for now'));J.edit=null;J.read=null;return jr()}const j=D.S.journal.find(x=>x.id===J.read);if(j){if(!J.edit.trim())return toast('To remove this page, tap Delete.');j.body=J.edit;D.savePage(j).then(ok=>toast(ok?'Saved':'Kept on this phone for now'));if(j.day===D.today()&&(j.data||{}).src==='day')J.draft=J.base=j.body}J.edit=null;jr()}
  else if(a=='edl'){if(!J.del){J.del=1;return jr()}const j=D.S.journal.find(x=>x.id===J.read);if(j){if(j.day===D.today()&&(j.data||{}).src==='day'){J.draft=J.base='';try{localStorage.removeItem(DR())}catch(_){}}D.dropPage(j.id)}J.edit=null;J.read=null;jr();toast('Deleted')}return}
 if((b=c('[data-a]'))&&b.tagName!=='FORM'){if(b.disabled)return;e.preventDefault();if(A[b.dataset.a])A[b.dataset.a](b.dataset.v);return}
 if(b=c('[data-go]')){const g=b.dataset.go;if(sheet.dataset.pg==='bp'&&sheet.contains(b)&&navigator.vibrate)navigator.vibrate(8);if(g=='reflect'){toPage('guided');return}if(g=='capture')V.capq='';if(g=='oracle')kAt();if(!sheet.contains(b))closeW(true);openW(g)}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&stack.length&&!locked())closeW()});
function fit(){const w=Math.min(innerWidth,Math.max(320,innerHeight*.62));scale=w/960;st.style.left=((innerWidth-w)/2)+'px';st.style.transform='scale('+scale+')';const H=innerHeight/scale;st.style.height=H+'px';st.style.setProperty('--x',Math.max(0,H-1634)+'px');heavens()}
/* a keyboard opening on a phone must not squeeze the page: only a change of width, or a large one, counts */
let fw=innerWidth;fit();addEventListener('resize',()=>{const a=document.activeElement;if(innerWidth===fw&&a&&/TEXTAREA|INPUT/.test(a.tagName))return;fw=innerWidth;fit()});addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!a||!/TEXTAREA|INPUT/.test(a.tagName)){scrollTo(0,0);fit()}},250));

/* ---------- opening ---------- */
/* evening from six until sunrise; the change happens by itself only when the hour turns, so a choice made by hand stands */
const autoMode=()=>isEve(nowH())?'pm':'am';let lastAuto='';
const hour=()=>{const a=autoMode();if(a!==lastAuto){lastAuto=a;mode(a);front()}else heavens()};
/* the first invitation still open comes to the front */
const front=()=>{const m=T.mode,i=ROWS[m].map(r=>r[0]),n=(m==='am'?['perspective','intention','horoscope']:i).find(k=>!(T.ok||{})[k]);turnT(n?i.indexOf(n):0)};
let lastDay='',failT=0;
function refresh(){if(lastDay!==D.today()){if(lastDay){commit();V.noDaily=''}lastDay=D.today();loadDraft();V.fr=1}else if(!J.writing){const p=D.dayPage();let o=null;try{o=localStorage.getItem(DR())}catch(_){}if(!o)J.draft=J.base=p?p.body:''}
 paint();if(V.fr){V.fr=0;front()}if(!J.writing&&J.edit==null)jr();if(stack.length&&!sheet.contains(document.activeElement))redraw()}
D.on(refresh,()=>{if(Date.now()-failT>3e4){failT=Date.now();toast('Not everything has reached your account yet. It is kept on this phone and will be sent again.')}});
async function enter(user){D.open();lastDay='';if(!user&&C.enabled){refresh();openW(V.join?'signup':'signin');return}
 if(locked())closeW(true);refresh();if(!user){V.gready=1;return}
 try{await D.pull()}catch(e){toast('Your account could not be reached. You are seeing what this phone remembers.')}
 V.gready=1;gameCheck();{const p=myPath();if(p&&!p.one)D.set('path',Object.assign({},p,{one:litToday()?D.addD(D.today(),1):D.today()}))}{const l=myPath()?D.lit():[],z=l[l.length-1];if(z&&litN()<90&&D.diff(z,D.today())>=4)setTimeout(()=>toast('Kassandra: “Your stars kept their places while you were away. Shall we light the next?”'),900)}
 if(V.join){const n=V.join.trim();V.join='';if(n)D.saveProfile({name:n}).catch(()=>{});V.ob=1;openW('hello')}
 else if(!stack.length&&cur==='today'&&!D.S.profile.sign&&!(D.S.profile.birth||{}).date&&!D.get('asked',0)){D.set('asked',1);V.fresh=1;openW('birth')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(J.writing)commit();D.push()}else{refresh();hour();if(C.user&&D.stale())D.pull().catch(()=>{})}});
addEventListener('online',()=>{if(C.user)D.pull().catch(()=>{})});
hour();orc(1);setInterval(()=>{if(!document.hidden)hour()},60000);
{const h=decodeURIComponent((location.hash||'').slice(1));if(C.recovering){location.replace('/'+location.hash);return}
 if(h==='evening')mode('pm');show(PL.includes(h)?h:'today');
 let ready=false;C.onAuth(u=>{if(ready)enter(u)});
 C.init().catch(()=>null).then(async u=>{ready=true;await enter(C.user||u);if(W[base(h)]&&!stack.length){const w=win(h),at={path:4,ninety:4,history:4,week:4,wreview:4,focus:4,pastweek:4,pattern:4,need:1,qualities:1,practices:1,allp:1,pd:1,sky:2,body:2,calendar:2,event:2,moonrit:2,tarot:2,dreams:2,synchro:2}[base(h)];show(PL[at!=null?at:w.cur]);openW(h)}})}
window.KApp={gameCheck,gameSync,skyMap,W,V,J,stack,openW,closeW,mode,show,A,T,turnT,orc,heavens,rise};
})();
