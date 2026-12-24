// Pantallas de comparación, previa, transmisión, historia, noticias y Momento Granate.
import { el, poner, norm, miles, dec, dia, plural, signo, botones, lista, mini, imagen, escudoLanus, delDia, papelitos } from './util.js';
import { D, C, P, oficiales, sumar, etapa, balance, racha, RACHAS, golesDe, jugadoresEn, agrupar, edadEn } from './datos.js';
import { cab, sec, nada, enlace, chip, cifra, dato, barra, resumen, fila, filas, listado, ranking, deJug, pestanas, estado, marcador, equipos, porCancha, extremos, actual, mas } from './vistas.js';
import { placa, figurita as figuritaImg, enviar } from './compartir.js';

const hoyISO = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
export const compartirBoton = (texto, hacer, nombre) => el('button', { class: 'boton', type: 'button', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { await enviar(await hacer(), nombre); } finally { b.disabled = false; } } }, texto);

// ---------- Afiche: la cabecera con foto de cada pantalla ----------
export const afiche = (ent, ...h) => el('div', { class: `afiche ${ent?.foto && ent.k !== 'r' ? 'con-foto' : ''} ${ent?.foto === 2 ? 'recorte' : ''}` }, ent?.foto && ent.k !== 'r' && el('div', { class: 'retrato' }, imagen(ent)), ent?.foto && ent.k === 'r' && imagen(ent, 'escudote'), el('div', { class: 'texto' }, h));

// ---------- Datos de color: todos salen de los partidos cargados ----------
let guardados = null, deQuien = null;
export function curiosidades() {
  if (guardados && deQuien === D) return guardados;
  const o = oficiales(), j = o.filter((p) => p.jugado && p.gl !== null && p.gr !== null), r = [], pon = (t, h, e) => r.push({ t, h, e });
  for (const x of D.R) {
    const ps = x.ps.filter((p) => p.T.oficial && p.jugado), b = balance(ps); if (ps.length < 5) continue;
    if (!b.p) pon(`Lanús nunca perdió contra ${x.n}: ${plural(b.g, 'triunfo', 'triunfos')} y ${plural(b.e, 'empate', 'empates')} en ${b.pj} partidos.`, `#r/${x.id}`, x);
    if (!b.g) pon(`Lanús nunca le ganó a ${x.n}: ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')} en ${b.pj} partidos.`, `#r/${x.id}`, x);
    if (ps.length >= 20) { const s = racha(ps, (p) => p.res === 'G').mejor; if (s.length >= 5) pon(`Lanús le ganó ${s.length} partidos seguidos a ${x.n}, entre ${s[0].anio} y ${s.at(-1).anio}.`, `#r/${x.id}`, x); const sp = racha(ps, (p) => p.res !== 'P').actual; if (sp.length >= 6) pon(`Lanús lleva ${sp.length} partidos sin perder contra ${x.n}.`, `#r/${x.id}`, x); }
  }
  for (const x of D.A) { const ps = x.ps.filter((p) => p.T.oficial && p.jugado), b = balance(ps); if (ps.length >= 10 && b.ef >= 66) pon(`Con ${x.n} de árbitro, Lanús ganó ${b.g} de ${b.pj} partidos.`, `#a/${x.id}`, x); if (ps.length >= 10 && b.g / b.pj <= 0.15) pon(`Con ${x.n} de árbitro, Lanús ganó apenas ${b.g} de ${b.pj} partidos.`, `#a/${x.id}`, x); }
  const tri = [];
  for (const p of j) for (const [i, g] of agrupar(p.goles.filter((g) => g[0] === 0 && !g[4] && typeof g[2] === 'number'), (g) => g[2])) if (g.length >= 3) tri.push([p, D.J[i], g.length]);
  for (const [p, x, n] of tri.filter((y) => y[2] >= 4 || y[0].anio >= 2005)) pon(`${x.n} le hizo ${n} goles a ${p.R.n} en un solo partido, el ${dia(p.f)}.`, `#p/${p.id}`, x);
  for (const x of D.J) {
    if (x.t[C.pj] < 40) continue;
    const ap = x.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial).map((y) => y[0]), por = [...agrupar(ap.filter((p) => golesDe(p, x.i)), (p) => p.R)].map(([q, ps]) => [q, ps.reduce((s, p) => s + golesDe(p, x.i), 0)]).sort((a, b) => b[1] - a[1])[0];
    if (por?.[1] >= 6) pon(`${por[0].n} fue la víctima preferida de ${x.n}: le hizo ${por[1]} goles con la camiseta de Lanús.`, `#j/${x.id}`, x);
    if (!x.arquero && x.t[C.pj] >= 120 && !x.t[C.g]) pon(`${x.n} jugó ${x.t[C.pj]} partidos en Lanús y nunca hizo un gol.`, `#j/${x.id}`, x);
    if (x.arquero && x.t[C.g]) pon(`${x.n} era arquero y convirtió ${plural(x.t[C.g], 'gol', 'goles')} en Lanús.`, `#j/${x.id}`, x);
    if (golesDe(ap[0], x.i)) pon(`${x.n} debutó en Lanús con gol: fue ante ${ap[0].R.n}, el ${dia(ap[0].f)}.`, `#j/${x.id}`, x);
    if (x.t[C.pj] >= 80 && x.t[C.gan] / x.t[C.pj] >= 0.52) pon(`Con ${x.n} en cancha, Lanús ganó ${x.t[C.gan]} de ${x.t[C.pj]} partidos.`, `#j/${x.id}`, x);
    if (x.t[C.pen] >= 10) pon(`${x.n} hizo ${x.t[C.pen]} goles de penal en Lanús.`, `#j/${x.id}`, x);
  }
  const m = [...agrupar(j, (p) => `${Math.max(p.gl, p.gr)}-${Math.min(p.gl, p.gr)}`)].sort((a, b) => b[1].length - a[1].length); pon(`El resultado más repetido en la historia de Lanús es el ${m[0][0]}: se dio ${miles(m[0][1].length)} veces.`, '#partidos');
  for (const p of j) if (p.gl >= 7) pon(`El ${dia(p.f)} Lanús le hizo ${p.gl} goles a ${p.R.n}: fue ${p.gl}-${p.gr}.`, `#p/${p.id}`, p.R);
  deQuien = D; return (guardados = r);
}
// Mezcla pareja y fija por día, para que no salgan seguidos los del mismo tipo.
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const salteado = (c) => { let s = Math.floor(c.length * 0.618) || 1; while (mcd(s, c.length) > 1) s++; return c.map((_, i) => c[(i * s + delDia(c.length)) % c.length]); };
export const datoDelDia = (salto = 0) => { const c = curiosidades(); return c[delDia(c.length, salto)]; };
export const tarjetaDato = (x) => el('article', { class: 'dato-color' }, x.e && (x.e.foto ? mini(x.e) : null), el('p', {}, x.t), el('div', { class: 'acciones' }, enlace(x.h, 'Ver más', 'boton claro'), compartirBoton('Compartir', () => placa('Dato granate', x.t, x.e), 'dato-granate')));
export function datosColor(raiz) {
  const e = estado('color', { q: '', n: 12 }), caja = el('div'), c = curiosidades();
  const b = el('input', { type: 'search', placeholder: 'Jugador, rival o árbitro', 'aria-label': 'Buscar datos', autocomplete: 'off' }); b.value = e.q; b.addEventListener('input', () => { e.q = b.value; e.n = 12; pintar(); });
  const pintar = () => { const q = norm(e.q).trim(), l = q ? c.filter((x) => norm(x.t).includes(q)) : salteado(c); const u = [...new Set(l)]; poner(caja, el('p', { class: 'chica' }, `${miles(u.length)} datos`), u.length ? el('div', { class: 'mural' }, u.slice(0, e.n).map(tarjetaDato)) : nada('No hay datos con esa búsqueda.'), mas(u.length - e.n, () => { e.n += 24; pintar(); })); };
  poner(raiz, cab('Datos de color', 'Listos para contar o compartir'), el('div', { class: 'buscar chico' }, b), caja); pintar();
}

// ---------- Cerca de un récord ----------
export function hitosDe(tope = 99) {
  const r = [], prox = (v, paso) => Math.floor(v / paso) * paso + paso;
  const act = D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null).map((p) => D.J[p.j]);
  const deG = D.J.filter((x) => !x.arquero);
  for (const x of act) {
    const pj = x.t[C.pj], g = x.t[C.g], m = prox(pj, pj < 100 ? 25 : 50);
    if (pj && m - pj <= 10) r.push({ e: x, falta: m - pj, u: m - pj === 1 ? 'partido' : 'partidos', t: `llegar a ${m} partidos`, s: `Tiene ${pj}` });
    if (pj >= 60) { const ar = D.J.filter((y) => y.t[C.pj] > pj && y !== x).sort((a, b) => a.t[C.pj] - b.t[C.pj])[0]; if (ar && ar.t[C.pj] - pj < 12) r.push({ e: x, falta: ar.t[C.pj] - pj + 1, u: 'partidos', t: `pasar a ${ar.n}`, s: `${pj} contra ${ar.t[C.pj]} partidos` }); }
    if (!x.arquero && g >= 7) { const mg = prox(g, 10); if (mg - g <= 3) r.push({ e: x, falta: mg - g, u: mg - g === 1 ? 'gol' : 'goles', t: `llegar a ${mg} goles`, s: `Tiene ${g}` }); const ar = deG.filter((y) => y.t[C.g] > g).sort((a, b) => a.t[C.g] - b.t[C.g])[0]; if (g >= 15 && ar && ar.t[C.g] - g < 5) r.push({ e: x, falta: ar.t[C.g] - g + 1, u: 'goles', t: `pasar a ${ar.n} entre los goleadores`, s: `${g} contra ${ar.t[C.g]} goles` }); }
    if (x.arquero && x.t[C.vi] >= 7) { const mv = prox(x.t[C.vi], 10); if (mv - x.t[C.vi] <= 4) r.push({ e: x, falta: mv - x.t[C.vi], u: 'vallas', t: `llegar a ${mv} vallas invictas`, s: `Tiene ${x.t[C.vi]}` }); }
  }
  const dt = oficiales().at(-1).DT; if (dt) { const n = dt.ps.filter((p) => p.T.oficial).length, m = prox(n, n < 100 ? 25 : 50); if (m - n <= 15) r.push({ e: dt, falta: m - n, u: 'partidos', t: `dirigir ${m} partidos`, s: `Tiene ${n}` }); const b = balance(dt.ps.filter((p) => p.T.oficial)), mt = prox(b.g, 10); if (mt - b.g <= 5) r.push({ e: dt, falta: mt - b.g, u: 'triunfos', t: `llegar a ${mt} triunfos`, s: `Tiene ${b.g}` }); }
  return r.sort((a, b) => a.falta - b.falta).slice(0, tope);
}
export const filaHito = (x) => el('li', {}, el('a', { href: `#${x.e.k}/${x.e.id}`, class: 'hito' }, mini(x.e), el('div', {}, el('div', { class: 'nom' }, x.e.n), el('div', { class: 'sub' }, `Para ${x.t}. ${x.s}.`)), el('div', { class: 'n' }, x.falta, el('small', {}, x.u))));
export function hitos(raiz) {
  const b = balance(oficiales()), prox = (v, p) => Math.floor(v / p) * p + p, eq = [['triunfos', b.g, prox(b.g, 100)], ['goles a favor', b.gf, prox(b.gf, 100)], ['partidos', b.pj, prox(b.pj, 100)]];
  poner(raiz, cab('Cerca de un récord', 'Lo que está por pasar con el plantel actual'), el('ul', { class: 'lista' }, hitosDe().map(filaHito)), sec('Lanús en la historia', el('div', { class: 'cifras' }, eq.map(([t, v, m]) => cifra(m - v, `${t} para llegar a ${miles(m)}`)))), el('p', { class: 'chica' }, 'Son los jugadores que figuran en el plantel. Si alguno se va, el dato deja de valer.'));
}

// ---------- Mano a mano ----------
const buscador = (rotulo, lista2, actual, elegir) => {
  const c = el('div', { class: 'elegir' }), op = el('ul', { class: 'opciones', hidden: true }), i = el('input', { type: 'search', placeholder: rotulo, 'aria-label': rotulo, autocomplete: 'off', spellcheck: 'false' }); i.value = actual?.n ?? '';
  const ver = () => { const q = norm(i.value).split(/\s+/).filter(Boolean), l = lista2.filter((x) => q.every((p) => (x.b ?? norm(x.n)).includes(p))).slice(0, 7); poner(op, l.map((x) => el('li', {}, el('button', { type: 'button', onclick: () => { op.hidden = true; elegir(x); } }, x.k && mini(x), el('span', {}, x.n), x.sub && el('small', {}, x.sub))))); op.hidden = !l.length; };
  i.addEventListener('focus', () => { i.select(); if (i.value) { i.value = ''; } ver(); }); i.addEventListener('input', ver); i.addEventListener('blur', () => setTimeout(() => { op.hidden = true; if (actual && !i.value) i.value = actual.n; }, 220));
  c.append(i, op); return c;
};
const frente = (filas2) => el('div', { class: 'frente' }, filas2.filter(Boolean).map(([t, a, b, modo, fmt = miles]) => { const m = Math.max(Math.abs(a), Math.abs(b)) || 1, g = a === b || modo === 0 ? 0 : (a > b) === (modo !== -1) ? 1 : 2; return el('div', { class: 'renglon' }, el('b', { class: g === 1 && 'gana' }, fmt(a)), el('span', {}, t), el('b', { class: g === 2 && 'gana' }, fmt(b)), el('div', { class: 'par' }, el('i', { class: g === 1 && 'gana', estilo: { '--v': Math.abs(a) / m } }), el('i', { class: g === 2 && 'gana', estilo: { '--v': Math.abs(b) / m } }))); }));
const cara = (x, sub) => el('a', { href: x.h ?? `#${x.k}/${x.id}`, class: `cara ${x.k === 'r' ? 'club' : ''}` }, x.foto ? imagen(x, x.foto === 2 ? 'recorte' : '') : el('span', { class: 'letra' }, x.t === undefined && /^\d/.test(x.id) ? x.id : x.n.slice(0, 1)), el('b', { class: 'tit' }, x.n), el('small', {}, sub));
const pct = (v) => dec(v, 0) + '%', dos = (v) => dec(v);
const MODOS = { jj: 'Jugadores', dd: 'Técnicos', jr: 'Jugador vs. equipo', dr: 'Técnico vs. equipo', tt: 'Temporadas', rr: 'Rivales' };
export function duelo(raiz, resto) {
  let [modo, ida, idb] = (resto ?? '').split('|'); if (!MODOS[modo]) modo = 'jj';
  const of = (x) => x.ps.filter((p) => p.T.oficial), js = [...D.J].filter((x) => x.t[C.pj] > 0).sort((a, b) => b.t[C.pj] - a.t[C.pj]); for (const x of js) x.sub = etapa(x);
  const orden = (l) => l.filter((x) => of(x).length).sort((a, b) => of(b).length - of(a).length), anios = [...agrupar(oficiales(), (p) => p.T.anio)].map(([a, ps]) => ({ n: `Temporada ${a}`, id: String(a), ps, h: `#temporada/${a}` })).reverse();
  const L = { j: js, d: orden(D.DT), r: orden(D.R), t: anios }, la = L[modo[0]], lb = L[modo[1]], DEF = { jj: ['jose-sand', 'lautaro-acosta'], dd: ['mauricio-pellegrino', 'ramon-cabrero'], jr: ['jose-sand', 'banfield'], dr: ['mauricio-pellegrino', 'river-plate'], tt: ['2026', '2025'], rr: ['river-plate', 'boca-juniors'] }[modo];
  const A = la.find((x) => x.id === ida) ?? la.find((x) => x.id === DEF[0]) ?? la[0], B = lb.find((x) => x.id === idb) ?? lb.find((x) => x.id === DEF[1]) ?? lb[1], va = (m, a, b) => { location.hash = `#duelo/${m}|${a}|${b}`; };
  let cuerpo, linea;
  if (modo === 'jj') { const a = A.t, b = B.t, q = (x, k) => x[C[k]], z = (x, k) => (q(x, 'pj') ? q(x, k) / q(x, 'pj') : 0), arq = A.arquero && B.arquero;
    const ti = (x) => D.T.filter((t) => t.titulo === 'principal' && x.of.some((f) => f[0] === t.i && f[C.pj + 1] > 0)).length;
    cuerpo = frente([['Partidos', q(a, 'pj'), q(b, 'pj')], ['De titular', q(a, 'tit'), q(b, 'tit')], !arq && ['Goles', q(a, 'g'), q(b, 'g')], !arq && ['Goles por partido', z(a, 'g'), z(b, 'g'), 1, dos], !arq && ['Asistencias', q(a, 'a'), q(b, 'a')], arq && ['Vallas invictas', q(a, 'vi'), q(b, 'vi')], arq && ['Goles recibidos por partido', z(a, 'gc'), z(b, 'gc'), -1, dos], ['Triunfos', q(a, 'gan'), q(b, 'gan')], ['% de triunfos', z(a, 'gan') * 100, z(b, 'gan') * 100, 1, pct], ['Títulos', ti(A), ti(B)], ['Amarillas', q(a, 'ta'), q(b, 'ta'), -1], ['Rojas', q(a, 'tr'), q(b, 'tr'), -1]]);
    const jun = P.filter((p) => p.T.oficial && [A, B].every((x) => p.ap.some((y) => y[0] === x.i && y[1] !== 2))); linea = sec('Juntos en Lanús', jun.length ? [resumen(balance(jun)), filas([jun.at(-1)])] : nada('Nunca jugaron juntos un partido oficial.')); }
  else if (modo[1] === 'r' && modo !== 'rr') { const ps = modo === 'jr' ? A.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial && p.R === B).map((x) => x[0]) : of(A).filter((p) => p.R === B), tot = balance(ps), res = modo === 'jr' ? A.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial).map((x) => x[0]) : of(A), bt = balance(res), g = (l) => l.reduce((s, p) => s + golesDe(p, A.i), 0);
    cuerpo = ps.length ? [barra(tot), el('div', { class: 'cifras' }, cifra(tot.pj, 'partidos'), modo === 'jr' && !A.arquero && cifra(g(ps), 'goles'), modo === 'jr' && A.arquero && cifra(ps.filter((p) => p.gr === 0).length, 'sin recibir goles'), modo === 'dr' && cifra(tot.gf, 'goles a favor'), modo === 'dr' && cifra(tot.gc, 'en contra'), cifra(pct(tot.ef), 'de los puntos')), el('p', { class: 'chica' }, `Contra todos los rivales sacó el ${pct(bt.ef)} de los puntos en ${plural(bt.pj, 'partido', 'partidos')}.`)] : nada(`${A.n} no enfrentó a ${B.n} con Lanús en partidos oficiales.`);
    const orden2 = [...agrupar(res, (p) => p.R)].map(([r, l]) => ({ r, l, b: balance(l), g: modo === 'jr' ? g(l) : 0 })), sub = (x) => `${x.b.g}G ${x.b.e}E ${x.b.p}P`;
    linea = [ps.length > 0 && sec('Los partidos', listado(ps, (p) => { const n = modo === 'jr' ? golesDe(p, A.i) : 0; return n ? plural(n, 'gol', 'goles') : null; })), sec(modo === 'jr' && !A.arquero ? 'A quiénes les hizo más goles' : 'Contra todos los equipos', ranking((modo === 'jr' && !A.arquero ? orden2.filter((x) => x.g).sort((a, b) => b.g - a.g || a.l.length - b.l.length) : orden2.sort((a, b) => b.l.length - a.l.length)).map((x) => ({ n: x.r.n, e: x.r, h: `#duelo/${modo}|${A.id}|${x.r.id}`, v: modo === 'jr' && !A.arquero ? x.g : x.b.pj, u: modo === 'jr' && !A.arquero ? 'goles' : 'PJ', s: `${sub(x)} · ${pct(x.b.ef)} de los puntos` }))))]; }
  else { const a = balance(of(A)), b = balance(of(B)), pp = (x, k) => (x.pj ? x[k] / x.pj : 0), rv = modo === 'rr';
    const ti = (x) => new Set(of(x).filter((p) => p.T.titulo === 'principal').map((p) => p.T.id)).size;
    cuerpo = [rv && el('p', { class: 'chica' }, 'Cómo le fue a Lanús contra cada uno.'), frente([['Partidos', a.pj, b.pj, 0], ['Triunfos', a.g, b.g], ['Empates', a.e, b.e, 0], ['Derrotas', a.p, b.p, -1], ['% de los puntos', a.ef, b.ef, 1, pct], ['Goles a favor por partido', pp(a, 'gf'), pp(b, 'gf'), 1, dos], ['Goles en contra por partido', pp(a, 'gc'), pp(b, 'gc'), -1, dos], !rv && ['Torneos ganados', ti(A), ti(B)], ['Mejor racha sin perder', racha(of(A), (p) => p.res !== 'P').mejor.length, racha(of(B), (p) => p.res !== 'P').mejor.length]])];
    linea = modo === 'dd' ? [!!ti(A) + !!ti(B) > 0 && el('p', { class: 'chica' }, 'Torneos ganados: cuenta los torneos en los que dirigió al menos un partido.'), sec(`${A.n} contra todos`, ranking(L.d.filter((x) => of(x).length >= 30).map((x) => ({ x, b: balance(of(x)) })).sort((p, q) => q.b.ef - p.b.ef).map(({ x, b: z }) => ({ n: x.n, e: x, h: `#duelo/dd|${A.id}|${x === A ? B.id : x.id}`, v: pct(z.ef), u: 'de los puntos', s: `${z.pj} partidos: ${z.g}G ${z.e}E ${z.p}P`, yo: x === A })), 15), el('p', { class: 'chica' }, 'Técnicos con 30 partidos oficiales o más en Lanús.'))] : null; }
  const s = (x) => (x.k === 'j' ? etapa(x) : x.ps ? plural(of(x).length, 'partido', 'partidos') : '');
  poner(raiz, cab('Mano a mano'), el('div', { class: 'pestanas', role: 'group', 'aria-label': 'Comparar' }, Object.entries(MODOS).map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === modo), onclick: () => { location.hash = `#duelo/${k}`; } }, t))),
    el('div', { class: 'dupla' }, cara(A, s(A)), el('span', { class: 'versus tit' }, 'vs'), cara(B, s(B))),
    el('div', { class: 'eleccion' }, buscador('Elegí el primero', la, A, (x) => va(modo, x.id, B.id)), buscador('Elegí el segundo', lb, B, (x) => va(modo, A.id, x.id))), cuerpo, linea);
}

// ---------- Próximos partidos, previa y modo transmisión ----------
export const fixture = () => D.fixture.map(([f, t, i, r, n, c, e], k) => ({ k, f, t, i, R: r === null ? null : D.R[r], n, c, e }));
export const proximo = () => fixture().find((x) => x.f >= hoyISO());
const faltan = (f) => Math.round((Date.parse(f) - Date.parse(hoyISO())) / 864e5);
export const cruceProximo = (x) => { const riv = [x.R?.foto ? imagen(x.R, 'esc-g') : el('span', { class: 'esc-g letra' }, x.n[0]), el('b', { class: 'tit' }, x.n)], la = [escudoLanus('esc-g'), el('b', { class: 'tit' }, 'Lanús')], d = faltan(x.f); return el('a', { href: `#previa/${x.k}`, class: 'proximo' }, el('div', {}, x.c === 'L' ? la : riv), el('div', { class: 'cuenta' }, el('b', {}, d > 0 ? d : 'Hoy'), el('span', {}, d > 1 ? 'días' : d === 1 ? 'día' : ''), el('small', {}, `${x.t} · ${x.i}`), el('small', {}, `Domingo ${dia(x.f)}, a confirmar`)), el('div', {}, x.c === 'L' ? riv : la)); };
export function calendario(raiz) {
  const f = fixture(); poner(raiz, cab('Fixture 2027', 'Apertura y Clausura de la Liga Profesional'), el('p', { class: 'duda' }, el('b', {}, 'Confirmar. '), 'La fecha es la del domingo de cada jornada. El día y la hora exactos se definen más cerca. Falta sumar Copa Argentina y Sudamericana.'),
    ['Torneo Apertura', 'Torneo Clausura'].map((t) => sec(t, el('ul', { class: 'lista' }, f.filter((x) => x.t === t).map((x) => { const b = x.R && balance(x.R.ps.filter((p) => p.T.oficial)); return el('li', {}, el('a', { href: `#previa/${x.k}`, class: 'hito' }, x.R ? mini(x.R) : el('span', { class: 'mini' }, x.n[0]), el('div', {}, el('div', { class: 'nom' }, x.c === 'L' ? `Lanús vs. ${x.n}` : `${x.n} vs. Lanús`), el('div', { class: 'sub' }, `${x.i} · ${dia(x.f)} · ${b ? `${b.g}G ${b.e}E ${b.p}P` : 'nunca se enfrentaron'}`)), el('div', { class: 'n' }, x.c === 'L' ? 'L' : 'V'))); })))));
}
// Frases cortas para leer al aire, armadas con los números de la base.
function frases(R, c) {
  const ps = R.ps.filter((p) => p.T.oficial), b = balance(ps), r = [], u = ps.at(-1), loc = ps.filter((p) => p.cond === c), bl = balance(loc), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j));
  if (!ps.length) return [`Va a ser el primer partido oficial de la historia entre Lanús y ${R.n}.`];
  r.push(`Va a ser el partido oficial número ${b.pj + 1} entre Lanús y ${R.n}.`, `Lanús ganó ${b.g}, empató ${b.e} y perdió ${b.p}.`);
  if (loc.length) r.push(`De ${c === 'L' ? 'local' : 'visitante'}, Lanús ganó ${bl.g} de ${bl.pj}, con ${plural(bl.e, 'empate', 'empates')} y ${plural(bl.p, 'derrota', 'derrotas')}.`);
  r.push(`La última vez fue el ${dia(u.f)}: ${equipos(u)[0]} ${marcador(u)} ${equipos(u)[1]}.`);
  for (const [n, f] of RACHAS.slice(0, 4)) { const a = racha(ps, f).actual.length; if (a >= 3) r.push({ 'Triunfos seguidos': `Lanús le ganó los últimos ${a} partidos.`, 'Sin perder': `Lanús lleva ${a} partidos sin perder contra ${R.n}.`, 'Derrotas seguidas': `Lanús perdió los últimos ${a} partidos contra ${R.n}.`, 'Sin ganar': `Lanús lleva ${a} partidos sin ganarle a ${R.n}.` }[n]); }
  const g = jugadoresEn(ps).sort((x, y) => y.g - x.g), ga = g.filter((x) => act.has(x.j.i) && x.g);
  if (g[0]?.g) r.push(`El máximo goleador de Lanús contra ${R.n} es ${g[0].j.n}, con ${g[0].g} goles.`); if (ga[0]) r.push(`Del plantel actual, el que más le convirtió es ${ga[0].j.n}: ${plural(ga[0].g, 'gol', 'goles')}.`);
  const dt = oficiales().at(-1).DT, pd = ps.filter((p) => p.DT === dt); if (pd.length) { const z = balance(pd); r.push(`${dt.n} lo enfrentó ${plural(z.pj, 'vez', 'veces')} con Lanús: ${plural(z.g, 'triunfo', 'triunfos')}, ${plural(z.e, 'empate', 'empates')} y ${plural(z.p, 'derrota', 'derrotas')}.`); }
  const may = ps.filter((p) => p.gl - p.gr > 1).sort((x, y) => y.gl - y.gr - x.gl + x.gr)[0]; if (may) r.push(`La mayor goleada fue el ${may.gl}-${may.gr} del ${dia(may.f)}.`);
  return r;
}
export function previa(raiz, k) {
  const x = fixture()[+k] ?? proximo(); if (!x) return false; const R = x.R, ps = R ? R.ps.filter((p) => p.T.oficial) : [], act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j));
  const vid = D.videos.filter((v) => v[4] && ps.some((p) => p.id === v[4])).slice(0, 6), enPl = jugadoresEn(ps).filter((y) => act.has(y.j.i));
  poner(raiz, el('div', { class: 'afiche sin' }, cruceProximo(x)), cab('La previa', `${x.t} · ${x.i} · ${x.c === 'L' ? 'De local' : 'De visitante'}`), el('p', { class: 'duda' }, el('b', {}, 'Confirmar. '), 'Falta día y hora exactos, árbitro y TV.'),
    ps.length ? [resumen(balance(ps)), R && enlace(`#vivo/${R.id}`, 'Abrir en modo transmisión', 'boton'), sec('Para contar', el('ul', { class: 'frases' }, frases(R, x.c).map((t) => el('li', {}, t)))), sec('Últimos cinco', filas(ps.slice(-5).reverse())), enPl.length > 0 && sec('El plantel contra este rival', el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goles'), deJug(enPl, 'g', 'goles', 5)), el('div', {}, el('h3', {}, 'Partidos'), deJug(enPl, 'pj', 'PJ', 5)))), sec('Local y visitante', porCancha(ps)), el('div', { class: 'dos' }, extremos(ps))] : nada(`Lanús nunca jugó un partido oficial contra ${x.n}.`), vid.length > 0 && sec('Nuestras transmisiones', videos(vid)));
  return `Previa con ${x.n}`;
}
let candado = null;
export function vivo(raiz, id) {
  const px = proximo(), R = D.R.find((r) => r.id === id) ?? px?.R ?? D.R.find((r) => r.id === 'banfield'), c = px?.R === R ? px.c : 'L', e = estado('vivo', { c }), ps = R.ps.filter((p) => p.T.oficial), b = balance(ps), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j));
  const l = D.R.filter((r) => r.ps.some((p) => p.T.oficial)).sort((a, z) => z.ps.length - a.ps.length), caja = el('div'), js = jugadoresEn(ps).filter((y) => act.has(y.j.i)).sort((a, z) => z.g - a.g || z.pj - a.pj);
  const pintar = () => poner(caja, botones('Condición', [['L', 'De local'], ['V', 'De visitante']], e.c, (v) => { e.c = v; pintar(); }), el('ul', { class: 'aire' }, frases(R, e.c).map((t) => el('li', {}, t))), sec('Últimos cinco', el('ul', { class: 'aire corto' }, ps.slice(-5).reverse().map((p) => el('li', {}, chip(p.res), ` ${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`, el('small', {}, `${dia(p.f)} · ${p.T.n}`))))), sec('Los nuestros contra este rival', js.length ? el('ul', { class: 'aire corto' }, js.map((x) => el('li', {}, x.j.pl?.num && el('b', {}, `${x.j.pl.num} `), x.j.n, el('small', {}, `${plural(x.pj, 'partido', 'partidos')}, ${plural(x.g, 'gol', 'goles')}`)))) : nada('Nadie del plantel lo enfrentó con Lanús.')), sec('Atentos a esto', el('ul', { class: 'aire corto' }, hitosDe(8).map((h) => el('li', {}, h.e.n, el('small', {}, `Le ${h.falta === 1 ? 'falta' : 'faltan'} ${h.falta} ${h.u} para ${h.t}`))))));
  poner(raiz, el('div', { class: 'cab-vivo' }, escudoLanus('esc-g'), el('div', { class: 'gep-grande' }, el('b', {}, b.g), el('b', {}, b.e), el('b', {}, b.p), el('small', {}, 'ganó'), el('small', {}, 'empató'), el('small', {}, 'perdió')), R.foto ? imagen(R, 'esc-g') : el('b', { class: 'tit' }, R.n)), buscador('Elegí el rival', l, R, (r) => { location.hash = `#vivo/${r.id}`; }), caja); pintar();
  navigator.wakeLock?.request('screen').then((w) => { candado?.release?.(); candado = w; if (!location.hash.startsWith('#vivo')) w.release(); }).catch(() => {});
  return `En vivo: ${R.n}`;
}
addEventListener('hashchange', () => { document.body.classList.toggle('noche', location.hash.startsWith('#vivo')); if (!location.hash.startsWith('#vivo')) { candado?.release?.(); candado = null; } });
export function clasico(raiz) {
  const R = D.R.find((r) => r.id === 'banfield'), ps = R.ps.filter((p) => p.T.oficial), l = jugadoresEn(ps), px = fixture().filter((x) => x.R === R && x.f >= hoyISO()), v = D.videos.filter((y) => y[4]?.endsWith('-banfield'));
  poner(raiz, el('div', { class: 'afiche sin clasico' }, el('div', { class: 'proximo' }, el('div', {}, escudoLanus('esc-g'), el('b', { class: 'tit' }, 'Lanús')), el('div', { class: 'cuenta' }, el('b', {}, 'El clásico'), el('small', {}, 'del sur')), el('div', {}, imagen(R, 'esc-g'), el('b', { class: 'tit' }, 'Banfield')))), resumen(balance(ps)), actual(ps) && el('p', { class: 'chica' }, 'Racha actual, ', actual(ps)), px[0] && sec('El próximo', cruceProximo(px[0])), sec('Los hombres del clásico', el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goleadores'), deJug(l, 'g', 'goles')), el('div', {}, el('h3', {}, 'Más clásicos'), deJug(l, 'pj', 'PJ')))), el('div', { class: 'dos' }, extremos(ps)), sec('Local y visitante', porCancha(ps)), v.length > 0 && sec('Los clásicos por Momento Granate', videos(v)), sec('Todos los clásicos', listado(ps)));
}

// ---------- Línea de tiempo ----------
export function historia(raiz) {
  const o = oficiales(), it = [], pr = o[0], prim = o.find((p) => p.T.fam === 'Primera' && p.T.era === 'profesional');
  it.push({ a: pr.anio, t: 'El primer partido oficial cargado', s: `${equipos(pr)[0]} ${marcador(pr)} ${equipos(pr)[1]}, ${dia(pr.f)}`, h: `#p/${pr.id}` }, { a: prim.anio, t: 'Comienza el profesionalismo', s: `El primer partido fue contra ${prim.R.n}: ${equipos(prim)[0]} ${marcador(prim)} ${equipos(prim)[1]}`, h: `#p/${prim.id}` });
  for (const t of D.T) if (t.titulo === 'principal' || t.titulo === 'ascenso' || t.resultado === 'Subcampeón') { const g = t.ps.length ? jugadoresEn(t.ps).sort((a, b) => b.g - a.g || b.pj - a.pj)[0]?.j : null; it.push({ a: t.anio, t: `${t.titulo === 'principal' ? 'Campeón' : t.titulo === 'ascenso' ? 'Campeón y ascenso' : 'Subcampeón'}: ${t.n}`, s: [t.campania, g?.foto && `En la foto, ${g.n}.`].filter(Boolean).join(' '), h: `#t/${t.id}`, e: g, oro: t.titulo === 'principal' }); }
  const deb = (id, t) => { const x = D.J.find((y) => y.id === id), p = x?.ap.find(([q, a]) => a[1] !== 2 && q.T.oficial)?.[0]; if (p) it.push({ a: p.anio, t: `Debuta ${x.n}`, s: `${dia(p.f)}, contra ${p.R.n}. ${t(x)}`, h: `#j/${id}`, e: x }); };
  const mg = [...D.J].sort((a, b) => b.t[C.g] - a.t[C.g]).slice(0, 5), mp = [...D.J].sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 5); for (const x of new Set([...mg, ...mp])) deb(x.id, (y) => `Llegaría a ${y.t[C.pj]} partidos${y.arquero ? '' : ` y ${y.t[C.g]} goles`}.`);
  it.sort((a, b) => a.a - b.a); let esc = 0;
  poner(raiz, cab('La historia', 'De los primeros partidos a hoy, con el escudo de cada época'), el('ol', { class: 'tiempo' }, it.map((x) => { const q = D.escudos.filter((y) => y <= x.a).at(-1), nuevo = q && q !== esc; if (nuevo) esc = q; return el('li', { class: x.oro && 'oro' }, el('div', { class: 'cuando' }, el('b', {}, x.a), nuevo && el('img', { src: `medios/lanus/${q}.webp`, alt: `Escudo de Lanús hacia ${q}`, loading: 'lazy' })), el('a', { href: x.h }, x.e?.foto ? el('span', { class: 'cuadro-foto' }, el('img', { src: `medios/j/${x.e.id}.webp`, alt: x.e.n, loading: 'lazy' })) : null, el('span', { class: 'nom' }, x.t), el('span', { class: 'sub' }, x.s))); })), el('p', { class: 'chica' }, 'En los torneos, la foto es del goleador de Lanús. Los escudos son los que muestra el club en partidos de esos años.'));
}

// ---------- Videos y Momento Granate ----------
export const videos = (l, ancho) => el('div', { class: ancho ? 'videos ancho' : 'videos' }, l.map((v) => { const p = v[4] && P.find((x) => x.id === v[4]), t = p ? `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}` : v[7] || v[1].replace(/\s*\|?\s*MOMENTO GRANATE( TV)?\s*-?/gi, ' ').trim();
  const s = [p ? `${dia(p.f)} · ${p.T.n}` : v[5] ? `Temporada ${v[5]}${v[6] ? `, programa ${v[6]}` : ''}` : v[2] === 'programa' ? 'Programa' : v[2] === 'zona mixta' ? 'Zona mixta' : 'Transmisión', v[3] && (v[3] >= 60 ? `${Math.floor(v[3] / 60)} h ${v[3] % 60} min` : `${v[3]} min`)].filter(Boolean).join(' · ');
  const m = el('div', { class: 'pantalla' }), ver = el('button', { type: 'button', 'aria-label': `Ver ${t}`, onclick: () => poner(m, cuadroVideo(v[0], t)) }, el('img', { src: `https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg`, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }), el('span', { class: 'play' })); m.append(ver);
  return el('article', { class: 'video' }, m, el('div', { class: 'nom' }, p ? enlace(`#p/${p.id}`, t) : t), el('div', { class: 'sub' }, s)); }));
const cuadroVideo = (id, t, lista2) => el('iframe', { src: lista2 ? `https://www.youtube-nocookie.com/embed/videoseries?list=${lista2}` : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, title: t, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin', loading: 'lazy' });
const CANALES = [['Momento Granate', 'UCUtMxevjOKrHWaWqk7bj_Aw', '@momentogranate'], ['Fortaleza Granate', 'UCwGYCGUd1Xb5yt3MZqIr2VA', '@FGranaTV'], ['Sintonía Granate', 'UC704TSnWMwuMrZgenkEXRBQ', '@SintoniaGranate'], ['Lanús 2000', 'UCzPBSBlmsmauCI6u9DGMIWA', '@lanus2000tv'], ['Grana Deportivo', 'UCKZp0Mk2NzcygpTrK5ajTPA', '@Granadeportiv']];
const ultimos = (c) => el('div', { class: 'pantalla' }, cuadroVideo('', `Últimos videos de ${c[0]}`, 'UU' + c[1].slice(2)));
export function mg(raiz) {
  const de = (t) => D.videos.filter((v) => v[2] === t), inv = de('programa').filter((v) => v[7]), g = [...agrupar(inv.flatMap((v) => v[8].map((id) => [id, v])), (x) => x[0])].map(([id, l]) => ({ j: D.J.find((x) => x.id === id), v: l[0][1] })).filter((x) => x.j);
  const e = estado('mgn', { n: 24 }), caja = el('div');
  const T = { inicio: () => [sec('Lo último del canal', ultimos(CANALES[0]), enlace('https://www.youtube.com/@momentogranate?sub_confirmation=1', 'Suscribite en YouTube', 'boton')), sec('Pasaron por Momento Granate', el('div', { class: 'caras' }, g.map(({ j }) => el('a', { href: `#j/${j.id}` }, j.foto ? imagen(j) : el('span', { class: 'letra' }, j.n[0]), el('span', {}, j.n))))), sec('Últimas transmisiones', videos(de('transmision').slice(0, 4)))],
    programas: () => videos(de('programa'), true), entrevistas: () => videos(inv, true),
    transmisiones: () => { const l = de('transmision'), b = balance([...new Set(l.map((v) => v[4]).filter(Boolean))].map((id) => P.find((p) => p.id === id)).filter((p) => p.T.oficial)); const pintar = () => poner(caja, el('p', {}, `Así le fue a Lanús en los ${b.pj} partidos oficiales transmitidos por el canal:`), resumen(b), videos(l.slice(0, e.n), true), mas(l.length - e.n, () => { e.n += 48; pintar(); })); pintar(); return caja; } };
  poner(raiz, el('div', { class: 'afiche sin mg' }, el('img', { src: 'logo-nombre.png', alt: 'Momento Granate', width: 130 }), el('p', {}, 'Transmisiones, programas y entrevistas del mundo Lanús')), pestanas('mg', [['inicio', 'Inicio'], ['transmisiones', 'Transmisiones'], ['programas', 'Programas'], ['entrevistas', 'Entrevistas']], (v) => T[v]()));
}

// ---------- Noticias y redes ----------
const URL_NOTICIAS = 'https://raw.githubusercontent.com/MomentoGranate/momentogranate.github.io/noticias/noticias.json';
let notas = null;
export async function traerNoticias() {
  if (notas) return notas; const c = await caches.open('mg-datos').catch(() => null);
  try { const r = await fetch(URL_NOTICIAS, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); const t = await r.text(); notas = JSON.parse(t).notas; c?.put('noticias.json', new Response(t)); return notas; } catch { const g = await c?.match('noticias.json'); return g ? (await g.json()).notas : []; }
}
const cuando = (f) => { const h = (Date.now() - new Date(f)) / 36e5; return h < 1 ? 'recién' : h < 24 ? `hace ${Math.floor(h)} h` : h < 48 ? 'ayer' : new Date(f).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' }); };
export const listaNoticias = (l) => el('ul', { class: 'noticias' }, l.map((n) => el('li', {}, el('a', { href: n.u, target: '_blank', rel: 'noopener noreferrer' }, el('span', { class: 'medio' }, n.m, el('small', {}, cuando(n.f))), el('b', {}, n.t)))));
const REDES = [['Medios partidarios', [['Fortaleza Granate', 'https://www.fortalezagranate.com.ar/', 'Sitio web'], ['Fortaleza Granate', 'https://www.youtube.com/@FGranaTV', 'YouTube'], ['Grana Deportivo', 'https://x.com/GranaDeportivo', 'X'], ['Sintonía Granate', 'https://x.com/SintoniaGranate', 'X'], ['Sentimiento Granate', 'https://x.com/SentGranate', 'X'], ['Lanús 2000', 'https://www.youtube.com/@lanus2000tv', 'YouTube']]], ['Periodistas', [['César Luis Merlo', 'https://x.com/CLMerlo', 'X'], ['Germán García Grova', 'https://x.com/GerGarciaGrova', 'X']]]];
export function noticias(raiz) {
  const caja = el('div', {}, el('p', { class: 'chica' }, 'Buscando noticias…')), e = estado('noticias', { m: '' });
  const T = { notas: () => { traerNoticias().then((l) => { const ms = [...new Set(l.map((n) => n.m))]; const pintar = () => poner(caja, ms.length > 1 && lista('Medio', [['', 'Todos'], ...ms.map((m) => [m, m])], e.m, (v) => { e.m = v; pintar(); }), l.length ? listaNoticias(l.filter((n) => !e.m || n.m === e.m)) : nada('Todavía no hay noticias guardadas. Hace falta señal.'), el('p', { class: 'chica' }, 'Cada título lleva a la nota original.')); pintar(); }); return caja; },
    videos: () => CANALES.map((c) => sec(c[0], ultimos(c), enlace(`https://www.youtube.com/${c[2]}`, 'Ver el canal', 'ver'))),
    redes: () => [REDES.map(([t, l]) => sec(t, el('ul', { class: 'lista' }, l.map(([n, u, r]) => el('li', {}, el('a', { href: u, target: '_blank', rel: 'noopener noreferrer', class: 'puesto simple' }, el('div', { class: 'nom' }, n), el('div', { class: 'sub' }, r))))))), el('p', { class: 'chica' }, 'X e Instagram no permiten mostrar sus publicaciones dentro de otra app: cada botón abre la cuenta.')] };
  poner(raiz, cab('Noticias', 'Lo que se dice de Lanús'), pestanas('noti', [['notas', 'Notas'], ['videos', 'Videos'], ['redes', 'Redes']], (v) => T[v]()));
}

// ---------- Figuritas ----------
export const cifrasDe = (j) => { const t = j.t; return [[t[C.pj], 'partidos'], j.arquero ? [t[C.vi], 'invictas'] : [t[C.g], 'goles'], j.arquero ? [t[C.gc], 'recibidos'] : [t[C.a], 'asistencias'], [t[C.gan], 'triunfos']]; };
export const compartirFigurita = (j) => compartirBoton('Compartir figurita', () => figuritaImg(j, cifrasDe(j), [j.puesto || j.pos, etapa(j)].filter(Boolean).join(' · ')), `figurita-${j.id}`);
const figu = (j) => { const c = el('button', { type: 'button', class: `figu ${j.foto === 2 ? 'recorte' : ''}`, 'aria-label': `Figurita de ${j.n}`, onclick: () => c.classList.toggle('vuelta') }, el('span', { class: 'cara-a' }, el('img', { src: `medios/j/${j.id}.webp`, alt: '', loading: 'lazy' }), j.pl?.num && el('i', {}, j.pl.num), el('b', { class: 'tit' }, j.n)), el('span', { class: 'cara-b' }, el('b', { class: 'tit' }, j.n), el('small', {}, [j.puesto || j.pos, etapa(j)].filter(Boolean).join(' · ')), cifrasDe(j).map(([n, t]) => el('span', {}, el('b', {}, miles(n)), t)))); return el('div', { class: 'sobre' }, c, enlace(`#j/${j.id}`, 'Ver ficha', 'ver')); };
export function figuritas(raiz) {
  const con = D.J.filter((j) => j.foto && j.t[C.pj]), e = estado('figus', { g: 'plantel', n: 24 }), caja = el('div'), tit = D.T.filter((t) => t.titulo === 'principal').sort((a, b) => b.anio - a.anio);
  const pintar = () => { const l = e.g === 'plantel' ? con.filter((j) => j.pl?.sit === 'plantel') : e.g === 'partidos' ? con : e.g === 'goles' ? con.filter((j) => j.t[C.g] && !j.arquero) : con.filter((j) => j.of.some((f) => D.T[f[0]].id === e.g && f[C.pj + 1])); l.sort((a, b) => (e.g === 'goles' ? b.t[C.g] - a.t[C.g] : b.t[C.pj] - a.t[C.pj]));
    poner(caja, lista('Álbum', [['plantel', 'Plantel actual'], ['partidos', 'Los que más jugaron'], ['goles', 'Goleadores históricos'], { grupo: 'Campeones', opciones: tit.map((t) => [t.id, `${t.n} ${t.anio}`]) }], e.g, (v) => { e.g = v; e.n = 24; if (v.length > 8) papelitos(); pintar(); }), el('p', { class: 'chica' }, `${plural(l.length, 'figurita', 'figuritas')}. Tocá una para darla vuelta.`), el('div', { class: 'album' }, l.slice(0, e.n).map(figu)), mas(l.length - e.n, () => { e.n += 36; pintar(); })); };
  poner(raiz, cab('Figuritas', 'El álbum granate'), caja); pintar();
}
