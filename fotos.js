// Enlaces a las carpetas de fotos de Drive. Ocultos hasta que se activan en cada dispositivo (Taller). Las fotos las cuida Drive: sin permiso, no se abren.
import { el, poner } from './util.js';
import { D } from './datos.js';
import { sec } from './vistas.js';

const K = 'mg-fotos';
const activas = () => { try { return localStorage.getItem(K) === 'si'; } catch { return false; } };
const abrir = (url, texto, clase) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', class: clase }, texto);
export function botonFotos(id, letra = 'j') {
  const c = activas() && (D.fotos ?? []).find((x) => x[letra === 'j' ? 0 : 1] === id); return c ? abrir(c[3], 'Fotos', 'boton claro') : null;
}
export function fotosTaller() {
  const caja = el('div');
  const pintar = () => { const si = activas(), g = (D.fotos ?? []).filter((c) => !c[0] && !c[1]); poner(caja, sec('Fotos del plantel', el('p', {}, si ? 'El botón "Fotos" aparece en la ficha de cada jugador con carpeta, solo en este dispositivo.' : 'Muestra en este dispositivo un botón que abre la carpeta de Drive de cada jugador.'),
    si && el('div', { class: 'acciones' }, g.map((c) => abrir(c[3], c[2], 'boton claro'))),
    el('button', { type: 'button', class: si ? 'boton claro' : 'boton', onclick: () => { try { if (si) localStorage.removeItem(K); else localStorage.setItem(K, 'si'); } catch { /* sin permiso para guardar */ } pintar(); } }, si ? 'Ocultar las fotos' : 'Mostrar las fotos'),
    el('p', { class: 'chica' }, 'Hay que entrar a Drive con una cuenta que tenga permiso.'))); };
  pintar(); return caja;
}
