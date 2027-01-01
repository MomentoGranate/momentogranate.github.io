// Año por año: cómo terminó Lanús en cada torneo de cada temporada. Y la comparación de dos temporadas, enteras o a la misma altura.
import { el, poner, dec, plural, botones, lista } from './util.js';
import { D, P, balance, agrupar, jugadoresEn } from './datos.js';
import { cab, sec, enlace, barra, estado, sello, pestanas } from './vistas.js';
import { verEquipo } from './equipotipo.js';
import { plegar } from './piezas.js';

const ORDEN = { Primera: 0, Ascenso: 0, Nacional: 1, Internacional: 2 };
export function temporadas(raiz) {
  const e = estado('temporadas', { dec: '' }), caja = el('div'), anios = [...agrupar(D.T.filter((t) => t.oficial && t.ps.length), (t) => t.anio)].sort((a, b) => b[0] - a[0]), decs = [...new Set(anios.map(([a]) => Math.floor(a / 10) * 10))];
  const op = (d) => [String(d), `${d} a ${d + 9}`];
  if (e.dec === '') e.dec = String(decs[0]);
  const pintar = () => { const l = e.dec === 'copas' ? anios.filter(([, ts]) => ts.some((t) => t.titulo)) : e.dec === 'todo' ? anios : anios.filter(([a]) => Math.floor(a / 10) * 10 === +e.dec);
    const todos = e.dec === 'todo' || e.dec === 'copas', once = todos ? null : verEquipo(l.flatMap(([, ts]) => ts.flatMap((t) => t.ps)).sort((a, b) => a.i - b.i), ['El equipo de los', `Años ${e.dec}`]), uno = () => el('ol', { class: 'anios-l' }, l.map(([a, ts]) => { const b = balance(ts.flatMap((t) => t.ps)); return el('li', { class: ts.some((t) => t.titulo === 'principal') ? 'oro' : null }, el('a', { href: `#anio/${a}`, class: 'a-num' }, el('b', { class: 'tit' }, a), el('span', {}, `${plural(b.pj, 'partido', 'partidos')}, ${dec(b.ef, 0)}% de los puntos`)), el('div', {}, barra(b), el('ul', {}, [...ts].sort((x, y) => ORDEN[x.fam] - ORDEN[y.fam] || (x.ps[0].f ?? '').localeCompare(y.ps[0].f ?? '')).map((t) => el('li', {}, el('a', { href: `#t/${t.id}` }, el('b', {}, t.n), ' ', sello(t)), el('span', {}, t.campania || 'Sin dato de la posición')))))); }));
    poner(caja, plegar(lista('Qué años', [op(decs[0]), ['todo', 'Todos los años'], ['copas', 'Solo los años con títulos'], ...decs.slice(1).map(op)], e.dec, (v) => { e.dec = v; pintar(); })),
      once ? pestanas('temporadas-t', [['anios', 'Los años'], ['equipo', 'El equipo']], (v) => (v === 'equipo' ? sec(`El equipo de ${e.dec} a ${Math.min(+e.dec + 9, anios[0][0])}`, once) : uno())) : uno()); };
  poner(raiz, cab('Año por año', 'Cómo terminó Lanús en cada torneo, desde 1915'), caja, el('p', { class: 'pie' }, 'Fuente: estadísticas oficiales del club. Los torneos que cruzan dos años van en el que les pone el club. Tocá un año para ver todos sus números.')); pintar();
}

// ---------- Dos temporadas ----------
const PTS = { G: 3, E: 1, P: 0 };
// Los puntos que fue sumando, partido por partido, como si todos valieran tres.
const suma = (ps) => { let s = 0; return [0, ...ps.map((p) => (s += PTS[p.res]))]; };
function curva(A, B, a, b) {
  const NS = 'http://www.w3.org/2000/svg', n = Math.max(a.length, b.length) - 1, max = Math.max(...a, ...b, 1), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `Puntos acumulados: ${A.id}, ${a.at(-1)}; ${B.id}, ${b.at(-1)}`);
  for (const [l, c] of [[b, 'dos-l'], [a, 'uno-l']]) { const p = document.createElementNS(NS, 'polyline'); p.setAttribute('points', l.map((v, i) => `${(i / n) * 100},${100 - (v / max) * 100}`).join(' ')); p.setAttribute('class', c); svg.append(p); }
  return el('figure', { class: 'curva' }, el('figcaption', {}, el('span', { class: 'uno-l' }, el('i'), `${A.id}: ${a.at(-1)} puntos`), el('span', { class: 'dos-l' }, el('i'), `${B.id}: ${b.at(-1)} puntos`)), el('div', {}, el('small', { class: 'tope' }, max), svg), el('div', { class: 'ejes' }, el('small', {}, 'Primer partido'), el('small', {}, `Partido ${n}`)));
}
// hacer: arma los renglones con los dos grupos de partidos (viene del Mano a mano).
export function dosAnios(A, B, hacer) {
  const of = (x) => P.filter((p) => p.T.oficial && String(p.T.anio) === x.id), a = of(A), b = of(B), k = Math.min(a.length, b.length), sigue = (l) => l.some((p) => !p.T.resultado && !p.T.campania && p.T.anio === new Date().getFullYear()), corta = (sigue(a) || sigue(b)) && a.length !== b.length; // con un año en curso, abre a la misma altura
  const e = estado(`dos-anios${A.id}-${B.id}`, { q: corta ? 'altura' : 'todo' }), caja = el('div');
  const pintar = () => { const c = e.q === 'altura' ? k : e.q === 'todo' ? 999 : +e.q, x = a.slice(0, c), y = b.slice(0, c), gol = (l) => { const j = jugadoresEn(l).sort((p, q) => q.g - p.g || p.pj - q.pj)[0]; return j?.g ? `${j.j.n} (${j.g})` : 'Sin dato'; };
    const cortes = [10, 20, 30, 40].filter((n) => n < k);
    poner(caja, a.length !== b.length || cortes.length ? botones('Hasta dónde', [['todo', 'Año entero'], ...(a.length !== b.length ? [['altura', `Primeros ${k}`]] : []), ...cortes.slice(0, 3).map((n) => [String(n), String(n)])], e.q, (v) => { e.q = v; pintar(); }) : null,
      el('p', { class: 'chica' }, e.q === 'todo' ? 'El año entero, con todos los torneos oficiales.' : `Los primeros ${c} partidos oficiales de cada año.`), curva(A, B, suma(x), suma(y)), hacer(x, y),
      el('dl', { class: 'datos' }, [[A, x], [B, y]].map(([t, l]) => el('div', {}, el('dt', {}, `Goleador ${t.id}`), el('dd', {}, gol(l))))), el('p', { class: 'chica' }, 'La curva suma tres puntos por triunfo y uno por empate en todos los partidos, también en las copas.'), el('div', { class: 'acciones' }, enlace(`#anio/${A.id}`, `${A.id} en números`, 'boton claro'), enlace(`#anio/${B.id}`, `${B.id} en números`, 'boton claro'))); };
  pintar(); return caja;
}
