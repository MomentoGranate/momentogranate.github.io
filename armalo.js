// Armá tu Lanús: sale un año del club, se elige un jugador de ese plantel y, con los once, se juega la Copa Libertadores.
import { el, poner, mini, imagen, escudoLanus, plural, quieto } from './util.js';
import { D, C, oficiales, jugadoresEn, balance } from './datos.js';
import { puestoDe } from './carrera.js';
import { posicionesDe, enUnaLinea } from './posiciones.js';
import { insignia } from './arte.js';
import { son } from './premios.js';
import { FASES, gano, empezar, terminado, jugarTodo, enVivo, minuto, crearGrupo, tablaGrupo, figuraDe, dec1 } from './partidito.js';
import { placa } from './compartir.js';
import { mesa, final, uno, porId, corto, solo, leer, guardar } from './mesa.js';

// Lugares de la cancha: k es el puesto de PUESTOS (0 arquero, 1 y 3 laterales, 2 central, 5 defensivo, 6 ofensivo, 8 extremo, 9 centrodelantero).
const L = (x, y, k) => ({ x, y, k });
export const FORMAS = {
  '4-3-3': [L(50, 91, 0), L(87, 69, 1), L(62, 74, 2), L(38, 74, 2), L(13, 69, 3), L(50, 53, 5), L(77, 45, 6), L(23, 45, 6), L(83, 21, 8), L(50, 14, 9), L(17, 21, 8)],
  '4-4-2': [L(50, 91, 0), L(87, 69, 1), L(62, 74, 2), L(38, 74, 2), L(13, 69, 3), L(62, 51, 5), L(38, 51, 5), L(86, 42, 6), L(14, 42, 6), L(65, 17, 9), L(35, 17, 9)],
  '4-2-3-1': [L(50, 91, 0), L(87, 69, 1), L(62, 74, 2), L(38, 74, 2), L(13, 69, 3), L(65, 54, 5), L(35, 54, 5), L(84, 32, 8), L(50, 36, 6), L(16, 32, 8), L(50, 13, 9)],
  '3-5-2': [L(50, 91, 0), L(75, 73, 2), L(50, 76, 2), L(25, 73, 2), L(88, 48, 1), L(63, 53, 5), L(37, 53, 5), L(12, 48, 3), L(50, 35, 6), L(65, 16, 9), L(35, 16, 9)],
};
export const NOMBRE = { 0: 'Arquero', 1: 'Lateral derecho', 2: 'Defensor central', 3: 'Lateral izquierdo', 5: 'Volante defensivo', 6: 'Volante ofensivo', 8: 'Extremo', 9: 'Centrodelantero' };
export const SIGLA = { 0: 'ARQ', 1: 'LD', 2: 'DFC', 3: 'LI', 5: 'VOL', 6: 'OFE', 8: 'EXT', 9: 'DEL' };
// Cuánto pierde un jugador fuera de su puesto. Lo que no está no se permite.
const PIERDE = { 0: { 0: 0 }, 1: { 1: 0, 2: 7, 3: 7, 5: 9 }, 2: { 2: 0, 1: 7, 3: 7, 5: 8 }, 3: { 3: 0, 2: 7, 1: 7, 5: 9 }, 4: { 1: 3, 2: 2, 3: 3, 5: 9 }, 5: { 5: 0, 6: 4, 2: 9, 1: 9, 3: 9 }, 6: { 6: 0, 5: 5, 8: 4, 9: 9 }, 7: { 5: 2, 6: 2, 8: 8 }, 8: { 8: 0, 6: 4, 9: 5 }, 9: { 9: 0, 8: 5, 6: 9 }, 10: { 9: 2, 8: 3, 6: 8 }, 11: {} };
// Las posiciones en las que jugó de verdad: en la principal rinde todo; en las otras, casi todo.
const EN = { Arquero: 0, 'Lateral derecho': 1, 'Defensor central': 2, 'Líbero': 2, 'Back derecho': 2, 'Back izquierdo': 2, 'Lateral izquierdo': 3, 'Volante central': 5, 'Volante interno': 5, 'Centrojás': 5, 'Half derecho': 5, 'Half izquierdo': 5, 'Volante ofensivo': 6, 'Volante por derecha': 6, 'Volante por izquierda': 6, Extremo: 8, 'Extremo derecho': 8, 'Extremo izquierdo': 8, 'Wing derecho': 8, 'Wing izquierdo': 8, Mediapunta: 9, 'Delantero centro': 9, 'Interior derecho': 9, 'Interior izquierdo': 9 };
export function cabe(x, k) { const l = posicionesDe(x.j).map((q) => EN[q.p]), a = PIERDE[x.pu]?.[k], b = l[0] === k ? 0 : l.includes(k) ? 2 : undefined; return a === undefined ? b : b === undefined ? a : Math.min(a, b); }

// ---------- La fuerza de cada uno en un año: sus números en el club, más la jerarquía ----------
// La jerarquía (0 a 1) sale del mejor valor de mercado que tuvo y de sus partidos en la selección mayor.
// Lo que los números no muestran lo corrige el equipo de Momento Granate: puntos de más o de menos, siempre o en un año.
const AJUSTE = {
  'jose-maria-canale': { va: 2, 2025: 9, 2026: 10 }, 'rodrigo-castillo': { va: 10, 2026: 14 }, 'dylan-aquino': { va: 4, 2024: 2 }, 'diego-valeri': { va: 6, 2011: 5, 2022: 3 },
  'mario-regueiro': { va: 5 }, 'julio-cesar-soler': { va: 6 }, 'nicolas-pasquini': { va: -5 },
};
// Media puesta a mano, año por año, según edad, lesiones, titularidad y títulos de cada temporada.
const FIJA = {
  'lautaro-acosta': { 2006: 72, 2007: 82, 2008: 80, 2013: 87, 2014: 87, 2015: 92, 2016: 95, 2017: 95, 2018: 92, 2019: 87, 2020: 84, 2021: 83, 2022: 83, 2023: 77, 2024: 73, 2025: 70 },
  'ariel-miguel-ibagaza': { 1994: 66, 1995: 87, 1996: 95, 1997: 96 }, 'hugo-alberto-morales': { 1995: 84, 1996: 95, 1997: 90, 1998: 86, 1999: 84, 2003: 72 },
};
const FUERTES = /^(Argentina|Uruguay|Brasil|Italia|Francia|Colombia|Paraguay|Chile)$/;
let jers, deJer; const jerarquia = (j) => {
  if (deJer !== D) { deJer = D; jers = new Map(); const v = new Map(); for (const m of D.mercado) if (m[2] !== null && m[14]) v.set(m[2], Math.max(v.get(m[2]) ?? 0, m[14])); for (const x of D.J) { const val = v.get(x.i), sel = x.fuera.filter((f) => f[0] === 1).reduce((s, f) => s + (+f[3] || 1) * (FUERTES.test(f[1]) ? 1 : 0.4), 0); jers.set(x, Math.max(val ? Math.min(1, 0.1 + 0.9 * Math.sqrt(val / 5e6)) : 0.42, sel ? Math.min(1, 0.55 + Math.sqrt(sel) * 0.09) : 0)); } }
  return jers.get(j);
};
const TIPO = (pu) => (pu === 0 ? 0 : pu <= 4 ? 1 : pu <= 5 ? 2 : pu <= 8 ? 3 : 4);
const memo = new Map(); let deMemo;
export function plantelDe(y) {
  if (deMemo !== D) { deMemo = D; memo.clear(); } if (memo.has(y)) return memo.get(y);
  const ps = oficiales().filter((p) => p.anio === y && p.jugado), b = balance(ps), n = Math.max(ps.length, 20), firme = 1 - Math.min(1, b.gc / Math.max(1, b.pj) / 2.1);
  const l = jugadoresEn(ps).filter((x) => x.pj >= 5 && puestoDe(x.j) !== 11).map((x) => {
    const pu = puestoDe(x.j), t = TIPO(pu), peso = Math.min(1, x.pj / 12), gp = (x.g / x.pj) * peso, ap = (x.a / x.pj) * peso, tj = x.j.t, carrera = Math.min(1, Math.sqrt(tj[C.pj] / 250)), eq = Math.max(0, Math.min(1, (b.ef - 35) / 30)), me = Math.min(1, x.pj / (n * 0.75));
    const sinGol = t === 0 && x.pj ? ps.filter((p) => p.gr === 0 && p.ap.some((a) => a[0] === x.j.i && a[1] === 0)).length / x.pj : 0;
    const aporte = [Math.min(1, sinGol / 0.42), Math.min(1, 0.2 + firme * 0.95 + (gp + ap) * 1.3), Math.min(1, 0.4 + eq * 0.25 + (gp + ap) * 1.5), Math.min(1, 0.34 + gp * 1.5 + ap * 1.5), Math.min(1, 0.2 + gp * 1.5 + ap * 0.7)][t] * (0.55 + 0.45 * peso), aj = AJUSTE[x.j.id];
    const f = 44.5 + 14 * me + 14 * aporte + 6 * carrera + 4 * eq + 15 * jerarquia(x.j) + (aj ? aj[y] ?? aj.va : 0);
    return { j: x.j, pu, pj: x.pj, g: x.g, a: x.a, f: FIJA[x.j.id]?.[y] ?? Math.round(Math.max(50, f > 88 ? Math.min(97, 88 + (f - 88) * 0.6) : f)) };
  }).sort((a, z) => a.pu - z.pu || z.f - a.f);
  const r = { y, l, b }; memo.set(y, r); return r;
}
const EPOCAS = { 1990: 'Desde 1990', 2007: 'Desde 2007', 0: 'Toda la historia' };
export const aniosDe = (desde) => { const r = []; for (let y = Math.max(1920, +desde); y <= D.anio; y++) if (y !== 1929 && plantelDe(y).l.length >= 14) r.push(y); return r; };

// ---------- Los técnicos: qué mejora cada uno sale de cómo le fue en Lanús ----------
const TOQUE = { arco: ['la defensa', (k) => k <= 3], gol: ['el ataque', (k) => k >= 8], medio: ['el mediocampo', (k) => k === 5 || k === 6], todo: ['a todos', () => true] };
let tecs, deTecs;
export const tecnicos = () => { if (deTecs !== D) { deTecs = D; const l = D.DT.map((x) => ({ x, b: balance(x.ps.filter((p) => p.T.oficial && p.jugado && p.gl !== null)), fin: x.ps.at(-1).anio })).filter((q) => q.b.pj >= 50 && q.fin >= 1977), md = (f) => l.map(f).sort((a, b) => a - b)[Math.floor(l.length / 2)], gc = md((q) => q.b.gc / q.b.pj), gf = md((q) => q.b.gf / q.b.pj), ef = [...l].sort((a, b) => b.b.ef - a.b.ef).slice(0, 4); tecs = l.map((q) => { const d = gc - q.b.gc / q.b.pj, a = q.b.gf / q.b.pj - gf, t = ef.includes(q) ? 'todo' : d > 0.04 && d >= a ? 'arco' : a > 0.04 ? 'gol' : 'medio'; return { id: q.x.id, n: q.x.n, x: q.x, t, m: t === 'todo' ? 1 : 3, b: q.b }; }); } return tecs; };
const tresDT = (e) => { const z = { s: e.s ^ 0x5bd1e995 }, r = []; while (r.length < 3) { const q = uno(z, tecnicos()); if (!r.includes(q.id) && r.filter((id) => tecnicos().find((w) => w.id === id).t === q.t).length < 1) r.push(q.id); } return r; };
export const suma = (e, k) => { const q = tecnicos().find((w) => w.id === e.dt); return q && TOQUE[q.t][1](k) ? q.m : 0; };

// ---------- El sorteo ----------
export const libresDe = (e) => FORMAS[e.fo].map((x, i) => ({ ...x, i })).filter((x) => !e.o[x.i]);
export const sirven = (e, y) => { const us = new Set(e.o.filter(Boolean).map((x) => x.id)), li = libresDe(e); return plantelDe(y).l.filter((x) => !us.has(x.j.id) && li.some((q) => cabe(x, q.k) !== undefined)); };
export function sortear(e) { const A = aniosDe(e.ep).filter((y) => y !== e.y && !e.sal.includes(y) && sirven(e, y).length); e.y = uno(e, A.length ? A : aniosDe(e.ep).filter((y) => sirven(e, y).length)); e.sal.push(e.y); e.el = null; }
export const crear = (e, libre) => Object.assign(e, { dts: tresDT(e), dt: '',  fo: '4-3-3', ep: libre ? leer('mg-armalo-ep', '1990') : '1990', mem: false, o: Array(11).fill(null), y: null, sal: [], otra: 3, el: null, r: null, v: 0 });
export function poneEn(e, id, i) { const x = e.y && plantelDe(e.y).l.find((q) => q.j.id === id), k = FORMAS[e.fo][i].k; if (!x) return; e.o[i] = { id, y: e.y, f: Math.min(99, x.f - cabe(x, k) + suma(e, k)), g: x.g / x.pj, as: x.a / x.pj, k }; e.y = null; e.el = null; if (e.o.every(Boolean)) { e.r = []; e.co = 1; crearGrupo(e); } }

export function armalo(raiz) {
  let girando = null;
  mesa(raiz, { clave: 'armalo', titulo: 'Armá tu Lanús', sub: 'Once de distintas épocas y una Copa Libertadores', crear, version: 3,
    reglas: ['Primero elegís uno de tres técnicos. Lo que mejora cada uno sale de cómo le fue en Lanús: goles a favor, goles en contra y efectividad.', 'Sale un año al azar y elegís un jugador de ese plantel. Once vueltas, once jugadores.', 'Podés pedir otro año tres veces en toda la partida.', 'La fuerza, de 50 a 96, sale de los números de cada uno ese año (partidos, goles, asistencias, vallas invictas y cómo le fue al equipo) y de su jerarquía: valor de mercado, selección y lo que opinamos en Momento Granate.', 'Cada uno dice en qué posiciones jugó. En la principal rinde todo; en las otras, casi todo; en un lugar que no es el suyo, bastante menos.', 'Después viene el grupo: cuatro equipos y pasan los dos primeros. Siguen octavos, cuartos, semifinal y final. Los partidos son inventados.', 'Antes de cada partido te decimos cómo juega el rival y elegís el planteo: cada uno le gana a una forma de jugar y sufre con otra. Podés cambiarlo en el entretiempo y decidís otra vez a los 70.', 'En "De memoria" no ves la fuerza de nadie.'],
    pintar: (caja, e, m) => {
      if (e.o.some((x) => x && !porId(x.id))) throw new Error('partida vieja');
      const F = FORMAS[e.fo], n = e.o.filter(Boolean).length, medio = () => { const h = e.o.filter(Boolean); return h.length ? Math.round(h.reduce((s, x) => s + x.f, 0) / h.length) : '-'; };
      const ele = e.el && plantelDe(e.y).l.find((x) => x.j.id === e.el), va = (i) => ele && !e.o[i] && cabe(ele, F[i].k) !== undefined;
      const cancha = el('div', { class: 'cancha armada' }, F.map((l, i) => { const x = e.o[i], j = x && porId(x.id); return el(va(i) ? 'button' : 'div', { class: `lugar ${va(i) ? 'posible' : ''} ${x ? 'lleno' : ''}`, type: va(i) ? 'button' : null, 'aria-label': va(i) ? `Poner de ${NOMBRE[l.k].toLowerCase()}` : null, estilo: { left: `${l.x}%`, top: `${l.y}%` }, onclick: () => { if (!va(i) || !e.el) return; poneEn(e, e.el, i); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); } }, x ? [mini(j), !e.mem || e.r ? el('small', {}, x.f) : null, el('b', {}, solo(j)), el('i', {}, x.y)] : el('span', { class: 'mini' }, SIGLA[l.k])); }));
      if (e.r) return copa(caja, e, m, medio, cancha);
      if (!e.dt) return poner(caja, el('p', { class: 'consigna centro' }, 'Elegí al técnico'), el('div', { class: 'banco-dt' }, e.dts.map((id) => { const q = tecnicos().find((w) => w.id === id); return el('button', { type: 'button', onclick: () => { e.dt = id; son('linea'); m.guardar(); m.ver(); } }, q.x.foto ? imagen(q.x) : el('span', { class: 'sin-dt' }, insignia('dt')), el('b', { class: 'tit' }, q.n), el('span', {}, `${q.b.pj} partidos, ${Math.round(q.b.ef)}% de los puntos`), el('strong', {}, `+${q.m} ${q.t === 'todo' ? '' : 'en '}${TOQUE[q.t][0]}`)); })));
      const girar = () => { sortear(e); m.guardar(); if (quieto()) return m.ver(); const A = aniosDe(e.ep); let k = 0; clearInterval(girando); const b = caja.querySelector('.ruleta b'); caja.querySelectorAll('.ruleta button').forEach((x) => { x.disabled = true; }); girando = setInterval(() => { if (!b.isConnected) return clearInterval(girando); b.textContent = A[Math.floor(Math.random() * A.length)]; son('gira'); if (++k > 14) { clearInterval(girando); m.ver(); } }, 55); };
      const previa = n === 0 && !e.y && el('div', { class: 'ajustes' }, el('div', { class: 'grupo suelto', role: 'group', 'aria-label': 'Dibujo' }, Object.keys(FORMAS).map((f) => el('button', { type: 'button', 'aria-pressed': String(f === e.fo), onclick: () => { e.fo = f; m.guardar(); m.ver(); } }, f))),
        m.libre && el('div', { class: 'grupo suelto', role: 'group', 'aria-label': 'Época' }, Object.entries(EPOCAS).reverse().map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === String(e.ep)), onclick: () => { e.ep = k; guardar('mg-armalo-ep', k); m.guardar(); m.ver(); } }, t))),
        el('div', { class: 'grupo', role: 'group', 'aria-label': 'Dificultad' }, [[false, 'Con la fuerza a la vista'], [true, 'De memoria']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === e.mem), onclick: () => { e.mem = v; m.guardar(); m.ver(); } }, t))));
      const P = e.y && plantelDe(e.y), hay = P && new Set(sirven(e, e.y).map((x) => x.j.id));
      const ruleta = el('div', { class: `ruleta ${e.y ? 'salio' : ''}` }, el('span', {}, e.y ? 'Te salió' : n ? `Van ${n} de 11` : 'Sale un año'), el('b', {}, e.y ?? '¿?'), e.y ? el('p', {}, `${plural(P.b.pj, 'partido', 'partidos')}: ${P.b.g} ganados, ${P.b.e} empatados y ${P.b.p} perdidos`) : el('p', {}, n ? `Fuerza del equipo: ${e.mem ? 'sorpresa' : medio()}` : 'y elegís uno de ese plantel'), e.y ? el('button', { type: 'button', class: 'boton claro', disabled: !e.otra, onclick: () => { e.otra--; girar(); } }, e.otra ? `Otro año (${e.otra === 1 ? 'queda 1' : `quedan ${e.otra}`})` : 'Sin más cambios') : el('button', { type: 'button', class: 'boton', onclick: girar }, n ? 'Girar otra vez' : 'Girar'));
      const lista = P && el('div', { class: 'elegibles' }, ele ? el('p', { class: 'consigna' }, `¿Dónde ponés a ${corto(ele.j)}? Tocá un lugar de la cancha.`) : el('p', { class: 'consigna' }, 'Elegí uno'), el('ul', { class: 'lista' }, P.l.map((x) => { const si = hay.has(x.j.id); return el('li', {}, el('button', { type: 'button', class: `elegible ${e.el === x.j.id ? 'sel' : ''}`, disabled: !si, 'aria-pressed': String(e.el === x.j.id), onclick: () => { const li = libresDe(e).filter((q) => cabe(x, q.k) !== undefined), ideal = li.filter((q) => cabe(x, q.k) === 0); if (li.length === 1 || (ideal.length && new Set(ideal.map((q) => q.k)).size === 1 && li.length === ideal.length)) { poneEn(e, x.j.id, li[0].i); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); return; } e.el = e.el === x.j.id ? null : x.j.id; const y = scrollY; m.ver(); scrollTo(0, y); if (e.el) document.querySelector('.cancha.armada')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, mini(x.j), el('span', {}, el('span', { class: 'nom' }, x.j.n), el('span', { class: 'sub' }, [`${x.pj} PJ`, x.g > 0 && plural(x.g, 'gol', 'goles'), x.a > 0 && plural(x.a, 'asistencia', 'asistencias')].filter(Boolean).join(', ')), el('span', { class: 'sub pos-l' }, enUnaLinea(x.j))), el('span', { class: 'fuerza' }, e.mem ? '?' : x.f))); })));
      poner(caja, previa, el('div', { class: 'armado' }, el('div', {}, ruleta, lista), cancha));
    } });
}

const cierra = (e, m) => { const g = e.r.filter(gano).length; m.cerrar(e.v === 7 && gano(e.r[6]), { pts: (g + (e.v === 7 && gano(e.r[6]) ? 3 : 0)) / 9, marca: g, d: { g } }); };
function copa(caja, e, m, medio, cancha) {
  const R = (id) => D.R.find((x) => x.id === id), jugando = e.r.length > e.v, t = e.v, G = e.r.slice(0, t).filter(gano).length, listo = !jugando && t > 0 && terminado(e), camp = t === 7 && gano(e.r[6]);
  const arriba = () => document.querySelector('.juego')?.scrollIntoView({ block: 'start' });
  if (jugando) return enVivo(caja, { e, p: e.r.at(-1), once: e.o, lugares: FORMAS[e.fo], i: t, guarda: m.guardar, sigue: () => { e.v = e.r.length; if (terminado(e)) cierra(e, m); m.guardar(); m.ver(); arriba(); } });
  const filas = e.r.slice(0, t).map((p, i) => { const r = R(p.r); return el('li', { class: `cruce-c ${gano(p) ? 'G' : p.gl === p.gr && !p.pen ? 'E' : 'P'}` }, el('small', {}, FASES[i]), el('div', {}, escudoLanus('esc-c'), el('b', {}, `${p.gl}-${p.gr}`), mini(r), el('span', {}, r.n)), (p.a.length > 0 || p.pen) && el('p', {}, p.pen && `${p.pen[0] > p.pen[1] ? 'Pasás' : 'Quedás afuera'} por penales, ${p.pen[0]}-${p.pen[1]}. `, p.a.map(([min, id]) => `${corto(porId(id))} ${minuto(min)}`).join(', '))); });
  const nombreR = (id) => (id === 'lanus' ? 'Lanús' : R(id).n), grupo = () => el('table', { class: 'grupo-c' }, el('caption', {}, 'El grupo'), el('thead', {}, el('tr', {}, ['', 'PJ', 'DIF', 'PTS'].map((x) => el('th', { scope: 'col' }, x)))), el('tbody', {}, tablaGrupo(e, Math.min(3, t)).map((x, i) => el('tr', { class: `${i < 2 ? 'pasa' : ''} ${x.i ? '' : 'yo'}` }, el('th', { scope: 'row' }, x.i ? mini(R(x.id)) : escudoLanus('esc-c'), nombreR(x.id)), el('td', {}, x.pj), el('td', {}, x.gf - x.gc > 0 ? `+${x.gf - x.gc}` : x.gf - x.gc), el('td', {}, el('b', {}, x.pts))))));
  if (!listo) return poner(caja, el('div', { class: 'copa' }, el('div', { class: 'avance' }, el('span', {}, `Fuerza del equipo: ${medio()}. DT: ${tecnicos().find((w) => w.id === e.dt)?.n ?? 'sin técnico'}`), el('span', {}, t ? plural(G, 'ganado', 'ganados') : 'A la cancha')), t < 4 && grupo(), el('ol', { class: 'camino' }, filas), el('div', { class: 'acciones centrado' }, el('button', { type: 'button', class: 'boton', onclick: () => { empezar(e); m.guardar(); m.ver(); arriba(); } }, `Jugar: ${FASES[t]}`), el('button', { type: 'button', class: 'boton claro', onclick: () => { jugarTodo(e, e.o); e.v = e.r.length; cierra(e, m); m.guardar(); m.ver(); arriba(); } }, 'Simular todo junto'))), cancha);
  const g = new Map(); for (const p of e.r) for (const a of p.a) g.set(a[1], (g.get(a[1]) ?? 0) + 1); const [id, n] = [...g].sort((a, b) => b[1] - a[1])[0] ?? [];
  const fig = figuraDe(e, e.o), texto = camp ? (G === 7 ? 'Campeón ganando los siete' : 'Campeón de la Libertadores') : t === 3 ? 'Afuera en la fase de grupos' : `Afuera en ${FASES[t - 1].toLowerCase().replace(/^(semi)?final$/, 'la $&')}`;
  poner(caja, el('div', { class: 'copa' }, final(m, { titulo: 'Armá tu Lanús', numero: `${G} de 7`, texto, nombre: 'arma-tu-lanus', h: 'armalo', cuadros: [e.r.map((p) => (gano(p) ? 'v' : p.gl === p.gr && !p.pen ? 'a' : 'r')).join('').padEnd(7, 'g')], extra: el('p', { class: 'figura' }, imagen(porId(fig.id), 'cara-f'), el('span', {}, `La figura: ${porId(fig.id).n}, con ${dec1(fig.n)} de promedio. ${id ? `Goleador: ${porId(id).n}, con ${n}. ` : ''}Fuerza del equipo: ${medio()}.`)), imagen: placa('once', 'Armá tu Lanús', texto, `${G} de 7 ganados. ¿Y el tuyo?`, FORMAS[e.fo].map((l, i) => ({ ...l, j: porId(e.o[i].id) }))) }), t === 3 && grupo(), el('ol', { class: 'camino' }, filas)), cancha);
}
