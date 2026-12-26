// Las estadísticas de cada jugador en cada partido: todos los de un partido, y todos los partidos de uno.
import { plegar } from './piezas.js';
import { el, poner, miles, dia, signo, lista, botones, mini, plural } from './util.js';
import { D, P, FAMILIAS, agrupar, balance } from './datos.js';
import { sec, nada, estado, chip, marcador } from './vistas.js';
import { mientras } from './ficha.js';
import { QUE, sumaDe, hayDetalle, columnasDe, pieDetalle, elegirQue } from './detalle.js';
import { tablaAncha, bajar, aCsv } from './tabla.js';

// Lo que hizo un jugador (a: su aparición) en un partido. null: el dato no está.
export function hoja(p, a) {
  const i = a[0], q = (f) => p.goles.filter(f).length, t = p.tarj.filter((x) => x[0] === 0 && x[1] === i), c = mientras(p, a);
  return { p, a, det: sumaDe(D.J[i], [[p, a]]), min: a[2], tit: a[1] === 0, g: q((g) => g[0] === 0 && g[2] === i && !g[4]), as: q((g) => g[0] === 0 && g[5] === i && i > 0), ta: t.filter((x) => !x[2]).length, tr: t.filter((x) => x[2]).length, gf: c?.gf ?? null, gc: c?.gc ?? null, dif: c ? c.gf - c.gc : null };
}
const col = (k, t, n, f, inv) => ({ k, t, n, v: (x) => x[k], f, inv });
const COLS = [col('min', 'MIN', 'Minutos'), col('g', 'G', 'Goles'), col('as', 'A', 'Asistencias'), col('gf', 'GF EN', 'Goles de Lanús con él en cancha'), col('gc', 'GC EN', 'Goles recibidos con él en cancha', miles, true), col('dif', '± EN', 'Diferencia de gol con él en cancha', signo), col('ta', 'TA', 'Amarillas'), col('tr', 'TR', 'Rojas')];
const conDatos = (l) => COLS.filter((c) => l.some((x) => c.v(x) !== null));
const siglas = (cols) => el('p', { class: 'chica' }, cols.map((c) => `${c.t}: ${c.n.toLowerCase()}`).join('. '), '. Un guion marca que el dato no está. Tocá un título para ordenar.');

export function jugadoresDe(p) {
  const l = p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => hoja(p, a)); if (!l.length) return null;
  const e = estado('hoja', { que: 'base' }), n = (x) => D.J[x.a[0]], hay = hayDetalle([p]), caja = el('div');
  const pintar = () => { const que = hay ? e.que : 'base', cols = que === 'base' ? conDatos(l) : [COLS[0], ...columnasDe(que, (x) => x.det)], ve = que === 'arco' ? l.filter((x) => n(x).arquero) : l; poner(caja, hay && botones('Datos', QUE, que, (v) => { e.que = v; delete e.ord; pintar(); }), tablaAncha({ cols, filas: ve, e, grupos: (o) => [['Titulares', o.filter((x) => x.tit)], ['Ingresaron', o.filter((x) => !x.tit)]].filter((g) => g[1].length), nombre: (x) => el('a', { href: `#j/${n(x).id}` }, el('span', { class: 'nro dorsal' }, x.a[5]), mini(n(x)), el('span', {}, n(x).n)) }), siglas(cols), que !== 'base' && el('p', { class: 'chica' }, 'Según Sofascore.')); };
  pintar(); return sec('Jugador por jugador', caja);
}

// per: con qué período abre. Sin eso, el último año que jugó.
export function partidoAPartido(j, per) {
  const todos = j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2), anios = [...new Set(todos.map(([p]) => p.anio))].reverse(); if (!anios.length) return nada('Sin partidos oficiales.');
  const e = estado(`pap-${per ?? ''}${j.id}`, { per: per ?? String(anios[0]), comp: '', cond: '', riv: '', que: 'base' }), caja = el('div'), pone = (k) => (v) => { e[k] = v; e.n = 40; pintar(); };
  const rivales = [...agrupar(todos, ([p]) => p.R)].sort((a, b) => a[0].n.localeCompare(b[0].n, 'es')), comps = FAMILIAS.filter(([k]) => todos.some(([p]) => p.T.fam === k));
  const pintar = () => {
    const l = todos.filter(([p]) => (e.per === 'todo' || p.anio === +e.per) && (!e.comp || p.T.fam === e.comp) && (!e.cond || p.cond === e.cond) && (!e.riv || p.R.id === e.riv)).map(([p, a]) => hoja(p, a)), hay = hayDetalle(l.map((x) => x.p)), que = hay ? e.que : 'base', datos = que === 'base' ? conDatos(l) : [COLS[0], ...columnasDe(que, (x) => x.det)], s = (k) => l.reduce((n, x) => n + (x[k] ?? 0), 0), b = balance(l.map((x) => x.p));
    const cols = [{ k: 'f', t: 'FECHA', n: 'Fecha', v: (x) => x.p.i, f: (i) => { const f = P[i].f; return e.per === 'todo' ? dia(f) : dia(f).slice(0, 5); } }, ...datos];
    poner(caja, plegar(lista('Período', [['todo', 'Todo en Lanús'], ...anios.map((a) => [String(a), String(a)])], e.per, pone('per')), lista('Rival', [['', 'Todos'], ...rivales.map(([r, q]) => [r.id, `${r.n} (${q.length})`])], e.riv, pone('riv')),
      comps.length > 1 && lista('Competencia', [['', 'Todas'], ...comps], e.comp, pone('comp')), lista('Cancha', [['', 'Todas'], ['L', 'De local'], ['V', 'De visitante'], ['N', 'Neutral']], e.cond, pone('cond')), hay && elegirQue(e, pone('que'))),
      !l.length ? nada('No jugó partidos con esos filtros.') : [
        el('p', {}, el('b', {}, plural(l.length, 'partido', 'partidos')), `: ${b.g} ganados, ${b.e} empatados y ${b.p} perdidos. `, j.arquero ? plural(l.filter((x) => x.p.gr === 0).length, 'partido sin goles en contra', 'partidos sin goles en contra') : `${plural(s('g'), 'gol', 'goles')} y ${plural(s('as'), 'asistencia', 'asistencias')}`, '.'),
        tablaAncha({ cols, filas: l, e, titulo: 'Partido', nombre: (x) => el('a', { href: `#p/${x.p.id}`, class: 'contra' }, mini(x.p.R), el('span', {}, `${x.p.cond === 'V' ? 'en ' : ''}${x.p.R.n}`, el('small', {}, chip(x.p.res), ` ${marcador(x.p)} · ${x.tit ? 'titular' : 'ingresó'}`))) }),
        siglas(datos), que !== 'base' && el('p', { class: 'chica' }, pieDetalle()), el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`${j.id}-${e.per}.csv`, aCsv(datos, [...l].reverse(), (x) => `${x.p.f} ${x.p.R.n} ${marcador(x.p)}`)) }, 'Bajar para Excel')]);
  };
  pintar(); return caja;
}
