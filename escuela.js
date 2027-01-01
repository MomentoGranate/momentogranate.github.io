// Escuela granate: ocho lecciones cortas, una por época, con cinco preguntas al final. Los números salen de la base.
// Lo escrito a mano va en EPOCAS: dato es lo que se cuenta y preg, la pregunta que sale de ese dato ([pregunta, la correcta, tres incorrectas]).
import { el, poner, plural, miles, dia, mezclar, imagen, papelitos, ruta } from './util.js';
import { D, C, balance, jugadoresEn, oficiales, agrupar } from './datos.js';
import { cab, barra, enlace, marcador, equipos } from './vistas.js';
import { compartirBoton, hoyISO } from './extras.js';
import { placa } from './compartir.js';
import { leer, guardar } from './mesa.js';
import { premiar, anunciar, son } from './premios.js';

const K = 'mg-escuela', PASA = 4;
const EPOCAS = [
  { a: 1915, z: 1930, t: 'Los comienzos', dato: ['Del Intermedia a Primera', 'Lanús jugó su primer partido oficial el 11 de abril de 1915, en la División Intermedia. En 1919 ascendió a Primera y en 1927 terminó tercero.', '#t/torneo-division-intermedia-1919'], preg: ['¿En qué año ascendió Lanús por primera vez a Primera División?', '1919', ['1915', '1924', '1931']] },
  { a: 1931, z: 1949, t: 'Los primeros años del profesionalismo', dato: ['La goleada récord', 'El 22 de diciembre de 1935 le ganó 9-0 a Quilmes: sigue siendo la victoria más amplia de la historia.', '#p/1935-12-22-quilmes'], preg: ['¿A quién le hizo Lanús el 9-0 de 1935, su mayor goleada?', 'Quilmes', ['Banfield', 'Tigre', 'Atlanta']] },
  { a: 1950, z: 1969, t: 'Los Globetrotters y el ascenso', dato: ['Un subcampeonato y una copa', 'En 1955 ganó la Copa Juan Domingo Perón, con un 2-1 a Estudiantes en la final. En 1956 terminó segundo en Primera, con cuatro derrotas en 30 partidos.', '#t/campeonato-primera-division-1956'], preg: ['¿En qué puesto terminó Lanús el campeonato de 1956?', 'Segundo', ['Primero', 'Quinto', 'Décimo']] },
  { a: 1970, z: 1981, t: 'Subir, bajar y volver a empezar', dato: ['De la C, con 102 goles', 'Perdió la categoría en 1977, en un desempate por penales con Platense, y en 1979 ya jugaba en la Primera C. La ganó en 1981, con 102 goles en 38 partidos.', '#t/torneo-de-primera-division-c-1981'], preg: ['¿En qué año Lanús fue campeón de la Primera C?', '1981', ['1971', '1976', '1979']] },
  { a: 1982, z: 1992, t: 'El regreso a Primera', dato: ['Dos ascensos en tres años', 'Subió en julio de 1990, por penales ante Quilmes; bajó y volvió como campeón del Nacional B 1991/92. En los dos lo dirigía Miguel Ángel Russo.', '#t/campeonato-nacional-b-1991'], preg: ['¿Qué técnico logró los ascensos de 1990 y 1992?', 'Miguel Ángel Russo', ['Héctor Cúper', 'Ramón Cabrero', 'Juan Manuel Guerra']] },
  { a: 1993, z: 2006, t: 'La primera copa internacional', dato: ['Conmebol 1996', 'Con Héctor Cúper, Lanús ganó la Copa Conmebol: le ganó 2-0 la ida a Independiente Santa Fe y perdió 1-0 en Bogotá.', '#t/copa-conmebol-1996'], preg: ['¿A quién le ganó Lanús la final de la Conmebol 1996?', 'Independiente Santa Fe', ['Bolívar', 'Guaraní', 'Rosario Central']] },
  { a: 2007, z: 2016, t: 'Los años de los títulos', dato: ['Cuatro vueltas', 'Apertura 2007, Sudamericana 2013, Torneo Transición 2016 y Copa Bicentenario 2016. El primero fue con un 1-1 en la Bombonera.', '#titulos'], preg: ['¿En qué cancha dio Lanús la vuelta del Apertura 2007?', 'La Bombonera', ['La Fortaleza', 'El Monumental', 'El Cilindro']] },
  { a: 2017, z: 2099, t: 'De la final de América al Maracaná', dato: ['Otras tres copas', 'Supercopa Argentina en 2017, Sudamericana 2025 por penales ante Atlético Mineiro y Recopa 2026 ante Flamengo. En 2017 jugó además la final de la Libertadores.', '#titulos'], preg: ['¿A quién le ganó Lanús la Recopa 2026?', 'Flamengo', ['Gremio', 'Atlético Mineiro', 'Fluminense']] },
];
const rango = (e) => `${e.a} a ${Math.min(e.z, D.anio)}`;
// Las tarjetas y las preguntas de una época
export function leccion(e) {
  const ps = oficiales().filter((p) => p.anio >= e.a && p.anio <= e.z), b = balance(ps), js = jugadoresEn(ps), g = [...js].sort((x, y) => y.g - x.g || x.pj - y.pj), m = [...js].sort((x, y) => y.pj - x.pj);
  const dts = [...agrupar(ps.filter((p) => p.DT && p.jugado), (p) => p.DT)].map(([d, l]) => ({ d, n: l.length })).sort((x, y) => y.n - x.n), con = ps.filter((p) => p.res === 'G' && p.gl !== null && p.gr !== null), go = [...con].sort((x, y) => (y.gl - y.gr) - (x.gl - x.gr) || y.gl - x.gl)[0];
  const el4 = (l, bien) => l.filter((x) => x !== bien).slice(0, 3), otros = (l, f) => l.slice(1, 7).filter((x) => x.j !== l[0].j).map((x) => x.j.n).filter(f ?? Boolean);
  const cards = [
    { g: rango(e), t: e.t, x: [barra(b), el('p', {}, `${plural(b.pj, 'partido oficial', 'partidos oficiales')} en esos años, con ${miles(b.gf)} goles a favor y ${miles(b.gc)} en contra.`)] },
    { t: e.dato[0], x: [el('p', {}, e.dato[1]), enlace(e.dato[2], 'Ver más', 'ver')] },
    { j: g[0].j, g: g[0].g, t: 'El goleador', x: [el('p', {}, `${g[0].j.n} hizo ${g[0].g} goles en esta época. Lo siguieron ${g[1].j.n}, con ${g[1].g}, y ${g[2].j.n}, con ${g[2].g}.`), enlace(`#j/${g[0].j.id}`, 'Su ficha', 'ver')] },
    { j: m[0].j, g: m[0].pj, t: 'El que más jugó', x: [el('p', {}, `${m[0].j.n} jugó ${m[0].pj} partidos. El segundo fue ${m[1].j.n}, con ${m[1].pj}.`), enlace(`#j/${m[0].j.id}`, 'Su ficha', 'ver')] },
    dts.length > 3 && { j: dts[0].d, g: dts[0].n, t: 'El técnico', x: [el('p', {}, `${dts[0].d.n} fue el que más dirigió: ${dts[0].n} partidos${ps.some((p) => !p.DT) ? ', de los que tienen técnico cargado' : ''}.`), enlace(`#dt/${dts[0].d.id}`, 'Su ficha', 'ver')] },
    { g: marcador(go), t: 'La goleada', x: [el('p', {}, `${equipos(go)[0]} ${marcador(go)} ${equipos(go)[1]}, el ${dia(go.f)}. Ninguna fue más amplia en esos años.`), enlace(`#p/${go.id}`, 'La ficha del partido', 'ver')] },
  ].filter(Boolean);
  const r = (x) => x.replace(/ \(.*/, ''), goR = [...new Set(ps.map((p) => r(p.R.n)))].filter((n) => !con.some((p) => r(p.R.n) === n && p.gl - p.gr >= go.gl - go.gr));
  const preg = [[...e.preg.slice(0, 2), e.preg[2]], [`¿Quién fue el goleador de Lanús entre ${e.a} y ${Math.min(e.z, D.anio)}?`, g[0].j.n, el4(otros(g), g[0].j.n)], ['¿Y el que más partidos jugó?', m[0].j.n, el4(otros(m), m[0].j.n)],
    dts.length > 3 ? ['¿Qué técnico dirigió más partidos en esa época?', dts[0].d.n, dts.slice(1, 4).map((x) => x.d.n)] : ['¿Cuántos goles hizo el goleador de esa época?', String(g[0].g), [g[0].g + 14, g[0].g - 11, g[0].g + 31].map(String)],
    e.a === 1931 ? ['En esos años, ¿Lanús ganó más de lo que perdió?', b.g > b.p ? 'Ganó más' : 'Perdió más', [b.g > b.p ? 'Perdió más' : 'Ganó más', 'Quedó igual']] : [`¿A quién le hizo la mayor goleada de la época, ${Math.max(go.gl, go.gr)}-${Math.min(go.gl, go.gr)}?`, r(go.R.n), mezclar(goR).slice(0, 3)]];
  return { cards, preg };
}
const TITULO = ['Recién empezás', 'Primer grado', 'Segundo grado', 'Tercer grado', 'Cuarto grado', 'Quinto grado', 'Sexto grado', 'Séptimo grado', 'Egresado granate'];
const aprobadas = (v) => EPOCAS.filter((_, i) => (v[i] ?? 0) >= PASA).length;

function dar(raiz, i) {
  const e = EPOCAS[i], { cards, preg } = leccion(e), caja = el('div', { class: 'es-caja' }), pasos = el('div', { class: 'hs-rayas es-rayas', 'aria-hidden': 'true' }, [...cards, ...preg].map(() => el('i'))); let k = 0, ok = 0;
  const marca = (n) => [...pasos.children].forEach((x, q) => x.classList.toggle('si', q < n)), arriba = () => { if (scrollY > 200) scrollTo({ top: 0 }); };
  const tarjeta = () => { const c = cards[k]; marca(k + 1); poner(caja, el('article', { class: `es-hoja ${c.j?.foto ? 'con' : ''}` }, c.j?.foto > 0 && el('div', { class: `es-foto ${c.j.foto === 2 ? 'estudio' : ''}` }, imagen(c.j)), el('div', {}, c.g !== undefined && el('b', { class: `es-g tit ${String(c.g).length > 5 ? 'larga' : ''}` }, c.g), el('h2', { class: 'tit' }, c.t), c.x)), el('div', { class: 'acciones' }, k > 0 && el('button', { type: 'button', class: 'boton claro', onclick: () => { k--; son('toque'); tarjeta(); } }, 'Atrás'), el('button', { type: 'button', class: 'boton', onclick: () => { k++; son('toque'); arriba(); k < cards.length ? tarjeta() : (k = 0, ok = 0, pregunta()); } }, k === cards.length - 1 ? 'A las preguntas' : 'Seguir'))); };
  const pregunta = () => {
    const [q, bien, mal] = preg[k]; marca(cards.length + k + 1); const sigue = el('button', { type: 'button', class: 'boton', hidden: true, onclick: () => { k++; son('toque'); k < preg.length ? pregunta() : fin(); } }, k === preg.length - 1 ? 'Ver la nota' : 'Seguir');
    const ops = el('div', { class: 'es-ops' }, mezclar([bien, ...mal]).map((t) => el('button', { type: 'button', onclick: (ev) => { const si = t === bien; if (si) ok++; son(si ? 'bien' : 'mal'); for (const b of ops.children) { b.disabled = true; if (b.textContent === bien) b.className = 'bien'; } if (!si) ev.currentTarget.className = 'mal'; sigue.hidden = false; sigue.focus({ preventScroll: true }); } }, t)));
    poner(caja, el('article', { class: 'es-hoja' }, el('div', {}, el('p', { class: 'chica' }, `Pregunta ${k + 1} de ${preg.length}`), el('h2', { class: 'tit' }, q), ops)), el('div', { class: 'acciones' }, sigue));
  };
  const fin = () => {
    const v = leer(K, {}), antes = aprobadas(v), ya = v[i] ?? 0; v[i] = Math.max(ok, ya); guardar(K, v); const n = aprobadas(v), pasa = ok >= PASA, todas = n === EPOCAS.length;
    if (ok > ya) { const pr = premiar({ k: 'escuela', libre: true, bien: pasa, hoy: hoyISO(), pts: ok / preg.length, d: { n } }); if (pr.logros.length) setTimeout(() => anunciar(pr.logros), 900); } if (pasa) { son('gana'); papelitos(); }
    poner(caja, el('article', { class: 'es-hoja es-nota' }, el('div', {}, el('p', { class: 'vd-cursiva' }, e.t), el('b', { class: 'es-g tit' }, ok * 2), el('h2', { class: 'tit' }, pasa ? 'Aprobaste' : 'A repasar'), el('p', {}, `${ok} de ${preg.length} bien. ${pasa ? (n > antes ? `Pasaste a ${TITULO[n].toLowerCase()}.` : '') : `Se aprueba con ${PASA}.`}`))),
      el('div', { class: 'acciones' }, pasa ? (i < EPOCAS.length - 1 ? enlace(`#escuela/${i + 2}`, 'La lección que sigue', 'boton') : enlace('#escuela', 'Todas las lecciones', 'boton')) : el('button', { type: 'button', class: 'boton', onclick: () => { k = 0; tarjeta(); } }, 'Repasar'), pasa && diploma(n, todas)));
  };
  poner(raiz, el('div', { class: 'es-cab' }, el('a', { href: '#escuela' }, `Lección ${i + 1} de ${EPOCAS.length}`), el('h1', { class: 'tit' }, e.t)), pasos, caja); tarjeta();
}
const diploma = (n, todas) => compartirBoton(todas ? 'Compartir mi diploma' : 'Compartir', placa('reto', { como: todas ? 'gane' : 'casi', juego: 'Escuela granate', numero: todas ? 'Egresado' : `${n} de ${EPOCAS.length}`, frase: todas ? 'Aprobé las ocho lecciones. ¿Y vos?' : 'Lecciones aprobadas. ¿Cuántas sacás vos?' }), 'escuela-granate');
export function escuela(raiz, id) {
  if (id) { const i = +id - 1; if (!EPOCAS[i]) return false; dar(raiz, i); return `Lección ${id}: ${EPOCAS[i].t}`; }
  const v = leer(K, {}), n = aprobadas(v), sig = EPOCAS.findIndex((_, i) => (v[i] ?? 0) < PASA);
  poner(raiz, cab('Escuela granate', 'La historia de Lanús en ocho lecciones de dos minutos'), el('div', { class: 'es-perfil' }, el('div', {}, el('b', { class: 'tit' }, TITULO[n]), el('span', {}, n ? `Aprobaste ${n} de ${EPOCAS.length}` : `Se aprueba con ${PASA} de 5`)), n > 0 && diploma(n, n === EPOCAS.length)),
    el('ol', { class: 'es-lista' }, EPOCAS.map((e, i) => { const c = D.C.find((x) => x.para === 'Jugador' && x.tipo === 'Titular' && x.desde <= Math.min(e.z, D.anio) && x.hasta >= e.a), nota = v[i]; return el('li', {}, el('a', { href: `#escuela/${i + 1}`, class: i === sig ? 'sigue' : '' }, c ? el('img', { src: ruta({ ...c, k: 'c', foto: 1 }, true) ?? `medios/c/${c.id}.webp`, alt: '', loading: 'lazy' }) : el('i'), el('div', {}, el('small', {}, rango(e)), el('b', { class: 'tit' }, e.t)), el('span', { class: nota >= PASA ? 'nota si' : 'nota' }, nota === undefined ? (i === sig ? 'Empezar' : '') : nota * 2))); })));
  return 'Escuela granate';
}
