// La tanda: una definición por penales. Se patea manteniendo apretado y soltando cuando el círculo se achica; se ataja tocando adonde va la pelota.
import { el, poner, mini, plural, escudoLanus, quieto } from './util.js';
import { D, C, P } from './datos.js';
import { mesa, final, semilla, tirar, uno, mezcla, porId, corto } from './mesa.js';
import { escudoDe } from './portadas.js';
import { placa } from './compartir.js';
import { enJuego, arqueroEn } from './penales.js';
import { son } from './premios.js';

// ---------- Quiénes patean y quiénes atajan: los números salen de la base ----------
const RIVALES = ['san-lorenzo', 'boca-juniors', 'velez-sarsfield', 'quilmes', 'platense', 'barracas-central', 'banfield', 'river-plate', 'racing-club', 'independiente', 'atletico-mineiro', 'junior', 'flamengo'];
let listas, de;
export function planteles() {
  if (de === D) return listas; de = D; const pat = new Map(), arq = new Map(), mas = (m, i, k) => { const x = m.get(i) ?? m.set(i, { i, n: 0, si: 0 }).get(i); x.n++; if (k) x.si++; };
  for (const x of enJuego(P.filter((p) => p.T.oficial))) { if (x.q === 0 && typeof x.quien === 'number') mas(pat, x.quien, x.r === 'convertido'); if (x.q === 1 && x.arq !== null && x.arq !== undefined) mas(arq, x.arq, x.r === 'atajado'); }
  for (const p of P) { const t = D.tandas?.[p.id]; if (!t || !p.T.oficial) continue; const a = arqueroEn(p, 999); if (a !== null) for (const x of t) if (x[0] === 1) mas(arq, a, x[2] === 'atajado'); }
  listas = { pat: [...pat.values()].filter((x) => x.si >= 4 && D.J[x.i].foto), arq: [...arq.values()].filter((x) => x.si >= 2 && D.J[x.i].foto && D.J[x.i].t[C.pj] >= 40), riv: RIVALES.map((id) => D.R.find((r) => r.id === id)).filter((r) => r?.foto) };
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

// ---------- El dibujo ----------
const W = 360, H = 306, PISO = 192, X = (u) => 180 + 134 * u, Y = (v) => PISO - 98 * v, BOLA = [180, 270], suave = (k) => 1 - (1 - k) ** 3;
const humo = new Image(); humo.src = 'humo.webp';
function arco(x, golpe) {
  const dz = (px, py) => { if (!golpe) return 0; const d = Math.hypot(px - golpe.x, py - golpe.y); return golpe.a * Math.exp(-(d * d) / 900); };
  x.strokeStyle = '#ffffff4d'; x.lineWidth = 0.8;
  for (let i = 0; i <= 20; i++) { x.beginPath(); for (let k = 0; k <= 10; k++) { const px = X(-1) + (268 * i) / 20, py = Y(1) + (98 * k) / 10, d = dz(px, py); k ? x.lineTo(px + (px - 180) * 0.02 * d, py - d) : x.moveTo(px, py - d); } x.stroke(); }
  for (let k = 0; k <= 8; k++) { x.beginPath(); for (let i = 0; i <= 24; i++) { const px = X(-1) + (268 * i) / 24, py = Y(1) + (98 * k) / 8, d = dz(px, py); i ? x.lineTo(px + (px - 180) * 0.02 * d, py - d) : x.moveTo(px, py - d); } x.stroke(); }
  x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X(-1) - 2, PISO + 1); x.lineTo(X(-1) - 2, Y(1) - 2); x.lineTo(X(1) + 2, Y(1) - 2); x.lineTo(X(1) + 2, PISO + 1); x.stroke();
}
function fondo(x) {
  x.fillStyle = '#2A0810'; x.fillRect(0, 0, W, PISO); if (humo.complete && humo.naturalWidth) { x.globalAlpha = 0.85; x.drawImage(humo, 0, -20, W, PISO + 24); x.globalAlpha = 1; }
  for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#1F6B45' : '#237A4F'; const a = PISO + 114 * (i / 6) ** 1.4, b = PISO + 114 * ((i + 1) / 6) ** 1.4; x.fillRect(0, a, W, b - a + 1); }
  x.strokeStyle = '#ffffffa0'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, PISO + 2); x.lineTo(W, PISO + 2); x.moveTo(8, 240); x.lineTo(W - 8, 240); x.moveTo(36, PISO + 2); x.lineTo(8, 240); x.moveTo(W - 36, PISO + 2); x.lineTo(W - 8, 240); x.stroke(); x.fillStyle = '#ffffffc0'; x.beginPath(); x.ellipse(BOLA[0], BOLA[1] + 11, 7, 2.5, 0, 0, 7); x.fill();
}
const palo = (x, a, b, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
// El arquero. k: cuánto va de la volada (0 parado, 1 llegó con las manos a hasta).
function arquero(x, hasta, k, ropa, t) {
  const du = hasta ? X(hasta[0]) - 180 : 0, ang = hasta ? Math.sign(du) * Math.min(1, Math.abs(du) / 62) * 1.25 * k : 0, brazo = 46, cx = 180 + (hasta ? (X(hasta[0]) - Math.sin(ang) * brazo - 180) * k : Math.sin(t / 420) * 5), cy0 = PISO - 38, cy = hasta ? cy0 + (Math.min(PISO - 14, Y(hasta[1]) + Math.cos(ang) * brazo) - cy0) * k : cy0 + Math.abs(Math.sin(t / 210)) * 1.5;
  x.fillStyle = '#0000003a'; x.beginPath(); x.ellipse(cx, PISO + 3, 20, 4, 0, 0, 7); x.fill();
  x.save(); x.translate(cx, cy); x.rotate(ang); const a = hasta ? k : 0, piel = '#D9A583';
  palo(x, [-6, 14], [-9 - 5 * a, 36], 7, '#1A1216'); palo(x, [6, 14], [9 + 3 * a, 36 - 7 * a], 7, '#1A1216');
  for (const s of [-1, 1]) { const mx = s * (21 - 14 * a), my = 2 - 46 * a; palo(x, [s * 10, -14], [(s * 10 + mx) / 2 + s * 4 * (1 - a), (my - 14) / 2 + 2], 6.5, ropa); palo(x, [(s * 10 + mx) / 2 + s * 4 * (1 - a), (my - 14) / 2 + 2], [mx, my], 6, ropa); x.fillStyle = '#fff'; x.beginPath(); x.arc(mx, my, 5, 0, 7); x.fill(); }
  x.fillStyle = ropa; x.beginPath(); x.roundRect(-12, -20, 24, 36, 7); x.fill(); x.fillStyle = '#0000001f'; x.fillRect(-12, 6, 24, 5); x.fillStyle = piel; x.beginPath(); x.arc(0, -30, 8, 0, 7); x.fill(); x.fillStyle = '#2B1B17'; x.beginPath(); x.arc(0, -32, 8.2, Math.PI, 0); x.fill(); x.restore();
}
// El que patea, de espaldas. k: cuánto va de la carrera.
function pateador(x, k, camiseta, numero) {
  const px = 112 + 42 * k, py = 262 - 6 * k, paso = Math.sin(k * 16) * (k > 0 && k < 1 ? 9 : 0), tiro = k >= 1 ? 1 : 0; x.fillStyle = '#0000003a'; x.beginPath(); x.ellipse(px, py + 30, 18, 4, 0, 0, 7); x.fill();
  palo(x, [px - 5, py], [px - 7 - paso, py + 28], 7, '#1A1216'); palo(x, [px + 5, py], [px + 7 + paso + 12 * tiro, py + 28 - 6 * tiro], 7, '#1A1216'); palo(x, [px - 11, py - 30], [px - 19 + paso * 0.5, py - 8], 6, camiseta); palo(x, [px + 11, py - 30], [px + 18 + paso * 0.5, py - 10], 6, camiseta);
  x.fillStyle = camiseta; x.beginPath(); x.roundRect(px - 13, py - 38, 26, 40, 7); x.fill(); x.fillStyle = camiseta === '#7A1F2B' ? '#fff' : '#35070F'; x.font = '400 17px Anton, sans-serif'; x.textAlign = 'center'; x.fillText(numero, px, py - 13); x.fillStyle = '#D9A583'; x.beginPath(); x.arc(px, py - 47, 8, 0, 7); x.fill(); x.fillStyle = '#2B1B17'; x.beginPath(); x.arc(px, py - 48, 8.3, Math.PI * 0.9, Math.PI * 2.1); x.fill();
}
function pelota(x, px, py, r, g) { x.save(); x.translate(px, py); x.rotate(g); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = '#35070F'; for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; x.beginPath(); x.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.2, 0, 7); x.fill(); } x.beginPath(); x.arc(0, 0, r * 0.3, 0, 7); x.fill(); x.restore(); }

const DICE = { mio: { gol: '¡Gol!', ataja: 'Lo atajó', palo: 'Al palo', fuera: 'Afuera' }, suyo: { gol: 'Gol de ellos', ataja: '¡Atajado!', fuera: 'La tiró afuera' } };
function jugar(e, m, avisa) {
  const nv = e.nv ?? 'normal', mio = e.l.length === e.v.length, n = mio ? e.l.length : e.v.length, quien = mio ? porId(e.pat[n % e.pat.length]) : porId(e.arq), rival = D.R.find((r) => r.id === e.riv), nP = mio && numP(quien), nA = !mio && numA(quien);
  const c = el('canvas', { class: 'td-campo', tabindex: 0, role: 'application', 'aria-label': mio ? 'Arco. Con las flechas apuntás; mantené la barra espaciadora y soltala para patear.' : 'Arco. Con las flechas elegís el lugar y con la barra te tirás.' }), x = c.getContext('2d'), dpr = Math.min(3, devicePixelRatio || 1), boton = el('button', { type: 'button', class: 'boton' }, 'Que patee'); c.width = W * dpr; c.height = H * dpr;
  let mira = mio ? [0.6, 0.45] : [0, 0.45], est = 'listo', t0 = 0, jugada = null, toque = null, tToque = 0; const tiro = mio ? null : tiroRival(e, nv), anda = () => performance.now();
  const lugar = (ev) => { const r = c.getBoundingClientRect(), px = ((ev.clientX - r.left) / r.width) * W, py = ((ev.clientY - r.top) / r.height) * H; return [Math.max(-1.05, Math.min(1.05, (px - 180) / 134)), Math.max(0.04, Math.min(1.04, (PISO - py) / 98))]; };
  const carga = () => { if (est !== 'listo') return; est = 'carga'; t0 = anda(); son('toque'); }, suelta = () => { if (est !== 'carga') return; const r = circulo(anda() - t0, nP, n); jugada = patear(e, mira, r, nv); est = 'corre'; t0 = anda(); avisa(''); };
  const larga = () => { if (est !== 'listo') return; est = 'corre'; t0 = anda(); boton.disabled = true; avisa('¡Tocá adonde va!'); c.focus({ preventScroll: true }); }, tirate = () => { if (toque || !['corre', 'vuela'].includes(est)) return; toque = [Math.max(-0.95, Math.min(0.95, mira[0])), Math.min(0.92, mira[1])]; tToque = anda(); };
  c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (est === 'carga') return; mira = lugar(ev); if (mio) { try { c.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } carga(); } else if (est === 'listo') larga(); else tirate(); });
  c.addEventListener('pointermove', (ev) => { if (mio && (est === 'carga' || (est === 'listo' && ev.pointerType === 'mouse'))) mira = lugar(ev); }); c.addEventListener('pointerup', () => mio && suelta()); c.addEventListener('pointercancel', () => { if (est === 'carga') est = 'listo'; }); c.addEventListener('contextmenu', (ev) => ev.preventDefault());
  c.addEventListener('keydown', (ev) => { const p = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[ev.key]; if (p) { ev.preventDefault(); mira = [Math.max(-1, Math.min(1, mira[0] + p[0])), Math.max(0.05, Math.min(1, mira[1] + p[1]))]; } else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (ev.repeat) return; if (mio) carga(); else if (est === 'listo') larga(); else tirate(); } }); c.addEventListener('keyup', (ev) => { if (mio && (ev.key === ' ' || ev.key === 'Enter')) suelta(); });
  boton.addEventListener('click', larga);
  const CARRERA = mio ? 380 : 900, termina = (r) => { est = 'fin'; t0 = anda(); son(mio ? (r === 'gol' ? 'bien' : 'mal') : r === 'gol' ? 'mal' : 'bien'); avisa(DICE[mio ? 'mio' : 'suyo'][r], (r === 'gol') === mio); (mio ? e.l : e.v).push(r); m.guardar(); setTimeout(() => { if (!c.isConnected) return; const g = quienGano(e.l, e.v); if (g !== null) cerrar(e, m, g); m.ver(); }, quieto() ? 900 : 1350); };
  const cuadro = () => {
    if (!c.isConnected) return; const t = anda(); let pel = [...BOLA, 13, 0], kArq = 0, aArq = null, golpe = null, carrera = 0;
    if (est === 'corre') { carrera = Math.min(1, (t - t0) / CARRERA); if (carrera >= 1) { est = 'vuela'; t0 += CARRERA; } }
    const T = mio ? 560 : tiro.T; if (est === 'vuela' || est === 'fin') carrera = 1;
    if (est === 'vuela') { const k = Math.min(1, (t - t0) / T); if (!mio && !jugada && (toque || k >= 1)) jugada = atajar(tiro, toque, toque ? tToque - t0 : 0, nA ? nA.si / nA.n : 0.2); const b = (jugada ?? tiro).b, s = mio ? suave(k) : k ** 0.85; pel = [BOLA[0] + (X(b[0]) - BOLA[0]) * s, BOLA[1] + (Y(b[1]) - BOLA[1]) * s - Math.sin(Math.PI * s) * 16, 13 - 6.5 * s, k * 9]; if (k >= 1) termina(jugada.r); }
    if (mio && jugada && (est === 'vuela' || est === 'fin')) { aArq = jugada.k; kArq = est === 'fin' ? 1 : suave(Math.max(0, Math.min(1, (t - t0 - 90) / 430))); }
    if (!mio && toque) { aArq = toque; kArq = suave(Math.min(1, (t - tToque) / 300)); }
    if (est === 'fin') { const q = jugada.r, d = t - t0, b = jugada.b; if (q === 'gol') { golpe = { x: X(b[0]), y: Y(b[1]), a: quieto() ? 0 : 13 * Math.exp(-d / 260) * Math.cos(d / 70) }; pel = [X(b[0]), Math.min(PISO - 5, Y(b[1]) + (d / 300) ** 2 * 26), 6.5, 9]; } else if (q === 'fuera') pel = [X(b[0]) + Math.sign(b[0]) * d * 0.02, Y(b[1]) - (b[1] > 1 ? d * 0.03 : 0), Math.max(3, 6.5 - d * 0.004), 9 + d * 0.01]; else { const s = Math.sign(b[0]) || 1; pel = [X(b[0]) + (q === 'palo' ? -s : s) * d * 0.05, Math.min(PISO + 44, Y(b[1]) + (d / 300) ** 2 * 30), 6.5 + Math.min(5, d * 0.006), 9 + d * 0.012]; } }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); fondo(x); arco(x, golpe); const delante = est === 'fin' && jugada.r !== 'gol'; if (jugada?.r === 'gol' && est === 'fin') pelota(x, ...pel);
    arquero(x, aArq, kArq, mio ? '#3E7C86' : '#8A93A6', t); if (!(jugada?.r === 'gol' && est === 'fin') || delante) { if (est !== 'fin' || delante) pelota(x, ...pel); }
    pateador(x, carrera, mio ? '#7A1F2B' : '#F1ECEC', mio ? '9' : '10');
    if (mio && (est === 'listo' || est === 'carga')) { const r = est === 'carga' ? circulo(t - t0, nP, n) : circulo(0, nP, n); x.strokeStyle = est === 'carga' ? (r < 0.14 ? '#7CF0A8' : '#fff') : '#ffffff90'; x.lineWidth = est === 'carga' ? 3 : 2; x.beginPath(); x.ellipse(X(mira[0]), Y(mira[1]), r * 98, r * 98, 0, 0, 7); x.stroke(); x.fillStyle = '#F0CD86'; x.beginPath(); x.arc(X(mira[0]), Y(mira[1]), 3, 0, 7); x.fill(); }
    if (!mio && toque === null && document.activeElement === c && c.matches(':focus-visible')) { x.strokeStyle = '#F0CD86'; x.lineWidth = 2; x.beginPath(); x.arc(X(mira[0]), Y(mira[1]), 10, 0, 7); x.stroke(); }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  const ficha = el('div', { class: 'td-quien' }, mini(quien), el('div', {}, el('small', {}, mio ? 'Patea' : 'Ataja'), el('b', { class: 'tit' }, quien.n), el('span', {}, mio ? `${nP.si} de ${nP.n} penales en Lanús` : `${plural(nA.si, 'penal atajado', 'penales atajados')} en Lanús`)), !mio && boton);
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
