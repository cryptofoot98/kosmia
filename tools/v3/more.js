/* ---------- the horoscope: a sign, a period, an area of life ----------
   The general text is made here from the real sky of the period (/forecast.js). A signed-in reader gets the one
   Kosmia's writer wrote for the sign (/api/horoscope, written once for everyone of that sign and kept for the period). */
const HSIGN = K.SIGN_NAMES.map(s => s.toLowerCase());
const HPER = [['daily', 'Today'], ['weekly', 'Week'], ['monthly', 'Month'], ['yearly', 'Year']];
const HCAT = [['overview', 'Overview', 'compass'], ['love', 'Love', 'rings'], ['family', 'Family', 'lantern'], ['health', 'Wellbeing', 'lily'], ['career', 'Work', 'key'], ['money', 'Money', 'casket']];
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

