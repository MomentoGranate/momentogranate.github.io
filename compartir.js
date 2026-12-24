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
