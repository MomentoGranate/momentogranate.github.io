// Lo que hizo cada jugador en cada partido, más allá de goles y minutos: remates, pases, quites, duelos y puntaje. Según Sofascore, desde 2026.
import { el, dec, miles, lista, plural } from './util.js';
import { D, P } from './datos.js';
import { sec, dato } from './vistas.js';

let i = null, de = null;
const k = (n) => { if (de !== D) { de = D; i = Object.fromEntries((D.ejCampos ?? []).map((c, x) => [c, x])); } return i[n]; };
// Suma los partidos de una lista de [partido, aparición]. Un campo sin datos en ninguno queda en null.
export function sumaDe(j, ap) {
  const s = { n: 0, min: 0, v: {} }; let pun = 0, con = 0;
  for (const [p, a] of ap) {
    const f = a[1] !== 2 && D.ej?.[p.id]?.[j.i]; if (!f) continue; s.n++; s.min += a[2] ?? 0;
    for (const c of D.ejCampos) { const x = f[k(c)]; if (x === null) continue; if (c === 'puntaje') { pun += x; con++; } else s.v[c] = (s.v[c] ?? 0) + x; }
  }
  s.v.puntaje = con ? pun / con : null; return s;
}
export const hayDetalle = (ps) => ps.some((p) => D.ej?.[p.id]);

const d1 = (v) => dec(v, 1), d2 = (v) => dec(v, 2), pct = (v) => `${dec(v, 0)}%`;
const Q = {
  puntaje: ['PUN', 'Puntaje', (v) => v.puntaje, d1],
  remates: ['REM', 'Remates', (v) => v.remates], al_arco: ['ARCO', 'Remates al arco', (v) => v.al_arco], xg: ['xG', 'Goles esperados', (v) => v.xg, d2],
  regates: ['GAM', 'Gambetas que salieron', (v) => v.regates_bien], intentos: ['GAM INT', 'Gambetas intentadas', (v) => v.regates], clave: ['PC', 'Pases clave: los que dejaron a un compañero para rematar', (v) => v.pases_clave], frec: ['FR', 'Faltas recibidas', (v) => v.faltas_recibidas], off: ['OFF', 'Offsides', (v) => v.offsides, null, true],
  toques: ['TOQ', 'Toques', (v) => v.toques], pases: ['PAS', 'Pases', (v) => v.pases], ppas: ['%PAS', 'Porcentaje de pases bien', (v) => v.pases ? (100 * v.pases_bien) / v.pases : null, pct, false, true],
  centros: ['CEN', 'Centros', (v) => v.centros], cbien: ['CEN B', 'Centros bien', (v) => v.centros_bien], largos: ['LAR', 'Pases largos', (v) => v.largos], lbien: ['LAR B', 'Pases largos bien', (v) => v.largos_bien], perdidas: ['PÉR', 'Pelotas perdidas', (v) => v.perdidas, null, true],
  quites: ['QUI', 'Quites', (v) => v.quites], inter: ['INT', 'Intercepciones', (v) => v.intercepciones], despejes: ['DES', 'Despejes', (v) => v.despejes], tapados: ['TAP', 'Remates que tapó', (v) => v.tiros_tapados], duelos: ['DUE', 'Duelos', (v) => v.duelos], pdue: ['%DUE', 'Porcentaje de duelos ganados', (v) => v.duelos ? (100 * v.duelos_ganados) / v.duelos : null, pct, false, true], paer: ['%AÉR', 'Porcentaje de duelos aéreos ganados', (v) => v.aereos ? (100 * v.aereos_ganados) / v.aereos : null, pct, false, true], gambeteado: ['LO PAS', 'Veces que lo gambetearon', (v) => v.gambeteado, null, true], faltas: ['FAL', 'Faltas cometidas', (v) => v.faltas, null, true],
  atajadas: ['ATA', 'Atajadas', (v) => v.atajadas], evitados: ['G EVI', 'Goles evitados: los que se esperaban menos los que recibió', (v) => v.goles_evitados, d2],
};
const VISTAS = { ataque: ['puntaje', 'remates', 'al_arco', 'xg', 'clave', 'regates', 'intentos', 'frec', 'off'], pases: ['puntaje', 'toques', 'pases', 'ppas', 'clave', 'centros', 'cbien', 'largos', 'lbien', 'perdidas'], defensa: ['puntaje', 'quites', 'inter', 'despejes', 'tapados', 'duelos', 'pdue', 'paer', 'gambeteado', 'faltas'], arco: ['puntaje', 'atajadas', 'evitados', 'ppas', 'largos', 'lbien', 'despejes'] };
export const QUE = [['base', 'General'], ['ataque', 'Ataque'], ['pases', 'Pases'], ['defensa', 'Defensa'], ['arco', 'Arquero']];
export const elegirQue = (e, pone) => lista('Datos', QUE, e.que, pone);
// da: de la fila a su suma. modo: total, pj (por partido) o 90 (cada 90 minutos).
export const columnasDe = (que, da, modo = 'total') => VISTAS[que].map((c) => {
  const [t, n, v, f, inv, fijo] = Q[c], solo = fijo || c === 'puntaje';
  return { k: `x-${c}`, t, n, inv, v: (x) => { const s = da(x), y = s?.n ? v(s.v) ?? null : null; if (y === null || solo || modo === 'total') return y; if (modo === 'pj') return y / s.n; return s.min ? (y / s.min) * 90 : null; }, f: f ?? (modo === 'total' ? miles : d1) };
});
export const pieDetalle = () => { const ps = P.filter((p) => D.ej?.[p.id]); return `Según Sofascore, en ${plural(ps.length, 'partido', 'partidos')} desde el ${ps[0]?.f.split('-').reverse().join('/')}. Antes de esa fecha no hay. Los goles esperados y evitados no están en todos los partidos.`; };

// En la ficha del jugador: sus promedios del período.
export function detalleDe(j, va) {
  const s = sumaDe(j, j.ap.filter(([p]) => va(p))), v = s.v; if (!s.n) return null;
  const q = (n) => v[n] !== undefined && v[n] !== null ? `${d1((v[n] / s.min) * 90)}` : null, de = (b, t) => v[t] ? `${dec((100 * v[b]) / v[t], 0)}% (${miles(v[b])} de ${miles(v[t])})` : null;
  return sec('Cómo juega', el('dl', { class: 'datos' }, dato('Puntaje promedio', v.puntaje && d2(v.puntaje)), j.arquero && dato('Atajadas', v.atajadas && miles(v.atajadas)), j.arquero && v.goles_evitados !== undefined && dato('Goles evitados', d2(v.goles_evitados)),
    !j.arquero && [dato('Remates', q('remates')), dato('Al arco', de('al_arco', 'remates')), dato('Goles esperados', v.xg && d2(v.xg)), dato('Gambetas que salieron', de('regates_bien', 'regates'))], dato('Pases bien', de('pases_bien', 'pases')), !j.arquero && [dato('Pases clave', q('pases_clave')), dato('Centros bien', de('centros_bien', 'centros')), dato('Quites', q('quites')), dato('Intercepciones', q('intercepciones')), dato('Duelos ganados', de('duelos_ganados', 'duelos')), dato('Duelos aéreos ganados', de('aereos_ganados', 'aereos')), dato('Faltas', q('faltas')), dato('Faltas recibidas', q('faltas_recibidas'))]),
  el('p', { class: 'chica' }, `${j.arquero ? '' : 'Remates, pases clave, quites, intercepciones y faltas: cada 90 minutos. '}Los goles ${j.arquero ? 'evitados' : 'esperados'} no están en todos los partidos. ${plural(s.n, 'partido', 'partidos')}, según Sofascore.`));
}
