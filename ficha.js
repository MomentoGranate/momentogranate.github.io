// La pestaña Goles de la ficha del jugador (cuándo, a quién, con quién) y los goles del equipo mientras estuvo en la cancha.
import { el, poner, miles, dec, dia, plural, mini } from './util.js';
import { D, agrupar } from './datos.js';
import { sec, nada, dato, mas, ranking } from './vistas.js';
import { TRAMOS, tramo } from './tramos.js';

const min = (g) => { const [m, x = 0] = g[1].split('+').map(Number); return [m, x]; };
const antes = (a, b) => { const [m, x] = min(a), [n, y] = min(b); return m - n || x - y; };
// ¿Se conocen todos los goles del partido y sus minutos? Sin eso no se puede saber cómo iba.
const completo = (p) => p.jugado && p.gl !== null && p.gr !== null && p.goles.length === p.gl + p.gr && p.goles.every((g) => g[1]);

// ---------- Cuentas ----------
// Cada gol suyo, con el resultado parcial después de hacerlo. abre: fue el primero del partido. vale: el que dejó arriba para siempre a Lanús.
export function golesDeJugador(j) {
  const r = [], ap = new Map(j.ap);
  for (const p of [...j.gp].filter((x) => x.T.oficial).sort((a, b) => a.i - b.i)) {
    const todo = completo(p), orden = todo ? [...p.goles].sort(antes) : p.goles; let l = 0, v = 0;
    for (const g of orden) { g[0] === 0 ? l++ : v++; if (g[0] === 0 && g[2] === j.i && !g[4]) r.push({ p, g, a: ap.get(p), parcial: todo ? [l, v] : null, abre: todo && l + v === 1, vale: todo && p.gl > p.gr && l === p.gr + 1 }); }
  }
  return r;
}
// Goles de los dos equipos mientras estuvo en la cancha, en los partidos donde se sabe cuándo entró, cuándo salió y todos los goles.
// En un partido. null: no se sabe.
export function mientras(p, a) {
  if (a[1] === 2 || a[2] === null || !completo(p) || (a[1] === 1 && a[3] === null)) return null;
  const de = a[1] === 0 ? 0 : a[3], ha = a[4] ?? (a[1] === 0 && a[2] < 90 ? a[2] : 999), s = { gf: 0, gc: 0 };
  for (const g of p.goles) { const m = min(g)[0]; if ((de === 0 || m > de) && m <= ha) g[0] === 0 ? s.gf++ : s.gc++; }
  return s;
}
// En muchos.
export function enCancha(j, va = (p) => p.T.oficial) {
  const s = { pj: 0, min: 0, gf: 0, gc: 0, total: 0 };
  for (const [p, a] of j.ap) {
    const c = va(p) && mientras(p, a); if (!c) continue;
    s.pj++; s.min += a[2]; s.total += p.gl; s.gf += c.gf; s.gc += c.gc;
  }
  return s;
}

// ---------- Pantalla: sus goles ----------
const columnas = (rotulo, datos) => { const top = Math.max(1, ...datos.map((x) => x[1])); return el('figure', { class: 'columnas parejas', role: 'group', 'aria-label': rotulo }, el('ul', {}, datos.map(([t, n]) => el('li', { 'aria-label': `${t}: ${n}` }, el('b', {}, n || ''), n > 0 && el('i', { estilo: { '--h': n / top } }), el('span', {}, t))))); };
export function susGoles(j) {
  const gs = golesDeJugador(j), da = [...j.gp].filter((p) => p.T.oficial).flatMap((p) => p.goles.filter((g) => g[0] === 0 && g[5] === j.i && j.i && !g[4]).map((g) => ({ p, g }))), n = gs.length, conM = gs.filter((x) => x.g[1]);
  const t = new Array(7).fill(0); for (const x of conM) t[tramo(min(x.g)[0])]++;
  const cuenta = (f) => gs.filter(f).length, conPar = gs.filter((x) => x.parcial).length, pct = (k) => (k ? `${miles(k)} (${dec((100 * k) / n, 0)}%)` : null);
  const socios = (l, f) => ranking([...agrupar(l.filter((x) => typeof f(x) === 'number'), f)].map(([i, x]) => ({ n: D.J[i].n, e: D.J[i], h: `#j/${D.J[i].id}`, v: x.length, u: x.length === 1 ? 'gol' : 'goles' })).sort((a, b) => b.v - a.v), 5);
  const deEl = gs.filter((x) => x.g[5]), rival = [...agrupar(gs, (x) => x.p.R)].sort((a, b) => b[1].length - a[1].length || b[1].at(-1).p.i - a[1].at(-1).p.i);
  const jugo = (r) => j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2 && p.R === r).length;
  const caja = el('div'); let tope = 8;
  const pintar = () => poner(caja, el('ul', { class: 'lista' }, [...gs].reverse().slice(0, tope).map(({ p, g, a, parcial }) => el('li', {}, el('a', { href: `#p/${p.id}`, class: 'hito' }, mini(p.R), el('div', {}, el('div', { class: 'nom' }, `${p.cond === 'V' ? 'En cancha de' : 'A'} ${p.R.n}`), el('div', { class: 'sub' }, [dia(p.f), g[3] && 'de penal', a?.[1] === 1 && 'entrando desde el banco', typeof g[5] === 'number' && g[5] && `asistió ${D.J[g[5]].n}`].filter(Boolean).join(' · ')), parcial && el('div', { class: 'sub' }, `Con ese gol quedó ${parcial.join('-')}. Terminó ${p.gl}-${p.gr}.`)), el('div', { class: 'n' }, g[1] ? `${g[1]}'` : '–'))))), mas(n - tope, () => { tope += 20; pintar(); }));
  pintar();
  return [n > 0 && [sec('En qué momento los hace', conM.length ? columnas('Goles cada quince minutos', TRAMOS.map((x, i) => [x.replace(' a ', '-'), t[i]]).filter((x, i) => i < 6 || x[1])) : nada('Sin minutos cargados.'), el('p', { class: 'chica' }, `Minutos del partido. El descuento va con su tiempo.${n > conM.length ? ` ${plural(n - conM.length, 'gol no tiene', 'goles no tienen')} minuto cargado.` : ''}`)),
    sec('Cómo son', el('dl', { class: 'datos' }, dato('Goles', miles(n)), dato('De local', pct(cuenta((x) => x.p.cond === 'L'))), dato('De visitante', pct(cuenta((x) => x.p.cond === 'V'))), dato('Siendo titular', pct(cuenta((x) => x.a?.[1] === 0))), dato('Entrando desde el banco', pct(cuenta((x) => x.a?.[1] === 1))), dato('De penal', pct(cuenta((x) => x.g[3]))), dato('Abrió el marcador', pct(cuenta((x) => x.abre))), dato('El gol del triunfo', pct(cuenta((x) => x.vale)))), el('p', { class: 'chica' }, 'El gol del triunfo es el que dejó a Lanús arriba para siempre: en un 3-1, el segundo.', conPar < n && ` En ${miles(n - conPar)} de sus goles no se sabe cómo iba el partido.`)),
    sec('A quién le hizo más', ranking(rival.map(([r, l]) => ({ n: r.n, e: r, h: `#r/${r.id}`, v: l.length, u: l.length === 1 ? 'gol' : 'goles', s: `En ${plural(jugo(r), 'partido', 'partidos')}. El último, el ${dia(l.at(-1).p.f)}` })), 5))],
  (deEl.length > 0 || da.length > 0) && el('div', { class: 'dos socios' }, deEl.length > 0 && el('div', {}, el('h3', {}, 'Quién lo asiste'), socios(deEl, (x) => x.g[5])), da.length > 0 && el('div', {}, el('h3', {}, 'A quién asiste'), socios(da, (x) => x.g[2]))),
  n > 0 && sec('Gol por gol', caja), el('p', { class: 'chica' }, 'Solo partidos oficiales. En los años viejos el club casi no informa asistencias.')];
}
