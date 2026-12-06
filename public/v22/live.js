(()=>{
const PAGES=['ritual','sky','oracle','elements','journal','cosmos'],EMB=/embed/.test(location.search),LIVEM=/[?&]live(?![a-z])/.test(location.search),scr=document.getElementById('scr');
const live=document.createElement('div');live.id='live';scr.insertBefore(live,document.getElementById('dome'));
const TW=[[150,47,7,0],[238,43,6,1.3],[196,80,5,2.1],[128,72,5,.6],[262,58,6,2.8],[171,63,4,3.3],[222,66,4,1.8],[104,52,4,2.4],[289,50,4,.9]];
function lay(){
 const W=Math.min(innerWidth,560),fw=W/390,bh=W*1748/899,m=`url(a/navymask.png) 0 0/${W}px ${bh}px no-repeat`;
 live.style.width=W+'px';live.style.height=(168*fw)+'px';live.style.webkitMask=m;live.style.mask=m;live.style.setProperty('--w',(W+30)+'px');
 let h='';TW.forEach(([x,y,s,d])=>{h+=`<img class="tw" src="a/star.webp" style="left:${x*fw}px;top:${y*fw}px;width:${s*2.2*fw}px;animation-delay:${-d}s;animation-duration:${3.4+d*.5}s" alt="">`});
 if(!/cosmos/.test(location.pathname))[['w1',116,56,74,-12,1],['w2',44,46,44,-30,-1],['w2',82,84,60,-24,1],['w1',50,96,48,-6,-1],['w1',68,38,56,-44,-1],['w2',102,70,82,-60,-1],['w1',40,76,42,-20,1]].forEach(([s,w,y,t,d,f])=>{if(/oracle|elements/.test(location.pathname)){if(y>60)return;w*=.62;y=22+y*.42}h+=`<img class="cl" src="a/${s}.webp" style="top:${y*fw}px;width:${w*fw}px;--f:${f};animation-duration:${t}s;animation-delay:${d}s" alt="">`});
 live.innerHTML=h}
lay();addEventListener('resize',lay);
// press: the same gold breath on anything that can be tapped
const SEL='.hot,.med,.tick,.ob,.nv,#me,.k6,.pz';const domeAt=e=>{const a=PG==='index'&&document.querySelector('img[src*="a/arc.webp"]');if(!a)return null;const r=a.getBoundingClientRect();return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom?document.querySelector('.k6'):null};
scr.addEventListener('pointerdown',e=>{const el=e.target.closest(SEL)||domeAt(e);if(!el)return;
 const r=el.getBoundingClientRect(),o=scr.getBoundingClientRect(),d=Math.max(64,Math.min(210,Math.max(r.width,r.height)*1.35)),b=document.createElement('div');
 b.className='burst';b.style.cssText=`left:${r.left+r.width/2-o.left-d/2}px;top:${r.top+r.height/2-o.top-d/2}px;width:${d}px;height:${d}px`;scr.appendChild(b);setTimeout(()=>b.remove(),700)});
// the menu: go to the place
scr.addEventListener('click',e=>{const n=e.target.closest('.nv');if(!n)return;const i=[...document.querySelectorAll('.nv')].indexOf(n);if(i<0)return;
 if(LIVEM)parent.postMessage({kgo:['/','/horoscope','/tarot','/elements','/tarot/journal','/you'][i]},location.origin);else if(EMB)parent.postMessage({go:i},'*');else setTimeout(()=>location.href=PAGES[i]+'.html?day',160)});
// every place leads where the same tap leads in the live app (a new tab, with ?open= so the app keeps the page and opens the same pop-up)
const LIVE='https://kosmia-app.netlify.app',PG=((location.pathname.match(/(\w+)\.html/)||[,'index'])[1]).replace('ritual','index');
const HOTS={sky:['/discover/calendar'],elements:['/elements/crystals','/elements/burn','/elements/drink','/elements/chakras'],oracle:['/discover/signs','/discover/dreams','/kassandra','/tarot/spreads'],
 calendar:['/discover/calendar?open=cal-all','/discover/calendar?open=cal-moons','/discover/calendar?open=cal-eclipses','/discover/calendar?open=cal-retro','/discover/calendar?open=cal-planets','/discover/calendar?open=cal-seasons',null],
 journal:['/tarot/write','/tarot/reflections','/tarot/gratitude','/tarot/intentions','/tarot/library'],
 cosmos:['/settings/birth','/you/identity','/you/chart','/discover/numerology','/you/people','/settings/subscription','/you/preferences','/settings/notifications','/settings/ritual']};
function dest(t){
 if(t.closest('#me'))return '/you';
 const h=t.closest('.hot');if(h){const l=HOTS[PG];return l?l[[...document.querySelectorAll('.hot')].indexOf(h)]:null}
 if(PG==='index'){const md=t.closest('.med');if(md){const n=(md.src.match(/a\/m(\d)\.webp/)||[])[1];return n?'/?open=r'+(n-1):null}
  const tk=t.closest('.tick');if(tk)return '/?open=r'+tk.dataset.i;if(t.closest('.k6'))return /Dusk/.test(t.closest('.k6').textContent)?'/?open=eve':'/?open=morn'}
 if(PG==='sky'){const ob=t.closest('.ob');if(ob){const k=(ob.querySelector('img').src.match(/p-(\w+)\.webp/)||[])[1];return '/horoscope?open='+(k==='moon'?'moon':'pl-'+k[0].toUpperCase()+k.slice(1))}
  const im=t.closest('img');if(im&&/p-sun/.test(im.src)||t.closest('.glow'))return '/horoscope?open=sun';if(im&&/\/z-/.test(im.src)||t.closest('.pz'))return '/horoscope?open=sign'}
 return null}
// the dusk dome lies under the foot clouds, so a tap anywhere over it counts
function dome(e){const a=PG==='index'&&document.querySelector('img[src*="a/arc.webp"]'),k=document.querySelector('.k6');if(!a||!k)return null;const r=a.getBoundingClientRect();
 return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom?(/Dusk/.test(k.textContent)?'/?open=eve':'/?open=morn'):null}
scr.addEventListener('click',e=>{if(e.target.closest('.nv'))return;const d=dest(e.target)||dome(e);if(!d)return;
 if(LIVEM){setTimeout(()=>parent.postMessage({kgo:d},location.origin),170);return}
 const u=LIVE+d+(d.includes('?')?'':'?open=1'),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);
 setTimeout(()=>{a.click();a.remove()},170)});
// arriving and leaving: the frame stays, the place glides in from the side it lies on
const PARTS=['hdr','mid','behind','dome','fr'];let run=[];
addEventListener('message',e=>{const d=e.data||{};if(d.prof){window.KPROF&&window.KPROF(d.prof);return}if(d.pause!=null){document.documentElement.classList.toggle('paused',!!d.pause);return}if(d.enter==null&&d.leave==null)return;run.forEach(a=>a.cancel());run=[];
 const dir=d.enter!=null?d.enter:d.leave,inn=d.enter!=null;
 PARTS.forEach((id,k)=>{const el=document.getElementById(id);if(!el||id==='fr')return;
  const far=`${(inn?dir:-dir)*(id==='behind'?22:38)}px 0`;
  run.push(el.animate(inn?[{translate:far,opacity:0},{translate:'0 0',opacity:1}]:[{translate:'0 0',opacity:1},{translate:far,opacity:0}],{duration:inn?520:380,delay:inn?k*35:0,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}))})});
})();
