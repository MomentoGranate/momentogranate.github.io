// Pantallas de comparación, previa, transmisión, historia, noticias y Momento Granate.
import { loQueCobra, segunPrimero, vueltas } from './momentos.js';
import { dosAnios } from './temporadas.js';
import { disponibles, verDisponibles } from './diapartido.js';
import { el, poner, norm, miles, dec, dia, plural, signo, apellido, botones, icono, lista, mini, imagen, escudoLanus, delDia, papelitos } from './util.js';
import { D, C, P, era, oficiales, sumar, etapa, balance, racha, RACHAS, golesDe, jugadoresEn, agrupar, edadEn, primeros } from './datos.js';
import { cab, sec, nada, enlace, ultimos, listaVerdugos, chip, cifra, dato, barra, resumen, fila, filas, listado, ranking, deJug, pestanas, estado, marcador, equipos, saldo, porCancha, extremos, actual, mas } from './vistas.js';
import { cuentaAtras, numeroVivo, avisoVivo } from './envivo.js';
import { otros, traerOtros, hayOtros, tecnicoDe, balanceM, jugadorPorRival, pieM, LANUS, ALCANCE } from './otros.js';
import { placa, figurita as figuritaImg, enviar } from './compartir.js';
import { mesNoticias } from './meses.js';
import { filtrar, plegar } from './piezas.js';
import { comoLlega, contraRival } from './temporada27.js';
import { porFecha } from './efemerides.js';
import { telon, cruce, frasesDe } from './portadas.js';
import { publicaciones, listaPosteos, propios } from './publicaciones.js';

export const hoyISO = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
export const compartirBoton = (texto, hacer, nombre) => el('button', { class: 'boton', type: 'button', onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { await enviar(await hacer(), nombre); } finally { b.disabled = false; } } }, texto);

// ---------- Afiche: la cabecera con foto de cada pantalla ----------
export const afiche = (ent, ...h) => { const foto = !!ent?.foto, atras = foto ? null : telon(ent); return el('div', { class: `afiche ${foto ? 'con-foto' : ''} ${ent?.foto === 2 ? 'recorte' : ''} ${atras ? 'con-telon' : ''}` }, foto && el('div', { class: 'retrato' }, imagen(ent)), atras, el('div', { class: 'texto' }, h)); };

// ---------- Datos de color: todos salen de los partidos cargados ----------
let guardados = null, deQuien = null, deEra = null;
export function curiosidades() {
  if (guardados && deQuien === D && deEra === era) return guardados;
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
    if (por?.[1] >= 6) pon(`${por[0].n} fue la víctima preferida de ${x.n}: le hizo ${por[1]} goles en ${ap.filter((p) => p.R === por[0]).length} partidos con la camiseta de Lanús.`, `#j/${x.id}`, x);
    if (!x.arquero && x.t[C.pj] >= 120 && !x.t[C.g]) pon(`${x.n} jugó ${x.t[C.pj]} partidos en Lanús y nunca hizo un gol.`, `#j/${x.id}`, x);
    if (x.arquero && x.t[C.g]) pon(`${x.n} era arquero y convirtió ${plural(x.t[C.g], 'gol', 'goles')} en Lanús.`, `#j/${x.id}`, x);
    if (golesDe(ap[0], x.i)) pon(`${x.n} debutó en Lanús con gol: fue ante ${ap[0].R.n}, el ${dia(ap[0].f)}.`, `#j/${x.id}`, x);
    if (x.t[C.pj] >= 80 && x.t[C.gan] / x.t[C.pj] >= 0.52) pon(`Con ${x.n} en cancha, Lanús ganó ${x.t[C.gan]} de ${x.t[C.pj]} partidos.`, `#j/${x.id}`, x);
    if (x.t[C.pen] >= 10) pon(`${x.n} hizo ${x.t[C.pen]} goles de penal en Lanús.`, `#j/${x.id}`, x);
  }
  if (j.length) { const m = [...agrupar(j, (p) => `${Math.max(p.gl, p.gr)}-${Math.min(p.gl, p.gr)}`)].sort((a, b) => b[1].length - a[1].length); pon(`El resultado más repetido en la historia de Lanús es el ${m[0][0]}: se dio ${miles(m[0][1].length)} veces.`, '#partidos'); }
  for (const p of j) if (p.gl >= 7) pon(`El ${dia(p.f)} Lanús le hizo ${p.gl} goles a ${p.R.n}: fue ${p.gl}-${p.gr}.`, `#p/${p.id}`, p.R);
  deQuien = D; deEra = era; return (guardados = r);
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
  poner(raiz, cab('Datos de color', 'Listos para contar o compartir'), porFecha(), sec('Todos los datos', el('div', { class: 'buscar chico' }, b), caja)); pintar();
}

// ---------- Cerca de un récord ----------
export function hitosDe(tope = 99) {
  const r = [], prox = (v, paso) => Math.floor(v / paso) * paso + paso;
  const act = D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null).map((p) => D.J[p.j]);
  const deG = D.J.filter((x) => !x.arquero);
  for (const x of act) {
    const pj = x.t[C.pj], g = x.t[C.g], m = prox(pj, pj < 100 ? 25 : 50);
    if (pj && m - pj <= 10) r.push({ e: x, falta: m - pj, u: m - pj === 1 ? 'partido' : 'partidos', t: `llegar a ${m} partidos`, s: `Tiene ${pj}`, l: 'pj' });
    if (pj >= 60) { const ar = D.J.filter((y) => y.t[C.pj] > pj && y !== x).sort((a, b) => a.t[C.pj] - b.t[C.pj])[0]; if (ar && ar.t[C.pj] - pj < 12) r.push({ e: x, falta: ar.t[C.pj] - pj + 1, u: 'partidos', t: `pasar a ${ar.n}`, s: `${pj} contra ${ar.t[C.pj]} partidos`, l: 'pj' }); }
    if (!x.arquero && g >= 7) { const mg = prox(g, 10); if (mg - g <= 3) r.push({ e: x, falta: mg - g, u: mg - g === 1 ? 'gol' : 'goles', t: `llegar a ${mg} goles`, s: `Tiene ${g}`, l: 'g' }); const ar = deG.filter((y) => y.t[C.g] > g).sort((a, b) => a.t[C.g] - b.t[C.g])[0]; if (g >= 15 && ar && ar.t[C.g] - g < 5) r.push({ e: x, falta: ar.t[C.g] - g + 1, u: 'goles', t: `pasar a ${ar.n} entre los goleadores`, s: `${g} contra ${ar.t[C.g]} goles`, l: 'g' }); }
    if (x.arquero && x.t[C.vi] >= 7) { const mv = prox(x.t[C.vi], 10); if (mv - x.t[C.vi] <= 4) r.push({ e: x, falta: mv - x.t[C.vi], u: 'vallas', t: `llegar a ${mv} vallas invictas`, s: `Tiene ${x.t[C.vi]}`, l: 'vi' }); }
  }
  const dt = oficiales().at(-1).DT; if (dt) { const n = dt.ps.filter((p) => p.T.oficial).length, m = prox(n, n < 100 ? 25 : 50); if (m - n <= 15) r.push({ e: dt, falta: m - n, u: 'partidos', t: `dirigir ${m} partidos`, s: `Tiene ${n}` }); const b = balance(dt.ps.filter((p) => p.T.oficial)), mt = prox(b.g, 10); if (mt - b.g <= 5) r.push({ e: dt, falta: mt - b.g, u: 'triunfos', t: `llegar a ${mt} triunfos`, s: `Tiene ${b.g}` }); }
  return r.sort((a, b) => a.falta - b.falta).slice(0, tope);
}
// Al tocarlo se abre la lista de ese récord, en el puesto del jugador. El técnico va a su ficha.
export const verHito = (x) => (x.l ? `#lugar/${x.l}~${x.e.id}` : `#${x.e.k}/${x.e.id}`);
export const filaHito = (x) => el('li', {}, el('a', { href: verHito(x), class: 'hito' }, mini(x.e), el('div', {}, el('div', { class: 'nom' }, x.e.n), el('div', { class: 'sub' }, `Para ${x.t}. ${x.s}.`)), el('div', { class: 'n' }, x.falta, el('small', {}, x.u))));
export function hitos(raiz) {
  const b = balance(oficiales()), prox = (v, p) => Math.floor(v / p) * p + p, eq = [['triunfos', b.g, prox(b.g, 100)], ['goles a favor', b.gf, prox(b.gf, 100)], ['partidos', b.pj, prox(b.pj, 100)]];
  poner(raiz, cab('Cerca de un récord', 'Tocá uno para ver la lista completa'), el('ul', { class: 'lista' }, hitosDe().map(filaHito)), sec('Lanús en la historia', el('div', { class: 'cifras' }, eq.map(([t, v, m]) => cifra(m - v, `${t} para llegar a ${miles(m)}`)))), el('p', { class: 'chica' }, 'Son los jugadores que figuran en el plantel. Si alguno se va, el dato deja de valer.'));
}

// ---------- Mano a mano ----------
const buscador = (rotulo, lista2, actual, elegir) => {
  const c = el('div', { class: 'elegir' }), op = el('ul', { class: 'opciones', hidden: true }), i = el('input', { type: 'search', placeholder: rotulo, 'aria-label': rotulo, autocomplete: 'off', spellcheck: 'false' }); i.value = actual?.n ?? '';
  const ver = () => { const q = norm(i.value).split(/\s+/).filter(Boolean), l = lista2.filter((x) => q.every((p) => (x.b ?? norm(x.n)).includes(p))).slice(0, 7); poner(op, l.map((x) => el('li', {}, el('button', { type: 'button', onclick: () => { op.hidden = true; elegir(x); } }, x.k && mini(x), el('span', {}, x.n), x.sub && el('small', {}, x.sub))))); op.hidden = !l.length; };
  i.addEventListener('focus', () => { i.select(); if (i.value) { i.value = ''; } ver(); }); i.addEventListener('input', ver); i.addEventListener('blur', () => setTimeout(() => { op.hidden = true; if (actual && !i.value) i.value = actual.n; }, 220));
  c.append(i, op); return c;
};
const frente = (filas2) => el('div', { class: 'frente' }, filas2.filter(Boolean).map(([t, a, b, modo, fmt = miles]) => { const m = Math.max(Math.abs(a), Math.abs(b)) || 1, g = a === b || modo === 0 ? 0 : (a > b) === (modo !== -1) ? 1 : 2; return el('div', { class: 'renglon' }, el('b', { class: g === 1 && 'gana' }, fmt(a)), el('span', {}, t), el('b', { class: g === 2 && 'gana' }, fmt(b)), el('div', { class: 'par' }, el('i', { class: g === 1 && 'gana', estilo: { '--v': Math.abs(a) / m } }), el('i', { class: g === 2 && 'gana', estilo: { '--v': Math.abs(b) / m } }))); }));
const cara = (x, sub) => el('a', { href: x.h ?? `#${x.k}/${x.id}`, class: `cara ${['r', 'lanus', 'x'].includes(x.k) ? 'club' : ''}` }, x.k === 'lanus' ? escudoLanus() : x.foto ? imagen(x, x.foto === 2 ? 'recorte' : '') : (x.k === 'j' && x.ap) || (x.k === 'dt' && x.ps) ? telon(x) ?? el('span', { class: 'letra' }, x.n.slice(0, 1)) : el('span', { class: 'letra' }, x.t === undefined && /^\d/.test(x.id) ? x.id : x.n.slice(0, 1)), el('b', { class: 'tit' }, x.n), el('small', {}, sub));
const pct = (v) => dec(v, 0) + '%', dos = (v) => dec(v);
const MODOS = { jj: 'Jugadores', dd: 'Técnicos', jr: 'Jugador vs. equipo', dr: 'Técnico vs. equipo', tt: 'Temporadas', rr: 'Rivales' };
const numeros = (b) => [barra(b), el('div', { class: 'cifras' }, cifra(b.pj, 'partidos'), cifra(b.g, 'ganados'), cifra(signo(b.g - b.p), 'saldo'), cifra(pct(b.ef), 'de los puntos'))];
// Partidos de un técnico en cualquier club. Los de Lanús llevan a su ficha.
const filaM = (m) => { const l = m.casa ? [[m.club, m.gl], [m.riv, m.gr]] : [[m.riv, m.gr], [m.club, m.gl]], esc = (c) => (c === LANUS || c.k === 'lanus' ? el('span', { class: 'mini esc' }, escudoLanus()) : c.k === 'r' ? mini(c) : el('span', { class: 'mini esc' }, c.n[0])), h = [chip(m.res), el('div', {}, el('div', { class: 'cruce' }, l.map(([c, n]) => [esc(c), el('span', {}, c.n), el('b', {}, n ?? 's/d')])), el('div', { class: 'sub' }, [pieM(m), m.el && `DT rival: ${m.el.n}`].filter(Boolean).join(' · ')))]; return el('li', {}, m.p ? el('a', { href: `#p/${m.p.id}`, class: 'partido' }, h) : el('div', { class: 'partido' }, h)); };
export const listaM = (ms, tope = 10) => { const caja = el('div'), o = [...ms].reverse(); let n = tope; const pintar = () => poner(caja, el('ul', { class: 'lista' }, o.slice(0, n).map(filaM)), mas(o.length - n, () => { n += 50; pintar(); })); pintar(); return caja; };
const tablaM = (titulo, filas2, goles) => el('div', { class: 'marco' }, el('table', { class: 'cuadro' }, el('thead', {}, el('tr', {}, [titulo, 'PJ', goles && 'Gol', 'G', 'E', 'P', '±', '%'].filter(Boolean).map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, filas2.map(([n, b]) => el('tr', {}, el('td', {}, n), [b.pj, ...(goles ? [b.goles] : []), b.g, b.e, b.p].map((v) => el('td', { class: !v && 'cero' }, miles(v))), saldo(b.g - b.p), el('td', {}, dec(b.ef, 0)))))));
const porClub = (ms) => tablaM('Dirigiendo a', [...agrupar(ms, (m) => m.club)].map(([c, l]) => [c.n, balanceM(l)]).sort((a, b) => b[1].pj - a[1].pj));
const juntar = (l) => { const b = { pj: 0, goles: 0, g: 0, e: 0, p: 0 }; for (const y of l) for (const k in b) b[k] += y[k]; b.ef = b.pj ? ((3 * b.g + b.e) / (3 * b.pj)) * 100 : 0; return b; };
const aclarar = () => el('p', { class: 'chica' }, hayOtros() ? [ALCANCE, ' En las copas de Europa, el marcador de los definidos por penales suma los penales.'] : 'Sin señal: por ahora se ven solo los números en Lanús.');
export function duelo(raiz, resto) {
  let [modo, ida, idb] = (resto ?? '').split('|'); if (!MODOS[modo]) modo = 'jj';
  const afuera = ['dd', 'dr', 'jr'].includes(modo), e = estado('duelo', { alc: 'todo' });
  if (afuera && !hayOtros() && raiz.dataset.probado !== '1') { raiz.dataset.probado = '1'; poner(raiz, cab('Mano a mano'), el('p', { class: 'nada' }, 'Buscando los números de otros clubes…')); traerOtros().then(() => duelo(raiz, resto)); return; }
  const of = (x) => x.ps.filter((p) => p.T.oficial), js = [...D.J].filter((x) => x.t[C.pj] > 0).sort((a, b) => b.t[C.pj] - a.t[C.pj]); for (const x of js) x.sub = etapa(x);
  const orden = (l) => l.filter((x) => of(x).length).sort((a, b) => of(b).length - of(a).length), anios = [...agrupar(oficiales(), (p) => p.T.anio)].map(([a, ps]) => ({ n: `Temporada ${a}`, id: String(a), ps, h: `#temporada/${a}` })).reverse();
  const enEra = (m) => (m.p ? m.p.T.oficial : era !== 'amat'), dts = afuera && modo[0] === 'd' ? otros().dts.filter((d) => d.ms.some(enEra)) : []; for (const d of dts) d.sub = plural(d.ms.length, 'partido', 'partidos');
  const L = { j: js, d: dts, r: orden(D.R), t: anios }, la = L[modo[0]]; let lb = L[modo[1]];
  const px = proximo(), dtProx = px && D.dt27.find((t) => (px.R ? t[0] === px.R.id : t[1] === px.n))?.[2];
  const DEF = { jj: ['jose-sand', 'lautaro-acosta'], dd: ['mauricio-pellegrino', dts.find((d) => d.n === dtProx)?.id ?? 'ramon-cabrero'], jr: ['jose-sand', 'banfield'], dr: ['mauricio-pellegrino', px?.R?.id ?? 'river-plate'], tt: ['2026', '2025'], rr: ['river-plate', 'boca-juniors'] }[modo];
  const A = la.find((x) => x.id === ida) ?? la.find((x) => x.id === DEF[0]) ?? la[0], va = (m, a, b) => { location.hash = `#duelo/${m}|${a}|${b}`; };
  const selector = el('div', { class: 'pestanas', role: 'group', 'aria-label': 'Comparar' }, Object.entries(MODOS).map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === modo), onclick: () => { location.hash = `#duelo/${k}`; } }, t)));
  // En "contra equipo" se suman los rivales que solo enfrentó en otros clubes.
  const jr = modo === 'jr' && A ? jugadorPorRival(A) : [], suyos = modo === 'dr' && A ? A.ms.filter(enEra) : [];
  if (modo[1] === 'r' && modo !== 'rr' && A) lb = [...new Set([...(modo === 'dr' ? suyos : jr).map((y) => y.riv), ...lb])];
  const B = lb.find((x) => x.id === idb) ?? lb.find((x) => x.id === DEF[1]) ?? lb.find((x) => x !== A);
  if (!A || !B) { poner(raiz, cab('Mano a mano'), selector, nada('No hay datos para comparar en esta época.')); return; }
  const cuerpo = el('div');
  const alcance = (hay) => hay && botones('Dónde', [['todo', 'Toda la carrera'], ['lanus', 'En Lanús'], ['otros', 'Otros clubes']], e.alc, (v) => { e.alc = v; pintar(); }), pasa = (c) => e.alc === 'todo' || (e.alc === 'lanus') === (c === LANUS);
  const pintar = () => {
  if (modo === 'jj') { const a = A.t, b = B.t, q = (x, k) => x[C[k]], z = (x, k) => (q(x, 'pj') ? q(x, k) / q(x, 'pj') : 0), arq = A.arquero && B.arquero;
    const ti = (x) => D.T.filter((t) => t.titulo === 'principal' && x.of.some((f) => f[0] === t.i && f[C.pj + 1] > 0)).length;
    const jun = P.filter((p) => p.T.oficial && [A, B].every((x) => p.ap.some((y) => y[0] === x.i && y[1] !== 2)));
    poner(cuerpo, frente([['Partidos', q(a, 'pj'), q(b, 'pj')], ['De titular', q(a, 'tit'), q(b, 'tit')], !arq && ['Goles', q(a, 'g'), q(b, 'g')], !arq && ['Goles por partido', z(a, 'g'), z(b, 'g'), 1, dos], !arq && ['Asistencias', q(a, 'a'), q(b, 'a')], arq && ['Vallas invictas', q(a, 'vi'), q(b, 'vi')], arq && ['Goles recibidos por partido', z(a, 'gc'), z(b, 'gc'), -1, dos], ['Triunfos', q(a, 'gan'), q(b, 'gan')], ['% de triunfos', z(a, 'gan') * 100, z(b, 'gan') * 100, 1, pct], ['Títulos', ti(A), ti(B)], ['Amarillas', q(a, 'ta'), q(b, 'ta'), -1], ['Rojas', q(a, 'tr'), q(b, 'tr'), -1]]),
      sec('Juntos en Lanús', jun.length ? [resumen(balance(jun)), filas([jun.at(-1)])] : nada('Nunca jugaron juntos un partido oficial.'))); }
  else if (modo === 'jr') {
    const hay = jr.some((y) => y.club !== LANUS), l = jr.filter((y) => pasa(y.club)), cr = l.filter((y) => y.riv === B), t = juntar(cr), tt = juntar(l), g = !A.arquero;
    const ps = e.alc === 'otros' ? [] : A.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial && p.R === B).map((y) => y[0]);
    const por = [...agrupar(l, (y) => y.riv)].map(([r, y]) => ({ r, b: juntar(y) })).filter((y) => !g || y.b.goles).sort((a, b) => (g ? b.b.goles - a.b.goles || a.b.pj - b.b.pj : b.b.pj - a.b.pj));
    poner(cuerpo, alcance(hay), t.pj ? [barra(t), el('div', { class: 'cifras' }, cifra(t.pj, 'partidos'), g ? cifra(t.goles, 'goles') : e.alc === 'lanus' && cifra(ps.filter((p) => p.gr === 0).length, 'sin recibir goles'), cifra(pct(t.ef), 'de los puntos')), cr.length > 1 || cr[0].club !== LANUS ? sec('Con cada camiseta', tablaM('Jugando para', cr.sort((a, b) => b.z - a.z).map((y) => [`${y.club.n} (${y.a === y.z ? y.a : `${y.a} a ${y.z}`})`, { ...juntar([y]) }]), g)) : null, el('p', { class: 'chica' }, `Contra todos los rivales sacó el ${pct(tt.ef)} de los puntos en ${plural(tt.pj, 'partido', 'partidos')}.`)] : nada(`${A.n} no tiene partidos cargados contra ${B.n}${e.alc === 'todo' ? '' : ' con ese filtro'}.`),
      ps.length > 0 && sec(hay ? 'Los partidos con Lanús' : 'Los partidos', listado(ps, (p) => { const n = golesDe(p, A.i); return n ? plural(n, 'gol', 'goles') : null; })),
      sec(g ? 'A quiénes les hizo más goles' : 'Contra todos los equipos', ranking(por.map((y) => ({ n: y.r.n, e: y.r, h: `#duelo/jr|${A.id}|${y.r.id}`, v: g ? y.b.goles : y.b.pj, u: g ? 'goles' : 'PJ', s: `${plural(y.b.pj, 'partido', 'partidos')}: ${y.b.g}G ${y.b.e}E ${y.b.p}P`, yo: y.r === B })))), hay && aclarar()); }
  else if (modo === 'dr') {
    const hay = suyos.some((m) => m.club !== LANUS), en = suyos.some((m) => m.club === LANUS), l = hay && en ? suyos.filter((m) => pasa(m.club)) : suyos, ms = l.filter((m) => m.riv === B), t = balanceM(ms), tt = balanceM(l);
    poner(cuerpo, alcance(hay && en), ms.length ? [numeros(t), porClub(ms), el('p', { class: 'chica' }, `Contra todos los rivales sacó el ${pct(tt.ef)} de los puntos en ${plural(tt.pj, 'partido', 'partidos')}.`), sec('Los partidos', listaM(ms))] : nada(`${A.n} no tiene partidos cargados contra ${B.n}${hay && en && e.alc !== 'todo' ? ' con ese filtro' : ''}.`),
      sec('Contra todos los equipos', ranking([...agrupar(l, (m) => m.riv)].map(([r, y]) => ({ r, b: balanceM(y) })).sort((a, b) => b.b.pj - a.b.pj).map((y) => ({ n: y.r.n, e: y.r, h: `#duelo/dr|${A.id}|${y.r.id}`, v: y.b.pj, u: 'PJ', s: `${y.b.g}G ${y.b.e}E ${y.b.p}P · ${pct(y.b.ef)} de los puntos`, yo: y.r === B })))), hay && aclarar()); }
  else if (modo === 'dd') {
    const ma = A.ms.filter(enEra), mb = B.ms.filter(enEra), en = (l) => l.some((m) => m.club === LANUS), amb = en(ma) && en(mb), alc = amb && e.alc !== 'otros' ? e.alc : 'todo', a = balanceM(alc === 'lanus' ? ma.filter((m) => m.club === LANUS) : ma), b = balanceM(alc === 'lanus' ? mb.filter((m) => m.club === LANUS) : mb), cruces = ma.filter((m) => m.el === B), h = balanceM(cruces);
    const mejor = (l) => { let k = 0, r = 0; for (const m of l) { k = m.res === 'P' ? 0 : k + 1; r = Math.max(r, k); } return r; }, clubes = (l) => [...agrupar(l, (m) => m.club)].sort((p, q) => q[1].length - p[1].length).slice(0, 6).map(([c]) => c.n).join(', ');
    poner(cuerpo, sec('Cara a cara', cruces.length ? [el('div', { class: 'cifras cara-a-cara' }, cifra(h.g, `ganó ${A.n}`), cifra(h.e, 'empates'), cifra(h.p, `ganó ${B.n}`), cifra(signo(h.g - h.p), `saldo de ${A.n}`)), listaM(cruces, 5)] : nada('No hay partidos cargados entre los dos.')),
      sec('Los números de cada uno', amb && botones('Dónde', [['todo', 'Toda la carrera'], ['lanus', 'En Lanús']], alc, (v) => { e.alc = v; pintar(); }), frente([['Partidos', a.pj, b.pj, 0], ['Triunfos', a.g, b.g], ['Empates', a.e, b.e, 0], ['Derrotas', a.p, b.p, -1], ['Saldo', a.g - a.p, b.g - b.p, 1, signo], ['% de los puntos', a.ef, b.ef, 1, pct], ['Mejor racha sin perder', mejor(alc === 'lanus' ? ma.filter((m) => m.club === LANUS) : ma), mejor(alc === 'lanus' ? mb.filter((m) => m.club === LANUS) : mb)]]), el('p', { class: 'chica' }, `${A.n}: ${clubes(ma)}. ${B.n}: ${clubes(mb)}.`)),
      sec(`${A.n} contra cada técnico`, ranking([...agrupar(ma.filter((m) => m.el), (m) => m.el)].map(([d, y]) => ({ d, b: balanceM(y) })).sort((p, q) => q.b.pj - p.b.pj || q.b.ef - p.b.ef).map((y) => ({ n: y.d.n, e: y.d, h: `#duelo/dd|${A.id}|${y.d.id}`, v: y.b.pj, u: 'PJ', s: `${y.b.g}G ${y.b.e}E ${y.b.p}P`, yo: y.d === B })))), aclarar()); }
  else { const armar = (pa, pb) => { const a = balance(pa), b = balance(pb), pp = (x, k) => (x.pj ? x[k] / x.pj : 0), rv = modo === 'rr', ti = (x) => new Set(x.filter((p) => p.T.titulo === 'principal').map((p) => p.T.id)).size, sp = (x) => racha(x, (p) => p.res !== 'P').mejor.length;
    return frente([['Partidos', a.pj, b.pj, 0], ['Triunfos', a.g, b.g], ['Empates', a.e, b.e, 0], ['Derrotas', a.p, b.p, -1], ['Saldo', a.g - a.p, b.g - b.p, 1, signo], ['Diferencia de gol', a.dg, b.dg, 1, signo], ['% de los puntos', a.ef, b.ef, 1, pct], ['Goles a favor por partido', pp(a, 'gf'), pp(b, 'gf'), 1, dos], ['Goles en contra por partido', pp(a, 'gc'), pp(b, 'gc'), -1, dos], !rv && ['Vallas invictas', ceros(pa), ceros(pb)], !rv && pa.length === of(A).length && pb.length === of(B).length && ['Torneos ganados', ti(pa), ti(pb)], ['Mejor racha sin perder', sp(pa), sp(pb)]]); }, ceros = (l) => l.filter((p) => p.jugado && p.gr === 0).length;
    poner(cuerpo, modo === 'rr' ? [el('p', { class: 'chica' }, 'Cómo le fue a Lanús contra cada uno.'), armar(of(A), of(B))] : dosAnios(A, B, armar)); }
  };
  const s = (x) => (x.k === 'j' ? etapa(x) : x.ms ? plural(x.ms.filter(enEra).length, 'partido', 'partidos') : x.ps && of(x).length ? `${plural(of(x).length, 'partido', 'partidos')}${x.k === 'r' ? ' con Lanús' : ''}` : '');
  poner(raiz, cab('Mano a mano'), selector, el('div', { class: 'dupla' }, cara(A, s(A)), el('span', { class: 'versus tit' }, 'vs'), cara(B, s(B))),
    el('div', { class: 'eleccion' }, buscador('Elegí el primero', la, A, (x) => va(modo, x.id, B.id)), buscador('Elegí el segundo', lb, B, (x) => va(modo, A.id, x.id))), cuerpo); pintar();
}

// Lo que suman los otros clubes a una previa: los dos técnicos y el plantel contra este rival.
export function sumaOtros(R, nombre, corto) {
  const caja = el('div'), t = D.dt27.find((y) => (R ? y[0] === R.id : y[1] === nombre));
  traerOtros().then(() => {
    const yo = tecnicoDe(oficiales().at(-1).DT.n), el2 = tecnicoDe(t?.[2]), r = [], veces = (b) => `${b.g} ${b.g === 1 ? 'triunfo' : 'triunfos'}, ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')}`, otroClub = (ms) => ms.some((m) => m.club !== LANUS);
    if (t?.[2]) {
      const c = el2 ? yo.ms.filter((m) => m.el === el2) : [], b = balanceM(c);
      r.push(c.length ? `${yo.n} y ${t[2]} se enfrentaron ${plural(b.pj, 'vez', 'veces')}: ${b.g} ganó ${yo.n}, ${plural(b.e, 'empate', 'empates')} y ${b.p} ganó ${t[2]}.` : `No hay partidos cargados entre ${yo.n} y ${t[2]}.`);
      const l = el2?.ms.filter((m) => m.riv === LANUS) ?? []; if (l.length) r.push(`${t[2]} dirigió ${plural(l.length, 'partido', 'partidos')} contra Lanús: ${veces(balanceM(l))}.`);
      const en = el2?.ms.filter((m) => m.club === LANUS) ?? []; if (en.length) r.push(`${t[2]} dirigió a Lanús en ${plural(en.length, 'partido', 'partidos')}.`);
    }
    const v = R ? yo.ms.filter((m) => m.riv === R) : []; if (otroClub(v)) r.push(`Contando toda su carrera, ${yo.n} enfrentó ${plural(v.length, 'vez', 'veces')} a ${R.n}: ${veces(balanceM(v))}.`);
    const js = R ? D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null).map((p) => ({ j: D.J[p.j], f: jugadorPorRival(D.J[p.j]).filter((y) => y.riv === R) })).map((y) => ({ ...y, o: y.f.filter((z) => z.club !== LANUS) })).filter((y) => y.o.length).map((y) => ({ ...y, b: juntar(y.o) })).sort((a, b) => b.b.goles - a.b.goles || b.b.pj - a.b.pj) : [];
    const textos = js.slice(0, corto ? 6 : 10).map(({ j, b, o }) => `${j.n} lo enfrentó ${plural(b.pj, 'vez', 'veces')} con ${o.map((z) => z.club.n).join(' y ')}${b.goles && !j.arquero ? ` y le hizo ${plural(b.goles, 'gol', 'goles')}` : ''}.`), exJ = corto ? el('ul', { class: 'aire corto' }, textos.map((t) => el('li', {}, t))) : frasesDe(textos);
    // La tarjeta de los dos técnicos: el cara a cara y los números de cada uno.
    const cr = el2 ? yo.ms.filter((m) => m.el === el2) : [], h = balanceM(cr), diez = (x) => balanceM(x.ms.slice(-10)).ef, otro = el2?.ms.filter((m) => m.riv === LANUS) ?? [], suyo = R ? yo.ms.filter((m) => m.riv === R) : [];
    const tarjetaDt = !corto && el2 && [el('div', { class: 'dupla' }, cara(yo, 'Lanús'), el('span', { class: 'versus tit' }, 'vs'), cara(!el2.foto && R?.foto ? { n: el2.n, k: 'r', id: R.id, foto: R.foto, h: `#duelo/dd|${yo.id}|${el2.id}` } : el2, t[1])), cr.length > 0 && el('div', { class: 'cifras cara-a-cara' }, cifra(h.g, `ganó ${yo.n}`), cifra(h.e, h.e === 1 ? 'empate' : 'empates'), cifra(h.p, `ganó ${el2.n}`)),
      frente([['Partidos en la base', yo.ms.length, el2.ms.length, 0], ['% de los puntos', balanceM(yo.ms).ef, balanceM(el2.ms).ef, 1, pct], ['% en sus últimos diez', diez(yo), diez(el2), 1, pct], suyo.length > 0 && otro.length > 0 && ['% contra el club que enfrenta', balanceM(suyo).ef, balanceM(otro).ef, 1, pct]]), cr.length > 0 && [el('h3', {}, cr.length > 1 ? 'La última vez que se cruzaron' : 'La única vez que se cruzaron'), listaM(cr.slice(-1), 1)]];
    poner(caja, r.length > 0 && sec(corto ? 'Los técnicos' : 'Duelo de técnicos', tarjetaDt, t && t[3] !== 'OK' && el('p', { class: 'duda' }, el('b', {}, `${t[3] === 'CONFIRMAR' ? 'Confirmar' : 'Verificar'}. `), `El técnico de ${t[1]}: ${t[4]}.`), corto ? el('ul', { class: 'aire' }, r.map((y) => el('li', {}, y))) : frasesDe(r), !corto && el('div', { class: 'acciones' }, el2 && enlace(`#duelo/dd|${yo.id}|${el2.id}`, 'Técnico contra técnico', 'boton'), R && enlace(`#duelo/dr|${yo.id}|${R.id}`, `${yo.n.split(' ').at(-1)} contra este rival`, 'boton claro'))),
      !r.length && t && el('p', { class: 'duda' }, el('b', {}, 'Completar. '), `Falta el técnico de ${t[1]}. ${t[4]}.`), js.length > 0 && sec('El plantel contra este rival en otros clubes', exJ), !corto && (r.length > 0 || js.length > 0) && aclarar());
  });
  return caja;
}

// ---------- Próximos partidos, previa y modo transmisión ----------
export const fixture = () => D.fixture.map(([f, t, i, r, n, c, e, h, a], k) => ({ k, f, t, i, R: r === null ? null : D.R[r], n, c, e, h, A: D.A[a] }));
export const proximo = () => fixture().find((x) => x.f && x.f >= hoyISO() && !P.some((p) => p.f === x.f && p.T.oficial)); // el que ya está cargado no es el próximo
const faltan = (f) => Math.round((Date.parse(f) - Date.parse(hoyISO())) / 864e5);
const equipoCruce = (R, n, propio) => el('div', { class: 'lado' }, propio ? escudoLanus('esc-g') : R?.foto ? imagen(R, 'esc-g') : el('span', { class: 'esc-g letra' }, n[0]), el('b', { class: 'tit' }, n));
export const cruceProximo = (x) => { const L = equipoCruce(null, 'Lanús', true), V = equipoCruce(x.R, x.n); return el('a', { href: `#previa/${x.k}`, class: 'proximo' }, x.c === 'V' ? V : L, x.f ? cuentaAtras(x.f, x.h) : el('div', { class: 'cuenta' }, el('b', {}, 'vs')), x.c === 'V' ? L : V, el('div', { class: 'cuando-es' }, el('b', {}, `${x.t} · ${x.i}`), el('span', {}, x.f ? (x.muestra ? 'Hora de ejemplo' : x.h ? `${dia(x.f)}, ${x.h} h` : `Domingo ${dia(x.f)}, día y hora a confirmar`) : 'Fecha y sede a confirmar'))); };
// Frases cortas para leer al aire, armadas con los números de la base.
export function frases(R, c) {
  const ps = R.ps.filter((p) => p.T.oficial), b = balance(ps), r = [], u = ps.at(-1), loc = ps.filter((p) => p.cond === c), bl = balance(loc), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j));
  if (!ps.length) return [`Va a ser el primer partido oficial de la historia entre Lanús y ${R.n}.`];
  r.push(`Va a ser el partido oficial número ${b.pj + 1} entre Lanús y ${R.n}.`, `Lanús ganó ${b.g}, empató ${b.e} y perdió ${b.p}.`);
  if (loc.length && c !== 'N') r.push(`${c === 'L' ? 'De local' : 'De visitante'}, Lanús ganó ${bl.g} de ${bl.pj}, con ${plural(bl.e, 'empate', 'empates')} y ${plural(bl.p, 'derrota', 'derrotas')}.`);
  r.push(`La última vez fue el ${dia(u.f)}: ${equipos(u)[0]} ${marcador(u)} ${equipos(u)[1]}.`);
  for (const [n, f] of RACHAS.slice(0, 4)) { const a = racha(ps, f).actual.length; if (a >= 3) r.push({ 'Triunfos seguidos': `Lanús le ganó los últimos ${a} partidos.`, 'Sin perder': `Lanús lleva ${a} partidos sin perder contra ${R.n}.`, 'Derrotas seguidas': `Lanús perdió los últimos ${a} partidos contra ${R.n}.`, 'Sin ganar': `Lanús lleva ${a} partidos sin ganarle a ${R.n}.` }[n]); }
  const g = jugadoresEn(ps).sort((x, y) => y.g - x.g), ga = g.filter((x) => act.has(x.j.i) && x.g);
  if (g[0]?.g) r.push(`El máximo goleador de Lanús contra ${R.n} es ${g[0].j.n}, con ${g[0].g} goles.`); if (ga[0]) { const em = ga.filter((x) => x.g === ga[0].g); r.push(em.length > 1 ? `Del plantel actual, los que más le convirtieron son ${em.slice(0, -1).map((x) => x.j.n).join(', ')} y ${em.at(-1).j.n}, con ${plural(ga[0].g, 'gol', 'goles')} cada uno.` : `Del plantel actual, el que más le convirtió es ${ga[0].j.n}: ${plural(ga[0].g, 'gol', 'goles')}.`); };
  const dt = oficiales().at(-1).DT, pd = ps.filter((p) => p.DT === dt); if (pd.length) { const z = balance(pd); r.push(`${dt.n} lo enfrentó ${plural(z.pj, 'vez', 'veces')} con Lanús: ${plural(z.g, 'triunfo', 'triunfos')}, ${plural(z.e, 'empate', 'empates')} y ${plural(z.p, 'derrota', 'derrotas')}.`); }
  // Según quién hizo el primer gol: el último año completo y contra este rival.
  const un = oficiales().at(-1).T.anio, sg = segunPrimero(oficiales().filter((p) => p.T.anio === un)), A1 = balance(sg.primero), A2 = balance(sg.recibio), pierde = (z) => (z.p ? `perdió ${z.p}` : 'no perdió ninguno');
  if (A1.pj > 4) r.push(`En ${un}, cuando Lanús hizo el primer gol, ganó ${A1.g} de ${A1.pj} partidos y ${pierde(A1)}.`); if (A2.pj > 4) r.push(`En ${un}, cuando recibió el primer gol, ${A2.g ? `ganó ${A2.g}` : 'no ganó ninguno'} de ${A2.pj} y empató ${A2.e}.`);
  const sr = balance(segunPrimero(ps).primero); if (sr.pj > 4) r.push(`Contra ${R.n}, cuando Lanús abrió el marcador, ganó ${sr.g} de ${sr.pj}.`);
  const vu = vueltas(ps).dio.map((x) => x.p).sort((a, b) => b.i - a.i); if (vu.length) r.push(`Lanús le dio vuelta ${plural(vu.length, 'partido', 'partidos')}. ${vu.length > 1 ? 'El último fue' : 'Fue'} el ${vu[0].gl}-${vu[0].gr} del ${dia(vu[0].f)}.`);
  const may = ps.filter((p) => p.gl - p.gr > 1).sort((x, y) => y.gl - y.gr - x.gl + x.gr)[0]; if (may) r.push(`La mayor goleada fue el ${may.gl}-${may.gr} del ${dia(may.f)}.`);
  return r;
}
export function previa(raiz, k) {
  const x = fixture()[+k] ?? proximo(); if (!x) return false; const R = x.R, ps = R ? R.ps.filter((p) => p.T.oficial) : [], act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j));
  const vid = D.videos.filter((v) => v[2] === 'transmision' && v[4] && ps.some((p) => p.id === v[4])).slice(0, 6), enPl = jugadoresEn(ps).filter((y) => act.has(y.j.i));
  poner(raiz, el('div', { class: 'afiche sin previa-tapa' }, el('h1', { class: 'tit' }, 'La previa'), cruceProximo(x), el('p', {}, { L: 'De local', V: 'De visitante', N: 'Cancha neutral' }[x.c])), el('p', { class: 'duda' }, el('b', {}, 'Confirmar. '), x.h ? (x.A ? 'Falta TV.' : 'Falta árbitro y TV.') : `Falta día y hora exactos${x.A ? '' : ', árbitro'} y TV.`),
    ps.length ? [resumen(balance(ps)), R && enlace(`#vivo/${R.id}`, 'Abrir en modo transmisión', 'boton'), sec('Para contar', frasesDe(frases(R, x.c))), sumaOtros(R, x.n), sec('Cómo llega Lanús', ultimos(oficiales())), comoLlega(R), contraRival(R), sec(`Los últimos contra ${x.n}`, filas(ps.slice(-5).reverse())), sec('Los que más goles nos hicieron', listaVerdugos(ps, 5, false)), enPl.length > 0 && sec('El plantel contra este rival', el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goles'), deJug(enPl, 'g', 'goles', 5)), el('div', {}, el('h3', {}, 'Partidos'), deJug(enPl, 'pj', 'PJ', 5)))), sec('Local y visitante', porCancha(ps)), el('div', { class: 'dos' }, extremos(ps))] : [nada(`Lanús nunca jugó un partido oficial contra ${x.n}.`), contraRival(R), sumaOtros(R, x.n)],
    disponibles().hay && verDisponibles().slice(0, 2),
    x.A && sec(`El árbitro: ${x.A.n}`, resumen(balance(x.A.ps.filter((p) => p.T.oficial))), loQueCobra(x.A.ps.filter((p) => p.T.oficial)), enlace(`#a/${x.A.id}`, 'Ver su ficha', 'ver')),
    vid.length > 0 && sec('Nuestras transmisiones', videos(vid)));
  return `Previa con ${x.n}`;
}
let candado = null;
export function vivo(raiz, id) {
  const px = proximo(), R = D.R.find((r) => r.id === id) ?? px?.R ?? D.R.find((r) => r.id === 'banfield'), c = px?.R === R ? px.c : 'L', e = estado('vivo', { c }), ps = R.ps.filter((p) => p.T.oficial), b = balance(ps), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j));
  const l = D.R.filter((r) => r.ps.some((p) => p.T.oficial)).sort((a, z) => z.ps.length - a.ps.length), caja = el('div'), js = jugadoresEn(ps).filter((y) => act.has(y.j.i)).sort((a, z) => z.g - a.g || z.pj - a.pj);
  const pintar = () => poner(caja, botones('Condición', [['L', 'De local'], ['V', 'De visitante']], e.c, (v) => { e.c = v; pintar(); }), el('ul', { class: 'aire' }, frases(R, e.c).map((t) => el('li', {}, t))), sec('Últimos cinco', el('ul', { class: 'aire corto' }, ps.slice(-5).reverse().map((p) => el('li', {}, chip(p.res), ` ${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`, el('small', {}, `${dia(p.f)} · ${p.T.n}`))))), sec('Los nuestros contra este rival', js.length ? el('ul', { class: 'aire corto' }, js.map((x) => el('li', {}, x.j.pl?.num && el('b', {}, `${x.j.pl.num} `), x.j.n, el('small', {}, `${plural(x.pj, 'partido', 'partidos')}, ${plural(x.g, 'gol', 'goles')}`)))) : nada('Nadie del plantel lo enfrentó con Lanús.')), sumaOtros(R, R.n, true), sec('Atentos a esto', el('ul', { class: 'aire corto' }, hitosDe(8).map((h) => el('li', {}, h.e.n, el('small', {}, `Le ${h.falta === 1 ? 'falta' : 'faltan'} ${h.falta} ${h.u} para ${h.t}`))))));
  poner(raiz, el('div', { class: 'cab-vivo' }, escudoLanus('esc-g'), el('div', { class: 'gep-grande' }, el('b', {}, b.g), el('b', {}, b.e), el('b', {}, b.p), el('small', {}, 'ganó'), el('small', {}, 'empató'), el('small', {}, 'perdió')), R.foto ? imagen(R, 'esc-g') : el('b', { class: 'tit' }, R.n)), buscador('Elegí el rival', l, R, (r) => { location.hash = `#vivo/${r.id}`; }), caja); pintar();
  navigator.wakeLock?.request('screen').then((w) => { candado?.release?.(); candado = w; if (!location.hash.startsWith('#vivo')) w.release(); }).catch(() => {});
  return `En vivo: ${R.n}`;
}
addEventListener('hashchange', () => { document.body.classList.toggle('noche', location.hash.startsWith('#vivo')); if (!location.hash.startsWith('#vivo')) { candado?.release?.(); candado = null; } });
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
export const vistas = (n) => (n === null || n === undefined ? null : `${n < 1000 ? n : n < 10000 ? dec(n / 1000, 1).replace(',0', '') + ' mil' : `${miles(Math.round(n / 1000))} mil`} ${n === 1 ? 'vista' : 'vistas'}`);
const limpio = (t) => t.replace(/\s*[|/]*\s*MOMENTO GRANATE( TV)?\s*(#\d+)?\s*-?/gi, ' ').replace(/#(?=\p{L})/gu, '').replace(/^[\s|/-]+/, '').replace(/\s+/g, ' ').trim();
const TIPO = { programa: 'Programa', 'zona mixta': 'Zona mixta', transmision: 'Transmisión', conferencia: 'Conferencia', reaccion: 'Reacción con los hinchas', analisis: 'Momento en caliente', entrevista: 'Entrevista', especial: 'Especial', corto: 'Video corto' };
export const porVistas = (l) => [...l].sort((a, b) => (b[9] ?? 0) - (a[9] ?? 0));
export const videos = (l, ancho) => el('div', { class: `videos ${ancho ? 'ancho' : ''} ${l.length && l.every((v) => v[2] === 'corto') ? 'cortos' : ''}` }, l.map((v) => { const p = v[4] && P.find((x) => x.id === v[4]), c = p && `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`, t = v[2] === 'conferencia' && p ? `${v[7] || 'Conferencia'} tras el ${c}` : c || (v[2] === 'programa' && v[7]) || (v[2] === 'entrevista' && v[7]) || limpio(v[1]) || 'Video de Momento Granate';
  const s = [vistas(v[9]), v[2] !== 'corto' && (v[2] === 'programa' && v[5] ? `Temporada ${v[5]}${v[6] ? `, programa ${v[6]}` : ''}` : TIPO[v[2]]), p && dia(p.f), v[3] && (v[3] >= 60 ? `${Math.floor(v[3] / 60)} h ${v[3] % 60} min` : `${v[3]} min`)].filter(Boolean).join(' · ');
  const m = el('div', { class: 'pantalla' }), ver = el('button', { type: 'button', 'aria-label': `Ver ${t}`, onclick: () => poner(m, cuadroVideo(v[0], t)) }, el('img', { src: `https://i.ytimg.com/vi/${v[0]}/mqdefault.jpg`, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }), el('span', { class: 'play' })); m.append(ver);
  return el('article', { class: 'video' }, m, el('div', { class: 'nom' }, p ? enlace(`#p/${p.id}`, t) : t), el('div', { class: 'sub' }, s)); }));
// Frases textuales de cada invitado, con el video de donde salen.
const frase = (t) => { const s = t.replace(/#(?=\p{L})/gu, '').trim(); return s === s.toUpperCase() ? s[0] + s.slice(1).toLowerCase().replace(/(\. |\? |¿)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(lanús|boca|independiente|afa|asunción|sudamericana|dóvalo|nicola|russo)\b/g, (m) => (m === 'afa' ? 'AFA' : m[0].toUpperCase() + m.slice(1))) : s; };
export const textuales = (l) => el('ul', { class: 'textuales' }, l.map((v) => { const j = D.J.find((y) => y.id === v[8][0]) ?? D.DT.find((y) => y.b === norm(v[7])); return el('li', {}, el('blockquote', {}, `“${frase(v[10])}”`), el('div', {}, j && mini(j), el('span', {}, j ? enlace(`#${j.k}/${j.id}`, v[7]) : v[7]), el('a', { href: `https://www.youtube.com/watch?v=${v[0]}`, target: '_blank', rel: 'noopener noreferrer', class: 'ver' }, 'Ver el video'))); }));
function buscadorTextuales() {
  const l = D.videos.filter((v) => v[10]), e = estado('textuales', { q: '', w: '' }), i = el('input', { type: 'search', placeholder: 'Buscar una palabra: Libertadores, clásico…', 'aria-label': 'Buscar textuales', autocomplete: 'off' }), quien = [...agrupar(l, (v) => v[7])].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'es')), caja = el('div');
  const ver = () => { const q = norm(e.q).split(/\s+/).filter(Boolean), r = l.filter((v) => (!e.w || v[7] === e.w) && q.every((p) => norm(`${v[10]} ${v[7]}`).includes(p))); poner(caja, el('p', { class: 'chica' }, plural(r.length, 'textual', 'textuales')), r.length ? textuales(r) : nada('No hay textuales con eso.')); };
  i.value = e.q; i.addEventListener('input', () => { e.q = i.value; ver(); }); ver();
  return [el('div', { class: 'buscar chico' }, icono('buscar'), i), plegar(lista('Quién', [['', 'Todos'], ...quien.map(([n, v]) => [n, `${n} (${v.length})`])], e.w, (v) => { e.w = v; ver(); })), caja];
}
export const cuadroVideo = (id, t, lista2) => el('iframe', { src: lista2 ? `https://www.youtube-nocookie.com/embed/videoseries?list=${lista2}` : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, title: t, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin', loading: 'lazy' });
export const CANALES = [['Momento Granate', 'UCUtMxevjOKrHWaWqk7bj_Aw', '@momentogranate'], ['Fortaleza Granate', 'UCwGYCGUd1Xb5yt3MZqIr2VA', '@FGranaTV'], ['Sintonía Granate', 'UC704TSnWMwuMrZgenkEXRBQ', '@SintoniaGranate'], ['Lanús 2000', 'UCzPBSBlmsmauCI6u9DGMIWA', '@lanus2000tv'], ['Grana Deportivo', 'UCKZp0Mk2NzcygpTrK5ajTPA', '@Granadeportiv']];
const ultimosVideos = (c) => el('div', { class: 'pantalla' }, cuadroVideo('', `Últimos videos de ${c[0]}`, 'UU' + c[1].slice(2)));
export const contadores = (sinYT) => el('div', { class: 'redes' }, D.redes.filter((r) => r[0] === 'Momento Granate' && !(sinYT && r[2] === 'YouTube')).map(([, , red, cuenta, u, n]) => el('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, red === 'YouTube' ? numeroVivo('subs', n) : el('b', {}, n >= 10000 ? `${dec(n / 1000, 1)} mil` : miles(n)), el('span', {}, red === 'YouTube' ? 'suscriptores' : 'seguidores'), el('small', {}, `${red} · ${cuenta}`))), !sinYT && el('a', { href: 'https://www.youtube.com/@momentogranate', target: '_blank', rel: 'noopener noreferrer', class: 'ancha' }, numeroVivo('vistas', 2700230), el('span', {}, 'vistas en el canal'), el('small', {}, 'YouTube, todos los videos')));
export function mg(raiz) {
  const de = (...t) => D.videos.filter((v) => t.includes(v[2])), charlas = [...de('entrevista'), ...de('programa').filter((v) => v[7])], g = [...agrupar(charlas.flatMap((v) => v[8].map((id) => [id, v])), (x) => x[0])].map(([id]) => D.J.find((x) => x.id === id)).filter(Boolean);
  const total = D.redes.filter((r) => r[0] === 'Momento Granate').reduce((s, r) => s + r[5], 0);
  // Lista con orden a elección, que se abre de a poco.
  const lista2 = (clave, l, antes) => { const e = estado('mg' + clave, { ord: 'vistas', n: 24 }), caja = el('div'); const pintar = () => { const o = e.ord === 'vistas' ? porVistas(l) : l; poner(caja, antes, botones('Ordenar', [['vistas', 'Más vistos'], ['nuevo', 'Más nuevos']], e.ord, (v) => { e.ord = v; e.n = 24; pintar(); }), videos(o.slice(0, e.n), true), mas(l.length - e.n, () => { e.n += 48; pintar(); })); }; pintar(); return caja; };
  const T = { inicio: () => [sec('Nuestra comunidad', contadores(), avisoVivo(), el('p', { class: 'chica' }, `${miles(total)} sumando las cuatro cuentas. Instagram, TikTok y X son del ${dia(D.redesAl)}: esas redes no dejan leerlos solos.`)), sec('Lo último del canal', ultimosVideos(CANALES[0]), enlace('https://www.youtube.com/@momentogranate?sub_confirmation=1', 'Suscribite en YouTube', 'boton')),
      sec('Transmisiones más vistas', videos(porVistas(de('transmision')).slice(0, 4))), sec('Programas más vistos', videos(porVistas(de('programa')).slice(0, 4))), sec('Cortos más vistos', videos(porVistas(de('corto')).slice(0, 6))), sec('Pasaron por Momento Granate', el('div', { class: 'caras' }, g.map((j) => el('a', { href: `#j/${j.id}` }, j.foto ? imagen(j) : el('span', { class: 'letra' }, j.n[0]), el('span', {}, j.n)))))],
    transmisiones: () => { const l = de('transmision'), b = balance([...new Set(l.map((v) => v[4]).filter(Boolean))].map((id) => P.find((p) => p.id === id)).filter((p) => p.T.oficial)); return lista2('t', l, [el('p', {}, `Así le fue a Lanús en los ${b.pj} partidos oficiales transmitidos por el canal:`), resumen(b)]); },
    programas: () => lista2('p', de('programa')), entrevistas: () => { const e = estado('charlas', { q: '' }), i = el('input', { type: 'search', placeholder: 'Buscar un invitado o un tema', 'aria-label': 'Buscar entrevistas', autocomplete: 'off' }), caja = el('div'), ver = () => { const q = norm(e.q).split(/\s+/).filter(Boolean), l = charlas.filter((v) => q.every((p) => norm(`${v[1]} ${v[7]}`).includes(p))); poner(caja, l.length ? lista2(`e${q.join('-')}`, l) : nada('No encontré entrevistas con eso.')); }; i.value = e.q; i.addEventListener('input', () => { e.q = i.value; ver(); }); ver(); return [el('div', { class: 'buscar chico' }, icono('buscar'), i), caja]; }, textuales: () => buscadorTextuales(), cortos: () => lista2('c', de('corto')), partido: () => lista2('x', de('conferencia', 'reaccion', 'analisis', 'zona mixta', 'especial')),
    posteos: () => [listaPosteos(propios()), el('p', { class: 'chica' }, 'Instagram, TikTok y X no permiten leer los posteos desde otra app: estos se cargan a mano.')] };
  poner(raiz, el('div', { class: 'afiche sin mg' }, el('img', { src: 'logo-nombre.png', alt: '', width: 130 }), el('div', {}, el('h1', { class: 'tit' }, 'Momento Granate'), el('p', {}, 'Transmisiones, programas y entrevistas del mundo Lanús'))), pestanas('mg', [['inicio', 'Inicio'], ['transmisiones', 'Transmisiones'], ['programas', 'Programas'], ['entrevistas', 'Entrevistas'], ['textuales', 'Textuales'], ['cortos', 'Cortos'], ['partido', 'Después del partido'], ['posteos', 'Posteos']], (v) => T[v]()));
}

// ---------- Noticias y redes ----------
const TEMAS = { primera: 'Primera', mercado: 'Mercado', basquet: 'Básquet', femenino: 'Femenino', inferiores: 'Reserva e inferiores', otros: 'Otras disciplinas', club: 'Club' };
const URL_NOTICIAS = 'https://raw.githubusercontent.com/MomentoGranate/momentogranate.github.io/noticias/noticias.json';
let ahora = null;
export const traerNoticias = async () => (await traerAhora())?.notas ?? [];
// Lo que la tarea automática junta cada media hora: titulares y resultados de la liga.
export async function traerAhora(otraVez) {
  if (ahora && !otraVez) return ahora; const c = await caches.open('mg-datos').catch(() => null);
  try { const r = await fetch(URL_NOTICIAS, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); const t = await r.text(); ahora = JSON.parse(t); c?.put('noticias.json', new Response(t)); return ahora; } catch { const g = await c?.match('noticias.json'); return ahora ?? (g ? g.json() : null); }
}
const cuando = (f) => { const h = (Date.now() - new Date(f)) / 36e5; return h < 1 ? 'recién' : h < 24 ? `hace ${Math.floor(h)} h` : h < 48 ? 'ayer' : new Date(f).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' }); };
export const listaNoticias = (l) => el('ul', { class: 'noticias' }, l.map((n) => el('li', {}, el('a', { href: n.u, target: '_blank', rel: 'noopener noreferrer' }, el('span', { class: 'medio' }, [n.m, n.c && n.c !== 'primera' && TEMAS[n.c]].filter(Boolean).join(' · '), el('small', {}, cuando(n.f))), el('b', {}, n.t)))));
// Quién del plantel aparece en el título. Un apellido solo alcanza si nadie más del plantel lo tiene.
const nombrados = (l) => { const pl = D.plantel.map((p) => D.J[p.j]), ap = (j) => norm(apellido(j.n, primeros())), rep = agrupar(pl, ap); return pl.map((j) => { const a = ap(j), claves = rep.get(a).length > 1 ? [norm(j.n)] : [a]; return [j, l.filter((n) => claves.some((c) => ` ${norm(n.t).replace(/[^a-z0-9ñ]+/g, ' ')} `.includes(` ${c} `)))]; }).filter((x) => x[1].length).sort((a, b) => b[1].length - a[1].length); };
export function noticias(raiz) {
  const caja = el('div', {}, el('p', { class: 'chica' }, 'Buscando noticias…')), e = estado('noticias', { m: '', c: '', j: '', v: 'lista', n: 30 }), filtros = el('div', { class: 'filtros' });
  const notas = () => { traerNoticias().then((l) => {
    const cuenta = (k) => [...agrupar(l, (n) => n[k] || 'primera')].sort((a, b) => b[1].length - a[1].length), js = nombrados(l), pone = (k) => (v) => { e[k] = v; e.n = 30; pintar(); };
    const pintar = () => {
      const quien = js.find((x) => x[0].id === e.j)?.[1], r = l.filter((n) => (!e.m || n.m === e.m) && (!e.c || (n.c || 'primera') === e.c) && (!quien || quien.includes(n)));
      poner(filtros, lista('Tema', [['', 'Todos'], ...cuenta('c').map(([c, x]) => [c, `${TEMAS[c] ?? c} (${x.length})`])], e.c, pone('c')), lista('Jugador', [['', 'Todos'], ...js.map(([j, x]) => [j.id, `${j.n} (${x.length})`])], e.j, pone('j')), lista('Medio', [['', 'Todos'], ...cuenta('m').map(([m, x]) => [m, `${m} (${x.length})`])], e.m, pone('m')));
      poner(cuerpo, !l.length ? nada('Todavía no hay noticias guardadas. Hace falta señal.') : e.v === 'mes' ? mesNoticias(r, listaNoticias) : r.length ? [listaNoticias(r.slice(0, e.n)), mas(r.length - e.n, () => { e.n += 40; pintar(); })] : nada('No hay notas con esos filtros.'));
      poner(modo, [['lista', 'Lista'], ['mes', 'Calendario']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === e.v), onclick: () => { e.v = v; pintar(); } }, t)));
    };
    const cuerpo = el('div'), modo = el('div', { class: 'grupo', role: 'group', 'aria-label': 'Ver' }); pintar(); poner(caja, modo, filtrar(filtros), cuerpo, el('p', { class: 'chica' }, 'Cada título lleva a la nota original.'));
  }); return caja; };
  const T = { notas,
    videos: () => CANALES.map((c) => sec(c[0], ultimosVideos(c), enlace(`https://www.youtube.com/${c[2]}`, 'Ver el canal', 'ver'))),
    redes: () => publicaciones() };
  poner(raiz, cab('Noticias', 'Lo que se dice de Lanús'), pestanas('noti', [['notas', 'Notas'], ['videos', 'Videos'], ['redes', 'En las redes']], (v) => T[v]()));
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
