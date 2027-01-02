// Las estadísticas de cada jugador en cada partido: todos los de un partido, y todos los partidos de uno.
import { plegar, loHizo, totales } from './piezas.js';
import { el, poner, dec, dia, lista, botones, mini, plural } from './util.js';
import { D, C, FAMILIAS, agrupar, balance } from './datos.js';
import { sec, nada, estado, chip, marcador, barra, mas } from './vistas.js';
import { QUE, sumaDe, hayDetalle, columnasDe, pieDetalle, elegirQue } from './detalle.js';
import { tablaAncha, bajar, aCsv } from './tabla.js';

// Lo que hizo un jugador (a: su aparición) en un partido. null: el dato no está.
export function hoja(p, a) {
  const i = a[0], q = (f) => p.goles.filter(f).length, t = p.tarj.filter((x) => x[0] === 0 && x[1] === i);
  return { p, a, det: sumaDe(D.J[i], [[p, a]]), min: a[2], tit: a[1] === 0, g: q((g) => g[0] === 0 && g[2] === i && !g[4]), as: q((g) => g[0] === 0 && g[5] === i && i > 0), ta: t.filter((x) => !x[2]).length, tr: t.filter((x) => x[2]).length };
}
const col = (k, t, n, f, inv) => ({ k, t, n, v: (x) => x[k], f, inv });
const COLS = [col('min', 'MIN', 'Minutos'), col('g', 'G', 'Goles'), col('as', 'A', 'Asistencias'), col('ta', 'TA', 'Amarillas'), col('tr', 'TR', 'Rojas')];
const conDatos = (l) => COLS.filter((c) => l.some((x) => c.v(x) !== null));
const siglas = (cols) => el('p', { class: 'chica' }, cols.map((c) => `${c.t}: ${c.n.toLowerCase()}`).join('. '), '. Un guion marca que el dato no está. Tocá un título para ordenar.');

export function jugadoresDe(p) {
  const l = p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => hoja(p, a)); if (!l.length) return null;
  const e = estado('hoja', { que: 'base' }), n = (x) => D.J[x.a[0]], hay = hayDetalle([p]), caja = el('div');
  const pintar = () => { const que = hay ? e.que : 'base', cols = que === 'base' ? conDatos(l) : [COLS[0], ...columnasDe(que, (x) => x.det)], ve = que === 'arco' ? l.filter((x) => n(x).arquero) : l; poner(caja, hay && botones('Datos', QUE, que, (v) => { e.que = v; delete e.ord; pintar(); }), tablaAncha({ cols, filas: ve, e, grupos: (o) => [['Titulares', o.filter((x) => x.tit)], ['Ingresaron', o.filter((x) => !x.tit)]].filter((g) => g[1].length), nombre: (x) => el('a', { href: `#j/${n(x).id}` }, el('span', { class: 'nro dorsal' }, x.a[5]), mini(n(x)), el('span', {}, n(x).n)) }), siglas(cols), que !== 'base' && el('p', { class: 'chica' }, p.vivo || D.vivos?.[p.id] ? 'Datos en vivo de BSD.' : 'Según Sofascore.')); };
  pintar(); return sec('Jugador por jugador', caja);
}

// La fecha va a la izquierda, junto al escudo. El año, solo cuando la lista junta varios.
const fecha = (p, anio) => { const [d, m, a] = dia(p.f).split('/'); return el('time', { datetime: p.f, class: 'cuando-j' }, `${d}/${m}`, anio && el('small', {}, a)); };
const rival = (p) => `${p.cond === 'V' ? 'en ' : ''}${p.R.n}`;
const renglon = ({ p, a, tit, min }, anio) => el('li', {}, el('a', { href: `#p/${p.id}`, class: 'jugado' }, fecha(p, anio), mini(p.R), el('div', {}, el('div', { class: 'nom' }, rival(p).split(' (').map((x, i) => (i ? el('small', {}, ` (${x}`) : x))), el('div', { class: 'sub' }, [tit ? 'Titular' : 'Ingresó', min !== null && `${min}'`, p.T.n.replace(/^Torneo /, '')].filter(Boolean).join(' · '))), loHizo(p, a), el('span', { class: `tanteo ${p.res}` }, el('b', { class: p.gl === null || p.gr === null ? 'nota' : null }, marcador(p)), el('small', {}, { G: 'Ganó', E: 'Empató', P: 'Perdió' }[p.res]))));
const ORDEN = { nuevo: (x, y) => y.p.i - x.p.i, viejo: (x, y) => x.p.i - y.p.i, g: (x, y) => y.g - x.g || y.p.i - x.p.i, as: (x, y) => y.as - x.as || y.p.i - x.p.i, min: (x, y) => (y.min ?? -1) - (x.min ?? -1) || y.p.i - x.p.i };
const HIZO = { g: (x) => x.g, as: (x) => x.as, tj: (x) => x.ta + x.tr, cap: (x) => x.a[6] };

// Todos los partidos de un jugador. per: con qué período abre; sin eso, el último año que jugó.
export function partidoAPartido(j, per) {
  const jugo = j.ap.filter(([, a]) => a[1] !== 2), ofi = jugo.filter(([p]) => p.T.oficial), hayNo = ofi.length < jugo.length, anios = [...new Set(jugo.map(([p]) => p.anio))].reverse(); if (!anios.length) return nada('No hay partidos cargados.');
  const e = estado(`pap-${per ?? ''}${j.id}`, { per: per ?? String((ofi.at(-1) ?? jugo.at(-1))[0].anio), comp: ofi.length ? '' : 'no', cond: '', riv: '', que: 'base', hizo: '', orden: 'nuevo' }), caja = el('div'), pone = (k) => (v) => { e[k] = v; e.n = 40; delete e.ord; pintar(); };
  const rivales = [...agrupar(jugo, ([p]) => p.R)].sort((a, b) => a[0].n.localeCompare(b[0].n, 'es')), comps = FAMILIAS.filter(([k]) => ofi.some(([p]) => p.T.fam === k)); e.n ??= 40;
  const pintar = () => {
    const l = (e.comp === 'no' ? jugo.filter(([p]) => !p.T.oficial) : ofi).filter(([p]) => (e.per === 'todo' || p.anio === +e.per) && (['', 'no'].includes(e.comp) || p.T.fam === e.comp) && (!e.cond || p.cond === e.cond) && (!e.riv || p.R.id === e.riv)).map(([p, a]) => hoja(p, a)).filter((x) => !e.hizo || HIZO[e.hizo](x)).sort(ORDEN[e.orden]);
    const hay = hayDetalle(l.map((x) => x.p)), que = hay ? e.que : 'base', datos = que === 'base' ? conDatos(l) : [COLS[0], ...columnasDe(que, (x) => x.det)], b = balance(l.map((x) => x.p)), varios = e.per === 'todo';
    const s = []; for (const [k, c] of [['g', 'g'], ['as', 'a'], ['ta', 'ta'], ['tr', 'tr']]) s[C[c]] = l.reduce((n, x) => n + x[k], 0); const ceros = j.arquero && l.filter((x) => x.tit && x.p.gr === 0).length;
    poner(caja, plegar(lista('Período', [['todo', 'Todo en Lanús'], ...anios.map((a) => [String(a), String(a)])], e.per, pone('per')), lista('Rival', [['', 'Todos'], ...rivales.map(([r, q]) => [r.id, `${r.n} (${q.length})`])], e.riv, pone('riv')),
      (comps.length > 1 || hayNo) && lista('Competencia', [...(ofi.length ? [['', 'Todas las oficiales'], ...comps] : []), ...(hayNo ? [['no', 'Amistosos y no oficiales']] : [])], e.comp, pone('comp')), lista('Cancha', [['', 'Todas'], ['L', 'De local'], ['V', 'De visitante'], ['N', 'Neutral']], e.cond, pone('cond')),
      lista('Mostrar', [['', 'Todos'], ['g', 'Con gol'], ['as', 'Con asistencia'], ['tj', 'Con tarjeta'], ...(jugo.some(([, a]) => a[6]) ? [['cap', 'Como capitán']] : [])], e.hizo, pone('hizo')), hay && elegirQue(e, pone('que')), que === 'base' && lista('Ordenar', [['nuevo', 'Más nuevo'], ['viejo', 'Más viejo'], ['g', 'Más goles'], ['as', 'Más asistencias'], ['min', 'Más minutos']], e.orden, pone('orden'))),
      !l.length ? nada('No jugó partidos con esos filtros.') : [
        el('div', { class: 'suma-j' }, el('b', {}, plural(l.length, 'partido', 'partidos')), totales(s), ceros > 0 && el('span', {}, plural(ceros, 'valla invicta', 'vallas invictas'))), barra(b),
        que === 'base' ? [el('ul', { class: 'lista jugados' }, l.slice(0, e.n).map((x) => renglon(x, varios))), mas(l.length - e.n, () => { e.n += 60; pintar(); })]
          : [tablaAncha({ cols: datos, filas: l, e, natural: true, titulo: 'Partido', nombre: (x) => el('a', { href: `#p/${x.p.id}`, class: 'contra' }, fecha(x.p, varios), mini(x.p.R), el('span', {}, rival(x.p), el('small', {}, chip(x.p.res), ` ${marcador(x.p)}`))) }), siglas(datos), el('p', { class: 'chica' }, pieDetalle())],
        el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`${j.id}-${e.per}.csv`, aCsv(datos, l, (x) => `${x.p.f} ${x.p.R.n} ${marcador(x.p)}`)) }, 'Bajar para Excel')]);
  };
  pintar(); return caja;
}

// La racha: sus últimos diez partidos, del más nuevo al más viejo, con minutos, lo que hizo y el puntaje.
export function rachaDe(j) {
  const l = j.ap.filter(([p, a]) => p.T.oficial && a[1] !== 2).slice(-10).reverse(); if (l.length < 3) return null;
  const puntos = l.map((x) => sumaDe(j, [x]).v.puntaje), con = puntos.filter((x) => x);
  return sec(`Sus últimos ${l.length}`, el('div', { class: 'ultimos racha', tabindex: '0', role: 'region', 'aria-label': 'Sus últimos partidos' }, l.map(([p, a], i) => el('a', { href: `#p/${p.id}`, 'aria-label': `${rival(p)}, ${marcador(p)}, ${dia(p.f)}` }, el('small', {}, dia(p.f).slice(0, 5)), mini(p.R), el('b', { class: p.res }, marcador(p)), el('small', {}, a[2] ? `${a[2]}'` : a[1] === 0 ? 'Titular' : 'Ingresó'), puntos[i] && el('span', { class: 'puntaje' }, dec(puntos[i], 1)), loHizo(p, a)))),
    con.length > 0 && el('p', { class: 'chica' }, `Puntaje promedio: ${dec(con.reduce((x, y) => x + y, 0) / con.length, 1)}, según Sofascore.`));
}
