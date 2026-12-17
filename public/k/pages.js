/* KOSMIA — the six places. Each definition holds only what is its own: title, subtitle, its live labels, live
   illustrations and taps, placed on its scene (painting units, 960 wide). Frame, header and navigation come from the shell. */
(()=>{
/* the twelve constellations, as stars and the lines between them (0–100 × 0–80) */
const CON={
 aries:[[[12,52],[46,34],[76,28],[90,38]],[[0,1,2,3]]],
 taurus:[[[6,10],[34,36],[48,48],[58,42],[90,14],[64,56],[82,70]],[[0,1,2,3,4],[2,5,6]]],
 gemini:[[[30,8],[28,30],[20,54],[12,74],[56,10],[53,32],[50,56],[45,76]],[[0,1,2,3],[4,5,6,7],[1,5]]],
 cancer:[[[50,8],[50,38],[24,70],[78,66]],[[0,1,2],[1,3]]],
 leo:[[[56,60],[58,42],[47,28],[52,14],[65,10],[26,40],[10,54]],[[0,1,2,3,4],[1,5,6,0]]],
 virgo:[[[60,5],[73,15],[55,25],[40,40],[25,50],[10,58],[70,36],[86,30],[50,58],[42,73],[89,7]],[[0,1,2,3,4,5],[2,6,7],[3,8,9],[1,10]]],
 libra:[[[50,8],[20,36],[76,40],[26,70],[70,74]],[[0,1,2,0],[1,3],[2,4]]],
 scorpio:[[[92,8],[86,20],[92,33],[75,21],[62,29],[50,41],[42,56],[40,70],[52,78],[66,76],[72,64]],[[0,3],[1,3],[2,3],[3,4,5,6,7,8,9,10]]],
 sagittarius:[[[30,46],[45,30],[62,35],[70,50],[55,61],[35,61],[14,52],[52,14],[86,44]],[[0,1,2,3,4,5,0],[0,6],[1,7],[3,8,2]]],
 capricorn:[[[8,14],[20,22],[50,70],[86,44],[70,40],[45,34]],[[0,1,2,3,4,5,1]]],
 aquarius:[[[8,30],[28,24],[44,35],[60,22],[76,32],[92,24],[50,55],[40,75]],[[0,1,2,3,4,5],[2,6,7]]],
 pisces:[[[86,10],[75,25],[60,40],[45,55],[30,70],[21,50],[15,31],[7,20],[15,10],[25,20]],[[0,1,2,3,4,5,6,7,8,9,6]]]};
const conSvg=k=>{const [pts,ls]=CON[k]||CON.virgo;
 return `<svg viewBox="-6 -6 112 92" style="left:610px;top:428px;width:270px;height:222px;overflow:visible;pointer-events:none" aria-hidden="true"><defs><radialGradient id="cg"><stop offset="0" stop-color="#FFF4DF"/><stop offset=".3" stop-color="#E7C88B"/><stop offset="1" stop-color="#E7C88B" stop-opacity="0"/></radialGradient></defs>`
 +ls.map(l=>`<polyline points="${l.map(i=>pts[i].join(',')).join(' ')}" fill="none" stroke="#E7C88B" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`).join('')
 +pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?4.2:5.6}" fill="url(#cg)"/><path d="M${x} ${y-4.4}l.9 3.500l3.500.9l-3.500.9l-.9 3.500l-.9-3.500l-3.500-.9l3.500-.9z" fill="#FFF4DF" transform="scale(${i%3?.62:.9})" transform-origin="${x} ${y}"/>`).join('')+`</svg>`};
const cap=s=>s[0].toUpperCase()+s.slice(1).toLowerCase();

window.KPAGES={
ritual:{title:'Ritual',sub:'A sacred rhythm for your day —<br>to set, live, reflect and release.',foot:'#173650',
 build:K=>K.t(480,537,'Morning Ritual','k-h','font-size:43px')
  +K.t(265,838,'Daily<br>Horoscope','k-lab','font-size:30px')+K.t(488,840,'Whisper')+K.t(703,840,'Intention')
  +K.ring(265,884,0)+K.ring(488,884,1)+K.ring(703,884,2)
  +[[262,567],[486,588],[706,567],[305,1250],[665,1250]].map(([x,y],i)=>`<i class="lit" data-i="${i}" style="left:${x}px;top:${y}px"></i>`).join('')
  +K.t(480,1128,'Dusk Ritual','k-h lt','font-size:46px')
  +K.t(305,1336,'Unwind','k-lab','font-size:35px')+K.t(665,1336,'Reflection','k-lab','font-size:35px')
  +K.ring(305,1376,3)+K.ring(665,1376,4)
  +K.tw([[150,1040,0],[790,1015,1.6],[640,1085,2.7],[260,1100,.9],[850,1120,3.4]])
  +K.hot(150,560,378,905,'/?open=r0','Daily Horoscope')+K.hot(380,560,596,905,'/?open=r1','Whisper')+K.hot(598,560,815,905,'/?open=r2','Intention')
  +K.hot(140,1160,450,1410,'/?open=r3','Unwind')+K.hot(510,1160,830,1410,'/?open=r4','Reflection'),
 state:K=>document.querySelectorAll('.ring,.lit').forEach(r=>r.classList.toggle('on',!!K.done[+r.dataset.i]))},

sky:{title:'Sky',sub:'The universe right now,<br>and what it means for you.',light:true,night:true,foot:'#173650',
 build:K=>{const B=[['Sun',135,410,62,'sun'],['Moon',232,497,38,'moon'],['Mercury',265,580,32,'pl-Mercury'],['Venus',297,655,34,'pl-Venus'],['Mars',325,735,34,'pl-Mars'],['Jupiter',325,815,45,'pl-Jupiter'],['Saturn',322,890,58,'pl-Saturn'],['Uranus',275,975,35,'pl-Uranus'],['Neptune',240,1042,35,'pl-Neptune'],['Pluto',205,1110,32,'pl-Pluto']];
  const ys=B.map(b=>b[2]),k=K.sign.toLowerCase();
  return B.map(([n,x,y,r])=>`<p class="t k-lab lt" style="left:${x+r+22}px;top:${y}px;transform:translate(0,-50%);font-size:34px">${n}</p>`).join('')
  +conSvg(k)+K.t(745,700,K.SIGNS[k]||'♍','gd',"font:400 96px/1 'Noto Sans Symbols','Segoe UI Symbol','Apple Symbols',serif;text-shadow:0 0 22px rgba(231,200,139,.55)")
  +K.t(745,788,cap(k),'lt',"font:500 50px/1 var(--k-font-title)")+K.t(745,836,'Your cosmic sign','k-d lt','font-size:29px')
  +K.t(492,1375,'Cosmic Calendar','k-h','font-size:41px')
  +K.tw([[470,560,0],[560,700,1.2],[430,905,2.3],[600,930,3.1],[880,690,1.9],[505,470,2.8]])
  +B.map(([n,x,y,r,op],i)=>{const y0=i?Math.round((ys[i-1]+y)/2):330,y1=i<9?Math.round((y+ys[i+1])/2):1160;return K.hot(i?x-r-40:30,y0,i?x+r+240:420,y1,'/horoscope?open='+op,n,30)}).join('')
  +K.hot(590,420,900,870,'/horoscope?open=sign','Your sign: '+cap(k))+K.hot(232,1325,752,1425,'/discover/calendar','Cosmic Calendar',48)}},

oracle:{title:'Oracle',sub:'Guidance, insight and deeper<br>meaning for your journey.',foot:'#dfe3df',
 build:K=>K.t(480,579,'Dreams','k-lab','font-size:37px')+K.t(228,856,'Kassandra','k-lab','font-size:32px;transform:translate(-50%,-50%) rotate(4deg)')
  +K.t(736,856,'Synchronicity','k-lab','font-size:28.5px;transform:translate(-50%,-50%) rotate(-4deg)')+K.t(480,1054,'Tarot','k-lab','font-size:37px')
  +K.tw([[420,430,0],[640,470,1.4],[700,640,2.6],[300,640,3.3],[540,945,.8]])
  +K.hot(335,385,625,625,'/discover/dreams','Dreams',60)+K.hot(100,610,372,905,'/kassandra','Kassandra',60)
  +K.hot(588,610,862,905,'/discover/signs','Synchronicity',60)+K.hot(335,885,625,1110,'/tarot/spreads','Tarot',60)},

elements:{title:'Elements',sub:'Stones, herbs and the lights within,<br>gathered for your days.',foot:'#dfe3df',
 build:K=>K.t(157,935,'Crystals')+K.t(372,935,'Herbal<br>Cup','k-lab','font-size:31px')+K.t(585,935,'Sacred<br>Smoke','k-lab','font-size:31px')+K.t(800,935,'Chakras')
  +K.tw([[160,620,0],[480,560,1.5],[800,620,2.4],[372,650,3.2]])
  +K.hot(48,570,264,990,'/elements/crystals','Crystals')+K.hot(266,570,478,990,'/elements/drink','Herbal Cup')
  +K.hot(480,570,692,990,'/elements/burn','Sacred Smoke')+K.hot(694,570,912,990,'/elements/chakras','Chakras')},

journal:{title:'Journal',sub:'A personal space for reflection,<br>intention and discovery.',foot:'#c9d6dc',
 build:K=>{const S=[[300,660,'My Pages','Your days, in<br>your own words.','/tarot/pages',[130,470,470,750]],[672,660,'Intentions &amp; Gratitude','What you nurture<br>and appreciate.','/tarot/practice',[490,470,850,750]],
   [300,892,'My Readings','Everything the<br>Oracle has told you.','/discover/readings',[130,752,470,1010]],[672,892,'My Library','The words you have<br>chosen to keep.','/tarot/library',[490,752,850,1010]]];
  return S.map(([x,y,h,d])=>K.t(x,y,h,'k-h','font-size:'+(h.length>20?27:40)+'px')+K.t(x,y+52,d,'k-d')).join('')
  +K.t(480,1180,'Write in My Journal','k-h','font-size:39px')
  +S.map(([, ,h,,go,[a,b,c,e]])=>K.hot(a,b,c,e,go,h.replace('&amp;','and'))).join('')+K.hot(262,1122,704,1238,'/tarot/today','Write in My Journal',54)}},

cosmos:{title:'My Cosmos',sub:'Your astrological world<br>and personal insights.',foot:'#8f8a55',
 build:K=>{const S=[[290,580,'My Cosmic Identity','Your Sun, Moon<br>and Rising.','/you/identity',[120,372,458,664]],[668,580,'My Birth Chart','Your chart and<br>your transits now.','/you/chart',[500,372,838,664]],
   [290,822,'My Numbers','Life Path, name<br>and year.','/discover/numerology',[120,686,458,918]],[668,822,'My Relationships','Your people and<br>how you meet.','/you/people',[500,686,838,918]]];
  return S.map(([x,y,h,d])=>K.t(x,y,h,'k-h','font-size:36px')+K.t(x,y+44,d,'k-d','font-size:23.5px')).join('')
  +K.t(512,968,'Settings','k-h','font-size:39px')+K.t(512,1006,'Membership, account, notifications &amp; ritual times.','k-d','font-size:22px')
  +K.tw([[200,420,0],[610,430,1.7],[230,720,2.9],[640,720,.9]])
  +S.map(([, ,h,,go,[a,b,c,e]])=>K.hot(a,b,c,e,go,h,40)).join('')+K.hot(250,932,778,1036,'/you/preferences','Settings',50)},
 /* your own lights and Life Path, sent by the app, replace the general lines */
 prof:p=>{const d=document.querySelectorAll('#art .k-d');if(!d.length)return;
  if(p.need&&!p.moon)d[0].innerHTML=p.sun?p.sun+' Sun.<br>'+p.need.replace('Add your birth details','Add your birth details.'):d[0].innerHTML;
  else if(p.sun&&p.moon)d[0].innerHTML=p.sun+' Sun, '+p.moon+' Moon'+(p.rising?'<br>and '+p.rising+' Rising.':'.<br>Add your birth time.');
  if(p.lp)d[2].innerHTML='Life Path '+p.lp+', name<br>and year.'}}
};
})();
