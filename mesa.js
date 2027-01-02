// Base común de los juegos: el azar que se repite para todos, lo guardado en el dispositivo, el marco de cada juego, el final y la sala.
import { suceso } from './visitas.js';
import { el, poner, norm, papelitos, apellido, mini, plural, miles } from './util.js';
import { D, C, primeros } from './datos.js';
import { sec } from './vistas.js';
import { hoyISO, compartirBoton } from './extras.js';
import { aviso } from './anuncios.js';
import { invitaAlbum } from './invita.js';
import { HAY_CUENTAS } from './claves.js';
import { SITIO_WEB } from './enlaces.js';
import { arte, insignia } from './arte.js';
import { perfil, nivelDe, premiar, anunciar, son, botonSonido, barraXP, medallas, subir, LOGROS, figus } from './premios.js';

// ---------- Azar con semilla: la misma fecha da el mismo juego en todos los dispositivos ----------
export const semilla = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };
// e: cualquier objeto con s (la semilla). Queda guardada con la partida, así se puede seguir donde quedó.
export const tirar = (e) => { e.s = (e.s + 0x6D2B79F5) | 0; let t = Math.imul(e.s ^ (e.s >>> 15), 1 | e.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const uno = (e, l) => l[Math.floor(tirar(e) * l.length)];
export const mezcla = (e, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(tirar(e) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// De una lista, n para hoy: se recorre entera, mezclada, antes de repetir. En las partidas libres, al azar.
export const turno = (e, l, n = 1) => { if (!e.dia) return mezcla(e, l).slice(0, n); const d = Math.round(Date.parse(`${e.dia}T00:00:00Z`) / 864e5), por = Math.floor(l.length / n), v = Math.floor(d / por), k = (d % por) * n; return mezcla({ s: v * 7919 }, l).slice(k, k + n); };

export const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio: no pasa nada */ } };
const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- Jugadores ----------
let indice, deIndice;
export const porId = (id) => { if (deIndice !== D) { deIndice = D; indice = new Map(D.J.map((j) => [j.id, j])); } return indice.get(id); };
let repes, deRepes;
// Apellido solo; si lo comparten dos jugadores conocidos, con el nombre.
export const corto = (j) => { if (deRepes !== D) { deRepes = D; repes = new Map(); for (const x of D.J) if (x.t[C.pj] >= 20) { const a = apellido(x.n, primeros()); repes.set(a, (repes.get(a) ?? 0) + 1); } } const a = apellido(j.n, primeros()); return repes.get(a) > 1 ? `${j.n.split(' ')[0]} ${a}` : a; };
export const solo = (j) => apellido(j.n, primeros());
// Caja para escribir un apellido y elegir de la lista. Con las flechas y Enter también se elige.
export function buscador(alElegir, usados = [], texto = 'Escribí el apellido') {
  const caja = el('input', { type: 'search', placeholder: texto, 'aria-label': 'Buscar jugador', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done' }), op = el('ul', { class: 'lista sugeridos' }), us = new Set(usados);
  caja.addEventListener('input', () => { const q = norm(caja.value).split(/\s+/).filter(Boolean), l = q.join('').length > 1 ? D.J.filter((x) => x.t[C.pj] && q.every((p) => x.b.includes(p))).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 7) : [];
    poner(op, l.map((x) => el('li', {}, el('button', { type: 'button', class: 'hito', disabled: us.has(x.id), onclick: () => alElegir(x) }, mini(x), el('span', {}, el('span', { class: 'nom' }, x.n), us.has(x.id) && el('span', { class: 'sub' }, 'Ya lo usaste')), el('span')))), q.join('').length > 2 && !l.length && el('li', { class: 'chica' }, 'Nadie con ese nombre jugó oficialmente en Lanús.')); });
  caja.addEventListener('keydown', (e) => { const b = [...op.querySelectorAll('button:not(:disabled)')]; if (!b.length) return; if (e.key === 'Enter') { e.preventDefault(); b[0].click(); } else if (e.key === 'ArrowDown') { e.preventDefault(); b[0].focus(); } });
  op.addEventListener('keydown', (e) => { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); const b = [...op.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); (b[i] ?? caja).focus(); });
  return { caja, nodo: el('div', { class: 'busca-j' }, el('div', { class: 'buscar chico' }, caja), op) };
}
// Fila de ayudas: [dibujo, texto, cuántas quedan, qué hacer]
export const ayudas = (l) => el('div', { class: 'ayudas' }, l.filter(Boolean).map(([d, t, n, fn, on]) => el('button', { type: 'button', disabled: !n, 'aria-pressed': on === undefined ? null : String(!!on), onclick: () => { son('da'); fn(); } }, insignia(d), el('span', {}, t), el('b', {}, n))));
export const vidas = (n, de) => el('span', { class: 'vidas', role: 'img', 'aria-label': n === 1 ? 'Te queda un error' : `Te quedan ${n} errores` }, Array.from({ length: de }, (_, i) => el('i', { class: i < n ? '' : 'no' })));

// ---------- Marco de cada juego ----------
export const portadaJuego = (k, titulo, sub) => el('div', { class: `portada-j pj-${k}` }, el('div', { class: 'pj-texto' }, el('h1', { class: 'tit' }, titulo), el('p', {}, sub)), arte(k));
export const comoSeJuega = (reglas) => el('details', { class: 'reglas' }, el('summary', {}, 'Cómo se juega'), el('ul', {}, reglas.map((r) => el('li', {}, r))));
// crear(e, libre, modo) completa la partida nueva (e ya trae la semilla y, en las libres, el nivel); pintar(caja, e, m) la dibuja.
// pestanas: las que se muestran y en qué orden; la primera es la que abre. niveles: [clave, texto] para las partidas libres. modos: otros además de "El de hoy" y "Libre". version: si cambia, se descartan las partidas a medio jugar.
export function mesa(raiz, { clave, titulo, sub, reglas, crear, pintar, niveles, rotuloNiveles = 'Nivel', modos = [], pestanas = [['hoy', 'El de hoy'], ['libre', 'Libre'], ...modos], version = 1 }) {
  const K = `mg-j-${clave}`, caja = el('div', { class: `juego j-${clave}` }), g = Object.assign({ hoy: null, libre: null, modo: pestanas[0][0], racha: 0, ult: '', v: version }, leer(K, {}));
  if (g.v !== version) { for (const x of pestanas) g[x[0]] = null; g.v = version; }
  if (!pestanas.some(([x]) => x === g.modo)) g.modo = pestanas[0][0];
  const graba = () => guardar(K, g), nuevo = (modo) => { const libre = modo !== 'hoy', e = { dia: libre ? '' : hoyISO(), s: libre ? Math.floor(Math.random() * 2 ** 31) : semilla(clave + hoyISO()) }; if (niveles && modo === 'libre') e.nv = niveles.some(([k]) => k === g.nivel) ? g.nivel : niveles[0][0]; crear(e, libre, modo); return e; };
  let recien = false;
  const ver = () => {
    const modo = g.modo, libre = modo !== 'hoy'; if (!libre && g.hoy?.dia !== hoyISO()) g.hoy = null;
    const m = { clave, libre, modo, ver, guardar: graba, racha: g.racha, get recien() { return recien; }, visto: () => { recien = false; }, nueva: () => { g[modo] = nuevo(modo); graba(); ver(); document.querySelector('.portada-j')?.scrollIntoView({ block: 'start' }); },
      cerrar: (bien, x = {}) => { const e = g[modo]; if (e.fin) return; e.fin = bien ? 'si' : 'no'; if (!libre) { g.racha = g.ult === hoyISO() ? g.racha : g.ult === ayer() ? g.racha + 1 : 1; g.ult = hoyISO(); } e.pr = premiar({ k: clave, libre, bien, racha: g.racha, hoy: hoyISO(), ...x }); recien = true; graba(); suceso(`juego-${clave}-${libre ? 'libre' : 'hoy'}`, `Terminaron ${titulo}${libre ? ' (libre)' : ''}`); son(bien ? 'gana' : 'pierde'); if (bien) papelitos(); } };
    const mesaDe = el('div', { class: 'tablero' });
    const dibujar = () => { g[modo] ??= nuevo(modo); m.racha = g.racha; pintar(mesaDe, g[modo], m); };
    try { dibujar(); } catch (err) { console.error(err); g[modo] = null; poner(mesaDe); dibujar(); } // una partida guardada que ya no sirve (cambió la base): se reparte de nuevo
    graba();
    const empezada = g[modo];
    poner(caja, el('div', { class: 'barra-juego' }, el('div', { class: 'grupo', role: 'group', 'aria-label': 'Modo' }, pestanas.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === modo), onclick: () => { son('toque'); g.modo = v; ver(); } }, t))), g.racha > 1 && (g.ult === hoyISO() || g.ult === ayer()) && el('span', { class: 'racha-j' }, insignia('fuego'), `${g.racha} días`), botonSonido()),
      niveles && modo === 'libre' && el('div', { class: 'grupo suelto niveles', role: 'group', 'aria-label': rotuloNiveles }, niveles.map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === (empezada.nv ?? niveles[0][0])), onclick: () => { son('toque'); g.nivel = k; m.nueva(); } }, t))),
      mesaDe, comoSeJuega(reglas));
  };
  poner(raiz, portadaJuego(clave, titulo, sub), caja); ver();
}

// ---------- El final de una partida ----------
// cuadros: filas de letras (v verde, a amarillo, r rojo, g gris) para compartir sin contar las respuestas. imagen: la que se comparte, con placa() de app/compartir.js.
const EMOJI = { v: '🟩', a: '🟨', r: '🟥', g: '⬜', b: '🟦', m: '🟪' };
export function final(m, { titulo, numero, texto, cuadros = [], nombre, h, extra, imagen }) {
  const reto = `${titulo}${m.libre ? '' : ` del ${hoyISO().split('-').reverse().slice(0, 2).join('/')}`}`, e = leer(`mg-j-${m.clave}`, {})[m.modo] ?? {}, pr = e.pr, nuevo = m.recien; if (nuevo) { m.visto(); if (pr?.logros.length) setTimeout(() => anunciar(pr.logros), 900); }
  const copiar = el('button', { type: 'button', class: 'boton claro', onclick: async () => { const t = [`${reto}: ${numero}`, ...cuadros.map((f) => [...f].map((c) => EMOJI[c]).join('')), `${location.origin}${location.pathname}#${h}`].join('\n'); try { await navigator.clipboard.writeText(t); copiar.textContent = 'Copiado'; } catch { copiar.textContent = 'No se pudo copiar'; } } }, 'Copiar el texto');
  const sigue = !m.libre && HOY.find(([k]) => k !== m.clave && estadoDe(k) !== 'Jugado'), num = el('b', { class: 'num-f' }, String(numero)); if (nuevo && /^\d+$/.test(String(numero))) subir(num, +numero);
  return el('div', { class: `fin fin-juego ${nuevo ? 'recien' : ''} ${e.fin === 'si' ? 'gano' : ''}` }, num, el('p', { class: 'tit' }, texto),
    cuadros.length > 0 && el('div', { class: 'cuadros', 'aria-hidden': 'true' }, cuadros.map((f) => el('div', {}, [...f].map((c, i) => el('i', { class: `q-${c}`, estilo: { '--i': i } }))))), extra, pr && premio(pr, nuevo),
    !m.libre && el('p', {}, m.racha > 1 ? `Llevás ${m.racha} días seguidos jugando. ` : '', 'Mañana hay otro.'),
    el('div', { class: 'acciones' }, m.libre && el('button', { type: 'button', class: 'boton', onclick: m.nueva }, 'Jugar otra vez'), compartirBoton('Compartir', imagen, nombre, { texto: `${reto}: ${numero}. ${SITIO_WEB}/#${h}` }), copiar),
    aviso(`juego-${m.clave}`),
    sigue && el('a', { class: 'sigue-j', href: `#${sigue[0]}` }, arte(sigue[0]), el('span', {}, 'Seguí con', el('b', { class: 'tit' }, sigue[1]))));
}
function premio(pr, nuevo) {
  const a = nivelDe(pr.antes), b = nivelDe(pr.xp), sob = perfil().sobres;
  return el('div', { class: 'premio' }, el('div', { class: 'premio-xp' }, el('span', {}, pr.sube ? `¡Subiste a ${b.n}!` : b.n), el('b', {}, `+${pr.xp - pr.antes}`)), barraXP(pr.sube || !nuevo ? (nuevo ? 0 : b.parte) : a.parte, b.parte), el('div', { class: 'premio-pie' }, el('span', {}, b.b ? `Faltan ${miles(b.falta)} puntos para ${nivelDe(b.b).n}` : 'Llegaste a lo más alto'), pr.rec && el('span', { class: 'rec-j' }, 'Tu mejor marca')), pr.sobres > 0 && sob > 0 && el('a', { href: '#album', class: 'gana-sobre' }, insignia('sobre'), el('span', {}, `Ganaste ${pr.sobres === 1 ? 'un sobre' : `${pr.sobres} sobres`} de figuritas`)));
}

// ---------- La sala: todos los juegos juntos ----------
export const HOY = [['armalo', 'Armá tu Lanús', 'Un año, un jugador. Con los once, a la Libertadores.'], ['micarrera', 'Tu carrera granate', 'De las inferiores al retiro.'], ['grilla', 'La grilla', 'Un jugador que cumpla las dos cosas.'], ['desafio', 'Adiviná el jugador', 'Ocho intentos y una foto tapada.'], ['masomenos', 'Más o menos', '¿Más o menos que el anterior?'], ['conexiones', 'Conexiones', 'Dieciséis jugadores, cuatro grupos.'], ['trivia', 'Trivia', 'Diez preguntas contra el reloj.'], ['oncetapado', 'El once incompleto', 'Un partido inolvidable. ¿Quiénes jugaron?'], ['quiensoy', '¿Quién soy?', 'Tres misterios y tarjetas para dar vuelta.'], ['bingo', 'Bingo granate', 'Vos contra la máquina.'], ['cadena', 'La cadena', 'De una época a otra, de compañero en compañero.'], ['tanda', 'Copa Argentina', 'Por penales, con el plantel de hoy o con los de siempre.']];
const CUANTOS = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'][HOY.length], CUANTOS_M = CUANTOS[0].toUpperCase() + CUANTOS.slice(1);
const GRUPO = [['#impostor', 'El impostor', 'En grupo, con un solo celular'], ['#grilla', 'La grilla de a dos', 'Un ta-te-ti: gana el que hace tres en línea', 'grilla']], SIEMPRE = [['#once', 'Once ideal', 'Con química y una final para jugar'], ['#duelo', 'Mano a mano', 'Jugadores, técnicos y rivales']];
const estadoDe = (k) => { const g = leer(`mg-j-${k}`, {}); return g.hoy?.dia === hoyISO() ? (g.hoy.fin ? 'Jugado' : 'Empezado') : ''; };
const carta = (x, clase = '') => el('a', { href: `#${x.k}`, class: `carta-j pj-${x.k} ${x.e === 'Jugado' ? 'hecho' : ''} ${clase}` }, arte(x.k), el('div', { class: 'carta-pie' }, el('b', { class: 'tit' }, x.t), el('span', {}, x.s)), (x.e || x.r > 1) && el('small', {}, x.e || '', x.r > 1 && el('span', { class: 'racha-j' }, insignia('fuego'), x.r)));
const deHoy = () => HOY.map(([k, t, s]) => { const g = leer(`mg-j-${k}`, {}); return { k, t, s, e: estadoDe(k), r: g.ult === hoyISO() || g.ult === ayer() ? g.racha : 0 }; });
// Los juegos en el inicio: todos, en una fila que se pasa con el dedo. Primero el empezado, después los que faltan.
export function juegosDeHoy() {
  const l = deHoy(), n = l.filter((x) => x.e === 'Jugado').length, orden = (x) => (x.e === 'Empezado' ? 0 : x.e ? 2 : 1);
  return sec('Los juegos de hoy', el('p', { class: 'sub' }, n === l.length ? `Completaste los ${CUANTOS}. Mañana hay otros.` : n ? `Jugaste ${n} de ${l.length}.` : `${CUANTOS_M} por día, los mismos para todos.`), el('div', { class: 'fila-j' }, [...l].sort((a, b) => orden(a) - orden(b)).map((x) => carta(x))), el('a', { href: '#juegos', class: 'ver' }, 'Todos los juegos, tu nivel y el álbum'));
}
// Solo la primera vez: hasta que se cierra o se termina un juego.
const bienvenida = (p, n) => { if (p.xp > 0 || n > 0 || leer('mg-j-bienvenida', 0)) return null; const c = el('aside', { class: 'arranque' }, el('h2', { class: 'tit' }, 'Cómo funciona'), el('ol', {}, [['balon', 'Jugás', 'Cada juego te da puntos y subís de nivel.'], ['sobre', 'Ganás un sobre', 'Arrancás con tres y sumás uno por cada juego del día.'], ['album', 'Llenás el álbum', 'Con las figuritas de los jugadores de Lanús.']].map(([d, t, s]) => el('li', {}, insignia(d), el('div', {}, el('b', {}, t), s)))), el('button', { type: 'button', class: 'boton claro', onclick: () => { guardar('mg-j-bienvenida', 1); c.remove(); } }, 'Entendido')); return c; };
// La cuenta, en una franja: antes de entrar invita; después lleva al ranking.
const invitaCuenta = () => { const yo = leer('mg-sesion', null)?.yo; return el('a', { href: yo ? '#ranking' : '#cuenta', class: 'invita-cta' }, insignia('corona'), el('span', {}, el('b', { class: 'tit' }, yo ? yo.apodo : 'Entrá al ranking'), el('span', {}, yo ? 'Mirá cómo venís en Tu carrera y con tu grupo.' : 'Con Google: ranking de Tu carrera, grupos con amigos y el álbum a salvo.'))); };
export function sala(raiz) {
  const p = perfil(), nv = nivelDe(p.xp), l = deHoy(), n = l.filter((x) => x.e === 'Jugado').length, van = Object.keys(p.logros).length, sig = l.find((x) => x.e === 'Empezado') ?? l.find((x) => !x.e);
  const suelta = ([h, t, s, k], i) => el('a', { href: h, class: `carta-j pj-${k ?? h.slice(1)} ${k ? 'de-a-dos' : ''}`, onclick: k ? () => { const g = leer(`mg-j-${k}`, {}); guardar(`mg-j-${k}`, { ...g, modo: 'dos' }); } : () => {} }, arte(k ?? h.slice(1)), el('div', { class: 'carta-pie' }, el('b', { class: 'tit' }, t), el('span', {}, s)), h === '#album' && p.sobres > 0 && el('small', {}, plural(p.sobres, 'sobre', 'sobres')));
  poner(raiz, el('div', { class: 'perfil-j' }, el('div', { class: 'galon' }, el('b', {}, nv.i + 1)), el('div', { class: 'perfil-t' }, el('h1', { class: 'tit' }, nv.n), barraXP(nv.parte, nv.parte), el('p', {}, nv.b ? `${miles(p.xp)} puntos. Faltan ${miles(nv.falta)} para ${nivelDe(nv.b).n}.` : `${miles(p.xp)} puntos. Llegaste a lo más alto.`)), el('div', { class: 'perfil-n' }, el('a', { href: '#album' }, insignia('sobre'), el('b', {}, p.sobres), p.sobres === 1 ? 'sobre' : 'sobres'), el('a', { href: '#album' }, insignia('album'), el('b', {}, Object.keys(figus()).length), 'figuritas'), el('button', { type: 'button', onclick: () => document.querySelector('.medallas')?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, insignia('copa'), el('b', {}, van), 'logros'))),
    bienvenida(p, n),
    el('div', { class: 'jornada' }, el('p', {}, n === l.length ? `Completaste los ${CUANTOS} de hoy. Mañana hay otros.` : n ? `Hoy jugaste ${n} de ${l.length}` : `${CUANTOS_M} por día, los mismos para todos`), el('div', { class: 'diez-d', 'aria-hidden': 'true' }, l.map((x) => el('i', { class: x.e === 'Jugado' ? 'si' : '' })))),
    el('div', { class: 'naipes' }, sig && carta(sig, 'primera'), l.filter((x) => x !== sig).map((x) => carta(x))), HAY_CUENTAS && invitaCuenta(), invitaAlbum(), aviso(),
    sec('Con amigos', el('div', { class: 'naipes chicos' }, GRUPO.map(suelta))), sec('Sin límite', el('div', { class: 'naipes chicos' }, SIEMPRE.map(suelta))),
    sec(`Logros: ${van} de ${LOGROS.length}`, medallas(p.logros)),
    el('p', { class: 'chica' }, `Cada juego del día suma puntos y un sobre de figuritas. Si completás los ${CUANTOS}, el último te da tres. En las partidas libres, un sobre cada tres. ${leer('mg-sesion', null)?.yo ? 'Se guarda en tu cuenta.' : 'Todo queda en este dispositivo.'}`));
}
