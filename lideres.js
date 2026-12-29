// Los tres primeros del plantel en cada rubro, arriba de Rendimiento. Usa las mismas columnas que la tabla, así los números siempre coinciden.
import { el, poner, dec, miles, botones, mini } from './util.js';
import { D, C, oficiales } from './datos.js';
import { estado } from './vistas.js';
import { columnasDe } from './detalle.js';

const BASE = [['g', 'Goles'], ['a', 'Asistencias'], ['ga', 'Goles y asistencias'], ['min', 'Minutos'], ['vi', 'Vallas invictas'], ['ta', 'Amarillas']];
const MAS = [['ataque', 'x-puntaje', 'Puntaje'], ['ataque', 'x-al_arco', 'Remates al arco'], ['ataque', 'x-clave', 'Pases clave'], ['ataque', 'x-regates', 'Gambetas'], ['defensa', 'x-quites', 'Quites'], ['defensa', 'x-inter', 'Intercepciones'], ['defensa', 'x-pdue', 'Duelos ganados'], ['arco', 'x-atajadas', 'Atajadas']];
const SIN90 = ['min', 'vi'], PROMEDIO = ['x-puntaje', 'x-pdue']; // los promedios piden un mínimo de minutos también en Total

export function lideres(l, va, columnas, det) {
  if (l.length < 3) return null;
  const e = estado('lideres', { modo: 'total' }), caja = el('section', { class: 'lideres', 'aria-label': 'Los primeros en cada rubro' });
  const ps = oficiales().filter(va), conDet = ps.filter((p) => D.ej?.[p.id]).length > ps.length * 0.8;
  // Para "cada 90" hace falta haber jugado al menos un quinto de lo que jugó el que más jugó.
  const mins = (x) => (x.s[C.sinMin] ? 0 : x.s[C.min]), piso = Math.ceil(Math.max(...l.map(mins)) / 5 / 90) * 90;
  const pintar = () => {
    const n90 = e.modo === '90', col = columnas(false, e.modo), rubros = BASE.filter(([k]) => !n90 || !SIN90.includes(k)).map(([k, t]) => [t, col.find((c) => c.k === k), false]);
    if (conDet) for (const [que, k, t] of MAS) rubros.push([t, columnasDe(que, det, e.modo).find((c) => c.k === k), PROMEDIO.includes(k)]);
    const cartas = rubros.map(([t, c, pide]) => { const r = l.filter((x) => !(c.k === 'x-pdue' && x.j.arquero) && (!(n90 || pide) || mins(x) >= piso)).map((x) => ({ x, v: c.v(x) })).filter((y) => y.v > 0).sort((a, b) => b.v - a.v || a.x.s[C.pj] - b.x.s[C.pj]).slice(0, 3); if (!r.length) return null; const f = c.f ?? (n90 ? (v) => dec(v, 2) : miles); return el('li', {}, el('h3', {}, t), el('ol', {}, r.map(({ x, v }, i) => el('li', { class: i ? null : 'uno' }, el('a', { href: `#j/${x.j.id}` }, mini(x.j), el('span', { class: 'nom' }, x.j.n), el('b', {}, f(v))))))); }).filter(Boolean);
    poner(caja, el('div', { class: 'lid-cab' }, el('h2', { class: 'tit' }, 'Los líderes'), botones('Cómo contar', [['total', 'Total'], ['90', 'Cada 90']], e.modo, (v) => { e.modo = v; pintar(); })), cartas.length ? el('ul', { class: 'cartas', tabindex: '0' }, cartas) : el('p', { class: 'nada' }, 'No hay minutos cargados para sacar esta cuenta.'),
      el('p', { class: 'chica' }, n90 ? `Cada 90 minutos en cancha, desde ${miles(piso)} minutos jugados.` : conDet && `Puntaje y duelos ganados, desde ${miles(piso)} minutos jugados.`, conDet && ' Los datos de juego son de Sofascore.'));
  };
  pintar(); return caja;
}
