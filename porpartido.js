// Las estadísticas de cada jugador en cada partido: todos los de un partido, y todos los partidos de uno.
import { el, poner, miles, dia, signo, lista, mini, plural } from './util.js';
import { D } from './datos.js';
import { sec, nada, estado, chip, marcador } from './vistas.js';
import { mientras } from './ficha.js';
import { tablaAncha, bajar, aCsv } from './tabla.js';

// Lo que hizo un jugador (a: su aparición) en un partido. null: el dato no está.
export function hoja(p, a) {
  const i = a[0], q = (f) => p.goles.filter(f).length, t = p.tarj.filter((x) => x[0] === 0 && x[1] === i), c = mientras(p, a);
  return { p, a, min: a[2], tit: a[1] === 0, g: q((g) => g[0] === 0 && g[2] === i && !g[4]), as: q((g) => g[0] === 0 && g[5] === i && i > 0), ta: t.filter((x) => !x[2]).length, tr: t.filter((x) => x[2]).length, gf: c?.gf ?? null, gc: c?.gc ?? null, dif: c ? c.gf - c.gc : null };
}
const col = (k, t, n, f, inv) => ({ k, t, n, v: (x) => x[k], f, inv });
const COLS = [col('min', 'MIN', 'Minutos'), col('g', 'G', 'Goles'), col('as', 'A', 'Asistencias'), col('gf', 'GF EN', 'Goles de Lanús con él en cancha'), col('gc', 'GC EN', 'Goles recibidos con él en cancha', miles, true), col('dif', '± EN', 'Diferencia de gol con él en cancha', signo), col('ta', 'TA', 'Amarillas'), col('tr', 'TR', 'Rojas')];
const conDatos = (l) => COLS.filter((c) => l.some((x) => c.v(x) !== null));
const siglas = (cols) => el('p', { class: 'chica' }, cols.map((c) => `${c.t}: ${c.n.toLowerCase()}`).join('. '), '. Un guion marca que el dato no está. Tocá un título para ordenar.');

export function jugadoresDe(p) {
  const l = p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => hoja(p, a)); if (!l.length) return null;
  const cols = conDatos(l), e = estado(`hoja-${p.id}`, {}), n = (x) => D.J[x.a[0]];
  return sec('Jugador por jugador', tablaAncha({ cols, filas: l, e, grupos: (o) => [['Titulares', o.filter((x) => x.tit)], ['Ingresaron', o.filter((x) => !x.tit)]].filter((g) => g[1].length), nombre: (x) => el('a', { href: `#j/${n(x).id}` }, el('span', { class: 'nro dorsal' }, x.a[5]), mini(n(x)), el('span', {}, n(x).n)) }), siglas(cols));
}

export function partidoAPartido(j) {
  const anios = [...new Set(j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2).map(([p]) => p.anio))].reverse(); if (!anios.length) return nada('Sin partidos oficiales.');
  const e = estado(`pap-${j.id}`, { per: String(anios[0]) }), caja = el('div');
  const pintar = () => {
    const l = j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2 && (e.per === 'todo' || p.anio === +e.per)).map(([p, a]) => hoja(p, a)), datos = conDatos(l), cols = [{ k: 'f', t: 'FECHA', n: 'Fecha', v: (x) => x.p.i, f: (i) => { const f = l.find((x) => x.p.i === i).p.f; return e.per === 'todo' ? dia(f) : dia(f).slice(0, 5); } }, ...datos];
    poner(caja, anios.length > 1 && lista('Período', [['todo', 'Toda su etapa en Lanús'], ...anios.map((a) => [String(a), String(a)])], e.per, (v) => { e.per = v; e.n = 40; pintar(); }),
      el('p', { class: 'chica' }, `${plural(l.length, 'partido', 'partidos')}. Deslizá la tabla para ver todo.`),
      tablaAncha({ cols, filas: l, e, titulo: 'Partido', nombre: (x) => el('a', { href: `#p/${x.p.id}`, class: 'contra' }, mini(x.p.R), el('span', {}, `${x.p.cond === 'V' ? 'en ' : ''}${x.p.R.n}`, el('small', {}, chip(x.p.res), ` ${marcador(x.p)} · ${x.tit ? 'titular' : 'ingresó'}`))) }),
      siglas(datos), el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`${j.id}-${e.per}.csv`, aCsv(datos, [...l].reverse(), (x) => `${x.p.f} ${x.p.R.n} ${marcador(x.p)}`)) }, 'Bajar para Excel'));
  };
  pintar(); return caja;
}
