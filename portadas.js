// Portadas de lo que no tiene foto: camiseta de la época, tarjetas del árbitro o cancha. Y el cruce de escudos contra cada rival.
import { el, imagen, miles, escudoLanus } from './util.js';
import { D, agrupar } from './datos.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (t, p = {}, ...h) => { const e = document.createElementNS(NS, t); for (const k in p) e.setAttribute(k, p[k]); e.append(...h); return e; };

// La camiseta que más usó, según el club. Si sus partidos no la informan, la titular de esos años.
export function prendaDe(ps, arq) {
  const para = arq ? 'Arquero' : 'Jugador', usadas = [...agrupar(ps.flatMap((p) => p.cam).filter((c) => c.para === para), (c) => c)].sort((a, b) => b[1].length - a[1].length);
  if (usadas.length) return usadas[0][0];
  const a = ps[Math.floor(ps.length / 2)]?.anio; if (!a) return null;
  const de = (q, t) => D.C.find((c) => c.para === q && c.tipo === t && c.desde <= a && c.hasta >= a);
  return de(para, 'Titular') ?? de('Jugador', 'Titular') ?? null;
}
const prenda = (c) => c && el('div', { class: 'telon tela' }, el('img', { src: `medios/c/${c.id}.webp`, alt: `Camiseta ${c.n.toLowerCase()}`, decoding: 'async', onerror: (e) => e.target.closest('.telon').remove() }), el('small', {}, c.desde === c.hasta ? c.desde : `${c.desde} a ${c.hasta}`));
// Tarjetas que le mostró a Lanús. Antes de que existieran, un silbato.
function reglamento(ps) {
  const de = (roja) => ps.reduce((n, p) => n + p.tarj.filter((c) => c[0] === 0 && !!c[2] === roja).length, 0), a = de(false), r = de(true);
  if (a + r) return el('div', { class: 'telon tarjetero' }, el('div', { class: 'cartones' }, a > 0 && el('b', { class: 'am' }, miles(a)), r > 0 && el('b', { class: 'ro' }, miles(r))), el('small', {}, 'a Lanús'));
  return el('div', { class: 'telon tarjetero', 'aria-hidden': 'true' }, s('svg', { viewBox: '0 0 120 100', class: 'silbato' }, s('path', { d: 'M8 26h62v14a32 32 0 1 1-46 12H8z', fill: 'currentColor' }), s('circle', { cx: 47, cy: 62, r: 13, fill: 'none', stroke: '#4E1019', 'stroke-width': 6 }), s('path', { d: 'M84 18l12-10M90 32h18M84 46l12 9', stroke: 'currentColor', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' })));
}
const cesped = () => el('div', { class: 'telon cesped', 'aria-hidden': 'true' }, s('svg', { viewBox: '0 0 200 300', preserveAspectRatio: 'xMidYMid meet' }, ...[0, 2, 4].map((i) => s('rect', { x: 0, y: i * 50, width: 200, height: 50, fill: '#ffffff12' })), s('g', { fill: 'none', stroke: '#ffffffd9', 'stroke-width': 3 }, s('rect', { x: 14, y: 14, width: 172, height: 272 }), s('path', { d: 'M14 150h172M50 14v44h100V14M50 286v-44h100v44M76 14v18h48V14M76 286v-18h48v18M82 58a22 22 0 0 0 36 0M82 242a22 22 0 0 1 36 0' }), s('circle', { cx: 100, cy: 150, r: 30 }))));

export function telon(x) {
  if (!x) return null; const ps = x.k === 'j' ? x.ap.filter((y) => y[1][1] !== 2).map((y) => y[0]) : x.ps;
  return x.k === 'a' ? reglamento(ps) : x.k === 'e' ? cesped() : x.k === 'r' ? null : prenda(prendaDe(ps, x.arquero)) ?? el('div', { class: 'telon tela' }, escudoLanus());
}

// ---------- Lanús frente a un rival ----------
export const escudoDe = (R, n = R?.n ?? '') => (R?.foto ? imagen(R, 'esc-g') : el('span', { class: 'esc-g letra', 'aria-hidden': 'true' }, n[0]));
export const cruce = (R, medio, alReves, titulo = 'h1') => { const a = el('span', { class: 'bando' }, escudoLanus('esc-g'), 'Lanús'), b = el('span', { class: 'bando' }, escudoDe(R), R.n); return el(titulo, { class: 'tit cruza' }, alReves ? b : a, medio, alReves ? a : b); };
// Ganados, empatados y perdidos bien grandes. El que gana el historial va en blanco pleno.
export const marcas = (b, R) => el('div', { class: 'marcas' }, [[b.g, 'ganó Lanús', b.g >= b.p], [b.e, b.e === 1 ? 'empate' : 'empates'], [b.p, `ganó ${R.n.replace(/ \(.*/, '')}`, b.p >= b.g]].map(([n, t, m]) => el('div', { class: m ? 'lidera' : '' }, el('b', {}, miles(n)), el('span', {}, t))));
// Frases con los números resaltados; las fechas quedan como texto.
export const frasesDe = (l) => el('ul', { class: 'frases' }, l.map((t) => el('li', {}, t.split(/(\d{2}\/\d{2}\/\d{4}|\d+-\d+|\d+)/).map((x) => (/^\d/.test(x) && !x.includes('/') ? el('b', {}, x) : x)))));
