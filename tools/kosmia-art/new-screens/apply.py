import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R='C:/Users/eRic-/Downloads/kosmia/kosmia/public/new/'
# ---- page: old place styles out, new ones in
L=open(R+'index.html',encoding='utf8').read().replace('\r\n','\n').split('\n')
rm=set()
for a,b in((246,339),(341,352),(392,405),(431,431),(435,441),(484,513),(523,524)):rm.update(range(a,b+1))
out=[l for i,l in enumerate(L,1) if i not in rm]
k=out.index('</style></head><body><div id="st"></div>')
h='\n'.join(out[:k])+open('new.css',encoding='utf8').read()+'\n'.join(out[k:])
h=h.replace('content="#faf3e5"','content="#14233f"').replace('background:#efe6d3','background:#14233f')
open('new/index.html','w',encoding='utf8',newline='\n').write(h)
# ---- script
s=open(R+'app.js',encoding='utf8').read().replace('\r\n','\n')
def sub(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
i=s.index('/* ---------- the five places ---------- */');j=s.index('/* ---------- Journal: the living book ---------- */')
s=s[:i]+open('places.js',encoding='utf8').read()+'\n'+s[j:]
a=s.index('/* which painted place each tab shows');b=s.index("const st=document.getElementById('st');");s=s[:a]+s[b:]
sub("orn=`<div class=\"orn\">${STAR}</div>`","orn='<div class=\"orn\"></div>'")
a=s.index(" else if(J.tab==0)h=`<h2>${day}</h2>");b=s.index(" else if(J.edit!=null){const x=J.read")
s=s[:a]+""" else if(J.tab==0){const w=J.draft.trim(),gd=J.mode!='free',F=V9('<path d="M20 4C12 4.500 7 9 6 17M6 17c4 .5 8-1 10-4.500c-1.500.3-2.500.2-3.500-.2c3-.3 5-1.500 6-3.500M4.500 20.500L6 17"/>'),N=V9('<path d="M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500zM14 6.500l3.500 3.500"/>');
  h=`<h2>${day}</h2>${orn}<div class="jph"></div><p class="q"${Q.length>75?' style="font-size:35px"':Q.length>44?' style="font-size:41px"':''}>${esc(Q)}</p>${carry()||(gd?'':'<p class="q2">A space to reflect, explore and be honest with yourself.</p>')}<div class="lines">${esc(J.draft)}</div><div class="jbt">${w?`<button class="bp iv" data-go="closing" style="left:0;width:338px">Closing reflection</button>`:`<button class="bp iv" data-j="${gd?'free':'guided'}" style="left:0;width:338px">${F}${gd?'Free writing':'Guided reflection'}</button>`}<button class="bp gd" data-j="write" style="right:0;width:372px">${N}${w?'Continue':'Begin writing'}</button></div>`}
"""+s[b:]
sub("pg.innerHTML=h;sJ.dataset.tab=J.tab;","pg.innerHTML=h;pg.classList.toggle('home',J.tab==0&&!J.writing);sJ.classList.toggle('wr',!!J.writing);sJ.dataset.tab=J.tab;placeTabs();")
sub("function turn(fn){","""/* the tab in front is the wide one; the other two take what is left */
const TABX=[[[62,350],[412,222],[632,220]],[[92,190],[284,310],[648,190]],[[92,208],[302,214],[546,300]]];
const placeTabs=()=>$$('.j-tabs button').forEach((b,i)=>{const [x,w]=TABX[J.tab][i];b.style.left=x+'px';b.style.width=w+'px'});
function turn(fn){""")
sub("V.places=null;V.hs=null;V.hso=0;","V.places=null;V.hs=null;V.hso=0;st.classList.remove('ko','kd');")
sub("$('.dock',sheet).hidden=!P.dock;shown=k;","$('.dock',sheet).hidden=!P.dock;st.classList.toggle('ko',!!P.lock||base(k)==='oracle');st.classList.toggle('kd',!!P.dock);shown=k;")
sub(" close(){closeW(true)},back(){closeW()},"," close(){closeW(true)},back(){closeW()},lsp(){V.lsp=!V.lsp;paint()},")
sub(""" if(b=c('#tab-e button')){carE.set(+b.dataset.i);return}
 if(b=c('#car-e .wa:not(.cur)')){carE.set(+b.dataset.n);return}
""",""" if(b=c('.nc')){if(b.classList.contains('cur')){const k=b.dataset.k;k=='reflect'?toPage('guided'):openW(k)}else turnT(+b.dataset.i);return}
 if(b=c('.o-tl')){const i=+b.dataset.or;i===O.i?openW(ORC[i][0]):orc(i);return}
""")
sub("st.style.setProperty('--x',Math.max(0,H-1634)+'px')}","st.style.setProperty('--x',Math.max(0,H-1634)+'px');heavens()}")
sub("const autoMode=()=>{const h=D.hour();return h>=17||h<4?'pm':'am'};","""/* evening from six until sunrise; the change happens by itself only when the hour turns, so a choice made by hand stands */
const autoMode=()=>isEve(nowH())?'pm':'am';let lastAuto='';
const hour=()=>{const a=autoMode();if(a!==lastAuto){lastAuto=a;mode(a);front()}else heavens()};
/* the first invitation still open comes to the front */
const front=()=>{const m=T.mode,i=ROWS[m].map(r=>r[0]),n=(m==='am'?['perspective','intention','horoscope']:i).find(k=>!(T.ok||{})[k]);turnT(n?i.indexOf(n):0)};""")
sub("if(lastDay){commit();V.noDaily='';mode(autoMode())}lastDay=D.today();loadDraft()}","if(lastDay){commit();V.noDaily=''}lastDay=D.today();loadDraft();V.fr=1}")
sub(" paint();if(!J.writing&&J.edit==null)jr();if(stack.length&&!sheet"," paint();if(V.fr){V.fr=0;front()}if(!J.writing&&J.edit==null)jr();if(stack.length&&!sheet")
sub("else{refresh();if(C.user&&D.stale())","else{refresh();hour();if(C.user&&D.stale())")
sub("mode(autoMode());carE.set(0,false);","hour();orc(1);setInterval(()=>{if(!document.hidden)hour()},60000);")
sub("window.KApp={W,V,J,stack,openW,closeW,mode,carE,show,A,T};","window.KApp={W,V,J,stack,openW,closeW,mode,show,A,T,turnT,orc,heavens,rise};")
open('new/app.js','w',encoding='utf8',newline='\n').write(s)
print('ok',len(s))
