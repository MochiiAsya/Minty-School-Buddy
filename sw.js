/* Minty School Buddy: works offline, always looks for the newest version first */
const V = 'minty-1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'minty-192.png', 'minty-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/sw.js')) return;
  if (/\/minty-(maps|tools)\.json$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok) { c.put(r, res.clone()); c.keys().then(ks => ks.forEach(k => { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); })); }
      return res; }))));
    return;
  }
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cl = res.clone(); caches.open(V).then(c => c.put(r, cl)); } return res; })
    .catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : undefined)).then(m => m || Response.error())));
});
