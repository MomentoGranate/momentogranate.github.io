// La semana del partido: desde seis días antes, el inicio abre con la previa. El día del partido sigue diapartido.js.
import { el, plural, dia, miles } from './util.js';
import { D, balance, jugadoresEn, oficiales } from './datos.js';
import { sec, enlace, ultimos, deJug, luego } from './vistas.js';
import { proximo, frases, sumaOtros, hoyISO } from './extras.js';
import { enfrentados, disponibles, verDisponibles } from './diapartido.js';
import { frasesDe } from './portadas.js';
import { comoLlega } from './temporada27.js';
import { loQueCobra } from './momentos.js';
import { elProximo } from './ahora.js';

export const DIAS = 6;
export const esSemana = (x) => !!x?.f && (Date.parse(x.f) - Date.parse(hoyISO())) / 864e5 <= DIAS;
// El último equipo del rival, línea por línea, como se lee en una previa.
export function suEquipo(R) {
  const o = elProximo(R)?.once; if (!o) return null; const [esq, l, f, otro] = o, lin = [1, ...String(esq).split('-').map(Number)]; if (l.length !== 11 || lin.reduce((a, b) => a + b, 0) !== 11) return null;
  let i = 0; const t = lin.map((n) => l.slice(i, (i += n)).map((x) => x[1]).join(', ')).join('; ');
  return sec(`El último equipo de ${R.n}`, el('p', {}, `${t}.`), el('p', { class: 'chica' }, `Formó ${esq} contra ${elProximo(R).ult[0] && D.c27.find((c) => c[0] === elProximo(R).ult[0][2])?.[1] || otro}, el ${dia(f)}. Puede cambiar por el mercado, las lesiones y las suspensiones.`));
}
// El árbitro: su historial con Lanús o, si nunca lo dirigió, solo el nombre.
export function suArbitro(x) {
  const n = x.A?.n ?? elProximo(x.R)?.arb; if (!n) return null; const ps = x.A ? x.A.ps.filter((p) => p.T.oficial) : [], b = balance(ps);
  return sec(`El árbitro: ${n}`, ps.length ? [el('p', {}, `Dirigió a Lanús ${plural(b.pj, 'vez', 'veces')}: ${plural(b.g, 'triunfo', 'triunfos')}, ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')}.`), loQueCobra(ps), enlace(`#a/${x.A.id}`, 'Ver su ficha', 'ver')] : el('p', {}, 'Todavía no dirigió a Lanús en un partido oficial.'));
}
export function laSemana() {
  const x = proximo(); if (!esSemana(x)) return null; const R = x.R;
  return luego(() => {
    const ps = R ? R.ps.filter((p) => p.T.oficial) : [], act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j)), js = jugadoresEn(ps).filter((y) => act.has(y.j.i) && y.g);
    return [el('div', { class: 'semana-t' }, el('h2', { class: 'tit' }, `La previa con ${x.n}`), el('p', {}, x.h ? `${new Date(`${x.f}T12:00`).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${x.h} h` : 'Se juega esta semana. Día y hora a confirmar.')),
      ps.length > 0 && enfrentados(R, x.n, ps, balance(ps), x.c),
      el('div', { class: 'dos' }, el('div', {}, sec('Cómo llega Lanús', ultimos(oficiales()))), el('div', {}, comoLlega(R))),
      R && sec('Para contar', frasesDe(frases(R, x.c).slice(2, 7))),
      js.length > 0 && sec(`Le hicieron goles a ${x.n}`, deJug(js, 'g', 'goles', 5)),
      sumaOtros(R, x.n, true), suEquipo(R), suArbitro(x), disponibles().hay && verDisponibles().slice(0, 2),
      el('div', { class: 'acciones' }, enlace(`#previa/${x.k}`, 'La previa completa', 'boton'), ps.length > 0 && enlace(`#r/${R.id}`, `Los ${miles(ps.length)} partidos`, 'boton claro'))];
  }, 'alto');
}
