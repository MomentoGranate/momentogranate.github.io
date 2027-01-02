// El lugar de cada jugador en la historia de Lanús: partidos, goles, vallas invictas y más, con empates.
import { citar } from './cita.js';
import { el, poner, miles, dec, plural, mini, norm } from './util.js';
import { D, C, era } from './datos.js';
import { sec, mas, cab, enlace, nada, leyendaPlantel, podio } from './vistas.js';
import { puestoDe } from './carrera.js';

const suma = (j, k, va) => j.of.reduce((s, f) => s + (va(D.T[f[0]]) ? f[C[k] + 1] : 0), 0);
const inter = (T) => T.fam === 'Internacional', nuevo = (T) => T.anio >= 2000;
const titulos = (j) => D.T.reduce((n, T) => n + (T.titulo === 'principal' && T.oficial && j.of.some((f) => f[0] === T.i && f[C.pj + 1] > 0) ? 1 : 0), 0);
const alClasico = (j) => { let n = 0; for (const p of j.gp) if (p.T.oficial && p.R.id === 'banfield') n += p.goles.filter((g) => g[0] === 0 && g[2] === j.i && !g[4]).length; return n; };
const linea = (j) => { const n = puestoDe(j); return n >= 1 && n <= 4 ? 'defensores' : n >= 5 && n <= 7 ? 'mediocampistas' : ''; };
const extranjero = (j) => j.pais && j.pais !== 'Argentina';
// k, qué se lee al lado del puesto, valor, unidad (uno, muchos), quiénes entran, hasta qué puesto se cuenta, valor mínimo, extras
const T = [
  ['vi', 'en vallas invictas', (j) => j.t[C.vi], ['valla invicta', 'vallas invictas'], (j) => j.arquero, 30, 3],
  ['pja', 'en partidos, entre los arqueros', (j) => j.t[C.pj], ['partido', 'partidos'], (j) => j.arquero, 30, 10],
  ['pj', 'en partidos jugados', (j) => j.t[C.pj], ['partido', 'partidos'], () => true, 50, 10],
  ['g', 'en goles', (j) => j.t[C.g], ['gol', 'goles'], (j) => !j.arquero, 50, 5],
  ['a', 'en asistencias', (j) => j.t[C.a], ['asistencia', 'asistencias'], (j) => !j.arquero, 30, 5, { nota: 'El club casi no informa asistencias de los años 70 y 80.' }],
  ['tit', 'en títulos ganados', titulos, ['título', 'títulos'], () => true, 10, 2, { nota: 'Títulos principales en los que jugó al menos un partido.' }],
  ['gl', (j) => `en goles, entre los ${linea(j)}`, (j) => j.t[C.g], ['gol', 'goles'], (j) => linea(j), 15, 4, { grupo: linea, nota: 'Entre los que tienen puesto cargado.' }],
  ['pvi', 'en porcentaje de vallas invictas', (j) => (100 * j.t[C.vi]) / j.t[C.arq], ['%', '%'], (j) => j.arquero && j.t[C.arq] >= 50, 10, 0, { f: (v) => `${dec(v, 0)}%`, nota: 'Arqueros con 50 partidos o más.' }],
  ['gcp', 'en menos goles recibidos por partido', (j) => j.t[C.gc] / j.t[C.arq], ['', ''], (j) => j.arquero && j.t[C.arq] >= 50, 10, 0, { inv: true, f: (v) => dec(v), t: 'por partido', nota: 'Arqueros con 50 partidos o más.' }],
  ['pji', 'en partidos por copas internacionales', (j) => suma(j, 'pj', inter), ['partido', 'partidos'], () => true, 15, 5],
  ['gi', 'en goles por copas internacionales', (j) => suma(j, 'g', inter), ['gol', 'goles'], (j) => !j.arquero, 15, 3],
  ['vii', 'en vallas invictas por copas internacionales', (j) => suma(j, 'vi', inter), ['valla invicta', 'vallas invictas'], (j) => j.arquero, 10, 3],
  ['gb', 'en goles a Banfield', alClasico, ['gol', 'goles'], (j) => !j.arquero, 15, 2],
  ['pen', 'en goles de penal', (j) => j.t[C.pen], ['gol', 'goles'], () => true, 15, 3],
  ['pjn', 'en partidos desde el 2000', (j) => suma(j, 'pj', nuevo), ['partido', 'partidos'], () => true, 25, 10, { sobre: 'pj' }],
  ['gn', 'en goles desde el 2000', (j) => suma(j, 'g', nuevo), ['gol', 'goles'], (j) => !j.arquero, 25, 5, { sobre: 'g' }],
  ['pje', 'en partidos, entre los extranjeros', (j) => j.t[C.pj], ['partido', 'partidos'], extranjero, 10, 10, { nota: 'Entre los que tienen nacionalidad cargada.' }],
  ['ge', 'en goles, entre los extranjeros', (j) => j.t[C.g], ['gol', 'goles'], (j) => extranjero(j) && !j.arquero, 10, 3, { nota: 'Entre los que tienen nacionalidad cargada.' }],
];
let guardado = {}, de = null;
const orden = (t, grupo) => {
  if (de !== D || guardado.era !== era) { guardado = { era }; de = D; }
  const [k, , v, , va, , , x = {}] = t; return (guardado[k + grupo] ??= D.J.filter((j) => j.t[C.pj] && va(j) && (!x.grupo || x.grupo(j) === grupo)).map((j) => ({ j, v: v(j) })).sort((a, b) => (x.inv ? a.v - b.v : b.v - a.v) || b.j.t[C.pj] - a.j.t[C.pj]));
};
// En qué puesto está cada uno: el mismo valor es el mismo puesto.
export function puestosDe(j) {
  const r = [];
  for (const t of T) {
    const [k, n, , u, va, tope, min, x = {}] = t; if (!j.t[C.pj] || !va(j)) continue;
    const l = orden(t, x.grupo ? x.grupo(j) : ''), i = l.findIndex((y) => y.j === j), v = l[i].v; if (v < min) continue;
    const lugar = l.findIndex((y) => y.v === v) + 1; if (lugar > tope || (lugar > 10 && k !== 'pj' && k !== 'g' && l.filter((y) => y.v === v).length > 5)) continue; // un 14° compartido por quince no dice nada
    const base = x.sobre && r.find((y) => y.k === x.sobre); if (base && base.lugar <= lugar) continue;
    r.push({ k: k + (x.grupo ? `-${x.grupo(j)}` : ''), lugar, v, l, x, u, n: typeof n === 'function' ? n(j) : n, con: l.filter((y) => y.v === v && y.j !== j).map((y) => y.j), arriba: lugar > 1 ? l[lugar - 2] : null });
  }
  return r.sort((a, b) => a.lugar - b.lugar);
}
// Los del plantel actual van remarcados en las listas.
const clase = (j, yo) => [yo && 'suyo', j.pl?.sit === 'plantel' && 'plantel'].filter(Boolean).join(' ') || null;
const texto = (o, v = o.v) => (o.x.f ? [o.x.f(v), o.x.t].filter(Boolean).join(' ') : plural(v, ...o.u)), puestoEn = (o, y) => o.l.findIndex((z) => z.v === y.v) + 1;

export function enLaHistoria(j) {
  const l = puestosDe(j), sigue = j.pl?.sit === 'plantel', marcas = [];
  if (sigue) for (const [v, paso, cerca, a, b] of [[j.t[C.pj], 50, 12, 'partido', 'partidos'], [j.arquero ? j.t[C.vi] : j.t[C.g], 10, 3, ...(j.arquero ? ['valla invicta', 'vallas invictas'] : ['gol', 'goles'])]]) { const meta = (Math.floor(v / paso) + 1) * paso; if (v && meta - v <= cerca) marcas.push([`${meta - v === 1 ? 'Le falta' : 'Le faltan'} ${plural(meta - v, a, b)} para llegar a ${miles(meta)}.`, b === 'partidos' ? 'pj' : j.arquero ? 'vi' : 'g']); }
  if (!l.length && !marcas.length) return null;
  const caja = el('div'); let n = 6;
  const fila = (o) => {
    const i = o.l.findIndex((y) => y.j === j), de = o.lugar <= 10 ? 0 : i - 4, cerca = o.l.slice(de, Math.max(o.lugar <= 10 ? 10 : 0, i + 3));
    const con = o.con.length === 1 ? `Comparte el puesto con ${o.con[0].n}.` : o.con.length ? `Comparte el puesto con otros ${o.con.length}.` : '';
    const falta = sigue && o.arriba && !o.x.f ? `Está a ${miles(o.arriba.v - o.v)} de ${o.arriba.j.n}.` : '';
    return el('details', {}, el('summary', {}, el('b', { class: 'tit' }, `${o.lugar}°`), el('span', {}, el('b', {}, o.n), el('small', {}, [`${texto(o)}.`, con, falta].filter(Boolean).join(' ')))),
      el('ol', {}, cerca.map((y) => el('li', { class: clase(y.j, y.j === j) }, el('span', {}, `${puestoEn(o, y)}°`), mini(y.j), y.j === j ? el('b', {}, y.j.n) : el('a', { href: `#j/${y.j.id}`, class: 'quien-es' }, y.j.n), el('b', {}, o.x.f ? o.x.f(y.v) : miles(y.v))))), enlace(`#lugar/${o.k}~${j.id}`, 'Ver toda la lista', 'ver'), o.x.nota && el('p', { class: 'chica' }, o.x.nota));
  };
  const pintar = () => poner(caja, el('div', { class: 'lugares' }, l.slice(0, n).map(fila)), mas(l.length - n, () => { n = 99; pintar(); }));
  pintar();
  return sec(era === 'todo' ? 'En la historia de Lanús' : era === 'prof' ? 'En el profesionalismo' : 'En el amateurismo', marcas.map(([m, k]) => el('a', { class: 'marca', href: `#lugar/${k}~${j.id}` }, m)), caja, l.length > 0 && el('p', { class: 'chica' }, 'Partidos oficiales. Tocá uno para ver la tabla.'));
}

// ---------- Pantalla: la lista completa de un récord (#lugar/pj, o #lugar/pj~nahuel-losada para ir a su puesto) ----------
const GRUPO = ['defensores', 'mediocampistas'], mayus = (s) => s[0].toUpperCase() + s.slice(1);
const tablas = () => T.flatMap((t) => (t[7]?.grupo ? GRUPO.map((g) => ({ k: `${t[0]}-${g}`, t, g, n: `Goles, entre los ${g}` })) : [{ k: t[0], t, g: '', n: mayus(t[1].replace(/^en /, '')) }]));
export function lugar(raiz, id = 'pj') {
  const [k, quien] = id.split('~'), todas = tablas().filter((y) => y.k === k || orden(y.t, y.g).some((z) => z.v > 0)), a = todas.find((x) => x.k === k); if (!a) return false;
  const [, , , u, , , , x = {}] = a.t, l = orden(a.t, a.g).filter((y) => x.inv || y.v > 0), puestos = new Map(); l.forEach((y, i) => { if (!puestos.has(y.v)) puestos.set(y.v, i + 1); });
  const caja = el('div'), yo = l.findIndex((y) => y.j.id === quien); let q = '', n = 50;
  const valor = (y) => (x.f ? x.f(y.v) : miles(y.v)), unidad = (y) => (x.f ? x.t : u[y.v === 1 ? 0 : 1]), tope = l[0]?.v || 1, suyo = l[yo];
  const fila = (y) => el('li', { class: clase(y.j, y.j.id === quien) }, el('a', { href: `#j/${y.j.id}` }, el('span', { class: 'lugar-n' }, `${puestos.get(y.v)}°`), mini(y.j), el('span', { class: 'quien-es' }, el('b', {}, y.j.n), y.j.pos && el('small', {}, y.j.pos), !x.inv && el('i', { class: 'largo', 'aria-hidden': 'true', estilo: { '--v': y.v / tope } })), el('span', { class: 'cuanto' }, el('b', {}, valor(y)), unidad(y) && el('small', {}, unidad(y)))));
  // Los tres primeros, con foto grande.
  const primeros3 = () => podio(l.slice(0, 3).map((y) => ({ e: y.j, n: y.j.n, h: `#j/${y.j.id}`, lugar: puestos.get(y.v), v: valor(y), u: unidad(y), clase: clase(y.j, y.j.id === quien) })));
  const pintar = () => { const v = q ? l.filter((y) => norm(y.j.n).includes(q)) : l; poner(caja, !q && quien && yo < 0 && D.J.some((j) => j.id === quien) && el('p', { class: 'marca' }, `${D.J.find((j) => j.id === quien).n} no figura en esta lista${era === 'todo' ? '' : ' en esta época'}.`), !q && yo >= n && [el('h2', { class: 'tit' }, `${suyo.j.n}, ${puestos.get(suyo.v)}°`), el('ol', { class: 'aparte' }, l.slice(yo - 3, yo + 3).map(fila)), el('h2', { class: 'tit' }, 'Desde el primero')], !q && l.length > 3 && primeros3(), v.length ? el('ol', {}, v.slice(q || l.length <= 3 ? 0 : 3, n).map(fila)) : nada(q ? 'No hay nadie con ese nombre en esta lista.' : 'No hay datos en esta época.'), mas(v.length - n, () => { n += 200; pintar(); })); };
  const b = el('input', { type: 'search', placeholder: 'Buscar en la lista', 'aria-label': 'Buscar en la lista', autocomplete: 'off' }); b.addEventListener('input', () => { q = norm(b.value).trim(); pintar(); });
  const s = el('select', { 'aria-label': 'Récord', onchange: (e) => { location.hash = `#lugar/${e.target.value}${quien ? `~${quien}` : ''}`; } }, todas.map((y) => el('option', { value: y.k, selected: y.k === k }, y.n)));
  poner(raiz, cab(a.n, `${plural(l.length, 'jugador', 'jugadores')}, partidos oficiales${era === 'todo' ? '' : era === 'prof' ? ' del profesionalismo' : ' del amateurismo'}`), el('div', { class: 'elige-lista' }, s, el('div', { class: 'buscar chico' }, b)), l.some((y) => y.j.pl?.sit === 'plantel') && leyendaPlantel(), el('div', { class: 'lugares entera' }, caja), el('p', { class: 'chica' }, [x.nota].filter(Boolean).join(' ')), el('div', { class: 'acciones' }, citar(() => `${a.n} en Lanús${era === 'todo' ? '' : era === 'prof' ? ' en el profesionalismo' : ' en el amateurismo'}:\n${l.slice(0, 5).map((y) => `${puestos.get(y.v)}° ${y.j.n}, ${valor(y)} ${unidad(y) ?? ''}`.trim()).join('\n')}`, `#lugar/${k}`, 'Citar los primeros cinco'))); pintar();
  return a.n;
}
export const listaLugares = () => sec('Listas completas', el('div', { class: 'enlaces-lista' }, tablas().map((y) => enlace(`#lugar/${y.k}`, y.n, 'boton claro'))));
