// Dirección propia de cada ficha (momentogranate.github.io/jugador/nahuel-losada/), para que al compartirla salga con su foto y sus números.
// Las páginas las arma herramientas/previas.mjs. También el correo del medio.
import { el } from './util.js';
import { suceso } from './visitas.js';
export const SITIO_WEB = 'https://momentogranate.github.io', CORREO = 'momentogranate@gmail.com';
export const CAMINOS = { j: 'jugador', r: 'rival', p: 'partido', dt: 'tecnico' };
// Al entrar por una de esas direcciones, abre la ficha que corresponde.
export function entrada() {
  const m = location.pathname.match(/^\/(jugador|rival|partido|tecnico)\/([^/]+)\/?$/);
  if (m) history.replaceState(null, '', `/${location.hash || `#${Object.keys(CAMINOS).find((k) => CAMINOS[k] === m[1])}/${m[2]}`}`);
  else if (/^\/formacion\/?$/.test(location.pathname)) history.replaceState(null, '', `/${location.hash || '#formacion'}`);
  else if (/^\/pregunta\/?$/.test(location.pathname)) history.replaceState(null, '', `/${location.hash || '#pregunta'}`);
  else if (/^\/vida\/?$/.test(location.pathname)) history.replaceState(null, '', `/${location.hash || '#vida'}`);
  else if (/^\/mi2027\/?$/.test(location.pathname)) history.replaceState(null, '', `/${location.hash || '#mi2027'}`);
  else if (!/^\/(index\.html)?$/.test(location.pathname)) history.replaceState(null, '', `/${location.hash}`);
}
export const compartirFicha = (letra, id, titulo) => compartirEnlace(`${SITIO_WEB}/${CAMINOS[letra]}/${encodeURIComponent(id)}/`, titulo);
export const compartirEnlace = (url, titulo, clase = 'boton', texto = 'Compartir') => el('button', { class: clase, type: 'button', onclick: async (e) => {
  const b = e.currentTarget; suceso('comparte-enlace', 'Compartieron un enlace');
  if (matchMedia('(pointer: coarse)').matches && navigator.share) { try { await navigator.share({ title: titulo, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
  let ok = true; try { await navigator.clipboard.writeText(url); } catch { const t = el('textarea', { readonly: true, class: 'para-copiar' }); t.value = url; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); }
  b.textContent = ok ? 'Enlace copiado' : 'No se pudo copiar';
  setTimeout(() => { b.textContent = texto; }, 2200);
} }, texto);
export const escribir = (texto, asunto, clase) => el('a', { href: `mailto:${CORREO}?subject=${encodeURIComponent(asunto)}`, class: clase }, texto);
