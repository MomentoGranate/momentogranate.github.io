// Guarda la app para que abra sin señal. Los datos los guarda app.js.
const CACHE = 'mg-app-6502b0f1ff41';
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'app.js', 'util.js', 'datos.js', 'vistas.js', 'extras.js', 'otros.js', 'juegos.js', 'efemerides.js', 'compartir.js', 'tabla.js', 'contador.js', 'rendimiento.js', 'temporada27.js', 'goles.js', 'estadisticas.js', 'envivo.js', 'claves.js', 'taller.js', 'piezas.js', 'momentos.js', 'penales.js', 'temporadas.js', 'lideres.js', 'meses.js', 'museo.js', 'carrera.js', 'publicaciones.js', 'diapartido.js', 'anio.js', 'tramos.js', 'ficha.js', 'exlanus.js', 'mercado.js', 'porpartido.js', 'puestos.js', 'detalle.js', 'fotos.js', 'portadas.js', 'sitio.js', 'anton.woff2', 'montserrat.woff2', 'app.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'logo.png', 'logo-nombre.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mg-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\/(datos|otros)\.json$/.test(u.pathname)) return;
  if (u.pathname.includes('/medios/')) { // fotos: se guardan a medida que se ven
    e.respondWith(caches.open('mg-fotos').then(async (c) => { const g = await c.match(e.request); const r = fetch(e.request).then((x) => { if (x.ok) c.put(e.request, x.clone()); return x; }); if (g) { r.catch(() => {}); return g; } return r; }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) ?? (e.request.mode === 'navigate' ? await c.match('index.html') : null) ?? fetch(e.request)));
});
