// Los números de cada jugador fuera de Lanús y el orden por puesto en la cancha.
import { el, miles, dia, plural, mini, escudoLanus } from './util.js';
import { D, C, etapa, sumar } from './datos.js';
import { sec } from './vistas.js';

// ---------- Orden por puesto: del arco al ataque ----------
export const PUESTOS = ['Arqueros', 'Laterales derechos', 'Defensores centrales', 'Laterales izquierdos', 'Defensores', 'Mediocampistas defensivos', 'Mediocampistas ofensivos', 'Mediocampistas', 'Extremos', 'Delanteros centro', 'Delanteros', 'Sin posición cargada'];
const EN = { Arquero: 0, 'Lateral Derecho': 1, 'Carrilero derecho': 1, 'Defensor Central': 2, 'Central derecho': 2, 'Central izquierdo': 2, 'Líbero': 2, 'Back derecho': 2, 'Back izquierdo': 2, 'Lateral Izquierdo': 3, 'Carrilero izquierdo': 3, Defensor: 4, 'Volante Central': 5, 'Volante Interno': 5, 'Volante interno derecho': 5, 'Volante interno izquierdo': 5, 'Centrojás': 5, 'Half derecho': 5, 'Half izquierdo': 5, 'Volante Ofensivo': 6, Mediapunta: 6, 'Volante derecho': 6, 'Volante izquierdo': 6, Mediocampista: 7, Extremo: 8, 'Extremo derecho': 8, 'Extremo izquierdo': 8, 'Puntero derecho': 8, 'Puntero izquierdo': 8, 'Wing derecho': 8, 'Wing izquierdo': 8, 'Delantero centro': 9, 'Delantero interior derecho': 9, 'Delantero interior izquierdo': 9 };
const GENERAL = { Arquero: 0, Defensor: 4, Mediocampista: 7, Delantero: 10 };
// El puesto en el que más veces fue titular en esos torneos; si no fue titular, el de toda su etapa en Lanús, y si no, el de la ficha.
export function puestoDe(j, va = () => true) {
  if (j.arquero) return 0;
  if (EN[j.pl?.pu] !== undefined) return EN[j.pl.pu]; // confirmado por Momento Granate
  const mirar = (f) => { const n = new Map(); for (const [p, a] of j.ap) { const x = a[1] === 0 && f(p.T) && D.pos[a[7]], k = x === 'Delantero' ? 9 : j.puesto === 'Delantero' && /^Volante (derecho|izquierdo)$/.test(x) ? 8 : EN[x]; // un delantero que arranca por la banda es extremo
    if (k !== undefined) n.set(k, (n.get(k) ?? 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; };
  return mirar((T) => T.oficial && va(T)) ?? mirar((T) => T.oficial) ?? EN[j.pos] ?? GENERAL[j.puesto] ?? 11;
}
// l: lista de { j }. Devuelve [título, jugadores] solo de los puestos que tienen alguien.
export const puestoLibre = (t) => EN[t] ?? GENERAL[t] ?? 11;
export const secPuesto = (t, ...h) => el('section', { class: 'sec por-puesto' }, el('h2', { class: 'tit' }, t), ...h);
export const porPuesto = (l, va) => { const g = PUESTOS.map(() => []); for (const x of l) g[puestoDe(x.j, va)].push(x); return PUESTOS.map((t, i) => [t, g[i]]).filter((x) => x[1].length); };

// ---------- Otros clubes y selección ----------
const PAIS = { Argentina: 'ar', Paraguay: 'py', Uruguay: 'uy', Chile: 'cl', Honduras: 'hn', Colombia: 'co' };
const escudo = (id, n) => el('span', { class: 'mini esc', 'aria-hidden': 'true' }, id ? el('img', { src: `medios/o/${id}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.replaceWith(n[0]) }) : n[0]);
const bandera = (n) => el('span', { class: `bandera ${PAIS[n.split(' ')[0]] ?? ''}`, 'aria-hidden': 'true' });
const aniosDe = (l) => l.map(([, a, b]) => (a === b || !b ? a : !a ? b : `${a} a ${b}`)).filter(Boolean).join(' y ');
const num = (n, t) => el('div', { class: 'n' }, n === null ? '-' : miles(n), el('small', {}, t));
const fila = (img, n, sub, nums, clase) => el('li', { class: clase }, el('div', { class: 'fila-club' }, img, el('div', {}, el('div', { class: 'nom' }, n), sub && el('div', { class: 'sub' }, sub)), nums));

export function carrera(j) {
  const A = j.arquero, F = j.fuera, de = (t) => F.filter((x) => x[0] === t), club = de(0), sel = de(1), juv = de(2), res = de(3);
  const nums = ([, , , pj, g, a, gr, vi]) => [num(pj, 'PJ'), A ? num(gr, 'recibidos') : num(g, 'goles'), A ? num(vi, 'invictas') : num(a, 'asist.')];
  const t = j.t, wiki = F.some((x) => x[14]), tm = F.some((x) => !x[14]), faltan = club.some((x) => x[3] === null), suma = (i) => club.reduce((s, x) => s + (x[i] ?? 0), 0), junto = (i, mio) => (club.some((x) => x[3] !== null && x[i] === null) ? null : mio + suma(i)); // si a un club le falta el dato, no se suma a medias
  const filas = club.map((x) => fila(escudo(x[2], x[1]), x[1], x[13], x[3] === null ? null : nums(x)));
  const resto = club.length ? [] : j.otros.filter((o) => !/^Lanús/.test(o[0])); // el Museo solo si no hay otra fuente (pedido del usuario)
  const lanus = t[C.pj] > 0 && fila(escudoLanus('esc-c'), 'Lanús', etapa(j), [num(t[C.pj], 'PJ'), A ? num(t[C.gc], 'recibidos') : num(t[C.g], 'goles'), A ? num(t[C.vi], 'invictas') : num(t[C.a], 'asist.')], 'yo');
  const total = club.length > 0 && fila(el('span'), faltan ? 'Total conocido' : 'Total', null, [num(t[C.pj] + suma(3), 'PJ'), A ? num(junto(6, t[C.gc]), 'recibidos') : num(junto(4, t[C.g]), 'goles'), A ? num(junto(7, t[C.vi]), 'invictas') : num(junto(5, t[C.a]), 'asist.')], 'total');
  const seleccion = (l) => el('ul', { class: 'lista clubera' }, l.map((x) => fila(bandera(x[1]), x[1], x[11] && `Debutó el ${dia(x[11])}`, [num(x[3], 'PJ'), !A && num(x[4], 'goles')])));
  return [
    club.length > 0 && sec('Todos sus clubes', el('ul', { class: 'lista clubera' }, lanus, filas, total)),
    resto.length > 0 && sec('Otros clubes', el('ul', { class: 'lista clubera' }, resto.map(([n, a, b, id]) => fila(escudo(id, n), n, aniosDe([[n, a, b]])))), el('p', { class: 'chica' }, 'Clubes y años según el Museo Granate: no encontramos otra fuente. Faltan los partidos y los goles.')),
    sel.length > 0 ? sec('Selección mayor', seleccion(sel)) : j.seleccion && !juv.length && sec('Selección', el('p', {}, j.seleccion)),
    juv.length > 0 && sec('Selecciones juveniles y olímpicas', seleccion(juv)),
    res.length > 0 && sec('Reserva y juveniles', el('ul', { class: 'lista clubera' }, res.map((x) => { const n = x[1].replace(/ (II|B|Res\.)$/, ' (Reserva)').replace(/ [US](\d\d)$/, ' Sub $1'); return fila(/^Lanús/.test(n) ? escudoLanus('esc-c') : escudo('', n), n, null, nums(x)); }))),
    F.length > 0 && el('p', { class: 'chica' }, `Los números de Lanús son los del club; los demás, de ${[tm && 'Transfermarkt', wiki && 'Wikidata (la base de datos de Wikipedia)'].filter(Boolean).join(' y ')}, a diciembre de 2026.`, wiki && ' Wikidata suele contar solo los partidos de liga.', faltan && ' Donde no hay números, la fuente no los informa.', tm && F.some((x) => x[12]) && ' Lo anterior a 2005 puede estar incompleto (VERIFICAR).'),
    !F.length && !j.otros.length && el('p', { class: 'nada' }, 'No hay datos de otros clubes.')];
}
