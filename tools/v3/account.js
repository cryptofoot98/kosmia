/* ---------- what was written in the earlier Kosmia ----------
   Once for each account (and once for a browser used without one), the birth details, pages, dreams, readings and people
   kept by the first releases are copied into this one. The originals are only read, never changed. */
const OLDK = 'kosmia-v3-earlier';
const oldText = x => typeof x === 'string' ? x.trim() : Array.isArray(x) ? x.map(oldText).filter(Boolean).join(', ') : x && typeof x === 'object' ? [x.name || x.title, x.text || x.meaning || x.m].map(oldText).filter(Boolean).join(': ') : '';
const oldAt = (day, at) => { const a = Date.parse(at || ''), d = Date.parse((day || '') + 'T12:00:00'); return d && (!a || ymd(new Date(a)) !== day) ? d : a || d || Date.now(); };
function bring(o) {
 const before = S.journal.length + S.people.length, arr = x => Array.isArray(x) ? x.filter(y => y && typeof y === 'object') : [];
 const add = (id, kind, title, body, day, at) => {
  title = oldText(title).slice(0, 120); body = oldText(body); id = 'old-' + id; if ((!title && !body) || S.journal.some(e => e.id === id)) return;
  const t = oldAt(day, at); S.journal.push({id, at: t, day: /^\d{4}-\d\d-\d\d$/.test(day || '') ? day : ymd(new Date(t)), kind, title: title || KINDS[kind], body, data: {earlier: 1}});
 };
 const lines = (...l) => l.map(oldText).filter(Boolean).join('\n\n');
 const cards = l => arr(l).map(c => (c.pos ? c.pos + ': ' : '') + (c.name || (card(c.id) || {}).name || '') + (c.rev || c.rv ? ' (reversed)' : '')).filter(Boolean).join('\n');
 const person = (name, date) => { name = oldText(name).slice(0, 40); if (!name || !/^\d{4}-\d\d-\d\d$/.test(date || '') || date < '1900-01-01' || date > ymd(new Date()) || S.people.some(p => p.name === name && p.date === date)) return; S.people.push({name, date, rel: 'Friend'}); };
 arr(o.journal).filter(j => oldText(j.title) || oldText(j.body)).forEach(j => add(j.id, {intention: 'intention', dream: 'dream', synchronicity: 'note'}[j.kind] || 'reflection', j.title || (j.kind === 'gratitude' ? 'Gratitude' : j.kind === 'synchronicity' ? 'A synchronicity' : ''), j.body, j.day, j.created_at || j.at));
 arr(o.readings).forEach(r => add(r.id || r.rid || r.day, 'reading', 'Tarot reading', lines(r.question || r.q, cards(r.cards), r.note), r.day || r.date, r.created_at || r.at));
 arr(o.fortunes).filter(f => oldText(f.note)).forEach(f => add('whisper-' + f.day, 'note', 'On your Whisper', f.note, f.day));
 arr(o.bookmarks).forEach(b => {
  const d = b.data || {}, i = d.interp || d.r || {}, day = d.day, at = d.at || b.created_at || b.at;
  if (b.kind === 'dream') add(b.id, 'dream', i.title || 'A dream', lines(d.text, i.meaning, i.beneath, i.reflection, d.note), day, at);
  else if (b.kind === 'sign') add(b.id, 'note', i.title || d.title || 'A sign', lines(d.text || d.q, i.moment, i.symbolism, i.meaning || i.deeper, i.reflection, d.note), day, at);
  else if (b.kind === 'tarot') add(b.id, 'reading', i.title || 'Tarot reading', lines(d.q, cards(d.cards), typeof i === 'string' ? i : lines(i.text, i.meaning, i.reflection), d.note), day, at);
  else if (b.kind === 'chat') add(b.id, 'note', 'Kassandra · ' + (oldText(d.title) || 'a conversation'), arr(d.msgs || d.messages).map(m => (m.role === 'user' ? 'You: ' : 'Kassandra: ') + oldText(m.content || m.text)).join('\n\n'), day, at);
  else if (b.kind === 'person') person(d.name, d.date || (d.birth || {}).date);
 });
 arr(o.connections).forEach(c => { const t = (c.data || {}).them || {}; person(t.name || c.name, t.date); });
 const b = o.birth; let born = false;
 if (b && /^\d{4}-\d\d-\d\d$/.test(b.date || '') && (!S.profile || S.profile.sample)) {
  const geo = b.lat !== '' && b.lat != null && b.lon !== '' && b.lon != null && !!b.tz;
  born = setProfile({name: oldText(o.name).slice(0, 40), birth: {date: b.date, time: b.unk ? '' : b.time || '', unk: !!b.unk || !b.time, place: geo ? b.place || '' : '', lat: geo ? +b.lat : '', lon: geo ? +b.lon : '', tz: geo ? b.tz : ''}});
  if (!born) S.profile = null;
 }
 S.journal.sort((a, b) => a.at - b.at);
 const n = S.journal.length + S.people.length - before; if (n) save();
 return n + (born ? 1 : 0);
}
/* the account's: called once the account's settings have been read */
async function bringAccount(st) {
 if (st.v3old || !C.pull) return 0; const uid = C.user.id; let R;
 try { R = await C.pull(); } catch (e) { return 0; }   // tried again on the next visit
 if (!signed() || C.user.id !== uid) return 0;
 const p = R.profile || {}; V.brought = true;
 return bring({journal: R.journal, readings: R.readings, fortunes: R.fortunes, bookmarks: R.bookmarks, connections: R.connections, birth: p.birth_consent ? p.birth : null, name: p.name || p.full_name});
}
/* this browser's, when it was used without an account */
function bringLocal() {
 try {
  if (localStorage.getItem(OLDK) || (C && C.hasStoredSession && C.hasStoredSession())) return; let n = 0;
  const a = JSON.parse(localStorage.getItem('kosmia.v1') || 'null'), b = JSON.parse(localStorage.getItem('kosmia.n5:device') || 'null');
  if (b && typeof b === 'object') n += bring(Object.assign({}, b, {birth: (b.profile || {}).birth, name: (b.profile || {}).name}));
  if (a && typeof a === 'object' && !a.email) n += bring({journal: a.journal, readings: a.readings, bookmarks: a.bookmarks, connections: a.conns, fortunes: Object.entries(a.notes || {}).map(([day, note]) => ({day, note})), birth: a.birth, name: a.name});
  localStorage.setItem(OLDK, '1'); if (n) V.broughtL = n;
 } catch (e) {}
}

/* ---------- a new password, from the link in the email ---------- */
SH.newpass = () => ({h: sheet('Choose a new password', `<p>Your link worked. Choose the password you would like to use from now on.</p>${fld('np', 'New password', 'password', '', 'autocomplete="new-password"')}${V.err ? `<p class="src err" role="alert">${esc(V.err)}</p>` : ''}${primary(V.abusy ? 'One moment…' : 'Save my new password', 'savepass')}${secondary('Not now', 'close')}`, 'Kosmia')});
Object.assign(ACT, {
 async savepass() {
  if (V.abusy) return; const pw = V.f.np || ''; if (pw.length < 6) { V.err = 'Choose a password of at least six characters.'; return redraw(); }
  V.abusy = true; V.err = ''; redraw();
  try { await C.updatePassword(pw); V.abusy = false; V.f = {}; closeAll(); render(); toast('Your new password is saved.'); }
  catch (e) { V.abusy = false; const m = String((e && e.message) || ''); V.err = /session|missing|expired|jwt/i.test(m) ? 'This link is no longer valid. Ask for a new one from the sign-in page.' : /different|same/i.test(m) ? 'Choose a password you have not used before.' : authMsg(e); redraw(); }
 },
 async delaccount() {
  if (!V.dela) { V.dela = 1; V.delc = 0; return drawSheet(true); } if (V.abusy) return; V.abusy = true; clearTimeout(pushT); pushT = 0;
  try { await C.deleteAccount(); } catch (e) { V.abusy = false; V.dela = 0; drawSheet(true); return toast('Your account could not be deleted just now. Try again in a moment.'); }
  V.abusy = false; V.dela = 0; try { if (RS && RS.on) await ACT.remindoff(); } catch (e) {}
  try { Object.keys(localStorage).filter(k => /^kosmia/.test(k)).forEach(k => localStorage.removeItem(k)); localStorage.setItem(OLDK, '1'); } catch (e) {}
  S.uid = ''; ACT.confirmreset(); toast('Your account and everything in it have been deleted.');
 }
});
/* an email link that has expired says so, with the way to a new one */
function readLink() {
 if (!C) return; if (C.recovering) { V.f = {}; stack = ['newpass']; drawSheet(); return; }
 if (/error_code=|error=access_denied/.test(location.hash)) { try { history.replaceState(null, '', location.pathname); } catch (e) {} V.err = 'That link is no longer valid. Type your email and ask for a new one.'; stack.push('account'); drawSheet(); }
}

/* ---------- the reminder's small background script ----------
   It lives beside this page; one turned on in Version 2 keeps working and is recognised here. */
const swReg = async () => { const at = s => navigator.serviceWorker.getRegistration(s).then(r => r && new URL(r.scope).pathname === s ? r : null); return await at('/v3/') || await at('/v2/'); };
async function swOn() {
 const old = await swReg(), reg = old || await navigator.serviceWorker.register('/v3/sw.js', {scope: '/v3/'});
 if (!reg.active) await new Promise((ok, no) => { const w = reg.installing || reg.waiting; if (!w) return ok(); const t = setTimeout(() => no(new Error('slow')), 15000); w.addEventListener('statechange', () => { if (w.state === 'activated') { clearTimeout(t); ok(); } else if (w.state === 'redundant') { clearTimeout(t); no(new Error('worker')); } }); });
 return reg;
}
