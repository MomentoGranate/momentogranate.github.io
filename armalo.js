// Armá tu Lanús: sale un año del club, se elige un jugador de ese plantel y, con los once, se juega la Copa Libertadores.
import { el, poner, mini, imagen, escudoLanus, plural, quieto } from './util.js';
import { D, C, oficiales, jugadoresEn, balance } from './datos.js';
import { PUESTOS, puestoDe } from './carrera.js';
import { equipo } from './compartir.js';
import { mesa, final, tirar, uno, porId, corto, solo, leer, guardar } from './mesa.js';

// Lugares de la cancha: k es el puesto de PUESTOS (0 arquero, 1 y 3 laterales, 2 central, 5 defensivo, 6 ofensivo, 8 extremo, 9 centrodelantero).
const L = (x, y, k) => ({ x, y, k });
const FORMAS = {
  '4-3-3': [L(50, 91, 0), L(87, 69, 1), L(62, 74, 2), L(38, 74, 2), L(13, 69, 3), L(50, 53, 5), L(77, 45, 6), L(23, 45, 6), L(83, 21, 8), L(50, 14, 9), L(17, 21, 8)],
  '4-4-2': [L(50, 91, 0), L(87, 69, 1), L(62, 74, 2), L(38, 74, 2), L(13, 69, 3), L(62, 51, 5), L(38, 51, 5), L(86, 42, 6), L(14, 42, 6), L(65, 17, 9), L(35, 17, 9)],
  '4-2-3-1': [L(50, 91, 0), L(87, 69, 1), L(62, 74, 2), L(38, 74, 2), L(13, 69, 3), L(65, 54, 5), L(35, 54, 5), L(84, 32, 8), L(50, 36, 6), L(16, 32, 8), L(50, 13, 9)],
  '3-5-2': [L(50, 91, 0), L(75, 73, 2), L(50, 76, 2), L(25, 73, 2), L(88, 48, 1), L(63, 53, 5), L(37, 53, 5), L(12, 48, 3), L(50, 35, 6), L(65, 16, 9), L(35, 16, 9)],
};
const NOMBRE = { 0: 'Arquero', 1: 'Lateral derecho', 2: 'Defensor central', 3: 'Lateral izquierdo', 5: 'Volante defensivo', 6: 'Volante ofensivo', 8: 'Extremo', 9: 'Centrodelantero' };
const SIGLA = { 0: 'ARQ', 1: 'LD', 2: 'DFC', 3: 'LI', 5: 'VOL', 6: 'OFE', 8: 'EXT', 9: 'DEL' };
// Cuánto pierde un jugador fuera de su puesto. Lo que no está no se permite.
const PIERDE = { 0: { 0: 0 }, 1: { 1: 0, 2: 7, 3: 7, 5: 9 }, 2: { 2: 0, 1: 7, 3: 7, 5: 8 }, 3: { 3: 0, 2: 7, 1: 7, 5: 9 }, 4: { 1: 3, 2: 2, 3: 3, 5: 9 }, 5: { 5: 0, 6: 4, 2: 9, 1: 9, 3: 9 }, 6: { 6: 0, 5: 5, 8: 4, 9: 9 }, 7: { 5: 2, 6: 2, 8: 8 }, 8: { 8: 0, 6: 4, 9: 5 }, 9: { 9: 0, 8: 5, 6: 9 }, 10: { 9: 2, 8: 3, 6: 8 }, 11: {} };
export const cabe = (pu, k) => PIERDE[pu]?.[k];

// ---------- La fuerza de cada uno en un año: sale de los números del club, no de una opinión ----------
const TIPO = (pu) => (pu === 0 ? 0 : pu <= 4 ? 1 : pu <= 7 ? 2 : 3);
const memo = new Map(); let deMemo;
export function plantelDe(y) {
  if (deMemo !== D) { deMemo = D; memo.clear(); } if (memo.has(y)) return memo.get(y);
  const ps = oficiales().filter((p) => p.anio === y && p.jugado), b = balance(ps), n = Math.max(ps.length, 20);
  const l = jugadoresEn(ps).filter((x) => x.pj >= 5 && puestoDe(x.j) !== 11).map((x) => {
    const pu = puestoDe(x.j), t = TIPO(pu), peso = Math.min(1, x.pj / 12), gp = (x.g / x.pj) * peso, ga = ((x.g + x.a) / x.pj) * peso, tj = x.j.t, carrera = Math.min(1, Math.sqrt(tj[C.pj] / 250));
    const sinGol = t === 0 && x.pj ? ps.filter((p) => p.gr === 0 && p.ap.some((a) => a[0] === x.j.i && a[1] === 0)).length / x.pj : 0;
    const aporte = [Math.min(1, sinGol / 0.42), Math.min(1, (x.gan * 3 + x.emp) / (x.pj * 3) / 0.62 * 0.8 + ga * 1.6), Math.min(1, 0.35 + ga * 2.1), Math.min(1, 0.12 + gp * 1.65)][t] * (0.55 + 0.45 * peso);
    return { j: x.j, pu, pj: x.pj, g: x.g, f: Math.round(Math.max(50, Math.min(96, 44.35 + 1.17 * (15 * Math.min(1, x.pj / (n * 0.75)) + 12 * aporte + 11 * carrera + 7 * Math.max(0, Math.min(1, (b.ef - 35) / 30)))))) };
  }).sort((a, z) => a.pu - z.pu || z.f - a.f);
  const r = { y, l, b }; memo.set(y, r); return r;
}
const EPOCAS = { 1990: 'Desde 1990', 2007: 'Desde 2007', 0: 'Toda la historia' };
export const aniosDe = (desde) => { const r = []; for (let y = Math.max(1920, +desde); y <= D.anio; y++) if (y !== 1929 && plantelDe(y).l.length >= 14) r.push(y); return r; };

// ---------- La copa ----------
const RIVALES = [[/^(Metropolitanos|Zulia|Blooming|Always Ready|Aragua|Caracas)$/, 68], [/^(Danubio|Universitario|The Strongest|Olmedo|Everton|Bolivar|Melgar)$/, 72], [/^(Libertad|Emelec|Cerro Porteño|Deportivo Cali|Barcelona|Universidad de Chile)$/, 75], [/^(Olimpia|Nacional|San Lorenzo|Liga de Quito|Independiente del Valle|Chivas de Guadalajara)$/, 78], [/^(Vasco Da Gama|Atlético Mineiro|Corinthians|Vélez Sarsfield|Estudiantes \(La Plata\))$/, 80], [/^(River Plate|Fluminense|Gremio|Cruzeiro|San Pablo)$/, 83], [/^(Flamengo|Palmeiras|Boca Juniors|Santos)$/, 86]];
const FASES = ['Fecha 1', 'Fecha 2', 'Fecha 3', 'Octavos', 'Cuartos', 'Semifinal', 'Final'];
const goles = (e, lam) => { let k = 0, p = Math.exp(-lam), s = p; const u = tirar(e); while (u > s && k < 8) { k++; p *= lam / k; s += p; } return k; };
export const fuerzas = (once) => { const w = (f) => { let s = 0, n = 0; for (const x of once) { const p = f(x.k); s += x.f * p; n += p; } return s / n; }; return { atq: w((k) => ({ 9: 3, 8: 2.2, 6: 1.8, 5: 0.6, 1: 0.4, 3: 0.4 })[k] ?? 0), def: w((k) => ({ 0: 2.6, 2: 2, 1: 1.3, 3: 1.3, 5: 1.4, 6: 0.3 })[k] ?? 0) }; };
export function jugar(e, once) { // once: [{ k, f, g: promedio de gol, id }]
  const { atq, def } = fuerzas(once), r = []; let pts = 0;
  const tira = () => { const w = once.map((x) => ({ 9: 5, 8: 3, 6: 2.4, 5: 0.9, 1: 0.5, 3: 0.5, 2: 0.7 }[x.k] ?? 0) * (0.35 + x.g * 3)); let u = tirar(e) * w.reduce((a, b) => a + b, 0); return once[w.findIndex((x) => (u -= x) <= 0)]?.id ?? once.at(-1).id; };
  for (let i = 0; i < 7; i++) {
    const [re, f] = RIVALES[i], R = uno(e, D.R.filter((x) => x.foto && re.test(x.n))), gl = goles(e, 1.5 * Math.exp((atq - f) / 17)), gr = goles(e, 1.2 * Math.exp((f - def) / 17));
    const p = { r: R.id, gl, gr, a: Array.from({ length: gl }, () => [1 + Math.floor(tirar(e) * 93), tira()]).sort((a, b) => a[0] - b[0]) };
    if (i > 2 && gl === gr) { const A = 0.5 + (once[0].f - 76) / 90; let x = 0, y = 0; for (let k = 0; k < 5 || x === y; k++) { x += tirar(e) < 0.76; y += tirar(e) < 0.76 - (A - 0.5) / 2; if (k > 14) { if (x === y) x++; break; } } p.pen = [x, y]; }
    r.push(p); if (i < 3) { pts += gl > gr ? 3 : gl === gr ? 1 : 0; if (i === 2 && pts < 4) break; } else if ((p.pen ? p.pen[0] - p.pen[1] : gl - gr) < 0) break;
  }
  return r;
}
export const gano = (p) => (p.pen ? p.pen[0] > p.pen[1] : p.gl > p.gr);

// ---------- El sorteo ----------
export const libresDe = (e) => FORMAS[e.fo].map((x, i) => ({ ...x, i })).filter((x) => !e.o[x.i]);
export const sirven = (e, y) => { const us = new Set(e.o.filter(Boolean).map((x) => x.id)), li = libresDe(e); return plantelDe(y).l.filter((x) => !us.has(x.j.id) && li.some((q) => cabe(x.pu, q.k) !== undefined)); };
export function sortear(e) { const A = aniosDe(e.ep).filter((y) => y !== e.y && !e.sal.includes(y) && sirven(e, y).length); e.y = uno(e, A.length ? A : aniosDe(e.ep).filter((y) => sirven(e, y).length)); e.sal.push(e.y); e.el = null; }
export const crear = (e, libre) => Object.assign(e, { fo: '4-3-3', ep: libre ? leer('mg-armalo-ep', '1990') : '1990', mem: false, o: Array(11).fill(null), y: null, sal: [], otra: 3, el: null, r: null, v: 0 });
export function poneEn(e, id, i) { const x = plantelDe(e.y).l.find((q) => q.j.id === id), k = FORMAS[e.fo][i].k; e.o[i] = { id, y: e.y, f: x.f - cabe(x.pu, k), g: x.g / x.pj, k }; e.y = null; e.el = null; if (e.o.every(Boolean)) e.r = jugar(e, e.o); }

export function armalo(raiz) {
  let girando = null;
  mesa(raiz, { clave: 'armalo', titulo: 'Armá tu Lanús', sub: 'Once de distintas épocas, siete partidos y una Copa Libertadores', crear,
    reglas: ['Sale un año al azar y elegís un jugador de ese plantel. Once vueltas, once jugadores.', 'Podés pedir otro año tres veces en toda la partida.', 'La fuerza, de 50 a 96, sale de los números de cada uno ese año: partidos, goles, vallas invictas, trayectoria en el club y cómo le fue al equipo.', 'Fuera de su puesto, rinde menos.', 'Después jugás tres fechas de grupo (pasás con 4 puntos), octavos, cuartos, semifinal y final. Los partidos son inventados.', 'En "De memoria" no ves la fuerza de nadie.'],
    pintar: (caja, e, m) => {
      if (e.o.some((x) => x && !porId(x.id))) throw new Error('partida vieja');
      const F = FORMAS[e.fo], n = e.o.filter(Boolean).length, medio = () => { const h = e.o.filter(Boolean); return h.length ? Math.round(h.reduce((s, x) => s + x.f, 0) / h.length) : '-'; };
      const ele = e.el && plantelDe(e.y).l.find((x) => x.j.id === e.el), va = (i) => ele && !e.o[i] && cabe(ele.pu, F[i].k) !== undefined;
      const cancha = el('div', { class: 'cancha armada' }, F.map((l, i) => { const x = e.o[i], j = x && porId(x.id); return el(va(i) ? 'button' : 'div', { class: `lugar ${va(i) ? 'posible' : ''} ${x ? 'lleno' : ''}`, type: va(i) ? 'button' : null, 'aria-label': va(i) ? `Poner de ${NOMBRE[l.k].toLowerCase()}` : null, estilo: { left: `${l.x}%`, top: `${l.y}%` }, onclick: () => { if (!va(i)) return; poneEn(e, e.el, i); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); } }, x ? [mini(j), !e.mem || e.r ? el('small', {}, x.f) : null, el('b', {}, solo(j)), el('i', {}, x.y)] : el('span', { class: 'mini' }, SIGLA[l.k])); }));
      if (e.r) return poner(caja, copa(e, m, medio), cancha);
      const girar = () => { sortear(e); m.guardar(); if (quieto()) return m.ver(); const A = aniosDe(e.ep); let k = 0; clearInterval(girando); const b = caja.querySelector('.ruleta b'); caja.querySelectorAll('.ruleta button').forEach((x) => { x.disabled = true; }); girando = setInterval(() => { if (!b.isConnected) return clearInterval(girando); b.textContent = A[Math.floor(Math.random() * A.length)]; if (++k > 14) { clearInterval(girando); m.ver(); } }, 55); };
      const previa = n === 0 && !e.y && el('div', { class: 'ajustes' }, el('div', { class: 'grupo suelto', role: 'group', 'aria-label': 'Dibujo' }, Object.keys(FORMAS).map((f) => el('button', { type: 'button', 'aria-pressed': String(f === e.fo), onclick: () => { e.fo = f; m.guardar(); m.ver(); } }, f))),
        m.libre && el('div', { class: 'grupo suelto', role: 'group', 'aria-label': 'Época' }, Object.entries(EPOCAS).reverse().map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === String(e.ep)), onclick: () => { e.ep = k; guardar('mg-armalo-ep', k); m.guardar(); m.ver(); } }, t))),
        el('div', { class: 'grupo', role: 'group', 'aria-label': 'Dificultad' }, [[false, 'Con la fuerza a la vista'], [true, 'De memoria']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === e.mem), onclick: () => { e.mem = v; m.guardar(); m.ver(); } }, t))));
      const P = e.y && plantelDe(e.y), hay = P && new Set(sirven(e, e.y).map((x) => x.j.id));
      const ruleta = el('div', { class: `ruleta ${e.y ? 'salio' : ''}` }, el('span', {}, e.y ? 'Te salió' : n ? `Van ${n} de 11` : 'Sale un año'), el('b', {}, e.y ?? '¿?'), e.y ? el('p', {}, `${plural(P.b.pj, 'partido', 'partidos')}: ${P.b.g} ganados, ${P.b.e} empatados y ${P.b.p} perdidos`) : el('p', {}, n ? `Fuerza del equipo: ${e.mem ? 'sorpresa' : medio()}` : 'y elegís uno de ese plantel'), e.y ? el('button', { type: 'button', class: 'boton claro', disabled: !e.otra, onclick: () => { e.otra--; girar(); } }, e.otra ? `Otro año (${e.otra === 1 ? 'queda 1' : `quedan ${e.otra}`})` : 'Sin más cambios') : el('button', { type: 'button', class: 'boton', onclick: girar }, n ? 'Girar otra vez' : 'Girar'));
      const lista = P && el('div', { class: 'elegibles' }, ele ? el('p', { class: 'consigna' }, `¿Dónde ponés a ${corto(ele.j)}? Tocá un lugar de la cancha.`) : el('p', { class: 'consigna' }, 'Elegí uno'), el('ul', { class: 'lista' }, P.l.map((x) => { const si = hay.has(x.j.id); return el('li', {}, el('button', { type: 'button', class: `elegible ${e.el === x.j.id ? 'sel' : ''}`, disabled: !si, 'aria-pressed': String(e.el === x.j.id), onclick: () => { const li = libresDe(e).filter((q) => cabe(x.pu, q.k) !== undefined), ideal = li.filter((q) => cabe(x.pu, q.k) === 0); if (li.length === 1 || (ideal.length && new Set(ideal.map((q) => q.k)).size === 1 && li.length === ideal.length)) { poneEn(e, x.j.id, li[0].i); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); return; } e.el = e.el === x.j.id ? null : x.j.id; const y = scrollY; m.ver(); scrollTo(0, y); if (e.el) document.querySelector('.cancha.armada')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, mini(x.j), el('span', {}, el('span', { class: 'nom' }, x.j.n), el('span', { class: 'sub' }, [PUESTOS_UNO[x.pu], `${x.pj} PJ`, x.g > 0 && plural(x.g, 'gol', 'goles')].filter(Boolean).join(', '))), el('span', { class: 'fuerza' }, e.mem ? '?' : x.f))); })));
      poner(caja, previa, el('div', { class: 'armado' }, el('div', {}, ruleta, lista), cancha));
    } });
}
const PUESTOS_UNO = PUESTOS.map((p) => ({ Arqueros: 'Arquero', 'Laterales derechos': 'Lateral derecho', 'Defensores centrales': 'Central', 'Laterales izquierdos': 'Lateral izquierdo', Defensores: 'Defensor', 'Mediocampistas defensivos': 'Volante defensivo', 'Mediocampistas ofensivos': 'Volante ofensivo', Mediocampistas: 'Mediocampista', Extremos: 'Extremo', 'Delanteros centro': 'Centrodelantero', Delanteros: 'Delantero' }[p] ?? p));

function copa(e, m, medio) {
  const R = (id) => D.R.find((x) => x.id === id), t = e.r.length, visto = Math.min(e.v, t), G = e.r.filter(gano).length, camp = t === 7 && gano(e.r[6]);
  const filas = e.r.slice(0, visto).map((p, i) => { const r = R(p.r); return el('li', { class: `cruce-c ${gano(p) ? 'G' : p.gl === p.gr && !p.pen ? 'E' : 'P'}` }, el('small', {}, FASES[i]), el('div', {}, escudoLanus('esc-c'), el('b', {}, `${p.gl}-${p.gr}`), mini(r), el('span', {}, r.n)), (p.a.length > 0 || p.pen) && el('p', {}, p.pen && `${p.pen[0] > p.pen[1] ? 'Pasás' : 'Quedás afuera'} por penales, ${p.pen[0]}-${p.pen[1]}. `, p.a.map(([min, id]) => `${corto(porId(id))} ${min > 90 ? `90+${min - 90}` : min}'`).join(', '))); });
  if (visto < t) return el('div', { class: 'copa' }, el('div', { class: 'avance' }, el('span', {}, `Fuerza del equipo: ${medio()}`), el('span', {}, visto ? plural(e.r.slice(0, visto).filter(gano).length, 'ganado', 'ganados') : 'A la cancha')), el('ol', { class: 'camino' }, filas), el('div', { class: 'acciones centrado' }, el('button', { type: 'button', class: 'boton', onclick: () => { e.v = visto + 1; if (e.v >= t) m.cerrar(camp); m.guardar(); m.ver(); } }, `Jugar: ${FASES[visto]}`), el('button', { type: 'button', class: 'boton claro', onclick: () => { e.v = t; m.cerrar(camp); m.guardar(); m.ver(); } }, 'Ver todo junto')));
  const g = new Map(); for (const p of e.r) for (const a of p.a) g.set(a[1], (g.get(a[1]) ?? 0) + 1); const [id, n] = [...g].sort((a, b) => b[1] - a[1])[0] ?? [];
  const texto = camp ? (G === 7 ? 'Campeón ganando los siete' : 'Campeón de la Libertadores') : t === 3 ? 'Afuera en la fase de grupos' : `Afuera en ${FASES[t - 1].toLowerCase().replace(/^(semi)?final$/, 'la $&')}`;
  return el('div', { class: 'copa' }, final(m, { titulo: 'Armá tu Lanús', numero: `${G} de ${7}`, texto, nombre: 'arma-tu-lanus', h: 'armalo', cuadros: [e.r.map((p) => (gano(p) ? 'v' : p.gl === p.gr && !p.pen ? 'a' : 'r')).join('').padEnd(7, 'g')], extra: id && el('p', { class: 'figura' }, imagen(porId(id), 'cara-f'), el('span', {}, `Goleador: ${porId(id).n}, con ${n}. Fuerza del equipo: ${medio()}.`)), imagen: () => equipo(texto, `${G} ganados de 7, fuerza ${medio()}. ¿Y el tuyo?`, FORMAS[e.fo].map((l, i) => ({ ...l, j: porId(e.o[i].id) }))) }), el('ol', { class: 'camino' }, filas));
}
