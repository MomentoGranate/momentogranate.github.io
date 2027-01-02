// Contador de suscriptores exactos para las transmisiones.
// El número exacto solo lo muestra YouTube Studio a quien tiene permiso en el canal: "overlay" corre en esa página, en el navegador
// de cada uno, como un favorito. Lee el número que ya está en pantalla y lo dibuja encima. No guarda ni manda nada.
import { el, miles } from './util.js';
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

// El segundo favorito: con Studio abierto, le pasa el número a una ventana de la app, y la app lo guarda para que lo vean todos. También tiene que ser autónoma.
export function puente(url, app) {
  if (!document.querySelector('yta-explore-subscribers')) { location.href = url; return; }
  const conectar = () => {
    const w = window.open(app + '/#taller/contador', 'mg-puente', 'width=460,height=640'); if (!w) return false;
    clearInterval(window.mgPuente); window.mgPuente = setInterval(() => { if (w.closed) { clearInterval(window.mgPuente); return; } const t = (document.querySelector('yta-explore-subscribers yta-smooth-counter')?.textContent ?? '').replace(/\s/g, ''); if (/^\d{1,3}([.,]\d{3})*$/.test(t)) w.postMessage({ mgSubs: +t.replace(/\D/g, '') }, app); }, 1000); return true;
  };
  if (conectar() || document.getElementById('mg-conectar')) return; // si el navegador frena la ventana, un botón: con un toque en la página la deja abrir
  const b = document.createElement('button'); b.id = 'mg-conectar'; b.textContent = 'Conectar con Momento Granate'; b.style.cssText = 'position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:2147483647;background:#7A1F2B;color:#fff;border:0;padding:16px 26px;font:700 18px Arial,sans-serif;cursor:pointer'; b.onclick = () => { if (conectar()) b.remove(); }; document.body.append(b);
}
export const favoritoPuente = () => `javascript:${encodeURIComponent(`(${puente})(${JSON.stringify(STUDIO)},${JSON.stringify(location.origin)})`)}`;
// Recibe el número y lo guarda cuando cambia (como mucho cada 10 segundos) o cada 5 minutos, para que se sepa que sigue llegando.
const llega = { previo: null, n: null, t: 0, yendo: false }; let cartel = null, oye = false;
function escucha() {
  if (oye) return; oye = true; addEventListener('message', async (e) => {
    const n = e.data?.mgSubs; if (e.origin !== 'https://studio.youtube.com' || !Number.isInteger(n) || n < 1000 || n > 1e7) return;
    const firme = n === llega.previo; llega.previo = n; if (!firme || llega.yendo || Date.now() - llega.t < (n === llega.n ? 3e5 : 1e4)) return; // dos lecturas iguales: los dígitos ya no se están moviendo
    llega.yendo = true; llega.t = Date.now(); let txt;
    try { await (await import('./cuenta.js')).subsExactos(n); llega.n = n; txt = `Conectado: ${miles(n)} suscriptores. Ya lo ven todos.`; } catch (x) { txt = x.codigo === 'SESION' ? 'Falta entrar con tu cuenta: menú, Mi cuenta. Después tocá el favorito de nuevo.' : x.codigo === 'PERMISSION_DENIED' ? 'Esta cuenta no es del equipo: no puede mandar el número.' : 'No se pudo mandar: se reintenta solo.'; }
    llega.yendo = false; if (cartel) cartel.textContent = txt;
  });
}

export function contador() {
  escucha(); cartel = el('p', { class: 'duda', role: 'status' }, llega.n ? `Conectado: ${miles(llega.n)} suscriptores.` : 'Sin conexión con YouTube Studio.');
  const b2 = el('a', { class: 'boton', href: favoritoPuente(), draggable: 'true', onclick: (e) => { e.preventDefault(); cartel.textContent = 'Acá no hace nada: arrastralo a la barra de favoritos y tocalo desde ahí.'; } }, 'Exacto MG');
  const aviso = el('p', { class: 'chica', role: 'status' }), b = el('a', { class: 'boton', href: favorito(), draggable: 'true', onclick: (e) => { e.preventDefault(); aviso.textContent = 'Acá no hace nada: arrastralo a la barra de favoritos y tocalo desde ahí.'; } }, 'Contador MG');
  return el('div', {}, el('p', {}, 'Muestra los suscriptores exactos, de a uno, con el número en tiempo real de YouTube Studio. Funciona en una computadora, con una cuenta que tenga permiso en el canal.'),
    sec('Exacto en la página, para todos', cartel, el('ol', { class: 'pasos' }, el('li', {}, 'Arrastrá el botón Exacto MG a la barra de favoritos (una sola vez).'), el('li', {}, 'Tocalo: abre YouTube Studio. Cuando aparezca el número, tocalo otra vez.'), el('li', {}, 'Se abre una ventana chica de la página. Mientras las dos sigan abiertas, todos ven el número exacto.')), el('div', { class: 'acciones' }, b2, botonCopiar(favoritoPuente, 'Copiar como enlace'))),
    sec('Cartel para la transmisión: prepararlo (una sola vez)', el('ol', { class: 'pasos' }, el('li', {}, 'Mostrá la barra de favoritos del navegador: Ctrl + Mayús + B.'), el('li', {}, 'Arrastrá este botón hasta la barra.')), el('div', { class: 'acciones' }, b, botonCopiar(favorito, 'Copiar como enlace')), aviso, el('p', { class: 'chica' }, 'Si no se deja arrastrar: copialo, creá un favorito nuevo y pegalo donde pide la dirección.')),
    sec('Usarlo en la transmisión', el('ol', { class: 'pasos' }, el('li', {}, 'En una ventana aparte, tocá el favorito: abre YouTube Studio.'), el('li', {}, 'Cuando aparezca el número, tocá el favorito otra vez: queda el cartel sobre fondo verde.'), el('li', {}, 'En OBS: Fuentes, +, Captura de ventana, y elegí esa ventana.'), el('li', {}, 'Clic derecho en la fuente, Filtros, +, Clave de color (verde), para que quede solo el cartel. O recortalo con Alt y arrastrando los bordes.')),
      el('p', { class: 'chica' }, 'No minimices esa ventana ni la dejes en una pestaña de atrás: el navegador deja de actualizarla. Para sacar el cartel, doble clic.')),
    el('p', {}, el('a', { href: STUDIO, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir el contador en YouTube Studio')));
}
