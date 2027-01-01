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

