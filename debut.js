// Camino al debut: cada día, un número de camiseta. Cuántos días faltan es el número que toca, y cada hincha elige a su preferido entre los que más lo usaron.
// Los números ya abiertos quedan para elegir después. Se guarda por número: si cambia la fecha del partido, no se pierde nada. Todo queda en el dispositivo.
import { el, poner, dia, plural, mini, imagen, miles, escudoLanus } from './util.js';
import { D, C, golesDe } from './datos.js';
import { cab, sec, enlace } from './vistas.js';
import { fixture, hoyISO, compartirBoton } from './extras.js';
import { placa } from './compartir.js';
import { leer, guardar } from './mesa.js';
import { suceso } from './visitas.js';

const K = 'mg-debut', TOPE = 22, CUANTOS = 6, ofi = ([p, a]) => p.T.oficial && p.jugado && a[1] !== 2;
// El primer partido oficial del año: con quién, cuándo y cuántos días faltan.
export function elDebut() { const x = fixture().filter((y) => y.f).sort((a, b) => a.f.localeCompare(b.f))[0]; return x && { ...x, faltan: Math.round((Date.parse(x.f) - Date.parse(hoyISO())) / 864e5) }; }
export const elegidos = () => leer(K, {});
export const tocaHoy = (x) => Math.min(TOPE, Math.max(1, x.faltan));
// Los que más partidos jugaron con cada número: [jugador, partidos].
let tabla = null, de = null;
export function conNumero(n) {
  if (de !== D) { de = D; tabla = new Map(); for (const j of D.J) for (const x of j.ap) if (ofi(x) && x[1][5]) { const k = +x[1][5]; if (!tabla.has(k)) tabla.set(k, new Map()); const m = tabla.get(k); m.set(j, (m.get(j) ?? 0) + 1); } }
  return [...(tabla.get(n) ?? [])].sort((a, b) => b[1] - a[1] || b[0].t[C.pj] - a[0].t[C.pj]).slice(0, CUANTOS);
}
const abre = (x, n) => { const d = new Date(Date.parse(x.f) - n * 864e5); return dia(d.toISOString().slice(0, 10)).slice(0, 5); };
const conRival = (j, R) => { const l = j.ap.filter((x) => ofi(x) && x[0].R === R), g = l.reduce((s, [p]) => s + golesDe(p, j.i), 0); return l.length ? `Contra ${R.n}: ${plural(l.length, 'partido', 'partidos')}${g ? ` y ${plural(g, 'gol', 'goles')}` : ''}.` : ''; };

export function debut(raiz) {
  const x = elDebut(); if (!x) return false;
  const hoy = tocaHoy(x), caja = el('div'), porId = (id) => D.J.find((j) => j.id === id); let n = hoy, cambia = false;
  const ir = (k) => { n = k; cambia = false; pintar(); caja.scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy(0, -80); };
  const elegir = (j) => { guardar(K, { ...elegidos(), [n]: j.id }); cambia = false; suceso('debut-elige', 'Eligieron un número en Camino al debut'); pintar(); caja.querySelector('.db-hoy')?.focus({ preventScroll: true }); };
  const pintar = () => {
    const mios = elegidos(), yo = !cambia && mios[n] && porId(mios[n]), l = conNumero(n), veces = yo && (l.find(([j]) => j === yo)?.[1] ?? 0), abiertos = TOPE - hoy + 1, hechos = Object.keys(mios).filter((k) => +k >= hoy && +k <= TOPE).length, falta = Array.from({ length: abiertos }, (_, i) => hoy + i).find((k) => !mios[k]);
    poner(caja,
      el('div', { class: `db-hoy ${yo ? 'con' : ''}`, tabindex: '-1' }, el('b', { class: 'db-n tit', 'aria-hidden': 'true' }, n),
        yo ? [el('div', { class: 'db-foto' }, yo.foto ? imagen(yo) : escudoLanus()), el('div', { class: 'db-t' }, el('span', { class: 'rotulo' }, `Tu ${n}`), el('h2', { class: 'tit' }, yo.n), el('p', {}, `${plural(veces, 'partido', 'partidos')} con la ${n}. ${x.R ? conRival(yo, x.R) : ''}`))]
          : el('div', { class: 'db-t' }, el('span', { class: 'rotulo' }, n === hoy ? 'El número de hoy' : `El del ${abre(x, n)}`), el('h2', { class: 'tit' }, `¿Cuál es tu ${n}?`), el('p', {}, 'Los que más veces la usaron en Lanús.'))),
      yo ? el('div', { class: 'acciones' }, compartirBoton('Compartir', placa('dato', `Mi ${n} de siempre`, `${yo.n} jugó ${plural(veces, 'partido', 'partidos')} con la ${n} de Lanús. ¿Cuál es la tuya?`, yo), `mi-${n}-de-lanus`), falta && falta !== n && el('button', { type: 'button', class: 'boton claro', onclick: () => ir(falta) }, `Elegir la ${falta}`), el('button', { type: 'button', class: 'boton claro', onclick: () => { cambia = true; pintar(); } }, 'Cambiar'), enlace(`#j/${yo.id}`, 'Ver su ficha', 'boton claro'))
        : el('div', { class: 'db-ops' }, l.map(([j, v]) => el('button', { type: 'button', onclick: () => elegir(j) }, mini(j), el('span', {}, el('b', {}, j.n), el('small', {}, plural(v, 'partido', 'partidos')))))),
      sec('Tus camisetas', el('p', { class: 'chica' }, x.faltan > 1 ? `Elegiste ${hechos} de ${abiertos}. Mañana se abre la ${hoy - 1}.` : `Elegiste ${hechos} de ${TOPE}. Ya están todas abiertas.`),
        el('div', { class: 'db-todas' }, Array.from({ length: TOPE }, (_, i) => TOPE - i).map((k) => { const j = mios[k] && porId(mios[k]); return k < hoy ? el('div', { class: 'db-c cerrada' }, el('b', { class: 'tit' }, k), el('small', {}, `Abre ${abre(x, k)}`)) : el('button', { type: 'button', class: `db-c ${j ? 'mia' : ''}`, 'aria-pressed': String(k === n), 'aria-label': j ? `La ${k}: ${j.n}` : `La ${k}: falta elegir`, onclick: () => ir(k) }, el('b', { class: 'tit' }, k), j ? mini(j) : el('small', {}, 'Elegir')); }))),
      el('div', { class: 'acciones' }, enlace(`#formacion${x.R ? `/${x.R.id}` : ''}`, 'Armar la formación del debut', 'boton claro')),
      el('p', { class: 'chica' }, `Cuenta los partidos oficiales en los que el club informa el número; hasta los años 90, los titulares iban del 1 al 11. Lo que elegís queda guardado.`));
  };
  poner(raiz, cab('Camino al debut', `Un número por día hasta el partido con ${x.n}`), caja); pintar();
  return 'Camino al debut';
}
