// La tanda: una definición por penales. Se patea manteniendo apretado y soltando cuando el círculo se achica; se ataja moviendo los guantes con el dedo o el mouse.
import { el, poner, mini, plural, escudoLanus, quieto } from './util.js';
import { D, C, P } from './datos.js';
import { mesa, final, semilla, tirar, uno, mezcla, porId, corto } from './mesa.js';
import { escudoDe } from './portadas.js';
import { placa } from './compartir.js';
import { enJuego, arqueroEn } from './penales.js';
import { son } from './premios.js';
import { pantalla, cara, letras, retrato, aPantalla, alArco, LADO } from './retro.js';

// ---------- Quiénes patean y quiénes atajan: los números salen de la base ----------
const RIVALES = ['san-lorenzo', 'boca-juniors', 'velez-sarsfield', 'quilmes', 'platense', 'barracas-central', 'banfield', 'river-plate', 'racing-club', 'independiente', 'atletico-mineiro', 'junior', 'flamengo'];
// El número que más usó en Lanús, contado partido por partido.
export function numeroDe(j) { const c = new Map(); for (const a of j.ap) { const d = (a[1] ?? a)[5]; if (d) c.set(d, (c.get(d) || 0) + 1); } return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; }
let listas, de;
export function planteles() {
  if (de === D) return listas; de = D; const pat = new Map(), arq = new Map(), mas = (m, i, k) => { const x = m.get(i) ?? m.set(i, { i, n: 0, si: 0 }).get(i); x.n++; if (k) x.si++; };
  for (const x of enJuego(P.filter((p) => p.T.oficial))) { if (x.q === 0 && typeof x.quien === 'number') mas(pat, x.quien, x.r === 'convertido'); if (x.q === 1 && x.arq !== null && x.arq !== undefined) mas(arq, x.arq, x.r === 'atajado'); }
  for (const p of P) { const t = D.tandas?.[p.id]; if (!t || !p.T.oficial) continue; const a = arqueroEn(p, 999); if (a !== null) for (const x of t) if (x[0] === 1) mas(arq, a, x[2] === 'atajado'); }
  // Solo los que tienen número de camiseta en la base: antes de 1949 no se usaba, y de algunos de los 70 y 80 no está el dato.
  listas = { pat: [...pat.values()].filter((x) => x.si >= 4 && D.J[x.i].foto && numeroDe(D.J[x.i])), arq: [...arq.values()].filter((x) => x.si >= 2 && D.J[x.i].foto && D.J[x.i].t[C.pj] >= 40 && numeroDe(D.J[x.i])), riv: RIVALES.map((id) => D.R.find((r) => r.id === id)).filter((r) => r?.foto) };
  return listas;
}
const numP = (j) => planteles().pat.find((x) => x.i === j.i), numA = (j) => planteles().arq.find((x) => x.i === j.i);

// ---------- Las cuentas (sin pantalla) ----------
// El arco va de -1 a 1 de ancho y de 0 a 1 de alto. ANCHO pasa el ancho a la misma medida que el alto.
export const ANCHO = 1.37;
const lejos = (a, b) => Math.hypot((a[0] - b[0]) * ANCHO, a[1] - b[1]);
export const azar = (e, n, q) => ({ s: semilla(`${e.b}-${n}-${q}`) });
const SUBE = { facil: 1, normal: 0, dificil: -1 };
// El círculo de puntería: cuánto se puede desviar el tiro según cuándo se suelta.
export const circulo = (ms, pj, n) => { const buen = pj ? (pj.si + 2) / (pj.n + 4) : 0.7, max = 0.86 - 0.22 * buen, vuelta = Math.max(620, 1050 - n * 45); return 0.045 + (max - 0.045) * (1 + Math.cos((2 * Math.PI * ms) / vuelta)) / 2 + Math.max(0, ms - 3200) / 9000; };
// Tu tiro. Devuelve adónde va la pelota, adónde se tira el arquero y qué pasó.
export function patear(e, mira, r, nv) {
  const a = azar(e, e.l.length, 'pat'), g = tirar(a) * Math.PI * 2, d = r * Math.sqrt(tirar(a)), b = [mira[0] + (Math.cos(g) * d) / ANCHO, Math.max(0.03, mira[1] + Math.sin(g) * d)];
  const lado = Math.abs(b[0]) < 0.24 ? 0 : Math.sign(b[0]), lee = tirar(a) < 0.3 - 0.1 * SUBE[nv], z = tirar(a), va = lee ? lado : z < 0.42 ? -1 : z < 0.84 ? 1 : 0, k = [va * (0.42 + 0.34 * tirar(a)), va ? 0.1 + 0.34 * tirar(a) + (lee ? b[1] * 0.25 : 0) : 0.5];
  const fuera = Math.abs(b[0]) > 1.02 || b[1] > 1.02, palo = !fuera && (Math.abs(b[0]) > 0.965 || b[1] > 0.95);
  return { b, k, r: fuera ? 'fuera' : palo ? 'palo' : lejos(b, k) < 0.3 ? 'ataja' : 'gol' };
}
// El tiro del rival: adónde va y cuánto tarda en llegar.
export function tiroRival(e, nv) {
  const n = e.v.length, a = azar(e, n, 'riv'), c = tirar(a) < 0.16, l = tirar(a) < 0.5 ? -1 : 1, b = [c ? (tirar(a) - 0.5) * 0.4 : l * (0.36 + 0.54 * tirar(a)), 0.05 + 0.8 * tirar(a) ** 1.3]; if (tirar(a) < 0.07) { if (tirar(a) < 0.5) b[0] = l * 1.12; else b[1] = 1.16; }
  return { b, T: Math.max(AJUSTE.T * 0.8, AJUSTE.T - n * 16) + AJUSTE.sube * SUBE[nv] };
}
// Tus guantes: g y meta van en medidas del arco (-1 a 1 de ancho, 0 a 1 de alto). Siguen al dedo, pero con un tope de velocidad.
const EN = [106, 94]; export const RAPIDO = { facil: 420, normal: 340, dificil: 310 }; // puntos de la pantalla por medida del arco, y por segundo
export const AJUSTE = { T: 640, sube: 70, cerca: 21 }; // cuánto tarda el tiro, cuánto cambia con la dificultad y hasta dónde llegan los guantes
export const QUIETAS = [0, 0.45];
export function sigue(g, meta, ms, nv) { const d = [(meta[0] - g[0]) * EN[0], (meta[1] - g[1]) * EN[1]], l = Math.hypot(...d), k = l ? Math.min(1, (RAPIDO[nv] * ms) / 1000 / l) : 0; return [g[0] + (meta[0] - g[0]) * k, g[1] + (meta[1] - g[1]) * k]; }
// Si al patear ya estabas corrido para un lado, te la cambian de palo.
export const engana = (tiro, g) => { if (Math.abs(g[0]) > 0.3 && Math.sign(g[0]) === Math.sign(tiro.b[0]) && Math.abs(tiro.b[0]) > 0.24) tiro.b[0] *= -1; };
// Lo que pasa cuando llega la pelota, según dónde están los guantes.
export function atajar({ b }, g, buen = 0.2) { return { b, r: Math.abs(b[0]) > 1 || b[1] > 1 ? 'fuera' : Math.hypot((b[0] - g[0]) * EN[0], (b[1] - g[1]) * EN[1]) < AJUSTE.cerca + Math.min(7, buen * 22) ? 'ataja' : 'gol' }; }
// null si sigue; true o false si ya hay ganador.
export function quienGano(l, v) { const g = l.filter((x) => x === 'gol').length, r = v.filter((x) => x === 'gol').length, n = Math.max(l.length, v.length); if (n <= 5) { if (g > r + 5 - v.length) return true; if (r > g + 5 - l.length) return false; return l.length === 5 && v.length === 5 && g !== r ? g > r : null; } return l.length === v.length && g !== r ? g > r : null; }
export function crearTanda(e) { const q = planteles(); Object.assign(e, { b: e.s, riv: uno(e, q.riv).id, ops: mezcla(e, q.arq).slice(0, 3).map((x) => D.J[x.i].id), arq: '', pat: mezcla(e, q.pat).slice(0, 12).map((x) => D.J[x.i].id), l: [], v: [] }); }

// ---------- En la pantalla (los dibujos están en retro.js) ----------
const papelitos = () => Array.from({ length: 80 }, (_, i) => ({ x: Math.random() * LADO, y: -Math.random() * 150, v: 50 + Math.random() * 55, f: Math.random() * 6, c: ['#F0CD86', '#FFFFFF', '#A33A47'][i % 3] }));
const DICE = { mio: { gol: '¡Gol!', ataja: 'Lo atajó', palo: 'Al palo', fuera: 'Afuera' }, suyo: { gol: 'Gol de ellos', ataja: '¡Atajado!', fuera: 'La tiró afuera' } };
const CARA = 1300; // cuánto se ve la cara antes de patear
function jugar(e, m, avisa) {
  const nv = e.nv ?? 'normal', mio = e.l.length === e.v.length, n = mio ? e.l.length : e.v.length, quien = mio ? porId(e.pat[n % e.pat.length]) : porId(e.arq), rival = D.R.find((r) => r.id === e.riv), nP = mio && numP(quien), nA = !mio && numA(quien), dorsal = numeroDe(quien);
  const V = pantalla(), boton = el('button', { type: 'button', class: 'boton' }, 'Que patee'), instr = mio ? 'Mantené apretado donde querés patear y soltá cuando el círculo esté chico.' : `${n ? '' : `Patea ${rival.n}. `}Tocá para que pateen y, sin soltar, mové los guantes hasta ${nv === 'dificil' ? 'la pelota' : 'el círculo dorado'}.`;
  const c = el('div', { class: 'td-campo', tabindex: 0, role: 'application', 'aria-label': mio ? 'Arco. Con las flechas apuntás; mantené la barra espaciadora y soltala para patear.' : 'Arco. Con la barra hacés que pateen y con las flechas movés los guantes.' }, V.c);
  let mira = mio ? [0.6, 0.45] : [0, 0.45], est = 'espera', t0 = 0, jugada = null, antes = 0, guantes = [...QUIETAS], meta = [...QUIETAS], vx = 0, dedo = null, papeles = null, seguir = null, chica = null, grande = null; const tiro = mio ? null : tiroRival(e, nv), anda = () => performance.now();
  const lugar = (ev) => { const r = c.getBoundingClientRect(), [u, v] = alArco(mio, ((ev.clientX - r.left) / r.width) * LADO, ((ev.clientY - r.top) / r.height) * LADO); return [Math.max(-1.05, Math.min(1.05, u)), Math.max(0.04, Math.min(1.04, v))]; };
  const listo = () => { if (est !== 'cara') return false; est = 'listo'; avisa(instr); return true; };
  const carga = () => { if (est !== 'listo') return; est = 'carga'; t0 = anda(); son('toque'); }, suelta = () => { if (est !== 'carga') return; const r = circulo(anda() - t0, nP, n); jugada = patear(e, mira, r, nv); est = 'corre'; t0 = anda(); avisa(''); };
  const larga = () => { if (est !== 'listo') return; est = 'corre'; t0 = anda(); boton.disabled = true; avisa('¡Mové los guantes!'); c.focus({ preventScroll: true }); };
  // Con el mouse, los guantes van adonde está la flecha. Con el dedo se mueven lo mismo que el dedo (un poco más), así la mano no tapa la pelota.
  const lleva = (u, v) => { meta = [Math.max(-1, Math.min(1, u)), Math.max(0.08, Math.min(1, v))]; }, teclas = new Set(), FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const apura = () => { if (est !== 'fin') return false; if (anda() - t0 > 600) seguir?.(); return true; }; // después del tiro, un toque pasa al siguiente
  c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (est === 'espera' || est === 'carga' || listo() || apura()) return; try { c.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } if (mio) { if (est === 'listo') mira = lugar(ev); carga(); return; } if (ev.pointerType === 'mouse') lleva(...lugar(ev)); else dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, m: [...meta] }; if (est === 'listo') larga(); });
  c.addEventListener('pointermove', (ev) => { if (!mio) { if (ev.pointerType === 'mouse') lleva(...lugar(ev)); else if (dedo?.id === ev.pointerId) { const w = c.clientWidth || 1, z = (1.5 * LADO) / w; lleva(dedo.m[0] + ((ev.clientX - dedo.x) * z) / 106, dedo.m[1] - ((ev.clientY - dedo.y) * z) / 94); } return; } if ( (est === 'carga' || (est === 'listo' && ev.pointerType === 'mouse'))) mira = lugar(ev); }); c.addEventListener('pointerup', () => { dedo = null; if (mio) suelta(); }); c.addEventListener('pointercancel', () => { if (est === 'carga') est = 'listo'; }); c.addEventListener('contextmenu', (ev) => ev.preventDefault());
  c.addEventListener('keydown', (ev) => { if (!mio && FLECHAS[ev.key]) { ev.preventDefault(); teclas.add(ev.key); return; } const p = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[ev.key]; if (p) { ev.preventDefault(); mira = [Math.max(-1, Math.min(1, mira[0] + p[0])), Math.max(0.05, Math.min(1, mira[1] + p[1]))]; } else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (ev.repeat || est === 'espera' || listo() || apura()) return; if (mio) carga(); else larga(); } }); c.addEventListener('blur', () => teclas.clear()); c.addEventListener('keyup', (ev) => { teclas.delete(ev.key); if (mio && (ev.key === ' ' || ev.key === 'Enter')) suelta(); });
  boton.addEventListener('click', larga);
  const CARRERA = mio ? 640 : 900, T = mio ? 560 : tiro.T;
  const termina = (r) => { est = 'fin'; t0 = anda(); const bien = (r === 'gol') === mio; son(bien ? 'bien' : 'mal'); if (bien && !quieto()) papeles = papelitos(); avisa(DICE[mio ? 'mio' : 'suyo'][r], bien); (mio ? e.l : e.v).push(r); m.guardar(); let ya = false; seguir = () => { if (ya || !c.isConnected) return; ya = true; const g = quienGano(e.l, e.v); if (g !== null) cerrar(e, m, g); m.ver(); }; setTimeout(seguir, quieto() ? 900 : 2300); };
  const cuadro = () => {
    if (!c.isConnected) return; requestAnimationFrame(cuadro); if (document.hidden || !c.clientWidth) return; const t = anda();
    if (est === 'cara') { if (t - t0 < CARA) { V.presenta(quien, dorsal, grande, quieto() ? 1 : (t - t0) / 260); return; } listo(); }
    let k = 0, va = null, d = 0, fin = null;
    if (est === 'corre') { k = Math.min(1, (t - t0) / CARRERA); if (k >= 1) { est = 'vuela'; t0 += CARRERA; son('golpe'); if (!mio) engana(tiro, guantes); } }
    const dt = Math.min(50, t - antes); antes = t; if (!mio && est !== 'fin') { for (const q of teclas) lleva(meta[0] + (FLECHAS[q][0] * dt) / 260, meta[1] + (FLECHAS[q][1] * dt) / 290); const de = guantes[0]; guantes = sigue(guantes, meta, dt, nv); vx += ((dt ? ((guantes[0] - de) * 106000) / dt : 0) - vx) * 0.25; }
    if (est === 'vuela') { k = 1; va = Math.min(1, (t - t0) / T); d = t - t0; if (!mio && !jugada && va >= 1) jugada = atajar(tiro, guantes, nA ? nA.si / nA.n : 0.2); if (va >= 1) termina(jugada.r); }
    if (est === 'fin') { k = 1; va = 1; fin = t - t0; d = T + fin; }
    const r = est === 'fin' ? jugada.r : null, ataja = jugada?.r === 'ataja';
    // El arquero de ellos sale con el tiro
    let toca = null, kA = 0, cae = 0; if (mio && va !== null && d > 90) { toca = aPantalla(true, ataja ? jugada.b : jugada.k); kA = Math.min(1, (d - 90) / 430); cae = Math.max(0, d - 520); }
    if (papeles) for (const q of papeles) { q.y += (q.v * dt) / 1000; q.x += Math.sin(t / 260 + q.f) * 0.3; }
    let M = null; if (mio && (est === 'listo' || est === 'carga')) { const q = circulo(est === 'carga' ? t - t0 : 0, nP, n); M = [...mira, q, est === 'carga' && q < 0.14]; }
    V.pinta({ mio, t, riv: e.riv, n: dorsal, im: chica, k, va, d, fin, b: (jugada ?? tiro)?.b, r, toca, kA, cae, alerta: est === 'corre' ? k : va !== null ? 1 : 0, g: aPantalla(false, guantes), vx, marca: { facil: 0, normal: 0.2, dificil: null }[nv], amaga: est === 'carga', mira: M, papeles, calma: quieto(), cartel: r && { gol: mio ? '¡GOL!' : 'GOL', ataja: mio ? 'LO ATAJÓ' : '¡ATAJADO!', palo: 'AL PALO', fuera: 'AFUERA' }[r] });
  };
  // Primero la letra y las caras; después, la cancha. Si la foto tarda, se empieza igual.
  Promise.race([Promise.all([letras(), cara(quien, 34).then((q) => { chica = q; }), mio && cara(quien, 120).then((q) => { grande = q; })]), new Promise((ok) => setTimeout(ok, 1500))]).then(() => { est = mio ? 'cara' : 'listo'; t0 = anda(); if (mio) avisa(`Patea ${corto(quien)}`); requestAnimationFrame(cuadro); });
  const con = dorsal ? ` con la ${dorsal}` : '', ficha = el('div', { class: 'td-quien' }, el('div', {}, el('small', {}, `${mio ? 'Patea' : 'Ataja'}${con}`), el('b', { class: 'tit' }, quien.n), el('span', {}, mio ? `${nP.si} de ${nP.n} penales en Lanús` : `${plural(nA.si, 'penal atajado', 'penales atajados')} en Lanús`)), !mio && boton);
  return { c, ficha, dice: instr };
}
// El que definió: el arquero si se ganó con una atajada; si no, el último que convirtió.
const definio = (e) => { if (e.l.length === e.v.length && e.v[e.v.length - 1] === 'ataja') return porId(e.arq); const i = e.l.lastIndexOf('gol'); return i < 0 ? null : porId(e.pat[i % e.pat.length]); };
function cerrar(e, m, bien) { const g = e.l.filter((x) => x === 'gol').length, at = e.v.filter((x) => x === 'ataja').length; m.cerrar(bien, { pts: bien ? 0.7 + Math.min(0.3, at * 0.1) : 0.2 + g * 0.04, marca: at, d: { at, limpio: bien && g === e.l.length } }); }
const puntos = (l, suyo) => el('ol', { class: 'td-puntos' }, Array.from({ length: Math.max(5, l.length) }, (_, i) => el('li', { class: l[i] ? (l[i] === 'gol' ? 'si' : 'no') : '', 'aria-label': l[i] ? (l[i] === 'gol' ? 'Gol' : suyo && l[i] === 'ataja' ? 'Atajado' : 'No fue gol') : 'Falta patear' })));

export function tandaJuego(raiz) {
  mesa(raiz, { clave: 'tanda', titulo: 'La tanda', sub: 'Pateá cinco y atajá cinco', crear: crearTanda, niveles: [['normal', 'Normal'], ['facil', 'Fácil'], ['dificil', 'Difícil']],
    reglas: ['Una definición por penales: pateás vos, después ataja tu arquero, y así.', 'Para patear, mantené apretado en el arco. El círculo se agranda y se achica: la pelota cae adentro del círculo, así que soltá cuando esté chico.', 'Bien al ángulo es más difícil de atajar, pero se puede ir afuera.', 'Para atajar, tocá para que pateen y mové los guantes con el dedo o el mouse hasta la pelota. Si te corrés a un costado antes de que patee, te la cambian de palo.', 'Los pateadores con mejor porcentaje en Lanús tienen el círculo más chico, y los arqueros que más penales atajaron llegan un poco más lejos.', 'El círculo dorado marca adónde va la pelota. En Difícil no aparece: hay que seguir la sombra en el pasto.', 'Si empatan en cinco, siguen de a uno.'],
    pintar: (caja, e, m) => {
      const R = D.R.find((r) => r.id === e.riv), g = e.l.filter((x) => x === 'gol').length, r = e.v.filter((x) => x === 'gol').length; if (!R || e.pat.some((i) => !porId(i)) || e.ops.some((i) => !porId(i))) throw new Error('partida vieja');
      const ya = e.fin ? null : quienGano(e.l, e.v); if (ya !== null) cerrar(e, m, ya); // se fue justo en el último tiro
      const tablero = el('div', { class: 'td-marca' }, el('div', {}, escudoLanus('esc-c'), el('b', {}, g), puntos(e.l)), el('div', {}, escudoDe(R), el('b', {}, r), puntos(e.v, true)));
      if (e.fin) { const at = e.v.filter((x) => x === 'ataja').length, A = porId(e.arq), H = e.fin === 'si' && definio(e); poner(caja, final(m, { titulo: 'La tanda', numero: `${g}-${r}`, texto: e.fin === 'si' ? `Le ganaste a ${R.n}` : `Ganó ${R.n}`, cuadros: [e.l.map((x) => (x === 'gol' ? 'v' : 'r')).join(''), e.v.map((x) => (x === 'gol' ? 'g' : 'b')).join('')], nombre: 'la-tanda', h: 'tanda', extra: (H || at > 0) && el('div', {}, H && retrato(H, numeroDe(H)), at > 0 && el('p', {}, `${corto(A)} atajó ${at === 1 ? 'uno' : at}.`)), imagen: placa('reto', { como: e.fin === 'si' ? 'gane' : 'perdi', juego: 'La tanda', numero: `${g}-${r}`, frase: e.fin === 'si' ? `Le gané a ${R.n} por penales. ¿Vos podés?` : `Perdí con ${R.n} por penales. ¿Vos podés?` }) }), tablero); return; }
      if (!e.arq) { poner(caja, tablero, el('p', { class: 'td-dice' }, 'Elegí quién ataja'), el('div', { class: 'td-arqs' }, e.ops.map(porId).map((j) => { const q = numA(j); return el('button', { type: 'button', onclick: () => { e.arq = j.id; son('toque'); m.guardar(); m.ver(); } }, mini(j), el('b', { class: 'tit' }, corto(j)), el('span', {}, `${plural(q.si, 'atajado', 'atajados')} de ${q.n}`)); }))); return; }
      const dice = el('p', { class: 'td-dice', role: 'status' }), q = jugar(e, m, (t, bien) => { poner(dice, t); dice.className = `td-dice ${bien !== undefined ? 'sin-ver' : ''}`; }); poner(dice, q.dice); poner(caja, tablero, q.c, dice, q.ficha);
    } });
  return 'La tanda';
}
