// Penales en juego y definiciones: quién los pateó, quién los atajó y cómo terminó cada tanda.
import { el, poner, dec, dia, plural } from './util.js';
import { D } from './datos.js';
import { sec, nada, cifra, ranking, filas, mas, enlace } from './vistas.js';

const pct = (a, b) => `${dec((100 * a) / b, 0)}%`;
// El arquero de Lanús que estaba en la cancha en ese minuto. null si no se puede saber (sin minuto y con dos arqueros, o justo en el cambio).
export function arqueroEn(p, min) {
  const l = p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number' && D.pos[a[7]] === 'Arquero'), m = min ? parseInt(min, 10) : null; if (l.length < 2) return l[0]?.[0] ?? null;
  if (m === null) return null; const en = l.filter((a) => (a[3] ?? 0) < m && (a[4] ?? 999) >= m); return en.length === 1 ? en[0][0] : null;
}
// Todos los penales en juego: { p, q (0 Lanús, 1 rival), quien, m, r (convertido, atajado, errado), arq }
export function enJuego(ps) {
  const r = [];
  for (const p of ps) { for (const g of p.goles) if (g[3]) r.push({ p, q: g[0], quien: g[2], m: g[1], r: 'convertido' }); for (const [q, quien, m, x] of p.fallo) r.push({ p, q, quien, m, r: x }); }
  for (const x of r) if (x.q === 1) x.arq = arqueroEn(x.p, x.m); return r;
}
const nom = (x) => (typeof x === 'number' ? enlace(`#j/${D.J[x].id}`, D.J[x].n) : x || 'Sin dato');
// La tanda de un partido, tiro por tiro.
export function tanda(p) {
  const l = D.tandas?.[p.id]; if (!l) return null;
  const van = [0, 0], tiro = ([, quien, r]) => el('li', { class: r === 'convertido' ? 'entro-p' : 'fuera-p' }, el('i', { role: 'img', 'aria-label': r }, r === 'convertido' ? '✓' : '×'), el('span', {}, nom(quien), r !== 'convertido' && el('small', {}, r === 'atajado' ? ' (atajado)' : ' (errado)')));
  for (const [q, , r] of l) if (r === 'convertido') van[q]++;
  const dif = p.pl !== null && (van[0] !== p.pl || van[1] !== p.pr);
  return sec('La definición por penales', el('div', { class: 'tanda' }, (p.cond === 'V' ? [1, 0] : [0, 1]).map((q) => el('div', {}, el('h3', {}, q ? p.R.n : 'Lanús', ' ', el('b', {}, q ? p.pr : p.pl)), el('ol', {}, l.filter((x) => x[0] === q).map(tiro))))), dif && el('p', { class: 'chica' }, 'El detalle tiro por tiro es el que publica el club y no coincide con el resultado de la tanda.'));
}
// Lo de cada jugador de Lanús: pateados y convertidos en los partidos, y de los arqueros los atajados en partidos (ata) y en definiciones (def).
function numeros(ps) {
  const l = enJuego(ps), def = ps.filter((p) => p.pl !== null && p.pr !== null), suyo = l.filter((x) => x.q === 0), ajeno = l.filter((x) => x.q === 1);
  const J = new Map(), de = (i) => J.get(i) ?? J.set(i, { i, pat: 0, con: 0, enc: 0, ata: 0, def: 0 }).get(i);
  for (const x of suyo) if (typeof x.quien === 'number') { const s = de(x.quien); s.pat++; if (x.r === 'convertido') s.con++; }
  for (const x of ajeno) if (x.arq !== null) { const s = de(x.arq); s.enc++; if (x.r === 'atajado') s.ata++; }
  // Las definiciones también cuentan para los arqueros: atajaba el que terminó el partido.
  for (const p of def) { const t = (D.tandas?.[p.id] ?? []).filter((x) => x[0] === 1), a = t.length ? arqueroEn(p, 999) : null; if (a !== null) { const s = de(a); s.enc += t.length; s.def += t.filter((x) => x[2] === 'atajado').length; } }
  return [...J.values()];
}
// Los arqueros que más penales atajaron, sumando partidos y definiciones
export const atajadores = (js, tope = 10, conPodio = false) => ranking(js.filter((x) => x.ata + x.def > 0).sort((a, b) => b.ata + b.def - a.ata - a.def || a.enc - b.enc).map((x) => ({ n: D.J[x.i].n, e: D.J[x.i], h: `#j/${D.J[x.i].id}`, v: x.ata + x.def, u: x.ata + x.def === 1 ? 'atajado' : 'atajados', s: `De ${plural(x.enc, 'penal', 'penales')} en contra${x.def ? `. ${x.ata ? `${x.ata} en partidos y ${x.def} en definiciones` : 'Atajados solo en definiciones'}` : ''}` })), tope, conPodio);
export const penalesAtajados = (ps) => atajadores(numeros(ps), 10, true);
export function penales(ps) {
  const l = enJuego(ps), def = ps.filter((p) => p.pl !== null && p.pr !== null), suyo = l.filter((x) => x.q === 0), ajeno = l.filter((x) => x.q === 1), n = (a, r) => a.filter((x) => x.r === r).length;
  if (!l.length && !def.length) return nada('No hay penales con esos filtros.');
  const js = numeros(ps), lis = (f, v, u, s) => ranking(js.filter(f).sort((a, b) => v(b) - v(a) || a.pat - b.pat || a.enc - b.enc).map((x) => ({ n: D.J[x.i].n, e: D.J[x.i], h: `#j/${D.J[x.i].id}`, v: v(x), u: typeof u === 'function' ? u(v(x)) : u, s: s(x) })), 8);
  const bloque = (t, h) => el('div', { class: 'bloque' }, el('h2', { class: 'tit' }, t), h), eq = (t, a) => a.length > 0 && el('div', { class: 'bloque' }, el('h3', {}, t), el('div', { class: 'cifras' }, cifra(a.length, 'pateados'), cifra(n(a, 'convertido'), 'convertidos'), cifra(n(a, 'atajado'), 'atajados'), cifra(n(a, 'errado'), 'errados')));
  const caja = el('div'), rev = [...l].sort((a, b) => b.p.i - a.p.i || (parseInt(b.m, 10) || 0) - (parseInt(a.m, 10) || 0)); let k = 10;
  const ver = () => poner(caja, el('ul', { class: 'lista' }, rev.slice(0, k).map((x) => el('li', {}, el('div', { class: `penal-f ${x.r}` }, el('span', { class: 'min' }, x.m ? `${x.m}'` : '–'), el('div', {}, el('div', { class: 'nom' }, nom(x.quien), ` (${x.q ? x.p.R.n : 'Lanús'})`), el('div', { class: 'sub' }, enlace(`#p/${x.p.id}`, `${dia(x.p.f)}, ${x.p.cond === 'V' ? `en cancha de ${x.p.R.n}` : `contra ${x.p.R.n}`}`))), el('b', {}, { convertido: 'Gol', atajado: 'Atajado', errado: 'Errado' }[x.r]))))), mas(rev.length - k, () => { k += 30; ver(); })); ver();
  const g = def.filter((p) => p.pl > p.pr).length;
  return [l.length > 0 && sec('Penales en el partido', el('div', { class: 'dos' }, eq('Los de Lanús', suyo), eq('Los de los rivales', ajeno)), el('p', { class: 'chica' }, 'Según las fichas del club. En los años viejos pueden faltar penales no convertidos, por eso no va el porcentaje general.')),
    js.length > 0 && el('div', { class: 'dos' }, bloque('Los que más convirtieron', lis((x) => x.con, (x) => x.con, (v) => (v === 1 ? 'gol' : 'goles'), (x) => (x.pat > x.con ? `De ${x.pat} pateados (${pct(x.con, x.pat)})` : 'Sin errados cargados'))), bloque('Los que más atajaron', atajadores(js, 8)), bloque('Los que más fallaron', lis((x) => x.pat > x.con, (x) => x.pat - x.con, (v) => (v === 1 ? 'fallado' : 'fallados'), (x) => `De ${x.pat} pateados`))),
    js.length > 0 && el('p', { class: 'chica' }, 'Los atajados suman partidos y definiciones. Los convertidos y los fallados son solo los del partido.'),
    def.length > 0 && sec(`Definiciones: ganó ${g} de ${def.length}`, filas([...def].reverse()), el('p', { class: 'chica' }, 'Tocá un partido para ver la tanda tiro por tiro, cuando la ficha del club la trae.')),
    l.length > 0 && sec('Uno por uno', caja)];
}
