// Tu vida granate: con la fecha de nacimiento cuenta qué pasó en Lanús desde ese día. La fecha queda en el dispositivo y la imagen lleva solo el año.
import { el, poner, miles, plural, lista, mini, imagen, apellido, papelitos } from './util.js';
import { D, C, P, balance, jugadoresEn, racha, edadEn, primeros } from './datos.js';
import { cab, sec, enlace, barra, filas, marcador, equipos, nada } from './vistas.js';
import { hoyISO, compartirBoton } from './extras.js';
import { placa } from './compartir.js';
import { leer, guardar } from './mesa.js';
import { diaMes } from './efemerides.js';
import { SITIO_WEB } from './enlaces.js';

const K = 'mg-vida', MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), cruza = (p) => `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`, con = (p) => p.gl !== null && p.gr !== null;
const anios = (n) => plural(n, 'año', 'años'), entero = (f) => `${diaMes(f.slice(5))} de ${f.slice(0, 4)}`;
const mejor = (ps, k) => jugadoresEn(ps).filter((x) => x[k] > 0).sort((a, b) => b[k] - a[k] || (k === 'g' ? a.pj - b.pj : b.g - a.g))[0] ?? null;

// Todas las cuentas de una vida. f: fecha de nacimiento (AAAA-MM-DD).
export function cuentasDeVida(f) {
  const of = P.filter((p) => p.T.oficial && p.f), ps = of.filter((p) => p.f >= f), jug = of.filter((p) => p.jugado && con(p)), a = +f.slice(0, 4), md = f.slice(5), hoy = hoyISO();
  const cerca = jug.reduce((m, p) => (!m || Math.abs(dias(f, p.f)) < Math.abs(dias(f, m.f)) ? p : m), null), antes = of.filter((p) => p.jugado && p.f <= f).at(-1), liga = of.filter((p) => p.T.tipo !== 'Copa' && p.f <= f).at(-1);
  const gano = D.T.filter((t) => t.titulo === 'principal' || t.titulo === 'ascenso').map((t) => ({ t, p: t.ps.filter((p) => p.jugado).at(-1) })).filter((x) => x.p?.f >= f).sort((x, y) => x.p.f.localeCompare(y.p.f)).map((x) => ({ ...x, edad: edadEn(f, x.p.f) }));
  const tramo = (x, y) => ps.filter((p) => { const e = edadEn(f, p.f); return e >= x && e <= y; }), edad = edadEn(f, hoy);
  return {
    f, edad, ps, b: balance(ps), cerca, liga: liga && dias(liga.f, f) < 300 ? liga.T : null, dt: antes?.DT && dias(antes.f, f) < 200 ? antes.DT : null,
    presis: [...new Set(D.presidentes.filter(([x, y]) => x <= a && y >= a).map((x) => x[2]))], camiseta: D.C.find((c) => c.para === 'Jugador' && c.tipo === 'Titular' && c.desde <= a && c.hasta >= a),
    titulos: gano.filter((x) => x.t.titulo === 'principal'), ascensos: gano.filter((x) => x.t.titulo === 'ascenso'), gol: mejor(ps, 'g'), pj: mejor(ps, 'pj'), clasicos: balance(ps.filter((p) => p.R.id === 'banfield')),
    golea: ps.filter((p) => con(p) && p.res === 'G').sort((x, y) => (y.gl - y.gr) - (x.gl - x.gr) || y.gl - x.gl || y.i - x.i)[0], racha: racha(ps, (p) => p.res !== 'P').mejor,
    cumple: ps.filter((p) => p.jugado && con(p) && p.f.slice(5) === md && p.f > f), nino: edad >= 13 ? mejor(tramo(6, 12), 'g') : null, joven: edad >= 20 ? mejor(tramo(13, 19), 'g') : null,
    mismoDia: D.J.filter((j) => j.nac?.length === 10 && j.nac.slice(5) === md && md !== '01-01' && j.t[C.pj] >= 10).sort((x, y) => y.t[C.pj] - x.t[C.pj]).slice(0, 4), mismoAnio: D.J.filter((j) => j.nac?.slice(0, 4) === String(a) && j.t[C.pj] >= 10).sort((x, y) => y.t[C.pj] - x.t[C.pj]).slice(0, 4),
  };
}
const persona = (rot, x, sub) => x && el('a', { href: `#${x.k}/${x.id}`, class: 'vd-quien' }, el('span', { class: 'vd-foto' }, x.foto ? imagen(x) : el('i', { 'aria-hidden': 'true' }, x.n[0])), el('span', {}, el('small', {}, rot), el('b', { class: 'tit' }, x.n), sub && el('span', {}, sub)));
const caras = (l) => el('ul', { class: 'lista' }, l.map((j) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, `${plural(j.t[C.pj], 'partido', 'partidos')} en Lanús`)), el('div')))));
const ganado = (x) => el('li', { class: x.t.titulo }, el('b', { class: 'vd-edad' }, x.edad, el('small', {}, x.edad === 1 ? 'año' : 'años')), el('a', { href: `#t/${x.t.id}` }, el('b', { class: 'tit' }, `${x.t.n} ${x.t.anio}`), el('span', {}, `${x.t.titulo === 'ascenso' ? 'Campeón y ascenso. ' : ''}${entero(x.p.f)}, con ${x.p.R.n}`)));

function relato(v) {
  const n = v.titulos.length, d = v.cerca ? dias(v.f, v.cerca.f) : 0, cuando = d === 0 ? 'Ese mismo día jugó Lanús' : d > 0 ? `${d === 1 ? 'Al día siguiente' : `A los ${d} días`} jugó Lanús` : `${d === -1 ? 'El día anterior' : `${-d} días antes`} había jugado Lanús`, jt = (x) => x && apellido(x.j.n, primeros());
  const compartir = (c) => compartirBoton('Compartir mi vida granate', placa('vida', { anio: v.f.slice(0, 4), titulos: n, b: v.b, gol: v.gol, pj: v.pj, ps: v.ps }), 'mi-vida-granate', { texto: `Mi vida granate. Armá la tuya: ${SITIO_WEB}/vida/`, ...c });
  return [
    el('div', { class: 'vd-tapa' }, el('p', { class: 'vd-cursiva' }, 'Desde que naciste'), el('p', { class: 'vd-grande tit' }, n ? plural(n, 'título', 'títulos') : plural(v.b.pj, 'partido', 'partidos')), el('p', {}, n ? `Lanús jugó ${plural(v.b.pj, 'partido oficial', 'partidos oficiales')} y dio ${plural(n, 'vuelta olímpica', 'vueltas olímpicas')}.` : 'Todavía te falta ver a Lanús campeón.'), compartir()),
    sec('El día que naciste', el('div', { class: 'vd-dos' }, el('div', {}, v.cerca && [el('p', { class: 'vd-frase' }, `${cuando}.`), filas([v.cerca])],
      el('ul', { class: 'vd-datos' }, [v.liga && ['Jugaba', enlace(`#t/${v.liga.id}`, `${v.liga.n} ${v.liga.anio}`)], v.dt && ['Lo dirigía', enlace(`#dt/${v.dt.id}`, v.dt.n)], v.presis.length > 0 && [v.presis.length > 1 ? 'Presidentes de ese año' : 'El presidente', v.presis.join(' y ')]].filter(Boolean).map(([k, x]) => el('li', {}, el('span', {}, k), el('b', {}, x))))),
    v.camiseta && el('a', { href: `#camiseta/${v.camiseta.id}`, class: 'vd-prenda' }, el('img', { src: `medios/c/${v.camiseta.id}.webp`, alt: `Camiseta ${v.camiseta.n.toLowerCase()}`, loading: 'lazy' }), el('span', {}, 'La camiseta de ese año')))),
    n + v.ascensos.length > 0 && sec('Lo que viste ganar', el('ol', { class: 'vd-linea' }, [...v.titulos, ...v.ascensos].sort((a, b) => a.p.f.localeCompare(b.p.f)).map(ganado))),
    sec('Tu Lanús en números', barra(v.b), el('div', { class: 'vd-nums' }, [[v.b.g, 'triunfos'], [v.b.gf, 'goles gritados'], [v.clasicos.g, 'clásicos ganados'], v.racha.length > 1 && [v.racha.length, 'partidos seguidos sin perder, la mejor racha']].filter(Boolean).map(([k, t]) => el('div', {}, el('b', {}, miles(k)), el('span', {}, t))))),
    sec('Los de tu vida', el('div', { class: 'vd-gente' }, persona('El que más viste', v.pj?.j, v.pj && plural(v.pj.pj, 'partido', 'partidos')), persona('Tu goleador', v.gol?.j, v.gol && plural(v.gol.g, 'gol', 'goles')), v.nino && persona('El goleador de tu infancia', v.nino.j, `${plural(v.nino.g, 'gol', 'goles')} entre tus 6 y tus 12`), v.joven && persona('El de tu adolescencia', v.joven.j, `${plural(v.joven.g, 'gol', 'goles')} entre tus 13 y tus 19`))),
    v.golea && sec('La goleada más grande que viste', filas([v.golea])),
    sec('En tus cumpleaños', v.cumple.length ? [el('p', { class: 'vd-frase' }, (() => { const b = balance(v.cumple); return `Lanús jugó ${plural(b.pj, 'vez', 'veces')} en tu cumpleaños: ${b.g ? `te regaló ${plural(b.g, 'triunfo', 'triunfos')}` : 'todavía te debe un triunfo'}.`; })()), filas([...v.cumple].reverse().slice(0, 6))] : nada('Lanús nunca jugó un partido oficial en tu cumpleaños.')),
    (v.mismoDia.length > 0 || v.mismoAnio.length > 0) && el('div', { class: 'dos' }, v.mismoDia.length > 0 && sec('Cumplen el mismo día que vos', caras(v.mismoDia)), v.mismoAnio.length > 0 && sec('Nacieron el mismo año que vos', caras(v.mismoAnio))),
    el('div', { class: 'acciones' }, compartir(), el('a', { href: '#anio/' + Math.max(+v.f.slice(0, 4), 1915), class: 'boton claro' }, `El Lanús de ${v.f.slice(0, 4)}`)),
    el('p', { class: 'chica' }, 'Partidos oficiales cargados por el club. Tu fecha queda guardada solo en este dispositivo: en la imagen va el año.'),
  ];
}
export function vida(raiz) {
  const hoy = hoyISO(), g = leer(K, null), e = g ?? { d: 1, m: 1, a: '' }, caja = el('div'), pide = el('div', { class: 'vd-pide' });
  const ver = (baja) => { const f = `${e.a}-${String(e.m).padStart(2, '0')}-${String(e.d).padStart(2, '0')}`, ok = e.a && new Date(`${f}T12:00:00Z`).toISOString().slice(0, 10) === f && f <= hoy; if (!ok) { poner(caja, el('p', { class: 'nada', role: 'status' }, e.a ? 'Esa fecha no existe. Revisá el día y el mes.' : 'Elegí el año en que naciste.')); return; } guardar(K, e); const v = cuentasDeVida(f); poner(caja, relato(v)); if (baja) { caja.scrollIntoView({ block: 'start' }); if (v.titulos.length) papelitos(); } };
  const num = (n, de) => Array.from({ length: n }, (_, i) => [String(de + i), String(de + i)]);
  poner(pide, lista('Día', num(31, 1), e.d, (v) => { e.d = +v; }), lista('Mes', MESES.map((t, i) => [String(i + 1), t]), e.m, (v) => { e.m = +v; }), lista('Año', [['', 'Elegir'], ...num(+hoy.slice(0, 4) - 1919, 1920).reverse()], e.a, (v) => { e.a = v && +v; }), el('button', { type: 'button', class: 'boton', onclick: () => ver(true) }, 'Ver mi vida granate'));
  poner(raiz, cab('Tu vida granate', 'Decinos cuándo naciste y te contamos todo lo que viviste con Lanús'), pide, caja); if (g) ver();
  return 'Tu vida granate';
}
