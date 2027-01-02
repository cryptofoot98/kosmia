/* Kosmia: when the sun rises and sets where the reader is, and what hour of light that makes.
   The landscape is painted for a day whose sun rises at 6 and sets at 18 (scene.js). KSun.hour(date) turns a real moment
   into that painted hour, from the real sunrise and sunset of the day, calculated by astronomy-engine.
   The place: the reader's time zone at once (zones.js, no question asked), then the area of their connection (/api/here,
   to the nearest half degree). It is kept in this browser only, never in the account, and asked again once a day. */
(function () {
'use strict';
const KEY = 'kosmia-v3-here', HR = 36e5;
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } };
const today = () => new Date().toDateString();
/* the minutes a zone is ahead of UTC now: two zones that agree are taken for the same region */
const ahead = z => { try { const p = {}; new Intl.DateTimeFormat('en-GB', {timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'}).formatToParts(new Date()).forEach(x => { p[x.type] = +x.value; }); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Date.now()) / 6e4); } catch (e) { return null; } };
let here = null, asked = '', C = null;
try { here = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
function place() {
 const z = zone(); if (here && here.zone === z && isFinite(here.lat) && isFinite(here.lon)) return here;
 const Z = window.KZONES || {}; let v = Z[z]; if (typeof v === 'string') v = Z[v]; return v ? {lat: v[0], lon: v[1], zone: z} : null;
}
function locate() {
 const z = zone(), k = z + today(); if (!z || asked === k || (here && here.zone === z && here.day === today())) return; asked = k;
 fetch('/api/here').then(r => r.ok ? r.json() : null).then(o => {
  if (!o || typeof o.lat !== 'number' || typeof o.lon !== 'number' || !o.zone) return; const a = ahead(z), b = ahead(o.zone); if (a == null || b == null || Math.abs(a - b) > 2) return;   // a connection that comes out in another part of the world says nothing about the reader
  here = {lat: o.lat, lon: o.lon, zone: z, day: today()}; C = null; try { localStorage.setItem(KEY, JSON.stringify(here)); } catch (e) {}
 }).catch(() => {});
}
/* the solar day around a moment: its noon, its sunrise and its sunset */
function solar(d) {
 const A = window.Astronomy, p = place(), t = +d; if (!A || !p) return null; const id = p.lat + ',' + p.lon;
 if (C && C.id === id && Math.abs(t - C.noon) <= 12.1 * HR) return C;
 try {
  const o = new A.Observer(p.lat, p.lon, 0), n = A.SearchHourAngle('Sun', o, 0, new Date(t - 12 * HR)), noon = +n.time.date;
  const r = A.SearchRiseSet('Sun', o, 1, new Date(noon - 12 * HR), .5), s = A.SearchRiseSet('Sun', o, -1, new Date(noon), .5);
  return C = {id, noon, alt: n.hor.altitude, rise: r ? +r.date : null, set: s ? +s.date : null};
 } catch (e) { return null; }
}
const clock = d => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
/* the painted hour. Close to sunrise and sunset time runs as it does outside; the middle of the day and of the night give or take the rest. */
function hour(d) {
 const s = solar(d); if (!s) return clock(d); let x = (d - s.noon) / HR;
 if (s.rise == null || s.set == null) { const k = 1 - Math.min(1, Math.abs(x) / 12); return s.alt > 0 ? 6.6 + 5.4 * k : (6 - 1.3 * Math.min(1, Math.max(.05, -s.alt / 12))) * k; }   // the sun that never sets, and the night that only pales at noon
 const r = (s.rise - s.noon) / HR, e = (s.set - s.noon) / HR, D = e - r, N = 24 - D, g = Math.min(1.5, D * .19), w = Math.min(1.3, N * .25); if (x < r - N / 2) x += 24;
 const K = [[r - N / 2, 0], [r - w, 4.7], [r, 6], [r + g, 7.5], [e - g, 16.5], [e, 18], [e + w, 19.3], [e + N / 2, 24], [r + 24 - w, 28.7], [r + 24, 30]];
 for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i]; return (a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) % 24; }
 return 0;
}
/* the two times of the day, for the words: null where the sun does not rise or set */
function times(d) { const s = solar(new Date(new Date(d).setHours(12, 0, 0, 0))); return s && {rise: s.rise && new Date(s.rise), set: s.set && new Date(s.set), up: s.alt > 0}; }
window.KSun = {hour, times, place, locate};
locate(); document.addEventListener('visibilitychange', () => { if (!document.hidden) locate(); });
})();
