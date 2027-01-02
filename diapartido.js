// El inicio del día que juega Lanús. Se prende solo cuando el partido de hoy tiene la hora cargada en el fixture
// (la fecha sin hora es la del domingo de la jornada y puede no ser la real). Para verlo antes: #inicio/partido
import { el, poner, miles, plural, dia, mini, imagen, escudoLanus, esEquipo } from './util.js';
import { D, C, P, oficiales, balance, jugadoresEn, agrupar } from './datos.js';
import { sec, enlace, barra, filas, deJug, ultimos, listaVerdugos, marcador, equipos, actual, nada, cifra, luego } from './vistas.js';
import { fixture, proximo, cruceProximo, frases, hitosDe, filaHito, sumaOtros, traerNoticias, listaNoticias, hoyISO } from './extras.js';
import { placa, compartirBoton } from './compartir.js';
import { contadorYT } from './envivo.js';
import { marcadorVivo, alCambiar, enVivo, laTransmision } from './ahora.js';
import { resumenesDe, tarjetas } from './goles.js';
import { percha } from './museo.js';
import { frasesDe, cruce } from './portadas.js';
import { suEquipo, suArbitro } from './semana.js';
import { comoLlega } from './temporada27.js';

export const partidoDeHoy = () => fixture().find((x) => x.f === hoyISO() && x.h) ?? null;
// Lesionados cargados a mano y, de los partidos, quiénes están al límite de amarillas o se pierden el próximo de cada torneo en curso.
// Liga: cinco amarillas en el mismo torneo son una fecha (regla de 2026). Sudamericana y Libertadores: tres (cambios de Conmebol para 2027, publicados en diciembre).
// De la Copa Argentina no se encontró la regla: no se cuenta.
const LIGA = /^Torneo (Apertura|Clausura)$/, CONMEBOL = /^Copa (Libertadores|Sudamericana)$/;
export function disponibles() {
  const hoy = hoyISO(), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j)), fuera = D.bajas.filter((b) => (!b[3] || b[3] >= hoy) && act.has(b[0])).map(([j, motivo, , hasta, det, al]) => ({ j: D.J[j], motivo, hasta, det, al }));
  const sigue = (T) => T.oficial && T.ps.length > 0 && T.anio === +hoy.slice(0, 4) && !T.resultado && !T.campania && (CONMEBOL.test(T.n) || (LIGA.test(T.n) && D.fixture.some((x) => x[1] === T.n && x[0] >= hoy && x[0].slice(0, 4) === String(T.anio))));
  const vivos = D.T.filter(sigue).map((T) => {
    const tope = LIGA.test(T.n) ? 5 : 3, ta = jugadoresEn(T.ps).filter((x) => act.has(x.j.i) && x.ta).sort((a, b) => b.ta - a.ta), u = T.ps.at(-1), vio = (i, roja) => u.tarj.some((t) => t[0] === 0 && t[1] === i && !!t[2] === roja);
    const susp = [...act].filter((i) => i !== null).map((i) => ({ j: D.J[i], por: vio(i, true) ? `expulsado con ${u.R.n} el ${dia(u.f)}` : vio(i, false) && ta.find((x) => x.j.i === i)?.ta % tope === 0 ? `llegó a ${tope} amarillas con ${u.R.n} el ${dia(u.f)}` : '' })).filter((x) => x.por);
    return { T, tope, ta, susp, limite: ta.filter((x) => x.ta % tope === tope - 1) };
  });
  return { fuera, vivos, hay: fuera.length > 0 || vivos.length > 0 };
}
const fila = (j, s, n, u) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, s)), n !== undefined && el('div', { class: 'n' }, n, el('small', {}, u))));
const MOTIVO = { lesion: 'Lesión', suspension: 'Suspensión' };
export function verDisponibles() {
  const { fuera, vivos } = disponibles(), susp = vivos.flatMap((v) => v.susp.map((x) => ({ ...x, T: v.T }))), lim = vivos.flatMap((v) => v.limite.map((x) => ({ x, v })));
  return [sec('Lesionados y suspendidos', fuera.length + susp.length ? el('ul', { class: 'lista' }, fuera.map((b) => fila(b.j, [MOTIVO[b.motivo] ?? b.motivo, b.det, b.hasta && `hasta el ${dia(b.hasta)}`, `dato del ${dia(b.al)}`].filter(Boolean).join(' · '))), susp.map((x) => fila(x.j, `${x.T.n}: se pierde el próximo, ${x.por}`))) : nada('No hay ninguno cargado. Las lesiones se cargan a mano con cada parte médico.'), susp.length > 0 && el('p', { class: 'chica' }, 'Las suspensiones salen de las tarjetas cargadas. Una roja puede ser más de una fecha: CONFIRMAR con el boletín del Tribunal de Disciplina.')),
    sec('A una amarilla de la suspensión', lim.length ? el('ul', { class: 'lista' }, lim.map(({ x, v }) => fila(x.j, `${v.T.n} ${v.T.anio}`, x.ta, 'amarillas'))) : nada(vivos.length ? 'Ninguno está al límite.' : 'La cuenta empieza con la primera fecha del torneo.')), vivos.filter((v) => v.ta.length).map((v) => sec(`Amarillas: ${v.T.n}`, deJug(v.ta, 'ta', 'amarillas', 30))),
    el('p', { class: 'chica' }, 'En la liga, cinco amarillas en el mismo torneo son una fecha y se borran al terminar: es la regla de 2026, y todavía no se publicó la de 2027. En la Sudamericana son tres, según los cambios de Conmebol para 2027. Las de la Copa Argentina no se cuentan.')];
}
// Las lesiones y suspensiones cargadas de un jugador, para su ficha.
export function suBaja(j) { const l = D.bajas.filter((b) => b[0] === j.i).sort((a, b) => (b[2] ?? '').localeCompare(a[2] ?? '')); return l.length ? sec('Lesiones y suspensiones', el('ul', { class: 'clubes' }, l.map(([, m, de, ha, det]) => el('li', {}, [MOTIVO[m] ?? m, det].filter(Boolean).join(': '), el('span', {}, `${de ? dia(de) : 'Sin fecha'} ${ha ? `al ${dia(ha)}` : 'y sigue'}`))))) : null; }

// El historial como placa de transmisión: los dos escudos, los triunfos de cada uno y las comparaciones en renglones.
export function enfrentados(R, n, ps, b, cond) {
  const donde = { L: 'De local', V: 'De visitante', N: 'En cancha neutral' }[cond], aca = balance(ps.filter((p) => p.cond === cond)), diez = balance(ps.slice(-10)), con = ps.filter((p) => p.gl !== null && p.gr !== null), mejor = (f) => con.filter((p) => f(p) > 0).sort((x, y) => f(y) - f(x) || x.i - y.i)[0], mg = mejor((p) => p.gl - p.gr), mp = mejor((p) => p.gr - p.gl), pct = (x) => (b.pj ? `${Math.round((100 * x) / b.pj)}%` : '');
  const par = (a, t, c, sub) => el('div', { class: 'par-dato' }, el('b', {}, a), el('span', {}, t, sub && el('small', {}, sub)), el('b', {}, c));
  const goleada = (p, dadoVuelta) => (p ? el('a', { href: `#p/${p.id}` }, dadoVuelta ? `${p.gr}-${p.gl}` : `${p.gl}-${p.gr}`, el('small', {}, p.f.slice(0, 4))) : '-');
  return el('div', { class: 'enfrentados' },
    el('div', { class: 'cara-cara' }, el('div', {}, escudoLanus('esc-g'), el('b', { class: 'tit' }, miles(b.g)), el('span', {}, 'ganó Lanús'), el('small', {}, pct(b.g))), el('div', { class: 'medio-cara' }, el('b', { class: 'tit' }, miles(b.e)), el('span', {}, b.e === 1 ? 'empate' : 'empates')), el('div', {}, R.foto ? imagen(R, 'esc-g') : mini(R), el('b', { class: 'tit' }, miles(b.p)), el('span', {}, `ganó ${n}`), el('small', {}, pct(b.p)))),
    barra(b), par(miles(b.gf), 'Goles', miles(b.gc), plural(b.pj, 'partido', 'partidos')), aca.pj > 0 && par(miles(aca.g), donde, miles(aca.p), `triunfos en ${plural(aca.pj, 'partido', 'partidos')}`), b.pj > 10 && par(diez.g, 'Los últimos diez', diez.p, diez.e ? `y ${plural(diez.e, 'empate', 'empates')}` : 'triunfos'), par(goleada(mg), 'Mayor goleada', goleada(mp, true)));
}

// Antes, la cuenta regresiva; con la pelota en juego, el marcador.
function cuandoJuega(x, real) {
  const c = el('div'), m = real && marcadorVivo(), ver = () => { const v = real && enVivo(); cuenta.hidden = !!v && (v.vivo.fase !== 'antes' || !!v.vivo.conf); }, cuenta = el('div', {}, cruceProximo(x)); poner(c, m, real && laTransmision(), cuenta); ver(); return alCambiar(c, ver);
}
export function diaDePartido(prueba) {
  const x = prueba ? proximo() : partidoDeHoy(); if (!x) return null;
  const R = x.R, ps = R ? R.ps.filter((p) => p.T.oficial) : [], b = balance(ps), fin = P.find((p) => p.f === hoyISO() && p.T.oficial), act = new Set(D.plantel.filter((p) => p.sit === 'plantel').map((p) => p.j)), js = jugadoresEn(ps).filter((y) => act.has(y.j.i)), ult = oficiales();
  const gol = [...js].sort((a, c) => c.g - a.g || a.pj - c.pj)[0], vid = resumenesDe((p) => p.R === R && p.res === 'G').slice(0, 3), noti = el('div'), pasado = ps.filter((p) => p.gl > p.gr).at(-1), nueva = D.C.filter((c) => c.hasta > D.anio && c.para === 'Jugador');
  if (esEquipo()) traerNoticias().then((l) => { const n = l.filter((y) => !['basquet', 'femenino', 'inferiores', 'otros'].includes(y.c)); if (n.length) poner(noti, sec('Lo último', listaNoticias(n.slice(0, 5)), enlace('#noticias', 'Todas las noticias', 'ver'))); });
  return [prueba && el('p', { class: 'duda' }, el('b', {}, 'Es una muestra. '), 'Así se va a ver el inicio el día que juegue Lanús. Se prende solo cuando se carga la hora del partido.'),
    el('section', { class: 'hoyjuega' }, el('div', { class: 'grito tit' }, fin ? 'Final' : 'Hoy juega Lanús'), fin ? el('a', { href: `#p/${fin.id}`, class: 'final' }, cruce(fin.R, el('span', { class: 'entre' }, el('b', {}, marcador(fin))), fin.cond === 'V', 'h2'), el('p', {}, `${fin.T.n}, ${fin.inst}`), el('p', { class: 'ver' }, 'Ver goles, cambios y tarjetas')) : cuandoJuega(prueba ? { ...x, f: hoyISO(), h: x.h || '21:15', muestra: true } : x, !prueba), gol?.g > 0 && gol.j.foto ? el('a', { href: `#j/${gol.j.id}`, class: `amenaza ${gol.j.foto === 2 ? 'recorte' : ''}` }, imagen(gol.j), el('span', {}, el('b', { class: 'tit' }, gol.j.n), `Le hizo ${plural(gol.g, 'gol', 'goles')} a ${x.n}${js.filter((y) => y.g === gol.g).length > 1 ? `, igual que ${js.filter((y) => y.g === gol.g && y !== gol).map((y) => y.j.n).join(' y ')}. Nadie del plantel le convirtió más.` : ': es el que más le convirtió del plantel.'}`)) : null),
    esEquipo() && el('div', { class: 'accesos' }, [[`#vivo/${R?.id ?? ''}`, 'Modo transmisión', 'Datos para leer al aire'], ['#zocalos', 'Zócalos', 'Datos para poner en pantalla'], ['#taller/guion', 'Guion', 'La previa, armada'], ['#taller/placas', 'Placas', 'Para redes y pantalla']].map(([h, t, s]) => el('a', { href: h }, el('b', { class: 'tit' }, t), el('span', {}, s)))),
    contadorYT(), el('div', { class: 'acciones' }, el('a', { class: 'boton', href: 'https://www.youtube.com/@momentogranate/live', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir nuestra transmisión'), !fin && !prueba && compartirBoton('Compartir', placa('proximo', x), 'hoy-juega-lanus'), enlace(`#previa/${x.k}`, 'La previa completa', 'boton claro')),
    luego(() => [ps.length > 0 && sec(`Contra ${x.n}`, enfrentados(R, x.n, ps, b, x.c), actual(ps) && el('p', {}, el('b', {}, 'Racha actual: '), actual(ps), '.'), b.nj > 0 && el('p', { class: 'chica' }, `Incluye ${plural(b.nj, 'partido no jugado', 'partidos no jugados')}, como los cuenta el club.`), enlace(`#r/${R.id}`, 'Ver el historial completo', 'ver')),
    R && sec('Para contar', frasesDe(frases(R, x.c).slice(2))),
    sec('Cómo llega Lanús', ultimos(ult), comoLlega(R)),
    hitosDe(6).length > 0 && sec('Lo que puede pasar hoy', el('ul', { class: 'lista' }, hitosDe(6).map(filaHito))),
    js.length > 0 && sec('El plantel contra este rival', el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goles'), deJug(js, 'g', 'goles', 5)), el('div', {}, el('h3', {}, 'Partidos'), deJug(js, 'pj', 'PJ', 5)))),
    verDisponibles().slice(0, 2), sumaOtros(R, x.n), suEquipo(R), suArbitro(x),
    ps.length > 0 && sec('Los últimos cinco entre los dos', filas(ps.slice(-5).reverse())),
    vid.length > 0 ? sec('Cuando le ganamos', tarjetas(vid)) : pasado && sec('El último triunfo', filas([pasado])),
    nueva.length > 0 && sec('La camiseta', percha(nueva)), noti,
    sec('Mientras tanto', el('div', { class: 'accesos' }, [['#desafio', 'Desafío del día', 'Adiviná el jugador'], ['#torneos27', 'La tabla', 'Posiciones y simulador']].map(([h, t, s]) => el('a', { href: h }, el('b', { class: 'tit' }, t), el('span', {}, s)))))], 'alto')]; // luego: los goles de los rivales llegan en la segunda parte de los datos
}
