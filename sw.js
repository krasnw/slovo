// Офлайн: сначала сеть (чтобы обновления приходили сразу), при её отсутствии — копия.
// При каждом обновлении меняйте VERSION и номера ?v= в index.html.
const VERSION = 16;
const C = 'slovo-v' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  ...['styles/tokens.css', 'styles/base.css', 'styles/components.css', 'styles/themes/minimal.css', 'styles/themes/paper.css', 'styles/themes/glass.css', 'i18n.js', 'backdrop.js', 'app.js'].map(f => f + '?v=' + VERSION)];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('slovo-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => {
    const c = await caches.open(C), hit = await c.match(e.request);  // номер версии в адресе учитывается
    return hit || (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error();
  }));
});
