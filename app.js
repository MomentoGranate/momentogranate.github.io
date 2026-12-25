import { el, poner, icono, quieto } from './util.js';
import { D, preparar, era, fijarEra } from './datos.js';
import { traerOtros } from './otros.js';
import * as V from './vistas.js';
import * as X from './extras.js';
import { rendimiento } from './rendimiento.js';
import { torneos27 } from './temporada27.js';
import { goles } from './goles.js';
import { anio } from './anio.js';
import { exLanus } from './exlanus.js';
import { taller } from './taller.js';
import { arrancar as numerosVivos } from './envivo.js';
import { trivia, once, desafio } from './juegos.js';
import { temporadaActual } from './meses.js';
import { camisetas, camiseta, presidentes, glorias } from './museo.js';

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
const sirve = (t) => { try { const d = JSON.parse(t); return d.version === 7 ? d : null; } catch { return null; } };

// ---------- Secciones ----------
// Cada categoría: enlace, nombre, descripción y, si junta varias pantallas, las pestañas [enlace, nombre].
const GRUPOS = [['Hoy', [
  ['#inicio', 'Inicio', 'Buscador, próximo partido y dato del día'],
  ['#proximo', 'Temporada', 'Calendario, tablas y simulador', [['#proximo', 'Calendario'], ['#torneos27', 'Tablas y torneos'], ['#anio', 'El año en números']]],
  ['#plantel', 'Plantel y contratos', 'Vencimientos, cedidos y mercado'],
  ['#noticias', 'Noticias y redes', 'Medios partidarios y nacionales'],
  ['#mg', 'Momento Granate', 'Transmisiones, programas y entrevistas'],
]], ['Lanús', [
  ['#jugadores', 'Jugadores', 'Los que pasaron por Lanús y sus números', [['#jugadores', 'Jugadores'], ['#rendimiento', 'Rendimiento'], ['#glorias', 'Glorias'], ['#exlanus', 'Los ex hoy']]],
  ['#partidos', 'Partidos', 'Todos los partidos y los goles en video', [['#partidos', 'Partidos'], ['#goles', 'Goles en video']]],
  ['#rivales', 'Rivales', 'Historial contra cada equipo'],
  ['#tecnicos', 'Técnicos, árbitros y estadios', 'Cómo le fue a Lanús con cada uno', [['#tecnicos', 'Técnicos'], ['#arbitros', 'Árbitros'], ['#estadios', 'Estadios']]],
  ['#historia', 'Historia', 'Línea de tiempo, títulos, camisetas y presidentes', [['#historia', 'Línea de tiempo'], ['#torneos', 'Campeonatos'], ['#titulos', 'Títulos'], ['#camisetas', 'Camisetas'], ['#presidentes', 'Presidentes']]],
  ['#records', 'Récords', 'Marcas, lo que está por pasar y curiosidades', [['#records', 'Récords'], ['#hitos', 'Por cumplirse'], ['#datos', 'Datos de color']]],
]], ['Nosotros', [
  ['#taller', 'Taller', 'Todo para preparar, transmitir y publicar', [['#taller/planilla', 'Planilla en vivo'], ['#vivo', 'Modo transmisión'], ['#taller', 'Todo el taller']]],
  ['#duelo', 'Juegos', 'Para jugar y compartir', [['#duelo', 'Mano a mano'], ['#desafio', 'Adiviná el jugador'], ['#album', 'Figuritas'], ['#trivia', 'Trivia'], ['#once', 'Once ideal']]],
]]];
const SECCIONES = GRUPOS.flatMap((g) => g[1]), categoria = (h) => SECCIONES.find((s) => s[0] === h || s[3]?.some((x) => x[0] === h));
const nombreDe = (h) => categoria(h)?.[3]?.find((x) => x[0] === h)?.[1] ?? categoria(h)?.[1] ?? 'Menú';
const subnav = (c, h) => el('nav', { class: 'subnav', 'aria-label': c[1] }, el('div', {}, c[3].map(([x, t]) => el('a', { href: x, 'aria-current': x === h ? 'page' : null }, t))));
const RUTAS = {
  inicio: [V.inicio, '#inicio'], jugadores: [V.jugadores, '#jugadores'], j: [V.jugador, '#jugadores'], plantel: [V.plantel, '#plantel'],
  rivales: [(r) => V.entidades(r, 'r'), '#rivales'], r: [(r, id) => V.entidadFicha(r, 'r', id), '#rivales'],
  tecnicos: [(r) => V.entidades(r, 'dt'), '#tecnicos'], dt: [(r, id) => V.entidadFicha(r, 'dt', id), '#tecnicos'],
  arbitros: [(r) => V.entidades(r, 'a'), '#arbitros'], a: [(r, id) => V.entidadFicha(r, 'a', id), '#arbitros'],
  estadios: [(r) => V.entidades(r, 'e'), '#estadios'], e: [(r, id) => V.entidadFicha(r, 'e', id), '#estadios'],
  torneos: [V.torneos, '#torneos'], t: [V.torneo, '#torneos'], temporada: [V.temporada, '#torneos'], c: [V.competencia, '#torneos'],
  titulos: [V.titulos, '#titulos'], records: [V.records, '#records'], partidos: [V.partidos, '#partidos'], p: [V.partido, '#partidos'],
  rendimiento: [rendimiento, '#rendimiento'], torneos27: [torneos27, '#torneos27'], goles: [goles, '#goles'], taller: [taller, '#taller'],
  anio: [anio, '#anio'], exlanus: [exLanus, '#exlanus'], menu: [(r) => V.menu(r, GRUPOS), '#menu'],
  duelo: [X.duelo, '#duelo'], album: [X.figuritas, '#album'], trivia: [trivia, '#trivia'], once: [once, '#once'], datos: [X.datosColor, '#datos'], hitos: [X.hitos, '#hitos'], historia: [X.historia, '#historia'], clasico: [(r) => V.entidadFicha(r, 'r', 'banfield'), '#rivales'],
  camisetas: [camisetas, '#camisetas'], camiseta: [camiseta, '#camisetas'], presidentes: [presidentes, '#presidentes'], glorias: [glorias, '#glorias'], desafio: [desafio, '#desafio'],
  proximo: [temporadaActual, '#proximo'], previa: [X.previa, '#proximo'], vivo: [X.vivo, '#taller'], mg: [X.mg, '#mg'], noticias: [X.noticias, '#noticias'],
};
const BARRA = [['#inicio', 'Inicio', 'inicio'], ['#jugadores', 'Jugadores', 'jugadores'], ['#duelo', 'Comparar', 'duelo'], ['#noticias', 'Noticias', 'noticias'], ['#menu', 'Menú', 'menu']];

// Pantallas históricas: llevan el selector de época. Las del presente cuentan siempre todo.
const CON_EPOCA = new Set(['jugadores', 'j', 'rivales', 'r', 'tecnicos', 'dt', 'arbitros', 'a', 'estadios', 'e', 'torneos', 'c', 'titulos', 'records', 'partidos', 'duelo', 'clasico', 'datos', 'album']);
let epoca = 'todo'; try { epoca = localStorage.getItem('mg-epoca') ?? 'todo'; } catch { /* sin permiso para guardar */ }
const EPOCAS = [['todo', 'Todo'], ['prof', 'Profesionalismo'], ['amat', 'Amateurismo']];
const selector = () => el('div', { class: `epoca ${era}`, role: 'group', 'aria-label': 'Época' }, EPOCAS.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === era), onclick: () => { epoca = v; V.olvidarPeriodos(); try { localStorage.setItem('mg-epoca', v); } catch { /* sin permiso para guardar */ } ruta(); scrollTo(0, 0); } }, t)));

// Al entrar a una pantalla los números suben y las secciones aparecen. Con "reducir movimiento" queda todo quieto.
function animar(raiz) {
  if (quieto()) return;
  for (const b of [...raiz.querySelectorAll('.cifra b')].slice(0, 8)) { const fin = b.textContent, n = Number(fin.replaceAll('.', '')); if (!/^[\d.]+$/.test(fin) || n < 8) continue; const t0 = performance.now(), paso = (t) => { if (!b.isConnected) return; const k = Math.min(1, (t - t0) / 650); b.textContent = k < 1 ? Math.round(n * (1 - (1 - k) ** 3)).toLocaleString('es-AR') : fin; if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); setTimeout(() => { b.textContent = fin; }, 900); }
}

const alturas = new Map(); let donde = null, pasos = 0;
function ruta() {
  if (!D) return;
  document.body.classList.add('activa');
  const [clave, id] = (location.hash.slice(1) || 'inicio').split('/'); document.body.classList.toggle('noche', clave === 'vivo'); const [fn, seccion] = RUTAS[clave] ?? RUTAS.inicio;
  const conEpoca = CON_EPOCA.has(clave); fijarEra(conEpoca && EPOCAS.some((x) => x[0] === epoca) ? epoca : 'todo');
  const raiz = el('div', { class: 'hoja' }), nombre = fn(raiz, id && decodeURIComponent(id));
  if (nombre === false) { location.replace('#inicio'); return; }
  const cat = categoria(seccion);
  poner(vista, conEpoca && selector(), id === undefined && cat?.[3] && cat[0] !== '#taller' && subnav(cat, seccion), raiz); animar(raiz); const act = vista.querySelector('.subnav [aria-current]'); if (act) act.parentNode.scrollLeft = act.offsetLeft - 40;
  const titulo = typeof nombre === 'string' ? nombre : nombreDe(seccion);
  document.title = clave === 'inicio' ? 'Momento Granate' : `${titulo} · Momento Granate`;
  const enBarra = BARRA.some((b) => b[0] === seccion) ? seccion : cat?.[0] === '#jugadores' ? '#jugadores' : '#menu', interna = id !== undefined || clave === 'vivo';
  poner(cabecera, interna ? el('button', { class: 'redondo', type: 'button', 'aria-label': 'Volver', onclick: () => (pasos > 0 ? history.back() : (location.hash = seccion)) }, icono('volver')) : null,
    el('a', { href: '#inicio', class: 'nombre', 'aria-label': 'Momento Granate, ir al inicio' }, el('img', { src: 'logo.png', alt: '', width: 40 }), el('span', { class: 'tit' }, 'Momento Granate')),
    el('nav', { class: 'lateral', 'aria-label': 'Secciones' }, GRUPOS.map(([g, l]) => [el('small', {}, g), l.map(([h, t]) => el('a', { href: h, 'aria-current': h === cat?.[0] ? 'page' : null }, t))])),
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
  numerosVivos();
  if (!D) sinDatos(); else setTimeout(traerOtros, 4000); // queda guardado para usarlo sin señal
}
let ultima = Date.now();
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && D && Date.now() - ultima > 60000) { ultima = Date.now(); actualizar(await local().catch(() => null)); } });
arrancar().catch((e) => { console.error(e); if (!D) sinDatos(); });
