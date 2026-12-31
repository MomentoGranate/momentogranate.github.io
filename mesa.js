// Base común de los juegos: el azar que se repite para todos, lo guardado en el dispositivo, el marco de cada juego y la sala.
import { el, poner, norm, papelitos, apellido } from './util.js';
import { D, C, primeros } from './datos.js';
import { cab, sec } from './vistas.js';
import { hoyISO, compartirBoton } from './extras.js';
import { placaJuego } from './compartir.js';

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
export const porId = (id) => D.J.find((j) => j.id === id);
let repes, deRepes;
// Apellido solo; si lo comparten dos jugadores conocidos, con el nombre.
export const corto = (j) => { if (deRepes !== D) { deRepes = D; repes = new Map(); for (const x of D.J) if (x.t[C.pj] >= 20) { const a = apellido(x.n, primeros()); repes.set(a, (repes.get(a) ?? 0) + 1); } } const a = apellido(j.n, primeros()); return repes.get(a) > 1 ? `${j.n.split(' ')[0]} ${a}` : a; };
export const solo = (j) => apellido(j.n, primeros());
// Caja para escribir un apellido y elegir de la lista.
export function buscador(alElegir, usados = []) {
  const caja = el('input', { type: 'search', placeholder: 'Escribí el apellido', 'aria-label': 'Buscar jugador', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), op = el('ul', { class: 'lista' }), us = new Set(usados);
  caja.addEventListener('input', () => { const q = norm(caja.value).split(/\s+/).filter(Boolean), l = q.join('').length > 1 ? D.J.filter((x) => x.t[C.pj] && q.every((p) => x.b.includes(p))).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 8) : [];
    poner(op, l.map((x) => el('li', {}, el('button', { type: 'button', class: 'hito', disabled: us.has(x.id), onclick: () => alElegir(x) }, el('span', { class: 'mini' }, x.n[0]), el('span', {}, el('span', { class: 'nom' }, x.n), us.has(x.id) && el('span', { class: 'sub' }, 'Ya lo usaste')), el('span'))))); });
  return { caja, nodo: el('div', { class: 'busca-j' }, el('div', { class: 'buscar chico' }, caja), op) };
}

// ---------- Marco de cada juego: el de hoy, igual para todos, y partidas libres ----------
// crear(e, libre) completa la partida nueva (e ya trae la semilla); pintar(caja, e, m) la dibuja. m: ver, guardar, cerrar y nueva.
export function mesa(raiz, { clave, titulo, sub, reglas, crear, pintar }) {
  const K = `mg-j-${clave}`, caja = el('div', { class: 'juego' }), g = Object.assign({ hoy: null, libre: null, modo: 'hoy', racha: 0, ult: '' }, leer(K, {}));
  const graba = () => guardar(K, g), nuevo = (libre) => { const e = { dia: libre ? '' : hoyISO(), s: libre ? Math.floor(Math.random() * 2 ** 31) : semilla(clave + hoyISO()) }; crear(e, libre); return e; };
  const ver = () => {
    const libre = g.modo === 'libre'; if (!libre && g.hoy?.dia !== hoyISO()) g.hoy = null;
    const m = { libre, ver, guardar: graba, racha: g.racha, nueva: () => { g.libre = nuevo(true); graba(); ver(); scrollTo({ top: 0 }); }, cerrar: (bien) => { const e = g[g.modo]; if (e.fin) return; e.fin = bien ? 'si' : 'no'; if (!libre) { g.racha = g.ult === hoyISO() ? g.racha : g.ult === ayer() ? g.racha + 1 : 1; g.ult = hoyISO(); } graba(); if (bien) papelitos(); } };
    const mesaDe = el('div', { class: 'tablero' });
    const dibujar = () => { g[g.modo] ??= nuevo(libre); m.racha = g.racha; pintar(mesaDe, g[g.modo], m); };
    try { dibujar(); } catch (err) { console.error(err); g[g.modo] = null; poner(mesaDe); dibujar(); } // una partida guardada que ya no sirve (cambió la base): se reparte de nuevo
    graba();
    poner(caja, el('div', { class: 'renglon-juego' }, el('div', { class: 'grupo', role: 'group', 'aria-label': 'Modo' }, [['hoy', 'El de hoy'], ['libre', 'Libre']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === g.modo), onclick: () => { g.modo = v; ver(); } }, t))), el('details', { class: 'reglas' }, el('summary', {}, 'Cómo se juega'), el('ul', {}, reglas.map((r) => el('li', {}, r))))), mesaDe);
  };
  poner(raiz, cab(titulo, sub), caja); ver();
}
// Pie de una partida terminada. cuadros: filas de letras (v verde, a amarillo, r rojo, g gris) para compartir sin contar las respuestas.
const EMOJI = { v: '🟩', a: '🟨', r: '🟥', g: '⬜', b: '🟦', m: '🟪' };
export function final(m, { titulo, numero, texto, img, cuadros = [], nombre, h, extra, imagen }) {
  const reto = `${titulo}${m.libre ? '' : ` del ${hoyISO().split('-').reverse().slice(0, 2).join('/')}`}`;
  const copiar = el('button', { type: 'button', class: 'boton claro', onclick: async () => { const t = [`${reto}: ${numero}`, ...cuadros.map((f) => [...f].map((c) => EMOJI[c]).join('')), `${location.origin}${location.pathname}#${h}`].join('\n'); try { await navigator.clipboard.writeText(t); copiar.textContent = 'Copiado'; } catch { copiar.textContent = 'No se pudo copiar'; } } }, 'Copiar el texto');
  return el('div', { class: 'fin fin-juego' }, el('b', {}, numero), el('p', { class: 'tit' }, texto), !m.libre && el('p', {}, m.racha > 1 ? `Llevás ${m.racha} días seguidos jugando. ` : '', 'Mañana hay otro.'), extra, el('div', { class: 'acciones' }, compartirBoton('Compartir', imagen ?? (() => placaJuego(reto, String(numero), img ?? texto, cuadros)), nombre), copiar, m.libre && el('button', { type: 'button', class: 'boton claro', onclick: m.nueva }, 'Jugar otra vez')));
}

// ---------- La sala: todos los juegos juntos ----------
const HOY = [['armalo', 'Armá tu Lanús', 'Te sale un año, elegís un jugador. Con los once, a jugar la Libertadores.'], ['micarrera', 'Tu carrera granate', 'De las inferiores al retiro. ¿Terminás como ídolo?'], ['grilla', 'La grilla', 'Nueve casilleros y un jugador que cumpla las dos cosas.'], ['masomenos', 'Más o menos', '¿Tiene más o menos que el anterior? Hasta que falles.'], ['conexiones', 'Conexiones', 'Dieciséis jugadores, cuatro grupos escondidos.'], ['oncetapado', 'El once incompleto', 'Un partido para recordar. ¿Quiénes jugaron?'], ['quiensoy', '¿Quién soy?', 'Tres jugadores, por los clubes donde pasaron.'], ['bingo', 'Bingo granate', 'Van saliendo jugadores y los ubicás en el cartón.']];
const SIEMPRE = [['#impostor', 'El impostor', 'Para jugar en grupo con un solo celular'], ['#trivia', 'Trivia', '¿Cuánto sabés de Lanús?'], ['#once', 'Once ideal', 'Armalo y compartilo'], ['#duelo', 'Mano a mano', 'Jugadores, técnicos y rivales'], ['#album', 'Figuritas', 'El álbum granate']];
export function sala(raiz) {
  const hoy = hoyISO(), d = leer('mg-desafio', {}), est = (g) => (g?.hoy?.dia === hoy ? (g.hoy.fin ? 'Jugado' : 'Empezado') : 'Sin jugar');
  const l = [...HOY.map(([k, t, s]) => { const g = leer(`mg-j-${k}`, {}); return [`#${k}`, t, s, est(g), g.ult === hoy || g.ult === ayer() ? g.racha : 0]; }), ['#desafio', 'Adiviná el jugador', 'Una foto borrosa y seis pistas.', d.dia === hoy ? (d.fin ? 'Jugado' : d.mal?.length ? 'Empezado' : 'Sin jugar') : 'Sin jugar', d.ult === hoy || d.ult === ayer() ? d.racha : 0]];
  const n = l.filter((x) => x[3] === 'Jugado').length;
  poner(raiz, cab('Juegos', n === l.length ? 'Completaste todos los de hoy' : n ? `Hoy jugaste ${n} de ${l.length}` : 'Nueve por día, los mismos para todos'),
    el('div', { class: 'sala' }, l.map(([h, t, s, e, r]) => el('a', { href: h, class: `mesa-j ${e === 'Jugado' ? 'hecho' : ''}` }, el('b', { class: 'tit' }, t), el('span', {}, s), el('small', {}, e, r > 1 && `, ${r} días seguidos`)))),
    sec('Sin límite', el('div', { class: 'accesos' }, SIEMPRE.map(([h, t, s]) => el('a', { href: h }, el('b', { class: 'tit' }, t), el('span', {}, s))))),
    el('p', { class: 'chica' }, 'En los de arriba también hay partidas libres. Lo que jugás queda en este dispositivo.'));
}

