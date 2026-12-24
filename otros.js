// Técnicos y jugadores fuera de Lanús. Los datos vienen en otros.json y se bajan la primera vez que hacen falta.
import { norm, dia } from './util.js';
import { D, C, P, agrupar, golesDe } from './datos.js';

let pedido = null, crudo = null, armado = null, deQuien = null;
export const LANUS = { id: 'actual', k: 'lanus', n: 'Lanús', foto: 1, h: '#titulos', b: 'lanus' };
export const ALCANCE = 'Fuera de Lanús cuenta liga y copas internacionales: la Primera argentina desde 2008 (sin Copa Argentina y con el Clausura 2025 incompleto), y Europa desde 2012. Llega hasta mayo de 2026. Los jugadores, en Argentina, solo desde 2025. Fuentes: transfermarkt-datasets y football-data (bases públicas) y Wikipedia para los ciclos de cada técnico.';

export const traerOtros = () => (pedido ??= (async () => {
  const c = await caches.open('mg-datos').catch(() => null); let t;
  try { const r = await fetch('otros.json', { cache: 'no-cache', signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(r.status); t = await r.text(); c?.put('otros.json', new Response(t)); } catch { t = await (await c?.match('otros.json'))?.text(); }
  if (!t) { pedido = null; return false; } // sin señal y sin copia: se prueba de nuevo la próxima vez
  crudo = JSON.parse(t); return true;
})());
export const hayOtros = () => !!crudo;

// Cada partido queda mirado desde los dos bancos: { f, t, club, riv, gl, gr, res, el, p }
function armar() {
  if (armado && deQuien === D) return armado;
  const o = crudo ?? { E: [], DT: [], T: [], X: [], M: {}, J: {}, H: {} }, R = new Map(D.R.map((r) => [r.id, r])), rivalDe = new Map(), dt = new Map(D.DT.map((x) => { x.ms = []; return [norm(x.n), x]; }));
  const E = o.E.map((x) => (x.startsWith('r:') ? R.get(x.slice(2)) : { id: 'x-' + norm(x).replace(/[^a-z0-9]+/g, '-'), n: x, k: 'x', b: norm(x) }));
  const persona = (n) => { const k = norm(n); if (!dt.has(k)) dt.set(k, { id: 'x-' + k.replace(/[^a-z0-9]+/g, '-'), n, k: 'dt', b: k, ps: [], ms: [], afuera: true }); return dt.get(k); };
  const T = o.DT.map(persona), res = (a, b) => (a === null || a === b ? 'E' : a > b ? 'G' : 'P'), INV = { G: 'P', P: 'G', E: 'E' };
  const dos = (f, t, A, B, ga, gb, r, x, y, p, casa) => { x?.ms.push({ f, t, club: A, riv: B, gl: ga, gr: gb, res: r, el: y, p, casa }); y?.ms.push({ f, t, club: B, riv: A, gl: gb, gr: ga, res: INV[r], el: x, p, casa: !casa }); };
  for (const [f, t, l, v, gl, gv, a, b] of o.X) dos(f, o.T[t], E[l], E[v], gl, gv, res(gl, gv), T[a], T[b], null, true);
  for (const p of P) if (p.T.cat === 'Oficial' && p.f) { const n = o.M[p.dtRival], y = n === undefined || p.f < (o.H[n] ?? '') ? null : T[n]; if (y) rivalDe.set(p, y); dos(p.f, p.T.n, LANUS, p.R, p.gl, p.gr, p.res, p.DT, y, p, p.cond !== 'V'); }
  const l = [...dt.values()].filter((x) => x.ms.length); for (const x of l) x.ms.sort((a, b) => a.f.localeCompare(b.f));
  deQuien = D; return (armado = { dts: l.sort((a, b) => b.ms.length - a.ms.length), E, J: o.J, rivalDe });
}
export const otros = () => { if (crudo && armado && !armado.con) armado = null; const a = armar(); a.con = !!crudo; return a; };
export const tecnicoDe = (n) => (n ? otros().dts.find((x) => x.b === norm(n)) : null);
export const balanceM = (ms) => { const b = { pj: ms.length, g: 0, e: 0, p: 0 }; for (const m of ms) b[{ G: 'g', E: 'e', P: 'p' }[m.res]]++; b.ef = b.pj ? ((3 * b.g + b.e) / (3 * b.pj)) * 100 : 0; return b; };
// Números de un jugador contra cada rival, por club. En Lanús salen de los partidos; afuera, ya vienen sumados.
export function jugadorPorRival(j) {
  const r = [];
  for (const [R, l] of agrupar(j.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial).map((x) => x[0]), (p) => p.R)) { const b = balanceM(l); r.push({ club: LANUS, riv: R, pj: l.length, goles: l.reduce((s, p) => s + golesDe(p, j.i), 0), g: b.g, e: b.e, p: b.p, a: l[0].anio, z: l.at(-1).anio }); }
  const { E, J } = otros(); for (const [c, v, pj, goles, , , , , g, e, p, a, z] of J[j.id] ?? []) r.push({ club: E[c], riv: E[v], pj, goles, g, e, p, a, z });
  return r;
}
export const pieM = (m) => [dia(m.f), m.t, m.club !== LANUS && `con ${m.club.n}`].filter(Boolean).join(' · ');
