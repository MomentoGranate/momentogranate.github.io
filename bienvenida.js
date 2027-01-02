// La bienvenida: una sola vez, al que entra por primera vez y por el inicio. Muestra por dónde empezar. Si ya empezó a tocar, no lo interrumpe.
import { el, ruta } from './util.js';
import { D } from './datos.js';
import { suceso } from './visitas.js';
const K = 'mg-hola', tiene = (k) => { try { return localStorage.getItem(k) !== null; } catch { return true; } };
export const esNuevo = () => { try { return !tiene(K) && !Object.keys(localStorage).some((k) => /^mg-(j-|perfil|album|mi2027|equipo|sesion|formacion)/.test(k)); } catch { return false; } };
export function bienvenida() {
  const cara = (id) => { const j = D.J.find((x) => x.id === id); return el('span', { class: 'hola-c', 'aria-hidden': 'true' }, j?.foto && el('img', { src: ruta(j), alt: '', class: j.foto === 2 ? 'estudio' : '' })); };
  const d = el('dialog', { class: 'hola', 'aria-labelledby': 'hola-t' }), cerrar = () => d.close();
  const ir = (h, id, t, s) => el('a', { href: h, class: 'hola-o', onclick: () => { suceso(`hola-${h.slice(1)}`, `En la bienvenida eligieron ${t}`); cerrar(); } }, cara(id), el('span', {}, el('b', { class: 'tit' }, t), s));
  d.append(el('img', { src: 'logo-chico.webp', alt: '', class: 'hola-logo' }), el('h2', { class: 'tit', id: 'hola-t' }, 'Todo Lanús, en un solo lugar'), el('p', {}, '¿Por dónde querés empezar?'),
    el('div', { class: 'hola-l' }, ir('#juegos', 'marcelino-moreno', 'Jugá', 'Doce juegos nuevos por día y un álbum para llenar.'), ir('#jugadores', 'jose-sand', 'Buscá a tu ídolo', `${D.J.length.toLocaleString('es-AR')} jugadores, todos los partidos y los récords desde 1915.`), ir('#formacion', 'eduardo-salvio', 'Armá tu equipo', 'Tus once con el plantel de hoy, para compartir.')),
    el('button', { type: 'button', class: 'hola-x', onclick: cerrar }, 'Ver el inicio'));
  d.addEventListener('click', (e) => { if (e.target === d) cerrar(); }); addEventListener('hashchange', cerrar, { once: true }); d.addEventListener('close', () => { removeEventListener('hashchange', cerrar); d.remove(); });
  try { localStorage.setItem(K, '1'); } catch { /* sin permiso */ }
  document.body.append(d); d.showModal(); d.querySelector('h2').setAttribute('tabindex', '-1'); d.querySelector('h2').focus({ preventScroll: true }); suceso('hola', 'Vieron la bienvenida');
}
