// Los goles en video: resúmenes de canales oficiales de YouTube enganchados con cada partido.
import { filtrar } from './piezas.js';
import { el, poner, miles, dia, lista, plural, apellido as ape } from './util.js';
import { D, P, golesDe, primeros } from './datos.js';
import { cab, sec, nada, enlace, estado, marcador, equipos, mas, chip } from './vistas.js';
import { cuadroVideo } from './extras.js';

let mapa = null, de = null;
const indice = () => { if (de !== D) { de = D; mapa = new Map(P.map((p) => [p.id, p])); for (const r of D.resumenes) r.p = mapa.get(r[3]); } return D.resumenes; };
export const resumenesDe = (f) => { const visto = new Set(); return indice().filter((r) => r.p && f(r.p) && !visto.has(r.p) && visto.add(r.p)); };
export const delPartido = (p) => indice().filter((r) => r.p === p);
const apellido = (x) => (typeof x === 'number' ? ape(D.J[x].n, primeros()) : x || 'autor sin informar');
const autores = (p) => { const l = p.goles.filter((g) => g[0] === 0); return l.length ? l.map((g) => `${apellido(g[2])}${g[1] ? ` ${g[1]}'` : ''}${g[4] ? ' (e/c)' : ''}`).join(', ') : null; };
export const tarjetas = (l, ancho) => el('div', { class: `videos ${ancho ? 'ancho' : ''}` }, l.map((r) => {
  const p = r.p, t = p ? `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}` : r[4] || r[1], m = el('div', { class: 'pantalla' });
  m.append(el('button', { type: 'button', 'aria-label': `Ver los goles de ${t}`, onclick: () => poner(m, cuadroVideo(r[0], t)) }, el('img', { src: `https://i.ytimg.com/vi/${r[0]}/mqdefault.jpg`, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }), el('span', { class: 'play' })));
  return el('article', { class: 'video' }, m, r[4] && p && el('span', { class: 'sello principal' }, r[4]), el('div', { class: 'nom' }, p ? [chip(p.res), ' ', enlace(`#p/${p.id}`, t)] : t), p && autores(p) && el('div', { class: 'sub fuerte' }, autores(p)), el('div', { class: 'sub' }, [p && `${dia(p.f)}, ${p.T.n}`, p?.inst].filter(Boolean).join(' · ')), el('a', { class: 'sub', href: `https://www.youtube.com/watch?v=${r[0]}`, target: '_blank', rel: 'noopener noreferrer' }, `Abrir en YouTube (${r[2]})`));
}));
export const deJugador = (j) => resumenesDe((p) => golesDe(p, j.i) > 0);
const cuantos = () => resumenesDe(() => true).length;
// Se ve en Partidos > Goles en video y en Noticias > Goles.
export function losGoles() {
  const e = estado('goles', { anio: '', torneo: '', rival: '', quien: '', res: '', n: 12 }), caja = el('div'), filtros = el('div', { class: 'filtros' }), todos = resumenesDe(() => true), pone = (k) => (v) => { e[k] = v; e.n = 12; pintar(); };
  const imp = indice().filter((r) => r[4]).sort((a, b) => !a.p - !b.p || /ampe[oó]n/.test(b[4]) - /ampe[oó]n/.test(a[4]) || b.p.f.localeCompare(a.p.f));
  const cuenta = new Map(); for (const r of todos) for (const g of r.p.goles) if (g[0] === 0 && !g[4] && typeof g[2] === 'number') cuenta.set(g[2], (cuenta.get(g[2]) ?? 0) + 1);
  const pintar = () => {
    poner(filtros, lista('Año', [['', 'Todos'], ...[...new Set(todos.map((r) => r.p.anio))].sort((a, b) => b - a).map((a) => [String(a), String(a)])], e.anio, pone('anio')), lista('Torneo', [['', 'Todos'], ...[...new Set(todos.map((r) => r.p.T.n))].sort((a, b) => a.localeCompare(b, 'es')).map((n) => [n, n])], e.torneo, pone('torneo')), lista('Rival', [['', 'Todos'], ...[...new Set(todos.map((r) => r.p.R))].sort((a, b) => a.n.localeCompare(b.n, 'es')).map((r) => [r.id, r.n])], e.rival, pone('rival')),
      lista('Gol de', [['', 'Cualquiera'], ...[...cuenta].sort((a, b) => b[1] - a[1]).map(([i, n]) => [D.J[i].id, `${D.J[i].n} (${n})`])], e.quien, pone('quien')), lista('Resultado', [['', 'Todos'], ['G', 'Ganados'], ['E', 'Empatados'], ['P', 'Perdidos']], e.res, pone('res')));
    const j = e.quien && D.J.find((x) => x.id === e.quien), l = todos.filter((r) => (!e.anio || r.p.anio === +e.anio) && (!e.torneo || r.p.T.n === e.torneo) && (!e.rival || r.p.R.id === e.rival) && (!e.res || r.p.res === e.res) && (!j || golesDe(r.p, j.i)));
    const libre = !e.anio && !e.torneo && !e.rival && !e.quien && !e.res;
    poner(caja, libre && sec('Los que no se olvidan', tarjetas(imp, true)), sec(libre ? 'Los últimos' : 'Partidos', el('p', { class: 'chica' }, plural(l.length, 'partido', 'partidos')), l.length ? tarjetas(l.slice(0, e.n), true) : nada('No hay videos con esos filtros.'), mas(l.length - e.n, () => { e.n += 24; pintar(); })));
  };
  pintar(); return [filtrar(filtros), caja, el('p', { class: 'chica' }, 'Son videos de canales oficiales: Liga Profesional, ESPN Fans, TNT Sports, TyC Sports, Conmebol y el club. Si alguno no se deja ver acá, el enlace de abajo lo abre en YouTube.')];
}
export const goles = (raiz) => poner(raiz, cab('Goles en video', `Resúmenes de ${miles(cuantos())} partidos de Lanús`), losGoles());
