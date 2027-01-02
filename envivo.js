// Números que cambian solos: la cuenta regresiva (cada segundo) y los de YouTube.
// Con clave de YouTube se piden cada 30 segundos; sin clave, cada minuto se mira lo último que juntó la tarea automática.
import { el, miles, dia, quieto } from './util.js';
import { D } from './datos.js';
import { traerAhora } from './extras.js';
import { YOUTUBE, CUENTAS } from './claves.js';

const CANAL = 'UCUtMxevjOKrHWaWqk7bj_Aw', vivo = { t: null, v: {} };
const seguidos = new Set();
export const seguir = (ids) => ids.forEach((i) => seguidos.add(i)); // videos que hay que pedir aunque no estén a la vista
const dos = (n) => String(n).padStart(2, '0');

// ---------- Cuenta regresiva ----------
const pintarReloj = (n) => { const s = Math.max(0, Math.floor((n.dataset.hasta - Date.now()) / 1000)), d = Math.floor(s / 86400); n.children[0].textContent = d; n.children[1].textContent = d === 1 ? 'día' : 'días'; n.children[2].textContent = `${dos(Math.floor(s / 3600) % 24)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`; if (!d) { n.children[0].textContent = n.children[2].textContent.slice(0, 5); n.children[1].textContent = 'horas para el partido'; n.children[2].textContent = ''; } if (!s) n.replaceChildren(el('b', { class: 'hoy' }, 'Hoy')), n.removeAttribute('data-hasta'); };
// f: AAAA-MM-DD, h: HH:MM de Argentina. Sin hora confirmada, cuenta hasta que empieza el día.
export const cuentaAtras = (f, h) => { const hasta = Date.parse(`${f}T${h || '00:00'}:00-03:00`); if (hasta <= Date.now()) return el('div', { class: 'cuenta' }, el('b', { class: 'hoy' }, 'Hoy')); const n = el('div', { class: 'cuenta', role: 'timer', 'data-hasta': hasta }, el('b'), el('span'), el('span', { class: 'seg' })); pintarReloj(n); return n; };

// ---------- YouTube ----------
// clave: 'subs', 'vistas', 'videos' o el id de un video
// YouTube publica los suscriptores redondeados para abajo a tres cifras. Si se cargó el número exacto de Studio y sigue en ese escalón, se muestra el exacto.
// Con YouTube Studio abierto en una compu del equipo, el exacto llega solo (contador.js): mientras es reciente, manda.
const exacto = { n: null, t: 0, pedir: 0 };
const canal = () => D.redes.find((r) => r[0] === 'Momento Granate' && r[2] === 'YouTube');
const afinar = (n) => { if (exacto.n && Date.now() - exacto.t < 9e5) return exacto.n; const paso = 10 ** Math.max(0, String(n).length - 3); return [exacto.n, canal()?.[7]].find((x) => x && Math.floor(x / paso) * paso === n) ?? n; };
async function buscarExacto() { // una lectura por minuto si está llegando y cada diez si no, y solo con el contador a la vista
  if (document.hidden || !CUENTAS.proyecto || Date.now() < exacto.pedir || !document.querySelector('[data-vivo="subs"]')) return; exacto.pedir = Date.now() + 6e5;
  try { const r = await fetch(`${CUENTAS.base || 'https://firestore.googleapis.com'}/v1/projects/${CUENTAS.proyecto}/databases/(default)/documents/vivo/canal`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) return; const f = (await r.json()).fields; Object.assign(exacto, { n: +f.subs.integerValue || null, t: Date.parse(f.t.timestampValue) }); if (Date.now() - exacto.t < 9e5) exacto.pedir = Date.now() + 55e3; repintar(); } catch { /* sin señal: queda el de siempre */ }
}
const valor = (k) => { const v = vivo[k] ?? vivo.v[k]; return k === 'subs' && v ? afinar(v) : v; };
export const numeroVivo = (k, base, f = miles) => { const n = el('b', { 'data-vivo': k }); n.f = f; n.n = valor(k) ?? base; n.textContent = f(n.n); return n; };
const contar = (n, a) => { const de = n.n; if (a === undefined || a === de) return; n.n = a; if (quieto() || document.hidden) { n.textContent = n.f(a); return; } const t0 = performance.now(), paso = (t) => { if (n.n !== a) return; const x = Math.min(1, (t - t0) / 900); n.textContent = n.f(Math.round(de + (a - de) * (1 - (1 - x) ** 3))); if (x < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
export const textoVivo = () => { if (!vivo.t) return `Números al ${dia(D.redesAl)}`; const m = Math.round((Date.now() - vivo.t) / 6e4); return `YouTube: ${m < 1 ? 'actualizado recién' : m < 60 ? `actualizado hace ${m} min` : `actualizado hace ${Math.round(m / 60)} h`}`; };
export const contadorYT = () => { const c = canal(); return el('a', { class: 'yt', href: 'https://www.youtube.com/@momentogranate', target: '_blank', rel: 'noopener noreferrer' }, el('div', { class: 'yt-cab' }, el('span', { class: 'yt-logo', 'aria-hidden': 'true' }), el('b', { class: 'tit' }, 'Nuestro canal en vivo')), el('div', { class: 'yt-nums' }, el('div', {}, numeroVivo('vistas', 2700230), el('span', {}, 'vistas')), el('div', {}, numeroVivo('subs', afinar(c[5])), el('span', {}, 'suscriptores')), el('div', {}, numeroVivo('videos', c[6]), el('span', {}, 'videos'))), avisoVivo()); };
export const avisoVivo = () => el('p', { class: 'vivo-aviso', 'data-aviso': true }, el('i', { 'aria-hidden': 'true' }), el('span', {}, textoVivo()));
const repintar = () => { for (const n of document.querySelectorAll('[data-vivo]')) contar(n, valor(n.dataset.vivo)); for (const n of document.querySelectorAll('[data-aviso]')) { n.classList.toggle('fresco', !!vivo.t && Date.now() - vivo.t < 36e5); n.lastChild.textContent = textoVivo(); } };
const pedir = async (que, id) => { const r = await fetch(`https://www.googleapis.com/youtube/v3/${que}?part=statistics&id=${id}&key=${YOUTUBE}`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); return (await r.json()).items ?? []; };
let sinClave = !YOUTUBE;
async function buscar() {
  if (document.hidden || !navigator.onLine) return;
  if (!sinClave) try {
    const ids = [...new Set([...seguidos, ...[...document.querySelectorAll('[data-vivo]')].map((n) => n.dataset.vivo).filter((k) => k.length === 11)])].slice(0, 50);
    const [[c], vs] = await Promise.all([pedir('channels', CANAL), ids.length ? pedir('videos', ids.join()) : []]);
    if (c) Object.assign(vivo, { subs: +c.statistics.subscriberCount, vistas: +c.statistics.viewCount, videos: +c.statistics.videoCount, t: Date.now() });
    for (const v of vs) vivo.v[v.id] = +v.statistics.viewCount; repintar(); return;
  } catch { sinClave = true; } // clave vencida o cupo del día agotado: sigue con la tarea automática
  const y = (await traerAhora(true))?.yt; if (y && (!vivo.t || y.t > vivo.t)) Object.assign(vivo, { subs: y.subs, vistas: y.vistas, videos: y.videos, t: y.t }); repintar();
}
export function arrancar() {
  setInterval(() => { if (!document.hidden) for (const n of document.querySelectorAll('[data-hasta]')) pintarReloj(n); }, 1000);
  buscar(); setInterval(buscar, YOUTUBE ? 30000 : 60000); setTimeout(buscarExacto, 1500); setInterval(buscarExacto, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) buscar(); });
}
