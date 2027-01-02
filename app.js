import { HAY_CUENTAS, HAY_AVISOS } from './claves.js';
import { el, poner, esEquipo, fijarEquipo, historiasVisibles, debutVisible } from './util.js';
import { aviso } from './anuncios.js';
import { entrada } from './enlaces.js';
import { contar, escuchar } from './visitas.js';
import { pregunta } from './pregunta.js';
import { temporadas } from './temporadas.js';
import { lugar } from './puestos.js';
import { armarSitio, marcarSitio, animar, pasar } from './sitio.js';
import { D, P, preparar, completar, completarUno, falta, alCompletar, era, fijarEra } from './datos.js';
import { unir } from './partes.js';
import { traerOtros } from './otros.js';
import * as V from './vistas.js';
import * as X from './extras.js';
import { rendimiento } from './rendimiento.js';
import { torneos27 } from './temporada27.js';
import { arrancarVivo, losTerminados } from './ahora.js';
import { sumar as sumarPartidos } from './sumar.js';
import { goles } from './goles.js';
import { anio } from './anio.js';
import { arrancar as numerosVivos } from './envivo.js';
import { sala } from './mesa.js';
import { firmar } from './cita.js';
import { temporadaActual } from './meses.js';
import { camisetas, camiseta, presidentes, glorias } from './museo.js';

// Pantallas con código propio, que se baja recién al entrar. archivo dice cuál.
const cargados = {}, tarde = (archivo, nombre) => Object.assign((r, id) => cargados[archivo][nombre](r, id), { archivo });
const conCuenta = (n) => Object.assign((r, id) => (HAY_CUENTAS ? cargados.hincha[n](r, id) : false), { archivo: 'hincha' });
const equipo = tarde('equipo', 'equipo'), fuentes = tarde('fuentes', 'fuentes'), avisos = Object.assign((r) => (HAY_AVISOS ? cargados.avisos.avisos(r) : false), { archivo: 'avisos' }), exLanus = tarde('exlanus', 'exLanus'), mercado = tarde('mercado', 'mercado'), taller = tarde('taller', 'taller'), zocalos = tarde('zocalos', 'zocalos'), trivia = tarde('juegos', 'trivia'), once = tarde('juegos', 'once'), desafio = tarde('juegos', 'desafio'), grilla = tarde('saber', 'grilla'), masomenos = tarde('saber', 'masomenos'), conexiones = tarde('saber', 'conexiones'), impostor = tarde('impostor', 'impostor'), formacion = tarde('formacion', 'formacion'), album = tarde('album', 'album'), armalo = tarde('armalo', 'armalo'), oncetapado = tarde('masjuegos', 'oncetapado'), quiensoy = tarde('masjuegos', 'quiensoy'), bingo = tarde('masjuegos', 'bingo'), micarrera = tarde('micarrera', 'micarrera'), vida = tarde('vida', 'vida'), historias = tarde('historias', 'historias'), cadena = tarde('cadena', 'cadena'), videoteca = tarde('videoteca', 'videoteca'), tanda = tarde('tanda', 'tandaJuego'), mi2027 = tarde('mi2027', 'mi2027');

const $ = (s) => document.querySelector(s);
const vista = $('#vista'); vista.tabIndex = -1; // para poder llevar ahí el foco

// ---------- Datos: se guardan en el dispositivo para abrir sin señal ----------
// Vienen en dos partes (ver partes.js). La primera vez se arranca con la primera; después, siempre con todo lo guardado.
const CACHE = 'mg-datos', BASE = 'datos.json', RESTO = 'resto.json';
const local = async () => { const c = await caches.open(CACHE), [a, b] = await Promise.all([BASE, RESTO].map(async (k) => (await c.match(k))?.text())); return a ? { a, b } : null; };
const guardarLocal = async (a, b) => { const c = await caches.open(CACHE); if (b) await c.put(RESTO, new Response(b)); await c.put(BASE, new Response(a)); };
async function deRed(que, url = que) {
  const p = window.mgPartes?.[que]; if (p) delete window.mgPartes[que]; // lo que ya pidió pronto.js al abrir
  if (p) { let f; try { return await Promise.race([p, new Promise((_, no) => { f = setTimeout(() => no(new Error('tarda')), 60000); })]); } catch { /* se pide de nuevo */ } finally { clearTimeout(f); } }
  const corte = new AbortController(), t = setTimeout(() => corte.abort(), 60000);
  try { const r = await fetch(url, { cache: 'no-cache', signal: corte.signal }); if (!r.ok) throw new Error(r.status); return await r.text(); } finally { clearTimeout(t); }
}
const leerParte = (t) => { try { return JSON.parse(t); } catch { return null; } };
const sirve = (t) => { const d = leerParte(t); return d && [7, 8].includes(d.version) ? d : null; }; // la 7 venía entera
const entero = (d, r) => (!d?.parte ? d : r?.sello === d.sello ? unir(d, r) : null);

// ---------- Secciones ----------
// Cada categoría: enlace, nombre, descripción y, si junta varias pantallas, las pestañas [enlace, nombre].
const GRUPOS = [['Hoy', [
  ['#inicio', 'Inicio', 'Buscador, próximo partido y dato del día'],
  ['#juegos', 'Juegos', 'Para jugar y compartir', [['#juegos', 'Todos'], ['#formacion', 'Tu formación'], ['#album', 'El álbum'], ['#pregunta', 'La pregunta del día'], ...(debutVisible() ? [['#debut', 'Camino al debut']] : []), ['#armalo', 'Armá tu Lanús'], ['#micarrera', 'Tu carrera granate'], ...(HAY_CUENTAS ? [['#ranking', 'Ranking'], ['#cuenta', 'Tu cuenta']] : []), ['#grilla', 'La grilla'], ['#masomenos', 'Más o menos'], ['#conexiones', 'Conexiones'], ['#oncetapado', 'El once incompleto'], ['#quiensoy', '¿Quién soy?'], ['#bingo', 'Bingo granate'], ['#cadena', 'La cadena'], ['#tanda', 'Copa Argentina'], ['#impostor', 'El impostor'], ['#desafio', 'Adiviná el jugador'], ['#trivia', 'Trivia'], ['#once', 'Once ideal'], ['#duelo', 'Mano a mano']]],
  ['#proximo', 'Temporada', 'Calendario, tablas y simulador', [['#proximo', 'Calendario'], ['#mi2027', 'Mi 2027'], ['#torneos27', 'Tablas y torneos'], ['#anio', 'El año en números'], ['#duelo/tt', 'Comparar años']]],
  ['#plantel', 'Jugadores', 'El plantel, el mercado y todos los que pasaron por Lanús', [['#plantel', 'Plantel'], ['#jugadores', 'Todos los jugadores'], ['#rendimiento', 'Rendimiento'], ['#mercado', 'Mercado de pases'], ['#exlanus', 'Los ex hoy'], ['#glorias', 'Glorias']]],
  ['#noticias', 'Noticias', 'Medios partidarios y nacionales'],
  ['#mg', 'Nosotros', 'Transmisiones, programas y quiénes somos', [['#mg', 'Videos y transmisiones'], ['#equipo', 'El equipo'], ...(HAY_AVISOS ? [['#avisos', 'Avisos al celular']] : []), ['#fuentes', 'Fuentes y privacidad']]],
]], ['Lanús', [
  ['#partidos', 'Partidos', 'Todos los partidos y los goles en video', [['#partidos', 'Partidos'], ['#goles', 'Goles en video'], ['#videoteca', 'La videoteca']]],
  ['#rivales', 'Rivales', 'Historial contra cada equipo'],
  ['#tecnicos', 'Técnicos, árbitros y estadios', 'Cómo le fue a Lanús con cada uno', [['#tecnicos', 'Técnicos'], ['#arbitros', 'Árbitros'], ['#estadios', 'Estadios']]],
  ['#historia', 'Historia', 'Línea de tiempo, récords, títulos y camisetas', [['#historia', 'Línea de tiempo'], ['#vida', 'Tu vida granate'], ...(historiasVisibles() ? [['#historias', 'Historias']] : []), ['#records', 'Récords'], ['#hitos', 'Por cumplirse'], ['#temporadas', 'Año por año'], ['#torneos', 'Campeonatos'], ['#titulos', 'Títulos'], ['#camisetas', 'Camisetas'], ['#presidentes', 'Presidentes'], ['#datos', 'Datos de color']]],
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
  vida: [vida, '#vida'], historias: [Object.assign((r, id) => (historiasVisibles() ? historias(r, id) : false), { archivo: 'historias' }), '#historias'], cadena: [cadena, '#cadena'], videoteca: [videoteca, '#videoteca'], tanda: [tanda, '#tanda'], copa: [tanda, '#tanda'], mi2027: [mi2027, '#mi2027'],
  cuenta: [conCuenta('cuenta'), '#cuenta'], ranking: [conCuenta('ranking'), '#ranking'], grupo: [conCuenta('grupo'), '#ranking'], hinchas: [conCuenta('hinchas'), '#cuenta'],
  juegos: [sala, '#juegos'], debut: [Object.assign((r) => (debutVisible() ? cargados.debut.debut(r) : false), { archivo: 'debut' }), '#debut'], pregunta: [pregunta, '#pregunta'], formacion: [formacion, '#formacion'], fuentes: [fuentes, '#fuentes'], armalo: [armalo, '#armalo'], micarrera: [micarrera, '#micarrera'], grilla: [grilla, '#grilla'], masomenos: [masomenos, '#masomenos'], conexiones: [conexiones, '#conexiones'], oncetapado: [oncetapado, '#oncetapado'], quiensoy: [quiensoy, '#quiensoy'], bingo: [bingo, '#bingo'], impostor: [impostor, '#impostor'],
  duelo: [X.duelo, '#duelo'], album: [album, '#album'], trivia: [trivia, '#trivia'], once: [once, '#once'], datos: [X.datosColor, '#datos'], hitos: [X.hitos, '#hitos'], historia: [X.historia, '#historia'], clasico: [(r) => V.entidadFicha(r, 'r', 'banfield'), '#rivales'],
  camisetas: [camisetas, '#camisetas'], camiseta: [camiseta, '#camisetas'], presidentes: [presidentes, '#presidentes'], glorias: [glorias, '#glorias'], desafio: [desafio, '#desafio'],
  proximo: [temporadaActual, '#proximo'], previa: [X.previa, '#proximo'], vivo: [X.vivo, '#taller'], mg: [X.mg, '#mg'], equipo: [equipo, '#equipo'], avisos: [avisos, '#avisos'], noticias: [(r) => (esEquipo() ? X.noticias(r) : false), '#noticias'],
};

// El selector de época va solo en los historiales de rivales y en Partidos (pedido del usuario). El resto cuenta siempre todo.
const DEL_EQUIPO = new Set(['taller', 'zocalos', 'vivo']), CON_AVISO = new Set(['inicio', 'juegos']); // en estas dos, el aviso ya va adentro
const CON_EPOCA = new Set(['rivales', 'r', 'clasico', 'partidos', 'lugar', 'records']);
let epoca = 'todo'; try { epoca = localStorage.getItem('mg-epoca') ?? 'todo'; } catch { /* sin permiso para guardar */ }
const EPOCAS = [['todo', 'Todo'], ['prof', 'Profesionalismo'], ['amat', 'Amateurismo']];
const selector = () => el('div', { class: `epoca ${era}`, role: 'group', 'aria-label': 'Época' }, EPOCAS.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === era), onclick: () => { epoca = v; V.olvidarPeriodos(); try { localStorage.setItem('mg-epoca', v); } catch { /* sin permiso para guardar */ } ruta(); scrollTo(0, 0); } }, t)));


entrada();
const alturas = new Map(); let donde = null, pasos = 0, armado = false, seccionActual = '#inicio';
// Las que salen igual con la primera parte de los datos: se comprobó una por una. Las demás esperan a que llegue todo.
const LIGERAS = new Set(['inicio', 'jugadores', 'plantel', 'rivales', 'tecnicos', 'arbitros', 'estadios', 'torneos', 'titulos', 'partidos', 'historia', 'hitos', 'torneos27', 'camisetas', 'presidentes', 'glorias', 'pregunta', 'formacion', 'fuentes', 'equipo', 'avisos', 'menu', 'mg', 'j', 'r', 'dt', 'a', 'e', 'clasico', 'lugar']);
const conSesion = () => { try { return Boolean(localStorage.getItem('mg-sesion')); } catch { return false; } };
let esperando = false, fallo = false; const cargando = () => el('div', { class: 'hoja' }, el('p', { class: 'nada', role: 'status' }, 'Cargando…'));
const armada = (l, clave) => l.classList.contains(`h-${clave}`); // la cabecera que ya vino escrita es la de esta pantalla
function ruta() {
  if (!D) return; window.mgLista = true;
  if (!armado) { armado = true; firmar(); armarSitio(() => (pasos > 0 ? history.back() : (location.hash = seccionActual))); }
  document.body.classList.add('activa');
  const [clave, id] = (location.hash.slice(1) || 'inicio').split('/'); document.body.classList.toggle('noche', clave === 'vivo'); document.body.classList.toggle('panel', location.hash === '#zocalos/aire'); const [fn, seccion] = RUTAS[clave] ?? RUTAS.inicio;
  const liviana = vista.querySelector('.liviana'); document.body.classList.toggle('sin-entrada', !!liviana);
  const suyo = falta && clave === 'p' && liviana?.dataset.resto, este = suyo && P.find((x) => x.id === decodeURIComponent(id)); if (este) completarUno(este, JSON.parse(suyo));
  if (falta && !LIGERAS.has(clave) && !este?.entero) {
    if (fallo) { fallo = false; sinDatos(); return; }
     if (fn.archivo) import(`./${fn.archivo}.js`).catch(() => {}); // se va bajando mientras llegan los datos
    if (!liviana || !armada(liviana, clave)) poner(vista, cargando()); if (!esperando) { esperando = true; alCompletar(() => { esperando = false; ruta(); }); } marcarSitio(seccion, id !== undefined); return; }
  if (fn.archivo && !cargados[fn.archivo]) {
    poner(vista, cargando()); marcarSitio(seccion, id !== undefined);
    import(`./${fn.archivo}.js`).then((m) => { cargados[fn.archivo] = m; if ((location.hash.slice(1) || 'inicio').split('/')[0] === clave) ruta(); }).catch((e) => { console.error(e); if ((location.hash.slice(1) || 'inicio').split('/')[0] === clave) sinDatos('No se pudo abrir. Revisá la señal.'); });
    return;
  }
  const escrito = clave === 'inicio' && liviana?.querySelector('#buscar'), foco = escrito && document.activeElement === escrito; if (escrito?.value) V.estado('buscar', { q: '' }).q = escrito.value;
  const conEpoca = CON_EPOCA.has(clave); fijarEra(conEpoca && EPOCAS.some((x) => x[0] === epoca) ? epoca : 'todo');
  const raiz = el('div', { class: `hoja h-${clave}` }), nombre = fn(raiz, id && decodeURIComponent(id));
  if (nombre === false) { location.replace('#inicio'); return; }
  if (DEL_EQUIPO.has(clave)) { if (!esEquipo()) { fijarEquipo(true); if (esEquipo()) location.reload(); } } else if (!CON_AVISO.has(clave)) raiz.append(aviso());
  const cat = categoria(seccion);
  const tira = raiz.firstElementChild?.matches('.cab') ? raiz.firstElementChild : null, sub = id === undefined && cat?.[3] && cat[0] !== '#taller' && subnav(cat, seccion);
  if (tira) { if (conEpoca) tira.append(selector()); if (sub) tira.after(sub); }
  poner(vista, !tira && conEpoca && selector(), !tira && sub, raiz); if (foco) { const c = vista.querySelector('#buscar'); c.focus(); c.setSelectionRange(c.value.length, c.value.length); } animar(raiz); const act = vista.querySelector('.subnav [aria-current]'); if (act) act.parentNode.scrollLeft = act.offsetLeft - 40;
  const titulo = typeof nombre === 'string' ? nombre : nombreDe(seccion);
  document.title = clave === 'inicio' ? 'Momento Granate' : `${titulo} · Momento Granate`;
  vista.setAttribute('aria-label', clave === 'inicio' ? 'Inicio' : titulo);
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
  clic = volviendo = false; donde = null; pasar(() => { ruta(); scrollTo(0, y); donde = location.hash; if (document.activeElement === document.body) vista.focus({ preventScroll: true }); }); // el teclado y los lectores siguen desde la pantalla nueva
});
history.scrollRestoration = 'manual';

function sinDatos(texto = 'La primera vez hace falta señal para bajar los datos.') {
  poner(vista, el('div', { class: 'carga' }, el('img', { src: 'logo-chico.webp', alt: 'Momento Granate', width: 220 }), el('p', {}, texto), el('button', { type: 'button', onclick: () => location.reload() }, 'Probar de nuevo')));
}
const cartel = (t) => { if (nueva) return; const c = $('#cartel'); c.textContent = t; c.hidden = false; setTimeout(() => { c.hidden = true; }, 3500); };
// Los partidos recién terminados se suman a los datos hasta que se cargan en la base (sumar.js).
const alDia = (d) => { try { return sumarPartidos(d, losTerminados()); } catch (e) { console.error(e); return d; } };
let pendiente = false;
async function reunir() {
  if (falta) { alCompletar(reunir); return; } const t = await local().catch(() => null), d = t && entero(sirve(t.a), leerParte(t.b)); if (!d) return; const x = alDia(d); if (x === d || JSON.stringify(Object.keys(x.vivos)) === JSON.stringify(Object.keys(D.vivos ?? {})) && JSON.stringify(x.vivos) === JSON.stringify(D.vivos)) return;
  const pasa = () => { pendiente = false; preparar(x); const y = scrollY; ruta(); scrollTo(0, y); }; if (!ocupado()) pasa(); else if (!pendiente) { pendiente = true; addEventListener('hashchange', () => setTimeout(pasa, 0), { once: true }); }
}
async function actualizar(tengo) {
  let a; try { a = await deRed(BASE); } catch { return; } // sin señal: sigue con lo guardado
  if (tengo && a === tengo.a && D && !falta) return;
  const d = sirve(a); if (!d) return;
  if (!D) { preparar(d); ruta(); donde = location.hash; numerosVivos(); }
  let b = null, r = null;
  if (d.parte) { try { b = await deRed(RESTO, `${RESTO}?v=${d.sello}`); r = leerParte(b); if (r?.sello !== d.sello) throw new Error('No es del mismo día'); } catch { if (esperando) sinDatos(); else fallo = true; return; } }
  if (falta && D.sello === d.sello && !losTerminados().length) completar(r); else { const y = scrollY; preparar(alDia(entero(d, r))); if (document.activeElement?.tagName !== 'INPUT') { ruta(); scrollTo(0, y); } }
  await guardarLocal(a, b).catch(console.error);
  navigator.storage?.persist?.();
  if (tengo) cartel('Datos actualizados');
}

// ---------- Versión nueva de la app ----------
// Se abre siempre con lo guardado y la nueva baja por detrás. Cuando está lista: si todavía no se tocó nada, se recarga sola;
// si recién se refrescó, también, aunque se haya tocado: el que refresca quiere ver lo último. Si se está usando, avisa con un botón y se pone al día al pasar a otra pantalla. Nunca interrumpe la planilla ni el modo transmisión.
const sw = navigator.serviceWorker; let habia = !!sw?.controller, nueva = false, tocado = false, registro;
for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { tocado = true; }, { passive: true });
// Mirando la transmisión o con una ventana abierta no se redibuja: se cortaría.
const ocupado = () => !!document.querySelector('.tv iframe, dialog[open]') || /^#(vivo|taller|zocalos)/.test(location.hash) || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
const refresco = performance.getEntriesByType('navigation')[0]?.type === 'reload', recien = () => refresco && performance.now() < 45000;
// Vuelve a abrir en la misma pantalla y a la misma altura.
const ALTURA = 'mg-altura', recargar = () => { try { sessionStorage.setItem(ALTURA, JSON.stringify([location.hash, scrollY])); } catch { /* sin permiso */ } location.reload(); };
const mismaAltura = () => { try { const [h, y] = JSON.parse(sessionStorage.getItem(ALTURA)) ?? []; sessionStorage.removeItem(ALTURA); if (h === location.hash && y) scrollTo(0, y); } catch { /* arranca desde arriba */ } };
function versionNueva() {
  if (!habia) { habia = true; return; } // primera visita: ya es la última
  if ((!tocado || recien()) && !ocupado()) return recargar();
  nueva = true; const c = $('#cartel'); poner(c, el('span', {}, 'Hay una versión nueva de la app.'), el('button', { type: 'button', onclick: recargar }, 'Actualizar')); c.hidden = false;
}
sw?.addEventListener('controllerchange', versionNueva);
const buscarVersion = () => registro?.update().catch(() => {}); // sin señal: sigue con la guardada
setInterval(() => { if (document.visibilityState === 'visible') buscarVersion(); }, 60000);

escuchar();
const guardarApp = () => sw?.register('sw.js', { updateViaCache: 'none' }).then((x) => { registro = x; }).catch(console.error);
async function arrancar() {
  if (habia) guardarApp(); // en la primera visita se guarda después de mostrar, para que no compita con los datos
  const t = await local().catch(() => null), d = t && entero(sirve(t.a), leerParte(t.b));
  if (d) { preparar(alDia(d)); ruta(); mismaAltura(); donde = location.hash; numerosVivos(); }
  await actualizar(t); arrancarVivo(reunir, () => { if (!ocupado() && /^#?(inicio|previa|proximo|$)/.test(location.hash)) { const y = scrollY; ruta(); scrollTo(0, y); } });
  donde = location.hash;
  if (!habia) setTimeout(guardarApp, D ? 2500 : 0);
  if (!D) sinDatos(); else { setTimeout(traerOtros, 6000); if (HAY_CUENTAS && conSesion()) setTimeout(() => import('./cuenta.js').then((c) => { c.vigila(); c.arranca(() => { if (!ocupado()) { const y = scrollY; ruta(); scrollTo(0, y); } }); }).catch(() => {}), 1500); } // queda guardado para usarlo sin señal
}
// La bienvenida, al que entra por primera vez por el inicio y todavía no tocó nada.
setTimeout(() => import('./bienvenida.js').then((m) => { const ver = (n) => { if (!m.esNuevo() || tocado || n > 20) return; if (D && /^#?(inicio)?$/.test(location.hash) && !ocupado()) m.bienvenida(); else setTimeout(ver, 700, n + 1); }; ver(0); }).catch(() => {}), 1600);
if (HAY_AVISOS) setTimeout(() => import('./avisos.js').then((m) => m.repasar()).catch(() => {}), 9000);
let ultima = Date.now();
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible') buscarVersion(); if (document.visibilityState === 'visible' && D && Date.now() - ultima > 60000) { ultima = Date.now(); tocado = false; actualizar(await local().catch(() => null)); } });
arrancar().catch((e) => { console.error(e); if (!D) sinDatos(); });
