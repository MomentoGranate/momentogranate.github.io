// Ayudas para crear pantallas. Los datos siempre entran como texto, nunca como HTML.
import { CARAS, CON_ROPA, SOLO_CARA } from './caras.js';
export const el = (tag, props = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') { if (v) e.className = v; }
    else if (k === 'estilo') for (const [p, x] of Object.entries(v ?? {})) e.style.setProperty(p, x);
    else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat(3).filter((h) => h !== null && h !== undefined && h !== false && h !== ''));
  return e;
};
export const poner = (caja, ...hijos) => caja.replaceChildren(...hijos.flat(3).filter((h) => h !== null && h !== undefined && h !== false && h !== ''));
export const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const NUM = new Intl.NumberFormat('es-AR');
export const miles = (n) => NUM.format(n);
export const dec = (n, d = 2) => n.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const dia = (f) => (f ? f.split('-').reverse().join('/') : 'Sin fecha');
export const plural = (n, a, b) => `${miles(n)} ${n === 1 ? a : b}`;
export const signo = (n) => (n > 0 ? '+' : '') + miles(n);

const TRAZOS = {
  inicio: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6',
  jugadores: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20.5c.6-4 3.8-6 8-6s7.400 2 8 6',
  rivales: 'M5 4h6v7.500c0 3-1.500 4.800-3 5.800-1.500-1-3-2.800-3-5.800V4ZM13 6.700h6V14c0 3-1.500 4.800-3 5.800-1-.7-2-1.700-2.500-3.200',
  torneos: 'M7 4h10v5a5 5 0 0 1-10 0V4ZM7 5.500H3.500C3.500 9 5 10.500 7.300 10.800M17 5.500h3.500c0 3.500-1.500 5-3.800 5.300M12 14v4M8 20h8',
  duelo: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.500 19c.4-3.500 2.500-5 5.500-5M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM21.500 19c-.4-3.500-2.500-5-5.500-5M12 4v16',
  noticias: 'M4 5h13v14H6a2 2 0 0 1-2-2V5ZM17 9h3v8a2 2 0 0 1-2 2M7.500 9h6M7.500 12.500h6M7.500 16h4',
  menu: 'M4 6.500h16M4 12h16M4 17.500h16',
  buscar: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.300 15.300 20.500 20.500',
  cerrar: 'M6 6l12 12M18 6 6 18',
  volver: 'M14.500 5 7.500 12l7 7',
};
export const icono = (nombre) => {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('ico');
  p.setAttribute('d', TRAZOS[nombre]); s.append(p); return s;
};

export const botones = (nombre, opciones, actual, alElegir) => el('div', { class: 'grupo', role: 'group', 'aria-label': nombre }, opciones.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === actual), onclick: () => alElegir(v) }, t)));
// opciones: [valor, texto] o { grupo, opciones }
export const lista = (nombre, opciones, actual, alElegir) => {
  const op = ([v, t]) => el('option', { value: v, selected: String(v) === String(actual) }, t);
  return el('label', { class: 'campo' }, el('span', {}, nombre), el('select', { onchange: (e) => alElegir(e.target.value) }, opciones.map((o) => (Array.isArray(o) ? op(o) : el('optgroup', { label: o.grupo }, o.opciones.map(op))))));
};

// ---------- Imágenes ----------
const NS_INI = (n) => n.split(/\s+/).filter((x) => /^[A-ZÁÉÍÓÚÑ]/.test(x)).map((x) => x[0]).slice(0, 2).join('');
// Clubes de la liga con los que Lanús nunca jugó: no están entre los rivales, pero el Museo tiene el escudo.
export const ESCUDO_SUELTO = { 'deportivo-madryn': 'medios/o/584.webp' };
export const ruta = (x, chica) => `medios/${x.k}/${x.id}${chica ? '-m' : ''}.webp`;
// Cuadradito para las listas: foto de la persona o escudo del club. Sin imagen, las iniciales.
export const mini = (x) => el('span', { class: `mini ${x.k === 'r' || x.k === 'c' ? 'esc' : ''}`, 'aria-hidden': 'true' }, x.foto ? el('img', { src: ruta(x, true), alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.replaceWith(NS_INI(x.n)) }) : NS_INI(x.n));
export const imagen = (x, clase = '', alt = '') => (x.foto ? el('img', { src: ruta(x), class: x.foto === 1 && CARAS[`${x.k}/${x.id}`] ? `${clase} a-la-cara ${CARAS[`${x.k}/${x.id}`] >= 46 ? 'de-cerca' : ''} ${x.k === 'j' && SOLO_CARA.has(x.id) ? 'solo-cara' : ''}`.trim() : x.foto === 1 && x.k === 'j' && CON_ROPA.has(x.id) ? `${clase} con-ropa`.trim() : clase, estilo: x.foto === 1 && CARAS[`${x.k}/${x.id}`] ? { '--cara': CARAS[`${x.k}/${x.id}`] / 100 } : null, alt, decoding: 'async', onerror: (e) => e.target.remove() }) : null);
// Las fotos que todavía no se ven se bajan recién cuando hacen falta.
export const perezosa = (e) => { for (const i of e.querySelectorAll('img')) i.loading = 'lazy'; return e; };
export const escudoLanus = (clase) => el('img', { src: 'medios/lanus/actual.webp', class: clase, alt: '', onerror: (e) => e.target.remove() });
export const azar = (l) => l[Math.floor(Math.random() * l.length)];
export const mezclar = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Número estable para cada día: todos ven el mismo dato.
// Las herramientas del equipo no se le muestran al hincha: aparecen en el dispositivo desde el que se entró alguna vez al Taller (cinco toques en el logo del pie).
export const esEquipo = () => { try { return localStorage.getItem('mg-equipo') === '1'; } catch { return false; } };
// Las dudas de la base (VERIFICAR, COMPLETAR, CONFIRMAR) son para el equipo. Al hincha se le dice en palabras comunes, y solo cuando le sirve.
// Las historias no se muestran al público hasta que el usuario las lea y dé el ok: ahí, cambiar esEquipo() por true.
export const historiasVisibles = () => esEquipo();
// Camino al debut: lo mismo. Con el ok del usuario, cambiar esEquipo() por true.
export const debutVisible = () => esEquipo();
export const fijarEquipo = (si) => { try { if (si) localStorage.setItem('mg-equipo', '1'); else localStorage.removeItem('mg-equipo'); } catch { /* sin permiso para guardar */ } };
// El artículo de cada torneo: "la Recopa", "el Torneo Clausura", "de la Copa Argentina", "del Campeonato".
const ELLA = /^(Copa|Recopa|Supercopa|Liga|Superliga|Primera|Segunda|Tercera|Promoción|División|Gira|Noche|Federación) /;
export const elTorneo = (n) => `${ELLA.test(n) ? 'la' : 'el'} ${n}`, delTorneo = (n) => (ELLA.test(n) ? `de la ${n}` : `del ${n}`);
export const delDia = (n, salto = 0) => { const h = new Date(), x = Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / 864e5 + salto; return n ? ((Math.imul(x, 2654435761) >>> 0) % n) : 0; };
// Apellido: saca los nombres de pila del comienzo ("Diego Agustín Medina" queda "Medina"). pilas: los primeros nombres de todos los jugadores.
export const apellido = (n, pilas) => { const p = n.split(' '); let i = 1; while (i < p.length - 1 && pilas.has(p[i])) i++; return p.slice(i).join(' ') || n; };
export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function papelitos() {
  if (quieto()) return;
  const c = el('div', { class: 'papelitos', 'aria-hidden': 'true' }, Array.from({ length: 60 }, (_, i) => el('i', { estilo: { left: `${Math.random() * 100}%`, 'animation-delay': `${Math.random() * 0.9}s`, 'animation-duration': `${1.8 + Math.random() * 1.6}s`, background: ['#7A1F2B', '#fff', '#FFAC33', '#A33A47'][i % 4], '--giro': `${Math.random() * 900 - 450}deg` } })));
  document.body.append(c); setTimeout(() => c.remove(), 4500);
}
