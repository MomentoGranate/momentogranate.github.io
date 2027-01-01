// Tu formación: cada uno arma su equipo con el plantel actual, elige (o no) contra quién y lo comparte como posteo o historia.
import { el, poner, ruta, lista, norm, ESCUDO_SUELTO } from './util.js';
import { D, C, oficiales } from './datos.js';
import { fixture, proximo } from './extras.js';
import { puestoDe } from './carrera.js';
import { principal } from './posiciones.js';
import { cabe, NOMBRE, SIGLA } from './armalo.js';
import { solo, leer, guardar } from './mesa.js';
import { SITIO_WEB } from './enlaces.js';
import { ventana } from './compartir.js';

// ---------- Los dibujos: cada línea va de abajo hacia arriba y de izquierda a derecha, con el puesto de cada lugar ----------
const LINEAS = {
  '4-3-3': [[0], [3, 2, 2, 1], [6, 5, 6], [8, 9, 8]], '4-2-3-1': [[0], [3, 2, 2, 1], [5, 5], [8, 6, 8], [9]], '4-4-2': [[0], [3, 2, 2, 1], [6, 5, 5, 6], [9, 9]],
  '4-3-1-2': [[0], [3, 2, 2, 1], [6, 5, 6], [6], [9, 9]], '4-1-4-1': [[0], [3, 2, 2, 1], [5], [8, 6, 6, 8], [9]], '3-5-2': [[0], [2, 2, 2], [3, 6, 5, 6, 1], [9, 9]], '3-4-3': [[0], [2, 2, 2], [3, 5, 5, 1], [8, 9, 8]], '5-3-2': [[0], [3, 2, 2, 2, 1], [6, 5, 6], [9, 9]],
};
const ANCHO = { 1: [50], 2: [34, 66], 3: [20, 50, 80], 4: [12.5, 37.5, 62.5, 87.5], 5: [10.5, 30, 50, 70, 89.5] };
// [{ k: puesto, x, y }] de 0 a 100. Los de afuera van apenas más adelante que los del medio.
const ALTURA = { 4: [91.5, 67.5, 43.5, 19.5], 5: [92, 73, 54, 35.5, 14.5], '4-3-1-2': [91.5, 72, 54.5, 32.5, 15] }, TALLE = { 4: 320, 5: 253 }; // alto de cada línea y ancho de cada jugador (la cancha mide 1000)
export const lugares = (f) => LINEAS[f].flatMap((l, i, t) => l.map((k, j) => ({ k, x: l.length === 2 && t[i][0] === 5 ? [25, 75][j] : ANCHO[l.length][j], y: (ALTURA[f] ?? ALTURA[t.length])[i] - (l.length > 2 && i !== 1 && (j === 0 || j === l.length - 1) ? 2.5 : 0) })));

// ---------- Las fotos: recortadas a la altura del pecho ----------
// Las de estudio tienen todas el mismo encuadre (760 x 855). El que no tiene va con la camiseta: una foto de partido recortada desentona.
const RAZON = 0.6; // alto del recorte sobre su ancho
const deEstudio = (j) => j.foto === 2;
const LANUS = 'medios/lanus/actual.webp', CAMISETA = 'medios/c/titular-jugador-2027.webp';
function busto(j) {
  const c = el('span', { class: 'busto', 'aria-hidden': 'true' });
  if (deEstudio(j)) c.append(el('img', { src: ruta(j), alt: '', class: 'estudio' }));
  else c.append(el('img', { src: CAMISETA, alt: '', class: 'prenda' }));
  return c;
}

// ---------- La imagen ----------
const traer = (s) => new Promise((ok) => { if (!s) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
const TITULO = 'Anton, "Arial Narrow", sans-serif', TEXTO = 'Montserrat, sans-serif', CURSIVA = '"DM Serif Display", Georgia, serif', ORO = '#F0CD86';
const cubrir = (x, i, W, H) => { const e = Math.max(W / i.width, H / i.height); x.drawImage(i, (W - i.width * e) / 2, (H - i.height * e) / 2, i.width * e, i.height * e); };
const caber = (x, i, cx, cy, T) => { if (!i) return; const e = Math.min(T / i.width, T / i.height); x.drawImage(i, cx - (i.width * e) / 2, cy - (i.height * e) / 2, i.width * e, i.height * e); };
const achica = (x, t, peso, px, letra, ancho, min = 24) => { do { x.font = `${peso} ${px}px ${letra}`; } while (x.measureText(t).width > ancho && (px -= 2) > min); return px; };
// foto: { tipo: 'recorte' | 'prenda' | nada si es una foto entera, cara: altura de la cara }
// marco: alto del recuadro. Si alguno del equipo tiene foto con fondo (las del Museo), van todos en uno igual, para que se vean parejos.
function pegar(x, foto, img, X, Y, w, marco) { // X: centro; Y: arriba
  const h = w * RAZON;
  if (marco) {
    const a = h * marco, an = a * 0.92, X0 = X - an / 2, Y0 = Y + h - a - 4; x.save(); x.beginPath(); x.rect(X0, Y0, an, a); x.clip(); const g = x.createLinearGradient(0, Y0, 0, Y0 + a); g.addColorStop(0, '#A33A47'); g.addColorStop(1, '#7A1F2B'); x.fillStyle = g; x.fillRect(X0, Y0, an, a);
    if (foto.tipo === 'recorte') { const e = (an * 1.75) / img.width; x.drawImage(img, X - (img.width * e) / 2, Y0 + a * 0.05, img.width * e, img.height * e); }
    else if (foto.tipo) caber(x, img, X, Y0 + a / 2, a * 0.86);
    else if (foto.marco) { const [cx, cy, ch] = foto.marco, e = Math.max((a * 0.64) / (ch * img.height), an / img.width, a / img.height), v = (m, lado, tam) => Math.min(0, Math.max(lado - tam, m)); x.drawImage(img, X0 + v(an / 2 - cx * img.width * e, an, img.width * e), Y0 + v(a * 0.46 - cy * img.height * e, a, img.height * e), img.width * e, img.height * e); }
    else { const z = Math.min(img.width * 0.56, img.height * 0.52), zh = (z * a) / an, sy = Math.max(0, Math.min(img.height - zh, img.height * (foto.cara ?? 0.2) - zh * 0.44)); x.drawImage(img, (img.width - z) / 2, sy, z, zh, X0, Y0, an, a); }
    x.restore(); return;
  }
  const c = document.createElement('canvas'), e = 2; c.width = w * e; c.height = h * e; const q = c.getContext('2d'); q.scale(e, e); q.imageSmoothingQuality = 'high';
  if (foto.tipo === 'recorte') q.drawImage(img, 0, 0, w, (w * img.height) / img.width); else caber(q, img, w / 2, h * 0.52, h * 0.96);
  q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, h * 0.8, 0, h); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(0, 0, w, h); x.drawImage(c, X - w / 2, Y, w, h);
}
export const MEDIDAS = { post: [1080, 1350], historia: [1080, 1920] };
const PIE = ['Armá la tuya', 'momentogranate.github.io/formacion'];
export const imagenFormacion = (formato, { nombre, forma, js, cap, rival }) => dibujarOnce(formato, { nombre, grande: rival ? `ANTE ${rival.n.toUpperCase()}` : forma, otro: rival && escudoDe(rival), lineas: LINEAS[forma].length, pie: PIE, once: lugares(forma).map((l, i) => ({ ...l, n: ape(js[i]), cap: cap === js[i].id, foto: deEstudio(js[i]) ? { src: ruta(js[i]), tipo: 'recorte' } : { src: CAMISETA, tipo: 'prenda' } })) }); // js: once jugadores en el orden de lugares(forma)
// Para Armá tu Lanús y Once ideal, que anotan los lugares de otra manera: los lleva a las mismas líneas y separaciones.
export function enLineas(l) {
  const fila = (y) => (y > 82 ? 0 : y > 58 ? 1 : y > 40 ? 2 : y > 25 ? 3 : 4), hay = [...new Set(l.map((p) => fila(p.y)))].sort(), n = hay.length;
  return { lineas: n, once: l.map((p) => { const i = hay.indexOf(fila(p.y)), g = l.filter((q) => fila(q.y) === fila(p.y)).sort((a, b) => a.x - b.x), j = g.indexOf(p); return { ...p, x: g.length === 2 && n === 5 && i === 2 ? [25, 75][j] : ANCHO[g.length][j], y: ALTURA[n][i] - (g.length > 2 && i !== 1 && (j === 0 || j === g.length - 1) ? 2.5 : 0) }; }) };
}
// El dibujo, para los tres. once: [{ x, y, n: apellido, cap, foto }]; otro: escudo del rival; pie: [en negrita, abajo]
export async function dibujarOnce(formato, { nombre, grande, otro: suEscudo, lineas, once, pie }) {
  const [W, H] = MEDIDAS[formato], alta = H > 1400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  await Promise.all(['400 60px Anton', '700 30px Montserrat', 'italic 400 60px "DM Serif Display"'].map((f) => document.fonts.load(f, 'Áñ1'))).catch(() => {});
  const [humo, lanus, otro, marca, ...caras] = await Promise.all([traer('humo-hondo.webp'), traer(LANUS), traer(suEscudo), traer('logo-nombre.png'), ...once.map((p) => traer(p.foto?.src))]);
  x.fillStyle = '#4E1019'; x.fillRect(0, 0, W, H); if (humo) cubrir(x, humo, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7A1F2BB0'); g.addColorStop(1, '#3a0c16C0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // Título y escudos
  const M = 64, T = alta ? 230 : 0, der = suEscudo ? 350 : 190; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = '#fff'; achica(x, nombre, 'italic 400', 68, CURSIVA, W - M * 2 - der); x.fillText(nombre, M, T + 118);
  const px = achica(x, grande, 400, grande.length > 7 ? 104 : 120, TITULO, W - M * 2 - der, 40); x.fillStyle = ORO; x.fillText(grande, M, T + 142 + px);
  if (otro) { caber(x, lanus, W - M - 255, T + 150, 140); caber(x, otro, W - M - 76, T + 150, 140); } else caber(x, lanus, W - M - 80, T + 152, 156);
  // Cancha
  const X0 = 40, Y0 = T + 282, w = W - 80, h = alta ? 1110 : 900, cy = Y0 + h / 2; x.strokeStyle = '#ffffff38'; x.lineWidth = 3; x.strokeRect(X0, Y0, w, h); x.beginPath(); x.moveTo(X0, cy); x.lineTo(X0 + w, cy); x.stroke(); x.beginPath(); x.arc(W / 2, cy, 120, 0, 7); x.stroke();
  for (const s of [1, -1]) { const b = s > 0 ? Y0 : Y0 + h; x.strokeRect(W / 2 - 240, b, 480, s * 140); x.strokeRect(W / 2 - 105, b, 210, s * 52); }
  const B = TALLE[lineas] * (alta ? 1.12 : 1);
  const marco = once.some((p) => !p.foto.tipo) && (lineas === 5 ? 0.8 : 0.86), ps = [...once].sort((a, b) => a.y - b.y), en = (p) => [X0 + (p.x * w) / 100, Y0 + (p.y * h) / 100];
  for (const p of ps) { const [X, Y] = en(p), img = caras[once.indexOf(p)]; if (img) pegar(x, p.foto, img, X, Y - B * RAZON + 24, B, marco); }
  for (const p of ps) { // los nombres, encima de todas las fotos
    const [X, Y] = en(p);
    const t = p.n.toUpperCase(), n = achica(x, t, 400, alta ? 42 : 38, TITULO, 205), by = Y + 24 + n * 0.94, an = x.measureText(t).width; x.textAlign = 'left'; x.fillStyle = '#fff'; x.shadowColor = '#2a070ecc'; x.shadowBlur = 10; const r = p.cap ? 19 : 0, ini = X - (an + (r ? r * 2 + 10 : 0)) / 2; x.fillText(t, ini, by); x.shadowBlur = 0;
    if (r) { x.fillStyle = ORO; x.beginPath(); x.arc(ini + an + 10 + r, by - n * 0.42, r, 0, 7); x.fill(); x.fillStyle = '#4E1019'; x.font = `400 25px ${TITULO}`; x.textAlign = 'center'; x.fillText('C', ini + an + 10 + r, by - n * 0.42 + 11); }
  }
  // Pie
  const py = alta ? Y0 + h + 82 : H - 84; x.textAlign = 'left'; x.fillStyle = '#fff'; achica(x, pie[0], 700, 32, TEXTO, W - M * 2 - 170); x.fillText(pie[0], M, py - 4); x.font = `500 29px ${TEXTO}`; x.fillStyle = '#F3E3E5'; x.fillText(pie[1], M, py + 36); caber(x, marca, W - M - 66, py - 2, 136);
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
const escudoDe = (R) => (R.foto ? ruta(R) : ESCUDO_SUELTO[R.id] ?? null);
// Los de la liga con los que Lanús nunca jugó no están en la base de rivales.
const nuevos = () => D.c27.filter((c) => c[2] === null && c[0] !== 'lanus').map((c) => ({ i: -1, id: c[0], n: c[1], foto: null, ps: [] }));
export function formacion(raiz, id) {
  const pl = delPlantel(), js = pl.map((x) => x.j), porId = new Map(js.map((j) => [j.id, j])), e = { ...nueva(), ...leer(CLAVE, {}) }; if (!LINEAS[e.f]) e.f = '4-2-3-1';
  for (const k of Object.keys(e.j)) if (!porId.has(e.j[k])) delete e.j[k]; // el que se fue deja su lugar
  const rivales = [...D.R, ...nuevos()]; if (id && rivales.some((r) => r.id === id)) e.r = id;
  const graba = () => guardar(CLAVE, e), F = () => lugares(e.f), en = (i) => porId.get(e.j[i]), rival = () => rivales.find((r) => r.id === e.r), cuantos = () => F().filter((_, i) => en(i)).length;
  const cancha = el('div', { class: 'fo-cancha' }), cabeza = el('div', { class: 'fo-cabeza' }), pie = el('div', { class: 'fo-pie' }), hoja = el('dialog', { class: 'fo-hoja', 'aria-label': 'Elegir jugador' }); let recien = null;
  hoja.addEventListener('click', (ev) => { if (ev.target === hoja) hoja.close(); });
  const pintar = () => {
    graba(); const R = rival(), n = cuantos();
    poner(cabeza, el('div', {}, el('span', { class: 'fo-nombre' }, e.t.trim() || 'Mi formación'), el('b', { class: 'tit' }, R ? `Ante ${corto(R)}` : e.f)), el('div', { class: 'fo-escudos' }, el('img', { src: LANUS, alt: 'Lanús' }), R && escudoDe(R) && el('img', { src: escudoDe(R), alt: R.n })));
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
  const mostrar = () => {
    const R = rival(), nombre = e.t.trim() || 'Mi formación', once = F().map((_, i) => en(i)), ante = R ? ` ante ${R.n}` : '';
    ventana({ nombre: `mi-formacion${R ? `-ante-${R.id}` : ''}`, hacer: (f) => imagenFormacion(f, { nombre, forma: e.f, js: once, cap: e.c, rival: R && { ...R, n: corto(R) } }), texto: `Mi formación de Lanús${ante}. Armá la tuya: ${SITIO_WEB}/formacion/`, alt: `${nombre}${ante}: ${once.map(ape).join(', ')}` });
  };
  const prox = [...new Set(fixture().filter((x) => x.R && x.f && x.f >= (proximo()?.f ?? '9')).map((x) => x.R))].slice(0, 4), van = new Set(prox.map((r) => r.id)), liga = [...D.c27.map((c) => c[2]).filter((r) => r !== null).map((r) => D.R[r]), ...nuevos()].filter((r) => !van.has(r.id) && van.add(r.id)), mas = D.R.filter((r) => r.foto && !van.has(r.id) && r.ps.some((p) => p.anio >= 1990)), abc = (l) => l.sort((a, b) => norm(a.n).localeCompare(norm(b.n))).map((r) => [r.id, r.n]);
  if (e.r && !van.has(e.r) && !mas.some((r) => r.id === e.r)) mas.push(rival());
  const nombre = el('input', { type: 'text', maxlength: 26, placeholder: 'Mi formación', autocomplete: 'off', enterkeyhint: 'done' }); nombre.value = e.t; nombre.addEventListener('input', () => { e.t = nombre.value; pintar(); }); nombre.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') nombre.blur(); });
  poner(raiz, el('div', { class: 'cab' }, el('h1', { class: 'tit' }, 'Tu formación'), el('p', {}, 'Armá tu equipo con el plantel actual y compartilo.')),
    el('div', { class: 'fo' }, el('div', { class: 'fo-lienzo' }, cabeza, cancha), el('div', { class: 'fo-lado' },
      el('div', { class: 'fo-ajustes' }, lista('¿Ante quién?', [['', 'Sin rival'], { grupo: 'Próximos partidos', opciones: prox.map((r) => [r.id, r.n]) }, { grupo: 'Liga 2027', opciones: abc(liga) }, { grupo: 'Otros rivales', opciones: abc(mas) }], e.r, (v) => { e.r = v; pintar(); }), lista('Dibujo', Object.keys(LINEAS).map((f) => [f, f]), e.f, (v) => { const l = F().map((_, i) => en(i)).filter(Boolean); e.f = v; e.j = acomodar(F(), l); pintar(); }), el('label', { class: 'campo' }, el('span', {}, 'Título'), nombre)), pie, el('p', { class: 'chica' }, 'Tocá un lugar para elegir. Si tocás a uno que ya está, lo podés cambiar, sacar o hacerlo capitán. Se guarda solo en este dispositivo.'))), hoja);
  pintar();
}

