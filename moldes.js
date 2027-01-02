// El dibujo de todas las imágenes para compartir. El diseño lo aprobó Astor el 31/12/2026 (docs/placas-2027/app/HOJA.md). Los datos los pone app/placas.js.
// Todo con canvas y sin ctx.filter, que Safari no tiene. Cada molde recibe los datos y el formato, y devuelve el lienzo.
const ORO = '#F0CD86', CL = '#F3E3E5', GR = '#7A1F2B', HONDO = '#3a0c16', LANUS = 'medios/placas/lanus.webp';
const AN = 'Anton, "Arial Narrow", sans-serif', MO = 'Montserrat, sans-serif', CU = '"DM Serif Display", Georgia, serif', NU = '"DM Serif Numeros", Georgia, serif';
let pedidas; // las letras se bajan recién al compartir, y hay que esperarlas: el lienzo no se redibuja solo
export const letras = () => (pedidas ??= (async () => { document.fonts.add(new FontFace('DM Serif Numeros', 'url(dmserif-numeros.woff2)')); await Promise.all(['400 60px Anton', '500 30px Montserrat', '600 30px Montserrat', '700 30px Montserrat', '800 30px Montserrat', 'italic 400 60px "DM Serif Display"', '400 60px "DM Serif Numeros"'].map((f) => document.fonts.load(f, f.includes('Numeros') ? '0123456789-' : 'Áñ1'))).catch(() => { pedidas = null; }); })());
export const FORMATOS = { post: [1080, 1350], historia: [1080, 1920], pantalla: [1920, 1080], enlace: [1200, 630] };
// 'letra:X' es el escudo del club que no lo tiene en la base: un círculo con su inicial.
const inicial = (l) => { const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#7A1F2B'; x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.arc(200, 200, 190, 0, 7); x.fill(); x.stroke(); x.font = `400 210px ${AN}`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(l, 200, 284); return c; };
const cargar = (s) => new Promise((ok) => { if (!s) return ok(null); if (s.startsWith('letra:')) return ok(inicial(s.slice(6))); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
const F = (x, peso, px, f) => { x.font = `${f === CU ? 'italic 400' : peso} ${px}px ${f}`; };
const pon = (x, t, X, Y, color = '#fff', al = 'left') => { x.fillStyle = color; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X, Y); };
const partir = (x, t, an) => { const l = ['']; for (const p of t.split(' ')) { const q = l.at(-1) ? l.at(-1) + ' ' + p : p; if (x.measureText(q).width > an && l.at(-1)) l.push(p); else l[l.length - 1] = q; } return l; };
const encaja = (x, t, f, peso, px, min, an, max, alto = 1e9, al = 1.2) => { for (;;) { F(x, peso, px, f); const l = partir(x, t, an); if ((l.length <= max && l.length * px * al <= alto && l.every((s) => x.measureText(s).width <= an)) || px <= min) return { px, l }; px -= 2; } };
// Un renglón que se achica hasta entrar.
const renglon = (x, t, f, peso, px, min, an, X, Y, color = '#fff', al = 'left') => { const n = encaja(x, t, f, peso, px, min, an, 1); pon(x, t, X, Y, color, al); return n.px; };
const cubrir = (x, i, X, Y, w, h, cara = 0.22, sitio = 0.36) => { if (!i) return; const e = Math.max(w / i.width, h / i.height), a = w / e, b = h / e, sy = Math.max(0, Math.min(i.height - b, i.height * cara - b * sitio)); x.drawImage(i, (i.width - a) / 2, sy, a, b, X, Y, w, h); };
const caber = (x, i, cx, cy, T) => { if (!i) return; const e = Math.min(T / i.width, T / i.height); x.drawImage(i, cx - i.width * e / 2, cy - i.height * e / 2, i.width * e, i.height * e); };
const humo = async (x, W, H) => cubrir(x, await cargar('humo.webp'), 0, 0, W, H, .5, .5);
const panel = (x, w, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6d1a28'); g.addColorStop(1, HONDO); x.fillStyle = g; x.fillRect(0, 0, w, H); };
const fundido = (x, x0, y0, x1, y1, r) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, HONDO + '00'); g.addColorStop(1, HONDO); x.fillStyle = g; x.fillRect(...r); };
// T * 1.25 es el alto. cy: donde iba el centro cuando era más chico (T * .68); creció para arriba, con el borde de abajo en el mismo lugar.
const logo = async (x, cx, cy, T = 112) => caber(x, await cargar('logo-nombre.png'), cx, cy - T * .285, T * 1.25);
const lienzo = (f) => { const [W, H] = FORMATOS[f], c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = HONDO; x.fillRect(0, 0, W, H); return [c, x, W, H]; };
const conOro = (x, l, px, X, Y, al, centro) => l.forEach((s, i) => { let q = centro ? X - x.measureText(s).width / 2 : X; for (const p of s.split(/(\d[\d/.\-]*\d|\d)/)) { pon(x, p, q, Y + i * px * al, /^\d/.test(p) ? ORO : '#fff'); q += x.measureText(p).width; } });
// La foto de alguien. Recorte de estudio, camiseta de la época o foto entera.
const recorte = (x, i, cx, y, alto) => { if (!i) return; const an = alto * i.width / i.height; x.drawImage(i, cx - an / 2, y, an, alto); };
function filas(x, d, X, y, an, hasta, minis) {
  const k = d.filas.length, al = Math.min(d.foto ? 88 : 104, (hasta - y) / k), px = Math.min(d.foto ? 46 : 50, al * .62), vw = d.cab ? Math.max(110, px * 3) : px * 2, nw = d.sinNro ? 0 : px * 1.6, mw = minis ? px * 1.5 : 0;
  if (d.cab) { F(x, 600, 26, MO); d.cab.forEach((t, i) => pon(x, t, X + an - (d.cab.length - 1 - i) * vw, y - 14, CL, 'right')); }
  const parte = (t, ap) => (ap && t !== ap && t.endsWith(ap) ? [t.slice(0, -ap.length), ap] : ['', t]); // el apellido va más grueso
  const mide = (t, q, ap) => { const [a, b] = parte(t, ap); F(x, 500, q, MO); const w = a ? x.measureText(a).width : 0; F(x, 700, q, MO); return w + x.measureText(b).width; };
  const vw2 = (vs) => { F(x, 400, px * 1.12, AN); return Math.max(vs.length * vw, x.measureText(String(vs[0])).width + 30); };
  let q = px; while (q > 24 && d.filas.some(([t, vs, , ap]) => mide(t, q, ap) > an - nw - mw - vw2(vs))) q--;
  d.filas.forEach(([t, vs, yo, ap], i) => {
    const Y = y + i * al, b = Y + al / 2 + px * .36, col = yo ? ORO : '#fff'; if (i) { x.fillStyle = '#ffffff26'; x.fillRect(X, Y, an, 2); }
    if (!d.sinNro) { F(x, 500, px * .86, MO); pon(x, String(d.nros?.[i] ?? i + 1), X, b, yo ? ORO : '#ffffffb0'); }
    if (minis?.[i]) caber(x, minis[i], X + nw + px * .5, Y + al / 2, px * 1.12);
    const tx = X + nw + mw, [pre, res] = parte(t, ap); F(x, 500, q, MO); const w1 = pre ? x.measureText(pre).width : 0; if (pre) pon(x, pre, tx, b, col); F(x, d.apellido || yo ? 700 : 500, q, MO); pon(x, res, tx + w1, b, col);
    vs.forEach((v, j) => { F(x, j ? 600 : 400, j ? px * .9 : px * 1.12, j ? MO : AN); pon(x, String(v), X + an - (vs.length - 1 - j) * vw, b + px * .06, j ? '#ffffffc8' : col, 'right'); });
  });
  return y + k * al;
}
const cifras = (x, l, cx, y, px, paso) => l.forEach(([v, t], i) => { const X = cx + (i - (l.length - 1) / 2) * paso; F(x, 400, px, AN); pon(x, v, X, y, i ? '#fff' : ORO, 'center'); F(x, 500, px * .32, MO); pon(x, t, X, y + px * .47, CL, 'center'); });

// 1. Jugador o técnico
export async function jugador(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, T = alta ? 210 : 0, N = alta ? 1385 : 1045, i = await cargar(d.foto.src), rec = d.foto.tipo === 'recorte'; await humo(x, W, H); // N: línea de base del nombre
  if (rec) { const ap = d.apellido.toUpperCase(), n = encaja(x, ap, AN, 400, 420, 120, W - 110, 1), alto = alta ? 1560 : 1290; pon(x, ap, W / 2, T + 110 + n.px * .92, '#fff', 'center'); recorte(x, i, W / 2, T + 230, alto); fundido(x, 0, N - 345, 0, N - 70, [0, N - 505, W, H]); F(x, 700, alta ? 56 : 50, MO); pon(x, d.nombre, W / 2, N, '#fff', 'center'); }
  else { if (d.foto.tipo === 'prenda') caber(x, i, W / 2, alta ? 760 : 480, alta ? 940 : 820); else cubrir(x, i, 0, 0, W, N - 35, d.foto.cara, alta ? .34 : d.foto.sitio); fundido(x, 0, N - 465, 0, N - 41, [0, N - 505, W, H]); const n = encaja(x, d.nombre.toUpperCase(), AN, 400, 140, 74, W - 144, 1); pon(x, n.l.join(' '), W / 2, N, '#fff', 'center'); }
  cifras(x, d.cifras, W / 2, N + (alta ? 160 : 149), alta ? 128 : 116, d.cifras.length > 3 ? 215 : alta ? 275 : 255); await logo(x, alta ? W / 2 : 968, alta ? 1745 : 1290, alta ? 112 : 96); return c;
}
// 2. Dato, Un día como hoy y texto con foto. Tres formatos.
export async function dato(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), i = await cargar(d.foto?.src), an = W > H, alta = H > 1400, esc = d.foto?.tipo === 'escudos'; await humo(x, W, H);
  if (an) {
    if (i) { if (d.foto.tipo === 'recorte') recorte(x, i, W - 450, 60, 1500); else if (d.foto.tipo) caber(x, i, W - 450, H / 2, 700); else cubrir(x, i, W - 900, 0, 900, H, d.foto.cara, d.foto.sitio); const g = x.createLinearGradient(W - 902, 0, W - 420, 0); g.addColorStop(0, HONDO); g.addColorStop(1, HONDO + '00'); x.fillStyle = g; x.fillRect(W - 902, 0, 902, H); x.fillStyle = HONDO; x.fillRect(0, 0, W - 900, H); }
    const n = encaja(x, d.frase.toUpperCase(), AN, 400, 112, 54, i ? 1060 : 1600, 6, 620), y = H / 2 - n.l.length * n.px * .6 + n.px * 1.1; conOro(x, n.l, n.px, 100, y, 1.2); F(x, 400, 72, CU); pon(x, d.tema, 100, y - n.px - 44, ORO); await logo(x, 156, H - 110, 130); return c;
  }
  const pie = alta ? 1560 : 1160, hf = alta ? 1360 : 990, lar = d.frase.length > 100;
  if (esc) { const [a, b] = await Promise.all([cargar(LANUS), cargar(d.foto.src)]), cy = alta ? 700 : 430; caber(x, a, W / 2 - 225, cy, 350); caber(x, b, W / 2 + 225, cy, 350); }
  else if (d.foto?.tipo === 'prenda') caber(x, i, W / 2, hf * .47, hf * .8); else if (d.foto?.tipo === 'recorte') recorte(x, i, W / 2, hf * .1, hf * 1.32); else if (i) cubrir(x, i, 0, 0, W, hf, d.foto.cara, lar ? Math.min(d.foto.sitio ?? .36, .42) : d.foto.sitio);
  const n = encaja(x, d.frase.toUpperCase(), AN, 400, 84, 36, W - 144, 7, lar ? 400 : 440), y = pie - (n.l.length - 1) * n.px * 1.2;
  if (i && !esc) { const b = Math.min(hf - 6, y - n.px * .2); fundido(x, 0, b - 420, 0, b, [0, 0, W, H]); }
  F(x, 400, n.px, AN); conOro(x, n.l, n.px, W / 2, y, 1.2, true); renglon(x, d.tema, CU, 400, 60, 40, W - 144, W / 2, y - n.px - 34, ORO, 'center'); await logo(x, W / 2, pie + (alta ? 150 : 126)); return c;
}
// 3. Listas: año en números, goleadores y tabla
export async function lista(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), M = 72, an = d.foto ? 620 : W, i = await cargar(d.foto?.src), alta = H > 1400, T = alta ? 200 : 0, fin = alta ? 1560 : 1160; if (i) { x.save(); x.beginPath(); x.rect(an, 0, W - an, H); x.clip(); const cx = an + (W - an) / 2; if (d.foto.tipo) await humo(x, W, H); if (d.foto.tipo === 'recorte') recorte(x, i, cx, H * .24, H * .95); else if (d.foto.tipo) caber(x, i, cx, H * .45, 400); else cubrir(x, i, an, 0, W - an, H, d.foto.cara ?? .3, d.foto.sitio ?? .4); x.restore(); } panel(x, an, H);
  renglon(x, d.tema, CU, 400, 74, 44, d.foto ? an - M * 1.7 : an - M * 2 - 220, M, T + 130); const n = encaja(x, d.grande.toUpperCase(), AN, 400, 170, 80, an - M * 2 - (d.foto ? 0 : 220), 1); pon(x, n.l[0], M, T + 130 + n.px, ORO);
  if (!d.foto) caber(x, await cargar(LANUS), W - M - 100, T + 170, 200);
  const minis = d.escudos && await Promise.all(d.escudos.map(cargar));
  filas(x, d, M, T + 130 + n.px + (d.cab ? 84 : 50), an - M * (d.foto ? 1.7 : 2), fin, minis); await logo(x, d.foto ? M + 30 : 968, fin + 114); return c;
}
// Mi 2027: los pronósticos de cada hincha para el año. La foto es la del goleador que eligió.
export async function pronostico(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, an = 690, M = 72, A = an - M - 30, T = alta ? 230 : 30, i = await cargar(d.foto.src);
  x.save(); x.beginPath(); x.rect(an, 0, W - an, H); x.clip(); await humo(x, W, H); const cx = an + (W - an) / 2 + 10; if (d.foto.tipo === 'recorte') recorte(x, i, cx, H * .22, H * .9); else if (d.foto.tipo) caber(x, i, cx, H * .45, 380); else cubrir(x, i, an, 0, W - an, H, d.foto.cara ?? .3, d.foto.sitio ?? .4); x.restore(); panel(x, an, H);
  F(x, 400, 72, CU); pon(x, 'Mi pronóstico', M, T + 100, CL); F(x, 400, 210, AN); pon(x, d.anio, M - 4, T + 330, ORO);
  const par = (t, v, X, y, w, px, col = '#fff') => { renglon(x, t, MO, 600, 28, 20, w, X, y, CL); renglon(x, v, AN, 400, px, 28, w, X, y + px * 1.16, col); }, mitad = A / 2 + 10, w = A / 2 - 20, paso = alta ? 205 : 172; let y = T + (alta ? 440 : 405);
  par('Tabla anual', d.puesto, M, y, w, 84, ORO); par('Clásicos ganados', d.clasicos, M + mitad, y, w, 84); y += paso + 12; par('Goleador del año', `${d.goleador}, ${d.goles}`, M, y, A, 72); y += paso - 12;
  d.copas.forEach(([t, v], k) => par(t, v, M + (k % 2) * mitad, y + (k > 1 ? paso - 28 : 0), w, 50));
  const fin = alta ? 1640 : 1262; await logo(x, M + 34, fin, 104); F(x, 600, 28, MO); if (d.aciertos) pon(x, `Vengo acertando ${d.aciertos}`, M + 104, fin - 14, ORO); pon(x, d.web, M + 104, d.aciertos ? fin + 26 : fin + 10, CL); return c;
}
// 4. El once en la cancha lo dibuja app/formacion.js (dibujarOnce), igual que Tu formación
// 6. Pregunta del día
export async function pregunta(d, f = 'post', resp = false) {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, M = 72, A = W - M * 2, T = alta ? 190 : 0; panel(x, W, H); F(x, 400, 66, CU); pon(x, resp ? 'La respuesta' : 'La pregunta del día', M, T + 130, ORO); caber(x, await cargar(LANUS), W - M - 80, T + 155, 160);
  const n = encaja(x, d.t.toUpperCase(), AN, 400, 96, 48, A, 5, alta ? 460 : 380); let y = T + 270 + n.px; n.l.forEach((s, i) => pon(x, s, M, y + i * n.px * 1.2)); y += (n.l.length - 1) * n.px * 1.2;
  if (d.d) { F(x, 500, 38, MO); y += 66; pon(x, d.d, M, y, CL); } y += 50; const p = alta ? 122 : 104;
  d.op.forEach((o, i) => { const si = i === d.ok, Y = y + i * p; x.fillStyle = '#ffffff26'; x.fillRect(M, Y, A, 2); x.globalAlpha = resp && !si ? .4 : 1; const col = resp && si ? ORO : '#fff'; F(x, 400, 50, AN); pon(x, 'ABCD'[i], M, Y + p / 2 + 19, ORO); const q = encaja(x, o, MO, resp && si ? 800 : 600, 46, 28, A - 80, 1); pon(x, o, M + 80, Y + p / 2 + q.px * .36, col); x.globalAlpha = 1; });
  y += p * 4; x.fillStyle = '#ffffff26'; x.fillRect(M, y, A, 2); const pie = alta ? 1610 : 1256;
  if (resp) { const q = encaja(x, d.x, MO, 600, 38, 26, A - 190, 4, pie + 70 - y - 30); q.l.forEach((s, i) => pon(x, s, M, y + 50 + i * q.px * 1.25)); } else if (!alta) { F(x, 600, 30, MO); pon(x, 'momentogranate.github.io/pregunta', M, pie + 44, CL); }
  await logo(x, 968, pie); return c;
}
// 7. Cruce: próximo partido, resultado e historial
export async function cruce(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), an = W > H, alta = H > 1400, cx = W / 2; await humo(x, W, H); const [a, b, g] = await Promise.all([d.L.src, d.V.src, d.foto].map(cargar)), T = an ? 60 : alta ? 300 : 0;
  if (d.marcador) { // el marcador aprobado para las placas de resultado
    const y = an ? 640 : alta ? 1130 : 850, h = 190, z = 190, m = 420, x0 = cx - (m + z * 2) / 2, hf = y + 90;
    if (g) { if (d.foto2 === 'prenda') caber(x, g, cx, y * .48, y * .8); else if (d.foto2 === 'recorte') { const alt = an ? 1500 : 1290 * (alta ? 1.25 : 1); recorte(x, g, cx, an ? 40 : alta ? 180 : 60, alt); } else cubrir(x, g, 0, 0, W, hf + 100, d.cara, d.sitio); fundido(x, 0, y - 300, 0, y + 30, [0, y - 320, W, H]); }
    x.fillStyle = '#fff'; x.fillRect(x0, y, z, h); x.fillRect(x0 + z + m, y, z, h); x.fillStyle = GR; x.fillRect(x0 + z, y, m, h); caber(x, a, x0 + z / 2, y + h / 2, 140); caber(x, b, x0 + z + m + z / 2, y + h / 2, 140);
    F(x, 400, 130, NU); pon(x, d.marcador[0], x0 + z + 90, y + 140, '#fff', 'center'); pon(x, d.marcador[1], x0 + z + m - 90, y + 140, '#fff', 'center'); caber(x, await cargar(d.logoTorneo), cx, y + h / 2, 90);
    renglon(x, d.tema, CU, 400, 60, 40, W - 144, cx, y + h + 92, ORO, 'center'); d.lineas.forEach((t, i) => renglon(x, t, MO, 600, 38, 26, W - 260, cx, y + h + 152 + i * 50, '#fff', 'center')); await logo(x, an ? W - 130 : 968, an ? H - 120 : alta ? 1600 : 1256); return c;
  }
  const dx = an ? 430 : 245, E = an ? 330 : 350, cy = an ? 400 : T + 440; F(x, 400, an ? 80 : 84, CU); pon(x, d.tema, cx, an ? 150 : T + 170, ORO, 'center'); caber(x, a, cx - dx, cy, E); caber(x, b, cx + dx, cy, E);
  [[d.L.n, -1], [d.V.n, 1]].forEach(([t, s]) => { const n = encaja(x, t.toUpperCase(), AN, 400, 66, 34, an ? 700 : 460, 1); pon(x, t.toUpperCase(), cx + s * dx, cy + E / 2 + 100, '#fff', 'center'); });
  let y = cy + E / 2 + (an ? 280 : 290); if (d.cifras) { cifras(x, d.cifras, cx, y + 20, 150, an ? 380 : 310); y += 170; }
  if (d.grande) { const n = encaja(x, d.grande.toUpperCase(), AN, 400, 150, 70, W - 144, 1); pon(x, n.l[0], cx, y + 10, ORO, 'center'); y += 90; }
  F(x, 600, 42, MO); (d.lineas ?? []).forEach((t, i) => pon(x, t, cx, y + i * 58, '#fff', 'center')); await logo(x, an ? W - 130 : cx, an ? H - 120 : alta ? 1620 : 1268); return c;
}
// 8. Vista previa de un enlace: se ve muy chica, así que va lo mínimo
export async function enlace(d) {
  const [c, x, W, H] = lienzo('enlace'); await humo(x, W, H);
  if (d.general) { const l = await Promise.all(d.general.map(cargar)); recorte(x, l[1], 660, 120, 900); recorte(x, l[2], 1050, 120, 900); recorte(x, l[0], 855, 60, 1000); const g = x.createLinearGradient(400, 0, 700, 0); g.addColorStop(0, HONDO); g.addColorStop(1, HONDO + '00'); await logo(x, 270, 389, 261); return c; }
  if (d.cruce) { const [a, b] = await Promise.all(d.cruce.map(cargar)); caber(x, a, 225, 285, 310); caber(x, b, 975, 285, 310); F(x, 400, d.marcador ? 230 : 210, d.marcador ? NU : AN); pon(x, d.centro, 600, d.marcador ? 340 : 330, d.marcador ? '#fff' : ORO, 'center'); if (d.bajo) { F(x, 600, 50, MO); pon(x, d.bajo, 600, 410, '#fff', 'center'); } const n = encaja(x, d.pie, MO, 600, 46, 34, 1060, 1); pon(x, n.l[0], 600, 560, '#fff', 'center'); return c; }
  const i = await cargar(d.foto.src); if (d.foto.tipo === 'recorte') recorte(x, i, 910, 40, 980); else if (d.foto.tipo) caber(x, i, 900, 315, 540); else { cubrir(x, i, 600, 0, 600, H, d.foto.cara, d.foto.sitio); const g = x.createLinearGradient(598, 0, 800, 0); g.addColorStop(0, HONDO); g.addColorStop(1, HONDO + '00'); x.fillStyle = g; x.fillRect(598, 0, 202, H); x.fillStyle = HONDO; x.fillRect(0, 0, 599, H); }
  const n = encaja(x, d.apellido.toUpperCase(), AN, 400, 190, 60, 580, 2, 270, 1.1); let y = 80 + n.px; n.l.forEach((s, k) => pon(x, s, 56, y + k * n.px * 1.14)); d.cifras.slice(0, 2).forEach(([v, t], k) => { const X = 56 + k * 270; F(x, 400, 130, AN); pon(x, v, X, 500, k ? '#fff' : ORO); F(x, 600, 42, MO); pon(x, t, X, 560, '#fff'); }); return c;
}

// ---------- Segunda vuelta (31/12): los que Astor pidió rehacer ----------
// 9. El año en números. Foto del goleador del año, o la camiseta de esa temporada.
export async function anio(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, i = await cargar(d.foto.src), B = alta ? 1080 : 800, cx = W / 2; await humo(x, W, H);
  if (d.foto.tipo === 'prenda') caber(x, i, cx, B * .5, B * .82); else if (d.foto.tipo === 'recorte') recorte(x, i, cx, alta ? 200 : 60, alta ? 1500 : 1250); else cubrir(x, i, 0, 0, W, B + 20, d.foto.cara, d.foto.sitio);
  fundido(x, 0, B - 400, 0, B, [0, 0, W, H]); const n = encaja(x, d.anio, AN, 400, alta ? 470 : 380, 200, 936, 1); pon(x, d.anio, cx, B + 40, '#fff', 'center');
  F(x, 400, 66, CU); pon(x, d.cursiva ?? 'El año en números', cx, B + 130, ORO, 'center');
  const M = 72, A = W - M * 2, tot = d.g + d.e + d.p || 1, y = B + (alta ? 330 : 270), sep = 8; let X = M; [[d.g, d.g === 1 ? 'ganado' : 'ganados', ORO], [d.e, d.e === 1 ? 'empatado' : 'empatados', '#fff'], [d.p, d.p === 1 ? 'perdido' : 'perdidos', '#c2596b']].forEach(([v, t, col]) => { const w = 190 + (A - sep * 2 - 570) * v / tot; x.fillStyle = col; x.fillRect(X, y, w, 22); F(x, 400, 96, AN); pon(x, String(v), X, y - 22, '#fff'); F(x, 600, 32, MO); pon(x, t, X, y + 60, CL); X += w + sep; });
  d.lineas.forEach((t, k) => renglon(x, t, MO, 600, 38, 26, k ? 810 : A, M, y + 126 + k * 52)); caber(x, await cargar(LANUS), M + 62, alta ? 330 : 134, 124); await logo(x, 968, alta ? y + 230 : 1268, 104); return c;
}
// 10. Un día como hoy, cuando es un partido. Foto de la figura de ese día o, si no hay, la camiseta de la época
// La foto entra más angosta que la placa y se pierde en el humo por los costados y por abajo: así una cara de cerca no queda enorme
function esfumada(x, i, cx, an, al, cara, sitio) {
  const m = document.createElement('canvas'); m.width = an; m.height = al; const y = m.getContext('2d'); cubrir(y, i, 0, 0, an, al, cara, sitio); y.globalCompositeOperation = 'destination-in';
  const h = y.createLinearGradient(0, 0, an, 0); h.addColorStop(0, '#0000'); h.addColorStop(.24, '#000'); h.addColorStop(.76, '#000'); h.addColorStop(1, '#0000'); y.fillStyle = h; y.fillRect(0, 0, an, al);
  const v = y.createLinearGradient(0, al * .62, 0, al * .97); v.addColorStop(0, '#000'); v.addColorStop(1, '#0000'); y.fillStyle = v; y.fillRect(0, 0, an, al); x.drawImage(m, cx - an / 2, 0);
}
export async function fechaPartido(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, cx = W / 2, B = alta ? 1010 : 690, i = await cargar(d.foto.src); await humo(x, W, H);
  if (d.foto.tipo === 'prenda') caber(x, i, cx, B * .56, B * .8); else if (d.foto.tipo === 'recorte') recorte(x, i, cx, B * .1, B * 1.4); else esfumada(x, i, cx, alta ? 1000 : 700, B - (alta ? 40 : 50), d.foto.cara, d.foto.sitio); fundido(x, 0, B - (d.foto.tipo ? 460 : 170), 0, B - 6, [0, 0, W, H]);
  F(x, 400, 96, CU); pon(x, 'Un día como hoy', cx, B - 40, ORO, 'center'); F(x, 700, 42, MO); pon(x, d.dia, cx, B + 28, '#fff', 'center');
  const y = B + 330, [a, b] = await Promise.all([d.L, d.V].map(cargar)), t = `${d.goles[0]}-${d.goles[1]}`, n = encaja(x, t, AN, 400, 300, 200, 440, 1); pon(x, t, cx, y, '#fff', 'center'); caber(x, a, 190, y - 122, 200); caber(x, b, W - 190, y - 122, 200);
  renglon(x, d.frase.toUpperCase(), AN, 400, 74, 34, W - 144, cx, y + 124, ORO, 'center'); if (d.linea) renglon(x, d.linea, MO, 600, 38, 24, W - 144, cx, y + 184, '#fff', 'center'); await logo(x, cx, y + (alta ? 345 : 288), alta ? 100 : 84); return c;
}
// 11. Próximo partido. A: título gigante detrás del jugador (como la 328 del Canva). B: los dos escudos cortados por el borde
const inclinada = (x, t, X, Y, an, max) => { x.save(); x.translate(X, Y); x.transform(Math.cos(.14), Math.sin(.14), -.16, 1, 0, 0); F(x, 400, 400, AN); const w = x.measureText(t).width, e = Math.min(an / w, max / 400); x.scale(e, e); pon(x, t, 0, 0); x.restore(); };
// Los que rotan en Hoy juega: alto del recorte, centro y borde de arriba, medidos sobre el posteo.
export const ROTAN = {
  'marcelino-moreno': { src: 'marcelino-corriendo', al: 1250, cx: 530, y: 120 },
  'matias-sepulveda': { src: 'sepulveda', al: 1030, cx: 595, y: 160 },
  'yoshan-valois': { src: 'valois', al: 1010, cx: 690, y: 235 },
  'nahuel-losada': { src: 'losada', al: 985, cx: 705, y: 225 },
  'gonzalo-perez': { src: 'perez', al: 960, cx: 672, y: 235 },
  'nicolas-morgantini': { src: 'morgantini', al: 1000, cx: 610, y: 205 },
};
// Hoy juega Lanús. Solo el día del partido, con la hora confirmada (d.hora). d.jugador: uno de ROTAN.
export async function proximo(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, T = alta ? 230 : 0, r = ROTAN[d.jugador]; const g = x.createRadialGradient(W * .55, H * .42, 60, W * .55, H * .42, H * .72); g.addColorStop(0, '#8d2438'); g.addColorStop(.5, '#5a1623'); g.addColorStop(1, '#1f060c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  inclinada(x, 'HOY JUEGA', 112, T + 400, 850, 420); inclinada(x, 'LANÚS', 60, T + 790, 640, 420);
  recorte(x, await cargar(`medios/placas/${r.src}.webp`), r.cx, T + r.y, r.al);
  const y = T + 1262, [a, b] = await Promise.all([d.L, d.V].map(cargar)); caber(x, a, 122, y - 8, 104); caber(x, b, 246, y - 8, 104); F(x, 400, 58, AN); pon(x, d.hora, 326, y - 6, ORO); renglon(x, d.torneo, MO, 600, 34, 24, 570, 326, y + 42); await logo(x, 968, y - 4, 104); return c;
}
// Próximo partido. Sin día confirmado: el rival en grande y el aviso. Con día y hora: d.dia ('Domingo 24 de enero') y d.hora.
export async function proximoB(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, T = alta ? 285 : 0, cx = W / 2, [a, b] = await Promise.all([d.L, d.V].map(cargar)); await humo(x, W, H);
  F(x, 400, 92, CU); pon(x, d.hoy ? 'Hoy juega Lanús' : 'Próximo partido', cx, T + 170, ORO, 'center'); caber(x, a, 130, T + 500, 600); caber(x, b, W - 130, T + 500, 600);
  const l = (d.hoy ? d.hora : d.rival).toUpperCase(), { px } = encaja(x, l, AN, 400, 230, 110, W - 144, 1); F(x, 400, px, AN); pon(x, l, cx, T + 1030, '#fff', 'center');
  renglon(x, d.torneo, MO, 600, 40, 28, W - 144, cx, T + 1104, '#fff', 'center'); F(x, 600, 40, MO); if (!d.hoy) pon(x, d.dia && d.hora ? `${d.dia}, ${d.hora}` : 'Día y hora a confirmar', cx, T + 1160, ORO, 'center'); await logo(x, cx, T + 1290, 104); return c;
}
// 12. Tu carrera granate. copas: [[archivo, cantidad]]
export async function carrera(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, T = alta ? 190 : -24, cx = W / 2, hay = d.copas.length; await humo(x, W, H); const L = alta ? 640 : hay ? 480 : 600;
  const n = encaja(x, d.apellido.toUpperCase(), AN, 400, 300, 110, W - 144, 1), yN = T + 104 + n.px * .92, cy = yN - n.px * .14 + L * .45; pon(x, n.l[0], cx, yN, '#fff', 'center');
  x.save(); x.shadowColor = '#24070ecc'; x.shadowBlur = 50; caber(x, await cargar(d.camiseta), cx, cy, L); x.restore(); F(x, 400, L * .17, AN); pon(x, String(d.num), cx, cy + L * .1, '#fff', 'center');
  let y = cy + L * .47 + (alta ? 60 : 30); F(x, 400, alta ? 92 : 80, CU); pon(x, d.nivel, cx, y + 24, '#fff', 'center'); y += 60;
  if (hay) { const muchas = hay > 4, h = (alta ? 200 : 172) - (muchas ? 52 : 0), l = await Promise.all(d.copas.map(([s]) => cargar(`medios/placas/${s}`))), paso = Math.min(210, (W - 160) / hay); l.forEach((im, k) => { if (!im) return; const X = cx + (k - (hay - 1) / 2) * paso, q = d.copas[k][1], w = Math.min(paso * .62, h * im.width / im.height), corr = q > 1 && !muchas ? 26 : 0; const e = Math.min(w / im.width, h / im.height); x.drawImage(im, X - im.width * e / 2 - corr, y + h - im.height * e, im.width * e, im.height * e); if (q > 1) { F(x, 400, muchas ? 42 : 56, AN); if (muchas) pon(x, `x${q}`, X, y + h + 48, '#fff', 'center'); else pon(x, `x${q}`, X + im.width * e / 2 - corr + 8, y + h, '#fff'); } }); y += h + (muchas ? 52 : 0); }
  cifras(x, d.cifras, cx, y + (alta ? 170 : 138), alta ? 124 : 104, d.cifras.length > 3 ? 235 : 270); await logo(x, cx, alta ? 1765 : 1300, alta ? 112 : 84); return c;
}
// 13. Resultado de un juego: la cara de cómo te fue
const CARA = { gane: ['medios/j/jose-sand.webp', .14, .3], casi: ['medios/placas/casi.jpg', .2, .32], perdi: ['medios/placas/perdi.jpg', .3, .36] };
// d.adivina: en los juegos de adivinar va una silueta, para que la foto no parezca la respuesta
async function silueta(x, W, B) {
  const i = await cargar('medios/placas/marcelino-espalda.webp'), an = W * 1.75, al = an * i.height / i.width, m = document.createElement('canvas'); m.width = W; m.height = B; const y = m.getContext('2d');
  y.drawImage(i, W / 2 - an * .47 + 180, 110 - al * .195, an, al); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#1c0409'; y.fillRect(0, 0, W, B); x.drawImage(m, 0, 0); F(x, 400, 300, AN); pon(x, '?', W / 2, 430, '#ffffff', 'center');
}
export async function reto(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, cx = W / 2, B = alta ? 1330 : 940, [s, ca, si] = CARA[d.como]; await humo(x, W, H); if (d.adivina) await silueta(x, W, B); else cubrir(x, await cargar(s), 0, 0, W, B, ca, si); fundido(x, 0, B - 600, 0, B - 40, [0, 0, W, H]);
  const n = encaja(x, d.numero.toUpperCase(), AN, 400, 330, 130, W - 144, 1); pon(x, n.l[0], cx, B + 60, ORO, 'center'); renglon(x, d.juego, CU, 400, 72, 44, W - 144, cx, B + 60 - n.px * .92 - 24, '#fff', 'center');
  renglon(x, d.frase.toUpperCase(), AN, 400, 76, 34, W - 144, cx, B + 172, '#fff', 'center'); F(x, 600, 38, MO); pon(x, d.enlace, cx, B + 236, CL, 'center'); await logo(x, cx, B + 352, 104); return c;
}
// El álbum: cuánto lleva pegado y nueve de sus figuritas
export async function figuritas(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), alta = H > 1400, M = 72, T = alta ? 150 : 0; await humo(x, W, H); F(x, 400, 62, CU); pon(x, 'Mi álbum granate', M, T + 116); F(x, 400, 190, AN); pon(x, d.pc, M, T + 312, ORO); const a = x.measureText(d.pc).width; F(x, 600, 36, MO); pon(x, d.sub, M + a + 26, T + 306);
  const cols = alta ? 3 : 4, l = d.l.slice(0, alta ? 9 : 8), sp = 20, fin = H - (alta ? 230 : 110), Y = T + 372, filas = alta ? 3 : 2, h = Math.min(((W - M * 2 - sp * (cols - 1)) / cols) * 1.4, (fin - 90 - Y - sp * (filas - 1)) / filas), w = h / 1.4, X0 = M + (W - M * 2 - w * cols - sp * (cols - 1)) / 2;
  for (let k = 0; k < l.length; k++) { const q = l[k], X = X0 + (k % cols) * (w + sp), y = Y + Math.floor(k / cols) * (h + sp), m = w * .04, pie = h * .17; x.fillStyle = q.r === 2 ? ORO : '#fff'; x.fillRect(X, y, w, h); x.save(); x.beginPath(); x.rect(X + m, y + m, w - m * 2, h - pie - m); x.clip(); x.fillStyle = HONDO; x.fillRect(X, y, w, h); cubrir(x, await cargar(q.src), X + m, y + m, w - m * 2, h - pie - m, q.cara); x.restore(); renglon(x, q.n.toUpperCase(), AN, 400, w * .15, 15, w - m * 4, X + w / 2, y + h - pie * .28, '#4E1019', 'center'); }
  F(x, 700, 38, MO); pon(x, '¿Cuántas tenés vos?', M, fin); F(x, 500, 32, MO); pon(x, d.enlace, M, fin + 46, CL); await logo(x, W - 112, fin + 8, 104); return c;
}
// 14. La grilla: el tablero con los puntos de cada casillero, sin decir los nombres. cab: [escudo o null, texto]
export async function tablero(d, f = 'post') {
  const [c, x, W, H] = lienzo(f), M = 72, alta = H > 1400, T = alta ? 220 : 0; panel(x, W, H); F(x, 400, 66, CU); pon(x, 'La grilla', M, T + 120); F(x, 400, 190, AN); pon(x, d.puntos, M, T + 318, ORO); const a = x.measureText(d.puntos).width; F(x, 700, 42, MO); pon(x, 'puntos', M + a + 24, T + 268); pon(x, d.sub, M + a + 24, T + 318, CL);
  const X0 = M + 196, Y0 = T + 530, L = 240, sp = 10; const cabeza = async ([s, t], cx, cy) => { const i = await cargar(s); caber(x, i, cx, cy - (t ? 26 : 0), 84); let px = 28, l; do { F(x, 600, px, MO); l = partir(x, t, 200); } while (l.length > (i ? 2 : 4) && --px > 19); l.forEach((q, k) => pon(x, q, cx, (i ? cy + 48 : cy + 12 - (l.length - 1) * 17) + k * px * 1.2, '#fff', 'center')); };
  for (let k = 0; k < 3; k++) { await cabeza(d.col[k], X0 + k * (L + sp) + L / 2, Y0 - 92); await cabeza(d.fila[k], M + 88, Y0 + k * (L * .82 + sp) + L * .41); }
  const h = L * .82; d.celdas.forEach((v, k) => { const X = X0 + (k % 3) * (L + sp), Y = Y0 + Math.floor(k / 3) * (h + sp), oro = v >= 90; x.fillStyle = v === null ? '#ffffff14' : oro ? ORO : '#ffffff'; x.fillRect(X, Y, L, h); F(x, 400, 100, AN); pon(x, v === null ? '' : String(v), X + L / 2, Y + h / 2 + 42, oro ? '#4E1019' : GR, 'center'); });
  F(x, 700, 38, MO); pon(x, '¿Cuántos puntos hacés vos?', M, T + 1252); F(x, 500, 32, MO); pon(x, d.enlace, M, T + 1298, CL); await logo(x, 968, T + 1258, 104); return c;
}
