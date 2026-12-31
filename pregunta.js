// La Pregunta del día: una sola, la misma para todos. Las arma herramientas/preguntas.mjs (tabla preguntas) y llegan en preguntas.json.
// El equipo ve además las de los próximos días, con la imagen para historias.
import { el, poner, dia, mini, imagen, papelitos, esEquipo, botones } from './util.js';
import { D } from './datos.js';
import { cab, sec } from './vistas.js';
import { hoyISO, compartirBoton } from './extras.js';
import { placaPregunta } from './compartir.js';
import { leer, guardar } from './mesa.js';
import { SITIO_WEB, compartirEnlace } from './enlaces.js';

const K = 'mg-pregunta', URL_P = `${SITIO_WEB}/pregunta/`;
let lista = null;
async function traer() { // con lo guardado si no hay señal
  if (lista) return lista;
  const c = await caches.open('mg-datos').catch(() => null); let t;
  try { const r = await fetch('preguntas.json', { cache: 'no-cache', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status); t = await r.text(); c?.put('preguntas.json', new Response(t)); } catch { t = await (await c?.match('preguntas.json'))?.text(); }
  if (!t) return [];
  lista = JSON.parse(t).map(([f, t2, d, op, ok, x, h, im]) => ({ f, t: t2, d, op, ok, x, h, im })); return lista;
}
const mueve = (f, n) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const quien = (im) => { if (!im) return null; const id = im.slice(2); return (im[0] === 'j' ? D.J : D.R).find((x) => x.id === id && x.foto) ?? null; };
const SEM = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], semana = (f) => SEM[new Date(`${f}T12:00:00Z`).getUTCDay()];

// La tarjeta con la pregunta de hoy. Se usa en el inicio y en su pantalla.
function tarjeta(q) {
  const caja = el('div', { class: 'pregunta-d' }), e = quien(q.im);
  const ver = (recien) => {
    const g = leer(K, {}), r = g.f === q.f ? g.r : null, ya = r !== null && r !== undefined, bien = r === q.ok;
    poner(caja, el('div', { class: 'pd-pide' }, e && (e.k === 'j' ? el('div', { class: 'pd-foto' }, imagen(e)) : mini(e)), el('div', {}, el('p', { class: 'pd-t' }, q.t), q.d && el('p', { class: 'pd-d' }, q.d))),
      el('div', { class: 'pd-op', role: 'group', 'aria-label': 'Opciones' }, q.op.map((t, i) => el('button', { type: 'button', disabled: ya, class: ya ? (i === q.ok ? 'bien' : i === r ? 'mal' : 'no') : '', onclick: () => { const a = leer(K, {}), acerto = i === q.ok; guardar(K, { f: q.f, r: i, n: (a.n ?? 0) + 1, si: (a.si ?? 0) + (acerto ? 1 : 0), racha: a.f === mueve(q.f, -1) ? (a.racha ?? 0) + 1 : 1 }); if (acerto) papelitos(); ver(true); } }, el('i', { 'aria-hidden': 'true' }, 'ABCD'[i]), el('span', {}, t)))),
      ya && el('div', { class: `pd-fin ${recien ? 'llega' : ''}`, role: 'status' }, el('p', {}, el('b', {}, bien ? '¡Bien! ' : 'No era. '), q.x), el('p', { class: 'pd-suma' }, `Acertaste ${g.si} de ${g.n}.${g.racha > 1 ? ` Llevás ${g.racha} días seguidos.` : ''} Mañana hay otra.`),
        el('div', { class: 'acciones' }, el('a', { href: q.h, class: 'boton' }, q.h.startsWith('#j/') ? 'Ver su ficha' : q.h.startsWith('#p/') ? 'Ver el partido' : 'Ver más'), compartirEnlace(URL_P, bien ? 'Acerté la pregunta del día de Lanús. ¿Vos la sabés?' : 'La pregunta del día de Lanús. ¿Vos la sabés?', 'boton claro'))));
  };
  ver(); return caja;
}
// Para el inicio: aparece cuando llega. Si no hay pregunta, no ocupa lugar.
export function preguntaDeHoy() {
  const caja = el('div'); traer().then((l) => { const q = l.find((x) => x.f === hoyISO()); if (q) poner(caja, sec('La pregunta del día', tarjeta(q))); }).catch(() => {}); return caja;
}
// Solo para el equipo: las de los próximos días, listas para bajar o compartir.
function paraPublicar(l) {
  const prox = l.filter((x) => x.f >= hoyISO()).slice(0, 10); let formato = 'historia'; const caja = el('div');
  const ver = () => poner(caja, el('p', { class: 'sub' }, 'Solo lo ve el equipo. En la historia hay lugar abajo para pegar el enlace.'), el('div', { class: 'acciones' }, botones('Formato', [['historia', 'Historia'], ['post', 'Posteo']], formato, (v) => { formato = v; ver(); }), compartirEnlace(URL_P, 'La pregunta del día', 'boton claro', 'Copiar el enlace')),
    el('ul', { class: 'lista pd-prox' }, prox.map((q) => el('li', {}, el('div', {}, el('b', {}, q.f === hoyISO() ? 'Hoy' : `${semana(q.f)} ${dia(q.f).slice(0, 5)}`), el('p', {}, q.t), el('p', { class: 'sub' }, `Respuesta: ${q.op[q.ok]}`)),
      el('div', { class: 'acciones' }, compartirBoton('Pregunta', () => placaPregunta(formato, q), `pregunta-${q.f}`), compartirBoton('Respuesta', () => placaPregunta(formato, q, true), `respuesta-${q.f}`))))));
  ver(); return sec('Para publicar', caja);
}
export function pregunta(raiz) {
  const caja = el('div', {}, el('p', { class: 'chica' }, 'Cargando la pregunta…'));
  poner(raiz, cab('La pregunta del día', 'Una por día, la misma para todos'), caja);
  traer().then((l) => {
    const hoy = l.find((x) => x.f === hoyISO()), ayer = l.find((x) => x.f === mueve(hoyISO(), -1));
    poner(caja, hoy ? tarjeta(hoy) : el('p', { class: 'nada' }, l.length ? 'Hoy no hay pregunta. Mañana volvemos.' : 'No se pudo cargar la pregunta de hoy. Probá de nuevo en un rato.'),
      ayer && sec('La de ayer', el('div', { class: 'pd-ayer' }, el('p', {}, ayer.t), el('p', {}, el('b', {}, ayer.op[ayer.ok]), `. ${ayer.x}`), el('a', { href: ayer.h, class: 'ver' }, 'Ver más'))),
      esEquipo() && l.length > 0 && paraPublicar(l), el('a', { href: '#juegos', class: 'ver' }, 'Los juegos de hoy'));
  });
  return 'La pregunta del día';
}
