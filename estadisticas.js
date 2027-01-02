// Estadísticas de equipo en cada partido (posesión, remates, faltas...), según la ficha del club. Hay desde 2013.
import { el, dec, miles } from './util.js';
import { sec } from './vistas.js';
import { D } from './datos.js';
const QUE = [['Posesión', '%'], ['Remates'], ['Remates al arco'], ['Córners'], ['Faltas'], ['Offsides'], ['Amarillas'], ['Rojas'], ['Goles esperados', '', 2], ['Ocasiones claras'], ['Remates en el área'], ['Tiros en los palos'], ['Pases'], ['Pases bien dados', '%'], ['Quites'], ['Atajadas']];
const sabe = (x) => x !== null && x !== undefined;
const fila = (t, a, b, f, nuestroPrimero) => { const s = a + b, x = s ? (a / s) * 100 : 50; return el('li', {}, el('b', { class: a > b && 'gana' }, f(a)), el('span', {}, t), el('b', { class: b > a && 'gana' }, f(b)), el('div', { class: `par2 ${nuestroPrimero ? '' : 'reves'}`, 'aria-hidden': 'true' }, el('i', { estilo: { width: `${x}%` } }), el('i', { estilo: { width: `${100 - x}%` } }))); };
const cuadro = (a, b, filas) => el('div', { class: 'stats' }, el('div', { class: 'stats-cab' }, el('span', {}, a), el('span', {}, b)), el('ul', {}, filas));
// Lanús va del mismo lado que en el marcador.
export function deUnPartido(p, [a, b]) {
  if (!p.est) return null; const L = p.cond !== 'V';
  const l = QUE.map(([t, u = '', d], i) => { const x = p.est[2 * i], y = p.est[2 * i + 1]; return !sabe(x) || !sabe(y) ? null : fila(t, L ? x : y, L ? y : x, (n) => (d ? dec(n, d) : u ? Math.round(n) : n) + u, L); }).filter(Boolean);
  return l.length ? sec('Estadísticas', cuadro(a, b, l), el('p', { class: 'chica' }, p.vivo || D.vivos?.[p.id] ? 'Datos en vivo de BSD.' : l.length > 8 ? 'Según la ficha del club y BSD.' : 'Según la ficha del club.')) : null;
}
// Promedio por partido de una lista de partidos.
export function promedio(ps) {
  const con = ps.filter((p) => p.est); if (!con.length) return null;
  const l = QUE.map(([t, u = ''], i) => { const v = con.filter((p) => sabe(p.est[2 * i]) && sabe(p.est[2 * i + 1])); if (!v.length || (i > 7 && v.length * 2 < con.length)) return null; const m = (k) => v.reduce((s, p) => s + p.est[2 * i + k], 0) / v.length; return fila(t, m(0), m(1), (n) => dec(n, 1) + u, true); }).filter(Boolean);
  return sec('Promedio por partido', cuadro('Lanús', 'Rivales', l), el('p', { class: 'chica' }, con.length === ps.length ? `En ${miles(con.length)} partidos, según las fichas del club.` : `En ${miles(con.length)} de ${miles(ps.length)} partidos: el club informa estos datos desde 2013.`));
}
