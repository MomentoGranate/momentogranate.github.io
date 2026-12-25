// Enlaces a las carpetas de fotos de Drive, siempre a la vista en las fichas (pedido del usuario, 25/12/2026). Las fotos las cuida Drive: sin permiso, no se abren.
import { el } from './util.js';
import { D } from './datos.js';
import { sec } from './vistas.js';

const abrir = (c, texto) => el('a', { href: c[3], target: '_blank', rel: 'noopener noreferrer', class: 'boton claro' }, texto);
export function botonFotos(id, letra = 'j') { const c = (D.fotos ?? []).find((x) => x[letra === 'j' ? 0 : 1] === id); return c ? abrir(c, 'Fotos') : null; }
// Las carpetas que no son de nadie en particular (hinchada, estadio, videos) van al pie del Taller.
export function fotosTaller() { const g = (D.fotos ?? []).filter((c) => !c[0] && !c[1]); return g.length > 0 && sec('Más fotos', el('div', { class: 'acciones' }, g.map((c) => abrir(c, c[2])))); }
