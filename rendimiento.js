// Rendimiento de los jugadores: una tabla con todo, ordenada por puesto, que se desliza y se ordena por cualquier columna.
import { el, poner, miles, dec, dia, signo, lista, botones, mini, plural } from './util.js';
import { D, C, FAMILIAS, agrupar, filaEn, oficiales, sumar } from './datos.js';
import { cab, nada, estado } from './vistas.js';
import { PUESTOS, porPuesto, puestoDe } from './carrera.js';
import { filtrar } from './piezas.js';
import { enCancha } from './ficha.js';
import { sumaDe, hayDetalle, columnasDe, pieDetalle, elegirQue } from './detalle.js';
import { partidoAPartido } from './porpartido.js';
import { tablaAncha, bajar, aCsv } from './tabla.js';

const pct = (v) => `${dec(v, 0)}%`, d2 = (v) => dec(v, 2);
const columnas = (arq, modo, x0 = true) => {
  const q = (k) => (x) => x.s[C[k]], mins = (x) => (x.s[C.sinMin] ? null : x.s[C.min]), sobre = (f) => (x) => { const v = f(x); if (v === null || modo === 'total') return v; if (modo === 'pj') return v / x.s[C.pj]; const m = mins(x); return m ? (v / m) * 90 : null; };
  const fm = modo === 'total' ? miles : d2, ga = (x) => x.s[C.g] + x.s[C.a], c = (k, t, n, v, f, inv) => ({ k, t, n, v, f, inv });
  const PJ = c('pj', 'PJ', 'Partidos', q('pj')), TIT = c('tit', 'TIT', 'De titular', q('tit')), MIN = c('min', 'MIN', 'Minutos', mins), PTS = c('ef', '%PTS', 'Porcentaje de puntos con él en cancha', (x) => ((3 * x.s[C.gan] + x.s[C.emp]) / (3 * x.s[C.pj])) * 100, pct), GAN = c('gan', 'GAN', 'Partidos ganados', q('gan')), TA = c('ta', 'TA', 'Amarillas', sobre(q('ta')), fm), TR = c('tr', 'TR', 'Rojas', sobre(q('tr')), fm);
  // Goles del equipo mientras estuvo en la cancha: por partido, para poder comparar.
  const en = (x) => (x.en ??= enCancha(x.j, x.va)), por = (f) => (x) => (en(x).min ? (f(en(x)) / en(x).min) * 90 : null), EC = x0 ? [c('ecf', 'GF EN', 'Goles de Lanús cada 90 minutos con él en cancha', por((s) => s.gf), d2), c('ecc', 'GC EN', 'Goles recibidos cada 90 minutos con él en cancha', por((s) => s.gc), d2, true), c('ecd', '± EN', 'Diferencia de gol con él en cancha', (x) => (en(x).pj ? en(x).gf - en(x).gc : null), signo)] : [];
  return arq
    ? [PJ, TIT, MIN, c('gc', 'GR', 'Goles recibidos', sobre(q('gc')), fm, true), c('gcp', 'GR/PJ', 'Goles recibidos por partido', (x) => (x.s[C.arq] ? x.s[C.gc] / x.s[C.arq] : null), d2, true), c('vi', 'VI', 'Vallas invictas', q('vi')), c('pvi', '%VI', 'Porcentaje de vallas invictas', (x) => (x.s[C.arq] ? (100 * x.s[C.vi]) / x.s[C.arq] : null), pct), c('g', 'G', 'Goles', sobre(q('g')), fm), PTS, GAN, ...EC, TA, TR]
    : [PJ, TIT, c('ing', 'ING', 'Ingresó desde el banco', (x) => x.s[C.pj] - x.s[C.tit]), MIN, c('g', 'G', 'Goles', sobre(q('g')), fm), c('a', 'A', 'Asistencias', sobre(q('a')), fm), c('ga', 'G+A', 'Goles más asistencias', sobre(ga), fm), c('mg', 'MIN/GA', 'Minutos por gol o asistencia', (x) => { const m = mins(x); return ga(x) && m ? m / ga(x) : null; }, (v) => miles(Math.round(v)), true), c('part', '%GOL', 'Porcentaje de los goles de Lanús con él en cancha en los que participó', (x) => (en(x).gf ? (100 * ga(x)) / en(x).gf : null), pct), c('pen', 'PEN', 'Goles de penal', sobre(q('pen')), fm), PTS, GAN, ...EC, TA, TR, c('gc', 'GR', 'Goles recibidos (arqueros)', (x) => (x.j.arquero ? sobre(q('gc'))(x) : null), fm, true), c('vi', 'VI', 'Vallas invictas (arqueros)', (x) => (x.j.arquero ? x.s[C.vi] : null))];
};
// Las de Sofascore: PJ y minutos cuentan solo los partidos con esos datos.
const det = (x) => (x.det ??= sumaDe(x.j, x.j.ap.filter(([p]) => x.va(p)))), deDetalle = (que, modo) => [{ k: 'xpj', t: 'PJ', n: 'Partidos con estos datos', v: (x) => det(x).n || null }, { k: 'xmin', t: 'MIN', n: 'Minutos en esos partidos', v: (x) => det(x).min || null }, ...columnasDe(que, det, modo)];
// Con filtro por la temporada actual va el dorsal del plantel; si no, el que más usó en esos partidos.
const dorsal = (j, va, hoy) => { if (hoy && j.pl?.num) return j.pl.num; const m = new Map(); for (const [p, a] of j.ap) if (a[1] !== 2 && a[5] && va(p)) m.set(a[5], (m.get(a[5]) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; };
const AGR = [['si', 'Por posición'], ['no', 'Todos juntos']];
// l: [{ j, s }]. va: qué torneos mirar para saber de qué jugó cada uno.
const tabla = (l, cols, e, va, vaP, hoy, elegir) => tablaAncha({ cols, filas: l, e, grupos: e.agr === 'si' ? (o) => porPuesto(o, va) : null, nombre: (x) => el(elegir ? 'button' : 'a', elegir ? { type: 'button', class: 'elige', onclick: () => elegir(x.j) } : { href: `#j/${x.j.id}` }, el('span', { class: 'nro dorsal' }, (x.d ??= dorsal(x.j, vaP, hoy))), mini(x.j), el('span', {}, x.j.n)) });
const siglas = (cols) => el('p', { class: 'chica' }, cols.map((x) => `${x.t}: ${x.n.toLowerCase()}`).join('. '), '. A la izquierda, el dorsal que más usó.');

// El plantel actual con todo lo que jugó en Lanús. Al elegir a uno se ven sus partidos, uno por uno.
function delPlantel() {
  const e = estado('rend-plantel', { j: '', comp: '', dt: '', modo: 'total', agr: 'si', que: 'base' }), caja = el('div'), pone = (k) => (v) => { e[k] = v; pintar(); };
  const pl = D.J.filter((j) => j.pl?.sit === 'plantel' && j.t[C.pj]).sort((a, b) => a.n.localeCompare(b.n, 'es')), sin = D.plantel.filter((p) => p.sit === 'plantel').length - pl.length;
  const dts = [...agrupar(pl.flatMap((j) => j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2).map(([p]) => p)), (p) => p.DT)].filter(([d]) => d).sort((a, b) => Math.max(...b[1].map((p) => p.i)) - Math.max(...a[1].map((p) => p.i)));
  const pintar = () => {
    const j = pl.find((x) => x.id === e.j), quien = lista('Jugador', [['', 'Todo el plantel'], ...pl.map((x) => [x.id, `${x.n} (${x.t[C.pj]})`])], j ? e.j : '', pone('j'));
    if (j) { poner(caja, el('div', { class: 'elegido' }, mini(j), el('h2', { class: 'tit' }, j.n), el('a', { href: `#j/${j.id}`, class: 'ver' }, 'Ver su ficha')), quien, partidoAPartido(j, 'todo')); return; }
    const va = (t) => t.oficial && (!e.comp || t.fam === e.comp), vaP = (p) => va(p.T) && (!e.dt || p.DT?.id === e.dt), l = pl.map((x) => ({ j: x, va: vaP, s: filaEn(x, vaP) })).filter((x) => x.s[C.pj]), hay = hayDetalle(oficiales().filter(vaP)), que = hay ? e.que : 'base', cols = que === 'base' ? columnas(false, e.modo) : deDetalle(que, e.modo), ve = que === 'base' ? l : l.filter((x) => det(x).n && (que !== 'arco' || x.j.arquero));
    poner(caja, el('div', { class: 'filtros' }, quien, lista('Competencia', [['', 'Todas'], ...FAMILIAS], e.comp, pone('comp')), lista('Técnico', [['', 'Todos'], ...dts.map(([d]) => [d.id, d.n])], e.dt, pone('dt')), lista('Mostrar', [['total', 'Totales'], ['pj', 'Por partido'], ['90', 'Cada 90 minutos']], e.modo, pone('modo')), hay && elegirQue(e, pone('que'))),
      botones('Orden', AGR, e.agr, pone('agr')), el('p', { class: 'chica' }, `${plural(ve.length, 'jugador', 'jugadores')}${que === 'base' ? ', con todos sus partidos oficiales en Lanús' : ''}. Tocá un nombre para verlos uno por uno.`),
      ve.length ? tabla(ve, cols, e, va, vaP, true, (x) => { e.j = x.id; pintar(); caja.scrollIntoView({ block: 'start' }); }) : nada('No hay jugadores con esos filtros.'), siglas(cols), que !== 'base' && el('p', { class: 'chica' }, pieDetalle()), sin > 0 && el('p', { class: 'chica' }, `${sin === 1 ? 'Falta uno del plantel que todavía no jugó' : `Faltan ${sin} del plantel que todavía no jugaron`} partidos oficiales en Lanús.`));
  };
  pintar(); return caja;
}

export function rendimiento(raiz) {
  const v = estado('rend-vista', { v: 'temp' }), caja = el('div'), ver = () => poner(caja, botones('Qué ver', [['temp', 'Por temporada'], ['plantel', 'Plantel actual']], v.v, (x) => { v.v = x; ver(); }), v.v === 'plantel' ? delPlantel() : porTemporada());
  poner(raiz, cab('Rendimiento', `Partidos oficiales en Lanús, hasta el ${dia(D.ultimoPartido)}`), caja); ver();
}
function porTemporada() {
  const e = estado('rend', { per: String(D.anio), quien: 'todos', comp: '', modo: 'total', pos: '', dt: '', agr: 'si', que: 'base' }), filtros = el('div', { class: 'filtros' }), arriba = el('div'), cuerpo = el('div');
  const pone = (k) => (v) => { e[k] = v; if (k === 'dt' && v) e.per = 'todo'; if (k === 'per' && v !== 'todo') e.dt = ''; e.n = 40; pintar(); };
  const anios = [...new Set(D.T.filter((t) => t.oficial).map((t) => t.anio))].sort((a, b) => b - a), dts = [...agrupar(oficiales(), (p) => p.DT)].sort((a, b) => b[1].at(-1).i - a[1].at(-1).i);
  const pintar = () => {
    const arq = e.pos === '0';
    poner(arriba, botones('Orden', AGR, e.agr, pone('agr')));
    poner(filtros, lista('Período', [[String(D.anio), `Temporada ${D.anio}`], ['todo', 'Todo en Lanús'], { grupo: 'Otra temporada', opciones: anios.filter((a) => a < D.anio).map((a) => [String(a), String(a)]) }], e.per, pone('per')),
      lista('Técnico', [['', 'Todos'], ...dts.map(([d, ps]) => [d.id, `${d.n} (${ps.length})`])], e.dt, pone('dt')),
      lista('Quiénes', [['todos', 'Todos'], ['plantel', 'Plantel actual'], ['cedido', 'Cedidos']], e.quien, pone('quien')), lista('Competencia', [['', 'Todas'], ...FAMILIAS], e.comp, pone('comp')),
      lista('Puesto', [['', 'Todos'], ...PUESTOS.slice(0, 11).map((t, i) => [String(i), t])], e.pos, pone('pos')),
      lista('Mostrar', [['total', 'Totales'], ['pj', 'Por partido'], ['90', 'Cada 90 minutos']], e.modo, pone('modo')), elegirQue(e, pone('que')));
    const va = (t) => t.oficial && (e.per === 'todo' || t.anio === +e.per) && (!e.comp || t.fam === e.comp);
    const min = e.modo === 'total' ? 1 : e.per === 'todo' && !e.dt ? 20 : 5; // con pocos partidos el promedio no dice nada
    const l = D.J.filter((j) => (e.quien === 'todos' || j.pl?.sit === e.quien)).map((j) => ({ j, s: e.dt ? filaEn(j, (p) => p.DT?.id === e.dt && va(p.T)) : sumar(j.of.filter((f) => va(D.T[f[0]]))) })).filter((x) => x.s[C.pj] >= min && (!e.pos || puestoDe(x.j, va) === +e.pos));
    const vaP = (p) => va(p.T) && (!e.dt || p.DT?.id === e.dt); for (const x of l) x.va = vaP;
    const hay = hayDetalle(oficiales().filter(vaP)), que = hay ? e.que : 'base', cols = que === 'base' ? columnas(arq, e.modo) : deDetalle(que, e.modo), ve = que === 'base' ? l : l.filter((x) => det(x).n && (que !== 'arco' || x.j.arquero));
    poner(cuerpo, e.que !== 'base' && !hay && el('p', { class: 'duda' }, 'De ese período no hay datos de ataque, pases ni defensa: se muestra lo principal.'), el('p', { class: 'chica' }, plural(ve.length, 'jugador', 'jugadores'), min > 1 && ` con ${min} partidos o más`, '. Deslizá la tabla y tocá un título para ordenar.'),
      ve.length ? tabla(ve, cols, e, va, vaP, e.per === String(D.anio) && !e.dt) : nada('No hay jugadores con esos filtros.'),
      siglas(cols), que !== 'base' && el('p', { class: 'chica' }, pieDetalle()), e.per === 'todo' && que === 'base' && el('p', { class: 'chica' }, 'En los años viejos faltan asistencias, tarjetas y algunos minutos: un guion marca que el dato está incompleto.'),
      l.length > 0 && el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`rendimiento-${e.dt || (e.per === 'todo' ? 'historico' : e.per)}-${arq ? 'arqueros' : 'jugadores'}.csv`, aCsv(cols, [...ve].sort((a, b) => b.s[C.pj] - a.s[C.pj]), (x) => x.j.n)) }, 'Bajar para Excel'));
  };
  pintar(); return el('div', {}, arriba, filtrar(filtros), cuerpo);
}

// La tabla de todos los que jugaron en un grupo de partidos: se usa en la ficha de cada técnico.
export function tablaDe(ps, clave) {
  const e = estado(`tabla${clave}`, { agr: 'si' }), S = new Set(ps), T = new Set(ps.map((p) => p.T)), caja = el('div'), pone = (k) => (v) => { e[k] = v; e.n = 40; pintar(); };
  const todos = D.J.map((j) => ({ j, s: filaEn(j, (p) => S.has(p)), va: (p) => S.has(p) })).filter((x) => x.s[C.pj]);
  const pintar = () => { const l = todos, cols = columnas(false, 'total'); poner(caja, botones('Orden', AGR, e.agr, pone('agr')), el('p', { class: 'chica' }, plural(l.length, 'jugador', 'jugadores'), '. Tocá un título para ordenar.'), l.length ? tabla(l, cols, e, (t) => T.has(t), (p) => S.has(p)) : nada('Sin datos.'), siglas(cols)); };
  pintar(); return caja;
}
