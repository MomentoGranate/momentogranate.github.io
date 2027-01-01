// Historias granates: relatos cortos para pasar con el dedo. Los números salen de la base cada vez que se abren.
// Mientras el usuario no las apruebe se ven solo en los dispositivos del equipo: ver historiasVisibles en app/util.js.
// Una historia nueva es una más en HISTORIAS: { k, t, s, tapa, hojas }. Una hoja: { j (foto de jugador), c (camiseta), esc (foto de la cancha), R (rival), g (lo grande), t (texto), p (partido), h (enlace), q (texto del enlace) }.
import { el, poner, plural, quieto, imagen, escudoLanus } from './util.js';
import { D, P, C, balance, jugadoresEn, golesDe, oficiales } from './datos.js';
import { cab, equipos, marcador } from './vistas.js';
import { delPartido } from './goles.js';
import { cuadroVideo } from './extras.js';
import { escudoDe } from './portadas.js';
import { leer, guardar } from './mesa.js';
import { compartirEnlace, SITIO_WEB } from './enlaces.js';

const K = 'mg-historias';
const T = (id) => { const t = D.T.find((x) => x.id === id); if (!t) throw new Error(`Falta el torneo ${id}`); return t; }, J = (id) => { const j = D.J.find((x) => x.id === id); if (!j) throw new Error(`Falta ${id}`); return j; }, Pa = (id) => { const p = P.find((x) => x.id === id); if (!p) throw new Error(`Falta el partido ${id}`); return p; };
const goles = (ps, id) => { const i = J(id).i; return ps.reduce((s, p) => s + golesDe(p, i), 0); };
const camino = (t) => { const b = balance(t.ps); return `${plural(b.pj, 'partido', 'partidos')}: ${[[b.g, 'ganado'], [b.e, 'empatado'], [b.p, 'perdido']].filter((x) => x[0]).map(([n, q]) => plural(n, q, `${q}s`)).join(', ').replace(/, ([^,]*)$/, ' y $1')}. ${b.gf} goles a favor y ${b.gc} en contra.`; };

export const HISTORIAS = [
  { k: 'apertura-2007', t: 'El primero en Primera', s: 'Apertura 2007', tapa: 'diego-valeri', hojas: () => { const t = T('torneo-apertura-2007'); return [
    { c: 'titular-jugador-2007', esc: 'estadio', g: '2007', t: 'Lanús llegó al Apertura con 92 años de vida y sin haber ganado nunca un torneo de liga de Primera.' },
    { R: 'independiente', g: '3-5', t: 'El arranque no avisó nada: en la primera fecha perdió en Avellaneda con Independiente.', p: '2007-08-04-independiente' },
    { R: 'banfield', g: '2-1', t: 'En la quinta ganó el clásico en la cancha de Banfield, con dos goles de José Sand.', p: '2007-08-28-banfield' },
    { j: 'jose-sand', g: goles(t.ps, 'jose-sand'), t: 'goles hizo Sand en el torneo. Diego Valeri sumó otros ' + goles(t.ps, 'diego-valeri') + '.', h: '#j/jose-sand', q: 'La ficha de Sand' },
    { R: 'gimnasia-y-esgrima-la-plata', g: '4-0', t: 'Cuatro días antes del final goleó a Gimnasia de La Plata en la Fortaleza.', p: '2007-11-28-gimnasia-y-esgrima-la-plata' },
    { R: 'boca-juniors', g: '1-1', t: 'El 2 de diciembre, en la Bombonera, Sand hizo el gol y Palermo empató. Con ese punto alcanzó: Lanús campeón.', p: '2007-12-02-boca-juniors' },
    { esc: 'color', g: 'Campeón', t: `El equipo de Ramón Cabrero jugó ${camino(t)}`, h: `#t/${t.id}`, q: 'Toda la campaña' }]; } },
  { k: 'conmebol-1996', t: 'La primera copa internacional', s: 'Conmebol 1996', tapa: 'ariel-miguel-ibagaza', hojas: () => { const t = T('copa-conmebol-1996'); return [
    { c: 'titular-jugador-1996', esc: 'estadio', g: '1996', t: 'El equipo de Héctor Cúper salió a jugar la Copa Conmebol. Empezó perdiendo 1-0 con Bolívar, de visitante.', p: '1996-09-11-bolivar' },
    { R: 'bolivar', g: '4-1', t: 'En la vuelta, los bolivianos hicieron el primero a los 3 minutos. Lanús lo dio vuelta con cuatro goles.', p: '1996-09-18-bolivar' },
    { R: 'guarani', g: '8-2', t: 'Ese fue el global con Guaraní: 2-0 afuera y 6-2 en casa.', p: '1996-10-23-guarani' },
    { R: 'rosario-central', g: '6-1', t: 'Y ese, el de la semifinal con Rosario Central: ganó los dos partidos.', p: '1996-11-13-rosario-central' },
    { j: 'ariel-miguel-ibagaza', g: '2-0', t: 'En la ida de la final, ante Independiente Santa Fe, marcaron Mena, de penal, e Ibagaza.', p: '1996-11-20-independiente-de-santa-fe' },
    { R: 'independiente-de-santa-fe', g: '0-1', t: 'El 4 de diciembre, en Bogotá, le hicieron un gol de penal a los 4 minutos. Aguantó todo el partido.', p: '1996-12-04-independiente-de-santa-fe' },
    { esc: 'color', g: 'Campeón', t: `La primera copa internacional de Lanús. ${camino(t)}`, h: `#t/${t.id}`, q: 'Toda la campaña' }]; } },
  { k: 'sudamericana-2013', t: 'Una copa sin perder en casa', s: 'Sudamericana 2013', tapa: 'carlos-izquierdoz', hojas: () => { const t = T('copa-sudamericana-2013'); return [
    { c: 'titular-jugador-2013', esc: 'estadio', g: '2013', t: 'Con Guillermo Barros Schelotto de técnico, Lanús arrancó la Sudamericana contra Racing y le ganó los dos partidos.', p: '2013-08-28-racing-club' },
    { R: 'universidad-de-chile', g: '4-0', t: 'A Universidad de Chile la liquidó en la ida: Silva, dos de Melano y Lautaro Acosta.', p: '2013-09-18-universidad-de-chile' },
    { R: 'river-plate', g: '3-1', t: 'Empató con River en la Fortaleza y lo fue a ganar al Monumental.', p: '2013-11-06-river-plate' },
    { R: 'libertad', g: '4-2', t: 'El global de la semifinal con Libertad: dos veces 2-1.', p: '2013-11-28-libertad' },
    { R: 'ponte-preta', g: '1-1', t: 'En Brasil, Goltz puso en ventaja a Lanús y Ponte Preta empató sobre el final. Todo quedó para la Fortaleza.', p: '2013-12-04-ponte-preta' },
    { c: 'titular-jugador-2013', esc: 'platea', g: '2-0', t: 'El 11 de diciembre, Ayala a los 25 y Blanco a los 45. Todo en el primer tiempo.', p: '2013-12-11-ponte-preta' },
    { esc: 'color', g: 'Campeón', t: `${camino(t)} De local no perdió ninguno.`, h: `#t/${t.id}`, q: 'Toda la campaña' }]; } },
  { k: 'tres-en-nueve-meses', t: 'Tres títulos en nueve meses', s: '2016 y 2017', tapa: 'lautaro-acosta', hojas: () => { const t = T('torneo-transicion-2016'); return [
    { c: 'titular-jugador-2016', esc: 'estadio', g: '2016', t: 'El Lanús de Jorge Almirón ganó tres títulos entre mayo de 2016 y febrero de 2017.' },
    { j: 'jose-sand', g: goles(t.ps, 'jose-sand'), t: 'goles hizo José Sand en el Torneo Transición. El equipo ganó su zona y fue a la final.', h: `#t/${t.id}`, q: 'Toda la campaña' },
    { R: 'san-lorenzo', g: '4-0', t: 'El 29 de mayo goleó a San Lorenzo en el Monumental: Benítez, Almirón, Sand y Acosta.', p: '2016-05-29-san-lorenzo' },
    { R: 'racing-club', g: '1-0', t: 'El 14 de agosto, la Copa Bicentenario. Brian Montenegro hizo el gol a los 90, en la cancha de Racing.', p: '2016-08-14-racing-club' },
    { R: 'river-plate', g: '3-0', t: 'El 4 de febrero, la Supercopa Argentina: Acosta, Pasquini y Sand, a River.', p: '2017-02-04-river-plate' },
    { j: 'lautaro-acosta', g: '8-0', t: 'Tres finales, ocho goles a favor y ninguno en contra. Lautaro Acosta marcó en dos.', h: '#titulos', q: 'Todos los títulos' }]; } },
  { k: 'river-2017', t: 'La noche del 4-2', s: 'Libertadores 2017', tapa: 'alejandro-silva', hojas: () => [
    { R: 'river-plate', g: '0-1', t: 'Semifinal de la Libertadores. River ganó la ida en el Monumental.', p: '2017-10-24-river-plate' },
    { esc: 'estadio', g: '0-2', t: '31 de octubre, en la Fortaleza. A los 22 minutos perdía 2-0. Había que hacer cuatro.' },
    { j: 'jose-sand', g: "45' y 46'", t: 'Sand descontó justo antes del descanso y empató apenas empezó el segundo tiempo.', h: '#j/jose-sand', q: 'La ficha de Sand' },
    { j: 'lautaro-acosta', g: "62'", t: 'Lautaro Acosta puso el 3-2.', h: '#j/lautaro-acosta', q: 'La ficha de Lautaro' },
    { R: 'river-plate', g: '4-2', t: 'A los 69, Alejandro Silva hizo el cuarto, de penal. Lanús, a su primera final de Libertadores.', p: '2017-10-31-river-plate' },
    { R: 'gremio', g: 'Gremio', t: 'En la final perdió los dos partidos, 1-0 y 2-1. Pero aquella noche quedó.', h: '#revivi/2017-10-31-river-plate', q: 'Reviví el 4-2 minuto a minuto' }] },
  { k: 'sudamericana-2025', t: 'Campeón desde los once pasos', s: 'Sudamericana 2025', tapa: 'nahuel-losada', hojas: () => { const t = T('copa-sudamericana-2025'); return [
    { esc: 'estadio', g: '2025', t: 'El equipo de Mauricio Pellegrino pasó la fase de grupos sin perder.', h: `#t/${t.id}`, q: 'Toda la campaña' },
    { R: 'central-cordoba-santiago-del-estero', g: "90'", t: 'En octavos, Dylan Aquino hizo el gol a los 90 y forzó los penales con Central Córdoba. Ganó 4-2.', p: '2025-08-21-central-cordoba-santiago-del-estero' },
    { j: 'marcelino-moreno', g: "89'", t: 'A Fluminense le ganó la ida con un gol de Marcelino Moreno casi en el final. En Brasil empató 1-1.', p: '2025-09-23-fluminense-' },
    { R: 'universidad-de-chile', g: '3-2', t: 'El global con Universidad de Chile. Los tres goles de Lanús fueron de Rodrigo Castillo.', p: '2025-10-30-universidad-de-chile' },
    { R: 'atletico-mineiro', g: '0-0', t: '22 de noviembre, final con Atlético Mineiro. Ciento veinte minutos sin goles. A los penales.', p: '2025-11-22-atletico-mineiro' },
    { j: 'nahuel-losada', g: '3', t: 'penales atajó Nahuel Losada en la definición.', h: '#j/nahuel-losada', q: 'La ficha de Losada' },
    { esc: 'color', g: '5-4', t: 'Lanús ganó la Sudamericana por segunda vez.', p: '2025-11-22-atletico-mineiro' }]; } },
  { k: 'recopa-2026', t: 'Campeón en el Maracaná', s: 'Recopa 2026', tapa: 'jose-maria-canale', hojas: () => [
    { R: 'flamengo', g: '1-0', t: 'En la ida, en la Fortaleza, Rodrigo Castillo hizo el gol a los 77.', p: '2026-02-19-flamengo' },
    { esc: 'area', g: "29'", t: 'El 26 de febrero, en el Maracaná, otra vez Castillo. Lanús ganaba 2-0 en el global.' },
    { R: 'flamengo', g: '1-2', t: 'Flamengo lo dio vuelta con dos penales, el segundo a los 85. Al alargue.' },
    { j: 'jose-maria-canale', g: "117'", t: 'Faltaban tres minutos para los penales cuando Canale hizo el 2-2.', h: '#j/jose-maria-canale', q: 'La ficha de Canale' },
    { j: 'dylan-aquino', g: "120'", t: 'Y Dylan Aquino, en la última, el 3-2.', h: '#j/dylan-aquino', q: 'La ficha de Aquino' },
    { esc: 'color', g: 'Campeón', t: 'Ganó los dos partidos y se trajo la Recopa de Río de Janeiro.', p: '2026-02-26-flamengo' }] },
  { k: 'de-la-c', t: 'De la C a la A', s: '1977 a 1992', tapa: 'claudio-javier-nigretti', hojas: () => { const c = T('torneo-de-primera-division-c-1981'), b = T('campeonato-nacional-b-1991'); return [
    { R: 'platense', g: '7-8', t: 'El 16 de noviembre de 1977 Lanús perdió por penales con Platense el desempate por el descenso.', p: '1977-11-16-platense' },
    { c: 'titular-jugador-1979', esc: 'estadio', g: '1979', t: 'Dos años después jugaba en la Primera C. Terminó tercero en 1979 y otra vez tercero en 1980.', h: '#t/torneo-de-primera-division-c-1979', q: 'La campaña de 1979' },
    { j: 'claudio-javier-nigretti', g: balance(c.ps).gf, t: `goles hizo el equipo campeón de 1981, en ${balance(c.ps).pj} partidos. Nigretti marcó ${goles(c.ps, 'claudio-javier-nigretti')}.`, h: `#t/${c.id}`, q: 'Toda la campaña' },
    { j: 'gilmar-gilberto-villagran', g: '1990', t: 'El 28 de julio le ganó por penales a Quilmes la final del Reducido y volvió a Primera, trece años después.', p: '1990-07-28-quilmes' },
    { c: 'titular-jugador-1991', esc: 'platea', g: '20°', t: 'Duró un año: fue último en el Apertura y volvió al Nacional B.', h: '#t/torneo-apertura-1990', q: 'El Apertura 1990' },
    { j: 'miguel-angel-gambier', g: goles(b.ps, 'miguel-angel-gambier'), t: 'goles hizo Gambier en el Nacional B 1991/92. El equipo de Miguel Ángel Russo salió campeón.', h: `#t/${b.id}`, q: 'Toda la campaña' },
    { esc: 'color', g: '1992', t: 'Desde entonces, Lanús no volvió a jugar en el ascenso.', h: '#historia', q: 'La línea de tiempo' }]; } },
  { k: 'sand', t: 'El goleador de todos los tiempos', s: 'José Sand', tapa: 'jose-sand', hojas: () => { const j = J('jose-sand'), l = oficiales().flatMap((p) => Array(golesDe(p, j.i)).fill(p)), seg = [...D.J].filter((x) => x !== j).sort((a, b) => b.t[C.g] - a.t[C.g])[0]; return [
    { j: j.id, g: j.t[C.g], t: `goles oficiales en ${j.t[C.pj]} partidos. Nadie hizo más con la camiseta de Lanús.`, h: '#lugar/g~jose-sand', q: 'La tabla de goleadores' },
    { R: l[0].R.id, g: '1', t: `El primero, el 8 de agosto de 2007, contra Estudiantes, por la Sudamericana.`, p: l[0].id },
    { R: l[49].R.id, g: '50', t: 'A Independiente, en un partido en el que hizo cuatro, el 5 de abril de 2009.', p: l[49].id },
    { R: l[99].R.id, g: '100', t: 'El 21 de septiembre de 2017, a San Lorenzo, en los cuartos de la Libertadores.', p: l[99].id },
    { R: l[149].R.id, g: '150', t: 'A Unión, el 31 de julio de 2021. Tenía 41 años.', p: l[149].id },
    { R: l.at(-1).R.id, g: l.length, t: 'El último, de penal y a los 90, en la cancha de Independiente, el 27 de mayo de 2023. Tenía 42 años.', p: l.at(-1).id },
    { j: seg.id, g: seg.t[C.g], t: `Son los goles de ${seg.n}, el segundo de la tabla. Jugó entre ${seg.anios[0]} y ${seg.anios.at(-1)}.`, h: `#j/${seg.id}`, q: `La ficha de ${seg.n}` }]; } },
  { k: 'clasico', t: 'Más de cien años de clásico', s: 'Lanús y Banfield', tapa: 'gilmar-gilberto-villagran', hojas: () => { const ps = D.R.find((r) => r.id === 'banfield').ps.filter((p) => p.T.oficial), b = balance(ps), g = jugadoresEn(ps).sort((x, y) => y.g - x.g), pj = jugadoresEn(ps).sort((x, y) => y.pj - x.pj)[0], dos = g.filter((x) => x.g === g[0].g); return [
    { R: 'banfield', g: '4-0', t: 'El primero fue el 7 de abril de 1918 y lo ganó Lanús: uno de Juan Pisa, dos de Francisco Pisa y uno de Reyes.', p: '1918-04-07-banfield' },
    { c: 'titular-jugador-1954', esc: 'estadio', g: '4-0', t: 'El 16 de mayo de 1954 repitió el resultado, con goles de Florio, Cejas, Tacchi y Gil.', p: '1954-05-16-banfield' },
    { R: 'banfield', g: '11', t: 'clásicos seguidos sin perder, entre julio de 1977 y octubre de 1986.', h: '#r/banfield', q: 'El historial' },
    { j: 'gilmar-gilberto-villagran', g: '5-1', t: 'El 8 de abril de 1989, Lanús le hizo cinco. Uno fue de Villagrán.', p: '1989-04-08-banfield' },
    { j: dos[0].j.id, g: g[0].g, t: `goles en clásicos: ${dos.map((x) => x.j.n).join(' y ')} son los que más hicieron.`, h: '#r/banfield', q: 'Los goleadores del clásico' },
    { j: pj.j.id, g: pj.pj, t: `clásicos jugó ${pj.j.n}. Nadie estuvo en más.`, h: `#j/${pj.j.id}`, q: `La ficha de ${pj.j.n}` },
    { R: 'banfield', g: b.pj, t: `partidos oficiales: Lanús ganó ${b.g}, empató ${b.e} y perdió ${b.p}. Falta bastante para terminar de contarla.`, h: '#r/banfield', q: 'El historial completo' }]; } },
];

const prenda = (id) => D.C.find((c) => c.id === id) ?? D.C.find((c) => c.para === 'Jugador' && c.tipo === 'Titular' && c.desde <= +id.slice(-4) && c.hasta >= +id.slice(-4));
function hoja(h, i, n) {
  const j = h.j && J(h.j), R = h.R && D.R.find((x) => x.id === h.R), p = h.p && Pa(h.p), c = h.c && prenda(h.c), v = p && delPartido(p)[0], m = el('div', { class: 'hs-foto' }, j?.foto ? imagen(j) : c ? el('img', { src: `medios/c/${c.id}.webp`, alt: '', class: 'prenda' }) : R ? el('div', { class: 'hs-escs' }, escudoLanus('esc-g'), escudoDe(R)) : el('div', { class: 'hs-escs' }, escudoLanus('esc-g')));
  const t = p && `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`;
  return el('section', { class: `hs-hoja ${h.esc ? `esc-${h.esc}` : ''} ${j?.foto ? (j.foto === 2 ? 'estudio' : 'museo') : ''}`, 'aria-label': `${i + 1} de ${n}` }, m, el('div', { class: 'hs-texto' }, el('b', { class: `tit ${String(h.g).length > 6 ? 'larga' : ''}` }, h.g), el('p', {}, h.t),
    el('div', { class: 'hs-va' }, v && el('button', { type: 'button', class: 'boton', onclick: () => { poner(m, el('div', { class: 'pantalla' }, cuadroVideo(v[0], t))); m.parentNode.classList.add('mirando'); } }, 'Ver el resumen'), p ? el('a', { href: `#p/${p.id}` }, 'La ficha del partido') : h.h && el('a', { href: h.h }, h.q))));
}
function leerla(raiz, x) {
  const l = x.hojas(), pista = el('div', { class: 'hs-pista', tabindex: '0', role: 'group', 'aria-label': x.t }, l.map((h, i) => hoja(h, i, l.length))), sig = HISTORIAS[(HISTORIAS.indexOf(x) + 1) % HISTORIAS.length];
  pista.append(el('section', { class: 'hs-hoja hs-fin' }, el('div', { class: 'hs-texto' }, el('p', { class: 'vd-cursiva' }, 'Fin'), el('div', { class: 'acciones' }, compartirEnlace(`${SITIO_WEB}/#historias/${x.k}`, x.t, 'boton', 'Compartir la historia')), el('a', { href: `#historias/${sig.k}`, class: 'hs-sigue' }, el('span', {}, 'La que sigue'), el('b', { class: 'tit' }, sig.t)), el('a', { href: '#historias' }, 'Todas las historias'))));
  const n = l.length + 1, rayas = el('div', { class: 'hs-rayas', 'aria-hidden': 'true' }, Array.from({ length: n }, () => el('i'))), at = el('button', { type: 'button', class: 'hs-at', 'aria-label': 'Anterior', onclick: () => ir(en - 1) }, '‹'), ad = el('button', { type: 'button', class: 'hs-ad', 'aria-label': 'Siguiente', onclick: () => ir(en + 1) }, '›'); let en = 0;
  const ir = (i) => pista.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * pista.clientWidth, behavior: quieto() ? 'auto' : 'smooth' });
  const marcar = () => { en = Math.round(pista.scrollLeft / (pista.clientWidth || 1)); [...rayas.children].forEach((r, i) => r.classList.toggle('si', i <= en)); at.hidden = en === 0; ad.hidden = en === n - 1; if (en === n - 1) { const v = leer(K, {}); if (!v[x.k]) { v[x.k] = 1; guardar(K, v); } } };
  pista.addEventListener('scroll', marcar, { passive: true }); pista.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ir(en + d); } }); marcar();
  poner(raiz, el('div', { class: 'hs-visor' }, rayas, el('div', { class: 'hs-cab' }, el('h1', { class: 'tit' }, x.t), el('span', {}, x.s)), pista, at, ad));
}
export function historias(raiz, id) {
  if (id) { const x = HISTORIAS.find((y) => y.k === id); if (!x) return false; leerla(raiz, x); return x.t; }
  const v = leer(K, {});
  poner(raiz, cab('Historias granates', 'Para pasar con el dedo. Cada una, en dos minutos.'), el('div', { class: 'hs-tapas' }, HISTORIAS.map((x) => { const j = J(x.tapa); return el('a', { href: `#historias/${x.k}`, class: `hs-tapa ${j.foto === 2 ? 'estudio' : 'museo'} ${v[x.k] ? 'leida' : ''}` }, imagen(j), el('span', {}, el('small', {}, v[x.k] ? `${x.s}, leída` : x.s), el('b', { class: 'tit' }, x.t))); })));
  return 'Historias granates';
}
