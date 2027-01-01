// Web Push for Kosmia's morning reminder, without a dependency: VAPID (RFC 8292) and the aes128gcm message
// encryption (RFC 8291 on RFC 8188), on node:crypto.
// The site's VAPID key pair is made on first use and kept in Netlify Blobs: it never appears in the code or the repository.
import { createECDH, createCipheriv, createPrivateKey, hkdfSync, randomBytes, sign as ecSign } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const SUBJECT = 'https://kosmia-app.netlify.app';
const b64u = b => Buffer.from(b).toString('base64url');
const un = s => Buffer.from(String(s || ''), 'base64url');

// Only real push services are ever called, so a stored address cannot point the server anywhere else.
const HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
export function pushHost(endpoint) {
  try { const u = new URL(endpoint); return u.protocol === 'https:' && !u.username && !u.port && HOSTS.some(h => h.test(u.hostname)) && String(endpoint).length < 1000; } catch (e) { return false; }
}
// A subscription as the browser gives it: an address and the two keys the message is encrypted for.
export function cleanSub(s) {
  if (!s || !pushHost(s.endpoint) || !s.keys) return null;
  const p = un(s.keys.p256dh), a = un(s.keys.auth);
  if (p.length !== 65 || p[0] !== 4 || a.length !== 16) return null;
  return { endpoint: String(s.endpoint), keys: { p256dh: b64u(p), auth: b64u(a) } };
}

let cache = null;
// {pub: the public key as browsers want it (65 bytes, base64url), key: the private KeyObject}
export async function vapid() {
  if (cache) return cache;
  const store = getStore({ name: 'v2push', consistency: 'strong' });
  let jwk = await store.get('vapid', { type: 'json' });
  if (!jwk) {
    const e = createECDH('prime256v1'); e.generateKeys();
    const pub = e.getPublicKey();
    const made = { kty: 'EC', crv: 'P-256', d: b64u(e.getPrivateKey()), x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)) };
    await store.setJSON('vapid', made, { onlyIfNew: true });   // two first calls at once keep one pair
    jwk = await store.get('vapid', { type: 'json' });
  }
  cache = { pub: b64u(Buffer.concat([Buffer.from([4]), un(jwk.x), un(jwk.y)])), key: createPrivateKey({ key: jwk, format: 'jwk' }) };
  return cache;
}

// RFC 8291: the message is encrypted for the browser's own key; the push service cannot read it.
export function encrypt(sub, text, salt = randomBytes(16), local = null) {
  const ua = un(sub.keys.p256dh), auth = un(sub.keys.auth);
  const ecdh = createECDH('prime256v1'); if (local) ecdh.setPrivateKey(local); else ecdh.generateKeys();
  const as = ecdh.getPublicKey(), shared = ecdh.computeSecret(ua);
  const ikm = Buffer.from(hkdfSync('sha256', shared, auth, Buffer.concat([Buffer.from('WebPush: info\0'), ua, as]), 32));
  const cek = Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = createCipheriv('aes-128-gcm', cek, nonce);
  const body = Buffer.concat([c.update(Buffer.concat([Buffer.from(text, 'utf8'), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const head = Buffer.alloc(21); salt.copy(head, 0); head.writeUInt32BE(4096, 16); head[20] = as.length;
  return Buffer.concat([head, as, body]);
}

export function token(v, endpoint, now = Date.now()) {
  const part = o => b64u(JSON.stringify(o));
  const data = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: SUBJECT });
  return data + '.' + b64u(ecSign('sha256', Buffer.from(data), { key: v.key, dsaEncoding: 'ieee-p1363' }));
}

// Sends one notification. Returns the push service's status: 201 accepted; 404 or 410 mean the subscription is gone.
export async function send(sub, payload, ttl = 12 * 3600) {
  if (!pushHost(sub.endpoint)) return 400;
  const v = await vapid();
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(ttl), urgency: 'normal', authorization: `vapid t=${token(v, sub.endpoint)}, k=${v.pub}` },
    body: encrypt(sub, JSON.stringify(payload)),
    redirect: 'error',
    signal: AbortSignal.timeout(8000)
  });
  return res.status;
}
export const gone = status => status === 404 || status === 410;
