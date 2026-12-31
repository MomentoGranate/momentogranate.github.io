// Tu formación: cada uno arma su equipo con el plantel actual, elige (o no) contra quién y lo comparte como posteo o historia.
import { el, poner, ruta, lista, botones, norm } from './util.js';
import { D, C, oficiales } from './datos.js';
import { fixture, proximo } from './extras.js';
import { puestoDe } from './carrera.js';
import { principal } from './posiciones.js';
import { cabe, NOMBRE, SIGLA } from './armalo.js';
import { solo, leer, guardar } from './mesa.js';
import { SITIO_WEB } from './enlaces.js';

// ---------- Los dibujos: cada línea va de abajo hacia arriba y de izquierda a derecha, con el puesto de cada lugar ----------
const LINEAS = {
  '4-3-3': [[0], [3, 2, 2, 1], [6, 5, 6], [8, 9, 8]], '4-2-3-1': [[0], [3, 2, 2, 1], [5, 5], [8, 6, 8], [9]], '4-4-2': [[0], [3, 2, 2, 1], [6, 5, 5, 6], [9, 9]],
  '4-3-1-2': [[0], [3, 2, 2, 1], [6, 5, 6], [6], [9, 9]], '4-1-4-1': [[0], [3, 2, 2, 1], [5], [8, 6, 6, 8], [9]], '3-5-2': [[0], [2, 2, 2], [3, 6, 5, 6, 1], [9, 9]], '3-4-3': [[0], [2, 2, 2], [3, 5, 5, 1], [8, 9, 8]], '5-3-2': [[0], [3, 2, 2, 2, 1], [6, 5, 6], [9, 9]],
};
const ANCHO = { 1: [50], 2: [34, 66], 3: [20, 50, 80], 4: [12.5, 37.5, 62.5, 87.5], 5: [10.5, 30, 50, 70, 89.5] };
// [{ k: puesto, x, y }] de 0 a 100. Los de afuera van apenas más adelante que los del medio.
const ALTURA = { 4: [89, 64.5, 40, 16], 5: [91.5, 71, 52.5, 36, 14], '4-3-1-2': [91.5, 72, 54.5, 32.5, 15] }, TALLE = { 4: 286, 5: 226 }; // alto de cada línea y ancho de cada jugador (la cancha mide 1000)
export const lugares = (f) => LINEAS[f].flatMap((l, i, t) => l.map((k, j) => ({ k, x: l.length === 2 && t[i][0] === 5 ? [25, 75][j] : ANCHO[l.length][j], y: (ALTURA[f] ?? ALTURA[t.length])[i] - (l.length > 2 && !(i === 1 && t.length === 5) && (j === 0 || j === l.length - 1) ? 2.5 : 0) })));

// ---------- Las fotos: recortadas a la altura del pecho ----------
// Las de estudio tienen todas el mismo encuadre. El que no tiene foto de estudio va con la camiseta: una foto de partido recortada desentona.
const CABEZA = { 'tobias-quiroz': [0.5, 0.48, 0.64] }; // dónde está el centro de la cabeza y qué parte del ancho ocupa
const RAZON = 0.6; // alto del recorte sobre su ancho
const deEstudio = (j) => j.foto === 2 && !CABEZA[j.id], conCara = (j) => j.foto === 2;
const LANUS = 'medios/lanus/actual.webp', CAMISETA = 'medios/c/titular-jugador-2027.webp';
// Dónde va la foto adentro del recorte: centro y ancho, en partes del ancho del recorte
const encuadre = (j) => { const [cx, cy, a] = CABEZA[j.id], w = 0.27 / a; return { cx, cy, w }; };
const borde = (j) => (j.foto === 2 ? [0.62, 1.15] : [0.26, 0.29]);
function busto(j) {
  const c = el('span', { class: 'busto', 'aria-hidden': 'true' });
  if (deEstudio(j)) c.append(el('img', { src: ruta(j), alt: '', class: 'estudio' }));
  else if (conCara(j)) { const { cx, cy, w } = encuadre(j), i = el('img', { src: ruta(j), alt: '', estilo: { width: `${w * 100}%` } }), [rx, ry] = borde(j); i.addEventListener('load', () => { const h = (w * i.naturalHeight) / i.naturalWidth; i.style.left = `${(0.5 - cx * w) * 100}%`; i.style.top = `${((0.2 - cy * h) / RAZON) * 100}%`; i.style.maskImage = `radial-gradient(${(rx / w) * 100}% ${(ry / h) * 100}% at ${cx * 100}% ${cy * 100}%, #000 62%, transparent)`; }); c.append(i); }
  else c.append(el('img', { src: CAMISETA, alt: '', class: 'prenda' }));
  return c;
}

// ---------- La imagen ----------
const traer = (s) => new Promise((ok) => { if (!s) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
const TITULO = 'Anton, "Arial Narrow", sans-serif', TEXTO = 'Montserrat, sans-serif', CURSIVA = '"DM Serif Display", Georgia, serif', ORO = '#F0CD86';
const cubrir = (x, i, W, H) => { const e = Math.max(W / i.width, H / i.height); x.drawImage(i, (W - i.width * e) / 2, (H - i.height * e) / 2, i.width * e, i.height * e); };
const caber = (x, i, cx, cy, T) => { if (!i) return; const e = Math.min(T / i.width, T / i.height); x.drawImage(i, cx - (i.width * e) / 2, cy - (i.height * e) / 2, i.width * e, i.height * e); };
const achica = (x, t, peso, px, letra, ancho, min = 24) => { do { x.font = `${peso} ${px}px ${letra}`; } while (x.measureText(t).width > ancho && (px -= 2) > min); return px; };
function pegar(x, j, img, X, Y, w) { // X: centro; Y: arriba
  const h = w * RAZON, c = document.createElement('canvas'), e = 2; c.width = w * e; c.height = h * e; const q = c.getContext('2d'); q.scale(e, e); q.imageSmoothingQuality = 'high';
  const abajo = () => { q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, h * 0.8, 0, h); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; };
  if (deEstudio(j)) q.drawImage(img, 0, 0, w, (w * img.height) / img.width);
  else if (conCara(j)) {
    const { cx, cy, w: p } = encuadre(j), iw = p * w, ih = (iw * img.height) / img.width, [rx, ry] = borde(j), Yc = 0.2 * w; q.drawImage(img, w / 2 - cx * iw, Yc - cy * ih, iw, ih);
    q.save(); q.globalCompositeOperation = 'destination-in'; q.translate(w / 2, Yc); q.scale(1, ry / rx); const g = q.createRadialGradient(0, 0, 0, 0, 0, rx * w); g.addColorStop(0.62, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(-w * 3, -w * 3, w * 6, w * 6); q.restore();
  } else caber(q, img, w / 2, h * 0.52, h * 0.96);
  abajo(); x.drawImage(c, X - w / 2, Y, w, h);
}
export const MEDIDAS = { post: [1080, 1350], historia: [1080, 1920] };
export async function imagenFormacion(formato, { nombre, forma, js, cap, rival }) { // js: once jugadores en el orden de lugares(forma)
  const [W, H] = MEDIDAS[formato], alta = H > 1400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  await Promise.all(['400 60px Anton', '700 30px Montserrat', 'italic 400 60px "DM Serif Display"'].map((f) => document.fonts.load(f, 'Áñ1'))).catch(() => {});
  const [humo, lanus, otro, marca, ...caras] = await Promise.all([traer('humo-hondo.webp'), traer(LANUS), traer(rival?.foto ? ruta(rival) : null), traer('logo-nombre.png'), ...js.map((j) => traer(conCara(j) ? ruta(j) : CAMISETA))]);
  x.fillStyle = '#4E1019'; x.fillRect(0, 0, W, H); if (humo) cubrir(x, humo, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7A1F2BB0'); g.addColorStop(1, '#3a0c16C0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // Título y escudos
  const M = 64, T = alta ? 230 : 0, der = rival ? 350 : 190; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = '#fff'; achica(x, nombre, 'italic 400', 68, CURSIVA, W - M * 2 - der); x.fillText(nombre, M, T + 118);
  const grande = rival ? `ANTE ${rival.n.toUpperCase()}` : forma, px = achica(x, grande, 400, rival ? 104 : 120, TITULO, W - M * 2 - der, 40); x.fillStyle = ORO; x.fillText(grande, M, T + 142 + px);
  if (otro) { caber(x, lanus, W - M - 255, T + 150, 140); caber(x, otro, W - M - 76, T + 150, 140); } else caber(x, lanus, W - M - 80, T + 152, 156);
  // Cancha
  const X0 = 40, Y0 = T + 282, w = W - 80, h = alta ? 1110 : 900, cy = Y0 + h / 2; x.strokeStyle = '#ffffff38'; x.lineWidth = 3; x.strokeRect(X0, Y0, w, h); x.beginPath(); x.moveTo(X0, cy); x.lineTo(X0 + w, cy); x.stroke(); x.beginPath(); x.arc(W / 2, cy, 120, 0, 7); x.stroke();
  for (const s of [1, -1]) { const b = s > 0 ? Y0 : Y0 + h; x.strokeRect(W / 2 - 240, b, 480, s * 140); x.strokeRect(W / 2 - 105, b, 210, s * 52); }
  const L = lugares(forma), ps = [...L.keys()].sort((a, b) => L[a].y - L[b].y), B = TALLE[LINEAS[forma].length] * (alta ? 1.12 : 1);
  for (const i of ps) {
    const j = js[i], X = X0 + (L[i].x * w) / 100, Y = Y0 + (L[i].y * h) / 100, alto = B * RAZON; { const r = B * 0.46, g = x.createRadialGradient(X, Y - alto * 0.32, 0, X, Y - alto * 0.32, r); g.addColorStop(0, '#D65A7466'); g.addColorStop(1, '#D65A7400'); x.fillStyle = g; x.fillRect(X - r, Y - alto * 0.32 - r, r * 2, r * 2); } if (caras[i]) pegar(x, j, caras[i], X, Y - alto + 24, B);
    const t = ape(j).toUpperCase(), n = achica(x, t, 400, alta ? 42 : 38, TITULO, 205), by = Y + 24 + n * 0.94, an = x.measureText(t).width; x.textAlign = 'left'; x.fillStyle = '#fff'; x.shadowColor = '#2a070ecc'; x.shadowBlur = 10; const r = cap === j.id ? 19 : 0, ini = X - (an + (r ? r * 2 + 10 : 0)) / 2; x.fillText(t, ini, by); x.shadowBlur = 0;
    if (r) { x.fillStyle = ORO; x.beginPath(); x.arc(ini + an + 10 + r, by - n * 0.42, r, 0, 7); x.fill(); x.fillStyle = '#4E1019'; x.font = `400 25px ${TITULO}`; x.textAlign = 'center'; x.fillText('C', ini + an + 10 + r, by - n * 0.42 + 11); }
  }
  // Pie
  const py = alta ? Y0 + h + 82 : H - 84; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `700 32px ${TEXTO}`; x.fillText('Armá la tuya', M, py - 4); x.font = `500 29px ${TEXTO}`; x.fillStyle = '#F3E3E5'; x.fillText('momentogranate.github.io/formacion', M, py + 36); caber(x, marca, W - M - 66, py - 2, 136);
  return c;
}

// ---------- La pantalla ----------
const CLAVE = 'mg-formacion', nueva = () => ({ f: '4-2-3-1', j: {}, t: '', r: '', c: '' });
const delPlantel = () => D.plantel.filter((p) => p.j !== null && ['plantel', 'vuelve'].includes(p.sit)).map((p) => ({ j: D.J[p.j], sit: p.sit, d: p.d ?? D.J[p.j].pl?.d }));
// El nombre corto de los de la liga: en la imagen no entra "Gimnasia y Esgrima (La Plata)"
const corto = (R) => D.c27.find((c) => c[2] === R.i || c[0] === R.id)?.[1] ?? R.n;
const ape = (j) => solo({ n: j.pl?.n ?? j.n }); // el nombre del plantel trae los acentos
const pena = (j, k) => cabe({ j, pu: puestoDe(j) }, k);
// A igual puesto, cada uno por su lado
const lado = (j, q) => (Math.abs(q.x - 50) < 5 ? 0 : new RegExp(q.x < 50 ? 'derech' : 'izquierd').test(principal(j)) ? 1 : 0);
const acomodar = (F, js) => { const o = {}, us = new Set(); for (const tope of [0, 3, 99]) F.forEach((q, i) => { if (o[i]) return; const j = js.filter((x) => !us.has(x) && (pena(x, q.k) ?? (x.arquero === (q.k === 0) ? 50 : 999)) <= tope).sort((a, b) => (pena(a, q.k) ?? 50) + lado(a, q) - (pena(b, q.k) ?? 50) - lado(b, q))[0]; if (j) { us.add(j); o[i] = j.id; } }); return o; };
// Los de la liga con los que Lanús nunca jugó no están en la base de rivales: van solo con el nombre.
const nuevos = () => D.c27.filter((c) => c[2] === null && c[0] !== 'lanus').map((c) => ({ i: -1, id: c[0], n: c[1], foto: null, ps: [] }));
export function formacion(raiz, id) {
  const pl = delPlantel(), js = pl.map((x) => x.j), porId = new Map(js.map((j) => [j.id, j])), e = { ...nueva(), ...leer(CLAVE, {}) }; if (!LINEAS[e.f]) e.f = '4-2-3-1';
  for (const k of Object.keys(e.j)) if (!porId.has(e.j[k])) delete e.j[k]; // el que se fue deja su lugar
  const rivales = [...D.R, ...nuevos()]; if (id && rivales.some((r) => r.id === id)) e.r = id;
  const graba = () => guardar(CLAVE, e), F = () => lugares(e.f), en = (i) => porId.get(e.j[i]), rival = () => rivales.find((r) => r.id === e.r), cuantos = () => F().filter((_, i) => en(i)).length;
  const cancha = el('div', { class: 'fo-cancha' }), cabeza = el('div', { class: 'fo-cabeza' }), pie = el('div', { class: 'fo-pie' }), hoja = el('dialog', { class: 'fo-hoja', 'aria-label': 'Elegir jugador' }), vista = el('dialog', { class: 'fo-vista', 'aria-label': 'Compartir la formación' }); let recien = null;
  for (const d of [hoja, vista]) d.addEventListener('click', (ev) => { if (ev.target === d) d.close(); });
  const pintar = () => {
    graba(); const R = rival(), n = cuantos();
    poner(cabeza, el('div', {}, el('span', { class: 'fo-nombre' }, e.t.trim() || 'Mi formación'), el('b', { class: 'tit' }, R ? `Ante ${corto(R)}` : e.f)), el('div', { class: 'fo-escudos' }, el('img', { src: LANUS, alt: 'Lanús' }), R && (R.foto ? el('img', { src: ruta(R), alt: R.n }) : null)));
    cancha.style.setProperty('--b', `${TALLE[LINEAS[e.f].length] / 10}%`); poner(cancha, F().map((q, i) => { const j = en(i); return el('button', { type: 'button', class: `fo-lugar ${j ? 'lleno' : ''} ${recien === i ? 'entra' : ''}`, estilo: { left: `${q.x}%`, top: `${q.y}%` }, 'aria-label': j ? `${j.n}, ${NOMBRE[q.k].toLowerCase()}. Cambiar` : `Elegir ${NOMBRE[q.k].toLowerCase()}`, onclick: () => abrir(i) }, j ? [busto(j), el('b', {}, ape(j), e.c === j.id && el('i', { title: 'Capitán' }, 'C'))] : [el('span', { class: 'fo-mas', 'aria-hidden': 'true' }, '+'), el('small', {}, SIGLA[q.k])]); }));
    poner(pie, el('button', { type: 'button', class: 'boton', disabled: n < 11, onclick: mostrar }, n < 11 ? (n ? (11 - n === 1 ? 'Falta 1 jugador' : `Faltan ${11 - n} jugadores`) : 'Elegí a los once') : 'Compartir mi formación'), n > 0 ? el('button', { type: 'button', class: 'boton claro', onclick: () => { e.j = {}; e.c = ''; recien = null; pintar(); } }, 'Vaciar') : el('button', { type: 'button', class: 'boton claro', onclick: ultimo }, 'Empezar con el último once'));
    recien = null;
  };
  const ultimo = () => { const p = oficiales().at(-1), l = p.ap.filter((a) => a[1] === 0 && typeof a[0] === 'number').map((a) => D.J[a[0]]).filter((j) => porId.has(j.id)); e.j = acomodar(F(), l); pintar(); };
  // Elegir: primero los del puesto. Si el elegido ya estaba en la cancha, cambian de lugar.
  const abrir = (i) => {
    const q = F()[i], ya = en(i), donde = (j) => Object.keys(e.j).find((k) => e.j[k] === j.id), pone = (j) => { const k = donde(j); if (k !== undefined) { if (ya) e.j[k] = ya.id; else delete e.j[k]; } e.j[i] = j.id; recien = i; if (!js.some((x) => x.id === e.c && donde(x) !== undefined)) e.c = ''; hoja.close(); pintar(); cancha.children[i]?.focus({ preventScroll: true }); };
    const ficha = (x) => { const k = donde(x.j); return el('button', { type: 'button', class: `fo-op ${x.j === ya ? 'es' : ''} ${k !== undefined ? 'usado' : ''}`, onclick: () => pone(x.j) }, busto(x.j), el('b', {}, ape(x.j)), el('small', {}, x.j === ya ? 'Está acá' : k !== undefined ? 'Ya está en la cancha' : principal(x.j) || NOMBRE[q.k])); };
    const orden = (a, b) => (pena(a.j, q.k) ?? 50) - (pena(b.j, q.k) ?? 50) || lado(a.j, q) - lado(b.j, q) || b.j.t[C.pj] - a.j.t[C.pj], del = pl.filter((x) => (pena(x.j, q.k) ?? 9) <= 3).sort(orden), resto = pl.filter((x) => !del.includes(x)).sort((a, b) => puestoDe(a.j) - puestoDe(b.j) || orden(a, b));
    poner(hoja, el('div', { class: 'fo-hoja-c' }, el('h2', { class: 'tit' }, NOMBRE[q.k]), el('button', { type: 'button', class: 'ver', onclick: () => hoja.close() }, 'Cerrar')),
      ya && el('div', { class: 'fo-ya' }, el('span', {}, `Está ${ya.n}.`), el('button', { type: 'button', class: 'ver', onclick: () => { e.c = e.c === ya.id ? '' : ya.id; hoja.close(); pintar(); } }, e.c === ya.id ? 'Sacarle la cinta' : 'Hacerlo capitán'), el('button', { type: 'button', class: 'ver', onclick: () => { if (e.c === ya.id) e.c = ''; delete e.j[i]; hoja.close(); pintar(); } }, 'Sacarlo')),
      del.length > 0 && el('div', { class: 'fo-ops' }, del.map(ficha)), resto.length > 0 && [el('h3', {}, 'El resto del plantel'), el('div', { class: 'fo-ops' }, resto.map(ficha))]);
    hoja.showModal(); hoja.scrollTop = 0;
  };
  // La imagen se arma antes de tocar Compartir: el iPhone no deja abrir el menú si hay que esperar.
  let formato = 'historia';
  const mostrar = () => {
    const R = rival(), marco = el('div', { class: 'fo-marco' }), acc = el('div', { class: 'acciones' }), nombre = e.t.trim() || 'Mi formación'; let vez = 0;
    const armar = async () => {
      const esta = ++vez, f = formato; poner(vista, el('div', { class: 'fo-hoja-c' }, el('h2', { class: 'tit' }, 'Así queda'), el('button', { type: 'button', class: 'ver', onclick: () => vista.close() }, 'Cerrar')), botones('Formato', [['historia', 'Historia'], ['post', 'Posteo']], formato, (v) => { formato = v; armar(); }), marco, acc);
      marco.className = `fo-marco ${f}`; poner(marco, el('p', { class: 'nada', role: 'status' }, 'Armando la imagen…')); poner(acc);
      try {
        const c = await imagenFormacion(f, { nombre, forma: e.f, js: F().map((_, i) => en(i)), cap: e.c, rival: R && { ...R, n: corto(R) } }), b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.93)); if (esta !== vez) return;
        const archivo = new File([b], `mi-formacion${R ? `-ante-${R.id}` : ''}.jpg`, { type: 'image/jpeg' }), url = URL.createObjectURL(b), puede = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] }), texto = `Mi formación de Lanús${R ? ` ante ${R.n}` : ''}. Armá la tuya: ${SITIO_WEB}/formacion/`;
        poner(marco, el('img', { src: url, alt: `${nombre}${R ? ` ante ${R.n}` : ''}: ${F().map((_, i) => ape(en(i))).join(', ')}` }));
        const bajar = () => { const a = el('a', { href: url, download: archivo.name }); document.body.append(a); a.click(); a.remove(); };
        poner(acc, puede && el('button', { type: 'button', class: 'boton', onclick: async () => { try { await navigator.share({ files: [archivo], text: texto }); } catch (x) { if (x.name !== 'AbortError') bajar(); } } }, 'Compartir'), el('button', { type: 'button', class: `boton ${puede ? 'claro' : ''}`, onclick: bajar }, 'Guardar la imagen'));
        vista.addEventListener('close', () => setTimeout(() => URL.revokeObjectURL(url), 20000), { once: true });
      } catch (x) { console.error(x); if (esta === vez) poner(marco, el('p', { class: 'nada' }, 'No se pudo armar la imagen. Revisá la señal y probá de nuevo.')); }
    };
    vista.showModal(); armar();
  };
  const prox = [...new Set(fixture().filter((x) => x.R && x.f && x.f >= (proximo()?.f ?? '9')).map((x) => x.R))].slice(0, 4), van = new Set(prox.map((r) => r.id)), liga = [...D.c27.map((c) => c[2]).filter((r) => r !== null).map((r) => D.R[r]), ...nuevos()].filter((r) => !van.has(r.id) && van.add(r.id)), mas = D.R.filter((r) => r.foto && !van.has(r.id) && r.ps.some((p) => p.anio >= 1990)), abc = (l) => l.sort((a, b) => norm(a.n).localeCompare(norm(b.n))).map((r) => [r.id, r.n]);
  if (e.r && !van.has(e.r) && !mas.some((r) => r.id === e.r)) mas.push(rival());
  const nombre = el('input', { type: 'text', maxlength: 26, placeholder: 'Mi formación', autocomplete: 'off', enterkeyhint: 'done' }); nombre.value = e.t; nombre.addEventListener('input', () => { e.t = nombre.value; pintar(); }); nombre.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') nombre.blur(); });
  poner(raiz, el('div', { class: 'cab' }, el('h1', { class: 'tit' }, 'Tu formación'), el('p', {}, 'Armá tu equipo con el plantel actual y compartilo.')),
    el('div', { class: 'fo' }, el('div', { class: 'fo-lienzo' }, cabeza, cancha), el('div', { class: 'fo-lado' },
      el('div', { class: 'fo-ajustes' }, lista('¿Ante quién?', [['', 'Sin rival'], { grupo: 'Próximos partidos', opciones: prox.map((r) => [r.id, r.n]) }, { grupo: 'Liga 2027', opciones: abc(liga) }, { grupo: 'Otros rivales', opciones: abc(mas) }], e.r, (v) => { e.r = v; pintar(); }), lista('Dibujo', Object.keys(LINEAS).map((f) => [f, f]), e.f, (v) => { const l = F().map((_, i) => en(i)).filter(Boolean); e.f = v; e.j = acomodar(F(), l); pintar(); }), el('label', { class: 'campo' }, el('span', {}, 'Título'), nombre)), pie, el('p', { class: 'chica' }, 'Tocá un lugar para elegir. Si tocás a uno que ya está, lo podés cambiar, sacar o hacerlo capitán. Se guarda solo en este dispositivo.'))), hoja, vista);
  pintar();
}

