/* KOSMIA shell — builds a place from its definition: scene plate, live labels and taps, shared frame, header and navigation.
   All positions are in painting units (the scene is 960 wide); the shell scales them to the screen. */
(()=>{
const Q=new URLSearchParams(location.search),LIVEM=Q.has('live'),EMB=Q.has('embed'),P=window.KP,D=window.KPAGES[P];
const LIVE='https://kosmia-app.netlify.app',$=id=>document.getElementById(id),scr=$('scr');
const SIGNS={aries:'♈',taurus:'♉',gemini:'♊',cancer:'♋',leo:'♌',virgo:'♍',libra:'♎',scorpio:'♏',sagittarius:'♐',capricorn:'♑',aquarius:'♒',pisces:'♓'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* helpers used by the page definitions */
const K=window.K={
 t:(x,y,html,cls='k-lab',st='')=>`<p class="t ${cls}" style="left:${x}px;top:${y}px;${st}">${html}</p>`,
 hot:(x0,y0,x1,y1,go,label,r=26)=>`<button class="hot" data-go="${go}" aria-label="${esc(label)}" style="left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px;border-radius:${r}px"></button>`,
 ring:(x,y,i)=>`<i class="ring" data-i="${i}" style="left:${x}px;top:${y}px"></i>`,
 tw:(pts)=>pts.map(([x,y,d])=>`<i class="tw" style="left:${x}px;top:${y}px;animation-delay:${-d}s"></i>`).join(''),
 sign:(Q.get('sign')||'Virgo'),night:Q.has('night'),done:(Q.get('done')||'00000').split('').map(Number),SIGNS
};
/* the shared header: wordmark, title, subtitle, divider (the crescent is part of the frame) */
const lt=D.light?' lt':'';
const header=K.t(480,116,'KOSMIA','k-word'+lt)+K.t(480,200,esc(D.title),'k-title'+(D.light?' lt':''))+K.t(480,294,D.sub,'k-sub'+lt)
 +`<svg style="left:330px;top:343px;width:300px;height:28px" viewBox="0 0 300 28" aria-hidden="true"><path d="M0 14H126M174 14H300" stroke="${D.light?'#E7C88B':'#B88A40'}" stroke-width="1.6" fill="none"/><path d="M150 0l3.4 10.6L164 14l-10.6 3.4L150 28l-3.4-10.6L136 14l10.6-3.4z" fill="${D.light?'#E7C88B':'#B88A40'}"/></svg>`;
/* the shared navigation */
const NAV=[['Ritual','/','<path d="M12 5.2c2.6 3 2.6 7.3 0 10.3c-2.600-3-2.600-7.300 0-10.300z"/><path d="M12 15.500c-3.400-.300-6.200-2.800-6.900-6.700c2.900.2 5 1.500 6.100 3.600"/><path d="M12 15.500c3.400-.300 6.200-2.800 6.900-6.700c-2.900.2-5 1.500-6.100 3.600"/><path d="M12 15.500c-3.300 1.600-7.300.9-9.600-1.600c1.400-.9 3-1.300 4.500-1.100"/><path d="M12 15.500c3.300 1.600 7.300.9 9.600-1.600c-1.400-.9-3-1.300-4.500-1.100"/><path d="M6.500 19h11"/>'],
 ['Sky','/horoscope','<path d="M12 2.200l1.500 8.300l8.300 1.500l-8.300 1.500l-1.500 8.300l-1.500-8.300l-8.300-1.500l8.300-1.500z"/><path d="M6.300 6.300l3.300 3.300M17.700 6.300l-3.300 3.300M6.300 17.700l3.300-3.300M17.700 17.700l-3.300-3.300"/>'],
 ['Oracle','/tarot','<rect x="4.600" y="5.400" width="9" height="13.400" rx="1.300" transform="rotate(-12 9.100 12.100)"/><rect x="10.800" y="5.800" width="9" height="13.400" rx="1.300" transform="rotate(9 15.300 12.500)" fill="#F7EBD4"/><path d="M15.300 9.600l.8 2.200l2.200.8l-2.200.8l-.8 2.200l-.8-2.200l-2.200-.8l2.200-.8z"/>'],
 ['Elements','/elements','<path d="M12 21.500V11"/><path d="M12 14.500c-4.200.2-7.300-2.500-8-7.200c4.300-.2 7.400 2.600 8 7.200z"/><path d="M12 11c.3-4.300 3.100-7.300 7.500-7.900c.2 4.400-2.700 7.600-7.500 7.900z"/>'],
 ['Journal','/tarot/journal','<path d="M12 7.300c-2.100-1.600-5.200-2.200-8.500-1.700v12.300c3.300-.5 6.400.1 8.500 1.700c2.100-1.600 5.200-2.200 8.500-1.700V5.600c-3.300-.5-6.400.1-8.500 1.700z"/><path d="M12 7.300v12.300"/>'],
 ['My Cosmos','/you','<path d="M16.300 9.300a5.100 5.100 0 1 1-8.600 5.400a5.100 5.100 0 0 1 8.600-5.400z"/><path d="M7.200 10.700C4.300 12.300 2.500 14.100 3 15.200c.7 1.500 5.300.5 10.300-2.300s8.400-6.200 7.700-7.700c-.5-1.100-2.900-.9-6 .2"/>']];
const PAGES=['ritual','sky','oracle','elements','journal','cosmos'],cur=PAGES.indexOf(P);
document.body.classList.toggle('night-page',!!D.night);document.title='Kosmia '+D.title;
scr.innerHTML=`<div id="plate" style="background-image:url(a/s-${P}.webp)"></div><div id="art">${header}${D.build(K)}</div>
<div id="fside"></div><img class="fr" id="ftop" src="a/frame-top.webp" alt=""><img class="fr" id="fbot" src="a/frame-bot.webp" alt="">
<nav id="nav" aria-label="Kosmia">${NAV.map(([l,,svg],i)=>`<button data-n="${i}"${i===cur?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg><span>${l}</span></button>`).join('')}</nav>`;
const art=$('art'),plate=$('plate'),ftop=$('ftop'),fbot=$('fbot'),fside=$('fside'),nav=$('nav');
function lay(){
 const W=scr.clientWidth,H=scr.clientHeight,s=W/960,sb=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sbpx'))||0)*.4;
 art.style.transform=`scale(${s})`;
 plate.style.height=Math.max(H,2080*s)+'px';plate.style.backgroundColor=D.foot||'transparent';
 // frame: the top piece (856 rows) and the bottom piece (936 rows) share rows 696–856 of the master, so at the
 // painting's own proportions they rebuild it exactly; on taller screens the vines fade and the gold lines run on
 const fh=1632*s,over=fh-(H-sb);fbot.style.clipPath=over>1?`inset(${Math.min(900*s,160*s+over)}px 0 0 0)`:'none';
 fside.style.top=(520*s)+'px';fside.style.height=Math.max(0,H-sb-1040*s)+'px';
 // the nav sits on the frame's ivory plate (frame rows 1450–1592 of 1632)
 nav.style.left=(30*s)+'px';nav.style.right=(30*s)+'px';nav.style.height=(142*s)+'px';nav.style.bottom=(40*s+sb)+'px';nav.style.fontSize=(27.5*s)+'px';
 if(D.lay)D.lay({W,H,s,art})}
const sbp=document.createElement('div');sbp.style.cssText='position:fixed;height:env(safe-area-inset-bottom,0px);width:0;visibility:hidden';document.body.append(sbp);
const setSb=()=>document.documentElement.style.setProperty('--sbpx',sbp.offsetHeight);setSb();
lay();addEventListener('resize',()=>{setSb();lay()});
if(D.state)D.state(K);
/* press: the same gold breath on anything that can be tapped */
scr.addEventListener('pointerdown',e=>{const el=e.target.closest('.hot,#nav button');if(!el)return;
 const r=el.getBoundingClientRect(),o=scr.getBoundingClientRect(),d=Math.max(64,Math.min(190,Math.max(r.width,r.height)*1.2)),b=document.createElement('div');
 b.className='burst';b.style.cssText=`left:${r.left+r.width/2-o.left-d/2}px;top:${r.top+r.height/2-o.top-d/2}px;width:${d}px;height:${d}px`;scr.appendChild(b);setTimeout(()=>b.remove(),720)});
/* taps: inside the app each one runs the app's own action; alone, it opens the live app at the same place */
function go(d){if(!d)return;
 if(LIVEM){setTimeout(()=>parent.postMessage({kgo:d},location.origin),160);return}
 const a=document.createElement('a');a.href=LIVE+d+(d.includes('?')?'':'?open=1');a.target='_blank';a.rel='noopener';document.body.append(a);setTimeout(()=>{a.click();a.remove()},160)}
scr.addEventListener('click',e=>{
 const n=e.target.closest('#nav button');
 if(n){const i=+n.dataset.n;if(LIVEM)parent.postMessage({kgo:NAV[i][1]},location.origin);else if(EMB)parent.postMessage({go:i},'*');else setTimeout(()=>location.href=PAGES[i]+'.html'+location.search,150);return}
 const h=e.target.closest('.hot');if(h)go(h.dataset.go)});
/* messages from the app: pause, your profile, and the glide in and out between places */
let run=[];
addEventListener('message',e=>{const d=e.data||{};
 if(d.prof){if(D.prof)D.prof(d.prof,K);return}
 if(d.pause!=null){document.documentElement.classList.toggle('paused',!!d.pause);return}
 if(d.enter==null&&d.leave==null)return;run.forEach(a=>a.cancel());run=[];
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const dir=d.enter!=null?d.enter:d.leave,inn=d.enter!=null;
 [[plate,16],[art,34]].forEach(([el,far],k)=>{const f=`${(inn?dir:-dir)*far}px 0`;
  run.push(el.animate(inn?[{translate:f,opacity:0},{translate:'0 0',opacity:1}]:[{translate:'0 0',opacity:1},{translate:f,opacity:0}],{duration:inn?520:380,delay:inn?k*40:0,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}))})});
})();
