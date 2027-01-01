/* Kosmia, Living Universe, Version 2: four screens, with Kosmia's real sky behind them.
   Calculated: planet positions, the birth chart, transits, the Moon, the calendar (KosmiaSky on astronomy-engine), the 78 cards.
   Written: for a signed-in reader the day, Kassandra's answers, the joined reading of three cards and the portrait fragments
   are written by Claude on the server (/api/v2) from the chart calculated there. Without an account the general texts of
   text.js and content.js stand in, and the screens say which is which.
   Kept: in this browser always; in the reader's account too when signed in (profiles.settings.v2, newest wins, discoveries
   are joined). Discoveries, stars and cards are the engine's (engine.js); everything else is the state S below. */
(function () {
'use strict';
const K = KosmiaSky, X = KTEXT, T = KV2, DECK = KOSMIA_TAROT, BANK = KBANK, KS = KV2Sky;
const C = window.KosmiaCloud && window.KosmiaCloud.enabled ? window.KosmiaCloud : null;   // the account, when this copy has one
const app = document.querySelector('#app'), KEY = 'kosmia-v2', DAYMS = 864e5;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INIT = () => ({v: 2, u: 0, rz: 0, uid: '', profile: null, off: 0, tab: '', phase: '', con: 0, days: {}, daily: {}, readings: [], answers: {}, journal: [], people: [], lunar: {}, kq: {}, texts: {}, frag: {}, inv: null});
/* what was kept, brought to today's shape: a list stays a list and a map a map, whatever arrived */
const shaped = o => { const b = INIT(), s = Object.assign(INIT(), o && typeof o === 'object' ? o : {}); for (const k in b) if (b[k] !== null && typeof b[k] === 'object' && (s[k] === null || typeof s[k] !== 'object' || Array.isArray(s[k]) !== Array.isArray(b[k]))) s[k] = b[k]; return s; };
let S = INIT(); try { S = shaped(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
let stack = [], V = {f: {}, newStars: [], queue: [], jf: 'all', cf: 'all'}, toastT = 0, swipe = null, pushT = 0;
const signed = () => !!(C && C.user);
const keepLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const later = () => { if (!signed()) return; clearTimeout(pushT); pushT = setTimeout(pushCloud, 1500); };
const save = () => { S.u = Date.now(); keepLocal(); later(); };
const jLocal = KJ.local(KEY + '-found'), J = KJ.create({load: jLocal.load, save(o) { jLocal.save(o); later(); }});
/* the morning reminder belongs to this device, so it is kept apart from what follows the reader's account */
let RS = null; try { RS = JSON.parse(localStorage.getItem(KEY + '-remind') || 'null'); } catch (e) {}
/* when this device last reached the account: what was made here after that is carried into a newer copy, never dropped */
let sy = 0; try { sy = +localStorage.getItem(KEY + '-sync') || 0; } catch (e) {}
const synced = () => { sy = Date.now(); try { localStorage.setItem(KEY + '-sync', String(sy)); } catch (e) {} };
function carry(old, neu) {
 for (const e of old.journal) if (e.at > sy && !neu.journal.some(x => x.id === e.id)) neu.journal.push(e);
 for (const r of old.readings) if (r.at > sy && !neu.readings.some(x => x.id === r.id)) neu.readings.push(r);
 for (const k in old.days) if (Date.parse(k + 'T23:59:59') > sy) neu.days[k] = Object.assign({}, old.days[k], neu.days[k]);
 neu.journal.sort((a, b) => a.at - b.at);
}
const keepR = () => { try { RS ? localStorage.setItem(KEY + '-remind', JSON.stringify(RS)) : localStorage.removeItem(KEY + '-remind'); } catch (e) {} };

/* ---------- small things ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
const now = () => new Date(Date.now() + S.off * DAYMS);
const ymd = (d = now()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const noon = (d = now()) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const say = (d, o) => d.toLocaleDateString('en-GB', o || {weekday: 'long', day: 'numeric', month: 'long'});
const shortDay = d => say(d, {day: 'numeric', month: 'short'});
const TD = () => S.days[ymd()] || (S.days[ymd()] = {});
const vib = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const sgn = i => K.SIGN_NAMES[i];
const SG = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map(x => x + '\uFE0E');
const EL = i => ['Fire', 'Earth', 'Air', 'Water'][i % 4];
const RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const the = n => (n === 'Sun' || n === 'Moon' ? 'the ' : '') + n;
const The = n => cap(the(n));
const card = id => DECK.find(c => c.id === id);
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } };
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'x';
const paras = t => esc(t).split(/\n\s*\n/).map(x => `<p>${x}</p>`).join('');
const top = () => stack[stack.length - 1] || '';

/* ---------- the chart ---------- */
const SAMPLE = {date: '1990-01-06', time: '07:30', unk: false, place: 'London, England', lat: 51.5074, lon: -0.1278, tz: 'Europe/London'};
const cc = {k: '', c: null};
function chart() {
 const b = S.profile && S.profile.birth; if (!b || !window.Astronomy) return null;
 const k = JSON.stringify(b);
 if (cc.k !== k) { cc.k = k; try { cc.c = K.chart(Object.assign({}, b, {tz: b.tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'})); } catch (e) { cc.c = null; } }
 return cc.c;
}
const pl = n => chart().pl.find(p => p.n === n);
const rising = () => { const c = chart(); return c && c.ang ? K.signIdx(c.ang.asc) : null; };
const isSample = () => !!(S.profile && S.profile.sample);
const chartWord = () => isSample() ? 'Sample chart' : 'Your chart';
const moonTxt = c => c.moonRange ? c.moonRange.map(sgn).join(' or ') : sgn(pl('Moon').sign);

/* ---------- today's theme, from the real sky ---------- */
/* which contact names the day is found by daysky.js, the same code the server uses for the written day and the reminder */
function day(d) {
 d = d || now(); const key = ymd(d) + cc.k; if (V.dayC && V.dayC.key === key) return V.dayC;
 const c = chart(), r = KS.pick(K, c ? c.pl : null, noon(d), !!(c && c.moonRange)), m = r.moon, best = r.best;
 const o = {key, moon: m, best};
 if (best) {
  o.pack = T.PACKS[best.n.n]; o.glyph = K.GLYPH[best.n.n]; o.planet = best.n.n;
  o.why = `${The(best.t.n)} in ${sgn(best.t.sign)} ${X.ASPECT[best.a.n][0]} your ${best.n.n} in ${sgn(best.n.sign)}.`;
  o.detail = `${cap(best.a.n)}, ${best.a.orb.toFixed(1)}° from exact at midday. Tradition says this contact ${X.ASPECT[best.a.n][1]}.`;
 } else {
  const e = EL(m.sign); o.pack = T.PACKS[e]; o.glyph = K.GLYPH.Moon; o.planet = 'Moon';
  o.why = `The Moon is in ${sgn(m.sign)}, ${e === 'Earth' || e === 'Air' ? 'an' : 'a'} ${e.toLowerCase()} sign.`;
  o.detail = c ? 'No planet of today’s sky is in close contact with your chart at midday, so the day takes its tone from the Moon.' : 'Add your birth details and Kosmia will read today’s sky against your own chart.';
 }
 return V.dayC = o;
}

/* ---------- the account, and the words written for this reader ---------- */
const api = body => Promise.race([C.api('/api/v2', body).then(r => r.json()), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 45000))]);
const canWrite = () => signed() && !!chart() && !isSample() && !S.off;
const bkey = () => hash(JSON.stringify(S.profile.birth)).toString(36);
const birthOut = () => Object.assign({}, S.profile.birth, {tz: S.profile.birth.tz || zone()});
/* what the reader has told Kosmia: their chosen answers, the intention and mood of the last few days, today's intention.
   Never what they wrote in the evening or in the journal: that only goes when they ask Kassandra about an entry. */
function said() {
 const answers = Object.keys(S.answers).slice(0, 24).map(q => ({q: qOf(q).text, a: qOf(q).opts[S.answers[q]]}));
 const days = Object.keys(S.days).filter(k => k < ymd()).sort().slice(-3).map(k => ({day: k, intention: S.days[k].intention || '', mood: S.days[k].mood || ''})).filter(x => x.intention || x.mood);
 return {answers, days, intention: (S.days[ymd()] || {}).intention || ''};
}
function written() { const t = S.texts[ymd()]; return t && !S.off && S.profile && !isSample() && t.b === bkey() ? t : null; }
const P = () => written() || day().pack;
function ensureDay() {
 const d = ymd(); if (!canWrite() || written() || V.dayBusy || V.dayFail === d) return;
 V.dayBusy = true; const b = bkey();
 api({op: 'day', day: d, zone: zone(), birth: birthOut(), name: S.profile.name || '', said: said()}).then(r => {
  if (!r || !r.body || !Array.isArray(r.intents) || !Array.isArray(r.quest)) throw new Error('thin');
  const old = ymd(new Date(Date.now() - 14 * DAYMS)); for (const k of Object.keys(S.texts)) if (k < old) delete S.texts[k];
  S.texts[d] = {b, word: r.word, title: r.title, line: r.line, body: r.body, whisper: r.whisper, intents: r.intents, quest: r.quest, ask: r.ask}; save();
 }).catch(() => { V.dayFail = d; }).finally(() => { V.dayBusy = false; const go = V.revealWait; V.revealWait = false; if (!stack.length) render(); if (go && (!S.tab || S.tab === 'Today') && !stack.length) ACT.reveal(); });
}
async function pushCloud() {
 clearTimeout(pushT); pushT = 0; if (!signed()) return; const uid = C.user.id;
 try { const st = await C.readSettings(); if (!signed() || C.user.id !== uid) return; await C.patchProfile({settings: Object.assign({}, st, {v2: {u: S.u, s: S, j: J.state}})}); V.late = false; synced(); } catch (e) { V.late = true; }
}
/* On signing in, and on opening while signed in: the account's universe and this browser's are brought together.
   The newer set of pages wins; discoveries are joined, so no star is ever lost by it. */
async function adopt() {
 const uid = C.user.id; let far = null;
 try { far = (await C.readSettings()).v2 || null; } catch (e) { V.late = true; return; }
 if (!signed() || C.user.id !== uid) return;
 const other = !!S.uid && S.uid !== uid, bare = !S.profile || S.profile.sample;
 if (other) { S = INIT(); J.reset(); }
 const wiped = !!(far && far.s && (far.s.rz || 0) > (S.rz || 0)); if (wiped) J.reset();
 if (far && far.s && (other || bare || (far.u || 0) > (S.u || 0))) {
  const old = S; S = shaped(far.s); if (old.inv) S.inv = old.inv;
  if (!other && !bare && !wiped) { carry(old, S); S.u = Date.now(); }
  stack = stack.filter(m => m === 'account' || m === 'welcome');   // a window opened on the older copy may point at what is no longer there
 }
 if (far && far.j) J.absorb(far.j);
 S.uid = uid; cc.k = ''; V.dayC = null; V.evC = null; keepLocal(); later();
 if (stack[0] === 'welcome' && chart()) stack = [];
 if (!chart()) { if (!stack.length) { V.ob = 0; stack = ['welcome']; } render(); return; }
 render(); if (S.inv && !stack.length) open('invited');
}
const authMsg = e => { const m = String((e && e.message) || ''); return /invalid login|invalid credentials/i.test(m) ? 'That email and password do not match.' : /already registered|already been registered/i.test(m) ? 'There is already an account with that email. Sign in instead.' : /password/i.test(m) ? 'Choose a password of at least six characters.' : /rate|too many|429/i.test(m) ? 'Too many tries. Wait a minute and try again.' : /confirm/i.test(m) ? 'Open the link sent to your email first, then sign in.' : 'That did not work. Check your connection and try again.'; };
const PRIV = 'When you are signed in, your birth details, your answers and what you write are saved to your Kosmia account. The parts needed to write for you (your chart, your answers, your intentions and moods of the last days, the question you ask) are sent to Kosmia’s AI writer: Claude, by Anthropic, or OpenAI’s model when Claude cannot be reached. A journal entry is only sent when you ask Kassandra about it. Without an account everything stays in this browser.';

/* ---------- discoveries ---------- */
function gain(id, meta) {
 const r = J.award(id, meta);
 if (r.stars.length) { V.newStars = r.stars; vib(); }
 r.completed.forEach(c => V.queue.push('done:' + c));
 return r;
}
const starNote = (r, plain) => r.stars.length ? '✦ ' + plain + ' · a star illuminated' : plain;
const lit = () => J.sky().reduce((a, c) => a + c.lit, 0), ALL = KJ.CONSTELLATIONS.reduce((a, c) => a + c.stars.length, 0);
function flush() { if (!stack.length && V.queue.length) setTimeout(() => { if (!stack.length && V.queue.length) open(V.queue.shift()); }, 700); }

/* ---------- the journal: one list for everything written or kept ---------- */
function entry(o) { const e = Object.assign({id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), day: ymd()}, o); S.journal.push(e); save(); return e; }
const KINDS = {reflection: 'Reflection', intention: 'Intention', reading: 'Reading', dream: 'Dream', note: 'Note'};
function dayEntry(kind, title, body) { let e = S.journal.find(x => x.kind === kind && x.day === ymd() && !x.data); if (e) { e.body = body; e.title = title; save(); } else e = entry({kind, title, body}); return e; }

/* ---------- pieces of screens ---------- */
function toast(msg) { clearTimeout(toastT); const o = app.querySelector('.toast'); if (o) o.remove(); const t = document.createElement('div'); t.className = 'toast' + (stack.length ? ' up' : ''); t.setAttribute('role', 'status'); t.textContent = msg; app.append(t); toastT = setTimeout(() => t.remove(), 3200); }
function act(label, sub, icon, action, done, tag) { return `<button class="activity ${done ? 'done' : ''}" data-a="${action}"><span class="round">${done ? '✓' : icon}</span><span class="copy"><strong>${label}</strong><small>${sub}</small></span>${tag ? `<span class="tag">${tag}</span>` : '<span class="chev">›</span>'}</button>`; }
function moonSvg(ang, sz) {
 sz = sz || 26; const r = sz / 2 - 1.5, c = sz / 2, w = ang < 180, k = Math.cos(ang * Math.PI / 180), rx = Math.max(Math.abs(k) * r, .01);
 const inner = w ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
 return `<svg class="moonsvg" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}"/><path d="M${c},${c - r} A${r},${r} 0 0 ${w ? 1 : 0} ${c},${c + r} A${rx},${r} 0 0 ${inner} ${c},${c - r}Z"/></svg>`;
}
const phaseIdx = ang => Math.floor(((ang + 22.5) % 360) / 45);

/* ---------- Today ---------- */
function today() {
 const eve = S.phase === 'evening', d = TD(), D = day(), p = P(), open = !!d.reveal, te = todayEvent();
 const rows = eve
  ? act('Evening reflection', d.reflection || d.mood ? 'Your evening is saved' : (d.intention ? 'Your intention: ' + esc(d.intention) : 'Close the day with a thought'), '☾', 'open:reflection', !!(d.reflection || d.mood)) + act('A quiet pause', 'One minute of breathing, if you wish', '❋', 'open:pause')
  : act('Set an intention', d.intention ? esc(d.intention) : 'Choose what matters today', '✧', 'open:intention', !!d.intention) + act('Your cosmic quest', d.quest === 'done' ? 'Done · ' + esc(p.quest[0]) : 'Optional · ' + esc(p.quest[0]), '❋', 'open:quest', d.quest === 'done');
 return `<section class="hero art ${eve ? 'moon' : 'sun'}"><div class="eyebrow">${say(now(), {weekday: 'long', day: 'numeric', month: 'long'})}</div><h1>${eve ? 'A moment of stillness' : 'A new day awaits'}</h1><div class="time-switch" role="group" aria-label="Morning or evening"><button data-a="phase:morning" class="${eve ? '' : 'selected'}" aria-pressed="${!eve}"><span class="g">☉</span> Morning</button><button data-a="phase:evening" class="${eve ? 'selected' : ''}" aria-pressed="${eve}"><span class="g">☾</span> Evening</button></div></section>
 <div class="body"><div class="sectiontop"><h2>${eve ? 'Your evening' : 'Your daily reveal'}</h2><span class="tiny">${eve ? 'A quiet pause' : written() ? 'Written for your chart' : 'From today’s real sky'}</span></div>
 <button class="reveal" data-a="reveal" aria-label="${open ? 'Read today’s guidance' : 'Turn today’s card'}"><div class="cardflip ${open ? 'open' : ''}"><div class="flipper"><div class="cardface back"><span class="card-symbol">✷</span><small>KOSMIA</small></div><div class="cardface front"><span class="card-symbol">${D.glyph}</span><small>${esc(p.word)}</small></div></div></div>
 <div class="reveal-copy"><div class="eyebrow muted">${open ? 'Your theme' : 'Your cosmic card'}</div><h3>${open ? esc(p.title) : V.revealWait ? 'Kosmia is writing your day…' : 'What will today reveal?'}</h3><p${V.revealWait ? ' role="status"' : ''}>${open ? esc(p.line) : V.revealWait ? 'For your chart, from this morning’s sky. A few seconds.' : 'A little perspective, drawn from today’s sky.'}</p><span class="text-action">${open ? 'Read guidance' : V.revealWait ? '' : 'Tap to turn the card'}</span></div></button>
 ${rows}${te ? act(evName(te.e), 'In the sky today' + (te.e.tag ? ' · ' + te.e.tag.toLowerCase() : ''), te.e.type === 'moon' || te.e.type === 'eclipse' ? '☾' : '✶', 'open:event:' + te.i, J.has(skyId(te.e))) : ''}<button class="progress-note" data-a="tab:My Journey">✦ ${lit()} of ${ALL} stars illuminated in My Journey</button></div>`;
}

/* ---------- Cosmos ---------- */
const RING = ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const pid = n => 'planet.' + n.toLowerCase();
function cosmos() {
 const c = chart(), m = K.moon(now()), pi = phaseIdx(m.ang), ri = rising();
 const body = (n, cls, st) => `<button class="planet ${cls} ${J.has(pid(n)) ? 'found' : ''}" ${st} data-a="open:planet:${n}" aria-label="${n}${J.has(pid(n)) ? ', discovered' : ''}"><i>${K.GLYPH[n]}</i><b>${n}</b></button>`;
 const ring = RING.map((n, i) => { const a = (-90 + i * 40) * Math.PI / 180; return body(n, '', `style="left:${(50 + 44 * Math.cos(a)).toFixed(1)}%;top:${(50 + 44 * Math.sin(a)).toFixed(1)}%"`); }).join('');
 const lights = c ? `<div class="lights"><button data-a="open:planet:Sun"><small>Sun</small><span>${sgn(pl('Sun').sign)}</span></button><button data-a="open:planet:Moon"><small>Moon</small><span>${c.moonRange ? sgn(c.moonRange[0]) + '?' : sgn(pl('Moon').sign)}</span></button><button data-a="open:rising"><small>Rising</small><span>${ri != null ? sgn(ri) : 'Add time'}</span></button></div>` : '';
 return `<section class="cosmos-hero"><div class="eyebrow" style="color:#d3ba83">Your celestial atlas</div><h1>Explore your sky</h1><div class="sub">${chartWord()} · tap a celestial body</div><div class="wheel">${body('Sun', 'center', '')}${ring}</div></section>
 <div class="body">${lights}<div class="sectiontop"><h2>Celestial rhythm</h2><span class="tiny">${m.name} · ${Math.round(m.ill * 100)}% lit</span></div>
 <div class="phase-strip">${T.PHASE.map((p, i) => `<button class="${i === pi ? 'now' : ''}" data-a="open:moonphase:${i}" aria-label="${p[0]}${i === pi ? ', tonight' : ''}">${moonSvg(i * 45 || 1, 26)}</button>`).join('')}</div>
 ${act('Your birth chart', 'The wheel, your placements and aspects', '☉', 'open:chart')}${act('Your transits', 'How today’s sky meets your chart', '◎', 'open:transits')}${act('Cosmic calendar', 'Moons, eclipses, retrogrades, seasons', '☷', 'open:calendar')}${act('Lunar journey', 'Set an intention, reflect, renew', '☾', 'open:lunar')}${act('Relationships', 'How two charts meet', '♡', 'open:people')}</div>`;
}

/* ---------- Oracle ---------- */
function dailyThree() { const ids = DECK.map(c => c.id), seed = hash(ymd() + (S.profile && S.profile.name || 'k')); const out = []; let h = seed; while (out.length < 3) { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; const id = ids[h % ids.length]; if (!out.includes(id)) out.push(id); } return out; }
function oracle() {
 const dc = S.daily[ymd()], three = dailyThree(), c = dc && card(dc.id);
 return `<section class="oracle-hero art"><div class="eyebrow">Ask · Reflect · Discover</div><h1>The Oracle</h1><p>Make space for a different perspective.</p></section>
 <div class="body"><div class="tarot-row"><div class="tarot-options">${three.map((id, i) => dc ? (dc.id === id ? `<button class="tback" data-a="open:dcard" aria-label="Your daily card, ${esc(c.name)}"><img src="/art/deck/${id}.webp" alt=""></button>` : `<button class="tback dim" disabled aria-hidden="true">✧</button>`) : `<button class="tback" data-a="daily:${i}" aria-label="Card ${i + 1}, face down">✧</button>`).join('')}</div>
 <div class="copy"><h2>${dc ? 'Your daily card' : 'Choose a card'}</h2><p>${dc ? esc(c.name) + ' · tap to revisit' : 'Three cards of the deck lie face down. Choose the one that calls to you.'}</p></div></div>
 ${act('Ask the cards', 'One card or three, with a question if you wish', '◈', 'open:ask')}${act('Ask Kassandra', 'Explore a question with your guide', '◉', 'open:kassandra')}</div>`;
}

/* ---------- My Journey ---------- */
/* the stars keep clear of the observatory painted at the lower right of the sky */
const SHAPE = {'first-light': [[12, 70], [30, 36], [50, 52], [66, 18], [88, 26]], 'wanderers': [[8, 42], [22, 70], [38, 30], [52, 58], [64, 14], [76, 46], [92, 14]], 'daily-flame': [[10, 30], [24, 62], [40, 34], [54, 66], [68, 30], [90, 18]], 'veil': [[12, 58], [30, 22], [50, 46], [68, 14], [90, 24]], 'mirror': [[14, 62], [34, 22], [58, 22], [78, 58]],
 'tides': [[8, 34], [24, 58], [40, 40], [56, 62], [72, 34], [90, 20]], 'bond': [[14, 30], [30, 62], [48, 34], [64, 58], [86, 22]],
 'turning-sky': [[10, 60], [26, 26], [46, 46], [64, 16], [90, 22]], 'harmony': [[12, 44], [28, 20], [46, 58], [62, 28], [84, 16]]};
function constellation(c, w, h, tap) {
 const P = SHAPE[c.id], both = i => c.stars[i].lit && c.stars[i + 1].lit;
 const lines = P.slice(1).map((p, i) => { const a = P[i], dx = (p[0] - a[0]) * w / 100, dy = (p[1] - a[1]) * h / 100; return `<div class="starline ${both(i) ? 'lit' : ''}" style="left:${a[0]}%;top:${a[1]}%;width:${Math.hypot(dx, dy).toFixed(1)}px;transform:rotate(${Math.atan2(dy, dx).toFixed(4)}rad)"></div>`; }).join('');
 return lines + P.map((p, i) => { const s = c.stars[i]; return `<${tap ? 'button' : 'span'} class="star ${s.lit ? 'lit' : ''} ${V.newStars.includes(s.id) ? 'new' : ''}" style="left:${p[0]}%;top:${p[1]}%" ${tap ? `data-a="open:star:${s.id}" aria-label="${esc(s.title)}: ${s.lit ? 'illuminated' : 'not yet illuminated'}"` : ''}>${s.lit ? '✦' : '✧'}</${tap ? 'button' : 'span'}>`; }).join('');
}
const skyOpt = () => ({noTime: !!chart() && !chart().ang});
function journey() {
 const sky = J.sky(skyOpt()); if (V.newStars.length) { const i = sky.findIndex(c => c.stars.some(s => V.newStars.includes(s.id))); if (i >= 0) S.con = i; }
 const c = sky[S.con] || sky[0], fams = J.collection(), found = fams.reduce((a, f) => a + f.found, 0), answered = Object.keys(S.answers).length, frag = J.list('portrait.fragment.').length;
 const recent = fams.flatMap(f => f.cards.map(x => Object.assign({f: f.key}, x))).sort((a, b) => b.at - a.at).slice(0, 4);
 return `<section class="journey-hero art" id="jhero"><div class="eyebrow" style="color:#ddc48c">Your living universe</div><h1>My Journey</h1>
 <div class="conhead"><button data-a="con:-1" aria-label="Previous constellation" ${S.con === 0 ? 'disabled' : ''}>‹</button><div class="sub">${esc(c.name)} · ${esc(c.theme)}</div><button data-a="con:1" aria-label="Next constellation" ${S.con === sky.length - 1 ? 'disabled' : ''}>›</button></div>
 <div class="constellation">${constellation(c, 310, 174, true)}</div><div class="status">${c.done ? 'Constellation complete' : c.lit + ' / ' + c.of + ' stars illuminated'}</div><div class="dots">${sky.map((x, i) => `<i class="${i === S.con ? 'on' : ''}"></i>`).join('')}</div></section>
 <div class="body">${act('Your Soul Portrait', frag ? frag + (frag === 1 ? ' fragment' : ' fragments') + ' revealed · ' + answered + ' answers' : answered ? answered + (answered === 1 ? ' answer' : ' answers') + ' so far' : 'Discover what matters to you', '✧', 'open:portrait', frag > 0)}${act('Your journal', S.journal.length ? S.journal.length + (S.journal.length === 1 ? ' entry' : ' entries') : 'A place for your thoughts', '☷', 'open:journal', false)}
 <div class="sectiontop" style="margin-top:10px;margin-bottom:2px"><h2 style="font-size:19px">Celestial collection</h2><button class="text-action" data-a="open:collection">${found ? found + ' found · view all' : 'View all'}</button></div>
 <div class="collection">${recent.map(x => mini(x.f, x.key)).join('')}${Array.from({length: 4 - recent.length}, () => `<button class="mini-card locked" data-a="open:collection" aria-label="Not yet discovered">✧<small>To find</small></button>`).join('')}</div></div>`;
}
function cardName(f, k) { if (f === 'planets') return cap(k); if (f === 'zodiac') return cap(k); if (f === 'tarot') return card(k) ? card(k).name : k; if (f === 'moon') return T.PHASE[+k][0]; if (f === 'moonsigns') return 'Moon in ' + cap(k); if (f === 'sky') return (J.meta('sky.' + k) || {}).name || 'In the sky'; if (f === 'wisdom') return (J.meta('whisper.kept.' + k) || {}).word || 'Whisper'; const c = KJ.CONSTELLATIONS.find(x => x.id === k); return c ? c.name : k; }
function cardGlyph(f, k) { if (f === 'planets') return K.GLYPH[cap(k)]; if (f === 'zodiac') return SG[K.SIGN_NAMES.findIndex(s => s.toLowerCase() === k)]; if (f === 'moonsigns') return SG[K.SIGN_NAMES.findIndex(s => s.toLowerCase() === k)]; if (f === 'moon') return '☾'; if (f === 'sky') return '✶'; if (f === 'wisdom') return '❋'; return '✦'; }
function mini(f, k) { return `<button class="mini-card" data-a="push:ccard:${f}:${k}" aria-label="${esc(cardName(f, k))}">${f === 'tarot' ? `<img src="/art/deck/${k}.webp" alt="">` : f === 'moon' ? moonSvg(+k * 45 || 1, 28) : cardGlyph(f, k)}${f === 'tarot' ? '' : `<small>${esc(cardName(f, k))}</small>`}</button>`; }

/* ---------- the frame ---------- */
/* ---------- the home: one living landscape, and everything opens from it ---------- */
const PLACES = {Today: today, Cosmos: cosmos, Oracle: oracle, 'My Journey': journey};
function greeting() { const h = now().getHours(), n = S.profile && S.profile.name ? String(S.profile.name).trim().split(/\s+/)[0] : ''; return (h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 18 ? 'Good afternoon' : 'Good evening') + (n ? ',<br>' + esc(n) : ''); }
function home(away, back) {
 const d = TD(), D = day(), p = P(), open = !!d.reveal, m = K.moon(now()), pi = phaseIdx(m.ang), c = chart();
 const tile = (n, i, sub) => `<button class="glass tile" data-a="tab:${n}"><span class="ico">${i}</span><b>${n}</b><small>${sub}</small></button>`;
 return `<div class="home${away ? ' away' : ''}${back ? ' returned' : ''}">
 <header class="top"><div class="brand">KOSMIA</div><div class="tools"><button data-a="open:kassandra" aria-label="Ask Kassandra" class="glass g">◉</button><button data-a="open:profile" aria-label="Your profile: account, details, reminder and subscription" class="glass prof"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="8.6" r="3.7"/><path d="M4.8 20.2c.9-3.9 3.7-5.9 7.2-5.9s6.3 2 7.2 5.9"/></svg></button></div></header>
 <div class="hello"><div class="eyebrow">${say(now())}</div><h1>${greeting()}</h1></div>
 <button class="glass mooncard" data-a="open:moonphase:${pi}" aria-label="The Moon now: ${m.name} in ${sgn(m.sign)}, ${Math.round(m.ill * 100)} percent lit">${moonSvg(m.ang || 1, 26)}<small>The Moon</small><span><b>${m.name}</b><i>in ${sgn(m.sign)} · ${Math.round(m.ill * 100)}% lit</i></span></button>
 <div class="lower"${away ? ' inert' : ''}>
 <div class="duo"><button class="glass daycard" data-a="reveal" aria-label="${open ? 'Read today’s guidance' : 'Turn today’s card'}"><div class="cardflip ${open ? 'open' : ''}"><div class="flipper"><div class="cardface back"><span class="card-symbol">✷</span><small>KOSMIA</small></div><div class="cardface front"><span class="card-symbol">${D.glyph}</span><small>${esc(p.word)}</small></div></div></div>
 <span class="copy"><span class="eyebrow">${open ? 'Your theme today' : 'Your card for today'}</span><strong${V.revealWait ? ' role="status"' : ''}>${open ? esc(p.title) : V.revealWait ? 'Kosmia is writing your day…' : 'What will today reveal?'}</strong><span class="text-action">${open ? 'Read guidance ›' : V.revealWait ? 'A few seconds' : 'Tap to turn the card'}</span></span></button>
 <button class="glass horo" data-a="horoscope" aria-label="Horoscope${c ? ' for ' + sgn(pl('Sun').sign) : ''}"><span class="ico">${c ? SG[pl('Sun').sign] : '✶'}</span><b>Horoscope</b><small>${c ? sgn(pl('Sun').sign) + ' · today' : 'Your sign'}</small></button></div>
 <nav class="dock" aria-label="Kosmia">${tile('Today', '☉', open ? 'Card turned' : 'Your day')}${tile('Cosmos', '◎', c ? sgn(pl('Sun').sign) : 'Your sky')}${tile('Oracle', '◈', S.daily[ymd()] ? 'Card chosen' : 'Choose a card')}${tile('My Journey', '✧', lit() + ' of ' + ALL + ' stars')}</nav></div></div>`;
}
function render() {
 const tab = PLACES[S.tab] ? S.tab : '', sc = app.querySelector('#screen'), same = !!sc && sc.dataset.tab === tab, keep = same ? sc.scrollTop : 0;
 app.innerHTML = home(!!tab, !!sc && !tab) + (tab ? `<div class="place"><section class="screen panel${same ? '' : ' rise'}" id="screen" data-tab="${tab}" role="dialog" aria-label="${tab}"><div class="handle"></div><button class="close" data-a="home" aria-label="Close ${tab}">×</button>${PLACES[tab]()}</section></div>` : '');
 if (keep) app.querySelector('#screen').scrollTop = keep;
 if (tab === 'My Journey') V.newStars = [];
 if (stack.length) drawSheet(true);
 if (!tab || tab === 'Today') ensureDay();
}
/* a tap on the landscape beside an open place closes it */
app.addEventListener('click', e => { if (e.target.classList && e.target.classList.contains('place')) ACT.home(); });

/* ---------- sheets ---------- */
const sheet = (title, body, eyebrow) => `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}<h2>${title}</h2>${body}`;
const primary = (label, a) => `<button class="primary" data-a="${a}">${label}</button>`;
const secondary = (label, a) => `<button class="secondary" data-a="${a}">${label}</button>`;
const notice = t => `<p class="notice">${t}</p>`;
const src = (label, t) => `<p class="src"><b>${label}</b>${t}</p>`;
const fld = (name, label, type, val, extra) => `<label class="field"><span>${label}</span><input type="${type}" data-f="${name}" value="${esc(V.f[name] != null ? V.f[name] : val || '')}" ${extra || ''}></label>`;
const fv = (name, d) => (V.f[name] != null ? V.f[name] : d || '').trim();
const CALC = () => isSample() ? 'Calculated for a sample chart (6 January 1990, London). ' : 'Calculated from your birth details. ';

const SH = {};
/* first visit */
SH.welcome = () => {
 const st = V.ob || 0;
 if (st === 0) return {full: 1, h: `<div class="wtop"><div class="brand">KOSMIA</div></div><div class="eyebrow">${S.inv ? esc(S.inv.n) + ' invited you to Kosmia' : 'Your personal astrology companion'}</div><h2>Discover yourself.<br>Illuminate your universe.</h2><p>Kosmia reads the real sky of your birth and of today, and turns it into something to explore a little each day.</p>${primary('Begin with my birth details', 'ob:1')}${secondary('Explore with a sample chart', 'obsample')}${C ? secondary('I already have an account', 'push:account') : ''}${notice('Everything you enter stays in this browser unless you choose to sign in, and can be reset at any time.')}`};
 if (st === 1) return {full: 1, h: `<button class="backb" data-a="ob:0">‹ Back</button><div class="eyebrow">Your sky</div><h2>When were you born?</h2><p>Your date gives the planets. The time and place give your Rising sign and houses. Without them Kosmia leaves those empty and never guesses.</p>${birthForm()}${primary('Draw my chart', 'obdraw')}`};
 const c = chart(), s = pl('Sun').sign, ri = rising();
 return {full: 1, h: `<div class="eyebrow">Your first discovery</div><h2>Your Sun is in ${sgn(s)}</h2><div class="medallion">${SG[s]}</div><p>${esc(X.ZOD[s].d)}</p>${src('Your three lights', `Sun in ${sgn(s)} · Moon in ${moonTxt(c)} · Rising ${ri != null ? 'in ' + sgn(ri) : 'not yet known'}`)}<p>Your chart is drawn, and the first star of your sky is lit.</p>${primary('See today’s card', 'obdone')}${notice(CALC() + 'The interpretation is traditional symbolism, for reflection.')}`};
};
function birthForm() {
 const b = V.b || (V.b = Object.assign({date: '', time: '', unk: false, place: '', lat: '', lon: '', tz: ''}, S.profile && !S.profile.sample ? S.profile.birth : {}));
 const P = V.places;
 return `${fld('name', 'Your name (optional)', 'text', S.profile && S.profile.name, 'maxlength="40" autocomplete="given-name"')}${fld('date', 'Date of birth', 'date', b.date, `min="1900-01-01" max="${ymd(new Date())}"`)}${b.unk ? '' : fld('time', 'Time of birth, local time', 'time', b.time)}
 <label class="check"><input type="checkbox" data-a="unk" ${b.unk ? 'checked' : ''}> I don’t know the time</label>
 <label class="field"><span>Place of birth</span><span class="inline"><input type="text" data-f="place" value="${esc(V.f.place != null ? V.f.place : b.place)}" placeholder="Town or city" autocomplete="off"><button data-a="find">${V.finding ? '…' : 'Find'}</button></span></label>
 ${P ? (P.length ? `<div class="options">${P.map((r, i) => `<button class="choice" data-a="place:${i}">${esc([r.name, r.admin1, r.country].filter(Boolean).join(', '))}<span>✧</span></button>`).join('')}</div>` : '<p class="src">No place found. Try a larger town nearby.</p>') : b.tz ? `<p class="src">${esc(b.place)} · ${esc(b.tz)}</p>` : ''}`;
}
function readBirth() {
 const b = V.b, date = fv('date', b.date), typed = fv('place', b.place);
 if (!/^\d{4}-\d\d-\d\d$/.test(date) || date > ymd(new Date()) || date < '1900') { toast('Add your date of birth.'); return null; }
 if (typed !== b.place) { if (typed) { toast('Tap Find, and choose your place from the list.'); return null; } Object.assign(b, {place: '', lat: '', lon: '', tz: ''}); }
 return {name: fv('name', S.profile && S.profile.name), birth: Object.assign({}, b, {date, time: b.unk ? '' : fv('time', b.time)})};
}
function setProfile(p) {
 S.profile = p; cc.k = ''; V.dayC = null; V.b = null; V.f = {}; V.places = null; save();
 const c = chart(); if (!c) return false;
 gain('chart.drawn'); const s = [pl('Sun').sign]; if (!c.moonRange) s.push(pl('Moon').sign); if (c.ang) s.push(rising());
 s.forEach(i => gain('sign.' + sgn(i).toLowerCase())); syncRemind(true); return true;
}
SH.birth = () => ({h: sheet('Birth details', `<p>Used only to calculate your chart${signed() ? '. Saved to your account.' : ', here in this browser.'}</p>${birthForm()}${primary('Save', 'savebirth')}`, 'Your sky')});
SH.info = () => ({h: sheet('About Kosmia', `<p>Kosmia is a personal astrology companion. This is Version 2, the Living Universe, still being tried out.</p>
 ${src('Calculated', 'The positions of the planets, your birth chart, your transits, the Moon and the calendar are calculated for real.')}${canWrite() ? src('Written for you', 'Your day, Kassandra’s answers, the joined reading of your cards and your portrait are written for your own chart by Kosmia’s AI writer (Claude, by Anthropic).') : src('General texts', 'Without an account the interpretations are general texts for each kind of sky, and Kassandra answers from a short list. ' + (C ? 'Sign in, and they are written for your own chart.' : ''))}
 <div class="rows">${act('Move to the next day', S.off ? 'Demonstration: ' + S.off + (S.off === 1 ? ' day' : ' days') + ' ahead of the real date' : 'Demonstration: see tomorrow’s sky and card', '☾', 'nextday')}</div>
 ${S.off ? secondary('Return to the real date', 'realday') : ''}${secondary('Reset demonstration', 'push:reset')}${notice('Astrology and tarot are traditional symbolism and tools for reflection, not predictions. There are no streaks and no lost stars.')}`, 'Version 2')});
SH.account = () => {
 if (!C) return {h: sheet('Your account', `<p>Accounts are not available on this copy of Kosmia.</p>${primary('Close', 'close')}`, 'Kosmia')};
 if (signed()) return {h: sheet('Your account', `${src('Signed in as', esc(C.user.email || ''))}<p>Your universe is saved to your account and follows you to your other devices. Your day, Kassandra’s answers, your readings and your portrait are written for your own chart.</p>${V.late ? '<p class="src">Some changes have not reached your account yet. They are safe in this browser and will be sent again.</p>' : ''}${secondary('Sign out', 'signout')}${secondary(V.delc ? 'Tap again to remove it and sign out' : 'Remove my saved universe from the account', 'cloudforget')}${notice(PRIV)}`, 'Kosmia')};
 return {h: sheet(V.join ? 'Create your account' : 'Sign in', `<p>With an account, Kosmia writes your day, Kassandra’s answers and your portrait for your own chart, and keeps your universe safe across your devices.${V.join ? '' : ' An account from the earlier Kosmia works here too.'}</p>${fld('em', 'Email', 'email', '', 'autocomplete="email" inputmode="email"')}${fld('pw', 'Password', 'password', '', `autocomplete="${V.join ? 'new-password' : 'current-password'}"`)}${V.err ? `<p class="src err" role="alert">${esc(V.err)}</p>` : ''}${primary(V.abusy ? 'One moment…' : V.join ? 'Create my account' : 'Sign in', V.join ? 'signup' : 'signin')}${secondary(V.join ? 'I already have an account' : 'Create an account', 'joinmode')}${V.join ? '' : secondary('I forgot my password', 'forgot')}${notice(PRIV)}`, 'Kosmia')};
};
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const natalOut = () => { const c = chart(); return c && !isSample() ? {p: c.pl.map(p => [p.n, +p.lon.toFixed(2)]), m: !!c.moonRange} : null; };
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const postPush = o => fetch('/api/v2/push', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(o)});
SH.remind = () => {
 const on = !!(RS && RS.on), hr = V.rh != null ? V.rh : (RS && RS.hour) || 8;
 if (!canPush()) return {h: sheet('A morning reminder', (iOS && !standalone() ? `<p>On an iPhone or iPad, reminders work once Kosmia is on your Home Screen.</p><ol class="steps"><li>Tap the Share button in Safari.</li><li>Choose “Add to Home Screen”.</li><li>Open Kosmia from its new icon, and return to this page.</li></ol><p class="src">The Home Screen copy starts fresh. Sign in there and your universe follows you.</p>` : '<p>This browser cannot show reminders. Kosmia works the same without them.</p>') + primary('Close', 'close'), 'Once a day')};
 return {h: sheet('A morning reminder', `<p>One quiet line each morning about what the sky is doing for your chart, and nothing else. Miss a day and nothing is lost.</p><p>At what time?</p><div class="chips">${[6, 7, 8, 9, 10].map(h => `<button class="chip ${hr === h ? 'sel' : ''}" data-a="rhour:${h}" aria-pressed="${hr === h}">${h}:00</button>`).join('')}</div>${V.rerr ? `<p class="src err" role="alert">${esc(V.rerr)}</p>` : ''}${on ? primary(V.rbusy ? 'One moment…' : hr !== RS.hour ? 'Save the new time' : 'Send me one now, to try it', hr !== RS.hour ? 'remindon' : 'remindtest') + secondary('Turn the reminder off', 'remindoff') : primary(V.rbusy ? 'One moment…' : 'Turn the reminder on', 'remindon')}${notice('For the reminder, Kosmia keeps this device’s notification address, your time zone and the positions of your planets, without your name or birth date. Turning it off removes them.')}`, 'Once a day')};
};
SH.reset = () => ({h: sheet('Reset your universe?', `<p>This clears your birth details, stars, cards and journal in this browser.</p>${primary('Reset demonstration', 'confirmreset')}${secondary('Keep my progress', 'close')}`)});
SH.premium = () => ({h: sheet('Free and Kosmia+', `<h3>Free</h3><p>${T.PREMIUM.free.map(esc).join('.<br>')}.</p><h3>Kosmia+ would add</h3><p>${T.PREMIUM.plus.map(esc).join('.<br>')}.</p><p class="whisper">${esc(T.PREMIUM.never)}</p>${notice('Kosmia+ is not available yet. No payment is taken, and no price has been set.')}`, 'Depth, when you want it')});

/* Today */
SH.reveal = () => {
 const D = day(), p = P(), d = TD(), kept = J.has('whisper.kept.' + ymd()), w = !!written();
 return {h: sheet(esc(p.title), `<div class="medallion">${D.glyph}</div>${src('In the sky today', esc(D.why) + ' ' + esc(D.detail))}${paras(p.body)}<h3>A whisper</h3><p class="whisper">${esc(p.whisper)}</p><h3>A question to carry</h3><p>${esc(p.ask)}</p>
 ${d.intention ? '' : primary('Choose an intention', 'swap:intention')}${secondary(kept ? 'Whisper kept in your collection' : 'Keep this Whisper', kept ? 'close' : 'keepwhisper')}${secondary('Ask Kassandra about today', 'push:kassandra:today')}${act('The full reading, by area of life', 'Love, work and wellbeing, with every transit', '✧', 'push:premium', false, 'Kosmia+')}
 ${w || !C || signed() ? '' : secondary('Sign in for words written for my chart', 'push:account')}${notice(CALC() + (w ? 'The sky is real, and the words were written for your chart by Kosmia’s AI writer. Symbolic reflection, not a prediction.' : 'The sky is real; the words are a general text for this kind of sky. Symbolic reflection, not a prediction.'))}`, 'Your cosmic card · ' + esc(p.word))};
};
SH.intention = () => {
 const p = P(), d = TD(), own = d.intention && !p.intents.includes(d.intention) ? d.intention : '';
 return {h: sheet('Choose your intention', `<p>What feels most meaningful for today?</p><div class="options">${p.intents.map((x, i) => `<button class="choice ${d.intention === x ? 'sel' : ''}" data-a="intend:${i}">${esc(x)}<span>${d.intention === x ? '✓' : '✧'}</span></button>`).join('')}</div>
 <label class="field"><span>Or in your own words</span><span class="inline"><input type="text" data-f="own" value="${esc(V.f.own != null ? V.f.own : own)}" maxlength="80" placeholder="Today I will…"><button data-a="intendown">Save</button></span></label>${secondary('Not now', 'close')}`, S.phase === 'evening' ? 'Your intention' : 'Morning ritual')};
};
SH.quest = () => {
 const p = P(), d = TD();
 return {h: sheet(esc(p.quest[0]), `<p>${esc(p.quest[1])}</p><p class="src">There is nothing to prove and no deadline. If today is not the day, that is fine.</p>${d.quest === 'done' ? primary('Done · close', 'close') : primary('I did this', 'questdone') + secondary('Not today', 'questskip')}`, 'Optional cosmic quest')};
};
SH.reflection = () => {
 const p = P(), d = TD();
 return {h: sheet('Evening reflection', `${d.intention ? src('Your intention this morning', esc(d.intention)) : ''}${d.quest === 'done' ? src('Your quest', esc(p.quest[0]) + ' · done') : ''}<p>How does the evening find you?</p><div class="chips">${T.MOODS.map(m => `<button class="chip ${d.mood === m ? 'sel' : ''}" data-a="mood:${m}" aria-pressed="${d.mood === m}">${m}</button>`).join('')}</div>
 <p>${esc(p.ask)}</p><textarea data-f="refl" aria-label="Your reflection" placeholder="A thought, a feeling, a moment…">${esc(V.f.refl != null ? V.f.refl : d.reflection || '')}</textarea>${primary('Save reflection', 'saverefl')}${secondary('Ask Kassandra to reflect with me', 'push:kassandra:today')}${notice('One tap is enough; writing is optional. Saved in your journal' + (signed() ? ' and your account' : ', only in this browser') + '. You can edit or delete it at any time.')}`, 'A moment for yourself')};
};
SH.pause = () => ({h: sheet('A quiet pause', `<div class="breath" aria-hidden="true"></div><p style="text-align:center">Breathe in as the circle grows, and out as it settles.<br>Six breaths are enough.</p>${primary('Close', 'close')}`, 'One minute')});

/* Cosmos */
function nextQ(chId) { const ch = T.CHAPTERS.find(c => c.id === chId); return ch ? ch.q.map(qid).find(q => !(q in S.answers)) : null; }
const qid = q => 'c' + String(q[0] + 1).padStart(2, '0') + 'q' + String(q[1] + 1).padStart(2, '0');
const qOf = id => { const c = +id.slice(1, 3) - 1, q = +id.slice(4, 6) - 1; return {c, q, text: BANK[c].q[q][0], opts: BANK[c].q[q][1]}; };
const chOf = n => T.CHAPTERS.find(c => c.planet === n || (c.also || []).includes(n));
const chOfQ = id => T.CHAPTERS.find(c => c.q.some(q => qid(q) === id));
SH.planet = n => {
 const c = chart(), p = pl(n), P = X.PLANET[n], s = X.SIGN[p.sign], has = J.has(pid(n)), ch = chOf(n), q = ch && nextQ(ch.id);
 const unsure = n === 'Moon' && c.moonRange;
 const asp = c.asp.map((a, i) => ({a, i})).filter(x => (x.a.a.n === n || x.a.b.n === n) && K.PLANETS.includes(x.a.a.n) && K.PLANETS.includes(x.a.b.n) && !(c.moonRange && (x.a.a.n === 'Moon' || x.a.b.n === 'Moon'))).slice(0, 4);
 return {h: sheet(unsure ? 'Your Moon' : `${n} in ${sgn(p.sign)}`, `<div class="medallion">${K.GLYPH[n]}</div><p>${The(n)} is traditionally linked with ${P[0]}: ${P[1]}.</p>
 <h3>In your chart</h3><p>${unsure ? `The Moon changed sign on the day you were born: it is in ${moonTxt(c)}. The time of birth would settle it.` : `${CALC()}Your ${n} is at ${Math.floor(p.deg)}° ${sgn(p.sign)}${p.house ? `, in your ${ord(p.house)} house of ${X.HOUSE[p.house - 1]}` : ''}${p.retro ? ', and was retrograde at your birth' : ''}. In ${sgn(p.sign)}, tradition says it works ${s.how}. The invitation is ${s.to}; the gift is ${s.gift}.`}</p>
 <details><summary>Go deeper<small>${asp.length ? 'How your ' + n + ' speaks with your other planets' : 'Aspects and house'}</small></summary>${p.house ? `<p>The ${ord(p.house)} house is the part of life traditionally called ${X.HOUSE[p.house - 1]}. A planet there is said to show itself most in that area.</p>` : c.ang ? '' : '<p>Houses need the time and place of birth.</p>'}<div class="rows">${asp.map(x => act(`${x.a.a.n} ${X.ASPECT[x.a.n][0]} ${x.a.b.n}`, `${cap(x.a.n)} · ${x.a.orb.toFixed(1)}° from exact`, '△', 'push:aspect:' + x.i, J.has(aspId(x.a)))).join('') || '<p>No close aspect to your other planets.</p>'}${act('The full reading of this placement', 'Every aspect and house, in depth', '✧', 'push:premium', false, 'Kosmia+')}</div></details>
 ${q ? `<h3>A question for your Soul Portrait</h3><p>${esc(qOf(q).text)}</p>${secondary('Answer · optional', 'push:question:' + q)}` : ''}
 ${primary(has ? 'In your collection · close' : 'Collect celestial card', has ? 'close' : 'collect:' + n)}${secondary('Ask Kassandra about your ' + n, 'push:kassandra:planet.' + n)}${notice('The placement is calculated; the interpretation is traditional symbolism, for reflection.')}`, 'Celestial discovery')};
};
const aspId = a => 'aspect.' + a.a.n.toLowerCase() + '-' + a.b.n.toLowerCase();
SH.rising = () => {
 const c = chart(), ri = rising();
 if (ri == null) { const s = pl('Sun').sign, r = RULER[s], has = J.has('planet.ruler'); return {h: sheet('Your ruling planet', `<div class="medallion">${K.GLYPH[r]}</div><p>The Rising sign is the part of the zodiac that was coming over the horizon at your first breath. It needs the time and place of birth, and Kosmia never guesses it.</p><p>Until then: your Sun sign, ${sgn(s)}, is traditionally ruled by ${the(r)}, linked with ${X.PLANET[r][0]}.</p>${primary(has ? 'Noted · close' : 'Note my ruling planet', has ? 'close' : 'collectruler')}${secondary('Add my time and place of birth', 'push:birth')}`, 'Celestial discovery')}; }
 const s = X.SIGN[ri], has = J.has('planet.rising');
 return {h: sheet(`Rising in ${sgn(ri)}`, `<div class="medallion">${SG[ri]}</div><p>The Rising sign, or Ascendant, is traditionally linked with ${X.PLANET.Ascendant[0]}: ${X.PLANET.Ascendant[1]}.</p><h3>In your chart</h3><p>${CALC()}${sgn(ri)} was rising at ${Math.floor(c.ang.asc % 30)}° when you were born. Tradition says you meet the world ${s.how}. The invitation is ${s.to}; the gift is ${s.gift}.</p>${primary(has ? 'Discovered · close' : 'Mark as discovered', has ? 'close' : 'collectrising')}${notice('The Rising sign is calculated from your time and place of birth; the interpretation is traditional symbolism.')}`, 'Celestial discovery')};
};
SH.aspect = i => {
 const a = chart().asp[+i], has = J.has(aspId(a));
 return {h: sheet(`${a.a.n} ${X.ASPECT[a.n][0]} ${a.b.n}`, `<div class="medallion">${a.g}</div><p>An aspect is the angle between two planets in your chart. Tradition reads it as the way the two speak to each other.</p>${src('In your chart', `${The(a.a.n)} and ${the(a.b.n)} form a ${a.n}, ${a.orb.toFixed(1)}° from exact.`)}<p>${cap(X.PLANET[a.a.n][0])}, with ${X.PLANET[a.b.n][0]}. Tradition says this contact ${X.ASPECT[a.n][1]}.</p>${primary(has ? 'Understood · close' : 'I understand this aspect', has ? 'close' : 'aspect:' + i)}`, 'Aspect')};
};
function wheel(c) {
 const R = 400, base = c.ang ? c.ang.asc : 0, P = (l, r) => { const a = (180 + l - base) * Math.PI / 180; return [(430 + r * Math.cos(a)).toFixed(1), (430 - r * Math.sin(a)).toFixed(1)]; }, L = (l, a, b, x) => { const p = P(l, a), q = P(l, b); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${x || ''}/>`; };
 let s = `<circle class="bg" cx="430" cy="430" r="${R}"/><circle cx="430" cy="430" r="322"/><circle cx="430" cy="430" r="212"/>`;
 for (let i = 0; i < 12; i++) { s += L(i * 30, R, c.ang ? 212 : 322); const t = P(i * 30 + 15, 361); s += `<text x="${t[0]}" y="${t[1]}" class="z">${SG[i]}</text>`; }
 c.asp.filter(a => K.PLANETS.includes(a.a.n) && K.PLANETS.includes(a.b.n) && !(c.moonRange && (a.a.n === 'Moon' || a.b.n === 'Moon'))).slice(0, 16).forEach(a => { const p = P(a.a.lon, 212), q = P(a.b.lon, 212); s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" opacity=".5" stroke-width="1.5"/>`; });
 const l = c.pl.map(p => ({g: p.g, l: p.lon, d: p.lon})).sort((a, b) => a.l - b.l);
 for (let k = 0; k < 40; k++) for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], g = ((b.d - a.d) % 360 + 540) % 360 - 180; if (Math.abs(g) < 11) { const m = (11 - Math.abs(g)) / 2 + .05; a.d -= m; b.d += m; } }
 l.forEach(p => { const t = P(p.d, 268); s += L(p.l, 322, 308) + `<text x="${t[0]}" y="${t[1]}">${p.g}</text>`; });
 if (c.ang) s += L(c.ang.asc, R, 212, 'stroke-width="5"') + L(c.ang.mc, R, 212, 'stroke-width="3.5" stroke-dasharray="10 7"');
 return `<svg class="chartsvg" viewBox="0 0 860 860" role="img" aria-label="Your birth chart wheel">${s}</svg>`;
}
SH.chart = () => {
 const c = chart(), ri = rising();
 const houses = c.ang ? Array.from({length: 12}, (_, i) => { const inH = c.pl.filter(p => p.house === i + 1).map(p => p.n); return `<p><b style="font-weight:400;color:#86692e">${ord(i + 1)} · ${sgn((ri + i) % 12)}</b> — ${X.HOUSE[i]}${inH.length ? '. Here: ' + inH.join(', ') + '.' : '.'}</p>`; }).join('') : '<p>Houses need the time and place of birth. Kosmia does not invent them.</p>' + secondary('Add my time and place of birth', 'push:birth');
 const asp = c.asp.map((a, i) => ({a, i})).filter(x => K.PLANETS.includes(x.a.a.n) && K.PLANETS.includes(x.a.b.n) && !(c.moonRange && (x.a.a.n === 'Moon' || x.a.b.n === 'Moon'))).slice(0, 6);
 return {h: sheet(isSample() ? 'A sample birth chart' : 'Your birth chart', `${wheel(c)}<p class="src" style="text-align:center">${c.ang ? 'The thick line is your Ascendant; the dashed line your Midheaven.' : 'Drawn without houses: the time of birth is not known.'}</p>
 <details open><summary>Your three lights<small>Sun, Moon and Rising</small></summary><div class="rows">${act('Sun in ' + sgn(pl('Sun').sign), cap(X.PLANET.Sun[1]), K.GLYPH.Sun, 'push:planet:Sun', J.has('planet.sun'))}${act('Moon in ' + moonTxt(c), cap(X.PLANET.Moon[1]), K.GLYPH.Moon, 'push:planet:Moon', J.has('planet.moon'))}${act(ri != null ? 'Rising in ' + sgn(ri) : 'Rising sign', ri != null ? cap(X.PLANET.Ascendant[1]) : 'Needs your time and place of birth', '↑', 'push:rising', J.has('planet.rising'))}</div></details>
 <details><summary>Planets<small>Where each planet was when you were born</small></summary><div class="rows">${c.pl.slice(2).map(p => act(`${p.n} in ${sgn(p.sign)}`, `${Math.floor(p.deg)}°${p.retro ? ' · retrograde' : ''}${p.house ? ' · ' + ord(p.house) + ' house' : ''}`, p.g, 'push:planet:' + p.n, J.has(pid(p.n)))).join('')}</div></details>
 <details><summary>Houses<small>The twelve areas of life</small></summary>${houses}</details>
 <details><summary>Aspects<small>How your planets speak to each other</small></summary><div class="rows">${asp.map(x => act(`${x.a.a.n} ${X.ASPECT[x.a.n][0]} ${x.a.b.n}`, `${cap(x.a.n)} · ${x.a.orb.toFixed(1)}° from exact`, x.a.g, 'push:aspect:' + x.i, J.has(aspId(x.a)))).join('')}</div></details>
 <div class="rows">${act('Advanced analysis', 'Every aspect, chart patterns and major themes', '✧', 'push:premium', false, 'Kosmia+')}</div>${notice(CALC() + 'Whole-sign houses. Symbolic, from tradition.')}`, 'Celestial atlas')};
};
/* the days around now during which a transit stays within its orb */
function span(t, L, ang, orb) {
 const step = t === 'Moon' ? 1 / 12 : 1, max = t === 'Moon' ? 36 : 60, off = i => Math.abs(Math.abs(K.wrap(K.lon(t, new Date(+now() + i * step * DAYMS)) - L)) - ang);
 let a = 0, b = 0; while (a > -max && off(a - 1) <= orb) a--; while (b < max && off(b + 1) <= orb) b++;
 const A = new Date(+now() + a * step * DAYMS), B = new Date(+now() + b * step * DAYMS);
 return t === 'Moon' ? 'Today, for a few hours' : (a <= -max ? 'Since before ' + shortDay(A) : 'From ' + shortDay(A)) + (b >= max ? ', and for some time yet' : ' to ' + shortDay(B));
}
function transits() {
 const c = chart(), l = [], sky = K.positions(now()), ANG = {conjunction: 0, sextile: 60, square: 90, trine: 120, opposition: 180}, ORB = {conjunction: 3, sextile: 2, square: 3, trine: 3, opposition: 3};
 sky.forEach(t => c.pl.forEach(n => { if (n.n === 'Moon' && c.moonRange) return; const a = K.aspectBetween(t.lon, n.lon, ORB); if (a) l.push({t: t.n, n: n.n, a: a.n, o: a.orb, ts: t.sign, L: n.lon, ang: ANG[a.n], orb: ORB[a.n], w: (t.n === 'Moon' ? 3 : 0) + a.orb}); }));
 return l.sort((x, y) => x.w - y.w).slice(0, 6);
}
SH.transits = () => {
 const l = transits();
 return {h: sheet('Your transits now', `<p>A transit is a planet of today’s sky forming an angle with a planet of your chart.</p>${l.map(x => `<details data-d="transit.${x.t.toLowerCase()}-${x.a}-${x.n.toLowerCase()}" data-n="Transit read"><summary>${x.t === x.n ? `${The(x.t)} ${X.ASPECT[x.a][0]} its place at your birth` : `${The(x.t)} ${X.ASPECT[x.a][0]} your ${x.n}`}<small>${span(x.t, x.L, x.ang, x.orb)}</small></summary>${src('What is happening', `${The(x.t)}, now in ${sgn(x.ts)}, forms a ${x.a} with your natal ${x.n}, ${x.o.toFixed(1)}° from exact.`)}${src('Traditional reading', `${cap(X.PLANET[x.t][0])}, touching ${X.PLANET[x.n][1]}. This contact ${X.ASPECT[x.a][1]}.`)}${src('A question', 'Where in your days do you notice this, if at all?')}</details>`).join('') || '<p>A quiet sky for your chart today.</p>'}
 <div class="rows">${act('Detailed transit analysis', 'What each transit may ask of you, and for how long', '✧', 'push:premium', false, 'Kosmia+')}</div>${notice(CALC() + 'Calculated for this moment. Symbolic, never a prediction and never a cause for worry.')}`, 'How today’s sky meets your chart')};
};
function events() {
 const key = ymd() + cc.k; if (V.evC && V.evC.key === key) return V.evs = V.evC.list;
 const c = chart(), from = new Date(+noon() - DAYMS / 2), list = K.events(from, new Date(+from + 45 * DAYMS));
 const mine = c ? [['Sun', pl('Sun').sign], ...(c.moonRange ? [] : [['Moon', pl('Moon').sign]]), ...(c.ang ? [['Rising', rising()]] : [])] : [];
 V.evs = list.map(e => {
  let tag = ''; const hit = e.sign != null && mine.find(m => m[1] === e.sign);
  if (hit) tag = 'In your ' + hit[0] + ' sign';
  else if (c && (e.type === 'moon' || e.type === 'eclipse')) { const L = K.lon('Moon', e.date), n = c.pl.find(p => !(p.n === 'Moon' && c.moonRange) && Math.abs(K.wrap(L - p.lon)) < 4); if (n) tag = 'On your natal ' + n.n; }
  return Object.assign({tag}, e);
 }); V.evC = {key, list: V.evs}; return V.evs;
}
/* an event opened within two days of its moment is kept in the sky diary */
const skyId = e => 'sky.' + (e.type === 'moon' ? e.k.replace(/_/g, '') : e.type) + '.' + ymd(e.date) + '.' + slug(e.name);
const near = e => Math.abs(e.date - now()) < 2 * DAYMS;
function todayEvent() { const n = now(), a = +new Date(n.getFullYear(), n.getMonth(), n.getDate()), l = events(), i = l.findIndex(e => e.date >= a && e.date < a + DAYMS && e.type !== 'meteor'); return i < 0 ? null : {e: l[i], i}; }
const evName = e => esc(e.name) + (e.type === 'moon' || e.type === 'eclipse' ? ' in ' + sgn(e.sign) : '');
SH.calendar = () => {
 const l = events().map((e, i) => ({e, i})).filter(x => V.cf === 'all' || x.e.tag);
 return {h: sheet('Cosmic calendar', `<div class="chips">${[['all', 'All events'], ['mine', 'Touching my chart']].map(([k, t]) => `<button class="chip ${V.cf === k ? 'sel' : ''}" data-a="cfilter:${k}">${t}</button>`).join('')}</div>${l.map(x => `<button class="jentry" data-a="push:event:${x.i}"><small>${say(x.e.date, {weekday: 'short', day: 'numeric', month: 'long'})}${x.e.tag ? ' · ' + x.e.tag : ''}</small><strong>${evName(x.e)}</strong></button>`).join('') || '<p>Nothing in the next six weeks touches your chart closely.</p>'}${notice('Dates and times are calculated for where you are now. Events marked as touching your chart fall in one of your three signs or on one of your planets.')}`, 'The next six weeks')};
};
SH.event = i => {
 const e = (V.evs || events())[+i], tx = (X.EVENT[e.k] || (() => ''))(e), moon = e.type === 'moon' || e.type === 'eclipse';
 if (e.sign != null) gain('sign.' + sgn(e.sign).toLowerCase());
 if (near(e)) gain(skyId(e), {name: e.name, sign: e.sign != null && (moon || e.type === 'planet') ? e.sign : null, date: +e.date});
 if (e.tag) gain('calendar.mine');
 return {h: sheet(evName(e), `${src('When', e.approx ? 'Around the night of ' + say(e.date) + '.' : say(e.date) + ', at ' + e.date.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}) + ' your time.')}<p>${esc(tx)}</p>${e.tag ? src('For your chart', e.tag + '. Tradition would say this one speaks to you a little more directly.') : ''}${J.has(skyId(e)) ? src('In your sky diary', 'You opened this close to its moment, so it is kept in your collection.') : src('Sky diary', 'Open it again within two days of its moment, and it is kept in your collection.')}${moon ? primary('Open the Lunar Journey', 'swap:lunar') : ''}${secondary('Write about it', 'push:write:note')}${notice('The event is astronomical fact. Its meaning is traditional symbolism.')}`, 'In the sky')};
};
SH.moonphase = i => {
 const m = K.moon(now()), pi = phaseIdx(m.ang), cur = +i === pi, p = T.PHASE[+i], has = J.has('moon.phase.' + i) && (!cur || J.has('moon.sign.' + sgn(m.sign).toLowerCase()));
 return {h: sheet(p[0], `<div class="medallion" style="display:grid;place-items:center">${moonSvg(cur ? m.ang : +i * 45 || 1, 64)}</div><p>${esc(p[1])}</p>${cur ? src('Tonight', `The Moon is ${Math.round(m.ill * 100)}% lit, in ${sgn(m.sign)}. In ${sgn(m.sign)}, tradition says the mood turns ${X.SIGN[m.sign].how}.`) : src('Not tonight', `Tonight’s Moon is a ${T.PHASE[pi][0]}. This card can be found when the Moon reaches this phase.`)}${cur ? primary(has ? 'In your collection · close' : J.has('moon.phase.' + i) ? 'Collect the Moon in ' + sgn(m.sign) : 'Collect this Moon', has ? 'close' : 'collectmoon:' + i) : ''}${secondary('Open the Lunar Journey', 'swap:lunar')}${notice('The phase is calculated. Nothing here claims the Moon decides how you feel.')}`, 'The Moon')};
};
function cycle() {
 const n = now(), l = K.lunarPhases(new Date(+n - 31 * DAYMS), new Date(+n + 31 * DAYMS)), past = l.filter(e => e.k === 'new_moon' && e.date <= n), start = past[past.length - 1];
 const st = T.LUNAR.map(s => { const e = s[1] === 'new_moon' ? start : l.find(x => x.k === s[1] && x.date > start.date); return {key: s[0], name: s[2], inv: s[3], q: s[4], date: e && e.date, sign: e && e.sign}; });
 let cur = 0; st.forEach((s, i) => { if (s.date && s.date <= n) cur = i; });
 return {id: ymd(start.date), st, cur};
}
SH.lunar = () => {
 const C = cycle(), mine = S.lunar[C.id] || {};
 return {h: sheet('Your lunar journey', `<p>One cycle of the Moon, as a gentle rhythm. Follow as much or as little as you like.</p>${C.st.map((s, i) => `<div class="stage ${i === C.cur ? 'now' : i > C.cur ? 'ahead' : ''}"><span>${moonSvg(i * 90 || 1, 30)}</span><div class="copy"><strong>${s.name}</strong><small>${s.date ? say(s.date, {day: 'numeric', month: 'long'}) + ' · in ' + sgn(s.sign) : ''}</small>${mine[s.key] ? `<p>${esc(mine[s.key])}</p>` : ''}${i <= C.cur ? `<button class="text-action" data-a="push:lunarw:${s.key}" style="margin-top:7px">${mine[s.key] ? 'Edit' : s.inv + ' ›'}</button>` : ''}</div></div>`).join('')}${notice('The dates are calculated. The four invitations are a traditional way of using the cycle, not a claim about what the Moon does to you.')}`, 'This Moon')};
};
SH.lunarw = k => {
 const C = cycle(), s = C.st.find(x => x.key === k), mine = S.lunar[C.id] || {};
 return {h: sheet(s.inv, `<p>${esc(s.q)}</p><textarea data-f="lun" aria-label="${esc(s.q)}" placeholder="A sentence is enough…">${esc(V.f.lun != null ? V.f.lun : mine[k] || '')}</textarea>${primary('Save', 'savelunar:' + k)}`, s.name)};
};
SH.people = () => ({h: sheet('Relationships', `<p>Add someone who matters to you and see how your two charts meet. There are no scores: only what tradition says about each contact.</p><div class="rows">${S.people.map((p, i) => act(esc(p.name), `${p.rel} · Sun in ${sgn(K.chart({date: p.date, unk: true, tz: 'UTC'}).pl[0].sign)}`, '♡', 'push:person:' + i)).join('')}</div>${primary('Add a person', 'push:addperson')}${secondary('Invite someone to compare charts', 'push:invite')}${notice('Birth details of other people stay in this browser' + (signed() ? ' and your account' : '') + '. You can delete a person at any time.')}`, 'How two charts meet')});
const bondId = p => 'bond.person.' + hash(p.name.toLowerCase() + p.date).toString(36);
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
/* an invitation arrives as #i=… on the address: a first name and a date of birth, nothing else */
function readInvite() {
 const m = /[#&]i=([A-Za-z0-9_\-]+)/.exec(location.hash); if (!m) return;
 try { const o = JSON.parse(b64d(m[1])), n = String(o.n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40), d = String(o.d || ''); if (n && /^\d{4}-\d\d-\d\d$/.test(d) && d >= '1900-01-01' && d <= ymd(new Date()) && !isNaN(Date.parse(d))) { S.inv = {n, d}; save(); } } catch (e) {}
 try { history.replaceState(null, '', location.pathname); } catch (e) {}
}
SH.invite = () => {
 const me = S.profile, ok = me && !isSample() && chart();
 return {h: sheet('Invite someone', ok ? `<p>Send a link to someone who matters to you. When they open it, Kosmia shows them how their chart meets yours, and they can send theirs back.</p>${fld('iname', 'Your first name, as they know you', 'text', me.name, 'maxlength="40" autocomplete="given-name"')}${src('What the link carries', 'Your first name and your date of birth, ' + say(new Date(me.birth.date + 'T12:00'), {day: 'numeric', month: 'long', year: 'numeric'}) + '. Not your time or place of birth, and nothing you have written.')}${primary('Share my invitation', 'invite')}${V.ilink ? `<p class="src">${V.icopied ? 'Copied. This is your link:' : 'Copy this link and send it:'}</p><textarea readonly aria-label="Your invitation link" style="min-height:84px">${esc(V.ilink)}</textarea>` : ''}` : `<p>An invitation carries your own date of birth, so it needs your own chart first.</p>${primary('Add my birth details', 'swap:birth')}`, 'Relationships')};
};
SH.invited = () => {
 const v = S.inv; if (!v) return SH.people();
 const mine = chart() && !isSample();
 return {h: sheet(esc(v.n) + ' invited you', `<div class="medallion">♡</div><p>${esc(v.n)} would like to see how your two charts meet. Kosmia compares the planets of your two birth dates. There are no scores: only what tradition says about each contact.</p>${mine ? primary('See how our charts meet', 'acceptinv') : `<p class="src">This needs your own chart. Add your birth details first.</p>${primary('Add my birth details', 'swap:birth')}`}${secondary('Not now', 'declineinv')}${notice(esc(v.n) + '’s date of birth stays in this browser' + (signed() ? ' and your account' : '') + '. You can delete it at any time.')}`, 'An invitation')};
};
SH.addperson = () => ({h: sheet('Add a person', `${fld('pname', 'Name', 'text', '', 'maxlength="40"')}${fld('pdate', 'Date of birth', 'date', '', `min="1900-01-01" max="${ymd(new Date())}"`)}<div class="chips">${['Partner', 'Friend', 'Family', 'Other'].map(r => `<button class="chip ${(V.prel || 'Partner') === r ? 'sel' : ''}" data-a="prel:${r}">${r}</button>`).join('')}</div>${primary('Save', 'saveperson')}`, 'Relationships')});
const mayInvite = () => !!(S.profile && !isSample() && chart());
SH.person = i => {
 const p = S.people[+i], me = chart(), them = K.chart({date: p.date, unk: true, tz: 'UTC'}), a = me.pl[0].sign, b = them.pl[0].sign, d = Math.min((b - a + 12) % 12, (a - b + 12) % 12);
 const rel = d === 0 ? 'the same sign: much is understood without words, and the same blind spots are shared' : d === 6 ? 'opposite signs: each has what the other is still learning' : d === 3 ? 'signs at a square: friction that can turn into strength when it is spoken about' : d === 4 || d === 2 ? 'signs that traditionally get on easily' : 'signs that see the world from different angles, and need a little translation';
 const sy = K.aspects(me.pl.filter(x => !(x.n === 'Moon' && me.moonRange)), them.pl.filter(x => !(x.n === 'Moon' && them.moonRange)), 'synastry').filter(x => K.PLANETS.indexOf(x.a.n) < 7 && K.PLANETS.indexOf(x.b.n) < 7).slice(0, 5);
 return {h: sheet(esc(p.name), `${src('Calculated', `Your Sun is in ${sgn(a)}; ${esc(p.name)}’s Sun is in ${sgn(b)}${them.moonRange ? '' : ', with the Moon in ' + sgn(them.pl[1].sign)}.`)}<p>Tradition calls these ${rel}.</p><h3>Where your charts touch</h3>${sy.map(x => `<details data-d="bond.contact.${x.a.n.toLowerCase()}-${x.n}-${x.b.n.toLowerCase()}" data-n="A contact between two charts"><summary>Your ${x.a.n} ${X.ASPECT[x.n][0]} their ${x.b.n}<small>${cap(x.n)} · ${x.orb.toFixed(1)}° from exact</small></summary><p>${cap(X.PLANET[x.a.n][1])}, meeting ${X.PLANET[x.b.n][1]}. Tradition says this contact ${X.ASPECT[x.n][1]}.</p></details>`).join('') || '<p>No close contacts between the personal planets.</p>'}
 <h3>To reflect on</h3><p>What do you find easy to give this person? What do you find hard to ask for?</p><div class="rows">${act('Deeper synastry', 'Houses, timing and every contact', '✧', 'push:premium', false, 'Kosmia+')}</div>${secondary('Ask Kassandra about the two of you', 'push:kassandra:person.' + i)}${mayInvite() ? secondary('Send my chart to ' + esc(p.name), 'push:invite') : ''}${secondary(V.delp === +i ? 'Tap again to delete' : 'Delete this person', 'delperson:' + i)}${notice('Without a time of birth, the Rising sign and houses are left out. Nothing here says whether a relationship will last: that is yours to live.')}`, p.rel)};
};

/* Oracle */
const tback = (cls, a, label, inner) => `<button class="tback ${cls}" ${a}>${inner || '✧'}</button>`;
SH.dcard = () => {
 const dc = S.daily[ymd()], c = card(dc.id), kept = S.readings.some(r => r.id === 'daily-' + ymd());
 return {h: sheet(esc(c.name), `<img class="bigcard" src="/art/deck/${c.id}.webp" alt="${esc(c.name)}">${src('Keywords', esc(c.up))}<p>${esc(c.upm)}</p><h3>For your growth</h3><p>${esc(c.growth)}</p>${primary(kept ? 'Kept in your journal · close' : 'Keep this reading', kept ? 'close' : 'keepdaily')}${secondary('Ask Kassandra about this card', 'push:kassandra:tarot.' + c.id)}${notice('A symbolic reflection, not a prediction. Your daily card is drawn once; tomorrow brings another.')}`, 'Your daily card')};
};
SH.ask = () => ({h: sheet('Ask the cards', `<p>Hold a question in mind, or write it down. A question that begins with “how” or “what” usually opens more than “will”.</p><textarea data-f="tq" aria-label="Your question" placeholder="Optional · what is on your mind?" style="min-height:70px">${esc(V.f.tq || '')}</textarea><div class="options"><button class="choice" data-a="spread:1">One card<span>◈</span></button><button class="choice" data-a="spread:3">Three cards · past, present, what to carry<span>◈</span></button></div><div class="rows">${act('The Celtic Cross and other spreads', 'Ten cards, and spreads for love and work', '✧', 'push:premium', false, 'Kosmia+')}</div>`, 'The Oracle')});
SH.draw = () => {
 const r = V.rd, left = r.n - r.ids.length;
 return {h: sheet(left > 1 ? `Choose ${left} cards` : 'Choose a card', `${r.q ? `<p class="whisper">${esc(r.q)}</p>` : '<p>Take a breath, and choose the one that calls to you.</p>'}<div class="fan">${r.pool.map((id, i) => `<button class="tback ${r.ids.includes(id) ? 'picked' : ''}" style="--i:${i}" data-a="pick:${i}" aria-label="Card ${i + 1}, face down${r.ids.includes(id) ? ', chosen' : ''}">✧</button>`).join('')}</div>`, r.n === 1 ? 'One card' : 'Three cards')};
};
const POS = ['Past', 'Present', 'What to carry'];
function readingBody(r, live) {
 const cs = r.ids.map(card), all = !live || r.open.every(Boolean);
 const cards = `<div class="spread">${cs.map((c, i) => `<div><button class="tcard ${r.n === 1 ? 'one' : ''} ${!live || r.open[i] ? 'open' : ''}" data-a="${live ? 'flip:' + i : ''}" aria-label="${!live || r.open[i] ? esc(c.name) : 'Turn the card'}"><div class="flipper"><div class="cardface back">✧</div><div class="cardface front"><img src="/art/deck/${c.id}.webp" alt=""></div></div></button>${r.n === 3 ? `<span class="tlabel">${POS[i]}</span>` : ''}</div>`).join('')}</div>`;
 const texts = cs.map((c, i) => !live || r.open[i] ? `<h3>${r.n === 3 ? POS[i] + ' · ' : ''}${esc(c.name)}</h3>${src('Keywords', esc(c.up))}<p>${esc(r.n === 3 && i === 2 ? c.growth : c.upm)}</p>` : '').join('');
 const together = !all ? '' : r.text ? `<h3>${r.n === 3 ? 'Together' : 'For your question'}</h3>${paras(r.text)}` : r.wait ? '<p class="src writing">Kosmia is reading your cards together…</p>' : r.n === 3 ? `<h3>Together</h3><p>Read as one sentence: what was shaped by “${esc(cs[0].up.split(',')[0])}” now meets “${esc(cs[1].up.split(',')[0])}”, and the cards suggest carrying “${esc(cs[2].up.split(',')[0])}” forward. Which of the three do you recognise most?</p>` : '';
 if (live && all) setTimeout(() => ensureReading(r), 0);
 return (r.q ? `<p class="whisper">${esc(r.q)}</p>` : '') + cards + (live && !all ? '<p class="src" style="text-align:center">Tap a card to turn it.</p>' : '') + texts + together;
}
function ensureReading(r) {
 if (!signed() || r.text || r.wait || r.failed || (r.n === 1 && !r.q)) return;
 r.wait = true; if (top() === 'reading') drawSheet(true);
 api({op: 'reading', ids: r.ids, question: r.q}).then(x => { if (!x.text) throw 0; r.text = x.text; const k = S.readings.find(y => y.id === r.id); if (k) { k.text = x.text; save(); } }).catch(() => { r.failed = true; }).finally(() => { r.wait = false; if (top() === 'reading' && V.rd === r) drawSheet(true); });
}
SH.reading = () => {
 const r = V.rd, all = r.open.every(Boolean), kept = S.readings.some(x => x.id === r.id);
 return {h: sheet(r.n === 1 ? 'Your card' : 'Your three cards', `${readingBody(r, true)}${all ? primary(kept ? 'Kept in your journal · close' : 'Keep this reading', kept ? 'close' : 'keepreading') + secondary('Ask Kassandra about this reading', 'push:kassandra:reading.r') : ''}${notice('A symbolic reflection, not a prediction. ' + (r.text ? 'The words that join your cards were written by Kosmia’s AI writer.' : 'Each card’s meaning is the traditional one.' + (C && !signed() ? ' Sign in, and Kosmia writes how your cards read together.' : '')))}`, 'The Oracle')};
};
const KLAB = {calculated: 'Calculated', tradition: 'Tradition', you: 'You told Kosmia', reflection: 'For reflection'};
/* what Kassandra is being asked about, in plain words for the writer */
function onScreen(ctx) {
 const D = day();
 if (ctx === 'today') return `Today’s card, "${P().title}". ${D.why} The evening question: ${P().ask}`;
 if (ctx.startsWith('planet.')) { const n = ctx.slice(7), p = pl(n); return p ? `Their ${n}, at ${Math.floor(p.deg)}° ${sgn(p.sign)}${p.house ? ', house ' + p.house : ''}.` : ''; }
 if (ctx.startsWith('tarot.')) { const c = card(ctx.slice(6)); return c ? `The tarot card ${c.name} (${c.up}): ${c.upm}` : ''; }
 if (ctx.startsWith('reading.')) { const r = V.rd; return r ? `A tarot reading${r.q ? ' on their question "' + r.q + '"' : ''}: ` + r.ids.map((id, i) => (r.n === 3 ? POS[i] + ': ' : '') + card(id).name + ' (' + card(id).up + ')').join('; ') + '.' + (r.text ? ' Kosmia wrote: ' + r.text : '') : ''; }
 if (ctx.startsWith('entry.')) { const e = S.journal.find(x => x.id === ctx.slice(6)); return e ? `A ${KINDS[e.kind].toLowerCase()} from their journal, which they chose to show you. "${e.title}": ${e.body}` : ''; }
 if (ctx.startsWith('person.')) { const p = S.people[+ctx.slice(7)]; if (!p) return ''; const th = K.chart({date: p.date, unk: true, tz: 'UTC'}); return `A relationship: ${p.name} (${p.rel.toLowerCase()}), born ${p.date}, time of birth unknown. Their planets, calculated: ` + th.pl.filter(x => !(x.n === 'Moon' && th.moonRange)).slice(0, 7).map(x => `${x.n} ${Math.floor(x.deg)}° ${sgn(x.sign)}`).join(', ') + '. Nothing can be known about what this person thinks, feels or will do.'; }
 return '';
}
const starters = (ctx, k) => ctx.startsWith('person.') ? ['What do our charts share?', 'Where might we misread each other?', 'What could I offer this person?'] : ctx.startsWith('entry.') ? ['What might this be showing me?', 'Which symbols stand out?', 'What could I take from it?'] : k.qs;
const bottom = () => { const s = app.querySelector('.sheet'), q = s && [...s.querySelectorAll('.kq')].pop(); if (q) s.scrollTop = Math.max(0, q.offsetTop - 14); };
function ksay(q) {
 if (V.kbusy) return; const ctx = V.chatCtx || '', chat = V.chat; chat.push({role: 'user', content: q}); V.kbusy = true; V.f = {}; drawSheet(true); bottom();
 S.kq[ymd()] = (S.kq[ymd()] || 0) + 1; save(); const g = gain('kassandra.asked'), g2 = ctx.startsWith('person.') ? gain('bond.asked') : g; const st = g.stars.length ? g : g2;
 if (st.stars.length) toast(starNote(st, 'Your question is asked'));
 api({op: 'ask', zone: zone(), birth: birthOut(), name: S.profile.name || '', on: onScreen(ctx), said: said(), messages: chat.map(m => ({role: m.role, content: m.role === 'user' ? m.content : m.parts.map(p => p.text).join(' ')}))})
  .then(r => { if (!Array.isArray(r.parts) || !r.parts.length) throw new Error(''); chat.push({role: 'assistant', parts: r.parts}); })
  .catch(e => { chat.pop(); V.f.kq = q; toast(e && e.status === 429 ? e.message : 'Kassandra could not answer just now. Try again in a moment.'); })
  .finally(() => { V.kbusy = false; if (top().startsWith('kassandra')) { drawSheet(true); bottom(); } });
}
function kContext(ctx) {
 const c = chart(), D = day();
 if (ctx && ctx.startsWith('reading.') && V.rd) ctx = 'tarot.' + V.rd.ids[V.rd.ids.length - 1];
 if (ctx === 'today') return {t: 'About today', qs: ['Why this theme today?', 'How can I use it?', 'What should I go gently with?'], a: i => [
  [['Calculated', esc(D.why)], ['Tradition', esc(D.detail)], ['For reflection', 'The theme is only a lens. Notice once today whether it fits.']],
  [['Tradition', esc(P().body)], ['A small step', esc(P().quest[1])]],
  [['Tradition', 'Every theme has a shadow: too much of it, or none at all. ' + esc(P().whisper)], ...(TD().intention ? [['You told Kosmia', 'Your intention today is “' + esc(TD().intention) + '”. Let that be the measure, not the sky.']] : [])]][i]};
 if (ctx && ctx.startsWith('planet.') && c) { const n = ctx.slice(7), p = pl(n), s = X.SIGN[p.sign], ch = chOf(n), ans = ch ? ch.q.map(qid).filter(q => q in S.answers).map(q => qOf(q).opts[S.answers[q]]) : [];
  return {t: 'About your ' + n, qs: ['What does my ' + n + ' say about me?', 'How do I work with it?', 'Where does this come from?'], a: i => [
   [['Calculated', `Your ${n} is at ${Math.floor(p.deg)}° ${sgn(p.sign)}.`], ['Tradition', `${The(n)} is linked with ${X.PLANET[n][0]}. In ${sgn(p.sign)} it is said to work ${s.how}.`], ...(ans.length ? [['You told Kosmia', esc(ans.join('; ')) + '. Notice where that agrees with the tradition, and where it does not.']] : [])],
   [['Tradition', `The invitation of ${sgn(p.sign)} is ${s.to}; its gift is ${s.gift}.`], ['For reflection', `Where in your week does ${X.PLANET[n][1]} ask for more room?`]],
   [['How astrology works', 'The position is astronomy: where the planet stood, seen from Earth, when you were born. The meaning is a symbolic tradition thousands of years old. It is a language for reflection, not a measurement of who you are.']]][i]}; }
 if (ctx && ctx.startsWith('tarot.')) { const t = card(ctx.slice(6));
  return {t: 'About ' + t.name, qs: ['What is this card asking?', 'What about love?', 'What about work?'], a: i => [
   [['Tradition', esc(t.upm)], ['Its shadow', esc(t.revm)], ['For reflection', 'Which part of that do you recognise today?']],
   [['Tradition', esc(t.love)]], [['Tradition', esc(t.work)]]][i]}; }
 const venus = c ? `Your Venus is in ${sgn(pl('Venus').sign)}: tradition says you love ${X.SIGN[pl('Venus').sign].how}.` : 'Add your birth details and I can look at your Venus.';
 return {t: '', qs: ['Relationships', 'Purpose & direction', 'Finding calm'], a: i => [
  [['Calculated', venus], ['For reflection', 'Consider a relationship that matters to you. What need have you not yet expressed clearly?']],
  [['Calculated', c ? `Your Sun is in ${sgn(pl('Sun').sign)} and your Saturn in ${sgn(pl('Saturn').sign)}: tradition reads the first as what gives you life, the second as what you build slowly.` : 'Add your birth details and I can look at your Sun and Saturn.'], ['For reflection', 'What part of your life feels meaningful even without recognition from others?']],
  [['Calculated', `The Moon is in ${sgn(D.moon.sign)} today.`], ['For reflection', 'Pause and notice what is within your influence right now. Choose one small thing you can do.']]][i]};
}
SH.kassandra = ctx => {
 ctx = ctx || ''; const k = kContext(ctx), n = S.kq[ymd()] || 0, who = ctx.startsWith('person.') && S.people[+ctx.slice(7)];
 if (who) k.t = 'You and ' + who.name; else if (ctx.startsWith('entry.')) k.t = 'About this entry';
 if (!canWrite()) return {h: sheet('Kassandra', `<div class="medallion">◉</div><p>${k.t ? esc(k.t) + ': what' : 'What'} would you like to explore?</p><div class="options">${k.qs.map((x, i) => `<button class="choice" data-a="kask:${ctx}:${i}">${esc(x)}<span>✧</span></button>`).join('')}</div>${C && !signed() ? secondary('Sign in to ask in your own words', 'push:account') : ''}${notice(`Here Kassandra answers from a short list, from your chart and from tradition; nothing is sent anywhere. ${C && !signed() ? 'With an account she answers your own questions. ' : ''}${n} asked today.`)}`, 'Your celestial guide')};
 if (V.chatCtx !== ctx || !V.chat) { V.chatCtx = ctx; V.chat = []; }
 const chat = V.chat, talk = chat.map(m => m.role === 'user' ? `<p class="kq">${esc(m.content)}</p>` : `<div class="ka">${m.parts.map(p => src(KLAB[p.from] || 'Tradition', esc(p.text))).join('')}</div>`).join('');
 return {h: sheet('Kassandra', `${chat.length ? talk : `<div class="medallion">◉</div><p>${k.t ? esc(k.t) + ': what' : 'What'} would you like to explore?</p><div class="options">${starters(ctx, k).map((x, i) => `<button class="choice" data-a="kstart:${i}">${esc(x)}<span>✧</span></button>`).join('')}</div>`}${V.kbusy ? '<p class="src writing" role="status">Kassandra is looking at your chart…</p>' : ''}
 <textarea data-f="kq" aria-label="Your question for Kassandra" placeholder="${chat.length ? 'Ask more…' : 'Or ask in your own words…'}" style="min-height:64px" maxlength="600">${esc(V.f.kq || '')}</textarea>${primary(V.kbusy ? 'One moment…' : 'Ask Kassandra', 'ksend')}${chat.some(m => m.role === 'assistant') ? secondary('Keep this in my journal', 'kkeep') : ''}${notice('Kassandra’s answers are written by an AI from your calculated chart and what you have told Kosmia. She says where each part comes from, she does not predict, and she can be wrong. ' + n + ' asked today.')}`, 'Your celestial guide')};
};
SH.kanswer = arg => {
 const i = arg.lastIndexOf(':'), ctx = arg.slice(0, i), k = kContext(ctx), n = +arg.slice(i + 1);
 return {h: sheet(esc(k.qs[n]), `${k.a(n).map(x => src(x[0], x[1])).join('')}${primary('Reflect in your journal', 'push:write:note')}${secondary('Ask another question', 'swap:kassandra:' + ctx)}${notice('Kassandra says where each part comes from: calculated, traditional, or told by you. She does not predict, and she does not know your feelings.')}`, 'Kassandra · sample guidance')};
};

/* My Journey */
SH.star = id => {
 const s = J.star(id, skyOpt()), c = J.sky().find(x => x.id === s.constellation);
 return {h: sheet(esc(s.title), `<div class="medallion">${s.lit ? '✦' : '✧'}</div><p>${s.lit ? 'This star is yours. It stays illuminated, even when you take time away.' : 'This star illuminates when you make this discovery. There is no deadline.'}</p>${s.lit ? src('Illuminated', say(new Date(s.at), {day: 'numeric', month: 'long', year: 'numeric'})) : s.far ? src('So far', s.far[0] + ' of ' + s.far[1]) : ''}${primary(s.lit ? 'Revisit this discovery' : 'Explore this discovery', 'go:' + s.go)}${s.lit ? secondary('Close', 'close') : ''}`, esc(c.name) + ' · ' + esc(c.theme))};
};
SH.done = id => {
 const c = J.sky().find(x => x.id === id);
 return {h: sheet(esc(c.name) + ' is complete', `<div class="conmini">${constellation(c, 240, 120, false)}</div><p>Every star of ${esc(c.name)}, the constellation of ${esc(c.theme.toLowerCase())}, is now lit in your sky.</p>${src('It brings', esc(c.gift))}<p class="src">It marks what you have explored. It does not measure you.</p>${primary('See it in My Journey', 'seecon:' + id)}${secondary('Ask Kassandra what I have discovered', 'push:kassandra')}`, 'Constellation complete')};
};
SH.portrait = () => {
 const rows = T.CHAPTERS.map(ch => { const n = ch.q.filter(q => qid(q) in S.answers).length, fr = J.has('portrait.fragment.' + ch.id) && n === ch.q.length, openQ = J.has(pid(ch.planet)) || (ch.also || []).some(x => J.has(pid(x))) || ch.id === 'sun';
  return act(esc(ch.t), fr ? 'Fragment revealed' : n ? n + ' of ' + ch.q.length + ' answered' : openQ ? 'A question is waiting' : 'Opens when you explore ' + ch.planet, K.GLYPH[ch.planet], fr ? 'push:fragment:' + ch.id : openQ ? 'push:question:' + nextQ(ch.id) : 'go:cosmos/' + ch.planet.toLowerCase(), fr); }).join('');
 return {h: sheet('Your Soul Portrait', `<p>A portrait that unfolds as you explore. One question at a time, always optional, and everything can be changed.</p><div class="rows">${rows}</div>${notice('Your answers shape a reflective portrait, not a diagnosis. What your chart traditionally suggests and what you tell Kosmia are always shown apart.')}`, 'Unfolding')};
};
SH.question = id => {
 const q = qOf(id), ch = chOfQ(id), n = ch.q.findIndex(x => qid(x) === id);
 return {h: sheet(esc(q.text), `<div class="options">${q.opts.map((x, i) => `<button class="choice ${S.answers[id] === i ? 'sel' : ''}" data-a="answer:${id}:${i}">${esc(x)}<span>${S.answers[id] === i ? '✓' : '✧'}</span></button>`).join('')}</div>${secondary('Skip this question', 'close')}${notice('Optional. Choose what is true for you; you can change it later.')}`, esc(ch.t) + ' · ' + (n + 1) + ' of ' + ch.q.length)};
};
const fhash = ch => hash(ch.q.map(q => qid(q) + ':' + S.answers[qid(q)]).join('|') + (S.profile ? bkey() : '')).toString(36);
function ensureFragment(ch) {
 const h = fhash(ch), f = S.frag[ch.id]; if (!canWrite() || V.fbusy || (f && f.h === h) || V.ffail === ch.id + h || !ch.q.every(q => qid(q) in S.answers)) return;
 V.fbusy = ch.id; if (top() === 'fragment:' + ch.id) drawSheet(true);
 api({op: 'fragment', birth: birthOut(), planet: ch.planet, title: ch.t, qa: ch.q.map(qid).map(q => ({q: qOf(q).text, a: qOf(q).opts[S.answers[q]]}))})
  .then(r => { if (!r.text) throw 0; S.frag[ch.id] = {h, text: r.text}; save(); }).catch(() => { V.ffail = ch.id + h; }).finally(() => { V.fbusy = ''; if (top() === 'fragment:' + ch.id) drawSheet(true); });
}
SH.fragment = id => {
 const ch = T.CHAPTERS.find(c => c.id === id), c = chart(), p = c && pl(ch.planet), f = S.frag[id], fresh = !!(f && f.h === fhash(ch));
 if (!fresh) setTimeout(() => ensureFragment(ch), 0);
 return {h: sheet(esc(ch.t), `<div class="medallion">✧</div>${fresh ? paras(f.text) : V.fbusy === id ? '<p class="src writing" role="status">Kosmia is writing this part of your portrait…</p>' : ''}${p ? src('From your chart', `${ch.planet} in ${sgn(p.sign)}: tradition links it with ${X.PLANET[ch.planet][0]}, working ${X.SIGN[p.sign].how}.`) : ''}<h3>What you told Kosmia</h3>${ch.q.map(qid).filter(q => q in S.answers).map(q => `<p class="src"><b>${esc(qOf(q).text)}</b>${esc(qOf(q).opts[S.answers[q]])} · <button class="text-action" data-a="push:question:${q}">Change</button></p>`).join('')}
 <p class="src">These are two different sources. Where they agree, you may recognise yourself. Where they differ, you are the one who knows.</p>${primary('Return to my portrait', 'close')}${secondary(V.delf === id ? 'Tap again to remove' : 'Remove this fragment', 'delfragment:' + id)}${notice(fresh ? 'Written by Kosmia’s AI writer, from your calculated chart and your answers. A reflective portrait, not a diagnosis.' : C && !signed() ? 'Sign in, and Kosmia writes this part of your portrait from your chart and your answers. Here it is shown plainly.' : 'A reflective portrait, not a diagnosis.')}`, 'A fragment of your portrait')};
};
SH.journal = () => {
 const q = (V.f.js || '').toLowerCase(), l = S.journal.filter(e => (V.jf === 'all' || e.kind === V.jf) && (!q || (e.title + ' ' + e.body).toLowerCase().includes(q))).sort((a, b) => b.at - a.at);
 return {h: sheet('Your journal', `<div class="chips">${[['all', 'All'], ...Object.entries(KINDS).map(([k, v]) => [k, v + 's'])].map(([k, t]) => `<button class="chip ${V.jf === k ? 'sel' : ''}" data-a="jfilter:${k}">${t}</button>`).join('')}</div>${S.journal.length > 4 ? `<input type="search" data-f="js" data-live="1" value="${esc(V.f.js || '')}" placeholder="Search your journal" aria-label="Search your journal">` : ''}
 <div id="jlist">${l.map(e => `<button class="jentry" data-a="push:entry:${e.id}"><small>${KINDS[e.kind]} · ${say(new Date(e.at), {day: 'numeric', month: 'long'})}</small><strong>${esc(e.title)}</strong><span>${esc(e.body)}</span></button>`).join('') || `<p>${S.journal.length ? 'Nothing here matches.' : 'Your intentions, reflections, readings and notes gather here as you use Kosmia.'}</p>`}</div>
 ${primary('Write a note', 'push:write:note')}${secondary('Write down a dream', 'push:write:dream')}${notice(signed() ? 'Private: kept in this browser and your account. An entry is only read when you ask Kassandra about it.' : 'Private, and kept only in this browser. Kosmia does not read your journal.')}`, 'My Journey')};
};
SH.entry = id => {
 const e = S.journal.find(x => x.id === id); if (!e) return SH.journal();
 const r = e.data && e.data.reading && S.readings.find(x => x.id === e.data.reading);
 return {h: sheet(esc(e.title), `${r ? readingBody(r, false) : `<p style="white-space:pre-wrap">${esc(e.body)}</p>`}${r ? '' : secondary(e.kind === 'dream' ? 'Ask Kassandra about this dream' : 'Ask Kassandra about this', canWrite() ? 'push:kassandra:entry.' + e.id : 'push:kassandra')}${r ? '' : primary('Edit', 'push:edit:' + e.id)}${secondary(V.dele === id ? 'Tap again to delete' : 'Delete', 'delentry:' + id)}`, KINDS[e.kind] + ' · ' + say(new Date(e.at)))};
};
SH.write = kind => ({h: sheet(kind === 'dream' ? 'Write down a dream' : 'Write a note', `${fld('wt', 'Title (optional)', 'text', '', 'maxlength="60"')}<textarea data-f="wb" aria-label="Your words" placeholder="${kind === 'dream' ? 'What do you remember?' : 'A thought, a feeling, a moment…'}" style="min-height:130px">${esc(V.f.wb || '')}</textarea>${primary('Save to my journal', 'savewrite:' + kind)}`, 'Your journal')});
SH.edit = id => { const e = S.journal.find(x => x.id === id); return {h: sheet('Edit', `${fld('wt', 'Title', 'text', e.title, 'maxlength="60"')}<textarea data-f="wb" aria-label="Your words" style="min-height:130px">${esc(V.f.wb != null ? V.f.wb : e.body)}</textarea>${primary('Save', 'saveedit:' + id)}`, KINDS[e.kind])}; };
SH.collection = () => ({h: sheet('Celestial collection', `<p>Cards you have found while exploring Kosmia. Nothing here can be bought, and nothing is lost.</p>${J.collection().map(f => `<div class="sectiontop" style="margin:14px 0 2px"><h2 style="font-size:19px">${f.name}</h2><span class="tiny">${f.found}${f.of ? ' of ' + f.of : ''} found</span></div>${f.found ? `<div class="famrow">${f.cards.map(x => mini(f.key, x.key)).join('')}</div>` : `<p class="src">${({planets: 'Explore a planet in Cosmos to find its card.', zodiac: 'Your own signs arrive with your chart.', tarot: 'Meet a card in the Oracle.', moon: 'Open tonight’s Moon in Cosmos.', moonsigns: 'Collect tonight’s Moon: each sign it passes through is a card.', sky: 'Open an event of the calendar close to its own day.', wisdom: 'Keep a Whisper from your daily card.', constellations: 'Complete a constellation.'})[f.key]}</p>`}`).join('')}`, 'Your library')});
SH.ccard = arg => {
 const [f, k] = arg.split(':'); let body = '', title = cardName(f, k), at = null;
 if (f === 'planets') return SH.planet(cap(k));
 if (f === 'tarot') { const c = card(k); at = J.when('tarot.card.' + k); body = `<img class="bigcard" src="/art/deck/${k}.webp" alt="${esc(c.name)}">${src('Keywords', esc(c.up))}<p>${esc(c.upm)}</p>`; }
 if (f === 'zodiac') { const i = K.SIGN_NAMES.findIndex(s => s.toLowerCase() === k), z = X.ZOD[i], c = chart(), m = c ? [['Sun', pl('Sun').sign], ...(c.moonRange ? [] : [['Moon', pl('Moon').sign]]), ...(c.ang ? [['Rising', rising()]] : [])].filter(x => x[1] === i).map(x => x[0]) : []; at = J.when('sign.' + k); body = `<div class="medallion">${SG[i]}</div>${src(esc(z.t), `${z.e} · ${z.m} · ruled by ${the(z.r)}`)}<p>${esc(z.d)}</p>${m.length ? src('In your chart', 'Your ' + m.join(' and ') + (m.length > 1 ? ' are' : ' is') + ' in ' + sgn(i) + '.') : ''}`; }
 if (f === 'moon') { at = J.when('moon.phase.' + k); body = `<div class="medallion" style="display:grid;place-items:center">${moonSvg(+k * 45 || 1, 64)}</div><p>${esc(T.PHASE[+k][1])}</p>`; }
 if (f === 'moonsigns') { const i = K.SIGN_NAMES.findIndex(s => s.toLowerCase() === k); at = J.when('moon.sign.' + k); body = `<div class="medallion">${SG[i]}</div><p>The Moon passes through ${sgn(i)} for about two and a half days in every month. In ${sgn(i)}, tradition says the mood turns ${X.SIGN[i].how}.</p>`; }
 if (f === 'sky') { const m = J.meta('sky.' + k) || {}; at = J.when('sky.' + k); title = esc((m.name || 'In the sky') + (m.sign != null ? ' in ' + sgn(m.sign) : '')); body = `<div class="medallion">✶</div>${m.date ? src('When', say(new Date(m.date), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})) : ''}<p>You opened this event close to its own moment, so it is kept here: a page of your sky diary.</p>`; }
 if (f === 'wisdom') { const m = J.meta('whisper.kept.' + k) || {}; at = J.when('whisper.kept.' + k); title = esc(m.word || 'Whisper'); body = `<div class="medallion">❋</div><p class="whisper">${esc(m.text || '')}</p>${src('From the day', esc(m.why || ''))}`; }
 if (f === 'constellations') { const c = J.sky().find(x => x.id === k); at = c.doneAt; body = `<div class="conmini">${constellation(c, 240, 120, false)}</div><p>The constellation of ${esc(c.theme.toLowerCase())}, complete.</p>${src('It brought', esc(c.gift))}`; }
 return {h: sheet(title, `${body}${at ? src('Found', say(new Date(at), {day: 'numeric', month: 'long', year: 'numeric'})) : ''}${primary('Back to my collection', 'close')}`, 'Celestial collection')};
};

function drawSheet(still) {
 const prev = app.querySelector('.sheet-overlay'), keep = still && prev ? prev.firstElementChild.scrollTop : 0; if (prev) prev.remove();
 const note = app.querySelector('.toast'); if (note) note.classList.toggle('up', stack.length > 0);
 if (!stack.length) return;
 const m = stack[stack.length - 1], i = m.indexOf(':'), kind = i < 0 ? m : m.slice(0, i), o = SH[kind](i < 0 ? '' : m.slice(i + 1));
 const el = document.createElement('div'); el.className = 'sheet-overlay';
 el.innerHTML = `<div class="sheet ${o.full ? 'full' : ''} ${still ? 'still' : ''}" role="dialog" aria-modal="true" aria-label="${esc(kind)}">${o.h}</div>`;
 app.append(el); if (keep) el.firstElementChild.scrollTop = keep;
 if (!o.full) el.addEventListener('click', e => { if (e.target === el) closeAll(); });
}
function open(m) { V.f = {}; stack = [m]; drawSheet(); }
function push(m) { V.f = {}; stack.push(m); drawSheet(); }
function swap(m) { V.f = {}; stack[stack.length - 1] = m; drawSheet(); }
function close() { V.f = {}; V.dele = V.delp = V.delf = null; stack.pop(); drawSheet(true); flush(); }
function closeAll() { stack = []; close(); }
function go(tab) { S.tab = PLACES[tab] ? tab : ''; stack = []; save(); render(); const sc = app.querySelector('#screen'); if (sc) sc.scrollTop = 0; }
function route(r) {
 const [a, b] = r.split('/');
 if (a === 'today') { S.phase = b || 'morning'; go('Today'); return; }
 if (a === 'oracle') { go('Oracle'); if (b === 'kassandra') open('kassandra'); return; }
 if (a === 'journey') { go('My Journey'); if (b) open(b); return; }
 go('Cosmos'); if (!chart()) { V.ob = 0; open('welcome'); return; }
 if (b === 'chart') open('chart'); else if (b === 'rising') open('rising'); else if (b === 'moon-tonight') open('moonphase:' + phaseIdx(K.moon(now()).ang)); else if (['lunar', 'people', 'calendar', 'transits'].includes(b)) open(b); else if (b) open('planet:' + cap(b));
}

/* ---------- what a tap does ---------- */
const ACT = {
 tab: go, home() { if (S.tab) go(''); }, open, push, swap, close, closeall: closeAll, go: route,
 phase(v) { if (S.phase !== v) { S.phase = v; save(); render(); } },
 reveal() {
  const d = TD(); if (d.reveal) return open('reveal');
  if (canWrite() && !written() && V.dayFail !== ymd()) { if (!V.revealWait) { V.revealWait = true; ensureDay(); render(); } return; }   // the words first, then the card turns
  d.reveal = Date.now(); save(); const r = gain('day.' + ymd() + '.reveal'), f = app.querySelectorAll('.cardflip'); f.forEach(x => x.classList.add('open')); vib();
  setTimeout(() => { render(); toast(starNote(r, 'Today’s card is turned')); flush(); }, RM ? 0 : 650);
 },
 keepwhisper() { const D = day(), p = P(); gain('whisper.kept.' + ymd(), {word: cap(String(p.word).toLowerCase()), text: p.whisper, why: D.why}); drawSheet(true); toast('Whisper kept in your collection'); },
 intend(i) { setIntention(P().intents[+i]); },
 intendown() { const x = fv('own'); if (!x) return toast('Write a few words first.'); setIntention(x.slice(0, 80)); },
 questdone() { TD().quest = 'done'; save(); const r = gain('day.' + ymd() + '.quest'); closeAll(); render(); toast(starNote(r, 'Quest recorded')); flush(); },
 questskip() { TD().quest = 'skipped'; save(); closeAll(); render(); },
 mood(m) { const d = TD(); d.mood = d.mood === m ? '' : m; save(); const r = d.mood ? gain('day.' + ymd() + '.reflection') : {stars: []}; drawSheet(true); if (r.stars.length) toast(starNote(r, 'Evening noted')); },
 saverefl() {
  const d = TD(), x = fv('refl', d.reflection); d.reflection = x; save();
  if (x) dayEntry('reflection', P().ask, x); else { const e = S.journal.find(j => j.kind === 'reflection' && j.day === ymd() && !j.data); if (e) { S.journal.splice(S.journal.indexOf(e), 1); save(); } }
  const r = x || d.mood ? gain('day.' + ymd() + '.reflection') : {stars: []}; closeAll(); render(); toast(starNote(r, x ? 'Reflection saved in your journal' : d.mood ? 'Evening noted' : 'Nothing saved')); flush();
 },
 collect(n) { const r = gain(pid(n), {sign: sgn(pl(n).sign)}); drawSheet(true); render(); toast(starNote(r, n + ' added to your collection')); },
 collectrising() { const r = gain('planet.rising'); drawSheet(true); toast(starNote(r, 'Rising sign discovered')); },
 collectruler() { const r = gain('planet.ruler'); drawSheet(true); toast(starNote(r, 'Ruling planet noted')); },
 aspect(i) { const r = gain(aspId(chart().asp[+i])); drawSheet(true); toast(starNote(r, 'Aspect understood')); },
 collectmoon(i) { const m = K.moon(now()), r = gain('moon.phase.' + i), r2 = +i === phaseIdx(m.ang) ? gain('moon.sign.' + sgn(m.sign).toLowerCase()) : r; drawSheet(true); toast(starNote(r.stars.length ? r : r2, T.PHASE[+i][0] + ' added to your collection')); },
 cfilter(k) { V.cf = k; drawSheet(true); },
 savelunar(k) { const C = cycle(), x = fv('lun'), s = C.st.find(y => y.key === k); if (!x) return toast('Write a few words first.'); (S.lunar[C.id] || (S.lunar[C.id] = {}))[k] = x; const e = S.journal.find(j => j.data && j.data.lunar === C.id + k); if (e) { e.body = x; save(); } else entry({kind: 'reflection', title: 'Lunar journey · ' + s.name, body: x, data: {lunar: C.id + k}}); gain('lunar.' + C.id + '.' + k); close(); toast('Saved in your journal'); },
 prel(r) { V.prel = r; const f = V.f; drawSheet(true); V.f = f; },
 saveperson() { const name = fv('pname'), date = fv('pdate'); if (!name || !/^\d{4}-\d\d-\d\d$/.test(date)) return toast('Add a name and a date of birth.'); if (date > ymd(new Date()) || date < '1900-01-01') return toast('Check the date of birth.'); const np = {name, date, rel: V.prel || 'Partner'}; S.people.push(np); save(); const g = gain(bondId(np)); if (g.stars.length) toast(starNote(g, name + ' added')); gain('sign.' + sgn(K.chart({date, unk: true, tz: 'UTC'}).pl[0].sign).toLowerCase()); swap('person:' + (S.people.length - 1)); },
 delperson(i) { if (V.delp !== +i) { V.delp = +i; return drawSheet(true); } S.people.splice(+i, 1); save(); V.delp = null; close(); toast('Deleted'); },
 daily(i) { const id = dailyThree()[+i]; S.daily[ymd()] = {id, at: Date.now()}; save(); const r = gain('tarot.card.' + id); render(); vib(); setTimeout(() => { open('dcard'); if (r.stars.length) toast(starNote(r, card(id).name)); }, RM ? 0 : 350); },
 keepdaily() { const dc = S.daily[ymd()], c = card(dc.id), id = 'daily-' + ymd(); S.readings.push({id, at: Date.now(), n: 1, q: '', ids: [c.id]}); entry({kind: 'reading', title: 'Daily card · ' + c.name, body: c.upm, data: {reading: id}}); const r = gain('tarot.reading.' + id); drawSheet(true); toast(starNote(r, 'Reading kept in your journal')); },
 spread(n) { const ids = DECK.map(c => c.id), pool = []; while (pool.length < 7) { const id = ids[Math.floor(Math.random() * ids.length)]; if (!pool.includes(id)) pool.push(id); } V.rd = {id: 'r' + Date.now().toString(36), at: Date.now(), n: +n, q: fv('tq').slice(0, 200), pool, ids: [], open: []}; swap('draw'); },
 pick(i) { const r = V.rd, id = r.pool[+i]; if (r.ids.includes(id) || r.ids.length >= r.n) return; r.ids.push(id); vib(); drawSheet(true); if (r.ids.length === r.n) { r.open = r.ids.map(() => false); setTimeout(() => swap('reading'), RM ? 0 : 450); } },
 flip(i) { const r = V.rd; if (r.open[+i]) return; r.open[+i] = true; vib(); let g = gain('tarot.card.' + r.ids[+i]); if (r.n === 3 && r.open.every(Boolean)) { const g2 = gain('tarot.spread.three'); if (g2.stars.length) g = g2; } const el = app.querySelectorAll('.sheet .tcard')[+i]; if (el) el.classList.add('open'); setTimeout(() => { drawSheet(true); if (g.stars.length) toast(starNote(g, card(r.ids[+i]).name)); }, RM ? 0 : 600); },
 keepreading() { const r = V.rd, cs = r.ids.map(card); S.readings.push({id: r.id, at: r.at, n: r.n, q: r.q, ids: r.ids, text: r.text || ''}); entry({kind: 'reading', title: (r.n === 1 ? 'One card · ' : 'Three cards · ') + cs.map(c => c.name).join(', '), body: r.q || cs.map(c => c.up).join(' · '), data: {reading: r.id}}); const g = gain('tarot.reading.' + r.id); drawSheet(true); toast(starNote(g, 'Reading kept in your journal')); },
 kask(v) { S.kq[ymd()] = (S.kq[ymd()] || 0) + 1; save(); const g = gain('kassandra.asked'); swap('kanswer:' + v); if (g.stars.length) toast(starNote(g, 'Your first question')); },
 con(d) { S.con = Math.max(0, Math.min(KJ.CONSTELLATIONS.length - 1, S.con + +d)); save(); render(); },
 seecon(id) { S.con = KJ.CONSTELLATIONS.findIndex(c => c.id === id); go('My Journey'); },
 answer(v) {
  const [id, i] = v.split(':'), ch = chOfQ(id); S.answers[id] = +i; save(); const g = gain('portrait.answer.' + id);
  if (ch.q.every(q => qid(q) in S.answers)) { const f = gain('portrait.fragment.' + ch.id); stack = stack.filter(m => !m.startsWith('question:') && !m.startsWith('fragment:')); push('fragment:' + ch.id); render(); toast(starNote(f.stars.length ? f : g, f.isNew ? 'A new fragment of your portrait' : 'Answer changed')); }
  else { close(); render(); toast(starNote(g, 'Noted in your Soul Portrait')); }
 },
 delfragment(id) { if (V.delf !== id) { V.delf = id; return drawSheet(true); } const ch = T.CHAPTERS.find(c => c.id === id); ch.q.forEach(q => { delete S.answers[qid(q)]; }); save(); V.delf = null; close(); render(); toast('Fragment removed. Your stars stay.'); },
 jfilter(k) { V.jf = k; const f = V.f; drawSheet(true); V.f = f; },
 savewrite(kind) { const b = fv('wb'); if (!b) return toast('Write a few words first.'); entry({kind, title: fv('wt') || (kind === 'dream' ? 'A dream' : b.split(/[.\n]/)[0].slice(0, 50)), body: b}); close(); render(); toast('Saved in your journal'); },
 saveedit(id) { const e = S.journal.find(x => x.id === id), b = fv('wb', e.body); if (!b) return toast('Write a few words, or delete the entry.'); e.body = b; e.title = fv('wt', e.title) || e.title; save(); if (e.kind === 'reflection' && e.day && !e.data && S.days[e.day]) S.days[e.day].reflection = b; if (e.kind === 'intention' && S.days[e.day]) S.days[e.day].intention = b; close(); render(); toast('Saved'); },
 delentry(id) { if (V.dele !== id) { V.dele = id; return drawSheet(true); } const e = S.journal.find(x => x.id === id); S.journal.splice(S.journal.indexOf(e), 1); if (e.kind === 'reflection' && !e.data && S.days[e.day]) S.days[e.day].reflection = ''; if (e.kind === 'intention' && S.days[e.day]) S.days[e.day].intention = ''; if (e.data && e.data.reading) S.readings = S.readings.filter(r => r.id !== e.data.reading); save(); V.dele = null; close(); render(); toast('Deleted. Your stars stay.'); },
 ob(n) { V.ob = +n; drawSheet(true); },
 obsample() { setProfile({name: '', sample: true, birth: SAMPLE}); V.ob = 2; drawSheet(true); },
 obdraw() { const p = readBirth(); if (!p) return; if (!setProfile(p)) return toast('The chart could not be drawn. Check the date.'); V.ob = 2; drawSheet(true); },
 obdone() { stack = []; S.phase = S.phase || 'morning'; drawSheet(); render(); if (S.inv) open('invited'); else flush(); },
 unk(_, el) { V.b.unk = el.checked; drawSheet(true); },
 async find() {
  const q = fv('place'); if (q.length < 2) return toast('Type a town or city first.'); V.finding = 1; drawSheet(true);
  try { const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name=' + encodeURIComponent(q)), j = await r.json(); V.places = (j.results || []).filter(x => x.timezone); } catch (e) { toast('The place search is not available just now.'); }
  V.finding = 0; drawSheet(true);
 },
 place(i) { const r = V.places[+i]; Object.assign(V.b, {place: [r.name, r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude, tz: r.timezone}); V.places = null; delete V.f.place; drawSheet(true); },
 savebirth() { const p = readBirth(); if (!p) return; if (!setProfile(p)) return toast('The chart could not be drawn. Check the date.'); closeAll(); render(); toast('Your chart is redrawn'); flush(); },
 kstart(i) { const ctx = V.chatCtx || ''; ksay(starters(ctx, kContext(ctx))[+i]); },
 ksend() { const q = fv('kq'); if (!q) return toast('Write your question first.'); ksay(q.slice(0, 600)); },
 kkeep() { const c = V.chat; if (!c || !c.length) return; entry({kind: 'note', title: 'Kassandra · ' + c[0].content.slice(0, 40), body: c.map(m => m.role === 'user' ? 'You: ' + m.content : 'Kassandra: ' + m.parts.map(p => p.text).join(' ')).join('\n\n')}); toast('Kept in your journal'); },
 joinmode() { V.join = !V.join; V.err = ''; redraw(); },
 signin() { auth(false); }, signup() { auth(true); },
 async forgot() {
  const em = fv('em'); if (!/.+@.+\..+/.test(em)) { V.err = 'Type your email first.'; return redraw(); }
  try { await C.resetPassword(em); V.err = ''; redraw(); toast('A link to choose a new password is on its way to your email.'); } catch (e) { V.err = authMsg(e); redraw(); }
 },
 async signout() { await pushCloud(); try { await C.signOut(); } catch (e) {} V.chat = null; V.delc = 0; closeAll(); render(); toast('Signed out. Your universe stays in this browser until you reset it.'); },
 async cloudforget() {
  if (!V.delc) { V.delc = 1; return drawSheet(true); }
  clearTimeout(pushT);
  try { const st = await C.readSettings(); delete st.v2; await C.patchProfile({settings: st}); await C.signOut(); } catch (e) { V.delc = 0; drawSheet(true); return toast('That could not be done just now. Try again in a moment.'); }
  V.delc = 0; V.chat = null; closeAll(); render(); toast('Removed from your account. It stays in this browser until you reset it.');
 },
 rhour(h) { V.rh = +h; drawSheet(true); },
 async remindon() {
  if (V.rbusy) return; V.rbusy = true; V.rerr = ''; drawSheet(true);
  try {
   if (await Notification.requestPermission() !== 'granted') throw new Error('perm');
   const reg = await navigator.serviceWorker.register('/v2/sw.js', {scope: '/v2/'}); await navigator.serviceWorker.ready;
   const key = (await (await fetch('/api/v2/push')).json()).key; if (!key) throw new Error('key');
   let sub = await reg.pushManager.getSubscription();
   if (sub && RS && RS.key && RS.key !== key) { await sub.unsubscribe(); sub = null; }
   if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64u(key)});
   const hour = V.rh != null ? V.rh : (RS && RS.hour) || 8, r = await postPush({sub: sub.toJSON(), zone: zone(), hour, natal: natalOut()}); if (!r.ok) throw new Error('save');
   RS = {on: true, hour, endpoint: sub.endpoint, key, synced: ymd(new Date())}; keepR(); V.rh = null; toast('Your morning reminder is on, at ' + hour + ':00');
  } catch (e) { V.rerr = e && e.message === 'perm' ? 'Notifications are switched off for Kosmia on this device. Allow them in the settings, then try again.' : 'The reminder could not be set up just now. Try again in a moment.'; }
  V.rbusy = false; if (top() === 'remind') drawSheet(true);
 },
 async remindoff() {
  const ep = RS && RS.endpoint; RS = null; keepR(); V.rh = null; drawSheet(true); toast('The reminder is off');
  try { if (ep) await postPush({off: true, endpoint: ep}); const reg = await navigator.serviceWorker.getRegistration('/v2/'), sub = reg && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) {}
 },
 async remindtest() { try { const r = await postPush({test: true, endpoint: RS.endpoint}); if (!r.ok) throw 0; toast('Sent. It should arrive within a minute.'); } catch (e) { toast('It could not be sent just now.'); } },
 async invite() {
  const n = fv('iname', S.profile.name).replace(/[<>]/g, '').slice(0, 40); if (!n) return toast('Add your first name.');
  const link = location.origin + '/v2/#i=' + b64e(JSON.stringify({n, d: S.profile.birth.date})); let sent = false, copied = false;
  if (!S.profile.name) { S.profile.name = n; save(); }
  if (navigator.share) try { await navigator.share({title: 'Kosmia', text: n + ' invites you to compare your birth charts on Kosmia.', url: link}); sent = true; } catch (e) { if (e && e.name === 'AbortError') return; }
  if (!sent) try { await navigator.clipboard.writeText(link); copied = true; } catch (e) {}
  V.ilink = sent ? '' : link; V.icopied = copied; const f = V.f, g = gain('bond.invite'); drawSheet(true); V.f = f;
  toast(starNote(g, sent ? 'Invitation shared' : copied ? 'Link copied. Paste it in a message.' : 'Your link is ready below'));
 },
 acceptinv() {
  const v = S.inv; if (!v || !chart()) return; let i = S.people.findIndex(p => p.name === v.n && p.date === v.d);
  if (i < 0) { S.people.push({name: v.n, date: v.d, rel: 'Friend'}); i = S.people.length - 1; }
  S.inv = null; save(); const g = gain(bondId(S.people[i])); gain('sign.' + sgn(K.chart({date: v.d, unk: true, tz: 'UTC'}).pl[0].sign).toLowerCase());
  S.tab = 'Cosmos'; stack = ['people', 'person:' + i]; render(); if (g.stars.length) toast(starNote(g, v.n + ' added'));
 },
 declineinv() { S.inv = null; save(); closeAll(); },
 nextday() { S.off++; S.phase = 'morning'; V.dayC = null; save(); go('Today'); toast('Demonstration: it is now ' + say(now())); },
 realday() { S.off = 0; V.dayC = null; save(); go('Today'); toast('Back to the real date'); },
 confirmreset() { const uid = S.uid; S = INIT(); S.uid = uid; S.rz = Date.now(); J.reset(); cc.k = ''; cc.c = null; V = {f: {}, newStars: [], queue: [], jf: 'all', cf: 'all'}; save(); stack = []; begin(); toast('Your universe has been reset'); }
};
const redraw = () => { const f = V.f; drawSheet(true); V.f = f; };
async function auth(join) {
 if (V.abusy) return; const em = fv('em'), pw = V.f.pw || '';
 if (!/.+@.+\..+/.test(em) || pw.length < 6) { V.err = 'Add your email and a password of at least six characters.'; return redraw(); }
 V.abusy = true; V.err = ''; redraw();
 try { if (join) await C.signUp(em, pw, chart() && !isSample() ? sgn(pl('Sun').sign).toLowerCase() : ''); else await C.signIn(em, pw); if (!C.user) await new Promise(r => setTimeout(r, 400)); if (!C.user) throw new Error(join ? 'confirm' : 'invalid login'); V.f = {}; }
 catch (e) { V.err = authMsg(e); }
 V.abusy = false; if (top() === 'account') redraw();
}
/* the account came or went */
function onUser(u) {
 if (!u) { clearTimeout(pushT); render(); return; }
 adopt().then(() => { if (top() === 'account') drawSheet(true); toast('Signed in. Your universe is saved to your account.'); });
}
/* once a day, and when the chart changes, the reminder's copy of the sky is refreshed */
function syncRemind(force) {
 if (!(RS && RS.on) || !canPush() || (!force && RS.synced === ymd(new Date()))) return;
 navigator.serviceWorker.getRegistration('/v2/').then(reg => reg && reg.pushManager.getSubscription()).then(sub => { if (!sub) { RS = null; keepR(); return; } return postPush({sub: sub.toJSON(), zone: zone(), hour: RS.hour, natal: natalOut()}).then(r => { if (r.ok) { RS.endpoint = sub.endpoint; RS.synced = ymd(new Date()); keepR(); } }); }).catch(() => {});
}
function setIntention(x) { const d = TD(), was = d.intention; d.intention = x; save(); dayEntry('intention', 'Intention', x); const r = gain('day.' + ymd() + '.intention'); closeAll(); render(); toast(starNote(r, was ? 'Intention updated' : 'Intention saved')); flush(); }

app.addEventListener('click', e => {
 const el = e.target.closest('[data-a]'); if (!el || !el.dataset.a) return;
 if (el.tagName === 'INPUT' && el.type !== 'checkbox') return;
 const a = el.dataset.a, i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), f = ACT[k];
 if (f) f(i < 0 ? '' : a.slice(i + 1), el);
});
app.addEventListener('toggle', e => {
 const el = e.target; if (!el.open || !el.dataset || !el.dataset.d || J.has(el.dataset.d)) return;
 const g = gain(el.dataset.d); if (g.stars.length) toast(starNote(g, el.dataset.n || 'Read'));
}, true);
app.addEventListener('input', e => {
 const el = e.target; if (!el.dataset || !el.dataset.f) return; V.f[el.dataset.f] = el.value;
 if (el.dataset.live) { const q = el.value.toLowerCase(); app.querySelectorAll('#jlist .jentry').forEach(b => { b.hidden = !!q && !b.textContent.toLowerCase().includes(q); }); }
});
/* sideways on Today changes morning and evening; sideways on the sky changes constellation; a sheet or a place is pulled down */
app.addEventListener('touchstart', e => {
 const t = e.touches[0], sh = e.target.closest('.sheet');
 if (sh) { if (sh.scrollTop <= 0 && !sh.classList.contains('full') && !e.target.closest('textarea,input,.famrow')) swipe = {k: 'sheet', x: t.clientX, y: t.clientY}; return; }
 const pn = e.target.closest('.panel'); if (!pn) return;
 swipe = {k: e.target.closest('.hero') ? 'phase' : e.target.closest('#jhero') ? 'con' : 'panel', x: t.clientX, y: t.clientY, top: pn.scrollTop <= 0 && !e.target.closest('.famrow,.wheel')};
}, {passive: true});
app.addEventListener('touchend', e => {
 if (!swipe) return; const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, k = swipe.k, top = swipe.top; swipe = null;
 if (k === 'sheet') { if (dy > 90 && Math.abs(dx) < 60) close(); return; }
 if (top && dy > 90 && Math.abs(dx) < 60) return ACT.home();   // a place is pulled down, back to the landscape
 if (k === 'panel') return;
 if (Math.abs(dx) < 55 || Math.abs(dy) > Math.abs(dx)) return;
 if (k === 'phase') ACT.phase(dx < 0 ? 'evening' : 'morning'); else ACT.con(dx < 0 ? 1 : -1);
}, {passive: true});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (stack.length) { if (stack[0] !== 'welcome') close(); } else ACT.home(); });

/* ---------- the horoscope: a sign, a period, an area of life ----------
   The general text is made here from the real sky of the period (/forecast.js). A signed-in reader gets the one
   Kosmia's writer wrote for the sign (/api/horoscope, written once for everyone of that sign and kept for the period). */
const HSIGN = K.SIGN_NAMES.map(s => s.toLowerCase());
const HPER = [['daily', 'Today'], ['weekly', 'Week'], ['monthly', 'Month'], ['yearly', 'Year']];
const HCAT = [['overview', 'Overview'], ['love', 'Love'], ['family', 'Family'], ['health', 'Wellbeing'], ['career', 'Work'], ['money', 'Money']];
const HKEY = 'kosmia-v3-horoscope';
const HZ = (() => { try { return JSON.parse(localStorage.getItem(HKEY)) || {}; } catch (e) { return {}; } })(), hAsk = {};
const ownSign = () => chart() ? pl('Sun').sign : null;
const hsign = () => V.hs != null ? V.hs : ownSign() != null ? ownSign() : 0;
const hday = (s, o) => new Date(s + 'T12:00').toLocaleDateString('en-GB', o || {day: 'numeric', month: 'long'});
const hhead = (p, per) => p === 'daily' ? hday(per.start, {weekday: 'long', day: 'numeric', month: 'long'}) : p === 'weekly' ? hday(per.start) + ' – ' + hday(per.end) : p === 'monthly' ? hday(per.start, {month: 'long', year: 'numeric'}) : 'The year ' + per.start.slice(0, 4);
function horo(si, cat, period) {
 const tz = zone(), per = K.period(period, tz, now()), id = `${period}/${per.key}/${HSIGN[si]}/${cat}`;
 const h = Object.assign({id, per}, window.KosmiaForecast.write(K, HSIGN[si], cat, period, per, tz)), w = HZ[id];
 if (w && w.body) return Object.assign(h, w, {ai: true});
 if (!signed() || !C.horoscope || S.off) return h;   // the server only writes for the real date
 if (!hAsk[id]) {
  hAsk[id] = 1;
  const done = ok => { hAsk[id] = ok ? 3 : 2; if (top() === 'horoscope') drawSheet(true); };
  C.horoscope(HSIGN[si], cat, period, per.key).then(r => {
   if (!r || !r.body) return done(false);
   HZ[id] = {body: String(r.body), focus: String(r.focus || h.focus), reflection: String(r.reflection || h.reflection)};
   Object.keys(HZ).slice(0, -60).forEach(k => delete HZ[k]);
   try { localStorage.setItem(HKEY, JSON.stringify(HZ)); } catch (e) {}
   done(true);
  }).catch(() => done(false));
 }
 h.wait = hAsk[id] === 1;
 return h;
}
SH.horoscope = () => {
 const si = hsign(), own = ownSign(), mine = si === own, period = V.hp || 'daily', cat = V.hc || 'overview', h = horo(si, cat, period);
 const seg = (l, cur, a) => l.map(([k, n]) => `<button data-a="${a}:${k}" class="${k === cur ? 'selected' : ''}" aria-pressed="${k === cur}">${n}</button>`).join('');
 return {h: sheet(sgn(si), `<div class="medallion">${SG[si]}</div>
 <div class="time-switch hper" role="group" aria-label="Period">${seg(HPER, period, 'hper')}</div>
 <div class="chips hcat" role="group" aria-label="Area of life">${HCAT.map(([k, n]) => `<button class="chip ${k === cat ? 'sel' : ''}" data-a="hcat:${k}" aria-pressed="${k === cat}">${n}</button>`).join('')}</div>
 <h3>${hhead(period, h.per)}</h3>
 ${h.wait ? '<p class="src" role="status">Kosmia is writing this horoscope…</p>' : `${paras(h.body)}${src('To keep in mind', esc(h.focus))}<h3>A question to carry</h3><p>${esc(h.reflection)}</p>`}
 <details${own == null ? ' open' : ''}><summary>Read another sign<small>${mine ? 'A partner, a friend, your Rising sign' : 'You are reading ' + sgn(si)}</small></summary><div class="signs">${SG.map((g, i) => `<button data-a="hsign:${i}" class="${i === si ? 'sel' : ''}" aria-pressed="${i === si}" aria-label="${sgn(i)}${i === own ? ', your sign' : ''}"><i>${g}</i>${sgn(i).slice(0, 3)}</button>`).join('')}</div></details>
 ${mine || own == null ? '' : secondary('Back to ' + sgn(own) + ', my sign', 'hsign:' + own)}
 ${h.ai || !C || signed() ? '' : secondary('Sign in for the written horoscope', 'push:account')}
 ${notice((h.ai ? 'Written by Kosmia’s AI writer from the real sky of this period, for everyone born under ' : 'A general text from the real sky of this period, for everyone born under ') + sgn(si) + '. The card on the home screen is the one read from your whole chart. Symbolic reflection, not a prediction.')}`,
 'Horoscope · ' + (mine ? (isSample() ? 'sample chart' : 'your Sun sign') : own == null ? 'choose a sign' : 'another sign'))};
};

/* ---------- the profile: who you are here, and everything you can set ---------- */
SH.profile = () => {
 const c = chart(), p = S.profile, n = p && p.name ? String(p.name).trim() : '', ri = c && c.ang ? rising() : null;
 const lights = c ? ['Sun in ' + sgn(pl('Sun').sign), 'Moon in ' + moonTxt(c)].concat(ri != null ? ['Rising in ' + sgn(ri)] : []).join(' · ') : '';
 const born = p ? (isSample() ? 'Sample chart · add your own' : [n, hday(p.birth.date, {day: 'numeric', month: 'long', year: 'numeric'}), p.birth.place].filter(Boolean).map(esc).join(' · ')) : 'Not yet added';
 return {h: sheet(n ? esc(n) : 'Your profile', `${c ? `<div class="medallion">${SG[pl('Sun').sign]}</div><p class="mylights">${lights}</p>` : ''}
 <div class="rows">${C ? act('My account', signed() ? 'Signed in · ' + esc(C.user.email || '') : 'Sign in or create an account', '◉', 'push:account', signed()) : ''}${act('My details', born, '☉', 'push:birth')}${act('Morning reminder', RS && RS.on ? 'On, at ' + RS.hour + ':00' : 'Off · one quiet line about your day', '☼', 'push:remind', !!(RS && RS.on))}${act('Subscription', 'You are on Free · see Kosmia+', '✧', 'push:premium')}${act('About Kosmia', 'How your texts are made, and your privacy', '❋', 'push:info')}</div>`, 'Profile and settings')};
};
/* the subscription page: the plan you are on, what each level holds, and the two ways to pay when payment opens */
SH.premium = () => ({h: sheet('Subscription', `${src('Your plan', 'Free. Nothing is charged, and nothing will be without your clear agreement.')}
 <h3>Free</h3><ul class="inc">${T.PREMIUM.free.concat(['Your sign’s horoscope for the day, week, month and year']).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
 <h3>Kosmia+ adds</h3><ul class="inc">${T.PREMIUM.plus.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
 <div class="plans"><div class="plan best"><i>Best value</i><b>Yearly</b><strong>$49.99</strong><small>$4.17 a month</small><small>7 days free</small></div><div class="plan"><b>Monthly</b><strong>$9.99</strong><small>a month</small><small>Cancel anytime</small></div></div>
 <button class="primary" disabled>Kosmia+ opens soon</button>
 <p class="whisper">${esc(T.PREMIUM.never)}</p>${notice('Payment is not switched on yet, so nothing can be bought here today.')}`, 'Free and Kosmia+')});
Object.assign(ACT, {
 horoscope() { V.hs = null; open('horoscope'); },
 hper(p) { V.hp = p; drawSheet(true); },
 hcat(c) { V.hc = c; drawSheet(true); },
 hsign(i) { V.hs = +i; drawSheet(true); const s = app.querySelector('.sheet'); if (s) s.scrollTop = 0; }
});

function begin() {
 S.tab = '';   // Kosmia always opens on the landscape
 if (!S.phase || !S.days[ymd()]) { const h = now().getHours(); S.phase = h >= 18 || h < 4 ? 'evening' : 'morning'; }
 if (!window.Astronomy) { app.innerHTML = '<div class="body" style="margin:auto;text-align:center"><h2 style="font-weight:400">The sky could not be loaded</h2><p>Check your connection and open Kosmia again.</p></div>'; return; }
 render();
 if (!chart()) { V.ob = 0; stack = ['welcome']; drawSheet(); } else if (S.inv) open('invited');
}
window.KV = {get S() { return S; }, J, day, chart, open, go, ACT, P, written, now};
readInvite(); begin();
if (C) { C.onAuth(onUser); C.init().then(u => { if (u) adopt().then(() => ensureDay()); }).catch(() => {}); }
syncRemind();
addEventListener('pagehide', () => { if (signed() && pushT) pushCloud(); });
})();
