// Contador de suscriptores exactos para las transmisiones.
// El número exacto solo lo muestra YouTube Studio a quien tiene permiso en el canal: "overlay" corre en esa página, en el navegador
// de cada uno, como un favorito. Lee el número que ya está en pantalla y lo dibuja encima. No guarda ni manda nada.
import { el } from './util.js';
import { sec } from './vistas.js';
import { botonCopiar } from './tabla.js';

const STUDIO = 'https://studio.youtube.com/channel/UCUtMxevjOKrHWaWqk7bj_Aw/explore?entity_type=CHANNEL&entity_id=UCUtMxevjOKrHWaWqk7bj_Aw&time_period=4_weeks&explore_type=SUBSCRIBERS';
// Tiene que ser autónoma (no usa nada de afuera) y sin innerHTML, que Studio no permite.
export function overlay(url) {
  const ID = 'mg-overlay', ya = document.getElementById(ID); if (ya) { ya.cerrar(); return; }
  const leer = () => { const t = (document.querySelector('yta-explore-subscribers yta-smooth-counter')?.textContent ?? '').replace(/\s/g, ''); return /^\d{1,3}([.,]\d{3})*$/.test(t) ? +t.replace(/\D/g, '') : null; };
  if (!document.querySelector('yta-explore-subscribers')) { location.href = url; return; }
  const n = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt; return e; }, letra = 'font-family:Bahnschrift,"Arial Narrow",Arial,sans-serif;';
  const fondo = n('div', 'position:fixed;inset:0;z-index:2147483647;background:#00B140;cursor:default'), caja = n('div', 'position:absolute;left:20px;top:20px;display:flex;align-items:center;gap:22px;background:#7A1F2B;border-left:12px solid #FFB02E;padding:16px 34px 16px 22px;color:#fff');
  const foto = document.querySelector('yta-explore-subscribers #channel-thumbnail img')?.src, num = n('div', `${letra}font-weight:700;font-size:92px;line-height:1;font-variant-numeric:tabular-nums`, '…'), pie = n('div', `${letra}font-size:26px;line-height:1.2;text-transform:uppercase;letter-spacing:1px`, 'suscriptores');
  if (foto) { const i = n('img', 'width:112px;height:112px;border-radius:50%'); i.src = foto; caja.append(i); }
  const der = n('div', ''); der.append(num, pie); caja.append(der); fondo.append(caja); fondo.id = ID; document.body.append(fondo);
  let ult = null, previo = null, visto = Date.now();
  const mirar = () => { const v = leer(); if (v !== null) visto = Date.now(); if (v !== null && v === previo && v !== ult) { if (ult !== null) num.animate([{ color: '#FFB02E', transform: 'scale(1.12)' }, { color: '#fff', transform: 'none' }], 1200); ult = v; num.textContent = v.toLocaleString('es-AR'); } previo = v; pie.textContent = Date.now() - visto > 15000 ? 'sin conexión con Studio' : 'suscriptores'; };
  mirar(); const t = setInterval(mirar, 500); fondo.cerrar = () => { clearInterval(t); fondo.remove(); }; fondo.addEventListener('dblclick', fondo.cerrar);
}
export const favorito = () => `javascript:${encodeURIComponent(`(${overlay})(${JSON.stringify(STUDIO)})`)}`;

export function contador() {
  const aviso = el('p', { class: 'chica', role: 'status' }), b = el('a', { class: 'boton', href: favorito(), draggable: 'true', onclick: (e) => { e.preventDefault(); aviso.textContent = 'Acá no hace nada: arrastralo a la barra de favoritos y tocalo desde ahí.'; } }, 'Contador MG');
  return el('div', {}, el('p', {}, 'Muestra los suscriptores exactos, de a uno, con el número en tiempo real de YouTube Studio. Funciona en una computadora, con una cuenta que tenga permiso en el canal.'),
    sec('Prepararlo (una sola vez)', el('ol', { class: 'pasos' }, el('li', {}, 'Mostrá la barra de favoritos del navegador: Ctrl + Mayús + B.'), el('li', {}, 'Arrastrá este botón hasta la barra.')), el('div', { class: 'acciones' }, b, botonCopiar(favorito, 'Copiar como enlace')), aviso, el('p', { class: 'chica' }, 'Si no se deja arrastrar: copialo, creá un favorito nuevo y pegalo donde pide la dirección.')),
    sec('Usarlo en la transmisión', el('ol', { class: 'pasos' }, el('li', {}, 'En una ventana aparte, tocá el favorito: abre YouTube Studio.'), el('li', {}, 'Cuando aparezca el número, tocá el favorito otra vez: queda el cartel sobre fondo verde.'), el('li', {}, 'En OBS: Fuentes, +, Captura de ventana, y elegí esa ventana.'), el('li', {}, 'Clic derecho en la fuente, Filtros, +, Clave de color (verde), para que quede solo el cartel. O recortalo con Alt y arrastrando los bordes.')),
      el('p', { class: 'chica' }, 'No minimices esa ventana ni la dejes en una pestaña de atrás: el navegador deja de actualizarla. Para sacar el cartel, doble clic.')),
    el('p', {}, el('a', { href: STUDIO, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir el contador en YouTube Studio')));
}
