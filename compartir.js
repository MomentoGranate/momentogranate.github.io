// Compartir: la ventana que muestra la imagen antes de mandarla, en posteo o historia, y el dibujo de los zócalos.
// Los dibujos están en app/moldes.js y los datos de cada imagen, en app/placas.js: los dos se bajan recién al abrir la ventana.
import { el, poner, botones } from './util.js';
import { suceso } from './visitas.js';
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const partir = (x, texto, ancho) => { const l = ['']; for (const p of texto.split(' ')) { const q = l.at(-1) ? l.at(-1) + ' ' + p : p; if (x.measureText(q).width > ancho && l.at(-1)) l.push(p); else l[l.length - 1] = q; } return l; };

export const placa = (cual, ...datos) => async (f) => (await import('./placas.js')).dibujar(cual, f, ...datos);
export const FORMATOS = { historia: 'Historia', post: 'Posteo', pantalla: 'Pantalla' };
// La imagen se arma antes de tocar Compartir: el iPhone no deja abrir el menú si hay que esperar.
// hacer(formato): devuelve el lienzo. formatos: los que tiene. texto: lo que acompaña a la imagen. alt: qué se ve.
let ultimo = 'historia';
export function ventana({ titulo = 'Así queda', nombre, hacer, formatos = ['historia', 'post'], texto, alt = 'La imagen para compartir', formato }) {
  const vista = el('dialog', { class: 'fo-vista', 'aria-label': 'Compartir la imagen' }), marco = el('div'), acc = el('div', { class: 'acciones' }), elige = el('div'), cerrar = () => vista.close(); let vez = 0, url = '', f = formato ?? (formatos.includes(ultimo) ? ultimo : formatos[0]);
  const armar = async () => {
    const esta = ++vez; poner(elige, formatos.length > 1 && botones('Formato', formatos.map((k) => [k, FORMATOS[k]]), f, (v) => { f = v; ultimo = v; armar(); }));
    marco.className = `fo-marco ${f}`; poner(marco, el('p', { class: 'nada', role: 'status' }, 'Armando la imagen…')); poner(acc);
    try {
      const c = await hacer(f), b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.93)); if (esta !== vez) return;
      const archivo = new File([b], `${nombre}.jpg`, { type: 'image/jpeg' }), puede = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] }); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b);
      poner(marco, el('img', { src: url, alt }));
      const bajar = () => { suceso(`comparte-guarda-${f}`, `Guardaron una imagen (${f})`); const a = el('a', { href: url, download: archivo.name }); document.body.append(a); a.click(); a.remove(); };
      poner(acc, puede && el('button', { type: 'button', class: 'boton', onclick: async () => { try { await navigator.share(texto ? { files: [archivo], text: texto } : { files: [archivo] }); suceso(`comparte-imagen-${nombre}`, `Compartieron la imagen ${nombre}`); } catch (x) { if (x.name !== 'AbortError') bajar(); } } }, 'Compartir'), el('button', { type: 'button', class: `boton ${puede ? 'claro' : ''}`, onclick: bajar }, 'Guardar la imagen'));
    } catch (x) { console.error(x); if (esta === vez) poner(marco, el('p', { class: 'nada' }, 'No se pudo armar la imagen. Revisá la señal y probá de nuevo.')); }
  };
  poner(vista, el('div', { class: 'fo-hoja-c' }, el('h2', { class: 'tit' }, titulo), el('button', { type: 'button', class: 'ver', onclick: cerrar }, 'Cerrar')), elige, marco, acc);
  vista.addEventListener('click', (ev) => { if (ev.target === vista) cerrar(); }); addEventListener('hashchange', cerrar);
  vista.addEventListener('close', () => { vez++; removeEventListener('hashchange', cerrar); vista.remove(); const u = url; if (u) setTimeout(() => URL.revokeObjectURL(u), 20000); }, { once: true });
  document.body.append(vista); vista.showModal(); armar();
}
export const compartirBoton = (texto, hacer, nombre, mas = {}) => el('button', { class: 'boton', type: 'button', onclick: () => ventana({ hacer, nombre, ...mas }) }, texto);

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
