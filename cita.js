// Que el que use un dato nos nombre: una sola marca suave por pantalla, la firma al copiar un texto y el botón Citar.
import { el, plural } from './util.js';
import { suceso } from './visitas.js';
import { SITIO_WEB, CAMINOS } from './enlaces.js';

// La dirección de la pantalla que se está viendo. En las fichas con dirección propia, esa.
export function deAca(h = location.hash.slice(1)) {
  const [k, id] = h.replace(/^#/, '').split('/'); if (!k || k === 'inicio') return `${SITIO_WEB}/`;
  return CAMINOS[k] && id ? `${SITIO_WEB}/${CAMINOS[k]}/${id}/` : `${SITIO_WEB}/#${h.replace(/^#/, '')}`;
}
const firma = (url) => `Fuente: Momento Granate\n${url}`;
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { const t = el('textarea', { readonly: true, class: 'para-copiar' }); t.value = texto; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; }
}
// texto: la frase, o una función que la da al tocar. a: la pantalla del dato (#j/...), si no es la que se está viendo.
export const citar = (texto, a, rotulo = 'Citar') => el('button', { type: 'button', class: 'boton claro', onclick: async (e) => {
  const b = e.currentTarget, ok = await copiar(`${typeof texto === 'function' ? texto() : texto}\n\n${firma(deAca(a))}`); suceso('comparte-cita', 'Citaron un dato');
  b.textContent = ok ? 'Copiado con la fuente' : 'No se pudo copiar'; setTimeout(() => { b.textContent = rotulo; }, 2200);
} }, rotulo);
// El historial en una frase: "3 triunfos, 2 empates y 1 derrota".
export const enFrase = (b) => `${plural(b.g, 'triunfo', 'triunfos')}, ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')}`;

// Pantallas sin marca ni firma: no son datos nuestros, son juegos o son del equipo.
const SIN = new Set(['noticias', 'mg', 'equipo', 'fuentes', 'menu', 'cuenta', 'ranking', 'grupo', 'hinchas', 'taller', 'zocalos', 'vivo', 'juegos', 'formacion', 'album', 'pregunta', 'armalo', 'micarrera', 'grilla', 'masomenos', 'conexiones', 'impostor', 'oncetapado', 'quiensoy', 'bingo', 'cadena', 'tanda', 'copa', 'trivia', 'once', 'desafio', 'videoteca', 'goles', 'mi2027', 'vida']);
const donde = () => (location.hash.slice(1) || 'inicio').split(/[/?]/)[0];
export const marcar = () => document.body.classList.toggle('con-marca', !SIN.has(donde()));
export function firmar() {
  document.body.append(el('div', { id: 'marca', 'aria-hidden': 'true' })); marcar();
  // Solo los textos largos: el que copia un nombre o un número suelto no recibe nada agregado.
  document.addEventListener('copy', (e) => {
    if (e.target.closest?.('input, textarea') || SIN.has(donde())) return; const t = String(getSelection()).trim(); if (t.length < 40) return;
    e.clipboardData.setData('text/plain', `${t}\n\n${firma(deAca())}`); e.preventDefault(); suceso('comparte-copia', 'Copiaron un texto');
  });
}
