// Avisos al celular: la pantalla para prenderlos y elegir de qué. Los manda la tarea en vivo (app-automatico/.github/avisos.mjs).
// La suscripción se guarda cifrada en Firestore (colección avisos), sin nombre ni nada que diga de quién es.
import { el, poner } from './util.js';
import { cab, sec } from './vistas.js';
import { leer, guardar } from './mesa.js';
import { suceso } from './visitas.js';
import { AVISOS, CUENTAS } from './claves.js';

const K = 'mg-avisos', FS = `${CUENTAS.base || 'https://firestore.googleapis.com'}/v1/projects/${CUENTAS.proyecto}/databases/(default)/documents`, DOCS = `projects/${CUENTAS.proyecto}/databases/(default)/documents/avisos/`;
const TEMAS = [['v', 'Cuando estamos en vivo', 'Los programas y las transmisiones de Momento Granate, apenas arrancan.'], ['p', 'El partido', 'El día que juega Lanús, cuando está la formación, el comienzo y el final.'], ['g', 'Los goles', 'Los de Lanús y los del rival, apenas pasan.']];
const de64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))), url64 = (b) => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const azar = (n) => crypto.getRandomValues(new Uint8Array(n)), hexa = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

// Solo lo puede abrir la tarea que manda los avisos.
async function cerrar(x) {
  const suya = await crypto.subtle.importKey('raw', de64(AVISOS.caja), { name: 'ECDH', namedCurve: 'P-256' }, false, []), yo = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', yo.publicKey)), z = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: suya }, yo.privateKey, 256)), iv = azar(12);
  const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new Uint8Array([...z, ...pub])), 'AES-GCM', false, ['encrypt']);
  return url64(new Uint8Array([...pub, ...iv, ...new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(x))))]));
}
// Firebase escribe la huella con - y _ en lugar de + y /.
const llave = async (c) => b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(c))).replace(/\+/g, '-').replace(/\//g, '_');
// Cada vez que se guarda cambia la contraseña: la que se muestra es la anterior, que ya no sirve. Así nadie más puede tocar esta fila.
async function escribir(c) {
  const g = leer(K, null), id = g?.id ?? hexa(azar(20)), clave = hexa(azar(20)), f = { c, llave: await llave(clave), ...(g?.id ? { clave: g.clave } : {}) };
  const r = await fetch(`${FS}:commit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [{ update: { name: DOCS + id, fields: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { stringValue: v }])) }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: Boolean(g?.id) } }] }) });
  if (!r.ok) throw new Error(`No se guardó (${r.status})`); return { id, clave };
}
const datos = (s, q) => { const j = s.toJSON(); return { e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth, q }; };
const obrero = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => { setTimeout(() => no(new Error('La página todavía se está guardando')), 15000); })]);
async function prender(q) {
  if (await Notification.requestPermission() !== 'granted') return false;
  const r = await obrero(), s = await r.pushManager.getSubscription() ?? await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: de64(AVISOS.firma) });
  const n = await escribir(await cerrar(datos(s, q))); guardar(K, { ...n, q, e: s.endpoint }); suceso('avisos-prende', 'Prendieron los avisos'); return true;
}
export async function apagar() {
  const g = leer(K, null); if (!g) return; const s = await (await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription(); await s?.unsubscribe();
  await escribir('').catch(() => {}); try { localStorage.removeItem(K); } catch { /* sin permiso */ } suceso('avisos-apaga', 'Apagaron los avisos');
}
// El navegador a veces cambia la dirección de la suscripción: al abrir la página se pone al día.
export async function repasar() {
  const g = leer(K, null); if (!g || !('PushManager' in window) || Notification.permission !== 'granted') return; const r = await obrero(), s = await r.pushManager.getSubscription() ?? await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: de64(AVISOS.firma) });
  if (s.endpoint !== g.e) guardar(K, { ...await escribir(await cerrar(datos(s, g.q))), q: g.q, e: s.endpoint });
}

const IPHONE = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), INSTALADA = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pasos = (l) => el('ol', { class: 'av-pasos' }, l.map((t) => el('li', {}, t)));
export function avisos(raiz) {
  const caja = el('div', { class: 'av-caja' }), nota = el('p', { class: 'chica', role: 'status' }); let elige = leer(K, null)?.q ?? 'vpg';
  const error = (e) => { console.error(e); nota.textContent = navigator.onLine ? 'No se pudo guardar. Probá de nuevo en un rato.' : 'No hay señal. Probá cuando vuelva.'; };
  const ver = () => {
    const g = leer(K, null), puede = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    if (!puede) return poner(caja, IPHONE && !INSTALADA ? sec('En iPhone, primero instalala', el('p', {}, 'Los avisos andan solo si Momento Granate está en tu pantalla de inicio. Es gratis y lleva un minuto.'), pasos(['Abrí esta página en Safari.', 'Tocá el botón Compartir: el cuadrado con la flecha para arriba.', 'Elegí “Agregar a inicio”.', 'Entrá desde el ícono nuevo y volvé a esta pantalla.'])) : sec('Este navegador no los recibe', el('p', {}, 'Si entraste desde Instagram u otra aplicación, abrí la página en Chrome o en Safari.')));
    if (Notification.permission === 'denied') return poner(caja, sec('Los avisos están bloqueados', el('p', {}, 'En algún momento se eligió no recibirlos. Se cambia desde el navegador:'), pasos(IPHONE ? ['Abrí Ajustes y buscá Momento Granate.', 'Entrá en Notificaciones y permitilas.', 'Volvé a esta pantalla.'] : ['Tocá el ícono que está a la izquierda de la dirección de la página.', 'Entrá en Permisos y permití las notificaciones.', 'Volvé a cargar la página.'])));
    const on = Boolean(g) && Notification.permission === 'granted';
    const fila = ([k, t, s]) => { const c = el('input', { type: 'checkbox', checked: elige.includes(k) }); c.addEventListener('change', async () => { const q = TEMAS.map((x) => x[0]).filter((x) => (x === k ? c.checked : elige.includes(x))).join(''); if (on && !q) { c.checked = true; nota.textContent = 'Para no recibir ninguno, usá “Apagar los avisos”.'; return; } elige = q; nota.textContent = ''; if (on) try { await prender(q); nota.textContent = 'Guardado.'; } catch (e) { error(e); } else b.disabled = !elige; }); return el('label', { class: 'av-tema' }, c, el('span', {}, el('b', {}, t), s)); };
    const b = el('button', { type: 'button', class: on ? 'boton claro' : 'boton', disabled: !elige, onclick: async () => { b.disabled = true; b.textContent = on ? 'Apagando…' : 'Prendiendo…'; nota.textContent = ''; try { if (on) await apagar(); else if (!await prender(elige)) nota.textContent = Notification.permission === 'denied' ? '' : 'Hace falta aceptar el permiso del navegador.'; else nota.textContent = 'Listo. Ya estás anotado en este dispositivo.'; } catch (e) { error(e); } ver(); } }, on ? 'Apagar los avisos' : 'Prender los avisos');
    poner(caja, sec(on ? 'Están prendidos en este dispositivo' : 'Elegí de qué querés enterarte', TEMAS.map(fila), el('div', { class: 'acciones' }, b, on && el('button', { type: 'button', class: 'boton claro', onclick: async () => { try { await (await obrero()).showNotification('Así te van a llegar', { body: 'Este es de prueba. ¡Vamos Lanús!', icon: 'icono-192.png', badge: 'aviso.png', tag: 'prueba' }); } catch (e) { error(e); } } }, 'Ver uno de prueba')), nota));
  };
  poner(raiz, cab('Avisos', 'Lanús en tu celular, sin abrir la página'), caja, el('p', { class: 'chica' }, 'Son gratis, no pedimos tu número ni tu nombre, y los apagás cuando quieras. Los datos en vivo pueden demorar un poco y no son oficiales.')); ver();
  return 'Avisos';
}
