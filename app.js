import { el, poner, esEquipo, fijarEquipo } from './util.js';
import { aviso } from './anuncios.js';
import { entrada } from './enlaces.js';
import { contar } from './visitas.js';
import { equipo } from './equipo.js';
import { pregunta } from './pregunta.js';
import { fuentes } from './fuentes.js';
import { temporadas } from './temporadas.js';
import { lugar } from './puestos.js';
import { armarSitio, marcarSitio, animar, pasar } from './sitio.js';
import { D, preparar, era, fijarEra } from './datos.js';
import { traerOtros } from './otros.js';
import * as V from './vistas.js';
import * as X from './extras.js';
import { rendimiento } from './rendimiento.js';
import { torneos27 } from './temporada27.js';
import { goles } from './goles.js';
import { anio } from './anio.js';
import { exLanus } from './exlanus.js';
import { mercado } from './mercado.js';
import { taller } from './taller.js';
import { zocalos } from './zocalos.js';
import { arrancar as numerosVivos } from './envivo.js';
import { trivia, once, desafio } from './juegos.js';
import { sala } from './mesa.js';
import { grilla, masomenos, conexiones } from './saber.js';
import { impostor } from './impostor.js';
import { album } from './album.js';
import { armalo } from './armalo.js';
import { oncetapado, quiensoy, bingo } from './masjuegos.js';
import { micarrera } from './micarrera.js';
import { temporadaActual } from './meses.js';
import { camisetas, camiseta, presidentes, glorias } from './museo.js';

const $ = (s) => document.querySelector(s);
const vista = $('#vista');

// ---------- Datos: se guardan en el dispositivo para abrir sin señal ----------
const CACHE = 'mg-datos', ARCHIVO = 'datos.json';
const local = async () => { const r = await (await caches.open(CACHE)).match(ARCHIVO); return r ? r.text() : null; };
const guardarLocal = async (t) => (await caches.open(CACHE)).put(ARCHIVO, new Response(t));
async function deRed() {
  const p = window.mgDatos; window.mgDatos = null; // lo que ya pidió pronto.js al abrir
  if (p) { let f; try { return await Promise.race([p, new Promise((_, no) => { f = setTimeout(() => no(new Error('tarda')), 40000); })]); } catch { /* se pide de nuevo */ } finally { clearTimeout(f); } }
  const corte = new AbortController(), t = setTimeout(() => corte.abort(), 40000);
  try { const r = await fetch(ARCHIVO, { cache: 'no-cache', signal: corte.signal }); if (!r.ok) throw new Error(r.status); return await r.text(); } finally { clearTimeout(t); }
}
const sirve = (t) => { try { const d = JSON.parse(t); return d.version === 7 ? d : null; } catch { return null; } };

// ---------- Secciones ----------
// Cada categoría: enlace, nombre, descripción y, si junta varias pantallas, las pestañas [enlace, nombre].
const GRUPOS = [['Hoy', [
  ['#inicio', 'Inicio', 'Buscador, próximo partido y dato del día'],
  ['#juegos', 'Juegos', 'Para jugar y compartir', [['#juegos', 'Todos'], ['#pregunta', 'La pregunta del día'], ['#armalo', 'Armá tu Lanús'], ['#micarrera', 'Tu carrera'], ['#grilla', 'La grilla'], ['#masomenos', 'Más o menos'], ['#conexiones', 'Conexiones'], ['#oncetapado', 'El once incompleto'], ['#quiensoy', '¿Quién soy?'], ['#bingo', 'Bingo granate'], ['#impostor', 'El impostor'], ['#desafio', 'Adiviná el jugador'], ['#trivia', 'Trivia'], ['#once', 'Once ideal'], ['#duelo', 'Mano a mano'], ['#album', 'El álbum']]],
  ['#proximo', 'Temporada', 'Calendario, tablas y simulador', [['#proximo', 'Calendario'], ['#torneos27', 'Tablas y torneos'], ['#anio', 'El año en números'], ['#duelo/tt', 'Comparar años']]],
  ['#plantel', 'Jugadores', 'El plantel, el mercado y todos los que pasaron por Lanús', [['#plantel', 'Plantel'], ['#jugadores', 'Todos los jugadores'], ['#rendimiento', 'Rendimiento'], ['#mercado', 'Mercado de pases'], ['#exlanus', 'Los ex hoy'], ['#glorias', 'Glorias']]],
  ['#noticias', 'Noticias', 'Medios partidarios y nacionales'],
  ['#mg', 'Nosotros', 'Transmisiones, programas y quiénes somos', [['#mg', 'Videos y transmisiones'], ['#equipo', 'El equipo'], ['#fuentes', 'Fuentes y privacidad']]],
]], ['Lanús', [
  ['#partidos', 'Partidos', 'Todos los partidos y los goles en video', [['#partidos', 'Partidos'], ['#goles', 'Goles en video']]],
  ['#rivales', 'Rivales', 'Historial contra cada equipo'],
  ['#tecnicos', 'Técnicos, árbitros y estadios', 'Cómo le fue a Lanús con cada uno', [['#tecnicos', 'Técnicos'], ['#arbitros', 'Árbitros'], ['#estadios', 'Estadios']]],
  ['#historia', 'Historia', 'Línea de tiempo, récords, títulos y camisetas', [['#historia', 'Línea de tiempo'], ['#records', 'Récords'], ['#hitos', 'Por cumplirse'], ['#temporadas', 'Año por año'], ['#torneos', 'Campeonatos'], ['#titulos', 'Títulos'], ['#camisetas', 'Camisetas'], ['#presidentes', 'Presidentes'], ['#datos', 'Datos de color']]],
]], ['Equipo', [
  ['#taller', 'Taller', 'Todo para preparar, transmitir y publicar', [['#zocalos', 'Zócalos'], ['#vivo', 'Modo transmisión'], ['#taller', 'Todo el taller']]],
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
  rendimiento: [rendimiento, '#rendimiento'], torneos27: [torneos27, '#torneos27'], goles: [goles, '#goles'], taller: [taller, '#taller'], zocalos: [zocalos, '#zocalos'],
  lugar: [lugar, '#records'], temporadas: [temporadas, '#temporadas'], anio: [anio, '#anio'], exlanus: [exLanus, '#exlanus'], mercado: [mercado, '#mercado'], menu: [(r) => V.menu(r, GRUPOS.filter((g) => g[0] !== 'Equipo' || esEquipo()).map(([g, l]) => [g, l.filter((x) => x[0] !== '#noticias' || esEquipo())])), '#menu'],
  juegos: [sala, '#juegos'], pregunta: [pregunta, '#pregunta'], fuentes: [fuentes, '#fuentes'], armalo: [armalo, '#armalo'], micarrera: [micarrera, '#micarrera'], grilla: [grilla, '#grilla'], masomenos: [masomenos, '#masomenos'], conexiones: [conexiones, '#conexiones'], oncetapado: [oncetapado, '#oncetapado'], quiensoy: [quiensoy, '#quiensoy'], bingo: [bingo, '#bingo'], impostor: [impostor, '#impostor'],
  duelo: [X.duelo, '#duelo'], album: [album, '#album'], trivia: [trivia, '#trivia'], once: [once, '#once'], datos: [X.datosColor, '#datos'], hitos: [X.hitos, '#hitos'], historia: [X.historia, '#historia'], clasico: [(r) => V.entidadFicha(r, 'r', 'banfield'), '#rivales'],
  camisetas: [camisetas, '#camisetas'], camiseta: [camiseta, '#camisetas'], presidentes: [presidentes, '#presidentes'], glorias: [glorias, '#glorias'], desafio: [desafio, '#desafio'],
  proximo: [temporadaActual, '#proximo'], previa: [X.previa, '#proximo'], vivo: [X.vivo, '#taller'], mg: [X.mg, '#mg'], equipo: [equipo, '#equipo'], noticias: [(r) => (esEquipo() ? X.noticias(r) : false), '#noticias'],
};

// El selector de época va solo en los historiales de rivales y en Partidos (pedido del usuario). El resto cuenta siempre todo.
const DEL_EQUIPO = new Set(['taller', 'zocalos', 'vivo']), CON_AVISO = new Set(['inicio', 'juegos']); // en estas dos, el aviso ya va adentro
const CON_EPOCA = new Set(['rivales', 'r', 'clasico', 'partidos', 'lugar', 'records']);
let epoca = 'todo'; try { epoca = localStorage.getItem('mg-epoca') ?? 'todo'; } catch { /* sin permiso para guardar */ }
const EPOCAS = [['todo', 'Todo'], ['prof', 'Profesionalismo'], ['amat', 'Amateurismo']];
const selector = () => el('div', { class: `epoca ${era}`, role: 'group', 'aria-label': 'Época' }, EPOCAS.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === era), onclick: () => { epoca = v; V.olvidarPeriodos(); try { localStorage.setItem('mg-epoca', v); } catch { /* sin permiso para guardar */ } ruta(); scrollTo(0, 0); } }, t)));


entrada();
const alturas = new Map(); let donde = null, pasos = 0, armado = false, seccionActual = '#inicio';
function ruta() {
  if (!D) return;
  if (!armado) { armado = true; armarSitio(() => (pasos > 0 ? history.back() : (location.hash = seccionActual))); }
  document.body.classList.add('activa');
  const [clave, id] = (location.hash.slice(1) || 'inicio').split('/'); document.body.classList.toggle('noche', clave === 'vivo'); document.body.classList.toggle('panel', location.hash === '#zocalos/aire'); const [fn, seccion] = RUTAS[clave] ?? RUTAS.inicio;
  const conEpoca = CON_EPOCA.has(clave); fijarEra(conEpoca && EPOCAS.some((x) => x[0] === epoca) ? epoca : 'todo');
  const raiz = el('div', { class: `hoja h-${clave}` }), nombre = fn(raiz, id && decodeURIComponent(id));
  if (nombre === false) { location.replace('#inicio'); return; }
  if (DEL_EQUIPO.has(clave)) { if (!esEquipo()) { fijarEquipo(true); if (esEquipo()) location.reload(); } } else if (!CON_AVISO.has(clave)) raiz.append(aviso());
  const cat = categoria(seccion);
  const tira = raiz.firstElementChild?.matches('.cab') ? raiz.firstElementChild : null, sub = id === undefined && cat?.[3] && cat[0] !== '#taller' && subnav(cat, seccion);
  if (tira) { if (conEpoca) tira.append(selector()); if (sub) tira.after(sub); }
  poner(vista, !tira && conEpoca && selector(), !tira && sub, raiz); animar(raiz); const act = vista.querySelector('.subnav [aria-current]'); if (act) act.parentNode.scrollLeft = act.offsetLeft - 40;
  const titulo = typeof nombre === 'string' ? nombre : nombreDe(seccion);
  document.title = clave === 'inicio' ? 'Momento Granate' : `${titulo} · Momento Granate`;
  contar(clave === 'inicio' ? 'Inicio' : titulo);
  seccionActual = seccion; marcarSitio(seccion, id !== undefined || clave === 'vivo');
}
let volviendo = false;
addEventListener('scroll', () => { if (donde !== null) alturas.set(donde, scrollY); }, { passive: true });
addEventListener('popstate', () => { volviendo = true; });
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) { volviendo = false; pasos++; clic = true; } });
let clic = false;
addEventListener('hashchange', () => {
  if (nueva && !ocupado()) return location.reload();
  const y = clic ? 0 : alturas.get(location.hash) ?? 0; if (!clic && volviendo) pasos = Math.max(0, pasos - 1);
  clic = volviendo = false; donde = null; pasar(() => { ruta(); scrollTo(0, y); donde = location.hash; });
});
history.scrollRestoration = 'manual';

function sinDatos() {
  poner(vista, el('div', { class: 'carga' }, el('img', { src: 'logo-chico.webp', alt: 'Momento Granate', width: 220 }), el('p', {}, 'La primera vez hace falta señal para bajar los datos.'), el('button', { type: 'button', onclick: () => location.reload() }, 'Probar de nuevo')));
}
const cartel = (t) => { if (nueva) return; const c = $('#cartel'); c.textContent = t; c.hidden = false; setTimeout(() => { c.hidden = true; }, 3500); };
async function actualizar(actual) {
  let t; try { t = await deRed(); } catch { return; } // sin señal: sigue con lo guardado
  if (t === actual && D) return;
  const d = sirve(t); if (!d) return;
  const y = scrollY; preparar(d); if (document.activeElement?.tagName !== 'INPUT') { ruta(); scrollTo(0, y); }
  await guardarLocal(t).catch(console.error);
  navigator.storage?.persist?.();
  if (actual) cartel('Datos actualizados');
}

// ---------- Versión nueva de la app ----------
// Se abre siempre con lo guardado y la nueva baja por detrás. Cuando está lista: si todavía no se tocó nada, se recarga sola;
// si se está usando, avisa con un botón y se pone al día al pasar a otra pantalla. Nunca interrumpe la planilla ni el modo transmisión.
const sw = navigator.serviceWorker; let habia = !!sw?.controller, nueva = false, tocado = false, registro;
for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { tocado = true; }, { passive: true });
const ocupado = () => /^#(vivo|taller|zocalos)/.test(location.hash) || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
function versionNueva() {
  if (!habia) { habia = true; return; } // primera visita: ya es la última
  if (!tocado && !ocupado()) return location.reload();
  nueva = true; const c = $('#cartel'); poner(c, el('span', {}, 'Hay una versión nueva de la app.'), el('button', { type: 'button', onclick: () => location.reload() }, 'Actualizar')); c.hidden = false;
}
sw?.addEventListener('controllerchange', versionNueva);
const buscarVersion = () => registro?.update().catch(() => {}); // sin señal: sigue con la guardada
setInterval(() => { if (document.visibilityState === 'visible') buscarVersion(); }, 600000);

const guardarApp = () => sw?.register('sw.js', { updateViaCache: 'none' }).then((x) => { registro = x; }).catch(console.error);
async function arrancar() {
  if (habia) guardarApp(); // en la primera visita se guarda después de mostrar, para que no compita con los datos
  const t = await local().catch(() => null), d = t && sirve(t);
  if (d) { preparar(d); ruta(); donde = location.hash; }
  await actualizar(t);
  donde = location.hash;
  numerosVivos();
  if (!habia) setTimeout(guardarApp, D ? 2500 : 0);
  if (!D) sinDatos(); else setTimeout(traerOtros, 6000); // queda guardado para usarlo sin señal
}
let ultima = Date.now();
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && D && Date.now() - ultima > 60000) { ultima = Date.now(); tocado = false; buscarVersion(); actualizar(await local().catch(() => null)); } });
arrancar().catch((e) => { console.error(e); if (!D) sinDatos(); });
