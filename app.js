import { el, poner, icono } from './util.js';
import { D, preparar } from './datos.js';
import * as V from './vistas.js';

const $ = (s) => document.querySelector(s);
const vista = $('#vista'), cabecera = $('#cabecera'), abajo = $('#abajo');

// ---------- Datos: se guardan en el dispositivo para abrir sin señal ----------
const CACHE = 'mg-datos', ARCHIVO = 'datos.json';
const local = async () => { const r = await (await caches.open(CACHE)).match(ARCHIVO); return r ? r.text() : null; };
const guardarLocal = async (t) => (await caches.open(CACHE)).put(ARCHIVO, new Response(t));
async function deRed() {
  const corte = new AbortController(), t = setTimeout(() => corte.abort(), 40000);
  try { const r = await fetch(ARCHIVO, { cache: 'no-cache', signal: corte.signal }); if (!r.ok) throw new Error(r.status); return await r.text(); } finally { clearTimeout(t); }
}
const sirve = (t) => { try { const d = JSON.parse(t); return d.version === 2 ? d : null; } catch { return null; } };

// ---------- Secciones ----------
const SECCIONES = [
  ['#inicio', 'Inicio', 'Buscador, temporada actual y efemérides'],
  ['#jugadores', 'Jugadores', 'Los que pasaron por Lanús, con filtros'],
  ['#plantel', 'Plantel y contratos', 'Vencimientos, cedidos y mercado'],
  ['#rivales', 'Rivales', 'Historial contra cada equipo'],
  ['#torneos', 'Campeonatos', 'Torneos, temporadas y competencias'],
  ['#titulos', 'Títulos', 'Títulos, ascensos y subcampeonatos'],
  ['#records', 'Récords', 'Goleadores, goleadas, rachas y marcas'],
  ['#partidos', 'Partidos', 'Todos los partidos, con formación y goles'],
  ['#tecnicos', 'Técnicos', 'Rendimiento de cada uno'],
  ['#arbitros', 'Árbitros', 'Cómo le fue a Lanús con cada árbitro'],
  ['#estadios', 'Estadios', 'Resultados en cada cancha'],
];
const RUTAS = {
  inicio: [V.inicio, '#inicio'], jugadores: [V.jugadores, '#jugadores'], j: [V.jugador, '#jugadores'], plantel: [V.plantel, '#plantel'],
  rivales: [(r) => V.entidades(r, 'r'), '#rivales'], r: [(r, id) => V.entidadFicha(r, 'r', id), '#rivales'],
  tecnicos: [(r) => V.entidades(r, 'dt'), '#tecnicos'], dt: [(r, id) => V.entidadFicha(r, 'dt', id), '#tecnicos'],
  arbitros: [(r) => V.entidades(r, 'a'), '#arbitros'], a: [(r, id) => V.entidadFicha(r, 'a', id), '#arbitros'],
  estadios: [(r) => V.entidades(r, 'e'), '#estadios'], e: [(r, id) => V.entidadFicha(r, 'e', id), '#estadios'],
  torneos: [V.torneos, '#torneos'], t: [V.torneo, '#torneos'], temporada: [V.temporada, '#torneos'], c: [V.competencia, '#torneos'],
  titulos: [V.titulos, '#titulos'], records: [V.records, '#records'], partidos: [V.partidos, '#partidos'], p: [V.partido, '#partidos'],
  menu: [(r) => V.menu(r, SECCIONES), '#menu'],
};
const BARRA = [['#inicio', 'Inicio', 'inicio'], ['#jugadores', 'Jugadores', 'jugadores'], ['#rivales', 'Rivales', 'rivales'], ['#torneos', 'Torneos', 'torneos'], ['#menu', 'Menú', 'menu']];

const alturas = new Map(); let donde = null, pasos = 0;
function ruta() {
  if (!D) return;
  document.body.classList.add('activa');
  const [clave, id] = (location.hash.slice(1) || 'inicio').split('/'), [fn, seccion] = RUTAS[clave] ?? RUTAS.inicio;
  const raiz = el('div', { class: 'hoja' }), nombre = fn(raiz, id && decodeURIComponent(id));
  if (nombre === false) { location.replace('#inicio'); return; }
  poner(vista, raiz);
  const titulo = typeof nombre === 'string' ? nombre : SECCIONES.find((s) => s[0] === seccion)?.[1] ?? 'Menú';
  document.title = clave === 'inicio' ? 'Momento Granate' : `${titulo} · Momento Granate`;
  const enBarra = BARRA.some((b) => b[0] === seccion) ? seccion : '#menu', interna = id !== undefined;
  poner(cabecera, interna ? el('button', { class: 'redondo', type: 'button', 'aria-label': 'Volver', onclick: () => (pasos > 0 ? history.back() : (location.hash = seccion)) }, icono('volver')) : null,
    el('a', { href: '#inicio', class: 'nombre', 'aria-label': 'Momento Granate, ir al inicio' }, el('img', { src: 'logo.png', alt: '', width: 40 }), el('span', { class: 'tit' }, 'Momento Granate')),
    el('nav', { class: 'lateral', 'aria-label': 'Secciones' }, SECCIONES.map(([h, t]) => el('a', { href: h, 'aria-current': h === seccion ? 'page' : null }, t))),
    el('button', { class: 'redondo lupa', type: 'button', 'aria-label': 'Buscar', onclick: () => { if (location.hash.slice(1).split('/')[0] !== 'inicio') { history.pushState(null, '', '#inicio'); pasos++; donde = '#inicio'; ruta(); } scrollTo(0, 0); $('#buscar')?.focus(); } }, icono('buscar')));
  poner(abajo, BARRA.map(([h, t, i]) => el('a', { href: h, 'aria-current': h === enBarra ? 'page' : null }, icono(i), el('span', {}, t))));
}
let volviendo = false;
addEventListener('scroll', () => { if (donde !== null) alturas.set(donde, scrollY); }, { passive: true });
addEventListener('popstate', () => { volviendo = true; });
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) { volviendo = false; pasos++; clic = true; } });
let clic = false;
addEventListener('hashchange', () => {
  const y = clic ? 0 : alturas.get(location.hash) ?? 0; if (!clic && volviendo) pasos = Math.max(0, pasos - 1);
  clic = volviendo = false; donde = null; ruta(); scrollTo(0, y); donde = location.hash;
});
history.scrollRestoration = 'manual';

function sinDatos() {
  poner(vista, el('div', { class: 'carga' }, el('img', { src: 'logo-nombre.png', alt: 'Momento Granate', width: 220 }), el('p', {}, 'La primera vez hace falta señal para bajar los datos.'), el('button', { type: 'button', onclick: () => location.reload() }, 'Probar de nuevo')));
}
const cartel = (t) => { const c = $('#cartel'); c.textContent = t; c.hidden = false; setTimeout(() => { c.hidden = true; }, 3500); };
async function actualizar(actual) {
  let t; try { t = await deRed(); } catch { return; } // sin señal: sigue con lo guardado
  if (t === actual && D) return;
  const d = sirve(t); if (!d) return;
  const y = scrollY; preparar(d); if (document.activeElement?.tagName !== 'INPUT') { ruta(); scrollTo(0, y); }
  await guardarLocal(t).catch(console.error);
  navigator.storage?.persist?.();
  if (actual) cartel('Datos actualizados');
}
async function arrancar() {
  navigator.serviceWorker?.register('sw.js').catch(console.error);
  const t = await local().catch(() => null), d = t && sirve(t);
  if (d) { preparar(d); ruta(); donde = location.hash; }
  await actualizar(t);
  donde = location.hash;
  if (!D) sinDatos();
}
let ultima = Date.now();
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && D && Date.now() - ultima > 60000) { ultima = Date.now(); actualizar(await local().catch(() => null)); } });
arrancar().catch((e) => { console.error(e); if (!D) sinDatos(); });
