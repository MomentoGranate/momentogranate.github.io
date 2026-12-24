// Guarda la app para que abra sin señal. Los datos los guarda app.js.
const CACHE = 'mg-app-eee0f934fc71';
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'app.js', 'util.js', 'datos.js', 'vistas.js', 'app.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'logo.png', 'logo-nombre.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mg-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/datos.json')) return;
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) ?? (e.request.mode === 'navigate' ? await c.match('index.html') : null) ?? fetch(e.request)));
});
