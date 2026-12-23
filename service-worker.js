/* ADS 360 PRO · service worker
   Guarda la aplicación en el móvil para que funcione sin conexión.
   Tus registros NO están aquí: viven en el almacenamiento de la app (localStorage e IndexedDB)
   y las actualizaciones no los tocan. Tampoco la sesión de tu cuenta.

   Para publicar una versión nueva: cambia VERSION aquí, VER en index.html y version.json
   (el control de calidad de GitHub comprueba que las tres coinciden). La app detecta la versión
   nueva, muestra las novedades y se actualiza con «Actualizar ahora», sin descargar ZIP ni reinstalar. */
const VERSION = '2027.3.10';
const CACHE = 'ads360-pro-' + VERSION;
const ASSETS = ["./", "index.html", "ads360-config.js", "manifest.json", "i18n.js", "privacidad.html", "favicon.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png"];

self.addEventListener('install', (e) => {
  // No se activa sola: espera a que el usuario pulse «Actualizar ahora» (nunca en mitad de una jornada).
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('ads360-pro-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase y otros servicios: nunca se guardan en caché.
  if (url.pathname.endsWith('/version.json')) return; // Siempre desde internet: así se detectan las versiones nuevas.
  if (url.pathname.endsWith('/ads360-config.js')) {
    // La configuración se busca primero en internet (para que tus cambios lleguen) y, sin conexión, en el móvil.
    e.respondWith(fetch(req, { cache: 'no-store' }).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('ads360-config.js', copy)); }
      return res;
    }).catch(() => caches.match('ads360-config.js', { ignoreSearch: true })));
    return;
  }
  if (req.mode === 'navigate') {
    if (url.pathname.endsWith('/privacidad.html')) {
      e.respondWith(fetch(req).catch(() => caches.match('privacidad.html', { ignoreSearch: true })));
      return;
    }
    // La app abre siempre desde el móvil (rápida y sin conexión); las novedades llegan con «Actualizar ahora».
    e.respondWith(caches.match('index.html', { cacheName: CACHE }).then((r) => r || fetch(req)).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  })());
});
