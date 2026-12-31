// Lo que sale del Museo Granate: camisetas, presidentes, leyendas y jugadores de selección.
import { el, poner, lista, plural, imagen, mini, miles, dec, delDia, norm, esEquipo } from './util.js';
import { D, C, P, balance, jugadoresEn, agrupar, etapa } from './datos.js';
import { cab, sec, nada, estado, resumen, listado, deJug, pestanas, enlace, dato, barra, mas } from './vistas.js';
import { filtrar } from './piezas.js';
import { compartirBoton } from './extras.js';
import { placa } from './compartir.js';

export const oficialesDe = (c) => c.ps.filter((p) => p.T.oficial && p.jugado);
const foto = (c, chica) => el('img', { src: `medios/c/${c.id}${chica ? '-m' : ''}.webp`, alt: `Camiseta ${c.n.toLowerCase()}`, loading: 'lazy', decoding: 'async', onerror: (e) => e.target.remove() });
export const percha = (l) => el('div', { class: 'percha' }, l.map((c) => { const b = balance(oficialesDe(c)); return el('a', { href: `#camiseta/${c.id}` }, foto(c, true), el('b', {}, c.n), el('small', {}, b.pj ? `${plural(b.pj, 'partido', 'partidos')}, ${dec(b.ef, 0)}% de los puntos` : c.hasta > D.anio ? 'Para estrenar' : 'Sin partidos cargados')); }));
export const camisetaDelDia = () => { const l = D.C.filter((c) => c.para === 'Jugador' && oficialesDe(c).length > 4), c = l[delDia(l.length, 9)], b = balance(oficialesDe(c)); return el('a', { href: `#camiseta/${c.id}`, class: 'prenda' }, foto(c), el('div', {}, el('span', { class: 'rotulo' }, 'La camiseta del día'), el('b', { class: 'tit' }, c.n), el('p', {}, [c.marca && c.marca !== 'Sin marca' && c.marca, `${b.pj} partidos: ${b.g}G ${b.e}E ${b.p}P`].filter(Boolean).join(' · ')))); };

export function camisetas(raiz) {
  const e = estado('camisetas', { t: '', m: '', d: '', o: 'nueva', n: 24 }), filtros = el('div', { class: 'filtros' }), cuerpo = el('div'), pone = (k) => (v) => { e[k] = v; e.n = 24; pintar(); };
  const marcas = [...agrupar(D.C, (c) => c.marca || undefined)].sort((a, b) => b[1].length - a[1].length), dec10 = [...new Set(D.C.map((c) => Math.floor(c.desde / 10) * 10))].sort((a, b) => b - a);
  const pintar = () => {
    poner(filtros, lista('Tipo', [['', 'Todas'], ...['Titular', 'Suplente', 'Tercera', 'Cuarta'].map((t) => [t, t]), ['arq', 'De arquero']], e.t, pone('t')), lista('Marca', [['', 'Todas'], ...marcas.map(([m, l]) => [m, `${m} (${l.length})`])], e.m, pone('m')), lista('Década', [['', 'Todas'], ...dec10.map((d) => [String(d), `${d} a ${d + 9}`])], e.d, pone('d')), lista('Ordenar por', [['nueva', 'Más nueva'], ['vieja', 'Más vieja'], ['pj', 'Más partidos'], ['ef', 'Mejor % de puntos']], e.o, pone('o')));
    const v = new Map(D.C.map((c) => [c, balance(oficialesDe(c))])), l = D.C.filter((c) => (!e.t || (e.t === 'arq' ? c.para === 'Arquero' : c.tipo === e.t && c.para === 'Jugador')) && (!e.m || c.marca === e.m) && (!e.d || (c.desde <= +e.d + 9 && c.hasta >= +e.d)) && (e.o !== 'ef' || v.get(c).pj >= 10)).sort({ nueva: (a, b) => b.hasta - a.hasta || b.desde - a.desde, vieja: (a, b) => a.desde - b.desde, pj: (a, b) => v.get(b).pj - v.get(a).pj, ef: (a, b) => v.get(b).ef - v.get(a).ef }[e.o]);
    poner(cuerpo, el('p', { class: 'chica' }, plural(l.length, 'camiseta', 'camisetas'), e.o === 'ef' && ' con 10 partidos o más'), l.length ? percha(l.slice(0, e.n)) : nada('No hay camisetas con esos filtros.'), mas(l.length - e.n, () => { e.n += 48; pintar(); }), el('p', { class: 'pie' }, 'Fotos y datos: Museo Granate.'));
  };
  poner(raiz, cab('Camisetas', `${D.C.length} modelos, de 1915 a hoy`), filtrar(filtros), cuerpo); pintar();
}
export function camiseta(raiz, id) {
  const c = D.C.find((x) => x.id === id); if (!c) return false; const ps = oficialesDe(c), js = jugadoresEn(ps), tit = [...new Set(ps.filter((p) => p.T.titulo === 'principal' || p.T.titulo === 'ascenso').map((p) => p.T))];
  poner(raiz, el('div', { class: 'afiche sin prendaza' }, foto(c), el('div', { class: 'texto' }, el('span', { class: 'rotulo' }, c.marca || 'Sin dato de marca'), el('h1', { class: 'tit' }, c.n), c.detalle && norm(c.detalle) !== norm(c.tipo) && el('p', {}, c.detalle))), esEquipo() && c.nota && el('p', { class: 'duda' }, el('b', {}, 'Verificar. '), c.nota, '.'),
    ps.length ? [resumen(balance(ps)), tit.length > 0 && sec('Con esta camiseta fue campeón', el('div', { class: 'estrellas' }, tit.map((t) => enlace(`#t/${t.id}`, [el('b', {}, t.anio), el('span', {}, t.n)], t.titulo)))), pestanas('camiseta', [['partidos', 'Partidos'], ['jugadores', 'Jugadores']], (v) => (v === 'partidos' ? listado(ps) : el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goleadores'), deJug(js, 'g', 'goles', 10, true)), el('div', {}, el('h3', {}, 'Más partidos'), deJug(js, 'pj', 'PJ', 10, true)))))] : nada(c.hasta > D.anio ? 'Todavía no se estrenó.' : 'El club no tiene partidos cargados con esta camiseta.'), el('p', { class: 'pie' }, 'Qué camiseta se usó en cada partido, según el Museo Granate.', c.hasta >= 2023 && c.desde <= 2025 && ' De 2023 a 2025 el club cargó muy pocos partidos: estos números están incompletos.'));
  return c.n;
}
export function presidentes(raiz) {
  const l = []; for (const [a, z, n, nota] of D.presidentes) { const u = l.at(-1); if (u?.n === n && a <= u.z + 1) { u.z = z; if (nota) u.nota = nota; } else l.push({ a, z, n, nota }); }
  const cuenta = agrupar(l, (x) => x.n);
  poner(raiz, cab('Presidentes', `${cuenta.size} presidentes desde 1915`), el('ul', { class: 'lista' }, [...l].reverse().map((x) => el('li', {}, el('div', { class: 'cal27' }, el('b', {}, x.a === x.z ? x.a : `${x.a}-${String(x.z).slice(2)}`), el('div', {}, el('div', { class: 'nom' }, x.n, x.z > D.anio && el('span', { class: 'sello principal' }, 'Actual')), el('div', { class: 'sub' }, [cuenta.get(x.n).length > 1 && plural(cuenta.get(x.n).length, 'período', 'períodos'), x.nota.replace(/^./, (y) => y.toUpperCase())].filter(Boolean).join(' · '))))))), el('p', { class: 'pie' }, 'Comisiones directivas según el Museo Granate. Los mandatos seguidos se muestran juntos.'));
}
const galeria = (l) => el('div', { class: 'galeria' }, l.map((j) => el('a', { href: `#j/${j.id}` }, j.foto ? imagen(j) : el('span', { class: 'letra' }, j.n[0]), el('b', {}, j.n), el('small', {}, [etapa(j), `${miles(j.t[C.pj])} PJ`].join(' · ')))));
export function glorias(raiz) {
  const de = (h) => D.J.filter((j) => j.honor === h).sort((a, b) => b.t[C.pj] - a.t[C.pj]), sel = D.J.filter((j) => j.seleccion), pais = [...agrupar(sel.flatMap((j) => j.seleccion.split(',').map((s) => [s, j])), (x) => x[0])].sort((a, b) => b[1].length - a[1].length);
  poner(raiz, cab('Glorias', 'Los reconocidos por el club y los que jugaron en su selección'), pestanas('glorias', [['ley', 'Leyendas'], ['ido', 'Ídolos'], ['ref', 'Referentes'], ['sel', `Selección (${sel.length})`]], (v) => (v !== 'sel' ? galeria(de({ ley: 'Leyenda', ido: 'Ídolo', ref: 'Referente' }[v])) : [el('p', { class: 'chica' }, 'Futbolistas de Lanús que jugaron alguna vez en su selección, estuvieran o no en el club en ese momento.'), pais.map(([p, l]) => sec(`${p} (${l.length})`, el('ul', { class: 'lista' }, l.map((x) => x[1]).sort((a, b) => b.t[C.pj] - a.t[C.pj]).map((j) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, etapa(j))), el('div', { class: 'n' }, miles(j.t[C.pj]), el('small', {}, 'PJ'))))))))])), el('p', { class: 'pie' }, 'Categorías y selecciones según el Museo Granate.'));
}
