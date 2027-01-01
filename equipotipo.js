// El equipo de un año o de un torneo: los que más veces fueron titulares, en un dibujo que Lanús usó de verdad.
import { el, plural, mini } from './util.js';
import { D, agrupar, jugadoresEn } from './datos.js';
import { dibujarCancha, enSuLugar, lugaresDe } from './piezas.js';
import { compartirBoton } from './extras.js';
import { placa } from './compartir.js';

// Lugares parecidos: el que jugó de extremo derecho puede ir en el lugar del volante derecho, y así.
const FAM = { 'Lateral Derecho': 'ld', 'Carrilero derecho': 'ld', 'Lateral Izquierdo': 'li', 'Carrilero izquierdo': 'li', 'Central derecho': 'c', 'Central izquierdo': 'c', 'Defensor Central': 'c', 'Líbero': 'c', 'Volante Central': 'm', 'Volante Interno': 'm', 'Volante interno derecho': 'm', 'Volante interno izquierdo': 'm', 'Volante derecho': 'bd', 'Extremo derecho': 'bd', 'Puntero derecho': 'bd', 'Volante izquierdo': 'bi', 'Extremo izquierdo': 'bi', 'Puntero izquierdo': 'bi', 'Volante Ofensivo': 'o', Mediapunta: 'o', 'Delantero centro': 'd', Delantero: 'd' };
const fam = (x) => FAM[x] ?? x, NO = -1e6;

// Reparto que suma más (método húngaro). v[lugar][jugador]; devuelve el jugador de cada lugar.
function reparto(v) {
  const n = v.length, m = v[0].length, u = Array(n + 1).fill(0), w = Array(m + 1).fill(0), de = Array(m + 1).fill(0), via = Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    de[0] = i; let j0 = 0; const min = Array(m + 1).fill(Infinity), ya = Array(m + 1).fill(false);
    do { ya[j0] = true; const i0 = de[j0]; let d = Infinity, j1 = 0;
      for (let j = 1; j <= m; j++) if (!ya[j]) { const c = -v[i0 - 1][j - 1] - u[i0] - w[j]; if (c < min[j]) { min[j] = c; via[j] = j0; } if (min[j] < d) { d = min[j]; j1 = j; } }
      for (let j = 0; j <= m; j++) if (ya[j]) { u[de[j]] += d; w[j] -= d; } else min[j] -= d;
      j0 = j1;
    } while (de[j0]);
    do { const j1 = via[j0]; de[j0] = de[j1]; j0 = j1; } while (j0);
  }
  const r = Array(n); for (let j = 1; j <= m; j++) if (de[j]) r[de[j] - 1] = j - 1; return r;
}

// { g: [{ j, n, pos, x, y }], resto: [[j, veces titular]], con: partidos con los once y su lugar, de: partidos }. null si no hay con qué armarlo.
export function equipoTipo(ps) {
  const con = ps.filter((p) => lugaresDe(p)); if (!con.length) return null;
  const tot = new Map(), lug = new Map();
  for (const p of ps) for (const a of p.ap) if (a[1] === 0 && typeof a[0] === 'number') { const i = a[0], x = D.pos[a[7]]; tot.set(i, (tot.get(i) ?? 0) + 1); if (!lug.has(i)) lug.set(i, new Map()); const m = lug.get(i); m.set(x, (m.get(x) ?? 0) + 1); m.set(`~${fam(x)}`, (m.get(`~${fam(x)}`) ?? 0) + 1); }
  const js = [...tot.keys()]; if (js.length < 11) return null;
  const dib = [...agrupar(con, (p) => p.ap.filter((a) => a[1] === 0).map((a) => D.pos[a[7]]).sort().join('|'))].map(([k, l]) => [k.split('|'), l.length]).sort((a, b) => b[1] - a[1]), piso = Math.min(dib[0][1], Math.max(2, con.length * 0.1));
  let mejor = null;
  for (const [pos, usos] of dib.filter((x) => x[1] >= piso).slice(0, 12)) {
    const v = pos.map((x) => js.map((i) => { const t = tot.get(i), ex = lug.get(i).get(x) ?? 0, f = lug.get(i).get(`~${fam(x)}`) ?? 0; return f ? (f >= t * 0.2 ? t : t * 0.2) + ex * 0.5 + f * 0.2 : NO; }));
    const r = reparto(v), suma = r.reduce((s, j, k) => s + v[k][j], 0) + usos * 0.5; if (suma > 0 && (!mejor || suma > mejor.suma)) mejor = { suma, l: r.map((j, k) => ({ i: js[j], pos: pos[k] })) };
  }
  if (!mejor) return null;
  // Entre dos del mismo puesto (los centrales, por ejemplo), cada uno del lado en que más jugó.
  const g = enSuLugar(mejor.l, (x) => x.pos).map(({ a, x, y }) => ({ j: D.J[a.i], n: tot.get(a.i), pos: a.pos, x, y })), dentro = new Set(mejor.l.map((x) => x.i));
  return { g, con: con.length, de: ps.length, resto: js.filter((i) => !dentro.has(i)).sort((a, b) => tot.get(b) - tot.get(a) || a - b).map((i) => [D.J[i], tot.get(i)]) };
}

// Quién dirigió, para el pie de la imagen: si fueron muchos, no entra y va otra cosa.
const losDT = (ps) => { const l = [...new Set(ps.map((p) => p.DT?.n).filter(Boolean))], t = `DT: ${l.join(' y ')}`; return l.length && l.length < 3 && t.length < 50 && ps.every((p) => p.DT) ? t : 'El equipo que más jugó'; };
// El título de la imagen de un torneo: si se ganó, lo dice.
export const titularDe = (t) => { const g = t.titulo === 'principal' ? 'Campeón' : t.titulo === 'ascenso' ? 'Ascenso' : /^Subcampe/i.test(t.campania ?? '') ? 'Subcampeón' : null; return g ? [`${t.n} ${t.anio}`, g] : [t.n, String(t.anio)]; };

// Lo que se ve: la cancha, los que siguieron y la aclaración. que: las dos líneas del título de la imagen y, si hace falta, el pie.
export function verEquipo(ps, que) {
  const e = equipoTipo(ps); if (!e) return null;
  const uno = ps.length === 1, sig = e.resto.slice(0, 8), goles = new Map(jugadoresEn(ps).map((x) => [x.j.i, x.g]));
  return [el('p', {}, uno ? 'Los once que jugaron el partido.' : 'Los que más veces fueron titulares en cada puesto. El número es la cantidad de partidos que empezó cada uno.'),
    el('div', { class: 'tipo' }, dibujarCancha(e.g.map((x) => ({ j: x.j, x: x.x, y: x.y, num: uno ? null : x.n, dice: uno ? x.j.n : `${x.j.n}, ${plural(x.n, 'vez', 'veces')} titular` })), 'El equipo que más jugó'),
      !uno && sig.length > 0 && el('div', { class: 'tipo-r' }, el('h3', {}, 'Los que siguieron'), el('ul', { class: 'lista' }, sig.map(([j, n]) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), goles.get(j.i) > 0 && el('div', { class: 'sub' }, plural(goles.get(j.i), 'gol', 'goles'))), el('div', { class: 'n' }, n, el('small', {}, n === 1 ? 'vez titular' : 'veces titular')))))))),
    que && !uno && el('div', { class: 'acciones' }, compartirBoton('Compartir el equipo', placa('once', que[0], que[1], que[2] ?? losDT(ps), e.g, ps[ps.length >> 1].anio), 'equipo', { texto: `${que[0]} ${que[1]}: el equipo de Lanús que más jugó` })),
    e.con < e.de && el('p', { class: 'chica' }, `Las posiciones salen de ${e.con} de los ${e.de} partidos: en el resto, el club no informa los once con su lugar.`)];
}
