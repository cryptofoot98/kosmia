// Scheduled every hour: sends the morning reminder of Kosmia v2 to each device whose own clock has reached the hour
// it chose, once per day of that clock. One line, found from today's sky and the positions kept for the device
// (lib/remind.mjs); nothing is written by a model here. A device whose subscription has ended is forgotten.
import { send, gone } from '../../lib/push.mjs';
import { subs, clock, message } from '../../lib/remind.mjs';

export default async () => {
  const store = subs(), started = Date.now(), now = new Date();
  let keys = [];
  try { keys = (await store.list({ prefix: 's/' })).blobs.map(b => b.key); } catch (e) { return console.error('v2-remind list', e); }
  let sent = 0, dropped = 0, failed = 0;
  const one = async key => {
    try {
      const rec = await store.get(key, { type: 'json' }); if (!rec) return;
      const c = clock(rec.zone, now); if (c.hour !== rec.hour || rec.last === c.day) return;
      const status = await send(rec, message(rec, c.day));
      if (gone(status)) { await store.delete(key); dropped++; return; }
      if (status >= 300) { failed++; return console.error('v2-remind', status); }
      await store.setJSON(key, { ...rec, last: c.day }); sent++;
    } catch (e) { failed++; console.error('v2-remind', e && e.message); }
  };
  // in small groups, and never past the time a scheduled function is given
  for (let i = 0; i < keys.length && Date.now() - started < 22000; i += 15) await Promise.all(keys.slice(i, i + 15).map(one));
  console.log('v2-remind', { devices: keys.length, sent, dropped, failed });
};

export const config = { schedule: '3 * * * *' };
