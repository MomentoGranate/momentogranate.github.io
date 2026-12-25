// Arma imágenes para redes con lo que se ve en la app y las comparte (o las baja en la computadora).
import { ruta, miles } from './util.js';
const FUENTE = '"Roboto Condensed", "Avenir Next Condensed", "Bahnschrift Condensed", Bahnschrift, "sans-serif-condensed", "Arial Narrow", sans-serif';
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const partir = (x, texto, ancho) => { const l = ['']; for (const p of texto.split(' ')) { const q = l.at(-1) ? l.at(-1) + ' ' + p : p; if (x.measureText(q).width > ancho && l.at(-1)) l.push(p); else l[l.length - 1] = q; } return l; };
export function base(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#7A1F2B'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#5C1520'; x.save(); x.transform(1, 0, -0.35, 1, 0, 0); for (let i = 0; i < 4; i++) x.fillRect(W * 0.62 + i * 150, 0, 64, H); x.restore();
  return [c, x];
}
export const letra = (x, t, px, X, Y, { ancho = 960, color = '#fff', peso = 800, alinear = 'left', max = 9, alto = 0.98 } = {}) => {
  x.font = `${peso} ${px}px ${FUENTE}`; x.fillStyle = color; x.textAlign = alinear; x.textBaseline = 'top';
  let l = partir(x, t, ancho); while (l.length > max && px > 30) { px -= 4; x.font = `${peso} ${px}px ${FUENTE}`; l = partir(x, t, ancho); }
  l.forEach((s, i) => x.fillText(s, X, Y + i * px * alto)); return Y + l.length * px * alto;
};
const firma = async (x, W, H) => { const l = await cargar('logo.png'); if (l) x.drawImage(l, 60, H - 150, 100, (100 * l.height) / l.width); letra(x, 'MOMENTO GRANATE', 46, 180, H - 122, {}); };
const poner = (x, img, X, Y, W, H, gris) => { const e = Math.max(W / img.width, H / img.height), w = W / e, h = H / e; x.save(); if (gris) x.filter = 'grayscale(1) contrast(1.15)'; x.drawImage(img, (img.width - w) / 2, Math.min((img.height - h) * 0.12, img.height - h), w, h, X, Y, W, H); x.restore(); };
export async function figurita(j, cifras, sub) {
  const [c, x] = base(1080, 1350), f = j.foto && await cargar(ruta(j));
  if (f) { poner(x, f, 60, 60, 960, 830); const g = x.createLinearGradient(0, 560, 0, 890); g.addColorStop(0, '#7A1F2B00'); g.addColorStop(1, '#7A1F2B'); x.fillStyle = g; x.fillRect(60, 560, 960, 332); }
  const y = letra(x, j.n.toUpperCase(), 120, 60, 790, { max: 2 }); letra(x, sub, 40, 60, y + 6, { peso: 500, color: '#F3E3E5' });
  cifras.slice(0, 4).forEach(([n, t], i) => { letra(x, typeof n === 'number' ? miles(n) : n, 92, 60 + i * 245, 1068, {}); letra(x, t, 32, 60 + i * 245, 1158, { peso: 500, color: '#F3E3E5', ancho: 230, max: 1 }); });
  await firma(x, 1080, 1350); return c;
}
export async function placa(titulo, texto, ent) {
  const [c, x] = base(1080, 1350), f = ent?.foto && await cargar(ruta(ent));
  if (f && ent.k !== 'r') { poner(x, f, 0, 0, 1080, 760); const g = x.createLinearGradient(0, 380, 0, 762); g.addColorStop(0, '#7A1F2B00'); g.addColorStop(1, '#7A1F2B'); x.fillStyle = g; x.fillRect(0, 380, 1080, 384); }
  else if (f) x.drawImage(f, 60, 170, 330 * Math.min(1, f.width / f.height), 330 * Math.min(1, f.height / f.width));
  letra(x, titulo.toUpperCase(), 48, 60, f ? 690 : 330, { color: '#FFAC33' }); letra(x, texto, texto.length > 110 ? 72 : 90, 60, f ? 755 : 400, { max: 6 });
  await firma(x, 1080, 1350); return c;
}
export async function equipo(titulo, sub, puestos) { // puestos: [{x, y, j}] con x e y de 0 a 100
  const [c, x] = base(1080, 1350); letra(x, titulo.toUpperCase(), 92, 60, 46, { max: 1 }); letra(x, sub, 40, 60, 140, { peso: 500, color: '#F3E3E5' });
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
  const [, W, H] = FORMATOS[formato], [c, x] = base(W, H), an = W > H, T = an ? 330 : 320, y0 = an ? 250 : H * 0.24, dx = an ? 560 : 270;
  letra(x, rotulo.toUpperCase(), an ? 64 : 62, W / 2, an ? 90 : H * 0.09, { alinear: 'center', color: '#FFAC33', ancho: W - 160, max: 2 });
  await escudo(x, L.src, L.n, W / 2 - dx, y0, T); await escudo(x, V.src, V.n, W / 2 + dx, y0, T);
  letra(x, centro, centro.length > 3 ? (an ? 200 : 128) : an ? 260 : 190, W / 2, y0 + T / 2 - (centro.length > 3 ? (an ? 100 : 64) : an ? 130 : 95), { alinear: 'center', ancho: 600, max: 1 });
  for (const [e, s] of [[L, -1], [V, 1]]) letra(x, e.n.toUpperCase(), an ? 70 : 60, W / 2 + s * dx, y0 + T + 30, { alinear: 'center', ancho: an ? 640 : 480, max: 2 });
  let y = y0 + T + (an ? 170 : 210); for (const l of lineas.filter(Boolean)) y = letra(x, l, an ? 44 : 50, W / 2, y, { alinear: 'center', peso: 600, color: '#F3E3E5', ancho: W - 180, max: 3, alto: 1.15 }) + 14;
  await firma(x, W, H); return c;
}
export async function placaLista(formato, titulo, sub, filas, sinNro) { // filas: [texto, valores, resaltada]
  const [, W, H] = FORMATOS[formato], [c, x] = base(W, H); let y = letra(x, titulo.toUpperCase(), 92, 60, 56, { ancho: W - 120, max: 2 }); y = letra(x, sub, 40, 60, y + 8, { peso: 500, color: '#F3E3E5', ancho: W - 120, max: 1 }) + 24;
  const libre = H - y - 190, alto = Math.min(104, libre / Math.max(filas.length, 1)), px = Math.min(56, alto * 0.62);
  filas.forEach(([t, vs, yo], i) => { const Y = y + i * alto; x.fillStyle = yo ? '#FFAC33' : i % 2 ? '#5C1520' : '#4E1019'; x.fillRect(60, Y, W - 120, alto - 4); const col = yo ? '#2B0A10' : '#fff', by = Y + (alto - 4 - px) / 2 + px * 0.08; if (!sinNro) letra(x, String(i + 1), px, 84, by, { color: col, max: 1 }); letra(x, t, px, sinNro ? 90 : 160, by, { color: col, max: 1, ancho: W - 300 - vs.length * 130 }); vs.forEach((v, k) => letra(x, String(v), px, W - 90 - (vs.length - 1 - k) * 140, by, { color: col, alinear: 'right', max: 1 })); });
  await firma(x, W, H); return c;
}
export const tablaImg = (titulo, sub, filas) => placaLista('post', titulo, `${sub} · puntos, partidos y diferencia`, filas.map(([n, a, b, d, yo]) => [n, [a, b, d], yo]));
export async function placaTexto(formato, rotulo, texto, ent) {
  const [, W, H] = FORMATOS[formato], [c, x] = base(W, H), f = ent?.foto && ent.k !== 'r' && await cargar(ruta(ent)), an = W > H;
  if (f && an) { poner(x, f, W - 760, 0, 760, H); const g = x.createLinearGradient(W - 760, 0, W - 420, 0); g.addColorStop(0, '#7A1F2B'); g.addColorStop(1, '#7A1F2B00'); x.fillStyle = g; x.fillRect(W - 762, 0, 344, H); }
  else if (f) { const h = H * 0.55; poner(x, f, 0, 0, W, h); const g = x.createLinearGradient(0, h * 0.5, 0, h); g.addColorStop(0, '#7A1F2B00'); g.addColorStop(1, '#7A1F2B'); x.fillStyle = g; x.fillRect(0, h * 0.5, W, h * 0.5 + 2); }
  const y = an ? 150 : f ? H * 0.5 : H * 0.2, ancho = an ? (f ? W - 800 : W - 200) : W - 120; letra(x, rotulo.toUpperCase(), 52, 60, y, { color: '#FFAC33', ancho, max: 1 }); letra(x, texto, texto.length > 140 ? 68 : 92, 60, y + 72, { ancho, max: an ? 7 : 8 });
  await firma(x, W, H); return c;
}
// Zócalo de 1920 x 1080 con fondo transparente, para poner encima del video en el programa de transmisión.
export async function zocalo(nombre, rol) {
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d'), l = await cargar('logo.png');
  x.font = `800 84px ${FUENTE}`; const w1 = x.measureText(nombre.toUpperCase()).width; x.font = `600 44px ${FUENTE}`; const w = Math.min(1500, Math.max(w1, x.measureText(rol).width) + 230);
  x.save(); x.transform(1, 0, -0.18, 1, 170, 0); x.fillStyle = '#7A1F2B'; x.fillRect(110, 840, w, 104); x.fillStyle = '#fff'; if (rol) x.fillRect(110, 944, w - 90, 58); x.fillStyle = '#FFAC33'; x.fillRect(96, 840, 14, rol ? 162 : 104); x.restore();
  if (l) x.drawImage(l, 118, 852, 80, (80 * l.height) / l.width);
  letra(x, nombre.toUpperCase(), 84, 226, 852, { ancho: w - 190, max: 1 }); if (rol) letra(x, rol, 44, 226, 953, { ancho: w - 280, max: 1, peso: 600, color: '#7A1F2B' }); return c;
}
export const enviarPng = async (c, nombre) => { const b = await new Promise((r) => c.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${nombre}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
// Mapa de tiros o de calor sobre la cancha entera o la mitad. tiros: { tipo, x, y }; calor: lienzo ya pintado.
export async function placaMapa({ titulo, sub, pie, tiros, calor }) {
  const [, W, H] = FORMATOS.post, [c, x] = base(W, H); let y = letra(x, titulo.toUpperCase(), 84, 60, 50, { ancho: W - 120, max: 1 }); y = letra(x, sub, 40, 60, y + 8, { peso: 500, color: '#F3E3E5', ancho: W - 120, max: 1 }) + 34;
  const media = !calor && tiros.every((t) => t.y <= 50), largo = media ? 52.5 : 105, e = Math.min((W - 120) / 68, (H - y - 260) / largo), X0 = (W - 68 * e) / 2, T = (a, b) => [X0 + (a / 100) * 68 * e, y + (b / 100) * 105 * e];
  x.fillStyle = '#FBF6F4'; x.fillRect(X0 - 14, y - 14, 68 * e + 28, largo * e + 28); if (calor) { x.imageSmoothingQuality = 'high'; x.drawImage(calor, X0, y, 68 * e, 105 * e); }
  x.save(); x.translate(X0, y); x.scale(e, e); x.strokeStyle = '#A33A47'; x.lineWidth = 0.28; const r = (...a) => x.strokeRect(...a), arco = (...a) => { x.beginPath(); x.arc(...a); x.stroke(); }, q = Math.asin(5.5 / 9.15);
  r(0, 0, 68, largo); r(13.84, 0, 40.32, 16.5); r(24.84, 0, 18.32, 5.5); arco(34, 11, 9.15, q, Math.PI - q); if (media) arco(34, 52.5, 9.15, Math.PI, 0); else { r(0, 0, 68, 52.5); arco(34, 52.5, 9.15, 0, 7); r(13.84, 88.5, 40.32, 16.5); r(24.84, 99.5, 18.32, 5.5); arco(34, 94, 9.15, Math.PI + q, -q); } x.restore();
  for (const t of tiros ?? []) { const [a, b] = T(t.x, t.y), R = media ? 17 : 13; x.beginPath(); if (t.tipo === 'tapado') x.rect(a - R * 0.85, b - R * 0.85, R * 1.7, R * 1.7); else if (t.tipo === 'palo') { x.moveTo(a, b - R * 1.2); x.lineTo(a + R * 1.2, b); x.lineTo(a, b + R * 1.2); x.lineTo(a - R * 1.2, b); x.closePath(); } else x.arc(a, b, t.tipo === 'gol' ? R * 1.25 : R, 0, 7); x.fillStyle = { gol: '#FFAC33', arco: '#7A1F2B', palo: '#221518', tapado: '#A79A9C', afuera: '#FBF6F4' }[t.tipo]; x.fill(); x.lineWidth = 4; x.strokeStyle = t.tipo === 'gol' ? '#221518' : t.tipo === 'afuera' ? '#7A1F2B' : '#fff'; x.stroke(); }
  letra(x, pie, 40, 60, y + largo * e + 28, { peso: 600, color: '#FFAC33', ancho: W - 120, max: 1 }); await firma(x, W, H); return c;
}
