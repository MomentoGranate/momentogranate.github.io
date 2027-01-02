// Suma a los datos de la app un partido que llegó de la tarea en vivo y todavía no está en la base. Con eso se actualiza todo:
// fichas, goleadores, rendimiento, tabla y récords. Cuando el partido se carga en la base, manda la base y esto no hace nada.
// No usa nada de la pantalla: también lo usa herramientas/partido-bsd.mjs.
const llano = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const IGUAL = { 'ronaldo de jesus': 'ronaldo dejesus' }, trozos = (n) => (IGUAL[llano(n)] ?? llano(n)).split(' ');
const min = (t) => parseInt(t, 10) || 0, suma = (f, n) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const fechaDe = (v) => new Date(Date.parse(v.cuando) - 3 * 36e5).toISOString().slice(0, 10), horaDe = (v) => new Date(Date.parse(v.cuando) - 3 * 36e5).toISOString().slice(11, 16);

// Quién es cada uno: por el dorsal si además coincide un nombre; si no, por nombre y apellido. El que no se reconoce queda con su nombre escrito.
export function quienes(d, v) {
  const r = new Map(), pl = d.plantel.map((p) => ({ i: p.j, p, num: +p.num, t: trozos(p.n) })), usados = new Set();
  const l = (v.eq[0]?.j ?? []).map(([id, n, dor]) => ({ id, n, dor, t: trozos(n) })), tocan = (x, t) => x.t.filter((y) => y.length > 2 && t.includes(y)).length;
  // De lo más seguro a lo menos: dorsal y apellido, dos nombres iguales, apellido e inicial, dorsal y algún nombre.
  for (const va of [(x, y) => x.num === y.dor && (x.t.includes(y.t.at(-1)) || y.t.includes(x.t.at(-1))), (x, y) => tocan(x, y.t) > 1, (x, y) => x.t.at(-1) === y.t.at(-1) && x.t[0][0] === y.t[0][0], (x, y) => x.num === y.dor && tocan(x, y.t)])
    for (const y of l) { if (r.has(y.id)) continue; const c = pl.filter((x) => !usados.has(x) && va(x, y)); if (c.length === 1) { usados.add(c[0]); r.set(y.id, { n: y.n, c: c[0].p }); } }
  for (const y of l) if (!r.has(y.id)) r.set(y.id, { n: y.n, c: null });
  return r;
}
// Las posiciones, a partir del dibujo: BSD da cada línea de derecha a izquierda.
export function posiciones(esq) {
  const l = String(esq).split('-').map(Number); if (l.length < 3 || l.reduce((a, b) => a + b, 0) !== 10) return null;
  const DEF = { 3: ['Central derecho', 'Defensor Central', 'Central izquierdo'], 4: ['Lateral Derecho', 'Central derecho', 'Central izquierdo', 'Lateral Izquierdo'], 5: ['Lateral Derecho', 'Central derecho', 'Defensor Central', 'Central izquierdo', 'Lateral Izquierdo'] }, V = 'Volante Central';
  const ATRAS = { 1: [V], 2: [V, V], 3: ['Volante interno derecho', V, 'Volante interno izquierdo'], 4: ['Volante derecho', V, V, 'Volante izquierdo'], 5: ['Volante derecho', 'Volante interno derecho', V, 'Volante interno izquierdo', 'Volante izquierdo'] }, ARRIBA = { 1: ['Volante Ofensivo'], 2: ['Volante Ofensivo', 'Volante Ofensivo'], 3: ['Volante derecho', 'Volante Ofensivo', 'Volante izquierdo'], 4: ATRAS[4], 5: ATRAS[5] }, DEL = { 1: ['Delantero'], 2: ['Delantero', 'Delantero'], 3: ['Extremo derecho', 'Delantero', 'Extremo izquierdo'], 4: ['Extremo derecho', 'Delantero', 'Delantero', 'Extremo izquierdo'] };
  const medio = l.slice(1, -1), r = ['Arquero', ...(DEF[l[0]] ?? []), ...medio.flatMap((n, i) => (medio.length > 1 && i === medio.length - 1 ? ARRIBA : ATRAS)[n] ?? []), ...(DEL[l.at(-1)] ?? [])];
  return r.length === 11 ? r : null;
}
const INST = { 'round-of-64': '32avos de Final', 'round-of-32': '16avos de Final', 'round-of-16': 'Octavos de Final', 'quarter-finals': 'Cuartos de Final', 'quarterfinals': 'Cuartos de Final', 'semi-finals': 'Semifinal', semifinals: 'Semifinal', final: 'Final', 'playoff-round': '16avos de Final' };

// Arma el partido en el formato de datos.json. Devuelve { fila, ej, torneo } o null si no se sabe contra quién o qué se juega. Agrega a d lo que falte (torneo, debutantes).
export function enFila(d, v) {
  const f = fechaDe(v), anio = +f.slice(0, 4), nom = v.copa || (v.liga === 85 ? `Torneo ${+f.slice(5, 7) < 7 ? 'Apertura' : 'Clausura'}` : ''); if (!nom) return null;
  const t = trozos(v.rival).filter((x) => x.length > 2 && !['club', 'atletico', 'deportivo'].includes(x));
  const fx = d.fixture.find((x) => x[1] === nom && x[0] && Math.abs(Date.parse(x[0]) - Date.parse(f)) < 7 * 864e5 && x[3] !== null && (!v.club || d.rivales[x[3]][0] === v.club || d.c27.some((c) => c[0] === v.club && c[2] === x[3])));
  let R = v.club ? d.c27.find((c) => c[0] === v.club)?.[2] ?? d.rivales.findIndex((r) => r[0] === v.club) : d.rivales.findIndex((r) => llano(r[1]) === llano(v.rival)); if (fx) R = fx[3];
  if (R === null || R === undefined || R < 0) { const c = d.rivales.map((r, i) => [i, trozos(r[1])]).filter(([, x]) => t.length && t.every((y) => x.includes(y))); if (c.length !== 1) return null; R = c[0][0]; }
  let T = d.torneos.findIndex((x) => x[0] === nom && x[1] === anio); if (T < 0) { T = d.torneos.length; d.torneos = [...d.torneos, [nom, anio, 'Oficial', 'profesional', `${llano(nom).replace(/ /g, '-')}-${anio}`, '', '', '', '']]; }
  // Debutantes: están en el plantel pero todavía no tienen ficha.
  const q = quienes(d, v), ficha = (x) => { if (x.c.j === null) { const id = llano(x.c.n).replace(/ /g, '-'), ya = d.jugadores.findIndex((j) => j.id === id); x.c.j = ya < 0 ? d.jugadores.length : ya; if (ya < 0) d.jugadores = [...d.jugadores, { id, n: x.c.n, nac: '', lugar: '', pais: '', pos: '', foto: 0, s: [], otros: [], fuera: [], rev: [], x: 0 }]; } return x.c.j; };
  const jugo = new Set([...(v.eq[0]?.j ?? []).filter((x) => x[3]).map((x) => x[0]), ...v.cambios.filter((c) => c[0] === 0).map((c) => c[2])]), quien = (id, n) => { const x = q.get(id); return x?.c && (x.c.j !== null || jugo.has(id)) ? ficha(x) : x?.n ?? n; };
  const pos = posiciones(v.eq[0]?.esq), iP = (n) => Math.max(0, d.pos.indexOf(n)), cam = v.cambios.filter((c) => c[0] === 0), ya = v.fase === 'fin' ? (v.alargue ? 120 : 90) : Math.min(v.min ?? 0, v.alargue ? 120 : 90), tope = (t) => Math.min(ya, min(t)), fuera = (id) => cam.find((c) => c[4] === id)?.[1] ?? v.tarj.find((c) => c[0] === 0 && c[2] === id && c[4])?.[1];
  const ap = (v.eq[0]?.j ?? []).map(([id, n, dor, tit, cap, p], i) => { const e = cam.find((c) => c[2] === id), de = e ? tope(e[1]) : 0, s = fuera(id), ha = s ? tope(s) : ya; if (!tit && !e) return [quien(id, n), 2, 0, null, null, String(dor), 0, 0]; const por = e && quien(e[4], e[5]); return [quien(id, n), tit ? 0 : 1, Math.max(0, ha - de), de, s ? ha : null, String(dor), tit && cap ? 1 : 0, tit ? iP(pos?.[i] ?? { G: 'Arquero' }[p] ?? '') : p === 'G' ? iP('Arquero') : 0, ...(typeof por === 'number' ? [por] : [])]; });
  const suyo = (e, id, n) => (e === 0 ? quien(id, n) : n), ult = d.partidos.at(-1), DT = d.tecnicos.findIndex((x) => llano(x[1]) === llano(v.dt)), A = v.arb ? d.arbitros.findIndex((x) => llano(x[1]) === llano(v.arb)) : -1, [pl, pr] = v.pen ?? [null, null], dif = v.gl - v.gr || (v.pen ? pl - pr : 0);
  const cond = v.neutral || v.liga === 114 ? 'N' : v.lo ? 'L' : 'V', casa = cond === 'N' ? null : [...d.partidos].reverse().find((x) => x[6] === cond && x[7] !== null && (cond === 'L' || x[5] === R))?.[7] ?? null;
  const fila = [`${f}-${d.rivales[R][0]}`, f, horaDe(v), T, fx?.[2] ?? INST[v.ronda] ?? (v.nro ? `Fecha ${v.nro}` : ''), R, cond, casa, v.gl, v.gr, 'jugado', dif > 0 ? 'G' : dif < 0 ? 'P' : 'E', v.alargue, pl, pr, A < 0 ? null : A, DT < 0 ? ult[16] : DT, d.dt27.find((x) => x[0] === d.rivales[R][0])?.[2] || v.dtr, v.eq[0]?.esq ?? '', v.eq[1]?.esq ?? '', '', ap,
    v.goles.map(([e, t, id, n, tipo, ia, na]) => [e, t, suyo(tipo === 2 ? 1 - e : e, id, n), tipo === 1 ? 1 : 0, tipo === 2 ? 1 : 0, ia || na ? suyo(e, ia || [...q].find(([, x]) => e === 0 && llano(x.n).split(' ').at(-1) === llano(na).split(' ').at(-1) && llano(x.n)[0] === llano(na)[0])?.[0], na) : 0]),
    v.tarj.filter((c) => (c[0] ? !v.eq[1] || v.eq[1].j.some((y) => y[0] === c[2]) : q.has(c[2]))).map(([e, t, id, n, r]) => [e, suyo(e, id, n), r ? 1 : 0, t]), v.est ?? 0, [], v.fallo.map(([e, t, id, n, r]) => [e, suyo(e, id, n), min(t), r])];
  const ej = {}; for (const [id, x] of q) if (x.c?.j !== null && x.c && v.num[id]?.length > 2 && jugo.has(id)) ej[x.c.j] = v.num[id].slice(1);
  return { fila, ej, T, R, fx };
}
// Lo que el partido le suma a cada jugador en su torneo.
function anotar(d, fila) {
  const k = Object.fromEntries(d.campos.map((c, i) => [c, i + 1])), [T, gr, res] = [fila[3], fila[9], fila[11]], J = new Map(), de = (i) => { if (!J.has(i)) J.set(i, [T, ...d.campos.map(() => 0)]); return J.get(i); }, arq = iA(d), arqs = fila[21].filter((a) => a[1] !== 2 && a[7] === arq);
  for (const a of fila[21]) { if (typeof a[0] !== 'number') continue; const s = de(a[0]); if (a[1] === 2) { s[k.banco]++; continue; } s[k.pj]++; if (!a[1]) s[k.tit]++; s[k.min] += a[2]; s[k[{ G: 'gan', E: 'emp', P: 'per' }[res]]]++;
    if (a[7] === arq) { const gc = arqs.length > 1 ? fila[22].filter((g) => g[0] === 1 && (!a[3] || min(g[1]) > a[3]) && min(g[1]) <= (a[4] ?? 999)).length : gr; s[k.arq]++; s[k.gc] += gc; if (!gc) s[k.vi]++; } }
  for (const g of fila[22]) if (g[0] === 0) { if (typeof g[2] === 'number' && !g[4]) { de(g[2])[k.g]++; if (g[3]) de(g[2])[k.pen]++; } if (typeof g[5] === 'number' && g[5] > 0) de(g[5])[k.a]++; }
  for (const c of fila[23]) if (c[0] === 0 && typeof c[1] === 'number' && J.get(c[1])?.[k.pj]) de(c[1])[c[2] ? k.tr : k.ta]++;
  d.jugadores = d.jugadores.map((j, i) => { const n = J.get(i); if (!n) return j; const v = j.s.find((x) => x[0] === T); return { ...j, s: v ? j.s.map((x) => (x === v ? x.map((y, q) => (q ? y + n[q] : y)) : x)) : [...j.s, n] }; });
}
const iA = (d) => d.pos.indexOf('Arquero');
// La formación tiene que ser compatible con los cambios: el que entra estaba en el banco y el que sale, en la cancha. Y los goles, con el resultado.
export function cierra(v) {
  const e = v.eq[0]?.j ?? [], adentro = new Set(e.filter((x) => x[3]).map((x) => x[0])), banco = new Set(e.filter((x) => !x[3]).map((x) => x[0])); if (adentro.size !== 11) return false;
  for (const c of v.cambios) if (c[0] === 0) { if (!banco.has(c[2]) || !adentro.has(c[4])) return false; banco.delete(c[2]); adentro.delete(c[4]); adentro.add(c[2]); }
  return [v.gl, v.gr].every((n, q) => n !== null && v.goles.filter((g) => g[0] === q).length === n);
}
// Devuelve datos nuevos con los partidos terminados que falten. d tiene que ser el paquete completo, sin preparar.
export function sumar(d, lista) {
  let r = null;
  for (const v of [...(lista ?? [])].sort((a, b) => a.cuando.localeCompare(b.cuando))) {
    const f = fechaDe(v); if (v.fase !== 'fin' || !cierra(v)) continue;
    const x = { ...(r ?? d), plantel: (r ?? d).plantel.map((p) => ({ ...p })) }, h = enFila(x, v); if (!h || x.partidos.some((p) => p[1] >= suma(f, -1) && p[1] <= suma(f, 1) && p[5] === h.R)) continue;
    x.partidos = [...x.partidos, h.fila].sort((a, b) => (a[1] || '0').localeCompare(b[1] || '0') * (a[1] && b[1] ? 1 : 0)); x.ultimoPartido = x.partidos.at(-1)[1]; x.ej = { ...x.ej, [h.fila[0]]: h.ej }; x.vivos = { ...x.vivos, [h.fila[0]]: v }; anotar(x, h.fila);
    if (h.fx) x.fixture = x.fixture.map((y) => (y === h.fx ? [f, ...y.slice(1)] : y));
    if (v.liga === 85) { const yo = x.c27.findIndex((c) => c[0] === 'lanus'), el = x.c27.findIndex((c) => c[2] === h.R), z = h.fila[3] === x.torneos.findIndex((q) => q[0] === 'Torneo Apertura' && q[1] === +f.slice(0, 4)) ? 'A' : 'C', [a, b, ga, gb] = v.lo ? [yo, el, v.gl, v.gr] : [el, yo, v.gr, v.gl]; if (v.ronda === 'group-stage' || v.ronda === 'league-phase' || v.ronda === 'regular-season' || !INST[v.ronda]) x.liga27 = x.liga27.map((y) => (y[0] === z && y[3] === a && y[4] === b && y[2].slice(0, 4) === f.slice(0, 4) && y[5] === null ? [...y.slice(0, 5), ga, gb] : y)); }
    r = x;
  }
  return r ?? d;
}
