// Rendimiento de los jugadores: una tabla con todo, que se desliza y se ordena por cualquier columna.
import { el, poner, miles, dec, dia, lista, botones, mini, plural } from './util.js';
import { D, C, FAMILIAS, sumar } from './datos.js';
import { cab, nada, estado } from './vistas.js';
import { tablaAncha, bajar, aCsv } from './tabla.js';

const pct = (v) => `${dec(v, 0)}%`, d2 = (v) => dec(v, 2);
export function rendimiento(raiz) {
  const e = estado('rend', { que: 'campo', per: String(D.anio), quien: 'todos', comp: '', modo: 'total', pos: '' }), filtros = el('div', { class: 'filtros' }), arriba = el('div'), cuerpo = el('div');
  const pone = (k) => (v) => { e[k] = v; pintar(); };
  const pintar = () => {
    const arq = e.que === 'arq', anios = [...new Set(D.T.filter((t) => t.oficial).map((t) => t.anio))].sort((a, b) => b - a);
    poner(arriba, botones('Quiénes', [['campo', 'Jugadores de campo'], ['arq', 'Arqueros']], e.que, pone('que')));
    poner(filtros, lista('Período', [[String(D.anio), `Temporada ${D.anio}`], ['todo', 'Todo en Lanús'], { grupo: 'Otra temporada', opciones: anios.filter((a) => a < D.anio).map((a) => [String(a), String(a)]) }], e.per, pone('per')),
      lista('Quiénes', [['todos', 'Todos'], ['plantel', 'Plantel actual'], ['cedido', 'Cedidos']], e.quien, pone('quien')), lista('Competencia', [['', 'Todas'], ...FAMILIAS], e.comp, pone('comp')),
      !arq && lista('Puesto', [['', 'Todos'], ['Defensor', 'Defensores'], ['Mediocampista', 'Mediocampistas'], ['Delantero', 'Delanteros']], e.pos, pone('pos')),
      lista('Mostrar', [['total', 'Totales'], ['pj', 'Por partido'], ['90', 'Cada 90 minutos']], e.modo, pone('modo')));
    const va = (t) => t.oficial && (e.per === 'todo' || t.anio === +e.per) && (!e.comp || t.fam === e.comp);
    const min = e.modo === 'total' ? 1 : e.per === 'todo' ? 20 : 5; // con pocos partidos el promedio no dice nada
    const l = D.J.filter((j) => j.arquero === arq && (arq || !e.pos || j.puesto === e.pos) && (e.quien === 'todos' || j.pl?.sit === e.quien)).map((j) => ({ j, s: sumar(j.of.filter((f) => va(D.T[f[0]]))) })).filter((x) => x.s[C.pj] >= min);
    const q = (k) => (x) => x.s[C[k]], mins = (x) => (x.s[C.sinMin] ? null : x.s[C.min]), sobre = (f) => (x) => { const v = f(x); if (v === null || e.modo === 'total') return v; if (e.modo === 'pj') return v / x.s[C.pj]; const m = mins(x); return m ? (v / m) * 90 : null; };
    const fm = e.modo === 'total' ? miles : d2, ga = (x) => x.s[C.g] + x.s[C.a], c = (k, t, n, v, f, inv) => ({ k, t, n, v, f, inv });
    const PJ = c('pj', 'PJ', 'Partidos', q('pj')), TIT = c('tit', 'TIT', 'De titular', q('tit')), MIN = c('min', 'MIN', 'Minutos', mins), PTS = c('ef', '%PTS', 'Porcentaje de puntos con él en cancha', (x) => ((3 * x.s[C.gan] + x.s[C.emp]) / (3 * x.s[C.pj])) * 100, pct), GAN = c('gan', 'GAN', 'Partidos ganados', q('gan')), TA = c('ta', 'TA', 'Amarillas', sobre(q('ta')), fm), TR = c('tr', 'TR', 'Rojas', sobre(q('tr')), fm);
    const cols = arq
      ? [PJ, TIT, MIN, c('gc', 'GR', 'Goles recibidos', sobre(q('gc')), fm, true), c('gcp', 'GR/PJ', 'Goles recibidos por partido', (x) => (x.s[C.arq] ? x.s[C.gc] / x.s[C.arq] : null), d2, true), c('vi', 'VI', 'Vallas invictas', q('vi')), c('pvi', '%VI', 'Porcentaje de vallas invictas', (x) => (x.s[C.arq] ? (100 * x.s[C.vi]) / x.s[C.arq] : null), pct), PTS, GAN, TA, TR]
      : [PJ, TIT, c('ing', 'ING', 'Ingresó desde el banco', (x) => x.s[C.pj] - x.s[C.tit]), MIN, c('g', 'G', 'Goles', sobre(q('g')), fm), c('a', 'A', 'Asistencias', sobre(q('a')), fm), c('ga', 'G+A', 'Goles más asistencias', sobre(ga), fm), c('mg', 'MIN/GA', 'Minutos por gol o asistencia', (x) => { const m = mins(x); return ga(x) && m ? m / ga(x) : null; }, (v) => miles(Math.round(v)), true), c('pen', 'PEN', 'Goles de penal', sobre(q('pen')), fm), PTS, GAN, TA, TR];
    const ayuda = el('p', { class: 'chica' }, cols.map((x) => `${x.t}: ${x.n.toLowerCase()}`).join('. '), '.');
    poner(cuerpo, el('p', { class: 'chica' }, plural(l.length, 'jugador', 'jugadores'), min > 1 && ` con ${min} partidos o más`, '. Deslizá la tabla y tocá un título para ordenar.'),
      l.length ? tablaAncha({ cols, filas: l, e, nombre: (x, n) => el('a', { href: `#j/${x.j.id}` }, el('span', { class: 'nro' }, n), mini(x.j), el('span', {}, x.j.n)) }) : nada('No hay jugadores con esos filtros.'),
      ayuda, e.per === 'todo' && el('p', { class: 'chica' }, 'En los años viejos faltan asistencias, tarjetas y algunos minutos: un guion marca que el dato está incompleto.'),
      l.length > 0 && el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`rendimiento-${e.per === 'todo' ? 'historico' : e.per}-${arq ? 'arqueros' : 'jugadores'}.csv`, aCsv(cols, [...l].sort((a, b) => b.s[C.pj] - a.s[C.pj]), (x) => x.j.n)) }, 'Bajar para Excel'));
  };
  poner(raiz, cab('Rendimiento', `Partidos oficiales en Lanús, hasta el ${dia(D.ultimoPartido)}`), arriba, filtros, cuerpo); pintar();
}
