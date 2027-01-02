// The morning reminder of Kosmia v2 (/v2): turning it on and off for one device.
//   GET  /api/v2/push                                  -> {key}  the public key a browser subscribes with
//   POST /api/v2/push {sub, zone, hour, natal?}         -> {ok}   keep (or update) this device's reminder
//   POST /api/v2/push {off: true, endpoint}             -> {ok}   forget this device
//   POST /api/v2/push {test: true, endpoint}            -> {ok}   send this device its line now
// No account is needed: a reminder belongs to a device. What is kept is listed in lib/remind.mjs. The address of a
// device is long and unguessable, and knowing it only allows turning that reminder off or sending it its own line.
import { fail } from '../../lib/supa.mjs';
import { vapid, cleanSub, pushHost, send, gone } from '../../lib/push.mjs';
import { subs, idOf, zoneOf, natalOf, clock, message } from '../../lib/remind.mjs';

export default async req => {
  try {
    if (req.method === 'GET') return Response.json({ key: (await vapid()).pub }, { headers: { 'cache-control': 'no-store' } });
    const raw = await req.text(); if (raw.length > 6000) return fail(413, 'Too large');
    let o; try { o = JSON.parse(raw); } catch (e) { return fail(400, 'Unknown request'); }
    const store = subs();

    if (o.off || o.test) {
      if (!pushHost(o.endpoint)) return fail(400, 'Unknown device');
      const id = idOf(o.endpoint);
      if (o.off) { await store.delete(id); return Response.json({ ok: true }); }
      const rec = await store.get(id, { type: 'json' }); if (!rec) return fail(404, 'This reminder is not on');
      if (Date.now() - (rec.tested || 0) < 20000) return fail(429, 'Wait a moment before trying again');
      const status = await send(rec, message(rec, clock(rec.zone).day), 600);
      if (gone(status)) { await store.delete(id); return fail(410, 'This reminder has expired. Turn it on again.'); }
      if (status >= 300) { console.error('v2-push test', status); return fail(502, 'The reminder could not be sent'); }
      await store.setJSON(id, { ...rec, tested: Date.now() });
      return Response.json({ ok: true });
    }

    const sub = cleanSub(o.sub), hour = Math.round(+o.hour);
    if (!sub || !(hour >= 0 && hour <= 23)) return fail(400, 'Unknown request');
    const id = idOf(sub.endpoint), old = await store.get(id, { type: 'json' });
    await store.setJSON(id, { ...sub, zone: zoneOf(o.zone), hour, natal: natalOf(o.natal), last: (old && old.last) || '', tested: (old && old.tested) || 0 });
    return Response.json({ ok: true });
  } catch (e) {
    console.error('v2-push', e);
    return fail(500, 'The reminder is not available just now');
  }
};

export const config = { path: '/api/v2/push', method: ['GET', 'POST'] };
