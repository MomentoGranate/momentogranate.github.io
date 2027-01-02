// Los anunciantes: un solo aviso por pantalla, siempre rotulado, y todos juntos únicamente en el pie.
// Logo, frase y contacto salen de los banners que ya usan las transmisiones. Para sumar uno, una fila más acá y sus dos imágenes: av-<id>.webp (logo) y av-<id>-foto.webp.
// c: fondo, l: letra, h: adónde lleva al tocarlo.
import { el, delDia } from './util.js';

export const ANUNCIANTES = [
  { id: 'inefable', n: 'Inefable', c: '#be945d', l: '#fff', frase: 'Animate a cambiar tus ambientes.', datos: ['@inefable.muebles'], h: 'https://www.instagram.com/inefable.muebles/' },
  { id: 'joaquin', n: 'La esquina de Don Joaquín', c: '#882625', l: '#fff', frase: 'Más de 30 años en Lanús.', datos: ['Esquiú 2294', '4240-2464'], h: 'tel:+541142402464' },
  { id: 'ghetto', n: 'Barbería il Ghetto', c: '#fff', l: '#0c0a0b', frase: 'La barbería del hincha de Lanús.', datos: ["O'Higgins 1928", '@ilghettobarberia'], h: 'https://www.instagram.com/ilghettobarberia/' },
];
const afuera = (a) => (a.h.startsWith('tel:') ? { href: a.h } : { href: a.h, target: '_blank', rel: 'sponsored noopener noreferrer' }), logo = (a) => el('img', { src: `av-${a.id}.webp`, alt: a.n, class: 'av-logo', loading: 'lazy', decoding: 'async' });
let va = null; // cada pantalla muestra el siguiente
export function aviso() {
  va = va === null ? delDia(ANUNCIANTES.length, 6) : (va + 1) % ANUNCIANTES.length; const a = ANUNCIANTES[va];
  return el('aside', { class: 'aviso', 'aria-label': 'Publicidad' }, el('small', {}, 'Publicidad'),
    el('a', { ...afuera(a), estilo: { '--av-c': a.c, '--av-l': a.l } }, logo(a), el('div', {}, el('b', {}, a.frase), el('span', {}, a.datos.map((x) => el('span', {}, x)))), el('img', { src: `av-${a.id}-foto.webp`, alt: '', class: 'av-foto', loading: 'lazy', decoding: 'async' })));
}
// El aviso a pantalla casi completa, para los sobres del álbum
export const grande = (a) => el('a', { ...afuera(a), class: 'av-grande', estilo: { '--av-c': a.c, '--av-l': a.l } }, el('img', { src: `av-${a.id}-foto.webp`, alt: '', class: 'av-foto' }), el('img', { src: `av-${a.id}.webp`, alt: a.n, class: 'av-logo' }), el('b', {}, a.frase), el('span', {}, a.datos.map((x) => el('span', {}, x))));
export const acompanan = () => el('div', { class: 'acompanan' }, el('b', { class: 'tit' }, 'Nos acompañan'), el('div', {}, ANUNCIANTES.map((a) => el('a', { ...afuera(a), estilo: { '--av-c': a.c } }, logo(a)))));
