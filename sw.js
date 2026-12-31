// Guarda la app para que abra sin señal. El ?v= evita que GitHub entregue una copia vieja de un archivo. Los datos los guarda app.js.
const V = '0ed270100825', CACHE = `mg-app-${V}`;
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'juegos.css', 'app.js', 'util.js', 'datos.js', 'vistas.js', 'extras.js', 'otros.js', 'juegos.js', 'mesa.js', 'anuncios.js', 'equipo.js', 'av-inefable.webp', 'av-inefable-foto.webp', 'av-joaquin.webp', 'av-joaquin-foto.webp', 'av-ghetto.webp', 'av-ghetto-foto.webp', 'premios.js', 'arte.js', 'impostor.js', 'album.js', 'saber.js', 'posiciones.js', 'masjuegos.js', 'armalo.js', 'partidito.js', 'micarrera.js', 'consignas.js', 'trofeos.js', 'efemerides.js', 'compartir.js', 'tabla.js', 'contador.js', 'rendimiento.js', 'temporada27.js', 'goles.js', 'estadisticas.js', 'envivo.js', 'claves.js', 'taller.js', 'zocalos.js', 'aire.html', 'aire.js', 'aire.css', 'piezas.js', 'caras.js', 'momentos.js', 'penales.js', 'temporadas.js', 'lideres.js', 'meses.js', 'museo.js', 'carrera.js', 'canales.js', 'diapartido.js', 'anio.js', 'tramos.js', 'ficha.js', 'exlanus.js', 'mercado.js', 'porpartido.js', 'puestos.js', 'detalle.js', 'fotos.js', 'portadas.js', 'sitio.js', 'anton.woff2', 'montserrat.woff2', 'humo.webp', 'esc-area.webp', 'esc-estadio.webp', 'esc-lanus.webp', 'esc-platea.webp', 'esc-color.webp', 'humo-hondo.webp', 'humo-noche.webp', 'humo-gris.webp', 'app.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'logo.png', 'logo-nombre.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARCHIVOS.map(async (a) => { const x = await fetch(`${a}?v=${V}`, { cache: 'reload' }); if (!x.ok) throw new Error(`${a}: ${x.status}`); await c.put(a, new Response(x.body, { headers: x.headers })); }))).then(() => self.skipWaiting())));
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
