/* The five-tab design's own memory. Pages, dreams, readings, whispers and birth details live in the same account tables as
   before, so both designs show the same things. What is new here (intentions, practices, the Inner Cosmos, the Path) is
   kept as small dated notes inside the profile's settings: each note carries the time it was changed, and the newest wins. */
(function(){
'use strict';
const C=window.KosmiaCloud,K=window.KosmiaSky,X=window.KTEXT,DAY=864e5,LS='kosmia.n5';
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const blank=()=>({uid:'',email:'',profile:{},D:{},journal:[],fortunes:[],bookmarks:[],readings:[],drop:[]});
let S=blank(),onChange=()=>{},onFail=()=>{};
const lsKey=()=>LS+':'+((C.user&&C.user.id)||'device');
const keep=()=>{try{localStorage.setItem(lsKey(),JSON.stringify(S))}catch(e){}};
function open(){S=blank();try{const o=JSON.parse(localStorage.getItem(lsKey())||'null');if(o)S=Object.assign(blank(),o)}catch(e){}
 if(C.user){S.uid=C.user.id;S.email=C.user.email||''}}
/* ---------- time ---------- */
const TZ=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const today=(d=new Date())=>K.ymdIn(TZ,d);
const addD=(k,n)=>K.ymdUTC(K.parseYmd(k)+n*DAY);
const diff=(a,b)=>Math.round((K.parseYmd(b)-K.parseYmd(a))/DAY);
const say=(k,o)=>new Intl.DateTimeFormat('en-GB',Object.assign({timeZone:'UTC'},o||{weekday:'long',day:'numeric',month:'long'})).format(new Date(k+'T12:00:00Z')).replace(',','');
const h12=()=>get('prefs',{}).clock==='12';
const clock=d=>new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:h12()?'numeric':'2-digit',minute:'2-digit',hour12:h12()}).format(d);
const hour=()=>+new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',hourCycle:'h23'}).format(new Date());
const city=()=>(TZ.split('/').pop()||'UTC').replace(/_/g,' ');
/* ---------- dated notes ---------- */
const get=(k,d)=>{const x=S.D[k];return x&&x.d!=null?x.d:d};
let pushT=0,pushing=null;
function set(k,d){S.D[k]={d,u:Date.now()};keep();if(!C.user)return;clearTimeout(pushT);pushT=setTimeout(push,700)}
const patch=(k,o)=>set(k,Object.assign({},get(k,{}),o));
const newest=(a,b)=>{const o=Object.assign({},a);let ch=false;for(const k in b)if(!o[k]||(b[k].u||0)>(o[k].u||0)){o[k]=b[k];ch=true}return [o,ch]};
function push(){clearTimeout(pushT);if(!C.user)return Promise.resolve();if(pushing)return pushing.then(push);
 const uid=C.user.id;
 pushing=(async()=>{const st=await C.readSettings(),far=st.n5||{};const [mine]=newest(S.D,far);if(!C.user||C.user.id!==uid)return;S.D=mine;keep();
  const [,ch]=newest(far,mine);if(ch)await C.patchProfile({settings:Object.assign({},st,{n5:mine})});S.late=false})()
  .catch(()=>{S.late=true;onFail()}).finally(()=>{pushing=null;keep()});return pushing}
/* ---------- the account ---------- */
let pulledAt=0;
async function pull(){if(!C.user)return;const uid=C.user.id;const R=await C.pull();if(!C.user||C.user.id!==uid)return;
 pulledAt=Date.now();S.uid=uid;S.email=C.user.email||'';
 const p=R.profile||{};S.D=newest(S.D,(p.settings||{}).n5||{})[0];
 S.profile={sign:p.sign||'',name:p.name||p.full_name||'',fullName:p.full_name||'',birth:p.birth_consent&&p.birth?p.birth:(S.profile.birth&&!S.profile.consent?S.profile.birth:deviceBirth()),consent:!!(p.birth_consent&&p.birth)};
 // pages written here that have not reached the account yet stay, and are sent again
 const wait=S.journal.filter(j=>j.dy),ids=new Set(wait.map(j=>j.id)),gone=new Set(S.drop);
 S.journal=wait.concat(R.journal.filter(j=>!ids.has(j.id)&&!gone.has(j.id)).map(j=>({id:j.id,day:j.day,kind:j.kind,title:j.title||'',body:j.body||'',at:j.created_at,data:j.data||{}})));
 S.fortunes=R.fortunes;S.readings=R.readings;
 const bw=S.bookmarks.filter(b=>b.dy),bi=new Set(bw.map(b=>b.id));
 S.bookmarks=bw.concat(R.bookmarks.filter(b=>!bi.has(b.id)).map(b=>({id:b.id,kind:b.kind,ref:b.ref,data:b.data||{},at:b.created_at})));
 keep();wait.forEach(sendPage);bw.forEach(sendBm);[...gone].forEach(dropPage);if(Object.keys(S.D).length)push();onChange()}
// birth details kept only on this device by the present app
function deviceBirth(){try{const o=JSON.parse(localStorage.getItem('kosmia.v1')||'null');if(o&&(!o.email||o.email===S.email)&&o.birth&&o.birth.date)return o.birth}catch(e){}return null}
async function saveProfile(o){Object.assign(S.profile,o);keep();chartC.k='';if(!C.user)return;const P=S.profile;
 const row={name:P.name||'',full_name:P.fullName||''};if(P.sign)row.sign=P.sign;
 if('birth' in o||'consent' in o){row.birth_consent=!!P.consent;row.birth=P.consent&&P.birth?P.birth:null}
 await C.patchProfile(row)}
/* ---------- pages ---------- */
const clean=j=>({id:j.id,day:j.day,kind:j.kind,title:j.title,body:j.body,data:j.data});
const flight={};
function sendPage(j){if(!C.user){return Promise.resolve(false)}
 const go=()=>{const v=j.v||0;return C.putJournal(clean(j)).then(()=>{if((j.v||0)===v)delete j.dy;keep();return true},()=>{onFail();return false})};
 return flight[j.id]=(flight[j.id]||Promise.resolve()).then(go)}
function savePage(j){j.dy=1;j.v=(j.v||0)+1;if(!S.journal.includes(j)){const i=S.journal.findIndex(x=>x.id===j.id);if(i>=0)S.journal[i]=j;else S.journal.push(j)}keep();return sendPage(j)}
function dropPage(id){S.journal=S.journal.filter(j=>j.id!==id);if(!S.drop.includes(id))S.drop.push(id);keep();if(!C.user)return Promise.resolve();
 return (flight[id]||Promise.resolve()).then(()=>C.dropJournal(id)).then(()=>{S.drop=S.drop.filter(x=>x!==id);keep()},()=>onFail())}
const dayPage=(k=today())=>S.journal.find(j=>j.day===k&&j.data&&j.data.src==='day');
function writeDay(k,body,data){let p=dayPage(k);
 if(!p)p={id:uuid(),day:k,kind:'reflection',title:'',body:'',at:new Date().toISOString(),data:{src:'day',phase:K.moon(new Date()).name}};
 p.body=body;p.data=Object.assign({},p.data,data||{});return savePage(p).then(ok=>({p,ok}))}
const pages=()=>{const o=S.journal.filter(j=>(j.body||'').trim()||(j.title||'').trim()).map(j=>({id:j.id,day:j.day,at:j.at||'',kind:j.kind,title:j.title,text:j.body,mood:(j.data||{}).mood||'',j}));
 S.fortunes.forEach(f=>{if((f.note||'').trim())o.push({id:'f:'+f.day,day:f.day,at:'',kind:'whisper',title:'On your Whisper',text:f.note,mood:''})});
 return o.sort((a,b)=>a.day===b.day?(a.at<b.at?1:-1):a.day<b.day?1:-1)};
/* ---------- readings and other kept things ---------- */
function sendBm(b){if(!C.user)return Promise.resolve();return C.saveBookmark({id:b.id,kind:b.kind,ref:b.ref,data:b.data}).then(()=>{delete b.dy;keep()},()=>onFail())}
function saveBm(kind,ref,data){let b=S.bookmarks.find(x=>x.kind===kind&&x.ref===ref);if(b)b.data=data;else{b={id:kind==='chat'||kind==='dream'||kind==='sign'||kind==='tarot'?ref:uuid(),kind,ref,data,at:new Date().toISOString()};S.bookmarks.push(b)}b.dy=1;keep();return sendBm(b)}
function dropBm(b){S.bookmarks=S.bookmarks.filter(x=>x!==b);keep();return C.user?C.deleteBookmark(b.kind,b.ref):Promise.resolve()}
/* ---------- the whisper: the same card the present app turns on the same day ---------- */
const DECK=(window.KOSMIA_WHISPERS||[]).map(a=>({id:a[0],title:a[1],msg:a[3],ref:a[4]}));
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
function seeded(a,seed){a=a.slice();let t=seed;const r=()=>{t=(t+0x6D2B79F5)|0;let x=Math.imul(t^(t>>>15),1|t);x=(x+Math.imul(x^(x>>>7),61|x))^x;return((x^(x>>>14))>>>0)/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const dn=k=>Math.round((K.parseYmd(k)-Date.UTC(2026,0,1))/DAY);
function whisper(k=today()){const f=S.fortunes.find(x=>x.day===k);if(f){const c=DECK.find(c=>c.id===f.card_id);if(c)return c}
 const n=DECK.length,d=dn(k),cyc=Math.floor(d/n),perm=seeded(DECK.map(c=>c.id).sort(),hash(((C.user&&C.user.id)||S.email||'guest')+':'+cyc));
 const seen=new Set(S.fortunes.filter(x=>x.day!==k&&Math.floor(dn(x.day)/n)===cyc).map(x=>x.card_id)),i=((d%n)+n)%n;
 for(let j=0;j<n;j++){const id=perm[(i+j)%n];if(!seen.has(id))return DECK.find(c=>c.id===id)}return DECK.find(c=>c.id===perm[i])}
const fortune=k=>S.fortunes.find(x=>x.day===k);
function turnWhisper(k,saved){const c=whisper(k);let f=fortune(k);if(f&&(saved==null||f.saved===saved))return;if(!f){f={day:k,card_id:c.id,saved:false,note:''};S.fortunes.push(f)}if(saved!=null)f.saved=saved;keep();if(C.user)C.saveFortune(k,f.card_id,f.saved,f.note)}
/* ---------- birth chart ---------- */
const chartC={k:'',c:null};
function chart(){const b=S.profile.birth;if(!window.Astronomy||!b||!/^\d{4}-\d\d-\d\d$/.test(b.date||''))return null;
 const x=Object.assign({},b);if(!x.tz){x.unk=true;x.tz=TZ}const k=JSON.stringify(x);if(chartC.k!==k){chartC.k=k;try{chartC.c=K.chart(x)}catch(e){chartC.c=null}}return chartC.c}
const SID=K.SIGN_NAMES.map(s=>s.toLowerCase());
const sunSign=()=>{const c=chart();return c?SID[c.pl[0].sign]:S.profile.sign||''};
/* ---------- a day ---------- */
const day=(k=today())=>get('day:'+k,{});
const setDay=(o,k=today())=>patch('day:'+k,o);
const did=x=>{const d=day();if((d.done||{})[x])return;setDay({done:Object.assign({},d.done,{[x]:1})})};
/* ---------- the path ---------- */
const path=()=>get('path',null);
/* a star is lit when the day's one invitation is marked complete. Before the day kept in p.one, an intention or a page was enough,
   and those stars stay lit.
   One a day; the path's day is the next star to light, so nobody falls behind */
function lit(p=path()){if(!p||!p.start)return [];const o=[],e=p.status==='ended'&&p.endedOn?p.endedOn:today(),W={};(S.journal||[]).forEach(j=>{if(j.day&&(j.body||'').trim()&&(!j.at||today(new Date(j.at))===j.day))W[j.day]=1});for(let k=p.start,i=0;k<=e&&i<1500&&o.length<90;k=addD(k,1),i++){const x=get('day:'+k,{});if(((x.done||{}).practice&&x.pr)||(!(p.one&&k>=p.one)&&((x.prs&&x.prs.length)||x.int||W[k])))o.push(k)}return o}
function pathDay(p=path()){if(!p||!p.start)return 0;const l=lit(p);return Math.min(90,l.length+(l[l.length-1]===today()?0:1))}
const season=(p=path())=>p&&p.seasons?Math.min(2,Math.floor((Math.max(1,pathDay(p))-1)/30)):0;
const weekN=(p=path())=>Math.floor((Math.max(1,Math.min(90,pathDay(p)))-1)/7)+1;
const live=(p=path())=>!!(p&&p.start&&(p.status==='active'||p.status==='paused')&&lit(p).length<90);
const isoWk=()=>{const w=K.isoWeek(today());return w.y+'-W'+w.w};
const weekKey=()=>live()?`wk:${path().id}:${weekN()}`:`wk:free:${isoWk()}`;
function fromCat(qs,seed,n=5,skip=[]){let l=X.PRAC.filter(p=>qs.includes(p.q)&&!skip.includes(p.t+'.')&&!skip.includes(p.t));if(l.length<n)l=l.concat(X.PRAC.filter(p=>!l.includes(p)&&!skip.includes(p.t)));return seeded(l,hash(seed)).slice(0,n).map(p=>({id:p.id,t:p.t,sub:p.s,how:p.how,why:''}))}
function week(){const k=weekKey(),w=get(k,null);if(w)return w;const p=path();
 return {inv:live()?fromCat((X.SEASONS.find(s=>s.t===p.seasons[season()].t)||X.SEASONS[season()]).q,k):fromCat(Object.keys(X.QUAL),k),soft:1}}
const setWeek=w=>set(weekKey(),w);
/* today's practice: one chosen today, else the next open invitation of the week */
function practice(){const d=day();if(d.pr)return d.pr;const w=week(),o=w.inv.filter(i=>!i.st);const i=o.length?o[0]:null;
 if(i)return Object.assign({wk:weekKey()},i);
 if(live()){const p=path(),x=fromCat((X.SEASONS.find(s=>s.t===p.seasons[season()].t)||X.SEASONS[season()]).q,weekKey()+':'+pathDay(),1,w.inv.map(i=>i.t))[0];if(x)return x}
const c=X.PRAC[Math.abs(dn(today()))%X.PRAC.length];return {id:c.id,t:c.t,sub:c.s,how:c.how,why:''}}
/* ---------- the Inner Cosmos ---------- */
const QID=(c,i)=>`C0${c+1}Q${String(i+1).padStart(2,'0')}`;
const ans=()=>get('ans',{});
const answered=c=>KBANK[c].q.filter((_,i)=>(ans()[QID(c,i)]||'').length).length;
const forAI=cs=>cs.flatMap(c=>KBANK[c].q.map((q,i)=>({id:QID(c,i),q:q[0],a:[...(ans()[QID(c,i)]||'')].map(l=>q[1]['ABCDEF'.indexOf(l)])})).filter(x=>x.a.length));
const chosen=id=>{const c=+id[2]-1,i=+id.slice(4)-1,q=(KBANK[c]||{q:[]}).q[i];return q?[...(ans()[id]||'')].map(l=>q[1]['ABCDEF'.indexOf(l)]).filter(Boolean):[]};
const chap=c=>get('chap:'+c,{});
const doneCh=()=>[0,1,2,3,4].filter(c=>chap(c).done);
const ptN=()=>Object.keys(S.D).filter(k=>/^pt:\d+$/.test(k)&&S.D[k].d).map(k=>+k.slice(3)).sort((a,b)=>b-a);
const portrait=n=>{const l=ptN();return l.length?get('pt:'+(n||l[0]),null):null};
const portraitText=()=>{const p=portrait();return p?[p.title+', '+p.line+'.',...p.body,'Growth themes: '+(p.themes||[]).map(t=>t.t).join('; '),p.corr?'Their correction: '+p.corr:''].join('\n'):''};
/* ---------- consent, one switch each; every one is off until the reader turns it on ---------- */
const may=k=>!!get('consent',{})[k];
const allow=(k,v)=>patch('consent',{[k]:!!v});
/* ---------- the writing ---------- */
const inner=b=>C.api('/api/inner',b).then(r=>r.json());
let dayP=null,dayK='';
// the day's personal words, asked for once a day; the reader's pages are included only with their permission
function story(){const L=[];const f=get('focus',[]).filter(x=>x&&x.t);if(f.length)L.push('The themes they chose: '+f.map(x=>x.t+(x.s?' ('+x.s+')':'')).join('; ')+'.');
 const p=path();if(live())L.push(`They are on day ${pathDay()} of a ninety-day path. The season is ${p.seasons[season()].t}: ${p.seasons[season()].s}`);
 if(may('answers')&&portrait())L.push('Their Soul Portrait:\n'+portraitText().slice(0,1800));
 const y=day(addD(today(),-1));if(y.int)L.push(`Yesterday they chose to carry: "${y.int}"${y.rev?`. In the evening they said: ${y.rev}${y.line?', '+y.line:''}`:''}.`);
 if(may('pages'))pages().filter(x=>diff(x.day,today())<=21&&x.day<=today()).slice(0,14).forEach(x=>L.push(`${x.day}: ${x.text.replace(/\s+/g,' ').slice(0,420)}`));
 return L.join('\n')}
function daily(){const k=today(),have=get('daily',null);if(have&&have.day===k)return Promise.resolve(have);if(!C.user||!sunSign()||get('prefs',{}).noPersonal)return Promise.resolve(null);
 if(dayP&&dayK===k)return dayP;dayK=k;const c=whisper(k),ch=chart(),m=K.moon(new Date());
 dayP=C.daily({day:k,name:(S.profile.name||'').split(/\s+/)[0],sign:sunSign(),natal:ch?ch.pl.filter(p=>!(p.n==='Moon'&&ch.moonRange)).map(p=>`${p.n} ${K.SIGN_NAMES[p.sign]}`).join(', '):'',sky:`The Moon is ${m.name.toLowerCase()} in ${K.SIGN_NAMES[m.sign]}.`,story:story(),memory:may('pages')?get('memory',''):'',card:{id:c.id,title:c.title,msg:c.msg,ref:c.ref,words:[]}})
  .then(r=>{if(!r||!r.body)return null;const d={day:k,body:r.body,question:r.question||'',carry:r.carry||[]};set('daily',d);if(r.memory&&may('pages'))set('memory',r.memory);return d}).catch(()=>{dayP=null;return null});
 return dayP}
// the general words for the day, from the reader's sign and the real sky
function general(){const s=sunSign();if(!s||!window.KosmiaForecast)return null;const r=KosmiaForecast.write(K,s,'overview','daily',K.period('daily',TZ),TZ);return r}
/* the auth listener may have forgotten who was signed in by now, so the caller says whose memory to clear */
function wipe(id){S=blank();try{['kosmia.n5:','kosmia.n5.draft:'].forEach(k=>localStorage.removeItem(k+(id||'device')))}catch(e){}}
window.KD={get S(){return S},C,K,X,TZ,uuid,open,pull,push,keep,get,set,patch,today,addD,diff,say,clock,hour,city,h12,saveProfile,savePage,dropPage,dayPage,writeDay,pages,saveBm,dropBm,whisper,fortune,turnWhisper,chart,sunSign,day,setDay,did,path,lit,pathDay,season,weekN,live,weekKey,week,setWeek,fromCat,practice,QID,ans,answered,forAI,chosen,chap,doneCh,ptN,portrait,portraitText,may,allow,inner,daily,general,wipe,hash,dn,
 stale:()=>Date.now()-pulledAt>6e4,on(a,b){onChange=a;onFail=b}};
})();
