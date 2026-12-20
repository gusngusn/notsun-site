/* 낯선 — 손님 폰 알림(2026-12-20). 사이트를 닫아도 메시지·게임 시작 알림을 띄움. 화면 파일은 저장하지 않음(늘 새 파일). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || '낯선', { body: d.body || '', icon: '/notsun-192.png', badge: '/notsun-192.png', tag: d.tag || 'notsun', renotify: true, vibrate: [200, 100, 200], data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(w => /\/(index\.html)?([?#]|$)/.test(new URL(w.url).pathname + new URL(w.url).search) && 'focus' in w) || l.find(w => 'focus' in w && !/owner|screen/.test(w.url) );
    return c ? c.focus() : self.clients.openWindow(url); }));
});
