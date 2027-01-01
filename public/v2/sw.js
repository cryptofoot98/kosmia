/* Kosmia v2: the small background script that shows the morning reminder. It keeps nothing and caches nothing. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
 let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
 e.waitUntil(self.registration.showNotification(String(d.title || 'Kosmia').slice(0, 60), {
  body: String(d.body || 'Your card for today is waiting.').slice(0, 240), icon: '/v2/a/icon-192.png', badge: '/v2/a/badge-96.png', tag: 'kosmia-day', data: {url: '/v2/'}
 }));
});
self.addEventListener('notificationclick', e => {
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(l => {
  for (const c of l) if (new URL(c.url).pathname.startsWith('/v2') && 'focus' in c) return c.focus();
  return self.clients.openWindow('/v2/');
 }));
});
