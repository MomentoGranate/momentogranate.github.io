// Copa Argentina: el juego de penales (la dirección sigue siendo #tanda). Se juega la de 2027 con el plantel de hoy o una con jugadores de toda la historia. Se patea deslizando el dedo (o el mouse) desde la pelota hasta donde querés que vaya; se ataja moviendo los guantes.
import { el, poner, mini, plural, norm, escudoLanus, quieto, ESCUDO_SUELTO } from './util.js';
import { D, C, P } from './datos.js';
import { copaDe } from './trofeos.js';
import { clubCopa } from './temporada27.js';
import { mesa, final, semilla, tirar, uno, mezcla, porId, corto } from './mesa.js';
import { escudoDe } from './portadas.js';
import { placa } from './compartir.js';
import { enJuego, arqueroEn } from './penales.js';
import { son } from './premios.js';
import { pieDe } from './posiciones.js';
import { pantalla, cara, letras, retrato, aPantalla, alArco, LADO } from './retro.js';

// ---------- Quiénes patean y quiénes atajan: los números salen de la base ----------
// El número que más usó en Lanús, contado partido por partido.
export function numeroDe(j) { const c = new Map(); for (const a of j.ap) { const d = (a[1] ?? a)[5]; if (d) c.set(d, (c.get(d) || 0) + 1); } return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; }
let listas, de;
export function planteles() {
  if (de === D) return listas; de = D; const pat = new Map(), arq = new Map(), mas = (m, i, k) => { const x = m.get(i) ?? m.set(i, { i, n: 0, si: 0 }).get(i); x.n++; if (k) x.si++; };
  for (const x of enJuego(P.filter((p) => p.T.oficial))) { if (x.q === 0 && typeof x.quien === 'number') mas(pat, x.quien, x.r === 'convertido'); if (x.q === 1 && x.arq !== null && x.arq !== undefined) mas(arq, x.arq, x.r === 'atajado'); }
  for (const p of P) { const t = D.tandas?.[p.id]; if (!t || !p.T.oficial) continue; const a = arqueroEn(p, 999); if (a !== null) for (const x of t) if (x[0] === 1) mas(arq, a, x[2] === 'atajado'); }
  // Solo los que tienen número de camiseta en la base: antes de 1949 no se usaba, y de algunos de los 70 y 80 no está el dato.
  listas = { todosP: pat, todosA: arq, pat: [...pat.values()].filter((x) => x.si >= 4 && D.J[x.i].foto && numeroDe(D.J[x.i])), arq: [...arq.values()].filter((x) => x.si >= 2 && D.J[x.i].foto && D.J[x.i].t[C.pj] >= 40 && numeroDe(D.J[x.i])) };
  return listas;
}
const NADA = { n: 0, si: 0 }, numP = (j) => planteles().todosP.get(j.i) ?? NADA, numA = (j) => planteles().todosA.get(j.i) ?? NADA;
// Quiénes se pueden elegir en cada edición, ordenados por sus penales
export const EDICIONES = { copa: 'Copa 2027', siempre: 'Histórica' };
const elencos = new Map(); let deE;
export function elenco(ed) {
  if (deE !== D) { elencos.clear(); deE = D; } if (elencos.has(ed)) return elencos.get(ed);
  const l = D.J.filter((j) => j.foto && (ed === 'copa' ? j.pl?.sit === 'plantel' || j.pl?.sit === 'vuelve' : j.t[C.pj] >= 15 && numeroDe(j))), va = (q) => (a, b) => q(b).si - q(a).si || q(a).n - q(b).n || (b.arquero ? 0 : b.t[C.g] - a.t[C.g]) || b.t[C.pj] - a.t[C.pj];
  const r = { arq: l.filter((j) => j.arquero).sort(va(numA)), pat: l.filter((j) => !j.arquero).sort(va(numP)) }; elencos.set(ed, r); return r;
}
const camiseta = (e, j) => (e.ed === 'copa' && +j.pl?.num) || numeroDe(j);

// ---------- Las cuentas (sin pantalla) ----------
// El arco va de -1 a 1 de ancho y de 0 a 1 de alto. ANCHO pasa el ancho a la misma medida que el alto.
export const ANCHO = 1.37;
const lejos = (a, b) => Math.hypot((a[0] - b[0]) * ANCHO, a[1] - b[1]);
export const azar = (e, n, q) => ({ s: semilla(`${e.b}-${n}-${q}`) });
export const AJUSTE = {
  reac: { facil: 350, normal: 300, semi: 265, final: 235, dificil: 250 }, vel: { facil: 1.5, normal: 1.8, semi: 2, final: 2.2, dificil: 2.1 }, // el arquero de ellos: cuánto tarda en reaccionar y cuánto se estira por segundo
  T: { facil: 720, normal: 530, semi: 480, final: 440, dificil: 470 }, toque: { facil: 13, normal: 10, semi: 8, final: 6, dificil: 7 }, // sus tiros: cuánto tardan; tus guantes: a cuántos puntos todavía tocan la pelota
};
// El arquero de ellos camina por la línea hasta que pateás: conviene el lado que deja libre.
export const pasea = (t, n) => 0.36 * Math.sin((2 * Math.PI * t) / Math.max(1700, 2500 - n * 110));
// Lo que dibujó el dedo, en puntos de la pantalla [x, y, ms], pasado a tiro: b (adónde), f (fuerza, 0 a 1) y comba. null si no llegó a ser un tiro.
export function leer(l) {
  if (l.length < 2) return null; const [x0, y0] = l[0], [x1, y1, t1] = l[l.length - 1], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 26 || dy > -16) return null;
  const sale = l.find(([x, y]) => Math.hypot(x - x0, y - y0) > 12) ?? l[0], ms = Math.max(1, t1 - sale[2]) * (100 / Math.max(60, L)), f = Math.max(0, Math.min(1, (620 - ms) / 500));
  let des = 0; for (const [x, y] of l) { const d = (dx * (y - y0) - dy * (x - x0)) / L; if (Math.abs(d) > Math.abs(des)) des = d; } const k = des / L, comba = Math.abs(k) < 0.05 ? 0 : Math.max(-0.6, Math.min(0.6, k * 2.4));
  // Si el dedo no llegó al arco, la pelota sigue en esa dirección y va rasante
  let [u, v] = y1 > 106 ? alArco(true, x1 + (dx / dy) * (106 - y1), 106) : alArco(true, x1, y1); if (Math.abs(u) > 0.88) u = Math.sign(u) * (0.88 + (Math.abs(u) - 0.88) * 0.5); if (v > 0.86) v = 0.86 + (v - 0.86) * 0.4; return { b: [u, v], f, comba };
}
// Tu tiro contra el arquero, que está parado en K0. Sin suerte escondida: llega si le da el tiempo.
export function patear(e, { b: [u, v], f, comba }, K0, nv, buen = 0.7) {
  const a = azar(e, e.l.length, 'pat'), g = tirar(a) * Math.PI * 2, d = (0.02 + 0.27 * f ** 3 * (1.25 - 0.6 * buen)) * Math.sqrt(tirar(a)), b = [u + (Math.cos(g) * d) / ANCHO, Math.max(0.04, v + Math.sin(g) * d)], T = 900 - 480 * f;
  const fuera = Math.abs(b[0]) > 1.02 || b[1] > 1.02, palo = !fuera && (Math.abs(b[0]) > 0.965 || b[1] > 0.95), di = Math.hypot((b[0] - K0) * ANCHO, (b[1] - 0.4) * 0.6), reac = AJUSTE.reac[nv] + (tirar(a) - 0.5) * 90 + Math.abs(comba) * 190, llega = 0.24 + (AJUSTE.vel[nv] * Math.max(0, T - reac)) / 1000, q = Math.min(1, llega / di);
  const r = fuera ? 'fuera' : palo ? 'palo' : di <= llega ? 'ataja' : 'gol', k = r === 'ataja' ? b : [K0 + (b[0] - K0) * q * 0.9, Math.min(0.9, 0.3 + (b[1] - 0.3) * q * 0.9)];
  const porque = r === 'gol' ? (Math.abs(b[0]) > 0.7 && b[1] > 0.66 ? '¡Al ángulo!' : Math.abs(comba) > 0.2 ? 'Con comba.' : Math.abs(K0) > 0.12 && Math.sign(K0) !== Math.sign(b[0]) ? 'Al lado que dejó libre.' : f > 0.8 ? 'Un bombazo.' : 'Bien colocado.') : r === 'ataja' ? (Math.abs(b[0] - K0) < 0.4 ? 'Fue adonde estaba parado.' : f < 0.4 ? 'Muy despacio: le dio tiempo.' : 'Le faltó estar más cerca del palo.') : f > 0.75 ? 'Con tanta fuerza se abrió.' : 'Muy al límite.';
  return { b, k, T, r, comba, porque, justo: Math.abs(di - llega) < 0.16 };
}
// El tiro del rival: adónde va, cuánto tarda y cómo le pega.
export function tiroRival(e, nv) {
  const n = e.v.length, a = azar(e, n, 'riv'), z = tirar(a), como = z < 0.48 ? 'colocado' : z < 0.7 ? 'bombazo' : z < 0.92 ? 'comba' : 'picada', l = tirar(a) < 0.5 ? -1 : 1, b = como === 'picada' ? [l * 0.12, 0.5] : [l * (0.3 + 0.56 * tirar(a)), 0.1 + 0.74 * tirar(a) ** 1.2]; if (como !== 'picada' && tirar(a) < 0.06) { if (tirar(a) < 0.5) b[0] = l * 1.12; else b[1] = 1.16; }
  return { b, como, comba: como === 'comba' ? -l * (0.3 + 0.2 * tirar(a)) : 0, T: AJUSTE.T[nv] * (1 - Math.min(0.14, n * 0.025)) * { colocado: 1, bombazo: 0.82, comba: 1.1, picada: 1.4 }[como] };
}
// Los guantes: g va en medidas del arco (-1 a 1 de ancho, 0 a 1 de alto). EN: puntos de la pantalla por medida.
const EN = [106, 124]; export const QUIETAS = [0, 0.4];
// Cuánto le faltó a los guantes para tocar la pelota, en puntos de la pantalla: 0 si le da de lleno. Las medidas son las del dibujo (manos en retro.js): si cambia uno, cambiar el otro.
const GUANTES = { ancho: 30, arriba: 21, abajo: 26 }; export const aGuante = (b, g) => { const dx = Math.abs(b[0] - g[0]) * EN[0], dy = (b[1] - g[1]) * EN[1]; return Math.hypot(Math.max(0, dx - GUANTES.ancho), Math.max(0, dy > 0 ? dy - GUANTES.arriba : -dy - GUANTES.abajo)); };
// Lo que pasa cuando llega la pelota, según dónde están los guantes. roza: no la agarra, pero la desvía. vx: para qué lado iban y qué tan rápido.
export function atajar({ b, como }, g, nv, buen = 0.2, vx = 0) {
  const d = aGuante(b, g), fuera = Math.abs(b[0]) > 1 || b[1] > 1, dx = (b[0] - g[0]) * EN[0], dy = (b[1] - g[1]) * EN[1], r = fuera ? 'fuera' : d < AJUSTE.toque[nv] + Math.min(3, buen * 10) ? 'ataja' : 'gol', roza = r === 'ataja' && (d > 0 || Math.abs(dx) > 21) ? (Math.abs(b[0]) > 0.15 ? Math.sign(b[0]) : Math.sign(dx)) || 1 : 0;
  if (r !== 'gol') return { b, r, roza, sub: '', porque: fuera ? '' : roza ? 'Con la punta de los dedos.' : 'La embolsaste.' };
  // Por dónde entró, para que se entienda
  const tarde = vx * dx > 0 && Math.abs(vx) > 130, sub = tarde ? 'LLEGASTE TARDE' : Math.abs(dy) * 1.2 > Math.abs(dx) ? (dy > 0 ? 'PASÓ POR ARRIBA' : 'PASÓ POR ABAJO') : dx > 0 ? 'PASÓ POR LA DERECHA' : 'PASÓ POR LA IZQUIERDA', era = { bombazo: 'Fue un bombazo.', comba: 'Iba con comba.', picada: 'Te la picó.', colocado: '' }[como];
  return { b, r, roza, sub, porque: `${tarde ? 'Llegaste tarde' : sub[0] + sub.slice(1).toLowerCase() + ' de los guantes'}${d < AJUSTE.toque[nv] + 12 ? ', por un dedo' : ''}. ${era}` };
}
// null si sigue; true o false si ya hay ganador.
export function quienGano(l, v) { const g = l.filter((x) => x === 'gol').length, r = v.filter((x) => x === 'gol').length, n = Math.max(l.length, v.length); if (n <= 5) { if (g > r + 5 - v.length) return true; if (r > g + 5 - l.length) return false; return l.length === 5 && v.length === 5 && g !== r ? g > r : null; } return l.length === v.length && g !== r ? g > r : null; }
const delCuadro = () => D.copa27.filter((x) => x[0] === '32avos').flatMap((x) => [x[1], x[2]]);
export function crearTanda(e) { const q = planteles(); Object.assign(e, { b: e.s, riv: uno(e, delCuadro().filter((n) => n !== LAN && clubCopa(n).R?.foto)), ops: mezcla(e, q.arq).slice(0, 3).map((x) => D.J[x.i].id), arq: '', pat: mezcla(e, q.pat).slice(0, 12).map((x) => D.J[x.i].id), l: [], v: [] }); }

// ---------- La Copa Argentina: el cuadro del sorteo 2027 o uno sorteado en el momento, todo por penales ----------
const RONDAS = [['32avos de final', 'los 32avos', 'facil', 'en los 32avos'], ['16avos de final', 'los 16avos', 'facil', 'en los 16avos'], ['Octavos de final', 'los octavos', 'normal', 'en octavos'], ['Cuartos de final', 'los cuartos', 'normal', 'en cuartos'], ['Semifinal', 'la semifinal', 'semi', 'en la semifinal'], ['Final', 'la final', 'final', 'en la final']], LAN = 'Lanús';
// Un rival: por su id en los partidos sueltos, por su nombre en el cuadro de la copa
const club = (x) => { const R = D.R.find((r) => r.id === x); if (R) return R; const c = clubCopa(x); return c.R ? { ...c.R, n: x } : { k: 'r', id: c.id, n: x, foto: 0 }; };
// Las llaves del sorteo, dadas vuelta para que Lanús quede siempre primero: los cruces son los mismos.
const lanPrimero = (l) => { if (l.length < 2) return l; const m = l.length / 2, a = l.slice(0, m), b = l.slice(m); return b.includes(LAN) ? [...lanPrimero(b), ...a] : a.includes(LAN) ? [...lanPrimero(a), ...b] : l; };
// En la primera ronda el de la máxima categoría (el primero de cada llave) convierte más seguido
const sueltos = (e) => { const l = [], v = [], f = e.i ? [0.74, 0.74] : [0.8, 0.64]; let g = null; while (g === null) { const mio = l.length === v.length; (mio ? l : v).push(tirar(e) < f[mio ? 0 : 1] ? 'gol' : 'ataja'); g = quienGano(l, v); } return [l.filter((x) => x === 'gol').length, v.filter((x) => x === 'gol').length]; };
const arranca = (e) => { e.riv = e.cu[e.i][1]; e.nv = RONDAS[e.i][2]; e.b = Math.floor(tirar(e) * 2 ** 31); e.l = []; e.v = []; e.espera = true; };
// Los de primera (el primero de cada llave) y los demás se mezclan por separado, como en el sorteo de verdad. Lanús, siempre primero.
const sortea = (e) => { const l = lanPrimero(delCuadro()), a = mezcla(e, l.filter((x, i) => i % 2 === 0 && x !== LAN)), b = mezcla(e, l.filter((x, i) => i % 2)); return [LAN, ...a].flatMap((x, i) => [x, b[i]]); };
// Arranca con una lista armada; se puede cambiar antes de cada ronda. En la histórica sale al azar entre los mejores, para que no sea siempre la misma.
export function crearCopa(e, ed = 'copa') { const q = elenco(ed), h = ed !== 'copa'; Object.assign(e, { ed, i: 0, cu: [h ? sortea(e) : lanPrimero(delCuadro())], rs: [], at: 0, go: {}, arq: (h ? uno(e, q.arq.filter((j) => numA(j).si >= 2)) : q.arq[0]).id, cinco: (h ? mezcla(e, q.pat.slice(0, 24)) : q.pat).slice(0, 5).map((j) => j.id) }); alinea(e); arranca(e); }
// Los cinco elegidos y, por si se alarga, los que siguen
export function alinea(e) { e.pat = [...e.cinco, ...elenco(e.ed).pat.filter((j) => !e.cinco.includes(j.id)).slice(0, 6).map((j) => j.id)]; }
// Termina la tanda de Lanús: se juegan las demás de la ronda. Devuelve true si sigue en carrera.
export function avanza(e, gano) {
  const c = e.cu[e.i], cu = e.l.filter((x) => x === 'gol').length, su = e.v.filter((x) => x === 'gol').length, rs = [[cu, su]], sig = [gano ? LAN : c[1]]; e.at += e.v.filter((x) => x === 'ataja').length; e.l.forEach((x, i) => { const k = e.pat[i % e.pat.length]; if (x === 'gol') e.go[k] = (e.go[k] ?? 0) + 1; });
  for (let k = 2; k < c.length; k += 2) { const r = sueltos(e); rs.push(r); sig.push(r[0] > r[1] ? c[k] : c[k + 1]); } e.rs.push(rs); if (!gano || e.i === RONDAS.length - 1) return false; e.cu.push(sig); e.i++; arranca(e); return true;
}

// ---------- En la pantalla (los dibujos están en retro.js) ----------
const papelitos = () => Array.from({ length: 80 }, (_, i) => ({ x: Math.random() * LADO, y: -Math.random() * 150, v: 50 + Math.random() * 55, f: Math.random() * 6, c: ['#F0CD86', '#FFFFFF', '#A33A47'][i % 3] }));
const DICE = { mio: { gol: '¡Gol!', ataja: 'Lo atajó', palo: 'Al palo', fuera: 'Afuera' }, suyo: { gol: 'Gol de ellos', ataja: '¡Atajado!', fuera: 'La tiró afuera' } };
const CARA = 950; // cuánto se ve la cara antes de patear
function jugar(e, m, avisa) {
  const nv = e.nv ?? 'normal', mio = e.l.length === e.v.length, n = mio ? e.l.length : e.v.length, quien = mio ? porId(e.pat[n % e.pat.length]) : porId(e.arq), rival = club(e.riv), nP = mio && numP(quien), nA = !mio && numA(quien), dorsal = camiseta(e, quien), zurdo = mio && pieDe(quien) === 'Zurdo', buen = mio ? (nP.si + 2) / (nP.n + 4) : nA.n ? nA.si / nA.n : 0.15;
  const V = pantalla(), boton = el('button', { type: 'button', class: 'boton' }, 'Que patee'), instr = mio ? (n ? 'Pateá al lado que deja libre el arquero.' : 'Deslizá desde la pelota hasta donde querés que vaya. Rápido sale fuerte; con una curva, sale con comba.') : n ? 'Tocá para que pateen y mové los guantes.' : `Patea ${rival.n}. Apoyá el dedo para que pateen y, sin soltar, mové los guantes${nv === 'dificil' ? '' : ' al círculo dorado'}.`;
  const c = el('div', { class: 'td-campo', tabindex: 0, role: 'application', 'aria-label': mio ? 'Arco. Con las flechas apuntás; mantené la barra espaciadora para darle fuerza y soltala para patear.' : 'Arco. Con la barra hacés que pateen y con las flechas movés los guantes.' }, V.c);
  const tiro = mio ? null : tiroRival(e, nv), anda = () => performance.now(), CARRERA = mio ? 320 : 800;
  let est = 'espera', t0 = 0, desde = 0, antes = 0, vt = 0, jugada = null, trazo = null, K0 = 0, mira = null, guantes = [...QUIETAS], meta = [...QUIETAS], vx = 0, dedo = null, papeles = null, seguir = null, chica = null, grande = null, mostrar = !n;
  const punto = (ev) => { const r = c.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * LADO, ((ev.clientY - r.top) / r.height) * LADO]; };
  const listo = () => { if (est !== 'cara') return; est = 'listo'; desde = anda(); avisa(instr); };
  const patea = (q) => { if (!q) { est = 'listo'; trazo = null; avisa('Muy corto: deslizá desde la pelota hasta el arco.'); return; } mostrar = false; jugada = patear(e, q, K0, nv, buen); est = 'corre'; t0 = anda(); avisa(''); };
  const larga = () => { if (est !== 'listo') return; est = 'corre'; t0 = anda(); mostrar = false; boton.disabled = true; avisa('¡Mové los guantes!'); c.focus({ preventScroll: true }); };
  // Con el mouse, los guantes van adonde está la flecha. Con el dedo se mueven un poco más que el dedo, así la mano no tapa la pelota.
  const lleva = (u, v) => { meta = [Math.max(-1, Math.min(1, u)), Math.max(0.08, Math.min(1, v))]; }, teclas = new Set(), FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const apura = () => { if (est !== 'fin') return false; if (anda() - t0 > 500) seguir?.(); return true; }; // después del tiro, un toque pasa al siguiente
  c.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); if (est === 'espera' || apura()) return; listo(); try { c.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ }
    if (mio) { if (est === 'listo') { est = 'traza'; mostrar = false; mira = null; dedo = { id: ev.pointerId }; trazo = [[...punto(ev), anda()]]; } return; }
    if (ev.pointerType === 'mouse') lleva(...alArco(false, ...punto(ev))); else dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, m: [...meta] }; larga();
  });
  c.addEventListener('pointermove', (ev) => {
    if (mio) { if (est === 'traza' && dedo?.id === ev.pointerId) { const p = punto(ev), u = trazo[trazo.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 1) trazo.push([...p, anda()]); } return; }
    if (ev.pointerType === 'mouse') lleva(...alArco(false, ...punto(ev))); else if (dedo?.id === ev.pointerId) { const z = (1.7 * LADO) / (c.clientWidth || 1); lleva(dedo.m[0] + ((ev.clientX - dedo.x) * z) / EN[0], dedo.m[1] - ((ev.clientY - dedo.y) * z) / EN[1]); }
  });
  c.addEventListener('pointerup', (ev) => { if (mio && est === 'traza' && dedo?.id === ev.pointerId) { const q = leer(trazo); son('toque'); patea(q); } dedo = null; }); c.addEventListener('pointercancel', () => { dedo = null; if (est === 'traza') { est = 'listo'; trazo = null; } }); c.addEventListener('contextmenu', (ev) => ev.preventDefault());
  // Con teclado: flechas para apuntar o mover los guantes; la barra da la fuerza o hace que pateen.
  c.addEventListener('keydown', (ev) => {
    const f = FLECHAS[ev.key]; if (f) { ev.preventDefault(); if (!mio) teclas.add(ev.key); else { mostrar = false; mira ??= [0.5, 0.4]; mira = [Math.max(-1, Math.min(1, mira[0] + f[0] * 0.1)), Math.max(0.06, Math.min(1, mira[1] + f[1] * 0.12))]; } return; }
    if (ev.key !== ' ' && ev.key !== 'Enter') return; ev.preventDefault(); if (ev.repeat || est === 'espera' || apura()) return; listo(); if (!mio) larga(); else if (est === 'listo') { mostrar = false; mira ??= [0.5, 0.4]; est = 'carga'; t0 = anda(); }
  });
  c.addEventListener('blur', () => teclas.clear()); c.addEventListener('keyup', (ev) => { teclas.delete(ev.key); if (est === 'carga' && (ev.key === ' ' || ev.key === 'Enter')) { const f = Math.min(1, (anda() - t0) / 800); patea({ b: mira, f, comba: 0 }); } });
  boton.addEventListener('click', larga);
  const T = () => (mio ? jugada.T : tiro.T);
  const termina = (r) => { est = 'fin'; t0 = anda(); const bien = (r === 'gol') === mio; son(bien ? 'bien' : 'mal'); if (bien && !quieto()) papeles = papelitos(); avisa(`${DICE[mio ? 'mio' : 'suyo'][r]}${/[!.]$/.test(DICE[mio ? 'mio' : 'suyo'][r]) ? '' : '.'} ${jugada.porque}`); (mio ? e.l : e.v).push(r); m.guardar(); let ya = false; seguir = () => { if (ya || !c.isConnected) return; ya = true; const g = quienGano(e.l, e.v); if (g !== null) cerrar(e, m, g); m.ver(); }; setTimeout(seguir, quieto() ? 1400 : 1900); };
  const cuadro = () => {
    if (!c.isConnected) return; requestAnimationFrame(cuadro); if (document.hidden || !c.clientWidth) return; const t = anda(), dt = Math.max(0, Math.min(50, t - antes)); antes = t;
    if (est === 'cara') { if (t - t0 < CARA) { V.presenta(quien, dorsal, grande, quieto() ? 1 : (t - t0) / 260); return; } listo(); }
    const quieta = est === 'listo' || est === 'traza' || est === 'carga'; if (mio && quieta) K0 = pasea(t - desde, n);
    let k = 0, va = null, d = 0, fin = null; const guia = mostrar && est === 'listo' ? ((t - desde) % 2000) / 2000 : null;
    if (est === 'corre') { k = Math.min(1, (t - t0) / CARRERA); if (k >= 1) { est = 'vuela'; vt = 0; son('golpe'); } }
    else if (est === 'vuela') { const q = vt / T(), lenta = !quieto() && q > 0.72 && (mio ? jugada.justo : aGuante(tiro.b, guantes) < 26); vt += dt * (lenta ? 0.42 : 1); } // si viene justo, el final va en cámara lenta
    if (!mio && est !== 'fin') { for (const q of teclas) lleva(meta[0] + (FLECHAS[q][0] * dt) / 260, meta[1] + (FLECHAS[q][1] * dt) / 290); const M = guia !== null && !dedo ? [0.42 * Math.sin(guia * Math.PI * 2), 0.45 + 0.1 * Math.sin(guia * Math.PI * 4)] : meta, z = 1 - Math.exp(-dt / (guia !== null ? 90 : 22)), de = guantes[0]; guantes = guantes.map((g, i) => g + (M[i] - g) * z); vx += ((dt ? ((guantes[0] - de) * 106000) / dt : 0) - vx) * 0.25; }
    if (est === 'vuela') { k = 1; va = Math.min(1, vt / T()); d = Math.max(1, vt); if (va >= 1) { jugada ??= atajar(tiro, guantes, nv, buen, vx); termina(jugada.r); } }
    if (est === 'fin') { k = 1; va = 1; fin = t - t0; d = T() + fin; }
    const r = est === 'fin' ? jugada.r : null; let toca = null, kA = 0, cae = 0; if (mio && va !== null) { const sale = Math.min(190, T() * 0.34); if (d > sale) { toca = aPantalla(true, jugada.k); kA = Math.min(1, (d - sale) / (T() - sale)); cae = Math.max(0, d - T()); } }
    if (papeles) for (const q of papeles) { q.y += (q.v * dt) / 1000; q.x += Math.sin(t / 260 + q.f) * 0.3; }
    const J = mio ? jugada : tiro;
    V.pinta({ mio, t, riv: rival.id, n: dorsal, zurdo, im: chica, k, va, d, fin, b: J?.b, comba: J?.comba, r, toca, kA, cae, alerta: est === 'corre' ? k : va !== null ? 1 : 0.4, x0: aPantalla(true, [K0, 0])[0], pasea: mio && quieta, g: aPantalla(false, guantes), vx, marca: nv === 'dificil' ? null : 0, roza: jugada?.roza ?? 0, alta: tiro?.como === 'picada' ? 1 : 0, sub: r && jugada.sub, amaga: est === 'traza' || est === 'carga', trazo: est === 'traza' || est === 'corre' ? trazo : null, mira: quieta ? mira : null, carga: est === 'carga' ? Math.min(1, (t - t0) / 800) : 0, guia, papeles, calma: quieto(), cartel: r && (jugada.roza ? '¡LA SACASTE!' : { gol: mio ? '¡GOL!' : 'GOL', ataja: mio ? 'LO ATAJÓ' : '¡ATAJADO!', palo: 'AL PALO', fuera: 'AFUERA' }[r]) });
  };
  // Primero la letra y las caras; después, la cancha. Si la foto tarda, se empieza igual.
  Promise.race([Promise.all([letras(), cara(quien, 34).then((q) => { chica = q; }), mio && cara(quien, 120).then((q) => { grande = q; })]), new Promise((ok) => setTimeout(ok, 1500))]).then(() => { est = mio ? 'cara' : 'listo'; t0 = anda(); if (mio) avisa(`Patea ${corto(quien)}`); else desde = t0; requestAnimationFrame(cuadro); });
  const con = dorsal ? ` con la ${dorsal}` : '', ficha = el('div', { class: 'td-quien' }, el('div', {}, el('small', {}, `${mio ? 'Patea' : 'Ataja'}${con}`), el('b', { class: 'tit' }, quien.n), el('span', {}, `${mio ? datoP(quien) : datoA(quien)}${(mio ? numP(quien).n : numA(quien).si) ? ' en Lanús' : ''}`)), !mio && boton);
  return { c, ficha, dice: instr };
}
// El que definió: el arquero si se ganó con una atajada; si no, el último que convirtió.
const definio = (e) => { if (e.l.length === e.v.length && e.v[e.v.length - 1] === 'ataja') return porId(e.arq); const i = e.l.lastIndexOf('gol'); return i < 0 ? null : porId(e.pat[i % e.pat.length]); };
function cerrar(e, m, bien) { if (e.cu) { if (avanza(e, bien)) { son('gana'); m.guardar(); } else m.cerrar(bien, { pts: bien ? 1 : 0.15 + e.i * 0.14, marca: e.v.filter((x) => x === 'ataja').length, d: { at: e.v.filter((x) => x === 'ataja').length, copa: bien } }); return; } const g = e.l.filter((x) => x === 'gol').length, at = e.v.filter((x) => x === 'ataja').length; m.cerrar(bien, { pts: bien ? 0.7 + Math.min(0.3, at * 0.1) : 0.2 + g * 0.04, marca: at, d: { at, limpio: bien && g === e.l.length } }); }
const puntos = (l, suyo) => el('ol', { class: 'td-puntos' }, Array.from({ length: Math.max(5, l.length) }, (_, i) => el('li', { class: l[i] ? (l[i] === 'gol' ? 'si' : 'no') : '', 'aria-label': l[i] ? (l[i] === 'gol' ? 'Gol' : suyo && l[i] === 'ataja' ? 'Atajado' : 'No fue gol') : 'Falta patear' })));

const escu = (n) => { if (n === LAN) return escudoLanus('esc-c'); const c = club(n); return !c.foto && ESCUDO_SUELTO[c.id] ? el('img', { src: ESCUDO_SUELTO[c.id], alt: '' }) : escudoDe(c); };
// El camino de Lanús: cada ronda, con el rival y cómo salió
const camino = (e) => el('ol', { class: 'td-camino' }, RONDAS.map(([t], i) => { const r = e.rs[i]?.[0], n = e.cu[i]?.[1]; return el('li', { class: r ? (r[0] > r[1] ? 'si' : 'no') : i === e.i ? 'va' : '' }, el('small', {}, t.replace(' de final', '')), n ? escu(n) : el('i', {}, '?'), el('b', {}, r ? `${r[0]}-${r[1]}` : '')); }));
const cruces = (e, i, de = 0, a = 99) => el('ul', { class: 'td-cruces' }, Array.from({ length: e.cu[i].length / 2 }, (_, k) => { const x = e.cu[i][k * 2], y = e.cu[i][k * 2 + 1], r = e.rs[i]?.[k]; return el('li', { class: k ? '' : 'mia' }, el('span', { class: r && r[0] < r[1] ? 'cae' : '' }, escu(x), x), el('b', {}, r ? `${r[0]}-${r[1]}` : 'vs'), el('span', { class: r && r[0] > r[1] ? 'cae' : '' }, y, escu(y))); }).slice(de, a));
const pasadas = (e, n) => n > 0 && el('details', { class: 'reglas' }, el('summary', {}, 'Resultados de la copa'), Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => el('div', {}, el('h3', { class: 'tit' }, RONDAS[i][0]), cruces(e, i))));
const datoP = (j) => { const q = numP(j), z = pieDe(j) === 'Zurdo' ? 'Zurdo. ' : ''; return z + ( q.n ? `${q.si} de ${q.n} ${q.n === 1 ? 'penal' : 'penales'}` : j.t[C.g] ? `Sin penales, ${plural(j.t[C.g], 'gol', 'goles')}` : 'Sin penales en Lanús'); }, datoA = (j) => { const q = numA(j); return q.si ? `${plural(q.si, 'penal atajado', 'penales atajados')}` : 'Sin penales atajados en Lanús'; };
const PUESTO = ['Ataja', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'];
// Tu lista: el arquero y los cinco que patean, en orden. Se toca un lugar para cambiarlo.
const lista = (e, elegir) => el('section', { class: 'td-lista' }, el('h3', { class: 'tit' }, 'Tu lista'), el('p', { class: 'chica' }, 'Tocá un lugar para cambiar al jugador o el orden.'), el('ol', {}, [e.arq, ...e.cinco].map((id, k) => { const j = porId(id); return el('li', {}, el('button', { type: 'button', onclick: () => { son('toque'); elegir(k); } }, el('span', { class: 'td-foto' }, mini(j), el('i', {}, camiseta(e, j))), el('span', {}, el('small', {}, PUESTO[k]), el('b', { class: 'tit' }, corto(j)), el('span', {}, k ? datoP(j) : datoA(j))))); })));
function cambiar(caja, e, m, k) {
  const l = elenco(e.ed)[k ? 'pat' : 'arq'], op = el('ul', { class: 'td-banco' }), busca = el('input', { type: 'search', placeholder: 'Buscar por apellido', 'aria-label': 'Buscar jugador', autocomplete: 'off' }); let n = 24;
  const pone = (j) => { if (!k) e.arq = j.id; else { const o = e.cinco.indexOf(j.id); if (o >= 0) e.cinco[o] = e.cinco[k - 1]; e.cinco[k - 1] = j.id; } alinea(e); son('da'); m.guardar(); m.ver(); document.querySelector('.td-lista')?.scrollIntoView({ block: 'center' }); };
  const pinta = () => { const q = norm(busca.value).split(/\s+/).filter(Boolean), v = l.filter((j) => q.every((p) => j.b.includes(p))); poner(op, v.slice(0, n).map((j) => { const o = k ? e.cinco.indexOf(j.id) : e.arq === j.id ? 0 : -1; return el('li', {}, el('button', { type: 'button', 'aria-pressed': String(o >= 0), onclick: () => pone(j) }, mini(j), el('span', {}, el('b', {}, j.n), el('span', {}, k ? datoP(j) : datoA(j))), o >= 0 && el('small', {}, PUESTO[k ? o + 1 : 0]))); }), !v.length && el('li', { class: 'chica' }, 'No hay nadie con ese nombre en esta lista.'), v.length > n && el('li', {}, el('button', { type: 'button', class: 'mas-b', onclick: () => { n += 40; pinta(); } }, 'Ver más'))); };
  busca.addEventListener('input', () => { n = 24; pinta(); }); pinta();
  poner(caja, el('button', { type: 'button', class: 'ver', onclick: () => m.ver() }, 'Volver sin cambiar'), el('h2', { class: 'tit' }, k ? `¿Quién patea ${PUESTO[k].toLowerCase()}?` : '¿Quién ataja?'), l.length > 12 && el('div', { class: 'buscar chico' }, busca), op); caja.scrollIntoView({ block: 'start' });
}
function verCopa(caja, e, m) {
  const [t, la] = RONDAS[e.i], n = e.cu[e.i].length / 2; poner(caja, el('div', { class: 'td-copa' }, copaDe('la Copa Argentina'), el('div', {}, el('h2', { class: 'tit' }, t), el('p', {}, e.i ? `${['', 'Pasaste los 32avos.', 'Ya estás en octavos.', 'Quedan ocho.', 'Estás entre los cuatro mejores.', 'A una tanda de la copa.'][e.i]} Ahora, ${e.riv}.` : e.ed === 'copa' ? 'El cuadro del sorteo 2027, con el plantel de hoy. Si perdés una tanda, quedás afuera.' : 'Con jugadores de toda la historia y un sorteo nuevo cada vez. Si perdés una tanda, quedás afuera.'))), camino(e),
    el('button', { type: 'button', class: 'boton td-jugar', onclick: () => { e.espera = false; son('toque'); m.guardar(); m.ver(); } }, `Jugar ${la} con ${e.riv}`), lista(e, (k) => cambiar(caja, e, m, k)),
    n > 1 && el('p', { class: 'td-ronda' }, `Si pasás, te toca el ganador de ${e.cu[e.i][2]} vs. ${e.cu[e.i][3]}.`), n > 2 && el('details', { class: 'reglas' }, el('summary', {}, 'El resto de la ronda'), cruces(e, e.i, 1)), pasadas(e, e.i), e.i > 0 && el('button', { type: 'button', class: 'boton claro', onclick: m.nueva }, 'Dejarla y empezar otra'));
}
function finCopa(caja, e, m) {
  const bien = e.fin === 'si', [g, r] = e.rs[e.i][0], A = porId(e.arq), H = bien && definio(e), donde = RONDAS[e.i][3], goles = Object.entries(e.go).filter(([id]) => porId(id)).sort((a, b) => b[1] - a[1]).slice(0, 5);
  poner(caja, final(m, { titulo: e.ed === 'copa' ? 'Copa Argentina 2027' : 'Copa Argentina histórica', numero: bien ? 'Campeón' : `${g}-${r}`, texto: bien ? `Le ganaste la final a ${e.riv}, ${g}-${r}` : `Quedaste afuera ${donde} con ${e.riv}`, cuadros: [e.rs.map(([[a, b]]) => (a > b ? 'v' : 'r')).join('')], nombre: 'copa-argentina', h: 'copa',
    extra: el('div', {}, bien && copaDe('la Copa Argentina'), H && retrato(H, camiseta(e, H)), e.at > 0 && el('p', {}, `${corto(A)} atajó ${plural(e.at, 'penal', 'penales')} en la copa.`), goles.length > 0 && el('p', {}, `Convirtieron ${goles.map(([id, n]) => `${corto(porId(id))} (${n})`).join(', ')}.`)), imagen: placa('reto', { como: bien ? 'gane' : 'perdi', juego: e.ed === 'copa' ? 'Copa Argentina 2027, por penales' : 'Copa Argentina histórica, por penales', numero: bien ? 'Campeón' : `${g}-${r}`, frase: bien ? 'Gané la copa con Lanús. ¿Vos podés?' : `Llegué hasta ${RONDAS[e.i][1]}. ¿Vos podés?` }) }), camino(e), pasadas(e, e.rs.length));
}

export function tandaJuego(raiz) {
  mesa(raiz, { clave: 'tanda', titulo: 'Copa Argentina', sub: 'Por penales, hasta la final', crear: (e, libre, modo) => (libre ? crearCopa(e, modo) : crearTanda(e)), pestanas: [...Object.entries(EDICIONES), ['hoy', 'El de hoy']],
    reglas: ['Son seis rondas, de los 32avos a la final, todas por penales y cada vez más difíciles. Si perdés, quedás afuera. La copa queda guardada: podés seguirla otro día.', 'La Copa 2027 usa el cuadro del sorteo de verdad y el plantel de hoy. En la Histórica elegís entre jugadores de todas las épocas y el cuadro se sortea cada vez.', 'Elegís al arquero y a los cinco que patean, en orden. Podés cambiarlos antes de cada ronda.', 'El de hoy es un solo cruce, igual para todos, y suma el sobre del día.', 'Primero pateás vos, después ataja tu arquero, y así.', 'Para patear, deslizá el dedo o el mouse desde la pelota hasta donde querés que vaya. Más rápido, más fuerte; si hacés una curva, sale con comba.', 'El arquero camina por la línea: pateale al lado que deja libre. Si va despacio, le da tiempo a llegar; si le das con todo, se puede ir afuera.', 'Para atajar, apoyá el dedo para que pateen y mové los guantes sin soltar. Con el mouse, los guantes siguen a la flecha.', 'El círculo dorado marca adónde va la pelota. Si la pelota toca los guantes, no es gol; cuando entra, la marca roja muestra por dónde pasó.', 'Los que mejor patearon penales en Lanús son más precisos al pegarle fuerte, y los arqueros que más atajaron llegan un poco más lejos.', 'Si empatan en cinco, siguen de a uno.'],
    pintar: (caja, e, m) => {
      if (e.cu) { if (e.cu[0].length !== 2 ** RONDAS.length || e.cu[0][0] !== LAN || !e.cinco || [e.arq, ...e.cinco].some((i) => !porId(i))) throw new Error('partida vieja'); if (!e.fin && !e.espera) { const ya = quienGano(e.l, e.v); if (ya !== null) cerrar(e, m, ya); } if (e.fin) { finCopa(caja, e, m); return; } if (e.espera) { verCopa(caja, e, m); return; } }
      const R = club(e.riv), g = e.l.filter((x) => x === 'gol').length, r = e.v.filter((x) => x === 'gol').length; if (!R || e.pat.some((i) => !porId(i)) || (e.ops ?? []).some((i) => !porId(i))) throw new Error('partida vieja');
      const ya = e.fin ? null : quienGano(e.l, e.v); if (ya !== null) cerrar(e, m, ya); // se fue justo en el último tiro
      const tablero = el('div', {}, el('p', { class: 'td-ronda' }, e.cu ? `${e.ed === 'copa' ? 'Copa 2027' : 'Copa histórica'}: ${RONDAS[e.i][0].toLowerCase()}` : 'El cruce de hoy'), el('div', { class: 'td-marca' }, el('div', {}, escudoLanus('esc-c'), el('b', {}, g), puntos(e.l)), el('div', {}, escudoDe(R), el('b', {}, r), puntos(e.v, true))));
      if (e.fin) { const at = e.v.filter((x) => x === 'ataja').length, A = porId(e.arq), H = e.fin === 'si' && definio(e); poner(caja, final(m, { titulo: 'Copa Argentina', numero: `${g}-${r}`, texto: e.fin === 'si' ? `Le ganaste a ${R.n}` : `Ganó ${R.n}`, cuadros: [e.l.map((x) => (x === 'gol' ? 'v' : 'r')).join(''), e.v.map((x) => (x === 'gol' ? 'g' : 'b')).join('')], nombre: 'copa-argentina', h: 'copa', extra: (H || at > 0) && el('div', {}, H && retrato(H, numeroDe(H)), at > 0 && el('p', {}, `${corto(A)} atajó ${at === 1 ? 'uno' : at}.`)), imagen: placa('reto', { como: e.fin === 'si' ? 'gane' : 'perdi', juego: 'Copa Argentina, por penales', numero: `${g}-${r}`, frase: e.fin === 'si' ? `Le gané a ${R.n} por penales. ¿Vos podés?` : `Perdí con ${R.n} por penales. ¿Vos podés?` }) }), tablero); return; }
      if (!e.arq) { poner(caja, tablero, el('p', { class: 'td-dice' }, 'Elegí quién ataja'), el('div', { class: 'td-arqs' }, e.ops.map(porId).map((j) => { const q = numA(j); return el('button', { type: 'button', onclick: () => { e.arq = j.id; son('toque'); m.guardar(); m.ver(); } }, mini(j), el('b', { class: 'tit' }, corto(j)), el('span', {}, `${plural(q.si, 'atajado', 'atajados')} de ${q.n}`)); }))); return; }
      const dice = el('p', { class: 'td-dice', role: 'status' }), q = jugar(e, m, (t) => poner(dice, t)); poner(dice, q.dice); poner(caja, tablero, q.c, dice, q.ficha);
    } });
  return 'Copa Argentina';
}
