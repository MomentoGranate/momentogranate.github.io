// Calendario por mes: sirve para los partidos y, aparte, para las noticias.
import { el, poner, lista, mini, dia, plural, signo } from './util.js';
import { D, P, balance } from './datos.js';
import { estado, fila, nada, sec, enlace, cab } from './vistas.js';
import { fixture, proximo, cruceProximo, hoyISO } from './extras.js';
import { bajarIcs } from './tabla.js';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], dos = (n) => String(n).padStart(2, '0');
export const diaLargo = (f) => { const [a, m, d] = f.split('-').map(Number); return `${['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date(a, m - 1, d).getDay()]} ${d} de ${MESES[m - 1].toLowerCase()}`; };
// eventos: Map de fecha (AAAA-MM-DD) a lista de { chico: lo que se ve en el día, clase, texto, largo() }. años: los que se pueden elegir.
export function calendarioMes({ clave, eventos, anios, inicio, alPie, alReves }) {
  const e = estado(clave, { m: inicio, d: null }), caja = el('div', { class: 'calendario' }), hoy = hoyISO();
  const ir = (m) => { e.m = m; e.d = null; pintar(); }, mover = (n) => { const [a, m] = e.m.split('-').map(Number), t = a * 12 + m - 1 + n; ir(`${Math.floor(t / 12)}-${dos((t % 12) + 1)}`); };
  const pintar = () => {
    const [a, m] = e.m.split('-').map(Number), hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7, n = new Date(a, m, 0).getDate(), dias = Array.from({ length: n }, (_, i) => `${e.m}-${dos(i + 1)}`), min = Math.min(...anios), max = Math.max(...anios);
    const ver = (e.d ? [e.d] : alReves ? [...dias].reverse() : dias).filter((f) => eventos.has(f));
    poner(caja, el('div', { class: 'pasar' }, el('button', { type: 'button', 'aria-label': 'Mes anterior', disabled: e.m === `${min}-01`, onclick: () => mover(-1) }, '‹'), el('div', { 'aria-live': 'polite' }, el('b', { class: 'tit' }, `${MESES[m - 1]} ${a}`)), el('button', { type: 'button', 'aria-label': 'Mes siguiente', disabled: e.m === `${max}-12`, onclick: () => mover(1) }, '›')),
      el('div', { class: 'grilla' }, ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x) => el('span', { class: 'ds', 'aria-hidden': 'true' }, x)), Array.from({ length: hueco }, () => el('span')), dias.map((f, i) => { const l = eventos.get(f) ?? [], cl = `dia ${l[0]?.clase ?? ''} ${f === hoy ? 'hoy' : ''}`; return l.length ? el('button', { type: 'button', class: cl, 'aria-pressed': String(e.d === f), 'aria-label': `${diaLargo(f)}: ${l.map((x) => x.texto).join('. ')}`, onclick: () => { e.d = e.d === f ? null : f; pintar(); } }, el('span', {}, i + 1), l[0].chico()) : el('div', { class: cl }, el('span', {}, i + 1)); })),
      el('div', { class: 'filtros' }, lista('Mes', MESES.map((t, i) => [dos(i + 1), t]), dos(m), (v) => ir(`${a}-${v}`)), anios.length > 1 && lista('Año', [...anios].sort((x, y) => y - x).map((x) => [String(x), String(x)]), String(a), (v) => ir(`${v}-${dos(m)}`))),
      ver.length ? ver.map((f) => sec(diaLargo(f), eventos.get(f).map((x) => x.largo()))) : nada('No hay nada en este mes.'), alPie);
  };
  pintar(); return caja;
}

const cruce = (x) => (x.c === 'V' ? `${x.n} vs. Lanús` : `Lanús vs. ${x.n}`);
export const filaFixture = (x, sinTorneo) => { const b = x.R && balance(x.R.ps.filter((p) => p.T.oficial)); return el('li', {}, el('a', { href: `#previa/${x.k}`, class: 'hito' }, x.R ? mini(x.R) : el('span', { class: 'mini' }, x.n[0]), el('div', {}, el('div', { class: 'nom' }, cruce(x)), el('div', { class: 'sub' }, `${sinTorneo === true ? '' : `${x.t} · `}${x.i} · ${x.f ? dia(x.f) : 'fecha a confirmar'}${x.h ? `, ${x.h} h` : ''}`), el('div', { class: 'sub' }, b?.pj ? `Historial: ${b.g}G ${b.e}E ${b.p}P` : 'Nunca se enfrentaron')), el('div', { class: 'n' }, el('span', { 'aria-hidden': 'true' }, x.c), el('span', { class: 'oculto' }, { L: 'Local', V: 'Visitante', N: 'Neutral' }[x.c])))); };
const ics = () => bajarIcs('lanus-partidos.ics', fixture().filter((x) => x.f && x.f >= hoyISO()).map((x) => ({ f: x.f, h: x.h, id: `lanus-${x.t}-${x.i}`, t: cruce(x), s: `${x.t}, ${x.i}.${x.h ? '' : ' Es el domingo de la fecha: el día y la hora están a confirmar.'}` })));

export function temporadaActual(raiz) {
  const f = fixture(), e = estado('proximo', { v: 'lista' }), px = proximo(), cuerpo = el('div'), jugados = new Set(P.filter((p) => p.T.oficial).map((p) => p.f)), ev = new Map(), pon = (d, x) => ev.set(d, [...(ev.get(d) ?? []), x]);
  for (const p of P) if (p.f && p.T.oficial && p.jugado) pon(p.f, { clase: p.res, texto: `Lanús contra ${p.R.n}`, chico: () => mini(p.R), largo: () => el('ul', { class: 'lista' }, fila(p)) });
  for (const x of f) if (x.f && !jugados.has(x.f)) pon(x.f, { clase: 'viene', texto: cruce(x), chico: () => (x.R ? mini(x.R) : el('span', { class: 'mini' }, x.n[0])), largo: () => el('ul', { class: 'lista' }, filaFixture(x)) });
  for (const [d, h, copa, etapa, det] of D.cal27) if (copa !== 'Liga Profesional' || !ev.has(d)) pon(d, { clase: 'copa', texto: `${copa}, ${etapa}`, chico: () => el('i', { class: 'punto' }), largo: () => el('p', { class: 'cumple' }, el('b', {}, `${copa}: ${etapa}. `), [h && h !== d && `Hasta el ${dia(h)}.`, det && `${det}.`].filter(Boolean).join(' ')) });
  const vistas = {
    mes: () => calendarioMes({ clave: 'mesPartidos', eventos: ev, anios: [...new Set([...ev.keys()].map((d) => +d.slice(0, 4)))], inicio: (px?.f ?? hoyISO()).slice(0, 7), alPie: el('p', { class: 'chica' }, 'Podés ir para atrás hasta los primeros partidos de la historia. Verde ganó, gris empató, rojo perdió; el punto dorado marca fechas de copas.') }),
    lista: () => ['Torneo Apertura', 'Copa Argentina', 'Torneo Clausura'].map((t) => sec(t, el('ul', { class: 'lista' }, f.filter((x) => x.t === t).map((x) => filaFixture(x, true))))),
  };
  const pintar = () => poner(cuerpo, el('div', { class: 'grupo', role: 'group', 'aria-label': 'Ver' }, [['lista', 'Lista'], ['mes', 'Por mes']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === e.v), onclick: () => { e.v = v; pintar(); } }, t))), vistas[e.v]());
  poner(raiz, cab('Calendario', 'Todos los partidos de Lanús'), px && el('div', { class: 'afiche sin' }, el('span', { class: 'rotulo' }, 'El próximo'), cruceProximo(px)), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: ics }, 'Sumar a mi calendario'), enlace('#torneos27', 'Tablas y torneos', 'boton claro')), f.some((x) => x.f && !x.h) && el('p', { class: 'chica' }, 'L: de local. V: de visitante. Si no figura la hora, la fecha es la del domingo de esa jornada. La Sudamericana se sortea el 17/03/2027.'), cuerpo); pintar();
}
// Las notas de cada día. filtro: qué notas entran.
export const mesNoticias = (l, listar) => { const ev = new Map(), local = (f) => { const d = new Date(f); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`; }, g = new Map(); for (const n of l) { const d = local(n.f); g.set(d, [...(g.get(d) ?? []), n]); }
  for (const [d, ns] of g) ev.set(d, [{ clase: 'viene', texto: plural(ns.length, 'nota', 'notas'), chico: () => el('b', { class: 'cant' }, ns.length), largo: () => listar(ns) }]);
  return calendarioMes({ clave: 'mesNoticias', alReves: true, eventos: ev, anios: [...new Set([+hoyISO().slice(0, 4), ...[...g.keys()].map((d) => +d.slice(0, 4))])], inicio: ([...g.keys()].sort().at(-1) ?? hoyISO()).slice(0, 7) }); };
