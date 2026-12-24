// El inicio del día que juega Lanús. Se prende solo cuando el partido de hoy tiene la hora cargada en el fixture
// (la fecha sin hora es la del domingo de la jornada y puede no ser la real). Para verlo antes: #inicio/partido
import { el, poner, miles, plural, dia, mini, imagen, escudoLanus } from './util.js';
import { D, C, P, oficiales, balance, jugadoresEn, agrupar } from './datos.js';
import { sec, enlace, barra, filas, deJug, chip, marcador, equipos, actual, nada, cifra } from './vistas.js';
import { fixture, proximo, cruceProximo, frases, hitosDe, filaHito, sumaOtros, traerNoticias, listaNoticias, hoyISO } from './extras.js';
import { contadorYT } from './envivo.js';
import { resumenesDe, tarjetas } from './goles.js';
import { percha } from './museo.js';

export const partidoDeHoy = () => fixture().find((x) => x.f === hoyISO() && x.h) ?? null;
// Bajas cargadas y amarillas del torneo en curso. Con cinco en el mismo torneo se cumple una fecha (regla de 2025; la de 2027 no se publicó).
export function disponibles() {
  const hoy = hoyISO(), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j)), fuera = D.bajas.filter((b) => !b[3] || b[3] >= hoy).map(([j, motivo, , hasta, det, al]) => ({ j: D.J[j], motivo, hasta, det, al }));
  const T = oficiales().at(-1)?.T, vale = T && T.anio === +hoy.slice(0, 4) && /^Torneo (Apertura|Clausura)$/.test(T.n) && D.fixture.some((x) => x[1] === T.n && x[0] >= hoy && x[0].slice(0, 4) === String(T.anio));
  const ta = vale ? jugadoresEn(T.ps).filter((x) => x.ta && act.has(x.j.i)).sort((a, b) => b.ta - a.ta) : []; return { fuera, ta, limite: ta.filter((x) => x.ta % 5 === 4), T: vale ? T : null };
}
export function verDisponibles() {
  const { fuera, ta, limite, T } = disponibles(), li = (j, s, n, u) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, s)), n !== undefined && el('div', { class: 'n' }, n, el('small', {}, u))));
  return [sec('Lesionados y suspendidos', fuera.length ? el('ul', { class: 'lista' }, fuera.map((b) => li(b.j, [{ lesion: 'Lesión', suspension: 'Suspensión' }[b.motivo] ?? b.motivo, b.det, b.hasta && `hasta el ${dia(b.hasta)}`, `dato del ${dia(b.al)}`].filter(Boolean).join(' · ')))) : nada('No hay ninguno cargado. El plantel está de vacaciones y no se publicó un parte médico en diciembre.')),
    sec('A una amarilla de la suspensión', limite.length ? el('ul', { class: 'lista' }, limite.map((x) => li(x.j, `${T.n} ${T.anio}`, x.ta, 'amarillas'))) : nada(T ? 'Ninguno está al límite.' : 'La cuenta empieza con la primera fecha del torneo.')), ta.length > 0 && sec('Amarillas del torneo', deJug(ta, 'ta', 'amarillas', 30)),
    el('p', { class: 'chica' }, 'Cinco amarillas en el mismo torneo son una fecha de suspensión y al terminar se borran: es la regla de 2025. CONFIRMAR con el reglamento de 2027, que todavía no se publicó.')];
}

// El historial como placa de transmisión: los dos escudos, los triunfos de cada uno y las comparaciones en renglones.
function enfrentados(R, n, ps, b, cond) {
  const donde = { L: 'De local', V: 'De visitante', N: 'En cancha neutral' }[cond], aca = balance(ps.filter((p) => p.cond === cond)), diez = balance(ps.slice(-10)), con = ps.filter((p) => p.gl !== null && p.gr !== null), mejor = (f) => con.filter((p) => f(p) > 0).sort((x, y) => f(y) - f(x) || x.i - y.i)[0], mg = mejor((p) => p.gl - p.gr), mp = mejor((p) => p.gr - p.gl), pct = (x) => (b.pj ? `${Math.round((100 * x) / b.pj)}%` : '');
  const par = (a, t, c, sub) => el('div', { class: 'par-dato' }, el('b', {}, a), el('span', {}, t, sub && el('small', {}, sub)), el('b', {}, c));
  const goleada = (p, dadoVuelta) => (p ? el('a', { href: `#p/${p.id}` }, dadoVuelta ? `${p.gr}-${p.gl}` : `${p.gl}-${p.gr}`, el('small', {}, p.f.slice(0, 4))) : '-');
  return el('div', { class: 'enfrentados' },
    el('div', { class: 'cara-cara' }, el('div', {}, escudoLanus('esc-g'), el('b', { class: 'tit' }, miles(b.g)), el('span', {}, 'ganó Lanús'), el('small', {}, pct(b.g))), el('div', { class: 'medio-cara' }, el('b', { class: 'tit' }, miles(b.e)), el('span', {}, b.e === 1 ? 'empate' : 'empates')), el('div', {}, R.foto ? imagen(R, 'esc-g') : mini(R), el('b', { class: 'tit' }, miles(b.p)), el('span', {}, `ganó ${n}`), el('small', {}, pct(b.p)))),
    barra(b), par(miles(b.gf), 'Goles', miles(b.gc), plural(b.pj, 'partido', 'partidos')), aca.pj > 0 && par(miles(aca.g), donde, miles(aca.p), `triunfos en ${plural(aca.pj, 'partido', 'partidos')}`), b.pj > 10 && par(diez.g, 'Los últimos diez', diez.p, diez.e ? `y ${plural(diez.e, 'empate', 'empates')}` : 'triunfos'), par(goleada(mg), 'Mayor goleada', goleada(mp, true)));
}

export function diaDePartido(prueba) {
  const x = prueba ? proximo() : partidoDeHoy(); if (!x) return null;
  const R = x.R, ps = R ? R.ps.filter((p) => p.T.oficial) : [], b = balance(ps), fin = P.find((p) => p.f === hoyISO() && p.T.oficial), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j)), js = jugadoresEn(ps).filter((y) => act.has(y.j.i)), ult = oficiales().slice(-5).reverse();
  const gol = [...js].sort((a, c) => c.g - a.g || a.pj - c.pj)[0], vid = resumenesDe((p) => p.R === R && p.res === 'G').slice(0, 3), noti = el('div'), pasado = ps.filter((p) => p.gl > p.gr).at(-1), nueva = D.C.filter((c) => c.hasta > D.anio && c.para === 'Jugador');
  traerNoticias().then((l) => { const n = l.filter((y) => !['basquet', 'femenino', 'inferiores', 'otros'].includes(y.c)); if (n.length) poner(noti, sec('Lo último', listaNoticias(n.slice(0, 5)), enlace('#noticias', 'Todas las noticias', 'ver'))); });
  return [prueba && el('p', { class: 'duda' }, el('b', {}, 'Es una muestra. '), 'Así se va a ver el inicio el día que juegue Lanús. Se prende solo cuando se carga la hora del partido.'),
    el('section', { class: 'hoyjuega' }, el('div', { class: 'grito tit' }, fin ? 'Final' : 'Hoy juega Lanús'), fin ? el('a', { href: `#p/${fin.id}`, class: 'proximo final' }, el('b', { class: 'tit' }, `${equipos(fin)[0]} ${marcador(fin)} ${equipos(fin)[1]}`)) : cruceProximo(prueba ? { ...x, f: hoyISO(), h: x.h || '21:15', muestra: true } : x), gol?.g > 0 && gol.j.foto ? el('a', { href: `#j/${gol.j.id}`, class: `amenaza ${gol.j.foto === 2 ? 'recorte' : ''}` }, imagen(gol.j), el('span', {}, el('b', { class: 'tit' }, gol.j.n), `Le hizo ${plural(gol.g, 'gol', 'goles')} a ${x.n}${js.filter((y) => y.g === gol.g).length > 1 ? `, igual que ${js.filter((y) => y.g === gol.g && y !== gol).map((y) => y.j.n).join(' y ')}. Nadie del plantel le convirtió más.` : ': es el que más le convirtió del plantel.'}`)) : null),
    el('div', { class: 'accesos' }, [[`#vivo/${R?.id ?? ''}`, 'Modo transmisión', 'Datos para leer al aire'], ['#taller/planilla', 'Planilla en vivo', 'Goles, tarjetas y cambios'], ['#taller/guion', 'Guion', 'La previa, armada'], ['#taller/placas', 'Placas', 'Para redes y pantalla']].map(([h, t, s]) => el('a', { href: h }, el('b', { class: 'tit' }, t), el('span', {}, s)))),
    contadorYT(), el('div', { class: 'acciones' }, el('a', { class: 'boton', href: 'https://www.youtube.com/@momentogranate/live', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir nuestra transmisión'), enlace(`#previa/${x.k}`, 'La previa completa', 'boton claro')),
    ps.length > 0 && sec(`Contra ${x.n}`, enfrentados(R, x.n, ps, b, x.c), actual(ps) && el('p', {}, el('b', {}, 'Racha actual: '), actual(ps), '.'), b.nj > 0 && el('p', { class: 'chica' }, `Incluye ${plural(b.nj, 'partido no jugado', 'partidos no jugados')}, como los cuenta el club.`), enlace(`#r/${R.id}`, 'Ver el historial completo', 'ver')),
    R && sec('Para contar', el('ul', { class: 'frases' }, frases(R, x.c).slice(2).map((t) => el('li', {}, t)))),
    sec('Cómo llega Lanús', el('div', { class: 'ultimos' }, ult.map((p) => el('a', { href: `#p/${p.id}`, 'aria-label': `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}` }, chip(p.res), mini(p.R), el('b', {}, marcador(p))))), el('p', { class: 'chica' }, `Los últimos cinco partidos oficiales, del más nuevo al más viejo. Último: ${dia(ult[0].f)}.`)),
    hitosDe(6).length > 0 && sec('Lo que puede pasar hoy', el('ul', { class: 'lista' }, hitosDe(6).map(filaHito))),
    js.length > 0 && sec('El plantel contra este rival', el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goles'), deJug(js, 'g', 'goles', 5)), el('div', {}, el('h3', {}, 'Partidos'), deJug(js, 'pj', 'PJ', 5)))),
    verDisponibles().slice(0, 2), sumaOtros(R, x.n),
    ps.length > 0 && sec('Los últimos cinco entre los dos', filas(ps.slice(-5).reverse())),
    vid.length > 0 ? sec('Cuando le ganamos', tarjetas(vid)) : pasado && sec('El último triunfo', filas([pasado])),
    nueva.length > 0 && sec('La camiseta', percha(nueva)), noti,
    sec('Mientras tanto', el('div', { class: 'accesos' }, [['#desafio', 'Desafío del día', 'Adiviná el jugador'], ['#torneos27', 'La tabla', 'Posiciones y simulador']].map(([h, t, s]) => el('a', { href: h }, el('b', { class: 'tit' }, t), el('span', {}, s)))))];
}
