// The morning reminder of Kosmia v2: what is kept for a device, and the one line it is sent.
// Kept per device: the notification address and its keys, the time zone, the chosen hour, and the positions of the
// reader's planets (so the line can name today's contact). No name, no birth date, no account.
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { createRequire } from 'node:module';
import '../public/sky.js';
import '../public/v3/daysky.js';
globalThis.Astronomy = globalThis.Astronomy || createRequire(import.meta.url)('astronomy-engine');
const K = globalThis.KosmiaSky, KS = globalThis.KV2Sky;

export const subs = () => getStore('v2subs');
export const idOf = endpoint => 's/' + createHash('sha256').update(String(endpoint)).digest('hex');
export const zoneOf = z => { try { new Intl.DateTimeFormat('en-GB', { timeZone: z }); return String(z).slice(0, 60); } catch (e) { return 'UTC'; } };

// [["Sun", 285.31], …] as the page sends it -> [{n, lon}] for the ten planets, or null
export function natalOf(n) {
  if (!n || !Array.isArray(n.p)) return null;
  const l = n.p.filter(x => Array.isArray(x) && K.PLANETS.includes(x[0]) && isFinite(+x[1])).slice(0, 10).map(x => ({ n: x[0], lon: ((+x[1] % 360) + 360) % 360 }));
  return l.length >= 7 ? { p: l, m: !!n.m } : null;
}

// the reader's clock: {day: '2027-01-02', hour: 8}
export function clock(zone, at = new Date()) {
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(at).map(p => [p.type, p.value]));
  return { day: `${f.year}-${f.month}-${f.day}`, hour: +f.hour };
}

export function message(rec, day) {
  let line = '';
  try { line = KS.line(K, KS.pick(K, rec.natal ? rec.natal.p : null, K.localToUtc(day, '12:00', rec.zone), !!(rec.natal && rec.natal.m))); } catch (e) {}
  return { title: 'Kosmia', body: (line ? line + ' ' : '') + 'Your card for today is waiting.', url: '/v3/' };
}
