// En qué posiciones jugó cada uno y con qué pierna. Las posiciones salen de los partidos en que fue titular; la tabla posiciones de la base suma lo que informa otra fuente.
import { el, plural } from './util.js';
import { D } from './datos.js';
import { sec } from './vistas.js';

const NOMBRE = { 'Central derecho': 'Defensor central', 'Central izquierdo': 'Defensor central', 'Defensor Central': 'Defensor central', 'Lateral Derecho': 'Lateral derecho', 'Lateral Izquierdo': 'Lateral izquierdo', 'Carrilero derecho': 'Lateral derecho', 'Carrilero izquierdo': 'Lateral izquierdo', 'Volante Central': 'Volante central', 'Volante Interno': 'Volante interno', 'Volante interno derecho': 'Volante interno', 'Volante interno izquierdo': 'Volante interno', 'Volante Ofensivo': 'Volante ofensivo', 'Volante derecho': 'Volante por derecha', 'Volante izquierdo': 'Volante por izquierda', 'Puntero derecho': 'Extremo derecho', 'Puntero izquierdo': 'Extremo izquierdo', Delantero: 'Delantero centro', 'Delantero interior derecho': 'Interior derecho', 'Delantero interior izquierdo': 'Interior izquierdo' };
const VAGOS = new Set(['Defensor', 'Mediocampista', 'Extremo']); // la ficha del partido no dice el lugar exacto
// Lugar de cada una en la canchita, de 0 a 100, atacando hacia arriba.
const LUGAR = { Arquero: [50, 90], 'Lateral derecho': [85, 69], 'Defensor central': [50, 75], 'Líbero': [50, 81], 'Lateral izquierdo': [15, 69], 'Volante central': [50, 58], 'Volante interno': [68, 47], 'Volante ofensivo': [50, 35], 'Volante por derecha': [84, 45], 'Volante por izquierda': [16, 45], 'Extremo derecho': [83, 21], 'Extremo izquierdo': [17, 21], Mediapunta: [50, 25], 'Delantero centro': [50, 12], 'Back derecho': [68, 76], 'Back izquierdo': [32, 76], 'Half derecho': [82, 55], 'Half izquierdo': [18, 55], 'Centrojás': [50, 57], 'Wing derecho': [86, 18], 'Wing izquierdo': [14, 18], 'Interior derecho': [68, 30], 'Interior izquierdo': [32, 30] };
const memo = new Map(); let deMemo;
// [{ p: posición, n: veces titular }], la principal primero. Lo que confirmó Momento Granate va siempre adelante.
export function posicionesDe(j) {
  if (deMemo !== D) { deMemo = D; memo.clear(); } if (memo.has(j.id)) return memo.get(j.id);
  const n = new Map(), otra = D.pies?.[j.id]?.[0] ?? [];
  if (j.arquero) n.set('Arquero', j.ap.filter(([p, a]) => p.T.cat === 'Oficial' && a[1] === 0 && D.pos[a[7]] === 'Arquero').length);
  else for (const [p, a] of j.ap) if (p.T.cat === 'Oficial' && a[1] === 0 && a[7]) { let x = D.pos[a[7]]; if (VAGOS.has(x) || x === 'Arquero') continue; if (j.puesto === 'Delantero') x = { 'Volante derecho': 'Extremo derecho', 'Volante izquierdo': 'Extremo izquierdo' }[x] ?? x; x = NOMBRE[x] ?? x; n.set(x, (n.get(x) ?? 0) + 1); }
  const tot = [...n.values()].reduce((a, b) => a + b, 0), piso = tot < 6 ? 1 : Math.max(2, tot * 0.07);
  let l = [...n].filter(([, v]) => v >= piso).sort((a, b) => b[1] - a[1]).map(([p, v]) => ({ p, n: v }));
  if (!j.arquero) for (const p of otra) if (!l.some((x) => x.p === p)) l.push({ p, n: n.get(p) ?? 0 });
  let c = j.pl?.pu; if (c) { c = NOMBRE[c] ?? c; if (c === 'Extremo') c = otra.map((p) => ({ 'Volante por derecha': 'Extremo derecho', 'Volante por izquierda': 'Extremo izquierdo' }[p] ?? p)).find((p) => /^Extremo/.test(p)) ?? c; l = [{ p: c, n: n.get(c) ?? 0 }, ...l.filter((x) => x.p !== c)]; }
  if (!l.length) { const g = NOMBRE[j.pos] ?? j.pos; if (g) l = [{ p: g, n: 0 }]; }
  l = l.slice(0, 5); memo.set(j.id, l); return l;
}
export const pieDe = (j) => ({ derecho: 'Diestro', izquierdo: 'Zurdo', ambos: 'Ambidiestro' }[D.pies?.[j.id]?.[1]] ?? '');
export const principal = (j) => posicionesDe(j)[0]?.p ?? '';
const minus = (t) => t[0].toLowerCase() + t.slice(1), unir = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]);
export const otras = (j) => posicionesDe(j).slice(1).map((x) => minus(x.p));
// Una línea para las listas: "Volante ofensivo, también extremo derecho. Diestro".
export const enUnaLinea = (j, tope = 2) => { const o = otras(j).slice(0, tope), p = pieDe(j); return `${principal(j)}${o.length ? `, también ${unir(o)}` : ''}${p ? `. ${p}` : ''}`; };
// Para la ficha: canchita con los lugares y las veces que fue titular en cada uno.
export function dondeJuega(j) {
  const l = posicionesDe(j); if (!l.length || (l.length === 1 && !LUGAR[l[0].p] && !pieDe(j))) return null;
  const p = pieDe(j), max = Math.max(1, ...l.map((x) => x.n));
  return sec('Dónde juega', el('div', { class: 'donde' }, el('div', { class: 'cancha canchita', 'aria-hidden': 'true' }, l.filter((x) => LUGAR[x.p]).flatMap((x, i) => (x.p === 'Volante interno' ? [[68, 47], [32, 47]] : x.p === 'Defensor central' ? [[64, 75], [36, 75]] : [LUGAR[x.p]]).map(([a, b]) => el('i', { class: i ? 'otra' : 'prin', estilo: { left: `${a}%`, top: `${b}%` } })))),
    el('div', {}, el('ul', { class: 'posis' }, l.map((x, i) => el('li', { class: i ? '' : 'prin' }, el('b', {}, x.p), el('span', {}, x.n ? `${plural(x.n, 'vez', 'veces')} titular` : 'Según otra fuente o sin partidos de titular'), x.n > 0 && el('i', { class: 'barra-p' }, el('u', { estilo: { width: `${(100 * x.n) / max}%` } }))))), p && el('p', { class: 'pie-h' }, el('b', {}, p)))));
}
