// Arma imágenes para redes con lo que se ve en la app y las comparte (o las baja en la computadora).
import { ruta, miles } from './util.js';
const FUENTE = '"Anton", "Roboto Condensed", "Avenir Next Condensed", "Bahnschrift Condensed", Bahnschrift, "sans-serif-condensed", "Arial Narrow", sans-serif';
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const partir = (x, texto, ancho) => { const l = ['']; for (const p of texto.split(' ')) { const q = l.at(-1) ? l.at(-1) + ' ' + p : p; if (x.measureText(q).width > ancho && l.at(-1)) l.push(p); else l[l.length - 1] = q; } return l; };
export async function base(W, H) { // fondo de humo, el mismo de las transmisiones
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#7A1F2B'; x.fillRect(0, 0, W, H);
  const h = await cargar('humo.webp'); if (h) { const e = Math.max(W / h.width, H / h.height), w = W / e, a = H / e; x.drawImage(h, (h.width - w) * 0.36, (h.height - a) / 2, w, a, 0, 0, W, H); }
  return [c, x];
}
export const letra = (x, t, px, X, Y, { ancho = 960, color = '#fff', peso = 800, alinear = 'left', max = 9, alto = 0.98 } = {}) => {
  x.font = `${peso} ${px}px ${FUENTE}`; x.fillStyle = color; x.textAlign = alinear; x.textBaseline = 'top';
  let l = partir(x, t, ancho); while (l.length > max && px > 30) { px -= 4; x.font = `${peso} ${px}px ${FUENTE}`; l = partir(x, t, ancho); }
  l.forEach((s, i) => x.fillText(s, X, Y + i * px * alto)); return Y + l.length * px * alto;
};
const firma = async (x, W, H) => { const l = await cargar('logo.png'); if (l) x.drawImage(l, 60, H - 150, 100, (100 * l.height) / l.width); letra(x, 'MOMENTO GRANATE', 46, 180, H - 122, {}); };
const poner = (x, img, X, Y, W, H, gris) => { const e = Math.max(W / img.width, H / img.height), w = W / e, h = H / e; x.save(); if (gris) x.filter = 'grayscale(1) contrast(1.15)'; x.drawImage(img, (img.width - w) / 2, Math.min((img.height - h) * 0.12, img.height - h), w, h, X, Y, W, H); x.restore(); };
// la foto se desvanece sobre el humo. de y a: dónde empieza y termina el fundido, en la misma foto
const fundir = (x, f, X, Y, W, H, [x0, y0], [x1, y1]) => { const c = document.createElement('canvas'); c.width = W; c.height = Math.round(H); const q = c.getContext('2d'); poner(q, f, 0, 0, W, H); const g = q.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); q.globalCompositeOperation = 'destination-out'; q.fillStyle = g; q.fillRect(0, 0, W, H); x.drawImage(c, X, Y); };
export async function figurita(j, cifras, sub) {
  const [c, x] = await base(1080, 1350), f = j.foto && await cargar(ruta(j));
  if (f) fundir(x, f, 60, 60, 960, 830, [0, 430], [0, 730]);
  const y = letra(x, j.n.toUpperCase(), 120, 60, 790, { max: 2 }); letra(x, sub, 40, 60, y + 6, { peso: 500, color: '#F3E3E5' });
  cifras.slice(0, 4).forEach(([n, t], i) => { letra(x, typeof n === 'number' ? miles(n) : n, 92, 60 + i * 245, 1068, {}); letra(x, t, 32, 60 + i * 245, 1158, { peso: 500, color: '#F3E3E5', ancho: 230, max: 1 }); });
  await firma(x, 1080, 1350); return c;
}
export async function placa(titulo, texto, ent) {
  const [c, x] = await base(1080, 1350), f = ent?.foto && await cargar(ruta(ent));
  if (f && ent.k !== 'r') fundir(x, f, 0, 0, 1080, 760, [0, 380], [0, 740]);
  else if (f) x.drawImage(f, 60, 170, 330 * Math.min(1, f.width / f.height), 330 * Math.min(1, f.height / f.width));
  letra(x, titulo.toUpperCase(), 48, 60, f ? 690 : 330, { color: '#FFAC33' }); letra(x, texto, texto.length > 110 ? 72 : 90, 60, f ? 755 : 400, { max: 6 });
  await firma(x, 1080, 1350); return c;
}
export async function equipo(titulo, sub, puestos) { // puestos: [{x, y, j}] con x e y de 0 a 100
  const [c, x] = await base(1080, 1350); letra(x, titulo.toUpperCase(), 92, 60, 46, { max: 1 }); letra(x, sub, 40, 60, 140, { peso: 500, color: '#F3E3E5' });
  x.fillStyle = '#1F6B45'; x.fillRect(60, 205, 960, 960); x.fillStyle = '#237A4F'; for (let i = 0; i < 8; i += 2) x.fillRect(60, 205 + i * 120, 960, 120);
  x.strokeStyle = '#ffffff90'; x.lineWidth = 4; x.strokeRect(84, 229, 912, 912); x.beginPath(); x.moveTo(84, 685); x.lineTo(996, 685); x.stroke(); x.beginPath(); x.arc(540, 685, 100, 0, 7); x.stroke(); x.strokeRect(300, 1000, 480, 141); x.strokeRect(300, 229, 480, 141);
  for (const p of puestos) { const X = 84 + p.x * 9.12, Y = 229 + p.y * 9.12, f = p.j?.foto && await cargar(ruta(p.j)); x.save(); x.beginPath(); x.arc(X, Y, 58, 0, 7); x.fillStyle = '#7A1F2B'; x.fill(); x.clip(); if (f) poner(x, f, X - 58, Y - 58, 116, 116); x.restore(); x.beginPath(); x.arc(X, Y, 58, 0, 7); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke(); const n = (p.j?.n ?? '').split(' ').slice(-1)[0].toUpperCase(); x.font = `800 32px ${FUENTE}`; const w = x.measureText(n).width + 20; x.fillStyle = '#4E1019'; x.fillRect(X - w / 2, Y + 50, w, 38); letra(x, n, 32, X, Y + 54, { alinear: 'center' }); }
  await firma(x, 1080, 1350); return c;
}
export async function enviar(c, nombre) {
  const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)), f = new File([b], `${nombre}.jpg`, { type: 'image/jpeg' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

// ---------- Placas del taller. Formatos: posteo, historia y pantalla de transmisión. ----------
export const FORMATOS = { post: ['Posteo', 1080, 1350], historia: ['Historia', 1080, 1920], pantalla: ['Pantalla', 1920, 1080] };
const escudo = async (x, src, n, X, Y, T) => { const f = src && await cargar(src); if (f) { const e = Math.min(T / f.width, T / f.height); x.drawImage(f, X - (f.width * e) / 2, Y + (T - f.height * e) / 2, f.width * e, f.height * e); } else { x.fillStyle = '#F3E3E5'; x.beginPath(); x.arc(X, Y + T / 2, T / 2, 0, 7); x.fill(); letra(x, n[0], T * 0.6, X, Y + T * 0.22, { alinear: 'center', color: '#7A1F2B' }); } };
export async function placaCruce(formato, { rotulo, L, V, centro, lineas = [] }) { // L y V: { n, src }
  const [, W, H] = FORMATOS[formato], [c, x] = await base(W, H), an = W > H, T = an ? 330 : 320, y0 = an ? 250 : H * 0.24, dx = an ? 560 : 270;
  letra(x, rotulo.toUpperCase(), an ? 64 : 62, W / 2, an ? 90 : H * 0.09, { alinear: 'center', color: '#FFAC33', ancho: W - 160, max: 2 });
  await escudo(x, L.src, L.n, W / 2 - dx, y0, T); await escudo(x, V.src, V.n, W / 2 + dx, y0, T);
  letra(x, centro, centro.length > 3 ? (an ? 200 : 128) : an ? 260 : 190, W / 2, y0 + T / 2 - (centro.length > 3 ? (an ? 100 : 64) : an ? 130 : 95), { alinear: 'center', ancho: 600, max: 1 });
  for (const [e, s] of [[L, -1], [V, 1]]) letra(x, e.n.toUpperCase(), an ? 70 : 60, W / 2 + s * dx, y0 + T + 30, { alinear: 'center', ancho: an ? 640 : 480, max: 2 });
  let y = y0 + T + (an ? 170 : 210); for (const l of lineas.filter(Boolean)) y = letra(x, l, an ? 44 : 50, W / 2, y, { alinear: 'center', peso: 600, color: '#F3E3E5', ancho: W - 180, max: 3, alto: 1.15 }) + 14;
  await firma(x, W, H); return c;
}
export async function placaLista(formato, titulo, sub, filas, sinNro) { // filas: [texto, valores, resaltada]
  const [, W, H] = FORMATOS[formato], [c, x] = await base(W, H); let y = letra(x, titulo.toUpperCase(), 92, 60, 56, { ancho: W - 120, max: 2 }); y = letra(x, sub, 40, 60, y + 8, { peso: 500, color: '#F3E3E5', ancho: W - 120, max: 1 }) + 24;
  const libre = H - y - 190, alto = Math.min(104, libre / Math.max(filas.length, 1)), px = Math.min(56, alto * 0.62);
  filas.forEach(([t, vs, yo], i) => { const Y = y + i * alto; x.fillStyle = yo ? '#FFAC33' : i % 2 ? '#1A050AA6' : '#1A050A73'; x.fillRect(60, Y, W - 120, alto - 4); const col = yo ? '#2B0A10' : '#fff', by = Y + (alto - 4 - px) / 2 + px * 0.08; if (!sinNro) letra(x, String(i + 1), px, 84, by, { color: col, max: 1 }); letra(x, t, px, sinNro ? 90 : 160, by, { color: col, max: 1, ancho: W - 300 - vs.length * 130 }); vs.forEach((v, k) => letra(x, String(v), px, W - 90 - (vs.length - 1 - k) * 140, by, { color: col, alinear: 'right', max: 1 })); });
  await firma(x, W, H); return c;
}
export const tablaImg = (titulo, sub, filas) => placaLista('post', titulo, `${sub} · puntos, partidos y diferencia`, filas.map(([n, a, b, d, yo]) => [n, [a, b, d], yo]));
export async function placaTexto(formato, rotulo, texto, ent) {
  const [, W, H] = FORMATOS[formato], [c, x] = await base(W, H), f = ent?.foto && ent.k !== 'r' && await cargar(ruta(ent)), an = W > H;
  if (f && an) fundir(x, f, W - 760, 0, 760, H, [340, 0], [0, 0]);
  else if (f) { const h = H * 0.55; fundir(x, f, 0, 0, W, h, [0, h * 0.5], [0, h * 0.97]); }
  const y = an ? 150 : f ? H * 0.5 : H * 0.2, ancho = an ? (f ? W - 800 : W - 200) : W - 120; letra(x, rotulo.toUpperCase(), 52, 60, y, { color: '#FFAC33', ancho, max: 1 }); letra(x, texto, texto.length > 140 ? 68 : 92, 60, y + 72, { ancho, max: an ? 7 : 8 });
  await firma(x, W, H); return c;
}
// Zócalo de 1920 x 1080 con fondo transparente. z: { r: rótulo, x: lo principal, s: detalle, i: { src, tipo } }. Lo usan la pantalla al aire y las imágenes.
export async function dibujarZocalo(z) {
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d'), TX = '"Montserrat", "Segoe UI", sans-serif';
  await Promise.all([document.fonts.load('400 70px Anton'), document.fonts.load('600 36px Montserrat')]).catch(() => {});
  const [img, humo] = await Promise.all([z.i ? cargar(z.i.src) : null, cargar('humo.webp')]), pie = 984, izq = 96, margen = 34, foto = img ? 196 : 0;
  x.textBaseline = 'alphabetic'; let px = 72, l; const max = 1180;
  do { x.font = `400 ${px}px Anton, sans-serif`; l = partir(x, z.x || ' ', max); if (l.length <= 2) break; px -= 4; } while (px > 40); l = l.slice(0, 2);
  let w = Math.max(...l.map((q) => x.measureText(q).width)); x.font = `700 34px ${TX}`; w = Math.max(w, x.measureText(z.r).width); x.font = `600 34px ${TX}`; w = Math.max(w, x.measureText(z.s).width);
  const alto = Math.max(foto, 30 + (z.r ? 46 : 0) + l.length * px * 1.16 + (z.s ? 50 : 0) + 22), W = Math.min(1728, foto + w + margen * 2), Y = pie - alto;
  x.fillStyle = '#5E1523'; x.fillRect(izq, Y, W, alto); if (humo) x.drawImage(humo, Math.min(240, humo.width - W), 330, W, alto, izq, Y, W, alto);
  if (img) {
    x.save(); x.beginPath(); x.rect(izq, Y, foto, alto); x.clip(); x.fillStyle = z.i.tipo === 'escudo' ? '#fff' : '#12040966'; x.fillRect(izq, Y, foto, alto);
    if (z.i.tipo === 'foto') { const e = Math.max(foto / img.width, alto / img.height), a = foto / e, b = alto / e; x.drawImage(img, (img.width - a) / 2, (img.height - b) * 0.12, a, b, izq, Y, foto, alto); }
    else if (z.i.tipo === 'recorte') { const h = alto * 1.5, a = (h * img.width) / img.height; x.drawImage(img, izq + (foto - a) / 2, Y + 14, a, h); }
    else { const e = Math.min(136 / img.width, 136 / img.height); x.drawImage(img, izq + (foto - img.width * e) / 2, Y + (alto - img.height * e) / 2, img.width * e, img.height * e); }
    x.restore();
  }
  const X = izq + foto + margen, cuerpo = (z.r ? 46 : 0) + l.length * px * 1.16 + (z.s ? 50 : 0); let y = Y + (alto - cuerpo) / 2;
  const tope = W - foto - margen * 2;
  if (z.r) { x.fillStyle = '#F3E3E5'; x.font = `700 34px ${TX}`; x.fillText(z.r, X, y + 33, tope); y += 46; }
  x.fillStyle = '#fff'; x.font = `400 ${px}px Anton, sans-serif`; for (const q of l) { x.fillText(q, X, y + px * 0.98); y += px * 1.16; }
  if (z.s) { x.fillStyle = '#fff'; x.font = `600 34px ${TX}`; x.fillText(z.s, X, y + 38, tope); }
  return c;
}
export const enviarPng = async (c, nombre) => { const b = await new Promise((r) => c.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${nombre}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };

// ---------- Resultado de un juego: número gigante y, si hay, los cuadraditos (no cuentan las respuestas) ----------
const TONO = { v: '#2FA56A', a: '#FFAC33', r: '#C0392B', g: '#ffffff55', b: '#3C7DC4', m: '#9A62B8' };
// La pregunta del día. En la historia queda libre arriba y abajo lo que tapa Instagram, y un lugar para pegar el enlace.
export async function placaPregunta(formato, q, conRespuesta) {
  const [, W, H] = FORMATOS[formato], [c, x] = await base(W, H), alta = H > 1400, M = 90, A = W - M * 2, T = '"Montserrat", system-ui, sans-serif'; await Promise.all([document.fonts.load('800 60px "Montserrat"'), document.fonts.load('80px "Anton"')]).catch(() => {});
  const texto = (t, peso, px, Y, color, { izq = M, ancho = A, alto = 1.2, min = 34, max = 9 } = {}) => { let l; do { x.font = `${peso} ${px}px ${T}`; l = partir(x, t, ancho); if (l.length <= max) break; px -= 3; } while (px > min); x.fillStyle = color; x.textAlign = 'left'; x.textBaseline = 'top'; l.forEach((s, i) => x.fillText(s, izq, Y + i * px * alto)); return Y + l.length * px * alto; };
  let y = alta ? 270 : 80; y = letra(x, conRespuesta ? 'La respuesta' : 'La pregunta del día', 58, M, y, { color: '#FFAC33', ancho: A, max: 1 }) + 34;
  y = texto(q.t.replace('¿Quién es?', '¿Quién\u00a0es?'), 700, q.t.length > 120 ? 54 : q.t.length > 70 ? 62 : 74, y, '#fff', { max: 7 }) + (q.d ? 12 : 0); if (q.d) y = texto(q.d, 500, 34, y, '#F3E3E5', { max: 2 });
  y += alta ? 60 : 38; const paso = alta ? 122 : 106;
  q.op.forEach((o, i) => { const si = i === q.ok, Y = y + i * paso; x.globalAlpha = conRespuesta && !si ? 0.42 : 1; x.fillStyle = '#ffffff45'; x.fillRect(M, Y, A, 2); letra(x, 'ABCD'[i], 52, M, Y + 34, { color: '#FFAC33', max: 1 }); texto(o, conRespuesta && si ? 800 : 600, 46, Y + 34, conRespuesta && si ? '#FFAC33' : '#fff', { izq: M + 80, ancho: A - 80, max: 1, min: 26 }); x.globalAlpha = 1; });
  y += paso * 4; x.fillStyle = '#ffffff45'; x.fillRect(M, y, A, 2); if (conRespuesta) texto(q.x, 500, 34, y + 30, '#fff', { ancho: A - 230, max: alta ? 6 : 5, min: 24 });
  const l = await cargar('logo-nombre.png'), an = alta ? 210 : 170; if (l) { const al = (an * l.height) / l.width, Y = H - (alta ? 250 : 60) - al; x.drawImage(l, W - M - an, Y, an, al); if (!alta) texto('momentogranate.github.io/pregunta', 600, 28, Y + al - 36, '#F3E3E5', { ancho: 640, max: 1 }); }
  return c;
}
export async function placaJuego(titulo, numero, texto, cuadros = [], filas = []) {
  const [c, x] = await base(1080, 1350); letra(x, titulo.toUpperCase(), 54, 60, 70, { color: '#FFAC33', max: 2 });
  let y = letra(x, numero.toUpperCase(), numero.length > 14 ? 120 : numero.length > 7 ? 170 : 300, 60, 200, { max: 2 }); y = letra(x, texto, 56, 60, y + 20, { max: 4, alto: 1.15 }) + 40;
  const L = Math.min(110, (1160 - y) / Math.max(1, cuadros.length) - 14); cuadros.forEach((f, i) => [...f].forEach((k, j) => { x.fillStyle = TONO[k]; x.fillRect(60 + j * (L + 14), y + i * (L + 14), L, L); }));
  filas.forEach(([a, b], i) => { const Y = y + i * 74; x.fillStyle = '#ffffff30'; x.fillRect(60, Y - 12, 960, 2); letra(x, a, 44, 60, Y, { peso: 500, color: '#F3E3E5', ancho: 700, max: 1 }); letra(x, String(b), 48, 1020, Y - 2, { alinear: 'right', max: 1 }); });
  await firma(x, 1080, 1350); return c;
}
