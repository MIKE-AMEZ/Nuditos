// Guarda el juego en el teléfono para que abra sin internet.
// Con internet, busca cambios y quedan listos para la siguiente vez que se abra.
const CAJA = 'nuditos-1';
const ARCHIVOS = ['./', 'index.html', 'fredoka.woff2', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('nuditos-') && k !== CAJA).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CAJA).then(async c => {
    const guardado = await c.match(e.request, {ignoreSearch: true});
    const nuevo = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (guardado) { e.waitUntil(nuevo.catch(() => {})); return guardado; }
    return nuevo;
  }));
});
