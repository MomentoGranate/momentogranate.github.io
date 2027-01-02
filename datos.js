// Prepara los datos y hace todas las cuentas. Nada viene sumado de antes: sale de los partidos.
import { norm } from './util.js';
import { SUELTAS, juntar } from './partes.js';

export let D = null;
export let C = {};
export const P = []; // partidos como objetos
const FAM = { Primera: 'Primera División', Ascenso: 'Ascenso', Nacional: 'Copas nacionales', Internacional: 'Copas internacionales' };
export const FAMILIAS = Object.entries(FAM);

const familia = (n, tipo) => /Libertadores|Sudamericana|Conmebol|Suruga/.test(n) ? 'Internacional' : tipo === 'Copa' || /^(Copa|Supercopa)/.test(n) && !/Liga Profesional|Superliga|Maradona/.test(n) ? 'Nacional' : /Primera B|División B|Nacional B|División C|Intermedia/.test(n) ? 'Ascenso' : 'Primera';
const PUESTO = (p) => /arquero/i.test(p) ? 'Arquero' : /back|lateral|defensor|central (d|i)|líbero/i.test(p) ? 'Defensor' : /half|centroj|volante|medio|media/i.test(p) ? 'Mediocampista' : /delantero|wing|extremo|puntero/i.test(p) ? 'Delantero' : '';

// Época elegida en el selector: cambia qué torneos cuentan como oficiales y rehace las sumas.
export let era = 'todo';
export function fijarEra(v) {
  if (v === era) return; era = v;
  for (const t of D.T) t.oficial = t.cat === 'Oficial' && (v === 'todo' || (v === 'prof') === (t.era === 'profesional'));
  sumarTodo();
}

// Mientras falta la segunda parte de los datos (ver partes.js), falta es true. alCompletar(f) corre f cuando llega, o ya mismo si está todo.
export let falta = false; let esperan = [];
export const alCompletar = (f) => { if (falta) esperan.push(f); else f(); };
// La ficha de un partido trae lo suyo en la propia página, así no espera al resto.
export function completarUno(p, [g, t, e]) { if (p.entero) return; p.goles = juntar(p.goles, g); p.tarj = juntar(p.tarj, t); p.est = e || null; p.entero = true; }
// Suma la segunda parte sin rehacer nada: los partidos y jugadores siguen siendo los mismos objetos. D se renueva para que se olviden las cuentas guardadas.
export function completar(resto) {
  if (!falta) return;
  resto.p.forEach(([g, t, e], i) => { const p = P[i]; if (p.entero) return; p.goles = juntar(p.goles, g); p.tarj = juntar(p.tarj, t); p.est = e || null; });
  resto.fuera.forEach((f, i) => { D.J[i].fuera = f || []; });
  D = { ...D }; for (const k of SUELTAS) D[k] = resto[k];
  falta = false; const l = esperan; esperan = []; for (const f of l) f();
}
export function aPartido(x, i) {
  const p = { i, id: x[0], f: x[1], hora: x[2], T: D.T[x[3]], inst: x[4], R: D.R[x[5]], cond: x[6], E: D.E[x[7]], gl: x[8], gr: x[9], sit: x[10], res: x[11], alargue: x[12], pl: x[13] || x[14] ? x[13] : null, pr: x[13] || x[14] ? x[14] : null, /* un 0-0 en penales es un hueco de la ficha, no una definición */ A: D.A[x[15]], DT: D.DT[x[16]], dtRival: x[17], esq: x[18], esqR: x[19], detalle: x[20], ap: x[21], goles: x[22], tarj: x[23], est: x[24] || null, cam: (x[25] ?? []).map((c) => D.C[c]), fallo: x[26] ?? [] };
  p.anio = p.f ? +p.f.slice(0, 4) : p.T.anio;
  p.jugado = p.sit !== 'no_jugado';
  return p;
}
export function preparar(d) {
  era = 'todo'; falta = !!d.parte; esperan = [];
  D = d; C = Object.fromEntries(d.campos.map((c, i) => [c, i]));
  D.anio = +d.ultimoPartido.slice(0, 4);
  D.T = d.torneos.map(([n, anio, cat, era, id, tipo, resultado, campania, titulo], i) => ({ i, id, n, anio, oficial: cat === 'Oficial', cat, era, tipo, resultado, campania: campania.replace(/\(([^()]*?) ?\(([^()]*)\)\)/g, '($1, $2)'), titulo, fam: cat === 'Oficial' ? familia(n, tipo) : '', ps: [] }));
  const ent = (filas, k) => filas.map(([id, n, pais, foto, dir, inau], i) => ({ i, id, n, pais, foto, dir, inau, k, b: norm(n), ps: [] }));
  D.R = ent(d.rivales, 'r'); D.A = ent(d.arbitros, 'a'); D.DT = ent(d.tecnicos, 'dt'); D.E = ent(d.estadios, 'e');
  D.J = d.jugadores;
  // Camisetas: la foto está en medios/c/. Cada partido lleva las que usó Lanús, según el club.
  D.C = d.camisetas.map(([id, desde, hasta, tipo, para, marca, detalle, nota], i) => ({ i, id, desde, hasta, tipo, para, marca, detalle, nota, k: 'c', foto: 1, n: `${tipo}${para === 'Arquero' ? ' de arquero' : ''} ${desde === hasta ? desde : `${desde} a ${hasta}`}`, ps: [] }));
  P.length = 0;
  D.J.forEach((j, i) => { j.i = i; j.k = 'j'; j.ap = []; j.gp = new Set(); [j.apodo, j.capitan, j.penErrados, j.numeros, j.seleccion, j.honor] = j.x || ['', 0, 0, '', '', '']; j.b = norm(`${j.n} ${j.apodo}`); });
  d.partidos.forEach((x, i) => {
    const p = aPartido(x, i);
    P.push(p);
    for (const e of [p.T, p.R, p.A, p.DT, p.E, ...p.cam]) e?.ps.push(p);
    for (const a of p.ap) if (typeof a[0] === 'number') D.J[a[0]].ap.push([p, a]);
    for (const g of p.goles) if (g[0] === 0) for (const k of [g[2], g[5]]) if (typeof k === 'number') D.J[k]?.gp.add(p); // partidos con gol o asistencia suya
  });
  sumarTodo();
  D.plantel.forEach((p) => { if (p.j !== null) D.J[p.j].pl = p; });
}
function sumarTodo() {
  for (const j of D.J) {
    j.of = j.s.filter((f) => D.T[f[0]].oficial);
    j.t = sumar(j.of);
    j.anios = [...new Set(j.of.filter((f) => f[C.pj + 1]).map((f) => D.T[f[0]].anio))].sort((a, b) => a - b);
    j.arquero = j.t[C.arq] > 0 ? j.t[C.arq] * 2 > j.t[C.pj] : /arquero/i.test(j.pos);
    j.puesto = j.arquero ? 'Arquero' : PUESTO(j.pos);
  }
}

export const oficiales = () => P.filter((p) => p.T.oficial);
export const vacio = () => new Array(D.campos.length).fill(0);
export const sumar = (filas) => filas.reduce((s, f) => { for (let i = 0; i < s.length; i++) s[i] += f[i + 1]; return s; }, vacio());
// Ciclos en Lanús: se corta uno cuando falta un año entero (ni en el banco) y figura en otro club, o cuando faltan dos o más.
// Un año solo sin otro club se toma como lesión o falta de minutos (Loaiza, 2025). También corta casi un año sin jugar con otro club en el medio.
export function ciclos(j) {
  const l = j.ap.filter(([p]) => p.T.oficial).map(([p]) => [p.anio, p.f]).sort((a, b) => a[0] - b[0] || (a[1] ?? '').localeCompare(b[1] ?? '')), r = [];
  let ant = null;
  for (const [a, f] of l) {
    const lejos = ant && a > ant[0] && f && ant[1] && new Date(f) - new Date(ant[1]) > 300 * 864e5 && j.otros.some(([n, de, ha]) => !/^Lanús/.test(n) && de && +de >= ant[0] && +(ha || de) <= a);
    const falta = ant ? a - ant[0] - 1 : 0, otro = falta === 1 && j.otros.some(([n, de, ha]) => !/^Lanús/.test(n) && (!de || (+de <= a - 1 && +(ha || de) >= a - 1)));
    if (!ant || falta > 1 || otro || lejos) r.push([a, a]); else r.at(-1)[1] = a;
    ant = [a, f];
  }
  return r;
}
// De cada ciclo, el primer y el último año en que jugó. Va por la fecha del partido: un torneo 2018/19 se pudo jugar en 2019.
const jugados = (j) => { const v = new Set(j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2).map(([p]) => p.anio)); return ciclos(j).map(([a, b]) => [...v].filter((x) => x >= a && x <= b).sort((x, y) => x - y)).filter((l) => l.length).map((l) => [l[0], l.at(-1)]); };
// Cada ciclo con su texto: { a, b, t }.
export const etapas = (j) => { const c = jugados(j), hoy = j.pl?.sit === 'plantel'; return c.map(([a, b], i) => ({ a, b, t: hoy && i === c.length - 1 ? `${a} a la actualidad` : a === b ? `${a}` : `${a} a ${b}` })); };
export const etapa = (j) => { const t = etapas(j).map((x) => x.t); if (!t.length) return 'Sin partidos oficiales'; return t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t.at(-1)}` : t[0]; };

// Los mismos números que sumar(), pero de los partidos que cumplan una condición (por ejemplo, los de un técnico).
export function filaEn(j, va) {
  const s = vacio(), i = j.i, mas = (k, n = 1) => { s[C[k]] += n; };
  for (const p of j.gp) if (va(p)) for (const g of p.goles) if (g[0] === 0) { if (g[2] === i && !g[4]) { mas('g'); if (g[3]) mas('pen'); } if (g[5] === i && i) mas('a'); }
  for (const [p, a] of j.ap) {
    if (!va(p)) continue;
    if (a[1] === 2) { mas('banco'); continue; }
    mas('pj'); if (a[1] === 0) mas('tit'); if (a[2] === null) mas('sinMin'); else mas('min', a[2]); mas({ G: 'gan', E: 'emp', P: 'per' }[p.res]);
    for (const c of p.tarj) if (c[0] === 0 && c[1] === i) mas(c[2] ? 'tr' : 'ta');
    if (D.pos[a[7]] !== 'Arquero') continue;
    mas('arq'); let gc = p.gr;
    if (gc && p.ap.some((x) => x[0] !== i && x[1] !== 2 && D.pos[x[7]] === 'Arquero')) { const de = a[3] ?? 0, ha = a[4] ?? (a[2] === null ? 999 : a[1] === 0 && a[2] < 90 ? a[2] : 999); gc = p.goles.filter((g) => g[0] === 1 && g[1] !== '' && (de === 0 || parseInt(g[1], 10) > de) && parseInt(g[1], 10) <= ha).length; }
    if (gc !== null) { mas('gc', gc); if (gc === 0) mas('vi'); }
  }
  return s;
}

// Balance como lo cuenta el club: suma los no jugados y respeta el resultado oficial.
let pilas = null, dePilas = null;
// Segundos nombres poco comunes, para que no salgan como apellido: "Walter Darío Ribonetto" es Ribonetto.
const SEGUNDOS = 'María Fermín Virgilio Venancio Oriel David Baltazar Clemente Eliodoro Adalberto Ceferino Damián Darío Elío Nery Emanuel Natalicio Paul Romualdo Aldo Camilo Cornelio Homérico René Wilmer Oberdán Amílcar Ireneo Zacarías Hipólito Moisés Saúl Roque Alejo Edgar Evarildo Bonifacio Gilberto Lionel Eugenio Ivan Esteban Nelson Horario Fausto Argentino Arnaldo Renato Ubaldo Alcides Brígido Donato Tiburcio Edgardo Elías Jesús Victorio Ovidio Gerónimo Zoilo Christián Estanislao Gualberto Duilio Américo Félix Cesáreo Junior Delfín Ladislao Román Anselmo Valentín Nereo Dionisio Eriberto Salvador'.split(' ');
export const primeros = () => { if (dePilas !== D) { dePilas = D; const c = new Map(); for (const j of D.J) { const n = j.n.split(' ')[0]; c.set(n, (c.get(n) ?? 0) + 1); } pilas = new Set([...c].filter((x) => x[1] > 2).map((x) => x[0])); SEGUNDOS.forEach((x) => pilas.add(x)); } return pilas; };
export function balance(ps) {
  const b = { pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, nj: 0, sm: 0 };
  for (const x of ps) {
    b.pj++; b[{ G: 'g', E: 'e', P: 'p' }[x.res]]++;
    if (!x.jugado) b.nj++; else if (x.gl === null || x.gr === null) b.sm++;
    b.gf += x.gl ?? 0; b.gc += x.gr ?? 0;
  }
  b.dg = b.gf - b.gc; b.ef = b.pj ? ((3 * b.g + b.e) / (3 * b.pj)) * 100 : 0;
  return b;
}

// Tramo más largo de partidos seguidos que cumplen una condición, y el tramo actual.
export function racha(ps, cumple) {
  let mejor = [], actual = [], iguales = 0;
  for (const p of ps) { if (!p.jugado || !p.f) continue; if (cumple(p)) { actual.push(p); if (actual.length > mejor.length) { mejor = [...actual]; iguales = 0; } else if (actual.length === mejor.length && actual[0] !== mejor[0]) iguales++; } else actual = []; }
  return { mejor, actual, iguales };
}
export const RACHAS = [['Triunfos seguidos', (p) => p.res === 'G'], ['Sin perder', (p) => p.res !== 'P'], ['Derrotas seguidas', (p) => p.res === 'P'], ['Sin ganar', (p) => p.res !== 'G'], ['Con goles a favor', (p) => p.gl > 0], ['Con la valla invicta', (p) => p.gr === 0]];

export const golesDe = (p, i) => p.goles.filter((g) => g[0] === 0 && g[2] === i && !g[4]).length;
// Números de cada jugador en un grupo de partidos.
export function jugadoresEn(ps) {
  const m = new Map(), z = (i) => m.get(i) ?? (m.set(i, { j: D.J[i], pj: 0, tit: 0, g: 0, a: 0, ta: 0, tr: 0, gan: 0, emp: 0, per: 0 }), m.get(i));
  for (const p of ps) {
    const jugo = new Set(p.ap.filter((a) => a[1] !== 2).map((a) => a[0]));
    for (const a of p.ap) if (a[1] !== 2 && typeof a[0] === 'number') { const s = z(a[0]); s.pj++; if (a[1] === 0) s.tit++; s[{ G: 'gan', E: 'emp', P: 'per' }[p.res]]++; }
    for (const g of p.goles) if (g[0] === 0) { if (typeof g[2] === 'number' && !g[4]) z(g[2]).g++; if (typeof g[5] === 'number' && g[5] !== 0) z(g[5]).a++; }
    for (const c of p.tarj) if (c[0] === 0 && typeof c[1] === 'number' && jugo.has(c[1])) z(c[1])[c[2] ? 'tr' : 'ta']++;
  }
  return [...m.values()];
}
export const agrupar = (ps, clave) => { const m = new Map(); for (const p of ps) { const k = clave(p); if (k === undefined || k === null) continue; m.has(k) ? m.get(k).push(p) : m.set(k, [p]); } return m; };
export const edadEn = (nac, f) => { if (!nac || !f) return null; const [a, m, d] = nac.split('-').map(Number), [A, M, X] = f.split('-').map(Number); return A - a - (M < m || (M === m && X < d) ? 1 : 0); };

// Los rivales que más goles le hicieron a Lanús. El club los escribe de varias maneras (con y sin acento o segundo nombre):
// se juntan las que son seguro la misma persona. Un mismo nombre con más de diez años sin goles en el medio se toma como dos personas
// (los De la Mata, padre e hijo), y el que figura solo con el apellido no se junta entre clubes distintos.
const MISMO = { 'carlos desiderio peucelle': 'Carlos Peucelle', 'angel amadeo labruna': 'Ángel Labruna', 'angel labruna': 'Ángel Labruna', 'adolfo alfredo pedernera': 'Adolfo Pedernera', 'ermindo angel onega': 'Ermindo Onega', 'jose luis calderon': 'José Luis Calderón', 'jose l. calderon': 'José Luis Calderón', 'miguel converti': 'Miguel A. Converti', 'jose manuel moreno': 'José Moreno' };
export function verdugos(ps) {
  const m = new Map();
  for (const p of ps) for (const g of p.goles) if (g[0] === 1 && !g[4] && typeof g[2] === 'string' && g[2]) { const n = MISMO[norm(g[2])] ?? g[2], k = / /.test(n) ? norm(n) : norm(n) + '|' + p.R.id; (m.get(k) ?? m.set(k, []).get(k)).push([n, p]); }
  const r = [];
  for (const l of m.values()) {
    let t = [];
    const cierra = () => { if (!t.length) return; const formas = porClave(t, (x) => x[0]), clubes = porClave(t, (x) => x[1].R); r.push({ n: formas.sort((a, b) => /[^\x00-\x7f]/.test(b[0]) - /[^\x00-\x7f]/.test(a[0]) || b[1] - a[1])[0][0], g: t.length, clubes, a: t[0][1].anio, z: t.at(-1)[1].anio, ps: [...new Set(t.map((x) => x[1]))] }); t = []; };
    for (const x of l) { if (t.length && x[1].anio - t.at(-1)[1].anio > 10) cierra(); t.push(x); }
    cierra();
  }
  return r.sort((a, b) => b.g - a.g || a.ps.length - b.ps.length || b.z - a.z);
}
const porClave = (l, f) => [...agrupar(l, f)].map(([k, x]) => [k, x.length]).sort((a, b) => b[1] - a[1]);
