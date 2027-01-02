// Los anunciantes: uno por pantalla y otro al terminar un juego, siempre rotulados; todos juntos, únicamente en el pie.
// Logo, frase y contacto salen de los banners que ya usan las transmisiones. Para sumar uno, una fila más acá y sus dos imágenes sin fondo: av-<id>.webp (logo) y av-<id>-foto.webp.
// c: fondo, l: letra, h: adónde lleva al tocarlo, va: lo que dice el botón.
import { el, delDia } from './util.js';
import { suceso } from './visitas.js';

export const ANUNCIANTES = [
  { id: 'inefable', n: 'Inefable', c: '#B0834A', l: '#fff', frase: 'Animate a cambiar tus ambientes', datos: ['@inefable.muebles'], h: 'https://www.instagram.com/inefable.muebles/', va: 'Ver los muebles' },
  { id: 'joaquin', n: 'La esquina de Don Joaquín', c: '#882625', l: '#fff', frase: 'Más de 30 años en Lanús', datos: ['Esquiú 2294', '4240-2464'], h: 'tel:+541142402464', va: 'Llamar y pedir' },
  { id: 'ghetto', n: 'Barbería il Ghetto', c: '#2A2C31', l: '#fff', frase: 'La barbería del hincha de Lanús', datos: ["O'Higgins 1928", '@ilghettobarberia'], h: 'https://www.instagram.com/ilghettobarberia/', va: 'Ver los cortes' },
];
// donde: el lugar del aviso, para saber cuál rinde. Un toque se cuenta; quién lo tocó, no.
const afuera = (a, donde) => ({ href: a.h, ...(a.h.startsWith('tel:') ? {} : { target: '_blank', rel: 'sponsored noopener noreferrer' }), onclick: () => suceso(`aviso-toque-${donde}-${a.id}`, `Tocaron el aviso de ${a.n} (${donde})`) });
const logo = (a) => el('img', { src: `av-${a.id}.webp`, alt: a.n, class: 'av-logo', loading: 'lazy', decoding: 'async' });
// Se cuenta como visto cuando la mitad del aviso estuvo un segundo en pantalla.
const mira = globalThis.IntersectionObserver && new IntersectionObserver((l) => { for (const x of l) { const n = x.target; clearTimeout(n.reloj); if (x.isIntersecting) n.reloj = setTimeout(() => { mira.unobserve(n); suceso(`aviso-vista-${n.dataset.donde}-${n.dataset.av}`, `Aviso a la vista: ${n.dataset.av} (${n.dataset.donde})`); }, 1000); } }, { threshold: 0.5 });
const pieza = (a, clase, donde) => el('a', { ...afuera(a, donde), class: `av-pieza av-${a.id} ${clase}`, 'aria-label': `Publicidad: ${a.n}. ${a.frase}`, estilo: { '--av-c': a.c, '--av-l': a.l } },
  logo(a), el('b', {}, a.frase), el('span', { class: 'av-datos' }, a.datos.map((x) => el('span', {}, x))), el('span', { class: 'av-va' }, a.va), el('img', { src: `av-${a.id}-foto.webp`, alt: '', class: 'av-foto', loading: 'lazy', decoding: 'async' }));
let va = null; // cada lugar muestra el siguiente
const sigue = () => { va = va === null ? delDia(ANUNCIANTES.length, 6) : (va + 1) % ANUNCIANTES.length; return ANUNCIANTES[va]; };
export function aviso(donde = 'pantalla') {
  const a = sigue(), n = el('aside', { class: 'aviso', 'aria-label': 'Publicidad', 'data-av': a.id, 'data-donde': donde }, el('small', {}, 'Publicidad'), pieza(a, 'av-tira', donde)); mira?.observe(n); return n;
}
// El aviso grande, el de los sobres del álbum: se arma de a poco mientras corre el tiempo
export const grande = (a) => pieza(a, 'av-grande', 'sobre');
export const acompanan = () => el('div', { class: 'acompanan' }, el('b', { class: 'tit' }, 'Nos acompañan'), el('div', {}, ANUNCIANTES.map((a) => el('a', { ...afuera(a, 'pie'), estilo: { '--av-c': a.c } }, logo(a)))));
