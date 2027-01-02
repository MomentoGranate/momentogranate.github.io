// Piezas que usan varias pantallas: filtros plegados, gráficos de columnas y la formación en la cancha.
import { el, poner, mini, miles, plural, apellido } from './util.js';
import { D, C, balance, agrupar, sumar, primeros } from './datos.js';

// Los filtros quedan guardados detrás de un botón que dice cuáles están puestos. Siempre arrancan cerrados; si se abren, siguen abiertos mientras se eligen.
let abierto = false; addEventListener('hashchange', () => { abierto = false; });
export const plegar = (...h) => filtrar(el('div', { class: 'filtros' }, ...h));
export function filtrar(filtros) {
  const puestos = el('span'), quitar = el('button', { type: 'button', class: 'enlace', onclick: () => { for (let i = 0; i < 12; i++) { const s = [...filtros.querySelectorAll('select')].find((x) => x.selectedIndex > 0); if (!s) break; s.selectedIndex = 0; s.dispatchEvent(new Event('change')); } } }, 'Quitar filtros');
  const d = el('details', { class: 'filtrar', open: abierto, ontoggle: (ev) => { if (ev.target.isConnected) abierto = ev.target.open; } }, el('summary', {}, el('b', {}, 'Filtrar y ordenar'), puestos), filtros, quitar);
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

// ---------- Lo que hizo cada uno en el partido: pelota, botín, tarjetas y cambio ----------
const dibujo = (clase, nombre, formas) => { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', nombre); s.setAttribute('class', `dib ${clase}`); for (const [f, c] of formas) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', f); p.setAttribute('class', c); s.append(p); } return s; };
export const pelota = (contra) => dibujo(contra ? 'pelota contra' : 'pelota', contra ? 'Gol en contra' : 'Gol', [['M12 1.400a10.600 10.600 0 1 0 0 21.200 10.600 10.600 0 0 0 0-21.200Z', 'aro'], ['M12 8V4.500M15.800 10.800l3.300-1.100M14.400 15.200l2 2.900M9.600 15.200l-2 2.900M8.200 10.800 4.900 9.700M14.800 3.800l4.100 3M20.700 12.200 19.100 17M14.500 20.300h-5M4.900 17l-1.600-4.800M5.100 6.800l4.100-3', 'costura'], ['M12 8l3.800 2.800-1.400 4.400H9.600L8.200 10.800ZM12 4.500l2.800-.7.3-1.900L12 1.400l-3.100.5.3 1.900ZM19.100 9.700l1.600 2.500 1.900-.4-.5-3.100-1.400-2.800-1.800.9ZM16.400 18.100l-1.900 2.200 1 1.700 2.700-1.400 2.300-2.200-1.400-1.400ZM7.600 18.100 4.900 17l-1.400 1.400 2.300 2.200L8.500 22l1-1.700ZM4.900 9.700l.2-2.900-1.800-.9-1.400 2.800-.5 3.100 1.900.4Z', 'gajo']]);
const botin = () => dibujo('botin', 'Asistencia', [['M1.7 5.800c1.900 1.500 4.700 1.400 6.500-.3.9-.8 2-.6 2.700.4 1.700 2.700 4.300 3.600 7.200 4.300 3.200.8 4.700 2.500 4.500 5-.1.800-.6 1.200-1.400 1.200H3.900c-1.900 0-2.700-1.300-2.600-3.300.1-2.500.9-4.900.4-7.300Z', 'cuero'], ['M7.200 14.600 9.800 10M10.600 14.600l2-3.600', 'cordon'], ['M2.600 17h19.600v1.300H2.600ZM3.600 18h2.800l-.5 2.800H4.100ZM8 18h2.800l-.5 2.800H8.500ZM17.300 18h2.800l-.5 2.800h-1.800Z', 'tapon']]);
export function loHizo(p, a) {
  const i = a[0], es = typeof i === 'number', c = [], veces = (n, f, t) => { if (n) c.push(el('span', { title: t }, f(), n > 1 && el('b', {}, `×${n}`))); };
  if (a[6] && a[1] !== 2) c.push(el('span', { class: 'cinta', role: 'img', title: 'Capitán', 'aria-label': 'Capitán' }, 'C'));
  if (es) {
    veces(p.goles.filter((g) => g[0] === 0 && g[2] === i && !g[4]).length, () => pelota(), 'Gol'); veces(p.goles.filter((g) => g[0] === 1 && g[2] === i && g[4]).length, () => pelota(true), 'Gol en contra');
    veces(p.goles.filter((g) => g[0] === 0 && i > 0 && g[5] === i).length, botin, 'Asistencia');
    for (const t of p.tarj) if (t[0] === 0 && t[1] === i) c.push(el('i', { class: t[2] ? 'roja' : 'amarilla', role: 'img', 'aria-label': t[2] ? 'Roja' : 'Amarilla' }));
  }
  const sale = a[4] || (es && p.ap.some((x) => x[8] === i && x[1] === 1));
  if (sale) c.push(el('span', { class: 'sale', title: 'Salió' }, '▼', a[4] ? `${a[4]}'` : ''));
  return c.length ? el('span', { class: 'hizo' }, c) : null;
}

// Totales con dibujo: goles, asistencias, amarillas y rojas (y vallas invictas en los arqueros, con texto).
export const totales = (s) => { const c = [[s[C.g], () => pelota(), 'goles'], [s[C.a], botin, 'asistencias'], [s[C.ta], () => el('i', { class: 'amarilla' }), 'amarillas'], [s[C.tr], () => el('i', { class: 'roja' }), 'rojas']].filter((x) => x[0]); return c.length ? el('span', { class: 'hechos' }, c.map(([n, f, t]) => el('span', { title: `${n} ${t}`, 'aria-label': `${n} ${t}` }, f(), miles(n)))) : null; };
// Lo que pasó en un partido, en un renglón: quién hizo los goles de Lanús y cuántas tarjetas hubo.
export function hechos(p) {
  const g = [...agrupar(p.goles.filter((x) => x[0] === 0), (x) => x[2] || '')].map(([k, l]) => [typeof k === 'number' ? apellido(D.J[k].n, primeros()) : k, l]), t = p.tarj.filter((x) => x[0] === 0), am = t.filter((x) => !x[2]).length, ro = t.length - am;
  if (!g.length && !t.length) return null;
  return el('div', { class: 'hechos' }, g.map(([n, l]) => el('span', {}, pelota(l.every((x) => x[4])), `${n || 'Sin dato'}${l.length > 1 ? ` ×${l.length}` : ''}`)), am > 0 && el('span', { 'aria-label': `${am} amarillas de Lanús` }, el('i', { class: 'amarilla' }), am), ro > 0 && el('span', { 'aria-label': `${ro} rojas de Lanús` }, el('i', { class: 'roja' }), ro));
}

// Dónde va cada posición, de 0 a 100. Lanús ataca hacia arriba.
const DONDE = { Arquero: [50, 91], 'Back derecho': [70, 75], 'Back izquierdo': [30, 75], 'Half derecho': [84, 55], 'Centrojás': [50, 57], 'Half izquierdo': [16, 55], 'Wing derecho': [89, 17], 'Delantero interior derecho': [70, 31], 'Delantero centro': [50, 13], 'Delantero interior izquierdo': [30, 31], 'Wing izquierdo': [11, 17], 'Lateral Derecho': [88, 69], 'Central derecho': [64, 76], 'Central izquierdo': [36, 76], 'Lateral Izquierdo': [12, 69], 'Defensor Central': [50, 77], 'Líbero': [50, 79], 'Volante Central': [50, 56], 'Volante interno derecho': [70, 48], 'Volante interno izquierdo': [30, 48], 'Volante Interno': [50, 48], 'Volante derecho': [88, 38], 'Volante izquierdo': [12, 38], 'Carrilero derecho': [89, 52], 'Carrilero izquierdo': [11, 52], 'Volante Ofensivo': [50, 33], Mediapunta: [50, 33], 'Extremo derecho': [87, 20], 'Extremo izquierdo': [13, 20], Extremo: [50, 20], 'Puntero derecho': [87, 20], Delantero: [50, 13], Defensor: [50, 74], Mediocampista: [50, 48] };
// Los once con su lugar: { a: aparición, x, y }. null si falta alguno.
export function lugaresDe(p) {
  const tit = p.ap.filter((a) => a[1] === 0), con = tit.map((a) => [a, D.pos[a[7]]]); if (tit.length !== 11 || con.some(([, x]) => !DONDE[x])) return null;
  return enSuLugar(con, (x) => x[1]).map((o) => ({ ...o, a: o.a[0] }));
}
// Reparte en la cancha: los que comparten posición se abren hacia los costados.
export const enSuLugar = (con, pos) => [...agrupar(con, pos)].flatMap(([x, l]) => l.map((a, i) => { const [cx, y] = DONDE[x], paso = l.length > 3 ? 78 / (l.length - 1) : l.length === 3 ? 30 : 28; return { a, x: cx + (i - (l.length - 1) / 2) * paso, y }; }));
// toca: qué hacer al tocar a un jugador. Sin eso, lleva a su ficha.
export function cancha(p, toca) {
  const g = lugaresDe(p); if (!g) return null;
  return dibujarCancha(g.map(({ a, x, y }) => ({ j: typeof a[0] === 'number' ? D.J[a[0]] : { n: a[0] || 'Sin dato', foto: 0, k: 'j' }, x, y, num: a[5], hizo: loHizo(p, a), toca: toca && a[0] !== '' ? () => toca(a[0]) : null })), 'Formación de Lanús');
}
// l: [{ j, x, y, num, hizo, dice, toca }]
export function dibujarCancha(l, nombre) {
  return el('div', { class: 'cancha formada', role: 'group', 'aria-label': nombre }, l.map(({ j, x, y, num, hizo, dice, toca }) => { return el(toca ? 'button' : j.id ? 'a' : 'div', { type: toca ? 'button' : null, onclick: toca ?? null, href: j.id && !toca ? `#j/${j.id}` : null, class: 'lugar', 'aria-label': dice ?? j.n, estilo: { left: `${Math.min(90, Math.max(10, x))}%`, top: `${y}%` } }, hizo, mini(j), num && el('small', {}, num), el('b', {}, apellido(j.n, primeros()))); }));
}
