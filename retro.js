// El dibujo de La tanda: estilo de videojuego viejo, en una pantalla de 240 x 240 puntos que después se agranda.
// Cuando pateás se ve al nuestro de espaldas; cuando atajás, tus guantes. Las caras salen de la foto de cada uno.
import { ruta } from './util.js';
import { MARCOS } from './marcos.js';
import { corto } from './mesa.js';

export const LADO = 240;
const MIX = (a, b, k) => a + (b - a) * k, cla = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), su = (k) => { k = cla(k); return k * k * (3 - 2 * k); }, sale = (k) => 1 - (1 - cla(k)) ** 3, OSC = '#1B0A0E', ORO = '#F0CD86';
const lienzo = (w, h = w, lee = false) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: lee }); };
// El arco en la pantalla, visto desde cada lado: centro, medio ancho, piso y alto
const ARCO = { mio: { x: 120, w: 86, y: 112, h: 62 }, suyo: { x: 120, w: 106, y: 212, h: 124 } }, PELOTA = { mio: [126, 212, 6], suyo: [120, 129, 3] };
export const aPantalla = (mio, [u, v]) => { const a = ARCO[mio ? 'mio' : 'suyo']; return [a.x + u * a.w, a.y - v * a.h]; };
export const alArco = (mio, x, y) => { const a = ARCO[mio ? 'mio' : 'suyo']; return [(x - a.x) / a.w, (a.y - y) / a.h]; };

// ---------- Camisetas: [cómo se pinta en un cuadrado de 256, manga, pantalón, medias] ----------
const liso = (c) => (x) => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); }, rayas = (a, b, n = 7) => (x) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect((i * 256) / n, 0, 256 / n + 1, 256); } }, aros = (a, b, n = 6) => (x) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, (i * 256) / n, 256, 256 / n + 1); } }, franja = (a, b, y = 100, h = 62) => (x) => { liso(a)(x); x.fillStyle = b; x.fillRect(0, y, 256, h); };
const banda = (a, b) => (x) => { liso(a)(x); x.strokeStyle = b; x.lineWidth = 52; x.beginPath(); x.moveTo(20, -20); x.lineTo(236, 276); x.stroke(); }, uve = (a, b) => (x) => { liso(a)(x); x.strokeStyle = b; x.lineWidth = 34; x.beginPath(); x.moveTo(10, 10); x.lineTo(128, 150); x.lineTo(246, 10); x.stroke(); };
const ROPA = {
  lanus: [liso('#8E2433'), '#8E2433', '#FFFFFF', '#8E2433'], 'san-lorenzo': [rayas('#12306B', '#C8202F'), '#12306B', '#12306B', '#12306B'], 'boca-juniors': [franja('#123A80', '#F4C300'), '#123A80', '#123A80', '#123A80'], 'velez-sarsfield': [uve('#FFFFFF', '#1E4FA3'), '#FFFFFF', '#FFFFFF', '#FFFFFF'], quilmes: [liso('#FFFFFF'), '#FFFFFF', '#1E3A78', '#FFFFFF'], platense: [franja('#FFFFFF', '#6B4226'), '#FFFFFF', '#6B4226', '#FFFFFF'],
  'barracas-central': [rayas('#D22630', '#FFFFFF'), '#D22630', '#FFFFFF', '#D22630'], banfield: [rayas('#0B7A3B', '#FFFFFF'), '#0B7A3B', '#FFFFFF', '#0B7A3B'], 'river-plate': [banda('#FFFFFF', '#D4202C'), '#FFFFFF', '#141414', '#FFFFFF'], 'racing-club': [rayas('#6FB7E6', '#FFFFFF'), '#6FB7E6', '#16284A', '#6FB7E6'], independiente: [liso('#D4141E'), '#D4141E', '#16284A', '#D4141E'], 'atletico-mineiro': [rayas('#151515', '#FFFFFF'), '#151515', '#151515', '#FFFFFF'], junior: [rayas('#D22630', '#FFFFFF'), '#D22630', '#1E3A78', '#FFFFFF'], flamengo: [aros('#C4121F', '#151515'), '#151515', '#FFFFFF', '#C4121F'],
  rival: [liso('#F2B51D'), '#F2B51D', '#1B1B1B', '#F2B51D'],
};
const BUZO = '#5B6E80', PIEL = '#D9A583', PELO = '#2B1B17';

// Dibuja liso en una hoja aparte y lo pasa a puntos: sin bordes borrosos y con una línea oscura alrededor.
let O; const pix = (x, dib, borde = OSC, [X, Y, W, H] = [0, 0, LADO, LADO]) => {
  O ??= lienzo(LADO, LADO, true); X = Math.round(cla(X, 0, LADO - 1)); Y = Math.round(cla(Y, 0, LADO - 1)); W = Math.round(Math.min(W, LADO - X)); H = Math.round(Math.min(H, LADO - Y)); if (W < 1 || H < 1) return;
  O.clearRect(X, Y, W, H); O.save(); O.beginPath(); O.rect(X, Y, W, H); O.clip(); dib(O); O.restore();
  const d = O.getImageData(X, Y, W, H), p = d.data, on = new Uint8Array(W * H), c = borde && [1, 3, 5].map((i) => parseInt(borde.slice(i, i + 2), 16)); for (let i = 0; i < on.length; i++) on[i] = p[i * 4 + 3] > 110 ? 1 : 0;
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { if (on[i]) p[i * 4 + 3] = 255; else if (c && ((a && on[i - 1]) || (a < W - 1 && on[i + 1]) || (j && on[i - W]) || (j < H - 1 && on[i + W]))) { p[i * 4] = c[0]; p[i * 4 + 1] = c[1]; p[i * 4 + 2] = c[2]; p[i * 4 + 3] = 255; } else p[i * 4 + 3] = 0; }
  O.putImageData(d, X, Y); x.drawImage(O.canvas, X, Y, W, H, X, Y, W, H);
};
const letra = (x, s, X, Y, alto, color, { max = 232, al = 'center', borde = OSC } = {}) => pix(x, (q) => { q.font = `400 ${alto}px Anton`; const w = q.measureText(s).width; if (w > max) q.font = `400 ${Math.floor((alto * max) / w)}px Anton`; q.textAlign = al; q.textBaseline = 'alphabetic'; q.fillStyle = color; q.fillText(s, X, Y); }, borde, [0, Y - alto * 1.25, LADO, alto * 1.6]);

// Letras y números chicos, punto por punto: la tipografía de la app no se lee a este tamaño.
const PUNTOS = Object.fromEntries('M#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...# O.###.|#...#|#...#|#...#|#...#|#...#|.###. E#####|#....|#....|####.|#....|#....|##### N#...#|##..#|##..#|#.#.#|#..##|#..##|#...# T#####|..#..|..#..|..#..|..#..|..#..|..#.. G.###.|#...#|#....|#.###|#...#|#...#|.###. R####.|#...#|#...#|####.|#.#..|#..#.|#...# A.###.|#...#|#...#|#####|#...#|#...#|#...# L#....|#....|#....|#....|#....|#....|##### U#...#|#...#|#...#|#...#|#...#|#...#|.###. Ú..##.|.....|#...#|#...#|#...#|#...#|.###. S.####|#....|#....|.###.|....#|....#|####. 0.###.|#...#|#...#|#...#|#...#|#...#|.###. 1.##|###|.##|.##|.##|.##|.## 2.###.|#...#|....#|..##.|.#...|#....|##### 3####.|....#|....#|.###.|....#|....#|####. 4#..#.|#..#.|#..#.|#####|...#.|...#.|...#. 5#####|#....|####.|....#|....#|#...#|.###. 6.###.|#....|####.|#...#|#...#|#...#|.###. 7#####|....#|...#.|...#.|..#..|..#..|..#.. 8.###.|#...#|#...#|.###.|#...#|#...#|.###. 9.###.|#...#|#...#|.####|....#|....#|.###.'.split(' ').map((s) => [s[0], s.slice(1).split('|')]));
const puntea = (x, s, X, Y, z, color) => { x.fillStyle = color; for (const k of s) { const l = PUNTOS[k]; if (l) l.forEach((f, j) => [...f].forEach((v, i) => v === '#' && x.fillRect(X + i * z, Y + j * z, z, z))); X += ((l?.[0].length ?? 2) + 1) * z; } return X; }, largo = (s, z) => [...s].reduce((a, k) => a + ((PUNTOS[k]?.[0].length ?? 2) + 1) * z, -z);

// ---------- La tribuna, los carteles y el pasto ----------
function gente(alto, cual) { // dos tandas de hinchas, para que no salten todos a la vez
  const x = lienzo(LADO, alto + 8); let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647, de = (l) => l[(z() * l.length) | 0], f = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  for (let j = 0; j * 8 < alto + 8; j++) for (let i = -1; i < 36; i++) { const X = i * 7 + (j % 2 ? 3 : 0), Y = j * 8 + 2, r = de(['#7A1F2B', '#8E2433', '#7A1F2B', '#A33A47', '#5E1722', '#EADFDF']), p = de(['#C99674', '#B07E5E', '#D9A583']), pelo = de(['#22130F', '#3A241B', '#140C0A']), arriba = z() < 0.14; if ((i + j) % 2 === cual) continue; f(r, X, Y + 4, 6, 4); f(p, X + 1, Y, 4, 4); f(pelo, X + 1, Y, 4, 1); if (arriba) { f(p, X - 1, Y - 2, 1, 4); f(p, X + 6, Y - 2, 1, 4); } }
  x.globalCompositeOperation = 'source-atop'; for (let j = 0; j < alto; j += 2) { x.fillStyle = `rgba(20,4,8,${0.72 * (1 - j / alto)})`; x.fillRect(0, j, LADO, 2); } return x.canvas;
}
const carteles = (x, y, h) => { x.fillStyle = '#35070F'; x.fillRect(0, y, LADO, h); x.fillStyle = ORO; x.fillRect(0, y, LADO, 1); puntea(x, 'MOMENTO GRANATE', Math.round(120 - largo('MOMENTO GRANATE', 1) / 2), y + 4, 1, ORO); for (const X of [58, 182]) puntea(x, 'LANÚS', Math.round(X - largo('LANÚS', 1) / 2), y + 4, 1, '#FFFFFF'); };
const pasto = (x, y) => { let Y = y, h = 5, i = 0; while (Y < LADO) { x.fillStyle = i++ % 2 ? '#2A8A50' : '#237A46'; x.fillRect(0, Math.round(Y), LADO, Math.ceil(h) + 1); Y += h; h *= 1.22; } let s = 11; const z = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 420; k++) { const a = y + (LADO - y) * z(); x.fillStyle = z() < 0.5 ? '#1F6E3F' : '#33975A'; x.fillRect((z() * LADO) | 0, a | 0, 1, a > y + 60 ? 2 : 1); } };
const raya = (x, ...p) => pix(x, (q) => { q.strokeStyle = '#E9F2EA'; q.lineWidth = p[0]; q.beginPath(); p.slice(1).forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.stroke(); }, null);
// Las líneas siguen las medidas de verdad (área chica a 5,5 m, penal a 11, área grande a 16,5): desde acá, sus costados quedan afuera de la pantalla.
const ALTO = { true: 70, false: 88 };
function fondo(mio) {
  const x = lienzo(LADO), yT = ALTO[mio], yP = yT + 14; carteles(x, yT, 14); pasto(x, yP);
  if (mio) { raya(x, 2, [0, 113], [LADO, 113]); raya(x, 2, [0, 149], [LADO, 149]); pix(x, (q) => { q.fillStyle = '#E9F2EA'; q.beginPath(); q.ellipse(126, 218, 7, 2.5, 0, 0, 7); q.fill(); }, null); }
  else { pix(x, (q) => { q.strokeStyle = '#E9F2EA'; q.lineWidth = 1.2; q.beginPath(); q.ellipse(120, 121, 50, 7, 0, Math.PI, 0); q.stroke(); q.fillStyle = '#E9F2EA'; q.beginPath(); q.ellipse(120, 131, 5, 1.6, 0, 0, 7); q.fill(); }, null); raya(x, 2, [0, 121], [LADO, 121]); raya(x, 3, [0, 150], [LADO, 150]); raya(x, 5, [0, 213], [LADO, 213]); x.fillStyle = 'rgba(10,40,22,.28)'; x.fillRect(0, 216, LADO, 24); }
  return x.canvas;
}
const red = (x, g) => { // g: { x, y, a } el empujón de la pelota
  const { w, y: Y1, h } = ARCO.mio, Y0 = Y1 - h, mover = (X, Y) => { if (!g?.a) return [X, Y]; const k = Math.exp(-((X - g.x) ** 2 + (Y - g.y) ** 2) / 420) * g.a; return [X + Math.sign(g.x - 120) * 5 * k, Y - 9 * k]; }, L = (p, q) => { x.beginPath(); for (let i = 0; i <= 12; i++) { const k = i / 12, [a, b] = mover(MIX(p[0], q[0], k), MIX(p[1], q[1], k)); if (i) x.lineTo(a, b); else x.moveTo(a, b); } x.stroke(); }, ar = w - 10, ab = w - 6, y0 = Y0 + 8, y1 = Y1 - 9;
  x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i <= 24; i++) { const k = i / 12 - 1; L([120 + k * ar, y0], [120 + k * ab, y1]); } for (let i = 0; i <= 8; i++) { const y = MIX(y0, y1, i / 8), a = MIX(ar, ab, i / 8); L([120 - a, y], [120 + a, y]); }
  x.strokeStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i <= 8; i++) { const y = MIX(Y0, Y1, i / 8), b = MIX(y0, y1, i / 8), a = MIX(ar, ab, i / 8); L([120 - w, y], [120 - a, b]); L([120 + w, y], [120 + a, b]); }
};
const palos = (x, mio) => { const a = ARCO[mio ? 'mio' : 'suyo'], g = mio ? 4 : 7, iz = a.x - a.w - g, de = a.x + a.w, y = a.y - a.h - g, f = (c, ...r) => { x.fillStyle = c; x.fillRect(...r); }; f(OSC, iz - 1, y - 1, de - iz + g + 2, g + 2); for (const X of [iz, de]) { f(OSC, X - 1, y, g + 2, a.y - y); f('#FFFFFF', X, y, g, a.y - y); f('#C9CDD3', X + g - 1 - (g > 4), y + g, 1 + (g > 4), a.y - y - g); } f('#FFFFFF', iz, y, de - iz + g, g); f('#C9CDD3', iz + 1, y + g - 1, de - iz + g - 2, 1); };

// ---------- Los jugadores ----------
// Medidas sobre la altura. c: cadera; k: rodillas; p: pies; e: codos; m: manos (R derecha, L izquierda). dR y dL: si ese brazo va por delante (1) o por detrás (-1) del cuerpo, visto desde la pantalla.
const DE_PIE = { c: [0, 0.48], lean: 0, kR: [0.075, 0.25], kL: [-0.075, 0.25], pR: [0.075, 0], pL: [-0.075, 0], eR: [0.185, 0.6], eL: [-0.185, 0.6], mR: [0.185, 0.43], mL: [-0.185, 0.43], dR: 1, dL: 1, hop: 0 };
const entre = (A, B, k) => Object.fromEntries(Object.keys(DE_PIE).map((i) => [i, Array.isArray(A[i]) ? A[i].map((v, n) => MIX(v, B[i][n], k)) : MIX(A[i], B[i], k)])), pose = (o) => ({ ...DE_PIE, ...o });
// f: dónde pisa (x, y), alto e, giro rot, pose p, ropa, número n, de espaldas o de frente, en espejo
function figura(x, f) {
  const { e, p, rot = 0, esp = 1 } = f, [, manga, corto, media] = ROPA[f.ropa], S = [p.c[0] + p.lean, p.c[1] + 0.31], r = e * 1.5, Y = f.y - p.hop * e;
  pix(x, (q) => {
    q.translate(f.x, Y); q.rotate(rot); q.scale(esp, 1); q.lineCap = 'round'; q.lineJoin = 'round'; const P = (a) => [a[0] * e, -a[1] * e], tramo = (a, b, w, c) => { const [A, B] = [P(a), P(b)]; q.strokeStyle = c; q.lineWidth = w * e; q.beginPath(); q.moveTo(...A); q.lineTo(...B); q.stroke(); q.strokeStyle = 'rgba(0,0,0,.18)'; q.lineWidth = w * e * 0.3; q.beginPath(); q.moveTo(A[0] + w * e * 0.3, A[1]); q.lineTo(B[0] + w * e * 0.3, B[1]); q.stroke(); }, en = (a, b, k) => [MIX(a[0], b[0], k), MIX(a[1], b[1], k)];
    for (const [pie, rod, lado] of [[p.pL, p.kL, -1], [p.pR, p.kR, 1]].sort((a, b) => (f.espalda ? a[0][1] - b[0][1] : b[0][1] - a[0][1]))) { const cad = [p.c[0] + lado * 0.062, p.c[1] - 0.02], to = [pie[0], pie[1] + 0.045]; tramo(rod, to, 0.082, PIEL); tramo(en(rod, to, 0.25), to, 0.09, media); tramo(cad, rod, 0.1, PIEL); tramo(cad, en(cad, rod, 0.66), 0.135, corto); const [a, b] = P([pie[0], pie[1] + 0.025]), atras = f.espalda && pie[1] > 0.12; q.fillStyle = '#161616'; q.beginPath(); q.ellipse(a + lado * 0.01 * e, b, (atras ? 0.052 : 0.062) * e, (atras ? 0.066 : 0.042) * e, 0, 0, 7); q.fill(); }
    const brazo = (c, m, lado) => { const h = [S[0] + lado * 0.14, S[1] - 0.045]; tramo(c, m, 0.066, f.larga ? manga : PIEL); tramo(h, f.larga ? c : en(h, c, 0.8), 0.095, manga); if (!f.larga) tramo(en(h, c, 0.85), c, 0.07, PIEL); const [a, b] = P(m); q.fillStyle = f.larga ? '#FFFFFF' : PIEL; q.beginPath(); q.arc(a, b, (f.larga ? 0.058 : 0.042) * e, 0, 7); q.fill(); }, brazos = (d) => { if (p.dL > 0 === d) brazo(p.eL, p.mL, -1); if (p.dR > 0 === d) brazo(p.eR, p.mR, 1); }, alto = p.mR[1] > S[1] + 0.1 && p.mL[1] > S[1] + 0.1;
    brazos(false);
    const to = [[-0.06, 0.035], [0.06, 0.035], [0.14, 0.012], [0.165, -0.02], [0.15, -0.1]].map(([a, b]) => P([S[0] + a, S[1] + b])), ba = [[0.125, 0], [-0.125, 0]].map(([a, k]) => P([p.c[0] + a, p.c[1] + k - 0.01])), iz = [[-0.15, -0.1], [-0.165, -0.02], [-0.14, 0.012]].map(([a, k]) => P([S[0] + a, S[1] + k]));
    q.save(); q.beginPath(); [...to, ...ba, ...iz].forEach((v, i) => (i ? q.lineTo(...v) : q.moveTo(...v))); q.closePath(); q.fill(); q.clip(); const [a0, b0] = P([S[0] - 0.18, S[1] + 0.05]), z = (0.38 * e) / 256; q.save(); q.translate(a0, b0); q.scale(z, z); ROPA[f.ropa][0](q); q.restore(); q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(...P([S[0] + 0.085, S[1] + 0.05]), 0.2 * e, 0.5 * e); q.restore();
    if (f.n) { q.font = `400 ${0.27 * e}px Anton`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#FFFFFF'; q.fillText(f.n, ...P([MIX(S[0], p.c[0], 0.45), MIX(S[1], p.c[1], 0.45)])); }
    if (!alto) brazos(true);
    // La cabeza
    const H = [S[0] + p.lean * 0.3, S[1] + 0.13], [hx, hy] = P(H), R = 0.088 * e; tramo(S, [H[0], H[1] - 0.05], 0.07, PIEL); q.fillStyle = PIEL; for (const l of [-1, 1]) { q.beginPath(); q.arc(hx + l * R, hy + R * 0.15, R * 0.24, 0, 7); q.fill(); } q.beginPath(); q.ellipse(hx, hy, R * 0.95, R * 1.1, 0, 0, 7); q.fill(); q.fillStyle = PELO;
    if (f.espalda) { q.beginPath(); q.ellipse(hx, hy - R * 0.14, R, R * 1.02, 0, 0, 7); q.fill(); q.fillStyle = '#4A3128'; q.fillRect(hx - R * 0.5, hy - R * 0.75, R * 0.6, 1); } else { q.beginPath(); q.ellipse(hx, hy - R * 0.25, R * 1.02, R * 0.95, 0, Math.PI, 0); q.fill(); q.fillStyle = OSC; for (const l of [-0.42, 0.42]) q.fillRect(Math.round(hx + l * R) - (e > 60 ? 1 : 0.5), hy + R * 0.05, e > 60 ? 2 : 1, e > 48 ? 2 : 1); }
    if (alto) brazos(true);
  }, OSC, [f.x - r, Y - r, 2 * r, 2 * r]);
  const m = [((p.mR[0] + p.mL[0]) / 2) * e * esp, (-(p.mR[1] + p.mL[1]) / 2) * e]; return [f.x + m[0] * Math.cos(rot) - m[1] * Math.sin(rot), Y + m[0] * Math.sin(rot) + m[1] * Math.cos(rot)];
}
// Correr: brazos doblados y pegados al cuerpo, al revés que las piernas. El brazo que va adelante queda tapado por la espalda.
function corre(f, espalda) {
  const a = Math.sin(f), b = Math.abs(Math.cos(f)), y = 0.47 + 0.025 * b;
  const pierna = (w, l) => (w > 0 ? { k: [l * 0.07, 0.25 + 0.08 * w], p: [l * 0.065, 0.1 * w] } : { k: [l * 0.07, 0.25 - 0.01 * w], p: [l * 0.075, -0.25 * w] }), brazo = (w, l) => (w > 0 ? { e: [l * (0.18 - 0.005 * w), 0.6 + 0.02 * w], m: [l * (0.17 - 0.08 * w), 0.52 + 0.16 * w] } : { e: [l * (0.18 - 0.045 * w), 0.6 - 0.04 * w], m: [l * (0.17 - 0.005 * w), 0.52 + 0.02 * w] });
  const R = pierna(a, 1), L = pierna(-a, -1), A = brazo(-a, 1), B = brazo(a, -1), ad = espalda ? -1 : 1; return pose({ c: [0.012 * a, y], lean: -0.012 * a, kR: R.k, pR: R.p, kL: L.k, pL: L.p, eR: A.e, mR: A.m, eL: B.e, mL: B.m, dR: -a > 0.05 ? ad : 1, dL: a > 0.05 ? ad : 1, hop: 0.03 * b });
}
const FESTEJA = (t) => { const s = Math.abs(Math.sin(t / 190)); return pose({ eR: [0.215, 0.93], eL: [-0.215, 0.93], mR: [0.2, 1.1], mL: [-0.2, 1.1], hop: 0.15 * s, kR: [0.085, 0.25 + 0.02 * s], kL: [-0.085, 0.25 + 0.03 * s], pR: [0.085, 0.07 * s], pL: [-0.085, 0.14 * s] }); }, LAMENTA = pose({ c: [0, 0.47], eR: [0.235, 0.9], eL: [-0.235, 0.9], mR: [0.085, 0.99], mL: [-0.085, 0.99] });
// Patear. k: la carrera; d: milisegundos desde que le pegó; final: lo que pasó (o null)
function pateador(t, { k, d, amaga, final, bien }, mio) {
  const s = Math.sin(t / 420) * 0.005, QUIETO = pose({ c: [0, 0.475 + s], eR: [0.185, 0.6 + s], eL: [-0.185, 0.6 + s], mR: [0.19, 0.435 + s], mL: [-0.19, 0.435 + s] }), IZQ = { eL: [-0.27, 0.7], mL: [-0.37, 0.8] };
  const ATRAS = pose({ c: [0.02, 0.465], lean: -0.05, kR: [0.12, 0.25], pR: [0.16, 0.3], kL: [-0.04, 0.24], pL: [-0.03, 0], ...IZQ, eR: [0.2, 0.62], mR: [0.25, 0.48] }), PEGA = pose({ c: [0.02, 0.46], lean: -0.07, kR: [0.14, 0.27], pR: [0.24, 0.07], kL: [-0.04, 0.24], pL: [-0.03, 0], eL: [-0.28, 0.67], mL: [-0.38, 0.7], eR: [0.18, 0.61], mR: [0.22, 0.46] }), SIGUE = pose({ c: [0.03, 0.48], lean: -0.05, kR: [0.1, 0.36], pR: [0.06, 0.3], kL: [-0.035, 0.25], pL: [-0.03, 0.02], eL: [-0.22, 0.62], mL: [-0.27, 0.5], eR: [0.21, 0.66], mR: [0.27, 0.56] });
  let p; if (d > 0) p = final && d > 620 ? entre(SIGUE, bien ? FESTEJA(t) : LAMENTA, su((d - 620) / 260)) : d < 150 ? entre(PEGA, SIGUE, sale(d / 150)) : entre(SIGUE, QUIETO, su((d - 260) / 320)); else if (k <= 0) p = amaga ? pose({ c: [0, 0.455], lean: 0.015, kR: [0.085, 0.24], pR: [0.08, 0.025 * Math.abs(Math.sin(t / 90))], eR: [0.2, 0.6], mR: [0.2, 0.45], eL: [-0.2, 0.6], mL: [-0.2, 0.45] }) : QUIETO; else if (k < 0.74) p = entre(QUIETO, corre(k * (mio ? 9 : 17), mio), cla(k / 0.1)); else if (k < 0.9) p = entre(corre(0.74 * (mio ? 9 : 17), mio), ATRAS, su((k - 0.74) / 0.16)); else p = entre(ATRAS, PEGA, ((k - 0.9) / 0.1) ** 2);
  const z = su(k / 0.9) * 0.35 + cla(k / 0.9) * 0.65; return mio ? { x: MIX(56, 104, z), y: MIX(236, 218, z), e: MIX(80, 76, z), p } : { x: MIX(150, 128.5, z), y: MIX(122, 131, z), e: MIX(33, 37, z), p, esp: -1 };
}
function arquero(t, { toca, k, cae, alerta, x0 = 120, pasea = 0 }) {
  const e = 52, y0 = ARCO.mio.y + 1, b = Math.sin(t / 230), G = pose({ c: [0.012 * b, 0.455 - 0.05 * alerta], kR: [0.15, 0.235], kL: [-0.15, 0.235], pR: [0.13, 0], pL: [-0.13, 0], eR: [0.225, 0.575 - 0.03 * alerta], eL: [-0.225, 0.575 - 0.03 * alerta], mR: [0.29, 0.5 + 0.06 * alerta + 0.01 * b], mL: [-0.29, 0.5 + 0.06 * alerta - 0.01 * b] }); if (pasea) { const a = Math.sin(t / 75); G.pR = [0.13, 0.05 * Math.max(0, a)]; G.pL = [-0.13, 0.05 * Math.max(0, -a)]; } if (!toca) return { x: x0, y: y0, e, p: G }; const [X, Y] = toca, q = sale(k);
  if (Math.abs(X - x0) < 20) { const h = (y0 - Y) / e, hop = Math.max(0, h - 1.14), baja = h < 0.5, u = (X - x0) / e, c = [u * 0.5, baja ? 0.3 : 0.47], hh = h - hop, sy = c[1] + 0.265, me = (l) => [u * 0.8 + l * (hh > sy ? 0.16 : 0.2), (sy + hh) / 2 + (Math.abs(hh - sy) < 0.2 ? -0.1 : 0)], Z = pose({ c, lean: u * 0.3, kR: [0.15, baja ? 0.2 : 0.24], kL: [-0.15, baja ? 0.2 : 0.24], pR: [0.12, 0], pL: [-0.12, 0], eR: me(1), eL: me(-1), mR: [u + 0.06, hh], mL: [u - 0.06, hh], hop: hop * (1 - su(cae / 260)) }); return { x: x0, y: y0, e, p: entre(G, Z, q) }; }
  const s = Math.sign(X - x0), bx = x0 + s * 8, largo = 1.14 * e, dx = X - bx, dy = y0 - Y, di = Math.hypot(dx, dy), ang = Math.atan2(dx, dy), l = Math.max(0.98 * e, Math.min(di, largo)), c = su(cae / 330) ** 1.5, px = X - (dx / di) * l, py = Y + (dy / di) * l, hl = l / e, ab = [s > 0 ? { k: [0.07, 0.24], p: [0.06, 0] } : { k: [0.13, 0.3], p: [0.12, 0.13] }, s > 0 ? { k: [-0.13, 0.3], p: [-0.12, 0.13] } : { k: [-0.07, 0.24], p: [-0.06, 0] }], V = pose({ c: [0, 0.46], kR: ab[0].k, pR: ab[0].p, kL: ab[1].k, pL: ab[1].p, eR: [0.125, (0.73 + hl) / 2], eL: [-0.125, (0.73 + hl) / 2], mR: [0.055, hl], mL: [-0.055, hl] });
  return { x: MIX(x0, px, q), y: MIX(MIX(y0, py, q), y0 - 4, c), e, rot: MIX(ang * su(k * 1.25), s * 1.5, c), p: entre(G, V, su(k * 1.3)) };
}

// ---------- La pelota y los guantes ----------
const FI = (1 + Math.sqrt(5)) / 2, GAJOS = [[0, 1, FI], [0, -1, FI], [1, FI, 0], [-1, FI, 0], [FI, 0, 1], [-FI, 0, 1]].flatMap((v) => [v, v.map((a) => -a)]).map((v) => v.map((a) => a / Math.hypot(1, FI)));
function pelota(x, X, Y, r, g) { pix(x, (q) => { q.beginPath(); q.arc(X, Y, r, 0, 7); q.fillStyle = '#FFFFFF'; q.fill(); q.save(); q.clip(); q.fillStyle = '#151515'; const c = Math.cos(g), s = Math.sin(g), c2 = Math.cos(g * 0.37 + 0.5), s2 = Math.sin(g * 0.37 + 0.5); for (const [a, b, d] of GAJOS) { const y = b * c - d * s, z = b * s + d * c, u = a * c2 + z * s2, w = -a * s2 + z * c2; if (w < 0.05) continue; q.beginPath(); q.ellipse(X + u * r, Y + y * r, r * 0.3 * Math.max(0.35, w), r * 0.3, Math.atan2(y, u), 0, 7); q.fill(); } q.fillStyle = 'rgba(40,40,70,.24)'; q.beginPath(); q.arc(X, Y, r, 0, 7); q.arc(X - r * 0.3, Y - r * 0.32, r * 1.02, 0, 7, true); q.fill('evenodd'); q.restore(); }, OSC, [X - r - 3, Y - r - 3, 2 * r + 6, 2 * r + 6]); }
const sombra = (x, X, Y, w, a = 0.3) => pix(x, (q) => { q.fillStyle = '#14502C'; q.beginPath(); q.ellipse(X, Y, w, Math.max(1, w * 0.26), 0, 0, 7); q.fill(); }, null, [X - w - 1, Y - w, 2 * w + 2, 2 * w]);
let MANO, PALMA; function guante(q, X, Y, e, g, lado) {
  MANO ??= new Path2D('M-42 170V120Q-62 80-60 30Q-59 14-46 16Q-36 18-35 36L-30-52Q-28-66-16-65Q-5-64-5-50L-3 6 2-72Q4-86 16-85Q28-84 27-69L23 8 36-58Q40-71 51-68Q62-64 59-50L47 22 62-14Q68-26 79-21Q89-15 84-3Q66 62 52 112V170Z'); PALMA ??= new Path2D('M-30 42Q8 22 48 42L40 100Q6 114-24 100Z');
  q.save(); q.translate(X, Y); q.rotate(g); q.scale(e * lado, e); q.translate(-8, -20); q.fillStyle = '#FFFFFF'; q.fill(MANO); q.save(); q.clip(MANO); q.fillStyle = 'rgba(30,30,60,.16)'; q.fillRect(38, -90, 60, 280); q.restore(); q.fillStyle = '#8E2433'; q.fill(PALMA); q.fillStyle = '#A33A47'; q.fillRect(-20, 52, 52, 10); q.fillRect(-18, 72, 48, 10); q.strokeStyle = '#B9BEC8'; q.lineWidth = 5; q.beginPath(); for (const [a, b, c, d] of [[-4, 8, -3, 26], [23, 10, 21, 28], [47, 24, 43, 36]]) { q.moveTo(a, b); q.lineTo(c, d); } q.stroke(); q.fillStyle = ORO; q.fillRect(-42, 122, 94, 26); q.restore();
}
// g: dónde están (x, y); vx: para qué lado van; junta: se cierran sobre la pelota; trae: la pelota al pecho
function manos(x, t, { g, vx, junta, trae }) {
  const X = MIX(g[0], 120, trae), Y = MIX(g[1], 172, trae) + Math.sin(t / 300) * (1 - junta), e = MIX(0.205, 0.3, trae), sep = MIX(MIX(16, 14, junta), 23, trae), inc = cla(vx / 500, -0.5, 0.5) * (1 - trae);
  pix(x, (c) => { for (const l of [-1, 1]) { c.save(); c.translate(X + l * sep, Y + l * inc * 10); c.rotate(inc + l * MIX(0.1, -0.12, junta)); c.fillStyle = BUZO; c.beginPath(); c.moveTo(-50 * e, 122 * e); c.lineTo(50 * e, 122 * e); c.lineTo(56 * e, 176 * e); c.lineTo(-56 * e, 176 * e); c.fill(); c.fillStyle = '#4A5B6B'; c.fillRect(24 * e, 122 * e, 22 * e, 54 * e); guante(c, 0, 0, e, 0, l); c.restore(); } });
}

// ---------- Las caras: el recorte de la foto, con menos colores ----------
const caras = new Map();
export function cara(j, lado) { const k = `${j.id}-${lado}`; if (!caras.has(k)) caras.set(k, new Promise((ok) => { const im = new Image(); im.onerror = () => ok(null); im.onload = () => { const x = lienzo(lado, lado, true), m = j.foto === 2 ? [0.5, 0.21, 0.3] : MARCOS[j.id] ?? [0.5, 0.25, 0.3], e = Math.max((lado * 0.64) / (m[2] * im.height), lado / im.width, lado / im.height), v = (a, l, w) => Math.min(0, Math.max(l - w, a)); x.fillStyle = '#7A1F2B'; x.fillRect(0, 0, lado, lado); x.imageSmoothingQuality = 'high'; x.drawImage(im, v(lado / 2 - m[0] * im.width * e, lado, im.width * e), v(lado * 0.47 - m[1] * im.height * e, lado, im.height * e), im.width * e, im.height * e); const d = x.getImageData(0, 0, lado, lado), p = d.data; for (let i = 0; i < p.length; i += 4) for (let c = 0; c < 3; c++) p[i + c] = Math.round(cla((p[i + c] - 128) * 1.12 + 134, 0, 255) / 21) * 21; x.putImageData(d, 0, 0); ok(x.canvas); }; im.src = ruta(j); })); return caras.get(k); }
const marco = (x, im, X, Y, l) => { x.fillStyle = OSC; x.fillRect(X - 3, Y - 3, l + 6, l + 6); x.fillStyle = ORO; x.fillRect(X - 2, Y - 2, l + 4, l + 4); x.fillStyle = '#7A1F2B'; x.fillRect(X, Y, l, l); if (im) x.drawImage(im, X, Y); };
function presenta(x, j, n, im, k = 1, liso = true) { if (liso) for (let i = 0; i < LADO; i += 12) { x.fillStyle = (i / 12) % 2 ? '#5A1420' : '#4E1019'; x.fillRect(0, i, LADO, 12); } const d = Math.round((1 - sale(k)) * 40); marco(x, im, 60, 14 - d, 120); if (n) letra(x, String(n), 120, 186 + d, 44, '#FFFFFF'); letra(x, corto(j).toUpperCase(), 120, 229 + d, 38, ORO, { max: 212 }); }
const agranda = (c) => { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; }, hoja = (clase) => { const c = document.createElement('canvas'); c.width = c.height = LADO * 4; c.className = clase; return c; };
// La cara del que definió, para la pantalla final
export function retrato(j, n) { const c = hoja('td-cara'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', j.n); Promise.all([cara(j, 120), letras()]).then(([im]) => { const x = lienzo(LADO); presenta(x, j, n, im, 1, false); agranda(c).drawImage(x.canvas, 0, 0, LADO * 4, LADO * 4); }); return c; }
export const letras = () => document.fonts.load('400 40px Anton', '9AÁ').catch(() => {});

// Cuánto avanzó en la pantalla una pelota que viene de 11 metros, según cuánto viajó (v, de 0 a 1)
const LEJOS = (v) => { const u = (z) => 1 / (z + 8.5); return v * 0.5 + ((u(11 * (1 - Math.min(1, v))) - u(11)) / (u(0) - u(11))) * 0.5; };
// El arco desde adentro: el techo y los costados de la red vienen hacia vos
const adentro = (x) => {
  const a = ARCO.suyo, y0 = a.y - a.h - 8, iz = a.x - a.w - 8, de = a.x + a.w + 8, L = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[2], p[3]); x.stroke(); }, lejos = (X) => 120 + (X - 120) * 1.75;
  x.fillStyle = 'rgba(20,4,8,.34)'; x.fillRect(0, 0, LADO, y0); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.42)';
  for (let i = 0; i <= 18; i++) { const X = MIX(iz, de, i / 18); L(X, y0, lejos(X), -14); } for (let i = 1; i <= 6; i++) { const y = y0 - (y0 + 14) * (i / 6.4) ** 1.35; L(0, y, LADO, y); }
  x.strokeStyle = 'rgba(255,255,255,.5)'; for (const [X, s] of [[iz, -1], [de, 1]]) for (let i = 1; i <= 9; i++) { const y = MIX(y0, a.y, i / 9); L(X, y, X + s * 12, y + (y - 130) * 0.11); }
};
const marcoArco = (x) => {
  const a = ARCO.suyo, g = 8, iz = a.x - a.w - g, de = a.x + a.w, y = a.y - a.h - g, TONO = ['#AEB4BE', '#E6E9EE', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#F1F3F6', '#D3D8DF', '#A5ACB8'];
  for (const X of [iz, de]) { sombra(x, X + 4, a.y + 2, 11); x.fillStyle = OSC; x.fillRect(X - 1, y, g + 2, a.y - y + 1); TONO.forEach((c, i) => { x.fillStyle = c; x.fillRect(X + i, y, 1, a.y - y); }); }
  x.fillStyle = OSC; x.fillRect(iz - 1, y - 1, de - iz + g + 2, g + 2); TONO.forEach((c, i) => { x.fillStyle = c; x.fillRect(iz, y + i, de - iz + g, 1); });
};
// Lo que dibujó el dedo, más grueso en la punta
const trazo = (x, l) => pix(x, (q) => { q.strokeStyle = ORO; q.lineCap = 'round'; l.forEach(([a, b], i) => { if (!i) return; q.lineWidth = 2 + (3 * i) / l.length; q.beginPath(); q.moveTo(...l[i - 1]); q.lineTo(a, b); q.stroke(); }); });
// El dedo que muestra cómo se juega
const MANITO = '....oo......|...o##o.....|...o##o.....|...o##o.....|...o##ooo...|...o##o##oo.|.ooo##o##o#o|o##o##o##o#o|o##o#######o|.o########-o|..o#######-o|...o#####-o.|...o#####-o.|...ooooooo..'.split('|');
const dedo = (x, X, Y, apoya) => { if (apoya) pix(x, (q) => { q.strokeStyle = ORO; q.lineWidth = 2; q.beginPath(); q.arc(X, Y, 10, 0, 7); q.stroke(); }); MANITO.forEach((l, j) => [...l].forEach((v, i) => { if (v === '.') return; x.fillStyle = v === 'o' ? OSC : v === '-' ? '#C9CDD3' : '#FFFFFF'; x.fillRect(Math.round(X) + (i - 5) * 2, Math.round(Y) + (j - 1) * 2, 2, 2); })); };

// ---------- La pantalla ----------
export function pantalla() {
  const c = hoja('td-vista'), X = agranda(c), x = lienzo(LADO), F = {}, de = (mio) => (F[mio] ??= { f: fondo(mio), g: [0, 1].map((i) => gente(ALTO[mio], i)) });
  const sube = () => X.drawImage(x.canvas, 0, 0, LADO * 4, LADO * 4);
  return { c,
    presenta: (j, n, im, k) => { presenta(x, j, n, im, k); sube(); },
    // s: { mio, t, riv, n, im (cara chica), k (carrera), va (vuelo, 0 a 1 o null), d (desde que le pegó), fin (desde que terminó, o null), b, r, toca, kA, cae (el arquero de ellos), g, vx (tus guantes), marca (desde qué parte del vuelo se ve adónde llega, o null), amaga, papeles, cartel, calma,
    // comba, x0 y pasea (dónde está el arquero y si camina), trazo (el dibujo del dedo), mira y carga (con teclado), roza (para qué lado la desviaste), alta (picada), guia (0 a 1) }
    pinta: (s) => {
      const { mio, t, r } = s, { f, g } = de(mio), a = ARCO[mio ? 'mio' : 'suyo'], bien = r && (r === 'gol') === mio, salta = s.calma ? 0 : bien ? 5 : 1; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#17050A'; x.fillRect(0, 0, LADO, LADO);
      if (s.fin !== null && s.fin < 260 && !s.calma && r !== 'fuera') x.translate(Math.round(Math.sin(s.fin / 16) * 2.4 * (1 - s.fin / 260)), 0);
      g.forEach((q, i) => x.drawImage(q, 0, -Math.round(salta * Math.abs(Math.sin(t / (bien ? 130 : 420) + i * 1.57))) - 2)); x.drawImage(f, 0, 0);
      const [x0, y0, r0] = PELOTA[mio ? 'mio' : 'suyo'], giro = (mio ? 1 : -1) * ((s.va !== null ? Math.min(s.d, 900) : 0) / 48), B = s.b && [a.x + s.b[0] * a.w, a.y - s.b[1] * a.h];
      if (mio) {
        // Adónde va la pelota y qué hace después
        let p = [x0, y0, r0], detras = false, estela = []; if (s.va !== null) { const k = s.va * (1.3 - 0.3 * s.va), r1 = 4, y1 = Math.min(B[1], a.y - r1); const va = (k) => [MIX(x0, B[0], k) + (s.comba ?? 0) * a.w * 0.55 * Math.sin(Math.PI * k), MIX(y0, y1, k) - Math.sin(Math.PI * k) * (8 + 12 * s.b[1])]; p = [...va(k), MIX(r0, r1, k)]; if (s.fin === null) estela = [1, 2, 3, 4, 5].map((i) => va(Math.max(0, k - i * 0.05))); if (s.fin !== null) { const q = s.fin / 1000, cae = (Y, v0, piso) => { const y = Y + v0 * q + 190 * q * q; return y > piso ? piso - Math.abs(Math.sin((y - piso) / 14)) * 7 * Math.exp(-q * 2.2) : y; }; p = r === 'gol' ? [B[0] + Math.sign(B[0] - 120) * 3 * sale(q * 6), cae(y1 - 2, 0, 106), 3.6] : r === 'fuera' ? [MIX(x0, B[0], 1 + q * 0.5), y1 - 34 * q + 30 * q * q, Math.max(1.5, 4 - q * 3)] : r === 'palo' ? [B[0] - Math.sign(B[0] - 120) * 70 * sale(q * 1.3), cae(y1, -14, 142), 4 + Math.min(1, q) * 1.4] : p; detras = r === 'gol' || r === 'fuera'; } }
        const golpe = r === 'gol' ? { x: B[0], y: B[1], a: s.calma ? 0 : Math.exp(-s.fin / 300) * Math.cos(s.fin / 80) } : null, K = arquero(t, s); if (detras) { pelota(x, ...p, giro); } red(x, golpe); palos(x, true); sombra(x, a.x + (K.x - a.x) * 1.15, a.y + 2, 15); const m = figura(x, { ...K, ropa: 'rival', larga: true });
        if (s.mira) { const [X2, Y2] = aPantalla(true, s.mira); pix(x, (q) => { q.strokeStyle = ORO; q.lineWidth = 2; q.beginPath(); q.arc(X2, Y2, 6, 0, 7); q.stroke(); q.fillStyle = ORO; q.fillRect(X2 - 1, Y2 - 1, 2, 2); }); if (s.carga) { x.fillStyle = OSC; x.fillRect(96, 228, 62, 7); x.fillStyle = ORO; x.fillRect(97, 229, Math.round(60 * s.carga), 5); } }
        if (r === 'ataja') p = [m[0], m[1], 4.2]; const Z = { ...pateador(t, { ...s, final: r, bien }, true), ropa: 'lanus', espalda: true, n: s.n }; sombra(x, Z.x, Z.y, 20); estela.forEach(([X2, Y2], i) => { const l = 5 - i; x.fillStyle = `rgba(255,255,255,${0.55 - i * 0.1})`; x.fillRect(Math.round(X2 - l / 2), Math.round(Y2 - l / 2), l, l); }); if (!detras) { if (s.va === null) sombra(x, x0 + 1, y0 + 6, 7); pelota(x, ...p, giro); } figura(x, Z); if (s.va !== null && s.va < 1 && p[1] > 150) pelota(x, ...p, giro); if (s.trazo?.length > 1) trazo(x, s.trazo);
      } else {
        const vuelo = (v) => { const k = LEJOS(v); return [MIX(x0, B[0], k) + (s.comba ?? 0) * a.w * Math.sin(Math.PI * Math.min(1, k)) * 0.6, MIX(y0, B[1], k) - (s.alta ?? 0) * 46 * Math.sin(Math.PI * Math.min(1, k)), MIX(y0, a.y, k)]; }, Z = { ...pateador(t, { ...s, final: r, bien: r === 'gol' }, false), ropa: s.riv }; sombra(x, Z.x, Z.y, 11); figura(x, Z); let p = [x0, y0, r0]; if (s.va !== null) { const q = s.fin === null ? 0 : s.fin / 1000; p = [...vuelo(s.va + q * 0.5), MIX(r0, 15, s.va ** 1.5) * (1 + q * 5)]; p.splice(2, 1); }
        adentro(x); marcoArco(x); if (s.va !== null && s.fin === null) { const [X2, , Y2] = vuelo(s.va); sombra(x, X2, Y2, MIX(4, 13, s.va)); } if (r === 'gol') { const z = Math.max(0, s.fin - 420) / 1000, y = B[1] + 420 * z * z; p = [B[0], y > 222 ? 222 : y, 15 + 4 * Math.min(1, z * 3)]; } const roza = r === 'ataja' && s.roza, q = s.fin ?? 0, trae = r === 'ataja' && !roza ? su((q - 420) / 420) : 0, M = { g: s.g, vx: s.vx ?? 0, junta: r === 'ataja' && !roza ? su(q / 110) : 0, trae };
        if (roza) { const z = q / 1000; p = [B[0] + s.roza * 230 * z, B[1] - 60 * z + 150 * z * z, 15 - 5 * Math.min(1, z)]; } else if (r === 'ataja') { const j = su(q / 110); p = [MIX(MIX(B[0], s.g[0], j), 120, trae), MIX(MIX(B[1], s.g[1] - 14, j), 150, trae), MIX(15, 20, trae)]; } if (s.va !== null && r !== 'ataja' && s.fin === null) for (let i = 1; i < 5; i++) { const v = s.va - i * 0.055; if (v > 0) { const [X2, Y2] = vuelo(v), l = Math.max(1, Math.round(5 * v ** 1.7)); x.fillStyle = `rgba(255,255,255,${0.6 - i * 0.12})`; x.fillRect(Math.round(X2), Math.round(Y2), l, l); } }
        const seFue = s.fin !== null && r !== 'ataja'; if (r === 'ataja' && !roza) pelota(x, ...p, giro); manos(x, t, M); if (s.va !== null && s.fin === null && s.marca !== null && s.va >= s.marca && Math.abs(s.b[0]) <= 1 && s.b[1] <= 1) pix(x, (c2) => { const B2 = B[0] + (s.comba ?? 0) * a.w * 0.5 * (1 - s.va); c2.strokeStyle = ORO; c2.lineWidth = 2; c2.beginPath(); c2.arc(B2, B[1], 17 + 20 * (1 - s.va), 0, 7); c2.stroke(); c2.fillStyle = ORO; c2.fillRect(B2 - 2, B[1] - 2, 4, 4); }); if (r === 'gol') pix(x, (q2) => { q2.strokeStyle = '#FF5A4D'; q2.lineWidth = 3; q2.beginPath(); q2.arc(B[0], B[1], 20, 0, 7); q2.stroke(); }); if (roza || (r === 'gol' && q < 760) || (r !== 'ataja' && (!seFue || q < 300))) pelota(x, ...p, giro);
      }
      x.setTransform(1, 0, 0, 1, 0, 0); if (s.guia !== undefined && s.guia !== null) { const k = s.guia, an = su((k - 0.15) / 0.5); if (mio) { const F = aPantalla(true, [0.74, 0.62]), pu = (z) => [MIX(x0, F[0], z), MIX(y0, F[1], z)]; if (k < 0.85) { if (an > 0) trazo(x, [0, 0.25, 0.5, 0.75, 1].map((z) => pu(z * an))); dedo(x, ...pu(an), k > 0.08); } } else dedo(x, s.g[0], s.g[1] + 4, true); }
      if (s.papeles) for (const q of s.papeles) { x.fillStyle = q.c; x.fillRect(q.x | 0, q.y | 0, 2, Math.sin(t / 90 + q.f) > 0 ? 3 : 1); }
      marco(x, s.im, 5, 5, 34); if (s.n) { const n = String(s.n); x.fillStyle = OSC; x.fillRect(42, 4, largo(n, 2) + 8, 20); puntea(x, n, 46, 7, 2, '#FFFFFF'); } if (!s.cartel && s.guia !== undefined && s.guia !== null) letra(x, mio ? 'DESLIZÁ Y PATEÁ' : 'MOVÉ LOS GUANTES', 142, 37, 28, '#FFFFFF', { max: 176 }); if (s.sub && s.fin > 200) letra(x, s.sub, 120, 236, 23, '#FFFFFF', { max: 226 }); if (s.cartel) letra(x, s.cartel, 142, 38 - Math.round((1 - sale((s.fin ?? 999) / 180)) * 12), 34, bien ? ORO : '#FFFFFF', { max: 168 }); sube();
    } };
}
