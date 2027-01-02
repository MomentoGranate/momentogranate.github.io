// La hoja que se abre al tocar un jugador en la formación de un partido: todo lo que hizo en ese partido. En vivo se pone al día sola.
import { el, poner, dec, miles, imagen } from './util.js';
import { D, P } from './datos.js';
import { sumaDe } from './detalle.js';
import { enVivo, alCambiar, minuto } from './ahora.js';

// [qué, valor, de cuántos]. Con "de cuántos" se dibuja la barra.
const GRUPOS = [
  ['En el arco', (v) => [['Atajadas', v.atajadas], ['Goles evitados', v.goles_evitados, null, 2]], true],
  ['Ataque', (v) => [['Remates al arco', v.al_arco, v.remates], ['Goles esperados', v.xg, null, 2], ['Gambetas que salieron', v.regates_bien, v.regates], ['Pases clave', v.pases_clave], ['Faltas recibidas', v.faltas_recibidas], ['Offsides', v.offsides]]],
  ['Con la pelota', (v) => [['Toques', v.toques], ['Pases bien', v.pases_bien, v.pases], ['Pases largos bien', v.largos_bien, v.largos], ['Centros bien', v.centros_bien, v.centros], ['Pelotas perdidas', v.perdidas]]],
  ['Defensa', (v) => [['Duelos ganados', v.duelos_ganados, v.duelos], ['Duelos aéreos ganados', v.aereos_ganados, v.aereos], ['Quites', v.quites], ['Intercepciones', v.intercepciones], ['Despejes', v.despejes], ['Remates que tapó', v.tiros_tapados], ['Lo gambetearon', v.gambeteado], ['Faltas', v.faltas]]],
];
const sabe = (x) => x !== null && x !== undefined;
const renglon = ([t, x, de, d]) => {
  if (!sabe(x) || (sabe(de) && !de)) return null;
  return el('li', {}, el('span', {}, t), el('b', {}, d ? dec(x, d) : miles(x), sabe(de) && el('small', {}, ` de ${miles(de)}`)), sabe(de) && el('i', { class: 'parte', 'aria-hidden': 'true' }, el('i', { estilo: { width: `${Math.min(100, (100 * x) / de)}%` } })));
};
export function verJugador(id, quien) {
  const d = el('dialog', { class: 'fo-hoja en-part', 'aria-label': 'Lo que hizo en el partido' }), fuera = () => d.close();
  const pintar = () => {
    const v = enVivo(), p = P.find((x) => x.id === id) ?? (v?.id === id ? v : null), a = p?.ap.find((x) => x[0] === quien); if (!a) return;
    const j = typeof quien === 'number' ? D.J[quien] : { n: quien, foto: 0, k: 'j' }, s = typeof quien === 'number' ? sumaDe(j, [[p, a]]) : { n: 0, v: {} };
    const g = p.goles.filter((x) => x[0] === 0 && x[2] === quien && !x[4]).length, as = typeof quien === 'number' && quien > 0 || typeof quien === 'string' ? p.goles.filter((x) => x[0] === 0 && x[5] === quien).length : 0, t = p.tarj.filter((x) => x[0] === 0 && x[1] === quien);
    const entra = a[1] === 1 && (a[3] ? `Entró a los ${a[3]}'` : 'Entró desde el banco'), sale = a[4] && `salió a los ${a[4]}'`, pos = D.pos[a[7]], arq = j.arquero || pos === 'Arquero', gr = arq && a[1] === 0 && !a[4] && sabe(p.gr) ? p.gr : null;
    const num = (n, q, c) => el('div', { class: c }, el('b', {}, n), el('span', {}, q)), grupos = s.n ? GRUPOS.filter((x) => !x[2] || arq).sort((x, y) => (arq ? !!y[2] - !!x[2] : 0)).map(([q, f]) => [q, f(s.v).map(renglon).filter(Boolean)]).filter((x) => x[1].length) : [], y = d.scrollTop;
    poner(d, el('div', { class: 'ep-cab' }, el('button', { type: 'button', class: 'ep-x', 'aria-label': 'Cerrar', onclick: fuera }, '×'), j.foto ? imagen(j, 'ep-foto') : null,
        el('div', {}, el('p', {}, [a[5] && `N.º ${a[5]}`, pos && pos[0] + pos.slice(1).toLowerCase(), a[6] && 'Capitán'].filter(Boolean).join(', ')), el('h2', { class: 'tit' }, j.n), el('p', {}, a[1] === 2 ? 'No entró' : [entra || 'Titular', sale].filter(Boolean).join(', ')), p.vivo && el('p', { class: 'ep-min' }, minuto(p.vivo)))),
      a[1] !== 2 && el('div', { class: 'ep-num' }, sabe(s.v.puntaje) && num(dec(s.v.puntaje, 1), 'puntaje', 'ep-pun'), sabe(a[2]) && num(`${a[2]}'`, 'en cancha'), gr !== null ? num(gr, gr === 1 ? 'gol recibido' : 'goles recibidos') : num(g, g === 1 ? 'gol' : 'goles'), num(as, as === 1 ? 'asistencia' : 'asistencias')),
      t.length > 0 && el('p', { class: 'ep-tarj' }, t.map((x) => el('span', {}, el('i', { class: x[2] ? 'roja' : 'amarilla' }), `${x[2] ? 'Roja' : 'Amarilla'}${x[3] ? ` a los ${x[3]}'` : ''}`))),
      grupos.map(([q, l]) => el('section', {}, el('h3', {}, q), el('ul', { class: 'ep-l' }, l))),
      a[1] !== 2 && !grupos.length && el('p', { class: 'chica' }, p.vivo ? 'Sus estadísticas aparecen en unos minutos.' : 'De este partido no hay más estadísticas por jugador. Están desde 2026.'),
      j.id && el('a', { class: 'boton', href: `#j/${j.id}`, onclick: fuera }, 'Ver su ficha completa'), grupos.length > 0 && el('p', { class: 'chica' }, p.vivo || D.vivos?.[p.id] ? 'Datos en vivo de BSD.' : 'Según Sofascore.'));
    d.scrollTop = y;
  };
  d.addEventListener('click', (e) => { if (e.target === d) fuera(); }); addEventListener('hashchange', fuera, { once: true }); d.addEventListener('close', () => { removeEventListener('hashchange', fuera); d.remove(); });
  document.body.append(d); pintar(); d.showModal(); d.querySelector('.ep-x').focus({ preventScroll: true }); alCambiar(d, pintar);
}
