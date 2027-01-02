/* ---------- the windows, each with its own way of being used ----------
   Three kinds. Immersive (a planet, the Moon, the cosmic card, the collection) carry the artwork and the motion.
   Personal (horoscope, relationships) balance the two. Functional (profile, journal, calendar, Kassandra) are quiet.
   Everything the app calculated, said or could do before is still here; only how it is met has changed. */
const bare = s => String(s || '').replace(/\uFE0E/g, '').trim();
const img = n => `<img class="pic" src="a/i/${n}.webp" alt="" draggable="false">`;
const signPic = i => img(K.SIGN_NAMES[i].toLowerCase()), sunOf = date => K.chart({date, unk: true, tz: 'UTC'});
const win = (title, body, eyebrow, o) => { o = o || {}; return `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}<header class="wh ${o.cls || ''}">${o.pic ? (o.picA ? `<button class="em" data-a="${o.picA}" aria-label="${o.picL}">${o.pic}</button>` : `<span class="em">${o.pic}</span>`) : ''}<div><div class="eyebrow">${eyebrow}</div><h2>${title}</h2>${o.sub ? `<div class="wsub">${o.sub}</div>` : ''}</div></header>${body}`; };
const tabs = (l, cur, a, cls, label) => `<div class="tabs ${cls || ''}" role="group" aria-label="${label || ''}">${l.map(([k, n]) => `<button data-a="${a}:${k}" class="${k === cur ? 'selected' : ''}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;
const link = (label, a, sub) => `<button class="goto" data-a="${a}"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><i>›</i></button>`;
/* the first sentence is the one to remember; the rest reads quieter */
function leadOf(t) { t = String(t || '').trim(); const m = /^[\s\S]*?[.!?]["”’]?(?=\s|$)/.exec(t), a = m ? m[0] : t; return `<p class="lead">${esc(a)}</p>${t.length > a.length ? paras(t.slice(a.length).trim()) : ''}`; }
const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
const MOUNT = {};

/* a finger going sideways; up and down stays the page's own scroll */
function pan(el, o) {
 let id = null, x0 = 0, y0 = 0, live = false, lx = 0, lt = 0, v = 0;
 el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('input,textarea')) return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; lt = e.timeStamp; live = false; v = 0; });
 el.addEventListener('pointermove', e => {
  if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0;
  if (!live) { if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return; if (Math.abs(dy) > Math.abs(dx)) { id = null; return; } live = true; try { el.setPointerCapture(id); } catch (x) {} if (o.start) o.start(); }
  const dt = e.timeStamp - lt; if (dt > 0) v = .6 * v + .4 * (e.clientX - lx) / dt; lx = e.clientX; lt = e.timeStamp; o.move(dx);
 });
 const end = e => { if (e.pointerId !== id) return; id = null; if (!live) return; live = false; const stop = c => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener('click', stop, {capture: true, once: true}); setTimeout(() => el.removeEventListener('click', stop, true), 60); o.end(lx - x0, v); };
 el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
/* a page that follows the finger, and gives way to the next one */
function leaf(el, step) {
 if (!el) return; pan(el, {
  start() { el.style.transition = 'none'; el.style.animation = 'none'; }, move(dx) { el.style.transform = `translateX(${dx * .8}px)`; el.style.opacity = Math.max(.25, 1 - Math.abs(dx) / 420); },
  end(dx, v) { const d = dx < -54 || v < -.45 ? 1 : dx > 54 || v > .45 ? -1 : 0; el.style.transition = 'transform .18s ease-in,opacity .18s'; if (!d || !step(d, true)) { el.style.transform = ''; el.style.opacity = ''; return; } el.style.transform = `translateX(${-d * 60}px)`; el.style.opacity = 0; setTimeout(() => { V.slide = d; step(d); V.slide = 0; }, RM ? 0 : 150); }
 });
}
const slideIn = () => V.slide ? (V.slide > 0 ? ' in-r' : ' in-l') : '';
function glide(from, to, ms, draw, done) { if (RM || from === to) { draw(to); return done && done(); } const t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3); draw(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0); }
const become = m => { stack[stack.length - 1] = m; drawSheet(true); };

/* ---------- 1 · horoscope (personal): the reading first; a sideways move changes the area of life ---------- */
SH.horoscope = () => {
 const si = hsign(), own = ownSign(), mine = si === own, period = V.hp || 'daily', cat = V.hc || 'overview', h = horo(si, cat, period), ci = HCAT.findIndex(x => x[0] === cat), nx = HCAT[(ci + 1) % HCAT.length];
 return {h: win(sgn(si), `${tabs(HPER, period, 'hper', 'hper', 'Period')}
 <div class="ribbon hcat" role="group" aria-label="Area of life">${HCAT.map(([k, n]) => `<button class="${k === cat ? 'sel' : ''}" data-a="hcat:${k}" aria-pressed="${k === cat}">${n}</button>`).join('')}</div>
 <div class="hpage${slideIn()}">${h.wait ? '<p class="src writing" role="status">Kosmia is writing this horoscope…</p>' : `${leadOf(h.body)}<div class="focus"><small>To keep in mind</small><b>${esc(h.focus)}</b></div><div class="ask"><small>A question to carry</small><p>${esc(h.reflection)}</p><button class="text-action" data-a="push:write:note">Write about it ›</button></div>`}</div>
 <div class="turn"><span class="pips">${HCAT.map((x, i) => `<i class="${i === ci ? 'on' : ''}"></i>`).join('')}</span><button data-a="hcat:${nx[0]}">${nx[1]} ›</button></div>
 <details class="signbox"${own == null || V.hs != null && !mine ? ' open' : ''}><summary>Read another sign<small>${mine ? 'A partner, a friend, your Rising sign' : 'You are reading ' + sgn(si)}</small></summary><div class="signs">${SG.map((g, i) => `<button data-a="hsign:${i}" class="${i === si ? 'sel' : ''}" aria-pressed="${i === si}" aria-label="${sgn(i)}${i === own ? ', your sign' : ''}"><i>${g}</i>${sgn(i).slice(0, 3)}</button>`).join('')}</div></details>
 ${mine || own == null ? '' : secondary('Back to ' + sgn(own) + ', my sign', 'hsign:' + own)}
 ${h.ai || !C || signed() ? '' : secondary('Sign in for the written horoscope', 'push:account')}
 ${notice((h.ai ? 'Written by Kosmia’s AI writer from the real sky of this period, for everyone born under ' : 'A general text from the real sky of this period, for everyone born under ') + sgn(si) + '. The card on the home screen is the one read from your whole chart. Symbolic reflection, not a prediction.')}`,
 'Horoscope · ' + (mine ? (isSample() ? 'sample chart' : 'your Sun sign') : own == null ? 'choose a sign' : 'another sign'), {pic: signPic(si), picA: 'hsigns', picL: 'Read another sign', sub: hhead(period, h.per), cls: 'big'})};
};
MOUNT.horoscope = sh => {
 const r = sh.querySelector('.hcat'), s = r.querySelector('.sel'); r.scrollLeft = s.offsetLeft - r.clientWidth / 2 + s.offsetWidth / 2;
 leaf(sh.querySelector('.hpage'), (d, ask) => { const i = HCAT.findIndex(x => x[0] === (V.hc || 'overview')) + d; if (i < 0 || i >= HCAT.length) return false; if (!ask) ACT.hcat(HCAT[i][0]); return true; });
};

/* ---------- 2 · profile (functional): the three signs, then a plain list ---------- */
SH.profile = () => {
 const c = chart(), p = S.profile, n = p && p.name ? String(p.name).trim() : '', ri = c && c.ang ? rising() : null;
 const born = p ? (isSample() ? 'Sample chart · add your own' : [hday(p.birth.date, {day: 'numeric', month: 'long', year: 'numeric'}), p.birth.place].filter(Boolean).map(esc).join(' · ')) : 'Not yet added';
 const li = (k, i, name, a, sub) => `<button data-a="${a}"><span>${i == null ? img('rising') : signPic(i)}</span><small>${k}</small><b>${name}</b><i>${sub}</i></button>`;
 return {h: win(n ? esc(n) : 'Your profile', `${c ? `<div class="trio">${li('Sun', pl('Sun').sign, sgn(pl('Sun').sign), 'push:planet:Sun', 'Who you are')}${li('Moon', c.moonRange ? c.moonRange[0] : pl('Moon').sign, moonTxt(c), 'push:planet:Moon', 'What you need')}${li('Rising', ri, ri != null ? sgn(ri) : 'Add time', 'push:rising', 'How you arrive')}</div>` : primary('Add my birth details', 'push:birth')}
 <div class="rows settings">${C ? act('My account', signed() ? 'Signed in · ' + esc(C.user.email || '') : 'Sign in or create an account', '◉', 'push:account') : ''}${act('My details', born, '☉', 'push:birth')}${act('Morning reminder', RS && RS.on ? 'On, at ' + RS.hour + ':00' : 'Off', '☼', 'push:remind')}${act('Subscription', 'Free · see Kosmia+', '✧', 'push:premium')}${act('About Kosmia', 'Your texts and your privacy', '❋', 'push:info')}</div>`, 'Profile and settings', {pic: img('mirror')})};
};

/* ---------- 3 · Kassandra (functional): a conversation ---------- */
SH.kassandra = ctx => {
 ctx = ctx || ''; const k = kContext(ctx), n = S.kq[ymd()] || 0, who = ctx.startsWith('person.') && S.people[+ctx.slice(7)], can = canWrite();
 if (who) k.t = 'You and ' + who.name; else if (ctx.startsWith('entry.')) k.t = 'About this entry';
 if (V.chatCtx !== ctx || !V.chat || V.chatCan !== can) { V.chatCtx = ctx; V.chatCan = can; V.chat = []; }
 const chat = V.chat, asked = chat.filter(m => m.role === 'user').map(m => m.content), c0 = kContext('');
 const talk = chat.map(m => m.role === 'user' ? `<p class="kq">${esc(m.content)}</p>` : `<div class="ka">${m.parts.map(p => src(p.label || KLAB[p.from] || 'Tradition', esc(p.text))).join('')}</div>`).join('');
 const sug = can ? (chat.length ? [] : starters(ctx, k).map((x, i) => [x, 'kstart:' + i])) : k.qs.map((x, i) => [x, `kask:${ctx}:${i}`]).concat(ctx ? c0.qs.map((x, i) => [x, `kask::${i}`]) : []).filter(x => !asked.includes(x[0]));
 return {h: `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}<header class="kh ${chat.length ? 'small' : ''}"><span class="eye">${img('kassandra')}</span><div><h2>Kassandra</h2><div class="eyebrow">Your celestial guide</div></div></header>
 <div class="thread"><div class="ka first"><p>${k.t ? esc(k.t) + ': what' : 'What'} would you like to explore?</p></div>${talk}${V.kbusy ? `<div class="ka typing" role="status" aria-label="Kassandra is looking at your chart"><i></i><i></i><i></i></div>` : ''}</div>
 ${V.kbusy || !sug.length ? '' : `<div class="sugs">${sug.slice(0, 4).map(x => `<button data-a="${x[1]}">${esc(x[0])}</button>`).join('')}</div>`}
 ${chat.some(m => m.role === 'assistant') && !V.kbusy ? `<div class="kmore"><button class="text-action" data-a="kkeep">Keep this in my journal</button><button class="text-action" data-a="push:write:note">Reflect in writing</button></div>` : ''}
 ${notice(can ? 'Kassandra’s answers are written by an AI from your calculated chart and what you have told Kosmia. She says where each part comes from, she does not predict, and she can be wrong. ' + n + ' asked today.' : `Here Kassandra answers from a short list, from your chart and from tradition; nothing is sent anywhere. ${C && !signed() ? 'With an account she answers your own questions. ' : ''}${n} asked today.`)}
 <div class="kbar">${can ? `<textarea data-f="kq" rows="1" aria-label="Your question for Kassandra" placeholder="${chat.length ? 'Ask more…' : 'Ask in your own words…'}" maxlength="600">${esc(V.f.kq || '')}</textarea><button class="send" data-a="ksend" aria-label="${V.kbusy ? 'One moment' : 'Ask Kassandra'}">↑</button>` : C && !signed() ? '<button class="ksign" data-a="push:account">Sign in to ask in your own words <i>›</i></button>' : ''}</div>`};
};
MOUNT.kassandra = sh => { const t = sh.querySelector('.kbar textarea'); if (!t) return; const fit = () => { t.style.height = 'auto'; t.style.height = Math.min(116, t.scrollHeight) + 'px'; }; fit(); t.addEventListener('input', fit); t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(hover:hover)').matches) { e.preventDefault(); ACT.ksend(); } }); };

/* ---------- 4 · celestial discovery (immersive): the planets on a ring you turn ---------- */
const ORBIT = ['Sun'].concat(RING);
SH.planet = n => {
 const c = chart(), p = pl(n), P = X.PLANET[n], s = X.SIGN[p.sign], has = J.has(pid(n)), ch = chOf(n), q = ch && nextQ(ch.id), i = ORBIT.indexOf(n), t = V.pt || 'meaning', a = ORBIT[(i + 9) % 10], b = ORBIT[(i + 1) % 10];
 const unsure = n === 'Moon' && c.moonRange, moonOut = x => c.moonRange && (x.a.a.n === 'Moon' || x.a.b.n === 'Moon');
 const asp = c.asp.map((a, i) => ({a, i})).filter(x => (x.a.a.n === n || x.a.b.n === n) && K.PLANETS.includes(x.a.a.n) && K.PLANETS.includes(x.a.b.n) && !moonOut(x)).slice(0, 4);
 const fact = (l, v) => `<div><small>${l}</small><b>${v}</b></div>`;
 const pane = t === 'meaning' ? `<p class="lead">${The(n)} is traditionally linked with ${P[0]}: ${P[1]}.</p>${unsure ? `<p>The Moon changed sign on the day you were born: it is in ${moonTxt(c)}. The time of birth would settle it.</p>` : `<p>In ${sgn(p.sign)}, tradition says it works ${s.how}.</p><div class="facts two">${fact('The invitation', cap(s.to))}${fact('The gift', cap(s.gift))}</div>`}`
  : t === 'chart' ? (unsure ? `<p>The Moon changed sign on the day you were born: it is in ${moonTxt(c)}. The time of birth would settle it.</p>` : `<div class="facts">${fact('Position', `${Math.floor(p.deg)}° ${sgn(p.sign)}`)}${p.house ? fact('House', `${ord(p.house)} · ${X.HOUSE[p.house - 1]}`) : ''}${fact('Motion', p.retro ? 'Retrograde at your birth' : 'Direct at your birth')}</div>${p.house ? `<p>The ${ord(p.house)} house is the part of life traditionally called ${X.HOUSE[p.house - 1]}. A planet there is said to show itself most in that area.</p>` : c.ang ? '' : '<p>Houses need the time and place of birth.</p>'}`) + `<p class="src">${CALC()}</p>`
  : `${asp.length ? `<div class="rows">${asp.map(x => act(`${x.a.a.n} ${X.ASPECT[x.a.n][0]} ${x.a.b.n}`, `${cap(x.a.n)} · ${x.a.orb.toFixed(1)}° from exact`, '△', 'push:aspect:' + x.i, J.has(aspId(x.a)))).join('')}</div>` : '<p>No close aspect to your other planets.</p>'}<div class="rows">${act('The full reading of this placement', 'Every aspect and house, in depth', '✧', 'push:premium', false, 'Kosmia+')}</div>`;
 return {h: `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}
 <div class="orbit" aria-label="Turn the ring to meet another planet"><svg viewBox="0 0 360 210" aria-hidden="true"><ellipse cx="180" cy="92" rx="152" ry="40"/><ellipse class="o2" cx="180" cy="92" rx="168" ry="52"/></svg>${ORBIT.map((o, k) => `<button class="orb" data-o="${k}" tabindex="${k === i ? 0 : -1}" aria-label="${o}">${img(o.toLowerCase())}</button>`).join('')}<button class="side l" data-o="${(i + 9) % 10}">‹ ${a}</button><button class="side r" data-o="${(i + 1) % 10}">${b} ›</button></div>
 <header class="wc"><div class="eyebrow">Celestial discovery</div><h2>${unsure ? 'Your Moon' : `${n} in ${sgn(p.sign)}`}</h2></header>
 ${tabs([['meaning', 'Meaning'], ['chart', 'In your chart'], ['talks', 'Aspects']], t, 'ptab', '', 'What to read')}<div class="pane">${pane}</div>
 ${q ? `<button class="invite" data-a="push:question:${q}"><small>For your Soul Portrait · optional</small>${esc(qOf(q).text)}<i>›</i></button>` : ''}
 ${primary(has ? 'In your collection · close' : 'Collect celestial card', has ? 'close' : 'collect:' + n)}${link('Ask Kassandra about your ' + n, 'push:kassandra:planet.' + n)}${notice('The placement is calculated; the interpretation is traditional symbolism, for reflection.')}`};
};
MOUNT.planet = MOUNT.ccard = sh => {
 const o = sh.querySelector('.orbit'); if (!o) return MOUNT.card(sh); const B = [...o.querySelectorAll('.orb')], here = ORBIT.findIndex((n, k) => B[k].tabIndex === 0); let rot = -here * 36, r0 = 0, gen = 0;
 const w = () => Math.min(168, o.clientWidth / 2 - 14);
 const draw = r => { rot = r; B.forEach((b, k) => { const t = (k * 36 + r) * Math.PI / 180, z = Math.cos(t), f = (z + 1) / 2, sc = .17 + .83 * Math.pow(f, 7.5); b.style.transform = `translate(-50%,-50%) translate(${(Math.sin(t) * w()).toFixed(1)}px,${(z * 40 - 6 + 6 * f).toFixed(1)}px) scale(${sc.toFixed(3)})`; b.style.zIndex = Math.round(f * 20); b.style.opacity = (.34 + .66 * Math.pow(f, 1.4)).toFixed(2); }); };
 const settle = (to, v) => { const g = ++gen; glide(rot, to, 380, r => { if (g === gen) draw(r); }, () => { if (g !== gen) return; const k = ((Math.round(-to / 36) % 10) + 10) % 10; if (k !== here) { vib(); V.fade = 1; become('planet:' + ORBIT[k]); V.fade = 0; } }); };
 draw(rot);
 pan(o, {start() { gen++; r0 = rot; o.classList.add('held'); }, move(dx) { draw(r0 + dx * .34); }, end(dx, v) { o.classList.remove('held'); settle(Math.round((rot + v * 18) / 36) * 36); }});
 o.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; let d = +b.dataset.o * -36 - rot; d = ((d % 360) + 540) % 360 - 180; if (d) settle(rot + d); });
};

/* ---------- 5 · the cosmic card (immersive): a card that turns in the hand ---------- */
const fcard = o => `<div class="stagec"><div class="fcard ${V.turned === top() ? 'open' : ''} ${o.cls || ''}" data-a="fturn" role="button" tabindex="0" aria-label="${o.label}"><div class="fin"><div class="ff" style="background-image:url(a/c/${o.ground}.webp)"><small>${o.small}</small><span class="fp ${o.pcls || ''}">${o.pic}</span><div class="fn"><h2>${o.title}</h2>${o.line ? `<p>${o.line}</p>` : ''}</div><i class="shine"></i></div><div class="fb"><div class="fbin">${o.back}</div></div></div></div><div class="fhint" aria-hidden="true">Tap or swipe to turn</div></div>`;
MOUNT.card = sh => {
 const f = sh.querySelector('.fcard'); if (!f) return; const fin = f.firstElementChild; f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ACT.fturn(); } });
 pan(f, {start() { fin.style.transition = 'none'; }, move(dx) { const k = Math.max(-80, Math.min(80, dx * .5)); fin.style.transform = `rotateY(${(f.classList.contains('open') ? 180 : 0) + k}deg)`; }, end(dx, v) { fin.style.transition = ''; fin.style.transform = ''; if (Math.abs(dx) > 54 || Math.abs(v) > .45) ACT.fturn(); }});
};
SH.reveal = () => {
 const D = day(), p = P(), d = TD(), kept = J.has('whisper.kept.' + ymd()), w = !!written(), n = bare(D.glyph), pic = PLANET_PIC[n] || SIGN_PIC[n] || 'star';
 return {h: `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}<div class="eyebrow mid">Your cosmic card · ${say(now(), {day: 'numeric', month: 'long'})}</div>
 ${fcard({ground: 'planets', pic: img(pic), small: esc(p.word), title: esc(p.title), line: w || p.line ? esc(p.line || '') : '', label: 'Your card for today: ' + esc(p.title) + '. Turn it', back: `<small>In the sky today</small><p class="why">${esc(D.why)}</p>${paras(p.body)}<p class="src">${esc(D.detail)}</p>`})}
 <div class="whisperline"><p>${esc(p.whisper)}</p><button data-a="${kept ? 'push:ccard:wisdom:' + ymd() : 'keepwhisper'}" class="${kept ? 'on' : ''}" aria-label="${kept ? 'Whisper kept in your collection' : 'Keep this Whisper'}">${kept ? '✦ Kept' : '✧ Keep'}</button></div>
 <div class="ask"><small>A question to carry</small><p>${esc(p.ask)}</p></div>
 ${d.intention ? '' : primary('Choose an intention', 'swap:intention')}${link('Ask Kassandra about today', 'push:kassandra:today')}${w || !C || signed() ? '' : link('Sign in for words written for my chart', 'push:account')}<button class="goto" data-a="push:premium"><span>The full reading, by area of life<small>Love, work and wellbeing, with every transit</small></span><em class="tag">Kosmia+</em></button>
 ${notice(CALC() + (w ? 'The sky is real, and the words were written for your chart by Kosmia’s AI writer. Symbolic reflection, not a prediction.' : 'The sky is real; the words are a general text for this kind of sky. Symbolic reflection, not a prediction.'))}`};
};
MOUNT.reveal = MOUNT.card;

/* ---------- 6 · the lunar journey (immersive): one cycle of the Moon under the finger ---------- */
function moonRound() {   // the nine moments of this cycle, from New Moon to New Moon
 const key = ymd(); if (V.mr && V.mr.key === key) return V.mr; const C = cycle(), d = [], t0 = +C.st[0].date, end = K.lunarPhases(new Date(t0 + 26 * DAYMS), new Date(t0 + 32 * DAYMS)).find(e => e.k === 'new_moon'), t1 = end ? +end.date : t0 + 29.53 * DAYMS;
 for (let i = 0; i < 9; i++) { if (i === 8) d[i] = new Date(t1); else if (i % 2 === 0) d[i] = C.st[i / 2].date; else { let a = t0, b = t1; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; let g = K.moon(new Date(m)).ang; if (m - t0 < DAYMS && g > 300) g = 0; if (t1 - m < DAYMS && g < 60) g = 360; if (g < i * 45) a = m; else b = m; } d[i] = new Date(a); } }
 const g = K.moon(now()).ang, near1 = t1 - now() < 3 * DAYMS && g > 337.5; return V.mr = {key, C, d, cur: near1 ? 8 : Math.round(g / 45) % 8};
}
function drawMoon(cv, im, ang) {
 const w = cv.width, x = cv.getContext('2d'), r = w / 2 - 2; x.clearRect(0, 0, w, w); if (im.complete && im.naturalWidth) x.drawImage(im, 0, 0, w, w); x.save(); x.beginPath(); x.arc(w / 2, w / 2, r, 0, 7); x.clip();
 const wax = ang <= 180; x.fillStyle = 'rgba(13,22,46,.2)'; for (let s = -5; s <= 5; s++) { const k = Math.cos((ang + s * 1.5) * Math.PI / 180); x.beginPath(); for (let i = 0; i <= 48; i++) { const y = -r + 2 * r * i / 48, c = Math.sqrt(Math.max(0, r * r - y * y)); x.lineTo(w / 2 + (wax ? k * c : -k * c), w / 2 + y); } x.lineTo(w / 2 + (wax ? -w : w), w); x.lineTo(w / 2 + (wax ? -w : w), 0); x.fill(); } x.restore();
}
const agoTxt = d => { const n = Math.round((new Date(ymd(d) + 'T12:00') - new Date(ymd() + 'T12:00')) / DAYMS); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? 'In ' + n + ' days' : -n + ' days ago'; };
function moonWindow(stop) {
 const R = moonRound(), m = K.moon(now()), cur = stop === R.cur, i = stop % 8, p = T.PHASE[i], at = cur ? now() : R.d[stop], mm = cur ? m : K.moon(at), st = stop % 2 === 0 && stop < 8 ? R.C.st[stop / 2] : null, mine = S.lunar[R.C.id] || {}, open = st && R.C.st.indexOf(st) <= R.C.cur;
 const inSky = J.has('moon.sign.' + sgn(m.sign).toLowerCase()), has = J.has('moon.phase.' + i) && (!cur || inSky);
 V.ms = stop;
 return {h: `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}<div class="eyebrow mid">Your lunar journey</div>
 <div class="moonstage" aria-label="Swipe to move through the cycle"><canvas width="380" height="380" aria-hidden="true"></canvas></div>
 <div class="mrail">${R.d.map((d, k) => `<button class="${k === stop ? 'sel' : ''} ${k === R.cur ? 'now' : ''}" data-a="mstop:${k}" aria-label="${T.PHASE[k % 8][0]}, ${say(d, {day: 'numeric', month: 'long'})}${k === R.cur ? ', now' : ''}">${moonSvg((k % 8) * 45 || 1, 24)}</button>`).join('')}</div>
 <header class="wc"><h2 id="mname">${p[0]}</h2><div class="wsub" id="mdate">${cur ? `Tonight · ${Math.round(m.ill * 100)}% lit · in ${sgn(m.sign)}` : `${agoTxt(at)} · ${say(at, {day: 'numeric', month: 'long'})} · in ${sgn(mm.sign)}`}</div></header>
 <div class="pane"><p class="lead">${esc(stop === 8 ? 'The next cycle begins. ' + p[1] : p[1])}</p>${cur ? `<p>In ${sgn(m.sign)}, tradition says the mood turns ${X.SIGN[m.sign].how}.</p>` : ''}
 ${st ? `<div class="invite ${open ? '' : 'later'}"><small>${s0(st.inv)}</small>${esc(st.q)}${mine[st.key] ? `<p class="mine">${esc(mine[st.key])}</p>` : ''}${open ? `<button class="text-action" data-a="push:lunarw:${st.key}">${mine[st.key] ? 'Edit what I wrote' : 'Write a sentence'} ›</button>` : `<em>Opens on ${say(st.date, {day: 'numeric', month: 'long'})}</em>`}</div>` : ''}</div>
 ${cur ? primary(has ? 'In your collection · close' : J.has('moon.phase.' + i) ? 'Collect the Moon in ' + sgn(m.sign) : 'Collect this Moon', has ? 'close' : 'collectmoon:' + i) : `<p class="src mid">${J.has('moon.phase.' + i) ? 'This Moon is in your collection.' : 'This card can be found when the Moon reaches this phase.'}</p>${secondary('Return to tonight', 'mstop:' + R.cur)}`}
 ${notice('The dates and phases are calculated. The invitations are a traditional way of using the cycle; nothing here claims the Moon decides how you feel.')}`};
}
const s0 = t => esc(t);
SH.lunar = () => moonWindow(V.ms != null && V.msT === 'lunar' ? V.ms : moonRound().cur);
SH.moonphase = i => { const R = moonRound(); return moonWindow(V.ms != null && V.msT === 'moonphase:' + i ? V.ms : +i === R.cur % 8 ? R.cur : +i); };
MOUNT.lunar = MOUNT.moonphase = sh => {
 V.msT = top(); const s = sh.querySelector('.moonstage'), cv = s.firstElementChild, im = new Image(), R = moonRound(), tonight = K.moon(now()).ang, angOf = k => k === R.cur ? (k === 8 && tonight < 90 ? 360 : tonight) : k * 45; let a = V.mfrom != null ? V.mfrom : angOf(V.ms), a0 = a, gen = 0;
 const nm = sh.querySelector('#mname'), dt = sh.querySelector('#mdate'); let shown = V.ms;
 const draw = x => { a = x; drawMoon(cv, im, Math.max(0, Math.min(359.9, x))); const k = Math.max(0, Math.min(8, Math.round(x / 45))); if (k !== shown) { shown = k; sh.classList.toggle('scrub', k !== V.ms); nm.textContent = T.PHASE[k % 8][0]; dt.textContent = agoTxt(R.d[k]) + ' · ' + say(R.d[k], {day: 'numeric', month: 'long'}); sh.querySelectorAll('.mrail button').forEach((b, j) => b.classList.toggle('sel', j === k)); } };
 const go2 = k => { const g = ++gen; glide(a, angOf(k), 420, x => { if (g === gen) draw(x); }, () => { if (g === gen && k !== V.ms) { V.ms = k; vib(); V.fade = 1; drawSheet(true); V.fade = 0; } }); };
 V.mgo = go2; im.onload = () => draw(a); im.src = 'a/s/moon.webp'; draw(a);
 pan(s, {start() { gen++; a0 = a; }, move(dx) { draw(Math.max(-8, Math.min(368, a0 - dx * .5))); }, end(dx, v) { go2(Math.max(0, Math.min(8, Math.round((a - v * 26) / 45)))); }});
};

/* ---------- 7 · the cosmic calendar (functional): a month to look at, or a line of days ---------- */
const dkey = d => ymd(d), atNoon = k => new Date(k + 'T12:00');
function calData() { const m = new Map(); events().forEach((e, i) => { if (V.cf === 'mine' && !e.tag) return; const k = dkey(e.date); (m.get(k) || m.set(k, []).get(k)).push({e, i}); }); return m; }
const evMark = e => e.type === 'moon' || e.type === 'eclipse' ? moonSvg(/new|solar/.test(e.k || e.name.toLowerCase()) ? 1 : /first/i.test(e.k || e.name) ? 90 : /last/i.test(e.k || e.name) ? 270 : 180, 17) : '<i class="dot"></i>';
const evPic = e => { if (e.type === 'moon' || e.type === 'eclipse') return evMark(e); const n = ORBIT.find(n => plain(evName(e)).includes(n)); return img(n ? n.toLowerCase() : 'star'); };
const evRow = x => `<button class="ev" data-a="push:event:${x.i}"><span>${evPic(x.e)}</span><div><strong>${evName(x.e)}</strong><small>${x.e.approx ? 'Around this night' : x.e.date.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'})}${x.e.tag ? ' · ' + x.e.tag : ''}</small></div><i class="chev">›</i></button>`;
SH.calendar = () => {
 const m = calData(), t = ymd(), mode = V.cv || 'month', sel = V.cd && V.cd >= t ? V.cd : t, last = dkey(new Date(+noon() + 44 * DAYMS));
 let body = '';
 if (mode === 'month') {
  const k0 = sel.slice(0, 7), f = atNoon(sel), y = f.getFullYear(), mo = f.getMonth(), lead = (new Date(y, mo, 1).getDay() + 6) % 7, len = new Date(y, mo + 1, 0).getDate(), from = k0 === t.slice(0, 7) ? Math.max(1, +t.slice(8) - (new Date(y, mo, +t.slice(8)).getDay() + 6) % 7) : 1, prev = dkey(new Date(y, mo, 0, 12)), next = dkey(new Date(y, mo + 1, 1, 12));
  const cell = d => { const k = dkey(new Date(y, mo, d, 12)), l = m.get(k) || [], off = k < t || k > last; return `<button class="${k === sel ? 'sel' : ''} ${k === t ? 'today' : ''} ${off ? 'off' : ''}" ${off ? 'disabled' : `data-a="cday:${k}"`} aria-label="${say(atNoon(k), {weekday: 'long', day: 'numeric', month: 'long'})}${l.length ? ', ' + l.map(x => plain(evName(x.e))).join(', ') : ''}"><b>${d}</b><span>${l.slice(0, 2).map(x => evMark(x.e)).join('')}</span></button>`; };
  const l = m.get(sel) || [], nx = [...m.keys()].filter(k => k > sel).sort()[0], mn = K.moon(atNoon(sel));
  body = `<div class="month${slideIn()}"><div class="mhead"><button data-a="cday:${prev < t ? t : prev}" ${prev < t ? 'disabled' : ''} aria-label="The month before">‹</button><b>${f.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'})}</b><button data-a="cday:${next}" ${next > last ? 'disabled' : ''} aria-label="The month after">›</button></div>
  <div class="grid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${from > 1 ? '' : '<span></span>'.repeat(lead)}${Array.from({length: len - from + 1}, (_, i) => cell(from + i)).join('')}</div></div>
  <div class="dayp"><div class="dayh"><b>${sel === t ? 'Today' : say(atNoon(sel), {weekday: 'long', day: 'numeric', month: 'long'})}</b><small>${mn.name} in ${sgn(mn.sign)}</small></div>${l.map(evRow).join('') || `<p>A quiet day in the sky.</p>`}${!l.length && nx ? `<button class="text-action" data-a="cday:${nx}">Next: ${evName(m.get(nx)[0].e)}, ${say(atNoon(nx), {day: 'numeric', month: 'long'})} ›</button>` : ''}</div>`;
 } else {
  const days = Array.from({length: 45}, (_, i) => dkey(new Date(+noon() + i * DAYMS))), keys = [...m.keys()].sort();
  body = `<div class="strip">${days.map(k => { const d = atNoon(k), l = m.get(k); return `<button class="${k === sel ? 'sel' : ''} ${l ? 'has' : ''}" data-a="cjump:${k}" aria-label="${say(d, {weekday: 'long', day: 'numeric', month: 'long'})}"><small>${d.toLocaleDateString('en-GB', {weekday: 'short'})}</small><b>${d.getDate()}</b><span>${l ? evMark(l[0].e) : ''}</span></button>`; }).join('')}</div>
  <div class="line">${keys.map(k => `<section data-d2="${k}"><header><b>${atNoon(k).getDate()}</b><small>${atNoon(k).toLocaleDateString('en-GB', {month: 'short'})}</small></header><div>${m.get(k).map(evRow).join('')}</div></section>`).join('') || '<p>Nothing in the next six weeks touches your chart closely.</p>'}</div>`;
 }
 return {h: win('Cosmic calendar', `<div class="calbar">${tabs([['month', 'Calendar'], ['line', 'Timeline']], mode, 'cview', '', 'View')}<button class="chip ${V.cf === 'mine' ? 'sel' : ''}" data-a="cfilter:${V.cf === 'mine' ? 'all' : 'mine'}" aria-pressed="${V.cf === 'mine'}">My chart</button></div>${body}${notice('Dates and times are calculated for where you are now. Events marked as touching your chart fall in one of your three signs or on one of your planets.')}`, 'The next six weeks', {pic: img('cosmos')})};
};
MOUNT.calendar = sh => {
 leaf(sh.querySelector('.month'), (d, ask) => { const b = sh.querySelector(`.mhead button:${d > 0 ? 'last' : 'first'}-child`); if (!b || b.disabled) return false; if (!ask) ACT.cday(b.dataset.a.slice(5)); return true; });
 const st = sh.querySelector('.strip'); if (!st) return; const mid = (b, smooth) => st.scrollTo({left: b.offsetLeft - st.clientWidth / 2 + b.offsetWidth / 2, behavior: smooth && !RM ? 'smooth' : 'auto'}), s = st.querySelector('.sel'); if (s) mid(s);
 const secs = [...sh.querySelectorAll('.line section')]; let on = '', quiet = 0;
 V.cquiet = () => { quiet = Date.now() + 900; };
 sh.addEventListener('scroll', () => { st.classList.toggle('stuck', st.offsetTop - sh.scrollTop < 2 || sh.scrollTop > 90); if (Date.now() < quiet || !secs.length) return; const y = st.getBoundingClientRect().bottom + 26; let c = secs[0]; secs.forEach(x => { if (x.getBoundingClientRect().top < y) c = x; }); if (c.dataset.d2 === on || sh.scrollTop < 20) return; on = c.dataset.d2; V.cd = on; st.querySelectorAll('button').forEach(b => { const q = b.dataset.a === 'cjump:' + on; b.classList.toggle('sel', q); if (q) mid(b, true); }); }, {passive: true});
};

/* ---------- 8 · relationships (personal): two signs, and the stars between them ---------- */
const BOND = {Sun: 'Essence', Moon: 'Feelings', Mercury: 'Words', Venus: 'Affection', Mars: 'Drive', Jupiter: 'Growth', Saturn: 'Commitment'};
const SPOT = [[], [[50, 50]], [[38, 32], [63, 66]], [[32, 62], [50, 24], [69, 58]], [[29, 32], [43, 68], [58, 28], [72, 64]], [[27, 60], [38, 26], [51, 66], [63, 30], [74, 62]]];
function bondOf(p) {
 const me = chart(), them = sunOf(p.date), a = me.pl[0].sign, b = them.pl[0].sign, d = Math.min((b - a + 12) % 12, (a - b + 12) % 12);
 const rel = d === 0 ? 'the same sign: much is understood without words, and the same blind spots are shared' : d === 6 ? 'opposite signs: each has what the other is still learning' : d === 3 ? 'signs at a square: friction that can turn into strength when it is spoken about' : d === 4 || d === 2 ? 'signs that traditionally get on easily' : 'signs that see the world from different angles, and need a little translation';
 const sy = K.aspects(me.pl.filter(x => !(x.n === 'Moon' && me.moonRange)), them.pl.filter(x => !(x.n === 'Moon' && them.moonRange)), 'synastry').filter(x => K.PLANETS.indexOf(x.a.n) < 7 && K.PLANETS.indexOf(x.b.n) < 7).slice(0, 5);
 return {them, a, b, rel, sy};
}
const sky2 = (l, r, P, sy) => `<div class="bond"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${[[9, 50]].concat(P, [[91, 50]]).map(x => x.join(',')).join(' ')}"/></svg><div class="bm l">${l}</div><div class="bm r">${r}</div>${P.map((x, i) => `<button class="bstar ${sy && /square|opposition/.test(sy[i].n) ? 'tense' : ''}" style="left:${x[0]}%;top:${x[1]}%" ${sy ? `data-a="bstar:${i}" aria-label="Your ${sy[i].a.n} ${X.ASPECT[sy[i].n][0]} their ${sy[i].b.n}"` : 'disabled aria-hidden="true"'}>${img('star')}</button>`).join('')}</div>`;
function peopleBar(cur) { return `<div class="who">${S.people.map((p, i) => `<button class="${i === cur ? 'sel' : ''}" data-a="pwho:${i}" aria-pressed="${i === cur}">${esc(p.name)}</button>`).join('')}<button class="add" data-a="push:addperson" aria-label="Add a person">+ Add</button></div>`; }
function bondWindow(i, bar) {
 const p = S.people[i], {them, a, b, rel, sy} = bondOf(p), n = esc(p.name);
 const cards = [`<article><small>In short</small><p class="lead">${cap(rel)}.</p><p>Your Sun is in ${sgn(a)}; ${n}’s Sun is in ${sgn(b)}${them.moonRange ? '' : ', with the Moon in ' + sgn(them.pl[1].sign)}.</p></article>`]
  .concat(sy.map(x => `<article data-d3="bond.contact.${x.a.n.toLowerCase()}-${x.n}-${x.b.n.toLowerCase()}"><small>${BOND[x.a.n]}${BOND[x.b.n] !== BOND[x.a.n] ? ' and ' + BOND[x.b.n].toLowerCase() : ''}</small><h3>Your ${x.a.n} ${X.ASPECT[x.n][0]} their ${x.b.n}</h3><p>${cap(X.PLANET[x.a.n][1])}, meeting ${X.PLANET[x.b.n][1]}. Tradition says this contact ${X.ASPECT[x.n][1]}.</p><em>${cap(x.n)} · ${x.orb.toFixed(1)}° from exact</em></article>`),
   [`<article><small>To reflect on</small><p class="lead">What do you find easy to give this person? What do you find hard to ask for?</p><button class="text-action" data-a="push:write:note">Write about it ›</button></article>`]);
 return {h: win(n, `${bar ? peopleBar(i) : ''}${sky2(`${signPic(a)}<small>You</small>`, `${signPic(b)}<small>${n}</small>`, SPOT[sy.length], sy)}
 <p class="bhint">${sy.length ? 'Each star is a place where your charts touch. Tap one, or swipe.' : 'No close contacts between the personal planets.'}</p><div class="snaps">${cards.join('')}</div><div class="pips mid">${cards.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div>
 ${link('Ask Kassandra about the two of you', 'push:kassandra:person.' + i)}${mayInvite() ? link('Send my chart to ' + n, 'push:invite') : ''}<button class="goto" data-a="push:premium"><span>Deeper synastry<small>Houses, timing and every contact</small></span><em class="tag">Kosmia+</em></button>${link(V.delp === i ? 'Tap again to delete' : 'Delete this person', 'delperson:' + i)}${notice('Without a time of birth, the Rising sign and houses are left out. Nothing here says whether a relationship will last: that is yours to live.')}`, bar ? 'Relationships · ' + p.rel : p.rel)};
}
SH.person = i => S.people[+i] ? bondWindow(+i, false) : SH.people();
SH.people = () => {
 if (S.people.length) return bondWindow(Math.min(V.pi || 0, S.people.length - 1), true);
 const c = chart(), a = c ? pl('Sun').sign : 0;
 return {h: win('Relationships', `${sky2(`${signPic(a)}<small>You</small>`, '<button class="blank" data-a="push:addperson" aria-label="Add a person">+</button><small>Someone</small>', SPOT[3], null)}<p class="lead">Add someone who matters to you, and see how your two charts meet.</p><p>There are no scores: only what tradition says about each contact.</p>${primary('Add a person', 'push:addperson')}${secondary('Invite someone to compare charts', 'push:invite')}${notice('Birth details of other people stay in this browser' + (signed() ? ' and your account' : '') + '. You can delete a person at any time.')}`, 'How two charts meet')};
};
MOUNT.people = MOUNT.person = sh => {
 const r = sh.querySelector('.snaps'); if (!r) return; const A = [...r.children], stars = [...sh.querySelectorAll('.bstar')], pips = [...sh.querySelectorAll('.pips i')]; let on = -1;
 const show = k => { if (k === on) return; on = k; stars.forEach((s, j) => s.classList.toggle('on', j === k - 1)); pips.forEach((s, j) => s.classList.toggle('on', j === k)); const d = A[k] && A[k].dataset.d3; if (d && !J.has(d)) { const g = gain(d); if (g.stars.length) toast(starNote(g, 'A contact between two charts')); } };
 show(0); let t = 0; r.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => show(Math.round(r.scrollLeft / r.clientWidth)), 70); }, {passive: true});
 V.bgo = k => r.scrollTo({left: k * r.clientWidth, behavior: RM ? 'auto' : 'smooth'});
 const w = sh.querySelector('.who .sel'); if (w) w.parentElement.scrollLeft = w.offsetLeft - 60;
};

/* ---------- 9 · the journal (functional): a notebook, turned page by page ---------- */
const jlist = () => { const q = (V.f.js || '').toLowerCase(); return S.journal.filter(e => (V.jf === 'all' || e.kind === V.jf) && (!q || (e.title + ' ' + e.body).toLowerCase().includes(q))).sort((a, b) => b.at - a.at); };
const jpage = (e, i, n) => `<div class="page${slideIn()}" id="jpage"><header><small>${say(new Date(e.at), {weekday: 'long', day: 'numeric', month: 'long'})}</small><small>${KINDS[e.kind]}</small></header><h3>${esc(e.title)}</h3><p>${esc(e.body)}</p><footer><button data-a="jturn:-1" ${i ? '' : 'disabled'} aria-label="Newer page">‹</button><span>${i + 1} of ${n}</span><button data-a="jturn:1" ${i < n - 1 ? '' : 'disabled'} aria-label="Older page">›</button></footer></div><div class="pacts"><button class="text-action" data-a="push:entry:${e.id}">Open and edit</button>${n > 2 ? '<button class="text-action" data-a="jmemory">Revisit a memory</button>' : ''}</div>`;
SH.journal = () => {
 const l = jlist(), i = Math.max(0, l.findIndex(e => e.id === V.jp)), e = l[i], kinds = Object.entries(KINDS).filter(([k]) => S.journal.some(x => x.kind === k)); let mon = '';
 const index = l.map(x => { const d = new Date(x.at), m = d.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}), h = m !== mon ? `<h4>${mon = m}</h4>` : ''; return `${h}<button class="jentry ${x === e ? 'sel' : ''}" data-a="jopen:${x.id}"><b>${d.getDate()}</b><div><strong>${esc(x.title)}</strong><small>${KINDS[x.kind]}</small><span hidden>${esc(x.body)}</span></div></button>`; }).join('');
 return {h: win('Your journal', `<div class="jwrite"><button data-a="push:write:note">${img('feather')}<span>Write a note</span></button><button data-a="push:write:dream">${img('evening')}<span>Write down a dream</span></button></div>
 ${kinds.length > 1 ? `<div class="ribbon jf" role="group" aria-label="Kind of entry">${[['all', 'All'], ...kinds.map(([k, v]) => [k, v + 's'])].map(([k, t]) => `<button class="${V.jf === k ? 'sel' : ''}" data-a="jfilter:${k}" aria-pressed="${V.jf === k}">${t}</button>`).join('')}</div>` : ''}
 ${e ? jpage(e, i, l.length) : `<button class="page blank" data-a="push:write:note"><header><small>${say(now(), {weekday: 'long', day: 'numeric', month: 'long'})}</small></header><h3>${S.journal.length ? 'Nothing here matches' : esc(P().ask)}</h3><p>${S.journal.length ? 'Choose another kind, or begin a new page.' : 'Your first page. Your intentions, reflections, readings and notes also gather here as you use Kosmia.'}</p></button>`}
 ${S.journal.length > 4 ? `<input type="search" data-f="js" data-live="1" value="${esc(V.f.js || '')}" placeholder="Search your journal" aria-label="Search your journal">` : ''}${l.length > 1 ? `<div id="jlist">${index}</div>` : ''}
 ${notice(signed() ? 'Private: kept in this browser and your account. An entry is only read when you ask Kassandra about it.' : 'Private, and kept only in this browser. Kosmia does not read your journal.')}`, 'My Journey', {sub: S.journal.length ? S.journal.length + (S.journal.length === 1 ? ' page' : ' pages') : ''})};
};
MOUNT.journal = sh => { leaf(sh.querySelector('#jpage'), (d, ask) => { const l = jlist(), i = Math.max(0, l.findIndex(e => e.id === V.jp)) + d; if (!l[i]) return false; if (!ask) ACT.jturn(d); return true; }); const s = sh.querySelector('.jf .sel'); if (s) s.parentElement.scrollLeft = s.offsetLeft - 60; };

/* ---------- 10 · the celestial collection (immersive): a cabinet, with a place kept for every card ---------- */
const SEENK = 'kosmia-v3-seen', SEEN = (() => { try { return new Set(JSON.parse(localStorage.getItem(SEENK)) || []); } catch (e) { return new Set(); } })();
const sawCard = id => { SEEN.add(id); try { localStorage.setItem(SEENK, JSON.stringify([...SEEN])); } catch (e) {} };
const FHOW = {planets: ['Turn the ring of planets in Cosmos, and collect the ones you meet.', 'Explore the planets', 'push:planet:Sun'], zodiac: ['Your own signs arrive with your chart; others with the people and events you open.', 'Open the calendar', 'push:calendar'], tarot: ['Meet a card in the Oracle.', 'Ask the cards', 'push:ask'], moon: ['Open the Moon when it reaches this phase.', 'See tonight’s Moon', 'push:lunar'], moonsigns: ['Collect tonight’s Moon: each sign it passes through is a card.', 'See tonight’s Moon', 'push:lunar'], sky: ['Open an event of the calendar close to its own day.', 'Open the calendar', 'push:calendar'], wisdom: ['Keep a Whisper from your daily card.', 'Today’s card', 'push:reveal'], constellations: ['Complete a constellation in My Journey.', 'See my stars', 'seejourney']};
const ALLOF = {planets: () => ORBIT.map(n => n.toLowerCase()), zodiac: () => HSIGN, moon: () => T.PHASE.map((_, i) => String(i)), moonsigns: () => HSIGN, constellations: () => KJ.CONSTELLATIONS.map(c => c.id)};
const GROUND = {planets: 'planets', zodiac: 'zodiac', moonsigns: 'moon', moon: 'moon', sky: 'zodiac', wisdom: 'wisdom', constellations: 'planets'};
const cardPic = (f, k) => f === 'moon' ? moonSvg(+k * 45 || 1, 60) : img(f === 'planets' || f === 'zodiac' || f === 'moonsigns' ? k : f === 'wisdom' ? 'feather' : f === 'sky' ? 'star' : 'journey');
SH.collection = () => {
 const fams = J.collection(), fi = Math.max(0, fams.findIndex(f => f.key === (V.cfam || 'zodiac'))), f = fams[fi], all = ALLOF[f.key] ? ALLOF[f.key]() : null, got = new Map(f.cards.map(x => [x.key, x])), keys = all || f.cards.map(x => x.key).reverse(), how = FHOW[f.key], total = fams.reduce((a, x) => a + x.found, 0);
 const face = k => f.key === 'tarot' ? `<img src="/art/deck/${k}.webp" alt="" loading="lazy">` : `<span class="g" style="background-image:url(a/c/${GROUND[f.key]}-s.webp)"></span><span class="p">${cardPic(f.key, k)}</span><small>${esc(cardName(f.key, k))}</small>`;
 const cell = k => { if (!got.has(k)) return `<button class="slot locked" data-a="chow" aria-label="A card still to be found"><span class="p">${cardPic(f.key, k)}</span></button>`; const id = f.key + ':' + k, nw = !SEEN.has(id); return `<button class="slot ${nw ? 'new' : ''}" data-a="unveil:${id}" aria-label="${nw ? 'A new card: turn it' : esc(cardName(f.key, k))}"><span class="sf">${face(k)}</span>${nw ? '<span class="sb"></span>' : ''}</button>`; };
 const blanks = f.key === 'tarot' ? Math.max(3, 9 - keys.length) : all ? 0 : Math.max(0, 3 - keys.length);
 return {h: win('Celestial collection', `<div class="ribbon fam" role="group" aria-label="Collections">${fams.map(x => `<button class="${x.key === f.key ? 'sel' : ''}" data-a="cfam:${x.key}" aria-pressed="${x.key === f.key}">${x.name}<small>${x.found}${x.of ? '/' + x.of : ''}</small></button>`).join('')}</div>
 <div class="cabinetc${slideIn()}">${f.of ? `<div class="meter" role="img" aria-label="${f.found} of ${f.of} found"><i style="width:${(100 * f.found / f.of).toFixed(1)}%"></i></div>` : ''}<div class="slots">${keys.map(cell).join('')}${Array.from({length: blanks}, () => `<button class="slot locked back" data-a="chow" aria-label="A card still to be found"></button>`).join('')}</div>${f.key === 'tarot' ? `<p class="src mid">${f.of - f.found} more to meet</p>` : ''}</div>
 <div class="how" id="chow"><p>${how[0]}</p><button class="text-action" data-a="${how[2]}">${how[1]} ›</button></div>${notice('Nothing here can be bought, and nothing is lost.')}`, 'Your library', {sub: total + (total === 1 ? ' card' : ' cards') + ' found', pic: img('casket')})};
};
MOUNT.collection = sh => {
 const r = sh.querySelector('.fam'), s = r.querySelector('.sel'); r.scrollLeft = s.offsetLeft - r.clientWidth / 2 + s.offsetWidth / 2;
 leaf(sh.querySelector('.cabinetc'), (d, ask) => { const l = J.collection().map(f => f.key), k = l[l.indexOf(V.cfam || 'zodiac') + d]; if (!k) return false; if (!ask) ACT.cfam(k); return true; });
};
const wasCard = SH.ccard;
SH.ccard = arg => {
 const [f, k] = arg.split(':'); if (f === 'planets') return SH.planet(cap(k)); if (f === 'tarot' || f === 'constellations') return wasCard(arg);
 let back = '', title = esc(cardName(f, k)), at = null, line = '', pic = '';
 if (f === 'zodiac') { const i = HSIGN.indexOf(k), z = X.ZOD[i], c = chart(), m = c ? [['Sun', pl('Sun').sign], ...(c.moonRange ? [] : [['Moon', pl('Moon').sign]]), ...(c.ang ? [['Rising', rising()]] : [])].filter(x => x[1] === i).map(x => x[0]) : []; at = J.when('sign.' + k); line = esc(z.t); back = `<small>${z.e} · ${z.m}</small><p>${esc(z.d)}</p>${m.length ? src('In your chart', 'Your ' + m.join(' and ') + (m.length > 1 ? ' are' : ' is') + ' in ' + sgn(i) + '.') : ''}${src('Ruled by', The(z.r))}`; }
 if (f === 'moon') { at = J.when('moon.phase.' + k); back = `<small>A phase of the Moon</small><p>${esc(T.PHASE[+k][1])}</p>`; pic = moonSvg(+k * 45 || 1, 150); }
 if (f === 'moonsigns') { const i = HSIGN.indexOf(k); at = J.when('moon.sign.' + k); line = 'Two and a half days in every month'; back = `<small>Moon in ${sgn(i)}</small><p>The Moon passes through ${sgn(i)} for about two and a half days in every month. In ${sgn(i)}, tradition says the mood turns ${X.SIGN[i].how}.</p>`; }
 if (f === 'sky') { const m = J.meta('sky.' + k) || {}; at = J.when('sky.' + k); title = esc((m.name || 'In the sky') + (m.sign != null ? ' in ' + sgn(m.sign) : '')); line = m.date ? say(new Date(m.date), {day: 'numeric', month: 'long', year: 'numeric'}) : ''; back = `<small>Your sky diary</small><p>You opened this event close to its own moment, so it is kept here: a page of your sky diary.</p>`; }
 if (f === 'wisdom') { const m = J.meta('whisper.kept.' + k) || {}; at = J.when('whisper.kept.' + k); title = esc(m.word || 'Whisper'); back = `<small>A Whisper</small><p class="say">${esc(m.text || '')}</p>${src('From the day', esc(m.why || ''))}`; }
 return {h: `<div class="handle"></div><button class="close" data-a="closeall" aria-label="Close">×</button>${stack.length > 1 ? '<button class="backb" data-a="close" aria-label="Back">‹ Back</button>' : ''}<div class="eyebrow mid">${J.collection().find(x => x.key === f).name}</div>${fcard({ground: GROUND[f], pic: pic || cardPic(f, k), small: 'Kosmia', title, line, back, label: title + '. Turn the card', cls: V.justFound === f + ':' + k ? 'born' : ''})}${at ? `<p class="src mid">Found ${say(new Date(at), {day: 'numeric', month: 'long', year: 'numeric'})}</p>` : ''}${secondary('Back to my collection', stack.length > 1 ? 'close' : 'swap:collection')}`};
};

/* ---------- writing: a clean ruled page ---------- */
SH.write = kind => ({h: win(kind === 'dream' ? 'Write down a dream' : 'Write a note', `<div class="paperw"><input type="text" data-f="wt" aria-label="Title, optional" placeholder="Title, if you like" maxlength="60" value="${esc(V.f.wt || '')}"><textarea data-f="wb" aria-label="Your words" placeholder="${kind === 'dream' ? 'What do you remember?' : 'A thought, a feeling, a moment…'}">${esc(V.f.wb || '')}</textarea></div>${primary('Save to my journal', 'savewrite:' + kind)}`, 'Your journal', {sub: say(now(), {weekday: 'long', day: 'numeric', month: 'long'})})});
SH.edit = id => { const e = S.journal.find(x => x.id === id); return {h: win('Edit', `<div class="paperw"><input type="text" data-f="wt" aria-label="Title" maxlength="60" value="${esc(V.f.wt != null ? V.f.wt : e.title)}"><textarea data-f="wb" aria-label="Your words">${esc(V.f.wb != null ? V.f.wb : e.body)}</textarea></div>${primary('Save', 'saveedit:' + id)}`, KINDS[e.kind], {sub: say(new Date(e.at), {weekday: 'long', day: 'numeric', month: 'long'})})}; };

Object.assign(ACT, {
 hsigns() { const d = app.querySelector('.signbox'); if (!d) return; d.open = true; d.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); },
 ptab(k) { V.pt = k; V.fade = 1; drawSheet(true); V.fade = 0; },
 fturn() { const f = app.querySelector('.sheet .fcard'); if (!f) return; const o = f.classList.toggle('open'); V.turned = o ? top() : ''; vib(); },
 mstop(k) { if (V.mgo) V.mgo(+k); },
 cview(k) { V.cv = k; V.fade = 1; drawSheet(true); V.fade = 0; },
 cday(k) { const was = (V.cd || ymd()).slice(0, 7); if (!V.slide && k.slice(0, 7) !== was) V.slide = k > was ? 1 : -1; V.cd = k; drawSheet(true); V.slide = 0; },
 cjump(k) { const sh = app.querySelector('.sheet'), l = [...sh.querySelectorAll('.line section')], s = l.find(x => x.dataset.d2 >= k) || l[l.length - 1]; V.cd = k; if (V.cquiet) V.cquiet(); sh.querySelectorAll('.strip button').forEach(b => b.classList.toggle('sel', b.dataset.a === 'cjump:' + k)); if (s) sh.scrollTo({top: sh.scrollTop + s.getBoundingClientRect().top - sh.getBoundingClientRect().top - sh.querySelector('.strip').offsetHeight - 2, behavior: RM ? 'auto' : 'smooth'}); },
 pwho(i) { V.pi = +i; V.delp = null; V.fade = 1; drawSheet(true); V.fade = 0; },
 bstar(i) { if (V.bgo) V.bgo(+i + 1); },
 jturn(d) { const l = jlist(), i = Math.max(0, l.findIndex(e => e.id === V.jp)) + +d; if (!l[i]) return; if (!V.slide) V.slide = +d; V.jp = l[i].id; redraw(); V.slide = 0; },
 jopen(id) { V.jp = id; V.fade = 1; redraw(); V.fade = 0; const s = app.querySelector('.sheet'); if (s) s.scrollTo({top: 0, behavior: RM ? 'auto' : 'smooth'}); },
 jmemory() { const l = jlist().filter(e => e.id !== (V.jp || (jlist()[0] || {}).id)); if (!l.length) return; V.jp = l[Math.floor(Math.random() * l.length)].id; V.slide = 1; redraw(); V.slide = 0; },
 cfam(k) { V.cfam = k; if (!V.slide) V.fade = 1; drawSheet(true); V.fade = 0; },
 chow() { const h = app.querySelector('#chow'); if (!h) return; h.scrollIntoView({block: 'nearest', behavior: RM ? 'auto' : 'smooth'}); h.classList.remove('hey'); void h.offsetWidth; h.classList.add('hey'); },
 unveil(id, el) { if (SEEN.has(id)) return push('ccard:' + id); sawCard(id); vib(); el.classList.add('open'); V.justFound = id; setTimeout(() => { if (top() === 'collection') push('ccard:' + id); V.justFound = ''; }, RM ? 0 : 850); },
 seejourney() { go('My Journey'); },
 kask(v) {
  if (V.kbusy) return; const j = v.lastIndexOf(':'), k = kContext(v.slice(0, j)), n = +v.slice(j + 1), chat = V.chat; chat.push({role: 'user', content: k.qs[n]}); V.kbusy = true; S.kq[ymd()] = (S.kq[ymd()] || 0) + 1; save(); drawSheet(true); bottom();
  const g = gain('kassandra.asked'); if (g.stars.length) toast(starNote(g, 'Your first question'));
  setTimeout(() => { V.kbusy = false; if (V.chat !== chat) return; chat.push({role: 'assistant', parts: k.a(n).map(x => ({label: x[0], text: plain(x[1])}))}); if (top().startsWith('kassandra')) { drawSheet(true); bottom(); } }, RM ? 0 : 700);
 },
 delperson(i) { if (V.delp !== +i) { V.delp = +i; return drawSheet(true); } S.people.splice(+i, 1); save(); V.delp = null; V.pi = 0; if (top() === 'people') drawSheet(true); else close(); toast('Deleted'); }
});

/* a person just added is the one shown */
const wasSave = ACT.saveperson; ACT.saveperson = () => { const n = S.people.length; wasSave(); if (S.people.length > n) { V.pi = n; V.delp = null; if (stack[stack.length - 2] === 'people') close(); } };

/* the remaining windows are quiet: a small sign, a heading at the left, and what they are for */
const SMALL = {intention: 'lily', quest: 'compass', reflection: 'evening', pause: 'lantern', rising: 'rising', aspect: 'orbit', transits: 'orbit', event: 'star', addperson: 'rings', invite: 'rings', invited: 'rings', ask: 'cards', portrait: 'mirror', fragment: 'mirror', birth: 'profile', account: 'key', remind: 'bell', premium: 'gem', info: 'scroll', star: 'star', lunarw: 'feather'};
function dress(sh) {
 if (sh.classList.contains('full')) return; const k = top().split(':')[0]; sh.classList.add('w-' + k); if (V.fade) sh.classList.add('fadein');
 if (!sh.querySelector(':scope > header')) {
  const h2 = sh.querySelector(':scope > h2'), eye = sh.querySelector(':scope > .eyebrow'), md = sh.querySelector(':scope > .medallion');
  if (h2) { const h = document.createElement('header'), d = document.createElement('div'); h.className = 'wh'; (eye || h2).before(h); const sg = md && md.querySelector('.pic'), n = sg && k !== 'star' ? sg.outerHTML : SMALL[k] ? img(SMALL[k]) : ''; if (n) h.insertAdjacentHTML('beforeend', `<span class="em ${md && md.classList.contains('unlit') ? 'unlit' : ''}">${n}</span>`); if (md) md.remove(); if (eye) d.append(eye); d.append(h2); h.append(d); }
 }
 if (MOUNT[k]) MOUNT[k](sh);
}
