// Cómo se fue dando cada partido: la línea de 0 a 90, quién hizo el primer gol, las remontadas y en qué minuto llegan los goles. También lo que cobra cada árbitro.
import { el, poner, miles, dec, plural } from './util.js';
import { D, oficiales, balance } from './datos.js';
import { sec, nada, enlace, equipos, barra, filas, mas } from './vistas.js';
import { pelota } from './piezas.js';
import { TRAMOS, tramo } from './tramos.js';

const partes = (t) => { const [m, x = 0] = String(t).split('+').map(Number); return [m, x]; };
const antes = (a, b) => { const [m, x] = partes(a), [n, y] = partes(b); return m - n || x - y; };
// Los goles en orden. null si falta alguno, si falta un minuto o si los dos equipos convirtieron en el mismo minuto (no se sabe cuál fue primero).
// solo1: alcanza con saber cuál fue el primero.
export function enOrden(p, solo1) {
  if (!p.jugado || p.gl === null || p.gr === null || p.goles.length !== p.gl + p.gr || p.goles.some((g) => !g[1])) return null;
  const l = [...p.goles].sort((a, b) => antes(a[1], b[1])); return (solo1 ? l.slice(0, 1 + l.filter((g) => g[1] === l[0]?.[1]).length) : l).some((g, i) => i && g[1] === l[i - 1][1] && g[0] !== l[i - 1][0]) ? null : l;
}

// ---------- La línea del partido ----------
export function linea(p) {
  const L = p.cond !== 'V', eq = equipos(p), orden = enOrden(p), nom = (x) => (typeof x === 'number' ? enlace(`#j/${D.J[x].id}`, D.J[x].n) : x || 'Sin dato'), ev = [];
  let a = 0, b = 0;
  for (const g of orden ?? p.goles) { g[0] === 0 ? a++ : b++; ev.push({ t: g[1], q: g[0], k: 'gol', ic: () => pelota(g[4]), h: [el('b', {}, nom(g[2])), orden && el('b', { class: 'van' }, L ? `${a}-${b}` : `${b}-${a}`)], s: [g[3] && 'De penal', g[4] && 'En contra', g[5] && ['Asistió ', nom(g[5])]].filter(Boolean) }); }
  for (const c of p.tarj) ev.push({ t: c[3], q: c[0], k: 'tarjeta', ic: () => el('i', { class: c[2] ? 'roja' : 'amarilla', role: 'img', 'aria-label': c[2] ? 'Roja' : 'Amarilla' }), h: nom(c[1]), s: [] });
  for (const [q, quien, t, r] of p.fallo) ev.push({ t, q, k: 'penal', ic: () => el('span', { class: 'fallo', role: 'img', 'aria-label': 'Penal no convertido' }, '×'), h: nom(quien), s: [r === 'atajado' ? 'Le atajaron el penal' : 'Erró el penal'] });
  for (const x of p.ap) if (x[1] === 1 && x[3]) ev.push({ t: String(x[3]), q: 0, k: 'cambio', ic: () => el('span', { class: 'cambia', role: 'img', 'aria-label': 'Cambio' }, el('i', {}, '▲'), el('i', {}, '▼')), h: nom(x[0]), s: typeof x[8] === 'number' ? [['Por ', nom(x[8])]] : [] });
  if (!ev.length) return null;
  const con = ev.filter((e) => e.t).map((e, i) => ({ ...e, i })).sort((x, y) => antes(x.t, y.t) || x.i - y.i), sin = ev.filter((e) => !e.t), izq = (e) => (e.q === 0) === L;
  const fin = con.some((e) => partes(e.t)[0] > 90) ? 120 : 90, corte = con.findIndex((e) => partes(e.t)[0] > 45);
  // Los que caen casi en el mismo minuto se apilan.
  const alto = { true: [], false: [] }, puntos = con.map((e) => { const x = Math.min(100, (partes(e.t)[0] / fin) * 100), pila = alto[izq(e)]; let n = pila.findIndex((u) => x - u >= 6); if (n < 0) n = pila.length; pila[n] = x; return { e, x, n }; });
  const uno = (e) => el('li', { class: `${izq(e) ? 'izq' : 'der'} ${e.k}` }, el('div', { class: 'que-paso' }, e.ic(), el('div', {}, el('div', { class: 'nom' }, e.h), e.s.length > 0 && el('div', { class: 'sub' }, e.s.map((s, i) => [i > 0 && '. ', s])))), el('span', { class: 'min' }, e.t ? `${e.t}'` : '–'));
  const goles1 = orden && [0, 1].map((q) => orden.filter((g) => g[0] === q && partes(g[1])[0] <= 45).length);
  const pausa = el('li', { class: 'pausa' }, el('span', {}, 'Entretiempo', goles1 && ` ${L ? goles1.join('-') : [...goles1].reverse().join('-')}`));
  return sec('La línea del partido', el('div', { class: 'linea' },
    con.length > 2 && el('div', { class: 'eje', 'aria-hidden': 'true', estilo: { '--arriba': Math.max(1, alto.true.length), '--abajo': Math.max(1, alto.false.length) } }, el('div', { class: 'riel' }, puntos.map(({ e, x, n }) => el('span', { class: `pto ${izq(e) ? 'arr' : 'aba'}`, estilo: { left: `${x}%`, '--n': n } }, e.ic())), [0, 45, 90, ...(fin > 90 ? [120] : [])].map((m) => el('small', { estilo: { left: `${(m / fin) * 100}%` } }, `${m}'`)))),
    el('div', { class: 'linea-cab' }, el('span', {}, eq[0]), el('span', {}, eq[1])),
    el('ol', {}, con.map((e, i) => [i === corte && pausa, uno(e)]), corte < 0 && con.length > 0 && pausa, sin.map(uno))),
  el('p', { class: 'chica' }, [p.ap.some((x) => x[1] === 1) && 'Los cambios son solo los de Lanús.', sin.length > 0 && 'Un guion marca que la ficha del club no trae el minuto.'].filter(Boolean).join(' ')));
}

// ---------- Primer gol y remontadas ----------
export function segunPrimero(ps) { const primero = [], recibio = []; for (const p of ps) { const o = enOrden(p, true); if (o?.length) (o[0][0] === 0 ? primero : recibio).push(p); } return { primero, recibio }; }
export const dosPrimeros = ({ primero, recibio }, vacio = 'No pasó en ninguno.') => el('div', { class: 'dos' }, [['Cuando hizo el primer gol', balance(primero)], ['Cuando recibió el primero', balance(recibio)]].map(([t, x]) => el('div', { class: 'bloque' }, el('h3', {}, t), x.pj ? [barra(x), el('p', { class: 'chica' }, `${plural(x.pj, 'partido', 'partidos')}, ${dec(x.ef, 0)}% de los puntos.`)] : nada(vacio))));
// Ganados después de ir perdiendo y perdidos después de ir ganando, en la cancha (sin definiciones por penales). peor: por cuántos goles llegó a estar abajo o arriba.
export function vueltas(ps) {
  const dio = [], sufrio = [];
  for (const p of ps) { const o = enOrden(p); if (!o || p.gl === p.gr) continue; let d = 0, min = 0, max = 0; for (const g of o) { d += g[0] === 0 ? 1 : -1; min = Math.min(min, d); max = Math.max(max, d); } if (d > 0 && min < 0) dio.push({ p, n: -min }); if (d < 0 && max > 0) sufrio.push({ p, n: max }); }
  const f = (a, b) => b.n - a.n || b.p.i - a.p.i; return { dio: dio.sort(f), sufrio: sufrio.sort(f) };
}
const lista = (l, texto) => { const caja = el('div'); let n = 8; const ver = () => poner(caja, l.length ? filas(l.slice(0, n).map((x) => x.p), (p) => texto(l.find((x) => x.p === p).n)) : nada('No hay ninguno.'), mas(l.length - n, () => { n += 20; ver(); })); ver(); return caja; };
export const tramosDe = (ps) => { const favor = new Array(7).fill(0), contra = new Array(7).fill(0); let sin = 0; for (const p of ps) for (const g of p.goles) { if (!g[1]) sin++; else (g[0] === 0 ? favor : contra)[tramo(parseInt(g[1], 10))]++; } return { favor, contra, sin }; };
export function dibujoTramos({ favor, contra }) {
  const max = Math.max(1, ...favor, ...contra), l = TRAMOS.map((t, i) => [t, favor[i], contra[i]]).filter((x, i) => i < 6 || x[1] || x[2]);
  return el('figure', { class: 'tramos' }, el('div', { class: 'tr-cab', 'aria-hidden': 'true' }, el('span', {}, 'Lanús'), el('span', {}, 'Minutos'), el('span', {}, 'Rivales')), el('ul', {}, l.map(([t, f, g]) => el('li', { 'aria-label': `${t}: ${f} a favor y ${g} en contra` }, el('div', { class: 'nuestro' }, el('b', {}, miles(f)), el('i', { estilo: { width: `${(f / max) * 70}%` } })), el('span', {}, t), el('div', {}, el('i', { estilo: { width: `${(g / max) * 70}%` } }), el('b', {}, miles(g)))))));
}
export function remontadas(ps) {
  const x = segunPrimero(ps), v = vueltas(ps), t = tramosDe(ps), sabe = ps.filter((p) => p.gl + p.gr > 0), con = x.primero.length + x.recibio.length; if (!con) return nada('No hay partidos con los minutos de los goles cargados.');
  return [sec('Según el primer gol', dosPrimeros(x), el('p', { class: 'chica' }, `Sale de ${miles(con)} de los ${miles(sabe.length)} partidos con goles: en el resto falta algún autor o minuto, o los dos convirtieron en el mismo minuto.`)),
    sec('En qué minuto llegan los goles', dibujoTramos(t), el('p', { class: 'chica' }, 'El descuento va con su tiempo.', t.sin > 0 && ` ${plural(t.sin, 'gol no tiene', 'goles no tienen')} minuto cargado.`)),
    el('div', { class: 'dos' }, el('div', { class: 'bloque' }, el('h2', { class: 'tit' }, `Los dio vuelta Lanús (${miles(v.dio.length)})`), lista(v.dio, (n) => `Perdía por ${n}`)), el('div', { class: 'bloque' }, el('h2', { class: 'tit' }, `Se los dieron vuelta (${miles(v.sufrio.length)})`), lista(v.sufrio, (n) => `Ganaba por ${n}`))),
    el('p', { class: 'chica' }, 'Primero, los de mayor diferencia. Cuenta el resultado en la cancha, sin las definiciones por penales.')];
}
// Para las fichas de rival y de técnico.
export const abrirMarcador = (ps) => { const x = segunPrimero(ps); return x.primero.length + x.recibio.length < 5 ? null : sec('Según el primer gol', dosPrimeros(x)); };

// ---------- Lo que cobra un árbitro ----------
const FALTA = 8, AM = 12, RO = 14, prom = (ps, i) => { const l = ps.filter((p) => p.est && p.est[i] !== null && p.est[i + 1] !== null); return l.length ? { n: l.length, l: l.reduce((s, p) => s + p.est[i], 0) / l.length, r: l.reduce((s, p) => s + p.est[i + 1], 0) / l.length } : null; };
export const penalesDe = (ps) => [0, 1].map((q) => ps.reduce((n, p) => n + p.goles.filter((g) => g[0] === q && g[3]).length + p.fallo.filter((x) => x[0] === q).length, 0));
export function loQueCobra(ps) {
  const todos = oficiales(), l = [['Faltas', FALTA], ['Amarillas', AM], ['Rojas', RO]].map(([t, i]) => [t, prom(ps, i), prom(todos, i)]).filter((x) => x[1]), pen = penalesDe(ps), n = Math.max(0, ...l.map((x) => x[1].n));
  const num = (v) => dec(v, v < 1 ? 2 : 1);
  return sec('Lo que cobra', l.length > 0 && el('div', { class: 'cobra-caja' }, el('table', { class: 'cobra' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Por partido'), el('th', { scope: 'col' }, 'A Lanús'), el('th', { scope: 'col' }, 'Al rival'), el('th', { scope: 'col' }, 'Total'), el('th', { scope: 'col' }, 'Lo habitual'))), el('tbody', {}, l.map(([t, x, h]) => el('tr', {}, el('th', { scope: 'row' }, t), el('td', {}, num(x.l)), el('td', {}, num(x.r)), el('td', {}, el('b', {}, num(x.l + x.r))), el('td', {}, num(h.l + h.r))))))),
    el('dl', { class: 'datos' }, el('div', {}, el('dt', {}, 'Penales para Lanús'), el('dd', {}, miles(pen[0]))), el('div', {}, el('dt', {}, 'Penales para el rival'), el('dd', {}, miles(pen[1])))),
    el('p', { class: 'chica' }, l.length > 0 && `Faltas y tarjetas: ${plural(n, 'partido', 'partidos')}, desde 2013, según las fichas del club.${n < 5 ? ' Son pocos: el promedio todavía no dice mucho.' : ''} Lo habitual es el promedio de todos los árbitros en los partidos de Lanús. `, `Penales: en ${plural(ps.length, 'partido', 'partidos')}, convertidos o no, sin definiciones. En los años viejos pueden faltar los no convertidos.`));
}
