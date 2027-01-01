// La tanda: una definición por penales. Se patea manteniendo apretado y soltando cuando el círculo se achica; se ataja tocando adonde va la pelota.
import { el, poner, mini, plural, escudoLanus, quieto } from './util.js';
import { D, C, P } from './datos.js';
import { mesa, final, semilla, tirar, uno, mezcla, porId, corto } from './mesa.js';
import { escudoDe } from './portadas.js';
import { placa } from './compartir.js';
import { enJuego, arqueroEn } from './penales.js';
import { son } from './premios.js';
import { escena, pateador, arquero, girar, SIN_GIRO, AX, AY, PUNTO } from './escena.js';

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
  return { b, T: Math.max(560, 760 - n * 22) + 120 * SUBE[nv] };
}
// Tu atajada. t: milisegundos desde que salió el tiro (negativo si te tiraste antes); toque: adónde, o null.
export function atajar(tiro, toque, t, buen = 0.2) {
  const b = [...tiro.b], fuera = Math.abs(b[0]) > 1 || b[1] > 1; if (toque && t < -260 && !fuera && Math.sign(toque[0]) === Math.sign(b[0]) && Math.abs(b[0]) > 0.24) b[0] = -b[0];
  if (fuera) return { b, r: 'fuera' }; if (!toque) return { b, r: 'gol' };
  const queda = tiro.T - t, llega = queda >= 240 ? 1 : Math.max(0, queda / 240); return { b, r: lejos(b, toque) < (0.25 + Math.min(0.07, buen * 0.22)) * llega ? 'ataja' : 'gol' };
}
// null si sigue; true o false si ya hay ganador.
export function quienGano(l, v) { const g = l.filter((x) => x === 'gol').length, r = v.filter((x) => x === 'gol').length, n = Math.max(l.length, v.length); if (n <= 5) { if (g > r + 5 - v.length) return true; if (r > g + 5 - l.length) return false; return l.length === 5 && v.length === 5 && g !== r ? g > r : null; } return l.length === v.length && g !== r ? g > r : null; }
export function crearTanda(e) { const q = planteles(); Object.assign(e, { b: e.s, riv: uno(e, q.riv).id, ops: mezcla(e, q.arq).slice(0, 3).map((x) => D.J[x.i].id), arq: '', pat: mezcla(e, q.pat).slice(0, 12).map((x) => D.J[x.i].id), l: [], v: [] }); }

// ---------- En la pantalla (la cancha y los cuerpos están en escena.js) ----------
// Las cámaras: [dónde está, adónde mira, cuánto abarca]
const LEJOS = [[0.4, 3.3, 23.6], [-0.1, 0.75, 0], 0.204], AL_QUE_PATEA = [[1.3, 1.95, 17.2], [-0.05, 1.25, 10.4], 0.27], AL_ARQUERO = (x) => [[x * 0.45, 1.7, 9.2], [x * 0.85, 0.95, 0], 0.27];
const mezclar = (a, b, k) => a.map((v, i) => (Array.isArray(v) ? mezclar(v, b[i], k) : v + (b[i] - v) * k)), suave = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
const papelitos = () => Array.from({ length: 90 }, (_, i) => ({ x: (Math.random() - 0.5) * 11, y: 3 + Math.random() * 5, z: -1 + Math.random() * 13, v: 0.8 + Math.random() * 0.9, f: Math.random() * 6, c: [[0.94, 0.8, 0.52], [1, 1, 1], [0.64, 0.23, 0.28]][i % 3] }));
const DICE = { mio: { gol: '¡Gol!', ataja: 'Lo atajó', palo: 'Al palo', fuera: 'Afuera' }, suyo: { gol: 'Gol de ellos', ataja: '¡Atajado!', fuera: 'La tiró afuera' } };
function jugar(e, m, avisa) {
  const nv = e.nv ?? 'normal', mio = e.l.length === e.v.length, n = mio ? e.l.length : e.v.length, quien = mio ? porId(e.pat[n % e.pat.length]) : porId(e.arq), rival = D.R.find((r) => r.id === e.riv), nP = mio && numP(quien), nA = !mio && numA(quien), dorsal = numeroDe(quien);
  const marca = el('canvas', { class: 'td-mira', 'aria-hidden': 'true' }), x = marca.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), boton = el('button', { type: 'button', class: 'boton' }, 'Que patee');
  const c = el('div', { class: 'td-campo', tabindex: 0, role: 'application', 'aria-label': mio ? 'Arco. Con las flechas apuntás; mantené la barra espaciadora y soltala para patear.' : 'Arco. Con las flechas elegís el lugar y con la barra te tirás.' }, marca);
  let E = null, lado = 0, mira = mio ? [0.6, 0.45] : [0, 0.45], est = 'listo', t0 = 0, jugada = null, toque = null, tToque = 0, estela = [], giro = SIN_GIRO, antes = 0, papeles = null, seguir = null; const tiro = mio ? null : tiroRival(e, nv), anda = () => performance.now();
  const lugar = (ev) => { const r = c.getBoundingClientRect(), [u, v] = E.alArco((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height); return [Math.max(-1.05, Math.min(1.05, u)), Math.max(0.04, Math.min(1.04, v))]; };
  const carga = () => { if (est !== 'listo' || !E) return; est = 'carga'; t0 = anda(); son('toque'); }, suelta = () => { if (est !== 'carga') return; const r = circulo(anda() - t0, nP, n); jugada = patear(e, mira, r, nv); est = 'corre'; t0 = anda(); avisa(''); };
  const larga = () => { if (est !== 'listo' || !E) return; est = 'corre'; t0 = anda(); boton.disabled = true; avisa('¡Tocá adonde va!'); c.focus({ preventScroll: true }); }, tirate = () => { if (toque || !['corre', 'vuela'].includes(est)) return; toque = [Math.max(-0.95, Math.min(0.95, mira[0])), Math.min(0.92, mira[1])]; tToque = anda(); };
  const apura = () => { if (est !== 'fin') return false; if (anda() - t0 > 600) seguir?.(); return true; }; // después del tiro, un toque pasa al siguiente
  c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (!E || est === 'carga' || apura()) return; if (est === 'listo' || !mio) mira = lugar(ev); if (mio) { try { c.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } carga(); } else if (est === 'listo') larga(); else tirate(); });
  c.addEventListener('pointermove', (ev) => { if (E && mio && (est === 'carga' || (est === 'listo' && ev.pointerType === 'mouse'))) mira = lugar(ev); }); c.addEventListener('pointerup', () => mio && suelta()); c.addEventListener('pointercancel', () => { if (est === 'carga') est = 'listo'; }); c.addEventListener('contextmenu', (ev) => ev.preventDefault());
  c.addEventListener('keydown', (ev) => { const p = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[ev.key]; if (p) { ev.preventDefault(); mira = [Math.max(-1, Math.min(1, mira[0] + p[0])), Math.max(0.05, Math.min(1, mira[1] + p[1]))]; } else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (ev.repeat || apura()) return; if (mio) carga(); else if (est === 'listo') larga(); else tirate(); } }); c.addEventListener('keyup', (ev) => { if (mio && (ev.key === ' ' || ev.key === 'Enter')) suelta(); });
  boton.addEventListener('click', larga);
  const CARRERA = mio ? 640 : 900, T = mio ? 560 : tiro.T;
  const termina = (r) => { est = 'fin'; t0 = anda(); const bien = (r === 'gol') === mio; son(bien ? 'bien' : 'mal'); if (bien && !quieto()) papeles = papelitos(); avisa(DICE[mio ? 'mio' : 'suyo'][r], bien); (mio ? e.l : e.v).push(r); m.guardar(); let ya = false; seguir = () => { if (ya || !c.isConnected) return; ya = true; const g = quienGano(e.l, e.v); if (g !== null) cerrar(e, m, g); m.ver(); }; setTimeout(seguir, quieto() ? 900 : 2300); };
  // Dónde está la pelota. s: milisegundos desde que le pegaron; d: desde que terminó la jugada.
  const bola = (k, d) => {
    const R = 0.115; if (k === null) return [0, R, PUNTO]; const b = (jugada ?? tiro).b, B = [b[0] * AX, Math.max(R, b[1] * AY)], s = mio ? k * (1.25 - 0.25 * k) : k ** 0.94, alza = 0.3 + 0.35 * b[1]; if (d === null) return [B[0] * s, R + (B[1] - R) * s + Math.sin(Math.PI * s) * alza, PUNTO * (1 - s) + 0.1 * s];
    const g = d / 1000, cae = (y0, v) => { let y = y0 + v * g - 4.9 * g * g; if (y < R) { const tp = (v + Math.sqrt(v * v + 19.6 * Math.max(0, y0 - R))) / 9.8, u = g - tp, w = 1.9; y = Math.max(R, R + w * u - 4.9 * u * u); } return y; }, freno = 1 - Math.exp(-g * 2.6), lad = Math.sign(b[0]) || 1;
    if (jugada.r === 'gol') { const fondo = 0.62 + 0.9 * (1 - b[1]); return [B[0] + lad * 0.1 * freno, cae(B[1], 0), 0.1 - fondo * Math.min(1, g * 7) + 0.25 * freno * (g > 0.2 ? 1 : 0)]; }
    if (jugada.r === 'fuera') return [B[0] * (1 + g * 0.55), Math.max(R, B[1] + (b[1] > 1 ? 1.4 : 0.3) * g - 2.4 * g * g), Math.max(-5.6, -g * 15)];
    return jugada.r === 'palo' ? [B[0] - lad * 1.6 * freno, cae(B[1], 1.2), 0.2 + 4.2 * freno] : [B[0] + lad * 1.5 * freno, cae(B[1], 1.6), 0.3 + 2.6 * freno];
  };
  const cuadro = () => {
    if (!c.isConnected) return; requestAnimationFrame(cuadro); const t = anda(), w = c.clientWidth; if (!w || document.hidden) return; const px = Math.round(Math.min(1100, w * dpr)); E.tam(px); if (lado !== px) { lado = px; marca.width = marca.height = px; }
    let kCorre = 0, kVa = null, dPega = 0, dFin = null, golpe = null;
    if (est === 'corre') { kCorre = Math.min(1, (t - t0) / CARRERA); if (kCorre >= 1) { est = 'vuela'; t0 += CARRERA; son('golpe'); } }
    if (est === 'vuela') { kCorre = 1; kVa = Math.min(1, (t - t0) / T); dPega = t - t0; if (!mio && !jugada && (toque || kVa >= 1)) jugada = atajar(tiro, toque, toque ? tToque - t0 : 0, nA ? nA.si / nA.n : 0.2); if (kVa >= 1) termina(jugada.r); }
    if (est === 'fin') { kCorre = 1; kVa = 1; dFin = t - t0; dPega = T + dFin; }
    const r = est === 'fin' ? jugada.r : null, p = bola(kVa, dFin), ataja = jugada?.r === 'ataja', enMetros = (q) => [q[0] * AX, q[1] * AY];
    if (r === 'gol') golpe = { x: p[0], y: jugada.b[1] * AY, a: quieto() ? 0 : 0.42 * Math.exp(-dFin / 330) * Math.cos(dFin / 85) * Math.min(1, dFin / 60) };
    // El arquero: el del rival sale con el tiro; el tuyo, cuando tocás
    let toca = null, kA = 0, cae = 0; if (mio && kVa !== null) { const d = dPega - 90; if (d > 0) { toca = enMetros(ataja ? jugada.b : jugada.k); kA = Math.min(1, d / 430); cae = Math.max(0, d - 430); } } else if (!mio && toque) { toca = enMetros(ataja ? jugada.b : toque); const d = t - tToque; kA = Math.min(1, d / 300); cae = Math.max(0, d - 300); }
    const A = arquero(t, { toca, k: kA, cae, alerta: est === 'corre' ? suave(kCorre) : kVa !== null ? 1 : 0, final: r && r !== 'gol' ? 'festeja' : null }), Q = pateador(t, { k: kCorre, d: dPega, amaga: est === 'carga' ? t - t0 : 0, CARRERA, final: r });
    // La cámara se acerca al que la resolvió
    const cerca = !r || quieto() ? null : mio && r !== 'ataja' ? AL_QUE_PATEA : r === 'ataja' ? AL_ARQUERO(jugada.b[0] * AX) : null, [ojo, a, ancho] = cerca ? mezclar(LEJOS, cerca, suave((dFin - 260) / 900)) : LEJOS; E.vista(ojo, a, ancho);
    const dt = Math.min(50, t - antes); antes = t; if (kVa !== null) giro = girar(giro, mio ? -0.5 : 0.5, -dt * (est === 'vuela' ? 0.028 : 0.028 * Math.exp(-dFin / 500))); if (est === 'vuela' && !quieto()) { estela.push(p); if (estela.length > 9) estela.shift(); } else if (estela.length) estela.shift();
    if (papeles) for (const q of papeles) { q.y -= (q.v * dt) / 1000; q.x += Math.sin(t / 260 + q.f) * 0.006; if (q.y < 0.02) q.y = 0.02; }
    const bien = r && (r === 'gol') === mio;
    E.pinta({ t, figuras: [{ ...A, ropa: mio ? 'rival' : 'buzo', n: mio ? null : dorsal, larga: true }, { ...Q, ropa: mio ? 'lanus' : e.riv, n: mio ? dorsal : null }], bola: { p, giro }, estela, golpe, salta: quieto() ? 0 : bien ? 1 : 0.22, papeles: papeles?.map((q) => ({ p: [q.x, q.y, q.z], c: q.c })) });
    x.clearRect(0, 0, px, px); const [fx, fy, esc] = E.aPantalla([mira[0] * AX, mira[1] * AY, 0]), X = fx * px, Y = fy * px, punto = (q) => { x.fillStyle = '#F0CD86'; x.beginPath(); x.arc(X, Y, q * (px / 360), 0, 7); x.fill(); };
    if (mio && (est === 'listo' || est === 'carga')) { const q = circulo(est === 'carga' ? t - t0 : 0, nP, n), u = esc * px, chico = est === 'carga' && q < 0.14; x.beginPath(); x.ellipse(X, Y, (q / ANCHO) * AX * u, q * AY * u, 0, 0, 7); x.fillStyle = chico ? '#7CF0A830' : '#ffffff14'; x.fill(); x.strokeStyle = est === 'carga' ? (chico ? '#7CF0A8' : '#fff') : '#ffffffa0'; x.lineWidth = (est === 'carga' ? 3 : 2) * (px / 360); x.stroke(); punto(3); }
    if (!mio && !toque && est !== 'fin' && document.activeElement === c && c.matches(':focus-visible')) { x.strokeStyle = '#F0CD86'; x.lineWidth = 2 * (px / 360); x.beginPath(); x.arc(X, Y, 10 * (px / 360), 0, 7); x.stroke(); }
  };
  // Primero la letra de los números; después, la cancha
  document.fonts.load('400 60px Anton', '9').catch(() => {}).then(() => { try { E = escena(); } catch (q) { console.error(q); } if (!E) { avisa('Este navegador no puede mostrar la cancha. Probá con otro más nuevo.'); boton.disabled = true; return; } c.prepend(E.c); E.vista(...LEJOS); requestAnimationFrame(cuadro); });
  const con = dorsal ? ` con la ${dorsal}` : '', ficha = el('div', { class: 'td-quien' }, mini(quien), el('div', {}, el('small', {}, `${mio ? 'Patea' : 'Ataja'}${con}`), el('b', { class: 'tit' }, quien.n), el('span', {}, mio ? `${nP.si} de ${nP.n} penales en Lanús` : `${plural(nA.si, 'penal atajado', 'penales atajados')} en Lanús`)), !mio && boton);
  return { c, ficha, dice: mio ? 'Mantené apretado donde querés patear y soltá cuando el círculo esté chico.' : n ? 'Tocá el arco para que pateen. Cuando salga el tiro, tocá adonde va la pelota.' : `Patea ${rival.n}. Tocá el arco para empezar y, cuando salga el tiro, tocá adonde va la pelota.` };
}
function cerrar(e, m, bien) { const g = e.l.filter((x) => x === 'gol').length, at = e.v.filter((x) => x === 'ataja').length; m.cerrar(bien, { pts: bien ? 0.7 + Math.min(0.3, at * 0.1) : 0.2 + g * 0.04, marca: at, d: { at, limpio: bien && g === e.l.length } }); }
const puntos = (l, suyo) => el('ol', { class: 'td-puntos' }, Array.from({ length: Math.max(5, l.length) }, (_, i) => el('li', { class: l[i] ? (l[i] === 'gol' ? 'si' : 'no') : '', 'aria-label': l[i] ? (l[i] === 'gol' ? 'Gol' : suyo && l[i] === 'ataja' ? 'Atajado' : 'No fue gol') : 'Falta patear' })));

export function tandaJuego(raiz) {
  mesa(raiz, { clave: 'tanda', titulo: 'La tanda', sub: 'Pateá cinco y atajá cinco', crear: crearTanda, niveles: [['normal', 'Normal'], ['facil', 'Fácil'], ['dificil', 'Difícil']],
    reglas: ['Una definición por penales: pateás vos, después ataja tu arquero, y así.', 'Para patear, mantené apretado en el arco. El círculo se agranda y se achica: la pelota cae adentro del círculo, así que soltá cuando esté chico.', 'Bien al ángulo es más difícil de atajar, pero se puede ir afuera.', 'Para atajar, tocá adonde va la pelota apenas sale. Si te tirás mucho antes, te la cambian de palo.', 'Los pateadores con mejor porcentaje en Lanús tienen el círculo más chico, y los arqueros que más penales atajaron llegan un poco más lejos.', 'Si empatan en cinco, siguen de a uno.'],
    pintar: (caja, e, m) => {
      const R = D.R.find((r) => r.id === e.riv), g = e.l.filter((x) => x === 'gol').length, r = e.v.filter((x) => x === 'gol').length; if (!R || e.pat.some((i) => !porId(i)) || e.ops.some((i) => !porId(i))) throw new Error('partida vieja');
      const ya = e.fin ? null : quienGano(e.l, e.v); if (ya !== null) cerrar(e, m, ya); // se fue justo en el último tiro
      const tablero = el('div', { class: 'td-marca' }, el('div', {}, escudoLanus('esc-c'), el('b', {}, g), puntos(e.l)), el('div', {}, escudoDe(R), el('b', {}, r), puntos(e.v, true)));
      if (e.fin) { const at = e.v.filter((x) => x === 'ataja').length, A = porId(e.arq); poner(caja, final(m, { titulo: 'La tanda', numero: `${g}-${r}`, texto: e.fin === 'si' ? `Le ganaste a ${R.n}` : `Ganó ${R.n}`, cuadros: [e.l.map((x) => (x === 'gol' ? 'v' : 'r')).join(''), e.v.map((x) => (x === 'gol' ? 'g' : 'b')).join('')], nombre: 'la-tanda', h: 'tanda', extra: at > 0 && el('p', {}, `${corto(A)} atajó ${at === 1 ? 'uno' : at}.`), imagen: placa('reto', { como: e.fin === 'si' ? 'gane' : 'perdi', juego: 'La tanda', numero: `${g}-${r}`, frase: e.fin === 'si' ? `Le gané a ${R.n} por penales. ¿Vos podés?` : `Perdí con ${R.n} por penales. ¿Vos podés?` }) }), tablero); return; }
      if (!e.arq) { poner(caja, tablero, el('p', { class: 'td-dice' }, 'Elegí quién ataja'), el('div', { class: 'td-arqs' }, e.ops.map(porId).map((j) => { const q = numA(j); return el('button', { type: 'button', onclick: () => { e.arq = j.id; son('toque'); m.guardar(); m.ver(); } }, mini(j), el('b', { class: 'tit' }, corto(j)), el('span', {}, `${plural(q.si, 'atajado', 'atajados')} de ${q.n}`)); }))); return; }
      const dice = el('p', { class: 'td-dice', role: 'status' }), q = jugar(e, m, (t, bien) => { poner(dice, t); dice.className = `td-dice ${t && bien !== undefined ? (bien ? 'bien' : 'mal') : ''}`; }); poner(dice, q.dice); poner(caja, tablero, q.c, dice, q.ficha);
    } });
  return 'La tanda';
}
