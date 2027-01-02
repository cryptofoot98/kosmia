/* Kosmia, Living Universe v2: the discovery system. No look, no screen: only what was discovered and what that lights.

   A discovery is a fixed name (planet.venus, day.2027-01-01.reflection, tarot.card.m17). It is written once; writing it
   again changes nothing, so no action can be farmed. Stars, finished constellations and collected cards are all read
   from the discoveries, and once lit or finished they stay so, even if the discovery behind them is later deleted.

   KJ.create(store) -> {award, has, list, sky, star, collection, state, reset}
   store = {load() -> object|null, save(object)}; KJ.local(key) is the browser one for the prototype. */
(function (G) {
'use strict';

const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const DAY = /^day\.(\d{4}-\d{2}-\d{2})\.([a-z]+)$/;

/* What lights a star. `is`: that discovery. `any`: one of these. `pre`: n discoveries whose name starts so.
   `day`: n different days on which that step was done. `whole`: n days with all of those steps.
   `anyp`: n discoveries whose name starts with one of several beginnings. */
const CONSTELLATIONS = [
 {id: 'first-light', name: 'First Light', theme: 'Self-discovery', phase: 1,
  gift: 'The Three Lights card and the first fragment of your Soul Portrait.',
  stars: [
   {id: 'fl-chart', t: 'Your chart is drawn', go: 'cosmos/chart', is: 'chart.drawn'},
   {id: 'fl-sun', t: 'Your Sun', go: 'cosmos/sun', is: 'planet.sun'},
   {id: 'fl-moon', t: 'Your Moon', go: 'cosmos/moon', is: 'planet.moon'},
   {id: 'fl-rising', t: 'Your Rising sign', alt: 'The planet that rules your Sun sign', go: 'cosmos/rising', any: ['planet.rising', 'planet.ruler']},
   {id: 'fl-card', t: 'Your first daily card', go: 'today', day: ['reveal', 1]}]},
 {id: 'wanderers', name: 'The Wanderers', theme: 'Celestial knowledge', phase: 1,
  gift: 'Its illustration and a short reading of the main theme of your chart.',
  stars: [
   {id: 'wa-mercury', t: 'Mercury', go: 'cosmos/mercury', is: 'planet.mercury'},
   {id: 'wa-venus', t: 'Venus', go: 'cosmos/venus', is: 'planet.venus'},
   {id: 'wa-mars', t: 'Mars', go: 'cosmos/mars', is: 'planet.mars'},
   {id: 'wa-jupiter', t: 'Jupiter', go: 'cosmos/jupiter', is: 'planet.jupiter'},
   {id: 'wa-saturn', t: 'Saturn', go: 'cosmos/saturn', is: 'planet.saturn'},
   {id: 'wa-outer', t: 'One of the far planets', go: 'cosmos/uranus', any: ['planet.uranus', 'planet.neptune', 'planet.pluto']},
   {id: 'wa-aspect', t: 'How two of your planets speak', go: 'cosmos/chart', pre: ['aspect.', 1]}]},
 {id: 'daily-flame', name: 'The Daily Flame', theme: 'Awareness', phase: 1,
  gift: 'A wisdom card.',
  stars: [
   {id: 'df-intention', t: 'Your first intention', go: 'today', day: ['intention', 1]},
   {id: 'df-quest', t: 'Your first Cosmic Quest', go: 'today', day: ['quest', 1]},
   {id: 'df-evening', t: 'Your first evening reflection', go: 'today/evening', day: ['reflection', 1]},
   {id: 'df-whole', t: 'One whole day, morning and evening', go: 'today', whole: [['reveal', 'reflection'], 1]},
   {id: 'df-three', t: 'Three days revealed', go: 'today', day: ['reveal', 3]},
   {id: 'df-seven', t: 'Seven days revealed', go: 'today', day: ['reveal', 7]}]},
 {id: 'veil', name: 'The Veil', theme: 'Intuition', phase: 1,
  gift: 'Its illustration and a note from Kassandra.',
  stars: [
   {id: 've-card', t: 'Your first tarot card', go: 'oracle/tarot', pre: ['tarot.card.', 1]},
   {id: 've-three', t: 'Your first three-card reading', go: 'oracle/tarot', is: 'tarot.spread.three'},
   {id: 've-saved', t: 'A reading you kept', go: 'oracle/tarot', pre: ['tarot.reading.', 1]},
   {id: 've-ask', t: 'Your first question to Kassandra', go: 'oracle/kassandra', is: 'kassandra.asked'},
   {id: 've-seven', t: 'Seven different cards met', go: 'oracle/tarot', pre: ['tarot.card.', 7]}]},
 {id: 'mirror', name: 'The Mirror', theme: 'Self-knowledge', phase: 1,
  gift: 'Its illustration. Your Soul Portrait keeps unfolding for as long as you wish.',
  stars: [
   {id: 'mi-first', t: 'Your first answer', go: 'journey/portrait', pre: ['portrait.answer.', 1]},
   {id: 'mi-fragment', t: 'Your first portrait fragment', go: 'journey/portrait', pre: ['portrait.fragment.', 1]},
   {id: 'mi-seven', t: 'Seven answers given', go: 'journey/portrait', pre: ['portrait.answer.', 7]},
   {id: 'mi-three', t: 'Three fragments revealed', go: 'journey/portrait', pre: ['portrait.fragment.', 3]}]},
 /* The four below fill slowly: they follow the Moon, the calendar and the days themselves, so they take weeks or months. */
 {id: 'tides', name: 'The Tides', theme: 'Rhythm', phase: 2,
  gift: 'Its illustration. The Moon keeps turning, and the cycle is always there to be joined again.',
  stars: [
   {id: 'ti-moon', t: 'Tonight\u2019s Moon, collected', go: 'cosmos/moon-tonight', pre: ['moon.phase.', 1]},
   {id: 'ti-first', t: 'Your first lunar invitation', go: 'cosmos/lunar', pre: ['lunar.', 1]},
   {id: 'ti-faces', t: 'Four faces of the Moon', go: 'cosmos/moon-tonight', pre: ['moon.phase.', 4]},
   {id: 'ti-cycle', t: 'Four lunar invitations answered', go: 'cosmos/lunar', pre: ['lunar.', 4]},
   {id: 'ti-signs', t: 'The Moon met in six signs', go: 'cosmos/moon-tonight', pre: ['moon.sign.', 6]},
   {id: 'ti-eight', t: 'All eight faces of the Moon', go: 'cosmos/moon-tonight', pre: ['moon.phase.', 8]}]},
 {id: 'bond', name: 'The Bond', theme: 'Connection', phase: 2,
  gift: 'Its illustration. What you learn about someone else\u2019s chart is also a way of listening to them.',
  stars: [
   {id: 'bo-person', t: 'A chart beside your own', go: 'cosmos/people', pre: ['bond.person.', 1]},
   {id: 'bo-contact', t: 'Where two charts touch', go: 'cosmos/people', pre: ['bond.contact.', 1]},
   {id: 'bo-invite', t: 'An invitation sent', go: 'cosmos/people', is: 'bond.invite'},
   {id: 'bo-ask', t: 'A question about a relationship', go: 'cosmos/people', is: 'bond.asked'},
   {id: 'bo-three', t: 'Three charts beside your own', go: 'cosmos/people', pre: ['bond.person.', 3]}]},
 {id: 'turning-sky', name: 'The Turning Sky', theme: 'Time', phase: 2,
  gift: 'Its illustration. You have watched the sky move, which is how astrology began.',
  stars: [
   {id: 'ts-transit', t: 'A transit to your chart, read', go: 'cosmos/transits', pre: ['transit.', 1]},
   {id: 'ts-mine', t: 'An event that touches your chart', go: 'cosmos/calendar', is: 'calendar.mine'},
   {id: 'ts-new', t: 'A New Moon, on its night', go: 'cosmos/calendar', pre: ['sky.newmoon.', 1]},
   {id: 'ts-full', t: 'A Full Moon, on its night', go: 'cosmos/calendar', pre: ['sky.fullmoon.', 1]},
   {id: 'ts-turn', t: 'A turning point: a season, an eclipse or a station', go: 'cosmos/calendar', anyp: [['sky.season.', 'sky.eclipse.', 'sky.retrograde.'], 1]}]},
 {id: 'harmony', name: 'Harmony', theme: 'Practice', phase: 2,
  gift: 'Its illustration. Days are counted, never runs of days: a pause costs nothing.',
  stars: [
   {id: 'ha-quests', t: 'Three Cosmic Quests', go: 'today', day: ['quest', 3]},
   {id: 'ha-intent', t: 'Seven days with an intention', go: 'today', day: ['intention', 7]},
   {id: 'ha-evenings', t: 'Seven evening reflections', go: 'today/evening', day: ['reflection', 7]},
   {id: 'ha-whole', t: 'Seven whole days, morning and evening', go: 'today', whole: [['reveal', 'reflection'], 7]},
   {id: 'ha-thirty', t: 'Thirty days revealed', go: 'today', day: ['reveal', 30]}]}
];

/* The collection: which discoveries are also a card. [family, how many exist, name prefix of the discovery] */
const FAMILIES = [
 ['planets', 'Planets', 10, 'planet.', id => PLANETS.includes(id)],
 ['zodiac', 'Zodiac', 12, 'sign.'],
 ['tarot', 'Tarot', 78, 'tarot.card.'],
 ['moon', 'Moon', 8, 'moon.phase.'],
 ['moonsigns', 'Moon signs', 12, 'moon.sign.'],
 ['sky', 'Sky diary', null, 'sky.'],
 ['wisdom', 'Wisdom', null, 'whisper.kept.'],
 ['constellations', 'Constellations', CONSTELLATIONS.length, null]
];

function create(store) {
 let S = Object.assign({v: 1, d: {}, stars: {}, done: {}}, store.load() || {});
 const keep = () => store.save(S);
 const names = () => Object.keys(S.d);
 const has = id => id in S.d;
 const list = pre => names().filter(n => n.startsWith(pre)).sort((a, b) => S.d[a].at - S.d[b].at || (a < b ? -1 : 1));
 const days = step => { const o = new Set(); for (const n of names()) { const m = DAY.exec(n); if (m && m[2] === step) o.add(m[1]); } return o; };

 function met(s) {
  if (s.is) return has(s.is);
  if (s.any) return s.any.some(has);
  if (s.pre) return list(s.pre[0]).length >= s.pre[1];
  if (s.anyp) return s.anyp[0].reduce((n, p) => n + list(p).length, 0) >= s.anyp[1];
  if (s.day) return days(s.day[0]).size >= s.day[1];
  if (s.whole) { const sets = s.whole[0].map(days); return [...sets[0]].filter(d => sets.every(x => x.has(d))).length >= s.whole[1]; }
  return false;
 }
 /* how far a counted star is, for "2 of 3" */
 function far(s) {
  if (s.pre) return [Math.min(list(s.pre[0]).length, s.pre[1]), s.pre[1]];
  if (s.day) return [Math.min(days(s.day[0]).size, s.day[1]), s.day[1]];
  return null;
 }

 /* Lights every star whose discovery is now there. Returns what is new. */
 function settle(at) {
  const stars = [], completed = [];
  for (const c of CONSTELLATIONS) {
   for (const s of c.stars) if (!S.stars[s.id] && met(s)) { S.stars[s.id] = at; stars.push(s.id); }
   if (!S.done[c.id] && c.stars.every(s => S.stars[s.id])) { S.done[c.id] = at; completed.push(c.id); }
  }
  return {stars, completed};
 }

 /* award('planet.venus', {sign:'Libra'}) -> {isNew, stars:[…newly lit], completed:[…constellations], card} */
 function award(id, meta, at) {
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9.\-]*$/.test(id)) throw new Error('discovery name: ' + id);
  if (has(id)) return {isNew: false, stars: [], completed: [], card: null};
  at = at || Date.now();
  S.d[id] = meta ? {at, meta} : {at};
  const r = settle(at); keep();
  return {isNew: true, stars: r.stars, completed: r.completed, card: cardOf(id)};
 }

 function cardOf(id) {
  for (const [key, , , pre, ok] of FAMILIES) if (pre && id.startsWith(pre)) { const k = id.slice(pre.length); if (!ok || ok(k)) return key + ':' + k; }
  return null;
 }

 const starView = (c, s, o) => ({id: s.id, title: (o && o.noTime && s.alt) || s.t, go: s.go, lit: !!S.stars[s.id], at: S.stars[s.id] || null, far: S.stars[s.id] ? null : far(s), constellation: c.id});

 /* sky({noTime:true}) when the birth time is unknown: the Rising star is worded as the ruling planet */
 function sky(o) {
  return CONSTELLATIONS.map(c => { const stars = c.stars.map(s => starView(c, s, o)); return {id: c.id, name: c.name, theme: c.theme, gift: c.gift, stars, lit: stars.filter(s => s.lit).length, of: stars.length, done: !!S.done[c.id], doneAt: S.done[c.id] || null}; });
 }
 function star(id, o) { for (const c of CONSTELLATIONS) for (const s of c.stars) if (s.id === id) return starView(c, s, o); return null; }

 function collection() {
  return FAMILIES.map(([key, name, of, pre, ok]) => {
   const cards = pre ? list(pre).map(n => n.slice(pre.length)).filter(k => !ok || ok(k)).map(k => ({id: key + ':' + k, key: k, at: S.d[pre + k].at, meta: S.d[pre + k].meta || null}))
    : Object.keys(S.done).sort((a, b) => S.done[a] - S.done[b]).map(k => ({id: key + ':' + k, key: k, at: S.done[k], meta: null}));
   return {key, name, of, found: cards.length, cards};
  });
 }

 /* Taking a discovery back (a deleted reflection, a removed answer) never puts a star out. */
 function forget(id) { if (has(id)) { delete S.d[id]; keep(); return true; } return false; }
 function reset() { S = {v: 1, d: {}, stars: {}, done: {}}; keep(); }
 /* Takes in what another device found (the same reader's account): the two are joined, the earlier date is kept,
    and nothing is ever taken away. Returns true when something was new. */
 function absorb(o) {
  if (!o || typeof o !== 'object') return false; let ch = false;
  const early = (mine, far) => { for (const k in far || {}) { const a = far[k], at = a && typeof a === 'object' ? a.at : a; if (!(at > 0)) continue; const m = mine[k], mat = m && typeof m === 'object' ? m.at : m; if (!m || at < mat) { mine[k] = a; ch = true; } } };
  early(S.d, Object.fromEntries(Object.entries(o.d || {}).filter(([k]) => /^[a-z0-9][a-z0-9.\-]*$/.test(k))));
  early(S.stars, o.stars); early(S.done, o.done);
  if (settle(Date.now()).stars.length) ch = true;
  if (ch) keep(); return ch;
 }

 const first = settle(Date.now()); if (first.stars.length) keep();
 return {award, has, list, sky, star, collection, forget, reset, absorb, meta: id => (S.d[id] || {}).meta || null, when: id => (S.d[id] || {}).at || null, get state() { return JSON.parse(JSON.stringify(S)); }};
}

/* The prototype keeps everything in this browser. Storage can be refused (private window): then it lives for the visit. */
function local(key) {
 let mem = null;
 return {load() { try { return JSON.parse(localStorage.getItem(key)) || mem; } catch (e) { return mem; } },
  save(o) { mem = o; try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {} }};
}

G.KJ = {create, local, CONSTELLATIONS, FAMILIES, PLANETS};
})(typeof globalThis !== 'undefined' ? globalThis : this);
