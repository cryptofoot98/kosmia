// POST /api/v2 {op, …}: the written words of Kosmia v2 (the four-screen astrology companion at /v2), by Claude.
//   {op:'day', day, zone, birth, name?, said?}        -> {word, title, line, body, whisper, intents:[4], quest:[title, how], ask}
//   {op:'ask', zone, birth, name?, on?, messages, said?} -> {parts:[{from:'calculated'|'tradition'|'you'|'reflection', text}]}
//   {op:'reading', ids:[card ids], question?}         -> {text}
//   {op:'fragment', birth, planet, title, qa:[{q,a}]} -> {text}
// The chart, today's sky and the coming week are calculated here from the birth details (public/sky.js), and the contact
// that names the day is found with the same code the page uses (public/v2/daysky.js), so nothing astronomical is ever
// taken from the browser or left to the model. Cards are looked up here from public/tarot.js.
// For signed-in readers only, with a daily allowance per kind; the day's words are kept per reader and day.
import { getStore } from '@netlify/blobs';
import { createRequire } from 'node:module';
import { authUser, claim, fail, limit } from '../../lib/supa.mjs';
import { write, obj, str, list } from '../../lib/claude.mjs';
import '../../public/sky.js';
import '../../public/tarot.js';
import '../../public/v2/daysky.js';
// astronomy-engine's ESM build is not marked as a module, so load its CommonJS build
globalThis.Astronomy = createRequire(import.meta.url)('astronomy-engine');
const K = globalThis.KosmiaSky, KS = globalThis.KV2Sky;
const DECK = Object.fromEntries(globalThis.KOSMIA_TAROT.map(c => [c.id, c]));

const clip = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
const sg = i => K.SIGN_NAMES[i];
const PLAIN = a => K.PLANETS.includes(a.a.n) && K.PLANETS.includes(a.b.n);
const kept = async (name, id) => { try { return await getStore(name).get(id, { type: 'json' }); } catch (e) { return null; } };
const keep = async (name, id, v) => { try { await getStore(name).setJSON(id, v); } catch (e) {} };

const VOICE = 'You write for one reader of Kosmia, a personal astrology companion whose line is "Discover yourself. Illuminate your universe." In Kosmia astrology is a symbolic tradition used for self-reflection: the positions are calculated facts, their meaning is tradition, and the reader is always the one who knows their own life. Write warm, clear, poised British English in the second person. Plain words and short sentences; explain any term of astrology in passing; a little wonder, never mystification. Be specific to this reader: their chart, today\'s real sky and what they have told Kosmia. Never write filler that would fit anyone. Say "tradition links", "this may be a day to": never certainty, never prediction, never fear; a hard aspect is an invitation, not a threat. Use ONLY the astronomical facts listed below: never invent or guess a position, an aspect, a house, a Rising sign or a date. Write any date in words (7 January), never in figures with dashes. Titles are in sentence case: only the first word and proper names take a capital. No medical, legal, financial or crisis advice and no diagnoses. No emoji, no markdown, no lists, no cliches such as "the stars align" or "the universe has a plan". If the reader\'s own words suggest real distress, be tender, do not interpret it astrologically, and gently suggest reaching out to someone they trust or to local emergency services.';

function birthOf(b) {
  if (!b || !/^\d{4}-\d\d-\d\d$/.test(b.date || '') || b.date < '1900' || b.date > new Date(Date.now() + 864e5).toISOString().slice(0, 10)) return null;
  const time = !b.unk && /^\d\d:\d\d$/.test(b.time || '') ? b.time : '';
  const num = v => (v === '' || v == null || !isFinite(+v) ? '' : +v);
  return { date: b.date, time, unk: !time, lat: num(b.lat), lon: num(b.lon), tz: zoneOf(b.tz) };
}
const zoneOf = z => { try { new Intl.DateTimeFormat('en-GB', { timeZone: z }); return String(z); } catch (e) { return 'UTC'; } };
const chartOf = b => { try { return K.chart(b); } catch (e) { return null; } };

function chartFacts(c, b) {
  const l = c.pl.map(p => (p.n === 'Moon' && c.moonRange)
    ? `Moon: ${c.moonRange.map(sg).join(' or ')} (it changed sign on the day of birth and the time is unknown: say so if the Moon matters)`
    : `${p.n}: ${Math.floor(p.deg)}° ${sg(p.sign)}${p.house ? ', house ' + p.house : ''}${p.retro ? ', retrograde' : ''}`);
  if (c.ang) l.push(`Ascendant (Rising sign): ${Math.floor(c.ang.asc % 30)}° ${sg(K.signIdx(c.ang.asc))}`, `Midheaven: ${sg(K.signIdx(c.ang.mc))}`, 'Houses are whole-sign houses.');
  else l.push('Rising sign, Midheaven and houses: NOT KNOWN, because the time or place of birth was not given. Never state or guess them.');
  const asp = c.asp.filter(a => PLAIN(a) && !(c.moonRange && (a.a.n === 'Moon' || a.b.n === 'Moon'))).slice(0, 8);
  if (asp.length) l.push('Closest aspects in the birth chart: ' + asp.map(a => `${a.a.n} ${a.n} ${a.b.n} (${a.orb.toFixed(1)}° from exact)`).join('; ') + '.');
  return `BIRTH CHART (tropical zodiac, geocentric, born ${b.date}${b.time ? ' at ' + b.time : ''}):\n` + l.join('\n');
}
// the reader's midday on that day, and what today's sky does to the chart
function dayFacts(c, day, zone) {
  const noon = K.localToUtc(day, '12:00', zone), natal = c.pl.map(p => ({ n: p.n, lon: p.lon, sign: p.sign }));
  const r = KS.pick(K, natal, noon, !!c.moonRange), m = r.moon, l = [];
  if (r.best) l.push(`THE CONTACT THAT NAMES TODAY: ${r.best.t.n} (today at ${Math.floor(r.best.t.lon % 30)}° ${sg(K.signIdx(r.best.t.lon))}) forms a ${r.best.a.n} with the reader's natal ${r.best.n.n} in ${sg(K.signIdx(r.best.n.lon))}, ${r.best.a.orb.toFixed(1)}° from exact at their midday. Build the day on this.`);
  else l.push(`No planet of today's sky is in close contact with the chart at midday, so the day takes its tone from the Moon in ${sg(m.sign)} (${KS.EL(m.sign)}). Build the day on this, and say plainly that it is a quieter sky for their chart.`);
  l.push(`The Moon today: ${m.name}, ${Math.round(m.ill * 100)}% lit, in ${sg(m.sign)}.`);
  const ORB = { conjunction: 3, sextile: 2, square: 3, trine: 3, opposition: 3 }, tr = [];
  K.positions(noon).forEach(t => natal.forEach(n => { if (n.n === 'Moon' && c.moonRange) return; const a = K.aspectBetween(t.lon, n.lon, ORB); if (a) tr.push({ s: `${t.n} ${a.n} natal ${n.n} (${a.orb.toFixed(1)}°)`, w: (t.n === 'Moon' ? 3 : 0) + a.orb }); }));
  if (tr.length) l.push('Other transits to the chart now: ' + tr.sort((x, y) => x.w - y.w).slice(0, 6).map(x => x.s).join('; ') + '.');
  const week = K.ymdUTC(K.parseYmd(day) + 6 * 864e5);
  return { r, text: `TODAY, ${day}:\n${l.join('\n')}\n\nTHE SKY FROM ${day} TO ${week}:\n${K.summary(day, week)}` };
}
// what the reader has told Kosmia, in their own choices and words (only what the page sends; all of it optional)
function saidFacts(said) {
  const s = said || {}, l = [];
  (Array.isArray(s.answers) ? s.answers : []).slice(0, 24).forEach(x => { const q = clip(x && x.q, 160), a = clip(x && x.a, 120); if (q && a) l.push(`Asked "${q}" they chose: ${a}`); });
  (Array.isArray(s.days) ? s.days : []).slice(0, 4).forEach(x => { const d = clip(x && x.day, 10), t = [x && x.intention ? `intention "${clip(x.intention, 90)}"` : '', x && x.mood ? `evening mood: ${clip(x.mood, 20)}` : '', x && x.reflection ? `wrote in the evening: "${clip(x.reflection, 400)}"` : ''].filter(Boolean).join('; '); if (d && t) l.push(`On ${d}: ${t}`); });
  if (s.intention) l.push(`Today's intention: "${clip(s.intention, 90)}"`);
  return l.length ? 'WHAT THE READER HAS TOLD KOSMIA (their own choices and words; never quote at length, never imply you watch them):\n' + l.join('\n') : 'The reader has not told Kosmia anything about themselves yet.';
}

const OPS = {
  async day(o, user, c, b) {
    if (!/^\d{4}-\d\d-\d\d$/.test(o.day || '') || Math.abs(Date.parse(o.day + 'T12:00:00Z') - Date.now()) > 1.6 * 864e5) return fail(400, 'That day is not open');
    const id = `${user.id}/${o.day}/${hash(JSON.stringify(b))}`, old = await kept('v2day', id);
    if (old) return Response.json(old);
    if (!(await claim(user, 'v2day', limit('V2_DAY_LIMIT', 6)))) return fail(429, 'Your day is already written');
    const D = dayFacts(c, o.day, zoneOf(o.zone));
    const out = await write({
      user: user.id, effort: 'medium',
      schema: obj({ word: str, title: str, line: str, body: str, whisper: str, intents: list(str), quest_title: str, quest_how: str, ask: str }),
      system: VOICE + ' Write this reader\'s day. Everything speaks about ONE theme, the one the naming contact points to, read through this reader\'s own chart (the sign and house of the natal planet touched) and what they have told Kosmia. Reply with JSON only: {"word": "the theme in ONE word, in capitals, at most 11 letters (for the face of the day\'s card)", "title": "the theme as a short title, 2 to 5 words, no full stop", "line": "one or two sentences, at most 26 words: the day in brief", "body": "80 to 120 words. First say what is happening in the sky in plain words (which planet, which of their planets, what kind of angle), then what tradition reads in it for someone with this placement, then what that may mean in an ordinary day. If they shared something relevant, connect to it lightly", "whisper": "one or two sentences, at most 28 words: a line of quiet wisdom on the theme that could be kept and reread; no astrology words in it", "intents": ["exactly four different intentions for today, each 3 to 7 words, first person without the word I at the start where natural (for example: Listen before I answer), concrete and kind"], "quest_title": "2 to 4 words", "quest_how": "one small, optional, concrete thing to do or notice today, at most 34 words, doable in a few minutes, on the theme", "ask": "the question they will meet this evening, at most 22 words, about how the theme showed up in their day"}.' + (o.name ? ' You may use their first name once, in the body.' : ''),
      messages: [{ role: 'user', content: [`Reader: ${clip(o.name, 40) || 'no name given'}.`, chartFacts(c, b), D.text, saidFacts(o.said)].join('\n\n') }]
    });
    const intents = (Array.isArray(out.intents) ? out.intents : []).map(x => clip(x, 70)).filter(Boolean).slice(0, 4);
    if (!out.body || !out.title || intents.length < 3) throw new Error('thin day');
    const day = { word: clip(out.word, 14).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 12) || 'TODAY', title: clip(out.title, 60), line: clip(out.line, 220), body: clip(out.body, 1100), whisper: clip(out.whisper, 260), intents, quest: [clip(out.quest_title, 40), clip(out.quest_how, 320)], ask: clip(out.ask, 200), key: D.r.key, written: new Date().toISOString() };
    await keep('v2day', id, day);
    return Response.json(day);
  },

  async ask(o, user, c, b) {
    const chat = (Array.isArray(o.messages) ? o.messages : []).slice(-8).map(m => ({ role: m && m.role === 'assistant' ? 'assistant' : 'user', content: clip(m && m.content, 1000) })).filter(m => m.content);
    while (chat[0] && chat[0].role === 'assistant') chat.shift();
    if (!chat.length || chat[chat.length - 1].role !== 'user') return fail(400, 'Ask Kassandra something first');
    if (!(await claim(user, 'v2ask', limit('V2_ASK_LIMIT', 15)))) return fail(429, 'Kassandra is resting until tomorrow.');
    const zone = zoneOf(o.zone), day = K.ymdIn(zone, new Date());
    const out = await write({
      user: user.id, effort: 'low',
      schema: obj({ parts: list(obj({ from: { type: 'string', enum: ['calculated', 'tradition', 'you', 'reflection'] }, text: str })) }),
      system: VOICE + ' You are Kassandra, Kosmia\'s guide: calm, perceptive, a little mysterious, always clear. Kassandra always says where each part of her answer comes from, so answer in 2 to 4 short parts, 130 words in all at most, each marked with its source: "calculated" = a fact from the chart or sky facts below, stated plainly (a placement, an angle, a date); "tradition" = what the astrological or tarot tradition reads in it; "you" = something the reader told Kosmia or has just said, reflected back briefly (use only when they did); "reflection" = one question or one small, kind step, and it comes last. Answer the question they actually asked. If it needs something that is not in the facts (a birth time that is missing, another person\'s chart, a date not listed), say what you would need: never invent it. If they ask you to predict an outcome, say kindly that you cannot, and offer what the symbolism suggests they look at instead. Reply with JSON only: {"parts": [{"from": "calculated", "text": "…"}, …]}.',
      messages: [{ role: 'user', content: [`Reader: ${clip(o.name, 40) || 'no name given'}.`, chartFacts(c, b), dayFacts(c, day, zone).text, saidFacts(o.said), o.on ? `WHAT IS OPEN ON THEIR SCREEN: ${clip(o.on, 900)}` : ''].filter(Boolean).join('\n\n') + '\n\nThe conversation follows.' }, { role: 'assistant', content: '{"parts":[{"from":"reflection","text":"I am here. What would you like to explore?"}]}' }, ...chat]
    });
    const parts = (Array.isArray(out.parts) ? out.parts : []).map(p => ({ from: ['calculated', 'tradition', 'you', 'reflection'].includes(p && p.from) ? p.from : 'tradition', text: clip(p && p.text, 700) })).filter(p => p.text).slice(0, 5);
    if (!parts.length) throw new Error('empty answer');
    return Response.json({ parts });
  },

  async reading(o, user) {
    const ids = (Array.isArray(o.ids) ? o.ids : []).filter(id => DECK[id]).slice(0, 3);
    if (ids.length !== 1 && ids.length !== 3) return fail(400, 'Unknown cards');
    if (!(await claim(user, 'v2reading', limit('V2_READING_LIMIT', 10)))) return fail(429, 'The cards are resting until tomorrow.');
    const POS = ids.length === 3 ? ['Past', 'Present', 'What to carry'] : ['The card'];
    const out = await write({
      user: user.id, effort: 'low', schema: obj({ text: str }),
      system: VOICE + ' Here the tradition is tarot, not astrology. The reader has turned ' + (ids.length === 3 ? 'three cards in the positions Past, Present and What to carry' : 'one card') + '. Write how ' + (ids.length === 3 ? 'the three read together as one movement, from what shaped things, through where they stand, to what to take forward' : 'this card may speak to their question') + ': 70 to 110 words, naming each card once, speaking to their question if they asked one, and ending with one question for them. Tarot is a mirror for reflection: nothing about what will happen, nothing about what another person thinks or intends. Reply with JSON only: {"text": "…"}.',
      messages: [{ role: 'user', content: (o.question ? `Their question: "${clip(o.question, 200)}"` : 'They asked no question.') + '\n\n' + ids.map((id, i) => `${POS[i]}: ${DECK[id].name}. Keywords: ${DECK[id].up}. Traditional meaning: ${DECK[id].upm} For growth: ${DECK[id].growth}`).join('\n') }]
    });
    if (!out.text) throw new Error('empty reading');
    return Response.json({ text: clip(out.text, 1000) });
  },

  async fragment(o, user, c, b) {
    const planet = K.PLANETS.includes(o.planet) ? o.planet : '', p = planet && c.pl.find(x => x.n === planet);
    const qa = (Array.isArray(o.qa) ? o.qa : []).map(x => ({ q: clip(x && x.q, 200), a: clip(x && x.a, 160) })).filter(x => x.q && x.a).slice(0, 8);
    if (!p || !qa.length) return fail(400, 'Nothing to write from yet');
    if (!(await claim(user, 'v2fragment', limit('V2_FRAGMENT_LIMIT', 12)))) return fail(429, 'Your portrait is resting until tomorrow.');
    const out = await write({
      user: user.id, effort: 'low', schema: obj({ text: str }),
      system: VOICE + ` Write one fragment of this reader's Soul Portrait, the part called "${clip(o.title, 60)}", which Kosmia links with their ${planet}. Two sources, always kept apart and named: what their chart traditionally suggests (the placement below), and what they told Kosmia (their answers). Write 80 to 120 words, never more, in two short paragraphs separated by one blank line: first what tradition says about this ${planet}, then what they said, and where the two agree or differ. Where they differ, the reader is right. It is a reflective portrait, not a diagnosis and not a personality type. End with a single sentence they could recognise themselves in. Reply with JSON only: {"text": "…"}.`,
      messages: [{ role: 'user', content: chartFacts(c, b) + `\n\nTHE PLACEMENT FOR THIS FRAGMENT: ${planet}.\n\nWHAT THEY ANSWERED:\n` + qa.map(x => `"${x.q}" → ${x.a}`).join('\n') }]
    });
    if (!out.text) throw new Error('empty fragment');
    return Response.json({ text: String(out.text).replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, 1100) });
  }
};

export default async req => {
  const user = await authUser(req);
  if (!user) return fail(401, 'Sign in for words written for your chart');
  const o = await req.json().catch(() => ({})), op = OPS[o.op];
  if (!op) return fail(400, 'Unknown request');
  let b = null, c = null;
  if (o.op !== 'reading') { b = birthOf(o.birth); c = b && chartOf(b); if (!c) return fail(400, 'Add your date of birth first'); }
  try { return await op(o, user, c, b); } catch (e) { console.error('v2', o.op, e.message); return fail(502, 'The words are still being written. Try again in a moment.'); }
};

export const config = { path: '/api/v2', method: 'POST' };
