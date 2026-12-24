// Piezas que usan varias pantallas: filtros plegados, gráficos de columnas y la formación en la cancha.
import { el, poner, mini, miles, plural, apellido } from './util.js';
import { D, C, balance, agrupar, sumar, primeros } from './datos.js';

// Los filtros quedan guardados detrás de un botón que dice cuáles están puestos.
export function filtrar(filtros) {
  const puestos = el('span'), quitar = el('button', { type: 'button', class: 'enlace', onclick: () => { for (let i = 0; i < 12; i++) { const s = [...filtros.querySelectorAll('select')].find((x) => x.selectedIndex > 0); if (!s) break; s.selectedIndex = 0; s.dispatchEvent(new Event('change')); } } }, 'Quitar filtros');
  const d = el('details', { class: 'filtrar', open: matchMedia('(min-width: 900px)').matches }, el('summary', {}, el('b', {}, 'Filtrar y ordenar'), puestos), filtros, quitar);
  const ver = () => { const l = [...filtros.querySelectorAll('select')].filter((s) => s.selectedIndex > 0).map((s) => s.selectedOptions[0].textContent); puestos.textContent = l.join(' · '); quitar.hidden = !l.length; };
  new MutationObserver(ver).observe(filtros, { childList: true }); ver(); return d;
}

// Columnas por década: ganados, empatados y perdidos.
export function porDecada(ps) {
  const g = [...agrupar(ps, (p) => Math.floor(p.anio / 10) * 10)].sort((a, b) => a[0] - b[0]).map(([d, l]) => [d, balance(l)]); if (g.length < 3) return null; for (let d = g[0][0]; d < g.at(-1)[0]; d += 10) if (!g.some((x) => x[0] === d)) g.push([d, balance([])]); g.sort((a, b) => a[0] - b[0]);
  const top = Math.max(...g.map((x) => x[1].pj)), h = (n) => ({ '--h': n / top });
  return el('figure', { class: 'columnas', role: 'group', 'aria-label': 'Resultados por década' }, el('ul', {}, g.map(([d, b]) => el('li', { 'aria-label': `Década de ${d}: ${b.g} ganados, ${b.e} empatados y ${b.p} perdidos` }, el('b', {}, b.pj || ''), [['P', b.p], ['E', b.e], ['G', b.g]].map(([k, n]) => n > 0 && el('i', { class: k, estilo: h(n) })), el('span', {}, d)))), el('figcaption', {}, [['G', 'Ganados'], ['E', 'Empatados'], ['P', 'Perdidos']].map(([k, t]) => el('span', {}, el('i', { class: k }), t)), el('span', {}, 'Arriba, los partidos')));
}
// Partidos de un jugador en cada año, con sus goles debajo.
export function porAnio(j) {
  const m = agrupar(j.of, (f) => D.T[f[0]].anio), n = (a) => sumar(m.get(a) ?? []), l = []; if (j.anios.length < 3) return null; for (let a = j.anios[0]; a <= j.anios.at(-1); a++) l.push([a, n(a)]);
  const top = Math.max(...l.map((x) => x[1][C.pj])), k = j.arquero ? 'vi' : 'g';
  return el('figure', { class: 'columnas anios', role: 'group', 'aria-label': 'Partidos por año' }, el('ul', {}, l.map(([a, s]) => el('li', { 'aria-label': `${a}: ${plural(s[C.pj], 'partido', 'partidos')}` }, el('b', {}, s[C.pj] || ''), s[C.pj] > 0 && el('i', { estilo: { '--h': s[C.pj] / top } }), el('span', {}, `’${String(a).slice(2)}`), el('em', {}, s[C[k]] || '–')))), el('figcaption', {}, el('span', {}, el('i'), 'Partidos'), el('span', {}, j.arquero ? 'Abajo, vallas invictas' : 'Abajo, goles')));
}

// Dónde va cada posición, de 0 a 100. Lanús ataca hacia arriba.
const DONDE = { Arquero: [50, 91], 'Back derecho': [70, 75], 'Back izquierdo': [30, 75], 'Half derecho': [84, 55], 'Centrojás': [50, 57], 'Half izquierdo': [16, 55], 'Wing derecho': [89, 17], 'Delantero interior derecho': [70, 31], 'Delantero centro': [50, 13], 'Delantero interior izquierdo': [30, 31], 'Wing izquierdo': [11, 17], 'Lateral Derecho': [88, 69], 'Central derecho': [64, 76], 'Central izquierdo': [36, 76], 'Lateral Izquierdo': [12, 69], 'Defensor Central': [50, 77], 'Líbero': [50, 79], 'Volante Central': [50, 56], 'Volante interno derecho': [70, 48], 'Volante interno izquierdo': [30, 48], 'Volante Interno': [50, 48], 'Volante derecho': [88, 38], 'Volante izquierdo': [12, 38], 'Carrilero derecho': [89, 52], 'Carrilero izquierdo': [11, 52], 'Volante Ofensivo': [50, 33], Mediapunta: [50, 33], 'Extremo derecho': [87, 20], 'Extremo izquierdo': [13, 20], Extremo: [50, 20], 'Puntero derecho': [87, 20], Delantero: [50, 13], Defensor: [50, 74], Mediocampista: [50, 48] };
export function cancha(p) {
  const tit = p.ap.filter((a) => a[1] === 0), con = tit.map((a) => [a, D.pos[a[7]]]); if (tit.length !== 11 || con.some(([, x]) => !DONDE[x])) return null;
  const g = [...agrupar(con, (x) => x[1]).values()].flatMap((l) => l.map(([a, x], i) => { const [cx, y] = DONDE[x], paso = l.length > 3 ? 78 / (l.length - 1) : l.length === 3 ? 30 : 28; return { a, x: cx + (i - (l.length - 1) / 2) * paso, y }; }));
  return el('div', { class: 'cancha formada', role: 'group', 'aria-label': 'Formación de Lanús' }, g.map(({ a, x, y }) => { const j = typeof a[0] === 'number' ? D.J[a[0]] : { n: a[0] || 'Sin dato', foto: 0, k: 'j' }; return el(j.id ? 'a' : 'div', { href: j.id ? `#j/${j.id}` : null, class: 'lugar', 'aria-label': j.n, estilo: { left: `${Math.min(90, Math.max(10, x))}%`, top: `${y}%` } }, mini(j), a[5] && el('small', {}, a[5]), el('b', {}, apellido(j.n, primeros()))); }));
}
