// Los que hacen Momento Granate. Para poner la foto que falta: eq-<id>.webp (recortada, sin fondo) y f: 1.
import { el, poner } from './util.js';
import { cab, sec } from './vistas.js';
import { escribir, CORREO } from './enlaces.js';

const EQUIPO = [
  { id: 'angel-carme', n: 'Ángel', a: 'Carmé', r: 'Fundador y conductor', t: 'Conduce el programa y hace la reacción con los hinchas después de cada partido.', f: 1 },
  { id: 'eduardo-guarniz', n: 'Edu', a: 'Guarniz', r: 'Cofundador y relator', t: 'Relata los partidos y pregunta en las conferencias de prensa.', f: 1 },
  { id: 'luciano-leiva', n: 'Lucho', a: 'Leiva', r: 'Comentarista', t: 'Conduce el programa junto con Ángel y hace notas en la zona mixta.', f: 1 },
  { id: 'lucas-buceta', n: 'Lucas', a: 'Buceta', r: 'Comentarista', t: 'Analiza cada partido en YouTube y participa de los programas.', f: 1 },
  { id: 'andres-damico', n: 'Marroco', a: 'Damico', r: 'Previa y entretiempo', t: 'Está en las transmisiones, los programas y la zona mixta.', f: 1 },
  { id: 'astor-carballo', n: 'Astor', a: 'Carballo Luchetti', r: 'Diseño, redes y transmisiones', t: 'Opera los vivos, maneja las redes y hace campo de juego.', f: 1 },
  { id: 'sebastian-de-ferrari', n: 'Sebastián', a: 'De Ferrari', r: 'Fotografía', f: 1 },
  { id: 'juan-pedro-gambande', n: 'Juan Pedro', a: 'Gambandé', r: 'Especialista en básquet', f: 1 },
  { id: 'alon-tapia-diaz', n: 'Alon', a: 'Tapia Díaz', r: 'Edición de videos', f: 1 },
];
export function equipo(raiz) {
  poner(raiz, cab('El equipo', 'Los que hacen Momento Granate'), el('ul', { class: 'elenco' }, EQUIPO.map((x) => el('li', { class: x.f ? '' : 'sin-foto' },
    el('div', { class: 'el-foto' }, el('i', { class: 'tit', 'aria-hidden': 'true', estilo: { '--letras': Math.max(5, x.n.length) } }, x.n), el('img', { src: x.f ? `eq-${x.id}.webp` : 'logo.png', alt: '', loading: 'lazy', decoding: 'async' })),
    el('div', { class: 'el-pie' }, el('h2', { class: 'tit' }, `${x.n} ${x.a}`), el('b', {}, x.r), x.t && el('p', {}, x.t))))),
    sec('Escribinos', el('div', { class: 'contacto' }, el('div', {}, el('h3', { class: 'tit' }, '¿Viste un error o tenés una foto?'), el('p', {}, 'Un dato que no cierra, una foto vieja, una idea. Leemos todo.'), escribir('Escribinos', 'Desde la página', 'boton claro')), el('div', {}, el('h3', { class: 'tit' }, '¿Tenés un negocio?'), el('p', {}, 'Podés estar en la página y en las transmisiones.'), escribir('Anunciá con nosotros', 'Quiero anunciar en Momento Granate', 'boton claro'))), el('p', { class: 'chica' }, CORREO)));
}
