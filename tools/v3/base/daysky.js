/* Kosmia v2: which contact between today's sky and a birth chart gives the day its theme.
   The page and the server (the written day, the morning reminder) both use this file, so they always name the same
   contact. Nothing here is interpretation: it only finds the closest angle, from KosmiaSky's calculated positions.

   KV2Sky.pick(K, natal, noon, moonUnsure) -> {moon, best: {t, n, a, score} | null, key}
     natal: [{n: 'Venus', lon: 305.2}, …] (or null), noon: a Date at the reader's midday,
     key: the natal planet touched, or the element of the Moon's sign when nothing touches the chart. */
(function (G) {
'use strict';
const MOONORB = {conjunction: 6, sextile: 4, square: 5, trine: 5, opposition: 6};
const FASTORB = {conjunction: 1.5, sextile: 1, square: 1.5, trine: 1.5, opposition: 1.5};
const VERB = {conjunction: 'meets', sextile: 'opens a door to', square: 'challenges', trine: 'flows with', opposition: 'faces'};
const EL = i => ['Fire', 'Earth', 'Air', 'Water'][i % 4];
const The = n => (n === 'Sun' || n === 'Moon' ? 'The ' : '') + n;

function pick(K, natal, noon, moonUnsure) {
 const sky = K.positions(noon), moon = K.moon(noon); let best = null;
 if (natal) for (const t of sky.slice(0, 5)) for (const n of natal) {
  if (n.n === 'Moon' && moonUnsure) continue;
  const a = K.aspectBetween(t.lon, n.lon, t.n === 'Moon' ? MOONORB : FASTORB); if (!a) continue;
  const score = t.n === 'Moon' ? 6 - a.orb : 9 - a.orb * 2;
  if (!best || score > best.score) best = {t, n, a, score};
 }
 return {moon, best, key: best ? best.n.n : EL(moon.sign)};
}
/* one plain sentence, for the morning reminder */
function line(K, r) {
 return r.best ? `${The(r.best.t.n)} ${VERB[r.best.a.n]} your ${r.best.n.n} today.` : `The Moon is in ${K.SIGN_NAMES[r.moon.sign]} today.`;
}
G.KV2Sky = {pick, line, VERB, EL, MOONORB, FASTORB};
})(typeof globalThis !== 'undefined' ? globalThis : this);
