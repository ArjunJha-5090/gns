/* Offline support: pages are network-first (fresh content after each admin
   update), static assets are cache-first. Bump VERSION to drop old caches. */
const VERSION = 'gns-v2';
const META = 'gns-meta';
const CORE = ['/', '/admissions/', '/notices/', '/contact/', '/logo.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== META).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/admin') || url.pathname.startsWith('/gyanadmin')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('/'))),
    );
    return;
  }

  if (/^\/_next\/static\/|\.(?:webp|png|jpe?g|svg|woff2?|ico)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});

/* ---------- notice alerts ---------- */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
async function liveNotices() {
  const res = await fetch('/notices.json', { cache: 'no-store' });
  const list = await res.json();
  const day = today();
  return list.filter((n) => (!n.publishOn || n.publishOn <= day) && (!n.expiresOn || n.expiresOn >= day));
}
async function getSeen() {
  const hit = await (await caches.open(META)).match('/__seen');
  return hit ? hit.json() : null;
}
async function setSeen(ids) {
  await (await caches.open(META)).put('/__seen', new Response(JSON.stringify(ids.slice(-300))));
}
/** First run remembers what exists; later runs notify about anything new. */
async function checkNotices(seedOnly) {
  try {
    const live = await liveNotices();
    const seen = await getSeen();
    if (!seen || seedOnly) return setSeen(live.map((n) => n.id));
    const fresh = live.filter((n) => !seen.includes(n.id));
    if (!fresh.length) return;
    await setSeen([...seen, ...fresh.map((n) => n.id)]);
    if (fresh.length > 2) {
      return self.registration.showNotification(`${fresh.length} new notices from Gyan Niketan`, { body: fresh.map((n) => n.title).join(' · '), icon: '/icon-192.png', data: { url: '/notices/' } });
    }
    for (const n of fresh) {
      await self.registration.showNotification(n.title, { body: n.body, icon: '/icon-192.png', tag: n.id, data: { url: '/notices/' } });
    }
  } catch {}
}
self.addEventListener('message', (e) => {
  if (e.data === 'check-notices') e.waitUntil(checkNotices(false));
  if (e.data === 'seed-notices') e.waitUntil(checkNotices(true));
});
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'check-notices') e.waitUntil(checkNotices(false));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/notices/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      const w = wins.find((c) => 'focus' in c);
      if (w) return w.navigate(url).then((c) => c && c.focus());
      return self.clients.openWindow(url);
    }),
  );
});
