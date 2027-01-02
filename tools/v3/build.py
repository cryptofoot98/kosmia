# Builds Kosmia (/v3, where every address of the site leads) from the sources beside this file: base/ holds the four places,
# the chart, the account and the texts; the rest is the living home, the windows and the glass.
# Run from anywhere: python tools/v3/build.py. It writes public/v3 (index.html, app.js, scene.js, sun.js, zones.js, sw.js, the shared scripts, the manifest).
# The painted layers in public/v3/a/s come from tools/kosmia-art/living-landscape (gen.py paints, proc.py cuts).
import os, shutil, json
H=os.path.dirname(os.path.abspath(__file__))+'/'; R=H+'base/'; O=H+'../../public/v3/'
os.makedirs(O+'a',exist_ok=True)
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:70]); return s.replace(a,b)
# ---------- index.html ----------
h=open(R+'index.html',encoding='utf-8').read()
h=sub(h,"#app{width:min(100vw,390px);height:min(100dvh,664px);position:relative;isolation:isolate;overflow:hidden;background:var(--paper);box-shadow:0 20px 70px #172c4033;border:1px solid #b29b68;display:flex;flex-direction:column}",
 "#frame{width:min(100vw,390px);height:min(100dvh,664px);position:relative;isolation:isolate;overflow:hidden;background:#2b4562;box-shadow:0 20px 70px #172c4033;border:1px solid #b29b68}\n#scene{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.4s}#frame.lit #scene{opacity:1}\n#app{position:absolute;inset:0;overflow:hidden}")
h=sub(h,'#app:after{content:"";position:absolute;inset:6px;pointer-events:none;border:1px solid #bba37577;z-index:10;border-radius:4px}\n','')
h=sub(h,"@media(max-width:500px){#app{width:100vw;height:100dvh;border:0;box-shadow:none}}","@media(max-width:500px){#frame{width:100vw;height:100dvh;border:0;box-shadow:none}}")
h=sub(h,"@media(min-width:501px) and (min-height:665px){#app{border-radius:12px}}","@media(min-width:501px) and (min-height:665px){#frame{border-radius:12px}}")
NEW=''.join(open(H+f,encoding='utf-8').read() for f in ('home.css','glass.css','icons.css','windows.css'))
h=sub(h,"@media(prefers-reduced-motion:reduce)",NEW+"\n@media(prefers-reduced-motion:reduce)")
h=sub(h,'<main id="app" aria-label="Kosmia"></main>','<main id="frame" aria-label="Kosmia"><canvas id="scene" aria-hidden="true"></canvas><div id="app"></div></main>')
h=sub(h,'<script src="app.js"></script>','<script src="app.js"></script><script src="zones.js"></script><script src="sun.js"></script><script src="scene.js"></script>')
h=sub(h,'<script src="/sky.js"></script>','<script src="/sky.js"></script><script src="/forecast.js"></script>')   # the horoscopes of the main app
open(O+'index.html','w',encoding='utf-8',newline='\n').write(h)
# ---------- app.js ----------
s=open(R+'app.js',encoding='utf-8').read()
s=sub(s,"profile: null, off: 0, tab: 'Today',","profile: null, off: 0, tab: '',")
s=sub(s,"if (go && S.tab === 'Today' && !stack.length) ACT.reveal();","if (go && (!S.tab || S.tab === 'Today') && !stack.length) ACT.reveal();")
a=s.index("function render() {"); b=s.index("/* ---------- sheets ---------- */")
s=s[:a]+open(H+'render.js',encoding='utf-8').read()+"\n"+s[b:]
s=sub(s,"function go(tab) { S.tab = tab; stack = []; save(); render(); app.querySelector('#screen').scrollTop = 0; }","function go(tab) { S.tab = PLACES[tab] ? tab : ''; stack = []; save(); render(); const sc = app.querySelector('#screen'); if (sc) sc.scrollTop = 0; }")
s=sub(s," tab: go, open, push, swap, close, closeall: closeAll, go: route,"," tab: go, home() { if (S.tab) go(''); }, open, push, swap, close, closeall: closeAll, go: route,")
s=sub(s,"f = app.querySelector('.cardflip'); if (f) f.classList.add('open'); vib();","f = app.querySelectorAll('.cardflip'); f.forEach(x => x.classList.add('open')); vib();")
s=sub(s," if (e.target.closest('.hero')) swipe = {k: 'phase', x: t.clientX, y: t.clientY}; else if (e.target.closest('#jhero')) swipe = {k: 'con', x: t.clientX, y: t.clientY};",
 " const pn = e.target.closest('.panel'); if (!pn) return;\n swipe = {k: e.target.closest('.hero') ? 'phase' : e.target.closest('#jhero') ? 'con' : 'panel', x: t.clientX, y: t.clientY, top: pn.scrollTop <= 0 && !e.target.closest('.famrow,.wheel')};")
s=sub(s," if (!swipe) return; const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, k = swipe.k; swipe = null;\n if (k === 'sheet') { if (dy > 90 && Math.abs(dx) < 60) close(); return; }",
 " if (!swipe) return; const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, k = swipe.k, top = swipe.top; swipe = null;\n if (k === 'sheet') { if (dy > 90 && Math.abs(dx) < 60) close(); return; }\n if (top && dy > 90 && Math.abs(dx) < 60) return ACT.home();   // a place is pulled down, back to the landscape\n if (k === 'panel') return;")
s=sub(s,"app.addEventListener('scroll', e => { if (e.target.id === 'screen') app.querySelector('.header').classList.toggle('solid', e.target.scrollTop > 40); }, true);\n","")
s=sub(s,"document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length && !(stack[0] === 'welcome')) close(); });","document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (stack.length) { if (stack[0] !== 'welcome') close(); } else ACT.home(); });")
s=sub(s," if (!S.phase || !S.days[ymd()]) {"," S.tab = '';   // Kosmia always opens on the landscape\n if (!S.phase || !S.days[ymd()]) {")
s=sub(s,"/* sideways on the Today picture changes morning and evening; sideways on the sky changes constellation; a sheet is pulled down */","/* sideways on Today changes morning and evening; sideways on the sky changes constellation; a sheet or a place is pulled down */")
# the horoscope, the profile and the subscription page; About keeps only what is about Kosmia
s=sub(s,"function begin() {",open(H+'more.js',encoding='utf-8').read()+open(H+'account.js',encoding='utf-8').read()+open(H+'windows.js',encoding='utf-8').read()+open(H+'places.js',encoding='utf-8').read()+open(H+'paint.js',encoding='utf-8').read()+"function begin() {")
s=sub(s,"(50 + 44 * Math.cos(a))","(50 + 35.5 * Math.cos(a))"); s=sub(s,"(50 + 44 * Math.sin(a))","(50 + 35.5 * Math.sin(a))")   # the planets sit on the painted dial
s=sub(s,"!e.target.closest('textarea,input,.famrow')) swipe = {k: 'sheet'","!e.target.closest('textarea,input,.famrow,.snaps,.strip,.ribbon')) swipe = {k: 'sheet'")
s=sub(s,"if (q) s.scrollTop = Math.max(0, q.offsetTop - 14);","if (q) s.scrollTop = s.querySelectorAll('.kq').length < 2 ? 0 : q.offsetTop - 14;")
s=sub(s," app.append(el); if (keep) el.firstElementChild.scrollTop = keep;"," app.append(el); paint(el); if (keep) el.firstElementChild.scrollTop = keep;")
a=s.index("<div class=\"rows\">${C ? act('My account', signed() ? 'Signed in · saved across your devices'"); b=s.index("${act('Move to the next day'",a)
s=s[:a]+'<div class="rows">'+s[b:]
s=sub(s,"window.KV = {get S() { return S; }, J, day, chart, open, go, ACT, P, written};","window.KV = {get S() { return S; }, J, day, chart, open, go, ACT, P, written, now};")
open(O+'app.js','w',encoding='utf-8',newline='\n').write(s)
for f in ['text.js','engine.js','daysky.js','content.js','bank.js']: shutil.copyfile(R+f,O+f)
for f in ['scene.js','sun.js','zones.js','sw.js']: shutil.copyfile(H+f,O+f)
# the painted icons (tools/kosmia-art/living-landscape/icons.py paints, cut.py cuts) are kept in public/v3/a/i
for f in ['morning.jpg','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png','badge-96.png']: shutil.copyfile(R+'a/'+f,O+'a/'+f)
m=json.load(open(R+'manifest.webmanifest',encoding='utf-8')); m['start_url']=m['scope']='/v3/'
open(O+'manifest.webmanifest','w',encoding='utf-8',newline='\n').write(json.dumps(m,indent=2)+'\n')
print('built',len(h),len(s))
