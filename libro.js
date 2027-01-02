// El álbum como libro: la hoja que se dobla al pasar, con el dedo, el mouse, los botones o las flechas. No sabe nada de figuritas.
import { el, poner, quieto } from './util.js';

const TIRAS = 7; // en cuántas franjas se parte la hoja para que se doble
// Hoja que gira: cada franja cuelga de la anterior, con su frente y su dorso. en(p) la acomoda: 0 está a la derecha, 1 ya pasó a la izquierda.
function vuela(frente, dorso, ancho, d) {
  const w = ancho / TIRAS, tiras = [], luces = [], cara = (h, i, c) => { const q = h.cloneNode(true), luz = el('i'); q.style.width = `${ancho}px`; q.style.left = `${c === 'a' ? -i * w : -(ancho - (i + 1) * w)}px`; luces.push([luz, c, i]); return el('div', { class: `ab-cara ${c}` }, q, luz); };
  for (let i = TIRAS - 1, hija = null; i >= 0; i--) { const t = el('div', { class: 'ab-franja' }, cara(frente, i, 'a'), cara(dorso, i, 'b'), hija); t.style.width = `${w + 1.3}px`; t.style.left = i ? `${w}px` : '0'; tiras[i] = t; hija = t; }
  const c = el('div', { class: 'ab-vuela', 'aria-hidden': 'true', inert: '' }, tiras[0]);
  c.en = (p) => {
    // La punta va adelante y el lomo la sigue: así se curva como papel
    const q = d > 0 ? p : 1 - p, lomo = q ** 1.7, punta = 1 - (1 - q) ** 1.7, A = d > 0 ? -180 * lomo : -180 * (1 - lomo), B = d > 0 ? -180 * punta : -180 * (1 - punta), paso = (B - A) / (TIRAS - 1);
    tiras.forEach((t, i) => { t.style.transform = `rotateY(${i ? paso : A}deg)`; });
    for (const [l, k, i] of luces) { const g = (A + paso * i) * (Math.PI / 180), s = Math.sin(-g); l.style.opacity = (k === 'a' ? s * 0.62 : s * 0.5).toFixed(3); }
  }; return c;
}

// op: { dos (muestra dos páginas), total, pag, hoja(i) → elemento, alPasar(pag) }
export function libroAbierto({ dos, total, pag, hoja, alPasar, suena }) {
  const pliego = el('div', { class: 'ab-pliego' }), caja = el('div', { class: `ab-libro ${dos ? 'doble' : ''}`, tabindex: 0, role: 'group', 'aria-label': 'Álbum abierto. Con las flechas se pasan las páginas.' }, pliego), paso = dos ? 2 : 1, una = (i) => (i < total ? hoja(i) : el('section', { class: 'ab-hoja guarda', 'aria-hidden': 'true' }, el('img', { src: 'logo-chico.webp', alt: '' })));
  const armar = (i) => (dos ? [una(i), una(i + 1)] : [una(i)]), cantos = () => { const k = total > 1 ? pag / (total - 1) : 0; caja.style.setProperty('--antes', `${dos ? 2 + Math.round(k * 9) : 0}px`); caja.style.setProperty('--luego', `${2 + Math.round((1 - k) * (dos ? 9 : 6))}px`); };
  let fijas = armar(pag), vuelo = null; poner(pliego, fijas); cantos();
  // Deja lista la hoja, quieta en el punto de partida
  const levanta = (d, n) => {
    const nuevas = armar(n), viejas = fijas, W = pliego.clientWidth / paso, papel = () => el('section', { class: 'ab-hoja guarda' });
    const [f, b, abajo] = dos ? (d > 0 ? [viejas[1], nuevas[0], [viejas[0], nuevas[1]]] : [nuevas[1], viejas[0], [nuevas[0], viejas[1]]]) : d > 0 ? [viejas[0], papel(), [nuevas[0]]] : [nuevas[0], papel(), [viejas[0]]];
    const h = vuela(f, b, W, d); poner(pliego, abajo, h); vuelo = { d, n, h, nuevas, viejas, p: d > 0 ? 0 : 1, id: 0 }; h.en(vuelo.p); return vuelo;
  };
  const termina = (si) => { const v = vuelo; if (!v) return; cancelAnimationFrame(v.id); vuelo = null; fijas = si ? v.nuevas : v.viejas; poner(pliego, fijas); if (si) { pag = v.n; cantos(); alPasar(pag); } v.ok?.(si); };
  const anima = (si, ms) => new Promise((ok) => { const v = vuelo, de = v.p, a = si === v.d > 0 ? 1 : 0, t0 = performance.now(), T = Math.max(140, ms * Math.abs(a - de)), suave = de === 0 || de === 1 ? (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2) : (k) => 1 - (1 - k) ** 2; v.ok = ok; if (si) suena('pagina');
    const cuadro = (t) => { if (vuelo !== v) return; if (!caja.isConnected) return ok(false); const k = Math.min(1, Math.max(0, (t - t0) / T)); v.p = de + (a - de) * suave(k); v.h.en(v.p); if (k < 1) v.id = requestAnimationFrame(cuadro); else termina(si); }; v.id = requestAnimationFrame(cuadro); });
  const ajusta = (n) => { const m = Math.max(0, Math.min(total - 1, n)); return dos ? m - (m % 2) : m; };
  // Va a una página. Si está lejos, pasa unas cuantas hojas seguidas.
  let turno = 0;
  const ir = async (n) => {
    n = ajusta(n); const yo = ++turno; if (vuelo) termina(vuelo.n === vuelo.destino || !vuelo.arrastra); if (n === pag) return;
    if (quieto()) { fijas = armar(n); poner(pliego, fijas); pag = n; cantos(); alPasar(pag); return; }
    const d = n > pag ? 1 : -1, saltos = Math.abs(n - pag) / paso, medias = saltos > 1 ? [...new Set([0.34, 0.67].map((k) => ajusta(pag + Math.round((n - pag) * k))))].filter((x) => x !== pag && x !== n) : [];
    for (const m of [...medias, n]) { if (yo !== turno || !caja.isConnected) return; levanta(d, m); await anima(true, medias.length ? (m === n ? 480 : 260) : dos ? 720 : 620); }
  };
  // Arrastrar: la hoja sigue al dedo
  let t = null, arrastro = false;
  caja.addEventListener('pointerdown', (ev) => { arrastro = false; if (ev.button || vuelo || t) return; t = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, h: ev.timeStamp }; });
  caja.addEventListener('pointermove', (ev) => {
    if (!t || ev.pointerId !== t.id) return; const dx = ev.clientX - t.x, W = pliego.clientWidth / (dos ? 1 : 1.15);
    if (!t.va) { if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(ev.clientY - t.y)) return; const d = dx < 0 ? 1 : -1, n = ajusta(pag + d * paso); if (n === pag || quieto()) { t.va = 'no'; t.d = d; t.n = n; arrastro = true; return; } try { caja.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } turno++; levanta(d, n); vuelo.arrastra = true; t.va = 'si'; t.d = d; arrastro = true; }
    if (t.va === 'si' && vuelo) { const k = Math.min(0.97, Math.max(0, (-dx * t.d) / W)); t.k = k; vuelo.p = t.d > 0 ? k : 1 - k; vuelo.h.en(vuelo.p); }
  });
  const suelta = (ev) => { if (!t || ev.pointerId !== t.id) return; const q = t; t = null; setTimeout(() => { arrastro = false; }, 60); if (q.va === 'no' && quieto() && ev.type === 'pointerup') return ir(q.n); if (q.va !== 'si' || !vuelo) return; const rapido = (q.k ?? 0) / Math.max(1, ev.timeStamp - q.h) > 0.0009; anima(ev.type === 'pointerup' && (q.k > 0.32 || rapido), 620); };
  caja.addEventListener('pointerup', suelta); caja.addEventListener('pointercancel', suelta); caja.addEventListener('click', (ev) => { if (arrastro) { ev.stopPropagation(); ev.preventDefault(); arrastro = false; } }, true); caja.addEventListener('dragstart', (ev) => ev.preventDefault());
  caja.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowRight') ir(pag + paso); else if (ev.key === 'ArrowLeft') ir(pag - paso); });
  return { caja, ir, pasa: (d) => ir(pag + d * paso), get pag() { return pag; } };
}

// La tapa dura: se abre y deja ver la hoja que está abajo
export function abreTapa(tapa, debajo) { return new Promise((ok) => { if (quieto() || !tapa.animate) return ok(); const c = tapa.parentElement; debajo.setAttribute('aria-hidden', 'true'); debajo.inert = true; c.prepend(debajo); c.classList.add('abre'); const a = tapa.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-158deg)' }], { duration: 820, easing: 'cubic-bezier(.6,.05,.25,1)', fill: 'forwards' }); a.onfinish = ok; setTimeout(ok, 1100); }); }
