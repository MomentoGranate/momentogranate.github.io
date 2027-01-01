// Mi 2027: lo que cada uno cree que va a pasar en el año. Se cambia hasta el debut; después, la app lo compara con lo que va pasando.
// Todo queda en el dispositivo. Los resultados salen de la base: si Lanús avanza, pierde o convierte, se marca solo.
import { el, poner, dia, plural, mini, ruta, lista, apellido } from './util.js';
import { D, P, jugadoresEn, primeros } from './datos.js';
import { cab, sec } from './vistas.js';
import { fixture, hoyISO, compartirBoton } from './extras.js';
import { placa } from './compartir.js';
import { leer, guardar } from './mesa.js';
import { anual27 } from './temporada27.js';
import { SITIO_WEB } from './enlaces.js';

const K = 'mg-mi2027', ANIO = 2027;
// Hasta dónde se puede llegar en cada torneo, de menos a más. El número es la etapa (ver etapaDe).
const LIGA = [[0, 'No pasa a octavos'], [4, 'Octavos'], [5, 'Cuartos'], [6, 'Semifinal'], [7, 'Subcampeón'], [8, 'Campeón']];
export const COPAS = [['ap', 'Torneo Apertura', LIGA], ['cl', 'Torneo Clausura', LIGA], ['ca', 'Copa Argentina', [[2, '32avos'], [3, '16avos'], ...LIGA.slice(1)]], ['su', 'Copa Sudamericana', [[1, 'Fase de grupos'], [3, '16avos'], ...LIGA.slice(1)]]];
const nombreEtapa = (c, n) => COPAS.find((x) => x[0] === c)[2].findLast(([v]) => v <= n)?.[1] ?? '';
// La etapa de un partido, por cómo la llama el club: 0 fechas, 1 grupos, 2 32avos, 3 16avos, 4 octavos, 5 cuartos, 6 semifinal, 7 final.
export function etapaDe(inst) { const s = (inst ?? '').toLowerCase(); return /grupo|zona/.test(s) ? 1 : /32/.test(s) ? 2 : /16/.test(s) ? 3 : /8vos|octavos/.test(s) ? 4 : /4tos|cuartos/.test(s) ? 5 : /semi/.test(s) ? 6 : /^final/.test(s) ? 7 : 0; }
// Cómo viene un torneo: { n: etapa a la que llegó, fin: si ya terminó para Lanús } o null si todavía no jugó.
export function comoViene(nombre, anio) {
  const t = D.T.find((x) => x.n === nombre && x.anio === anio && x.oficial), ps = t?.ps.filter((p) => p.jugado) ?? []; if (!ps.length) return null; if (t.titulo === 'principal') return { n: 8, fin: true };
  const n = Math.max(...ps.map((p) => etapaDe(p.inst))), u = ps.at(-1), sola = ps.filter((p) => etapaDe(p.inst) === etapaDe(u.inst)).length === 1, llave = etapaDe(u.inst) >= 2 && u.res === 'P' && sola && nombre !== 'Copa Sudamericana'; // en las llaves a un partido, perder es quedar afuera
  return { n, fin: !!(t.campania || t.resultado) || llave || hoyISO() > `${anio}-12-20` };
}
// Todo lo que ya se sabe del año.
export function loQueVa(anio = ANIO) {
  const ps = P.filter((p) => p.T.oficial && p.T.anio === anio && p.jugado), js = jugadoresEn(ps).filter((x) => x.g > 0).sort((a, b) => b.g - a.g), cl = ps.filter((p) => p.R.id === 'banfield' && p.T.tipo === 'Liga' && etapaDe(p.inst) === 0), a = anual27();
  return { ps, goles: new Map(js.map((x) => [x.j.id, x.g])), top: js.filter((x) => x.g === js[0].g), cerrado: hoyISO() > `${anio}-12-20`, clas: { g: cl.filter((p) => p.res === 'G').length, n: cl.length }, tabla: a, copas: Object.fromEntries(COPAS.map(([k, n]) => [k, comoViene(n, anio)])) };
}
// Cada pronóstico contra lo que pasó: e: 'si' acertado, 'no' errado, 'va' en juego, '' sin empezar.
export function revisar(r, v) {
  const l = [], falta = { e: '', t: 'Todavía no empezó' }, jug = D.J.find((j) => j.id === r.gol), lleva = v.goles.get(r.gol) ?? 0, lider = v.top.some((x) => x.j.id === r.gol);
  l.push({ k: 'puesto', n: 'Tabla anual', v: `${r.puesto}°`, ...(!v.tabla.pj ? falta : v.tabla.fin ? { e: v.tabla.puesto === r.puesto ? 'si' : 'no', t: `Terminó ${v.tabla.puesto}°` } : { e: 'va', t: `Hoy está ${v.tabla.puesto}°` }) });
  l.push({ k: 'gol', n: 'Goleador', v: jug?.n ?? '', ...(!v.ps.length ? falta : v.cerrado ? { e: lider ? 'si' : 'no', t: lider ? 'Fue el goleador' : v.top[0] ? `El goleador fue ${v.top[0].j.n}` : 'Nadie convirtió' } : { e: 'va', t: lider ? 'Hoy es el goleador' : v.top[0] ? `Hoy el goleador es ${v.top[0].j.n}, con ${v.top[0].g}` : 'Nadie convirtió todavía' }) });
  l.push({ k: 'n', n: 'Sus goles', v: String(r.n), ...(!v.ps.length ? falta : lleva > r.n ? { e: 'no', t: `Ya hizo ${lleva}` } : v.cerrado ? { e: lleva === r.n ? 'si' : 'no', t: `Hizo ${lleva}` } : { e: 'va', t: `Lleva ${lleva}` }) });
  for (const [k, n] of COPAS) { const x = v.copas[k]; l.push({ k, n, v: nombreEtapa(k, r[k]), ...(!x ? falta : x.n > r[k] ? { e: 'no', t: x.fin ? `Llegó más lejos: ${nombreEtapa(k, x.n).toLowerCase()}` : 'Ya llegó más lejos' } : x.fin ? { e: x.n === r[k] ? 'si' : 'no', t: x.n === r[k] ? 'Tal cual' : `Terminó en: ${nombreEtapa(k, x.n).toLowerCase()}` } : { e: 'va', t: x.n ? `Va por: ${nombreEtapa(k, x.n).toLowerCase()}` : 'En juego' }) }); }
  const c = v.clas; l.push({ k: 'clas', n: 'Clásicos ganados', v: `${r.clas} de 2`, ...(!c.n ? falta : c.g > r.clas || c.g + (2 - c.n) < r.clas ? { e: 'no', t: `Ganó ${c.g} de ${c.n}` } : c.n >= 2 ? { e: 'si', t: `Ganó ${c.g} de 2` } : { e: 'va', t: `Ganó ${c.g} de 1` }) });
  return l;
}
const PIDE = [['puesto', 'el puesto'], ['gol', 'el goleador'], ['n', 'sus goles'], ...COPAS.map(([k, n]) => [k, n]), ['clas', 'los clásicos']], faltan = (r) => PIDE.filter(([k]) => r[k] === undefined || r[k] === '' || r[k] === null).map((x) => x[1]);
// Se cierra cuando empieza el primer partido oficial del año (con la hora, si está cargada).
export function cierre() { const x = fixture().find((y) => y.f?.startsWith(String(ANIO))); return x ? { ...x, ya: P.some((p) => p.T.oficial && p.T.anio === ANIO && p.jugado) || (x.h ? Date.now() >= Date.parse(`${x.f}T${x.h}:00-03:00`) : hoyISO() >= x.f) } : { ya: false }; }

const paso = (v, a, b, dice, cambia) => { const n = el('output', { class: 'tit', 'aria-live': 'polite' }), menos = el('button', { type: 'button', 'aria-label': 'Menos', onclick: () => mueve(-1) }, '−'), mas = el('button', { type: 'button', 'aria-label': 'Más', onclick: () => mueve(1) }, '+'), ver = () => { n.textContent = dice(v); menos.disabled = v <= a; mas.disabled = v >= b; }, mueve = (d) => { v = Math.max(a, Math.min(b, v + d)); ver(); cambia(v); }; ver(); return el('div', { class: 'mi-paso' }, menos, n, mas); };

export function mi2027(raiz) {
  const c = cierre(), guardado = leer(K, null), caja = el('div'), ult = D.anual26.findIndex((x) => x[0] === 'Lanús') + 1, plantel = D.plantel.filter((p) => ['plantel', 'vuelve'].includes(p.sit) && p.j !== null).map((p) => D.J[p.j]).filter((j) => !j.arquero);
  const de26 = jugadoresEn(P.filter((p) => p.T.oficial && p.T.anio === ANIO - 1)), g26 = new Map(de26.map((x) => [x.j.id, x.g])), top26 = de26.filter((x) => plantel.includes(x.j)).sort((a, b) => b.g - a.g)[0]; plantel.sort((a, b) => (g26.get(b.id) ?? 0) - (g26.get(a.id) ?? 0) || a.n.localeCompare(b.n, 'es'));
  const r = { puesto: ult || 10, n: Math.max(5, top26?.g ?? 8), ...(guardado?.r ?? {}) };
  const imagen = (ver) => placa('mi2027', { r, jugador: D.J.find((j) => j.id === r.gol), copas: COPAS.map(([k, n]) => [n.replace('Torneo ', ''), nombreEtapa(k, r[k])]), aciertos: ver });
  const arma = () => {
    const pie = el('div', { class: 'mi-pie' }), cambia = (k) => (v) => { r[k] = k === 'gol' ? v : +v; pinta(); }, pinta = () => { const f = faltan(r); poner(pie, el('button', { type: 'button', class: 'boton', disabled: f.length > 0, onclick: () => { guardar(K, { r, f: hoyISO(), tarde: c.ya }); muestra(); raiz.scrollIntoView({ block: 'start' }); } }, 'Guardar mi 2027'), f.length > 0 && el('p', { class: 'chica', role: 'status' }, `Falta ${f.length > 1 ? `${f.slice(0, -1).join(', ')} y ${f.at(-1)}` : f[0]}.`)); };
    const caras = el('div', { class: 'mi-caras', role: 'group', 'aria-label': 'Goleador' }), dibuja = () => poner(caras, plantel.map((j) => el('button', { type: 'button', 'aria-pressed': String(r.gol === j.id), onclick: () => { cambia('gol')(j.id); for (const b of caras.children) b.setAttribute('aria-pressed', String(b.dataset.j === j.id)); }, 'data-j': j.id }, j.foto ? el('span', { class: j.foto === 2 ? 'busto' : 'mi-foto' }, el('img', { src: ruta(j), alt: '', loading: 'lazy', class: j.foto === 2 ? 'estudio' : '' })) : el('span', { class: 'mi-foto' }, mini(j)), el('b', {}, apellido(j.pl?.n ?? j.n, primeros())))));
    dibuja(); pinta();
    const tres = el('div', { class: 'grupo', role: 'group', 'aria-label': 'Clásicos ganados' }, [[0, 'Ninguno'], [1, 'Uno'], [2, 'Los dos']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(r.clas === v), onclick: (ev) => { cambia('clas')(v); for (const b of tres.children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); } }, t)));
    poner(caja, c.ya ? el('p', { class: 'duda' }, 'El año ya empezó: lo podés armar una sola vez y queda la fecha de hoy.') : c.f && el('p', { class: 'mi-cierra' }, `Lo podés cambiar hasta el debut con ${c.n}, ${c.h ? `el ${dia(c.f)} a las ${c.h}` : `previsto para el ${dia(c.f)}`}.`),
      el('div', { class: 'mi-dos' }, el('section', {}, el('h2', { class: 'tit' }, 'Lanús termina'), paso(r.puesto, 1, 30, (v) => `${v}°`, cambia('puesto')), el('p', { class: 'chica' }, `En la tabla anual, entre 30 equipos.${ult ? ` En 2026 terminó ${ult}°.` : ''}`)),
        el('section', {}, el('h2', { class: 'tit' }, 'Los clásicos que gana'), tres, el('p', { class: 'chica' }, 'Los dos con Banfield por la liga.'))),
      el('section', {}, el('h2', { class: 'tit' }, 'El goleador del año'), caras),
      el('section', {}, el('h2', { class: 'tit' }, 'Los goles que hace'), paso(r.n, 1, 40, String, cambia('n')), el('p', { class: 'chica' }, `En todos los torneos oficiales.${top26 ? ` ${top26.j.n} hizo ${top26.g} en 2026.` : ''}`)),
      el('section', {}, el('h2', { class: 'tit' }, 'Hasta dónde llega'), el('div', { class: 'mi-copas' }, COPAS.map(([k, n, l]) => lista(n, [['', 'Elegir'], ...l.map(([v, t]) => [String(v), t])], r[k] ?? '', (v) => { if (v === '') { r[k] = undefined; pinta(); } else cambia(k)(v); })))), pie);
  };
  const muestra = () => {
    const g = leer(K, null), v = loQueVa(), l = revisar(r, v), si = l.filter((x) => x.e === 'si').length, no = l.filter((x) => x.e === 'no').length, empezo = l.some((x) => x.e), j = D.J.find((x) => x.id === r.gol);
    poner(caja, el('div', { class: 'mi-tapa' }, j?.foto === 2 && el('span', { class: 'mi-crack', 'aria-hidden': 'true' }, el('img', { src: ruta(j), alt: '' })), el('div', {}, el('p', { class: 'vd-cursiva' }, 'Mi pronóstico'), el('p', { class: 'mi-gigante tit' }, empezo ? `${si} de ${l.length}` : String(ANIO)), el('p', {}, empezo ? `${si === 1 ? 'acierto' : 'aciertos'}${no ? `, ${plural(no, 'errado', 'errados')}` : ''} y ${l.length - si - no} en juego` : 'Cuando arranque el año, acá vas a ver en qué venís acertando.'), compartirBoton('Compartir mi 2027', imagen(empezo ? `${si} de ${l.length}` : null), 'mi-2027', { texto: `Mi 2027 con Lanús. Armá el tuyo: ${SITIO_WEB}/mi2027/` }))),
      el('ul', { class: `mi-lista ${empezo ? '' : 'sin'}` }, l.map((x) => el('li', { class: x.e ? `mi-${x.e}` : '' }, el('div', {}, el('span', {}, x.n), el('b', { class: 'tit' }, x.v)), empezo && el('p', {}, x.e === 'si' ? el('strong', {}, 'Acertaste. ') : x.e === 'no' ? el('strong', {}, 'No fue. ') : null, x.t)))),
      el('div', { class: 'acciones' }, !c.ya && el('button', { type: 'button', class: 'boton claro', onclick: () => { arma(); raiz.scrollIntoView({ block: 'start' }); } }, 'Cambiar mis pronósticos'), el('a', { href: '#torneos27', class: 'boton claro' }, 'Ver las tablas')),
      el('p', { class: 'chica' }, `Guardado el ${dia(g?.f ?? hoyISO())}${g?.tarde ? ', con el año empezado' : ''}. Queda solo en este dispositivo: si borrás los datos del navegador, se pierde. Se actualiza con los partidos cargados en la página.`));
  };
  poner(raiz, cab('Mi 2027', 'Decí cómo le va a ir a Lanús y mirá durante el año en qué acertaste'), caja); if (guardado?.r && !faltan(guardado.r).length) muestra(); else arma();
  return 'Mi 2027';
}
