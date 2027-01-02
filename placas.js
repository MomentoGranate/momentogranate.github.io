// Lo que dice cada imagen para compartir: toma los datos de la base y se los pasa a los moldes de app/moldes.js.
// Se baja recién al compartir. Se llama con placa('cual', datos…) de app/compartir.js. f: post, historia o pantalla.
import { ruta, miles, signo, plural, apellido, ESCUDO_SUELTO } from './util.js';
import { D, C, P, agrupar, balance, primeros } from './datos.js';
import { CARAS, CARA_BAJA, CARA_MUY_BAJA } from './caras.js';
import { MARCOS, OTRAS } from './marcos.js';
import { prendaDe } from './portadas.js';
import { hoyISO } from './extras.js';
import { diaMes } from './efemerides.js';
import { disponibles } from './diapartido.js';
import { enLineas, dibujarOnce } from './formacion.js';
import * as M from './moldes.js';

const LANUS = 'medios/placas/lanus.webp', WEB = 'momentogranate.github.io';
const ape = (j) => apellido(j.pl?.n ?? j.n, primeros()), suyos = (x) => (x.k === 'j' ? x.ap.filter((y) => y[1][1] !== 2).map((y) => y[0]) : x.ps ?? []);
// La camiseta que se usó en esos partidos; si no se sabe, el escudo.
const prenda = (ps, arq) => { const c = prendaDe(ps, arq); return { tipo: 'prenda', src: c ? `medios/c/${c.id}.webp` : LANUS }; };
const foto = (x) => (x.foto === 2 ? { src: ruta(x), tipo: 'recorte' } : x.foto ? { src: ruta(x), cara: CARAS[`${x.k}/${x.id}`] ? CARAS[`${x.k}/${x.id}`] / 100 : undefined } : prenda(suyos(x), x.arquero));
// Otra foto del Museo, de la época del equipo, para no repetir la de la ficha
const otra = (j, anio) => { const o = j.foto === 1 && OTRAS[j.id]?.find(([a, b]) => anio >= a && anio <= b); return o ? { src: `medios/otras/${j.id}-${o[2]}.webp`, marco: o[3] } : null; };
const definido = (f) => { if (f.cara === undefined) delete f.cara; return f; };
const escudo = (R, n) => (R?.foto ? ruta(R) : ESCUDO_SUELTO[R?.id] ?? `letra:${(R?.n ?? n)[0]}`);
const corto = (R, n) => D.c27.find((c) => R && c[2] === R.i)?.[1] ?? (R?.n ?? n).replace(/ \(.*/, '');
const lados = (R, n, c) => (c === 'V' ? [escudo(R, n), LANUS] : [LANUS, escudo(R, n)]);
const nombre = (T) => `${T.n} ${T.anio}`, fecha = (f) => `${diaMes(f.slice(5))} de ${f.slice(0, 4)}`;
// El que hizo más goles de Lanús en el partido. Si empatan varios, uno que tenga foto.
const figura = (p) => { const l = [...agrupar(p.goles.filter((g) => g[0] === 0 && !g[4] && typeof g[2] === 'number'), (g) => g[2])].map(([i, g]) => ({ j: D.J[i], n: g.length })).sort((a, b) => b.n - a.n), m = l.filter((x) => x.n === l[0].n); return m.find((x) => x.j.foto) ?? m[0]; };
const fotoDe = (p) => { const x = figura(p); return x?.j.foto ? foto(x.j) : prenda([p]); };
const CUANTOS = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];

// Un día como hoy, cuando es un partido
const FRASE = { 'Título': () => 'Lanús campeón', Ascenso: () => 'Lanús ascendió', Goleada: (p) => `Goleada a ${corto(p.R)}`, 'Clásico': () => 'Clásico ganado a Banfield', Copas: (p) => `Triunfo ante ${corto(p.R)}`, Goleador: (p, j) => `${figura(p).n} goles de ${ape(j)}`, Partido: (p) => `${{ G: 'Triunfo ante', E: 'Empate con', P: 'Derrota ante' }[p.res]} ${corto(p.R)}` };
function deFecha(x, f) {
  const p = FRASE[x.tipo] && x.h.startsWith('#p/') && P.find((y) => y.id === x.h.slice(3));
  if (!p) return M.dato({ tema: `Un día como hoy, en ${x.a}`, frase: x.t, foto: foto(x.e) }, f);
  const v = p.cond === 'V', fi = figura(p), [L, V] = lados(p.R, '', p.cond), par = (a, b) => (v ? [b, a] : [a, b]), pen = p.pl !== null && p.pl !== undefined && p.pr !== null;
  return M.fechaPartido({ L, V, goles: par(p.gl, p.gr), dia: fecha(p.f), frase: FRASE[x.tipo](p, x.e), linea: pen ? `${nombre(p.T)}. En los penales, ${par(p.pl, p.pr).join('-')}` : ['Título', 'Ascenso', 'Goleador'].includes(x.tipo) || !(fi?.n > 1) ? nombre(p.T) : `${fi.j.n} hizo ${CUANTOS[fi.n] ?? fi.n} goles`, foto: fotoDe(p) }, f);
}

// ---------- El partido que viene ----------
// Hoy juega: uno de los seis de ROTAN. Lo decide la fecha del torneo, así todos ven el mismo. Se saltea al que no está.
export function quienVa(x) {
  const { fuera, vivos } = disponibles(), no = new Set([...fuera.map((b) => b.j.id), ...vivos.filter((v) => v.T.n === x.t).flatMap((v) => v.susp.map((s) => s.j.id))]), si = new Set(D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null).map((p) => D.J[p.j].id));
  const l = Object.keys(M.ROTAN), n = +(x.i.match(/\d+/)?.[0] ?? x.k); for (let i = 0; i < l.length; i++) { const id = l[(n + i) % l.length]; if (si.has(id) && !no.has(id)) return id; } return null;
}
const SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
// El día sale solo cuando está confirmado: la fecha del fixture es la del domingo de la jornada.
function delProximo(x, f) {
  const [L, V] = lados(x.R, x.n, x.c), hoy = x.f === hoyISO() && !!x.h, si = !!x.h && x.e !== 'CONFIRMAR', d = { L, V, rival: corto(x.R, x.n), torneo: [x.t, x.i && x.i[0].toLowerCase() + x.i.slice(1)].filter(Boolean).join(', '), hora: x.h, hoy: hoy ? 1 : 0, dia: si ? `${SEMANA[new Date(`${x.f}T12:00:00`).getDay()]} ${diaMes(x.f.slice(5))}` : '' };
  if (f === 'pantalla') return M.cruce({ tema: hoy ? 'Hoy juega Lanús' : 'Próximo partido', L: { n: x.c === 'V' ? d.rival : 'Lanús', src: L }, V: { n: x.c === 'V' ? 'Lanús' : d.rival, src: V }, grande: hoy ? x.h : '', lineas: [d.torneo, !hoy && (si ? `${d.dia}, ${x.h}` : 'Día y hora a confirmar')].filter(Boolean) }, f);
  const j = hoy && quienVa(x); return j ? M.proximo({ ...d, jugador: j }, f) : M.proximoB(d, f);
}

// ---------- Juegos ----------
const COPAS = { 'el campeonato': 'campeonato.png', 'la Copa Argentina': 'argentina.png', 'la Copa Sudamericana': 'sudamericana.svg', 'la Copa Libertadores': 'libertadores.svg', 'la liga': 'liga-afuera.svg', 'la copa': 'copa-afuera.svg', 'la Copa América': 'copa-america.svg', 'el ascenso': 'ascenso.svg' };
const marcaR = (r) => (r.id.startsWith('club-') ? `medios/o/${r.id.slice(5)}.webp` : r.id.startsWith('gol-') ? `medios/r/${r.id.slice(4)}.webp` : null);

const HACE = {
  jugador: (f, j) => { const t = j.t, l = (j.arquero ? [[t[C.vi], 'invictas', 'invicta'], [t[C.gan], 'triunfos', 'triunfo']] : [[t[C.g], 'goles', 'gol'], [t[C.a], 'asistencias', 'asistencia'], [t[C.gan], 'triunfos', 'triunfo']]).filter((x) => x[0]).slice(0, 2); return M.jugador({ nombre: j.pl?.n ?? j.n, apellido: ape(j), cifras: [[t[C.pj], 'partidos', 'partido'], ...l].map(([n, a, b]) => [miles(n), n === 1 ? b : a]), foto: foto(j) }, f); },
  dato: (f, tema, frase, x) => M.dato({ tema, frase, foto: !x ? null : x.k === 'r' ? { src: escudo(x), tipo: 'escudos' } : x.k === 'a' ? { src: LANUS, tipo: 'prenda' } : foto(x) }, f),
  fecha: (f, x) => deFecha(x, f),
  anio: (f, { a, b, goleador, ps }) => M.anio({ anio: String(a), g: b.g, e: b.e, p: b.p, lineas: [`${plural(b.pj, 'partido', 'partidos')}, ${plural(b.gf, 'gol', 'goles')} a favor y ${b.gc} en contra`, goleador && `Goleador: ${goleador.j.n}, con ${goleador.n}`].filter(Boolean), foto: goleador?.j.foto ? foto(goleador.j) : prenda(ps) }, f),
  // Solo el año de nacimiento, nunca la fecha entera
  vida: (f, { anio, titulos, b, gol, pj, ps }) => { const x = gol ?? pj; return M.anio({ anio, cursiva: 'Mi vida granate', g: b.g, e: b.e, p: b.p, lineas: [titulos ? `Vi ${plural(titulos, 'título', 'títulos')} y ${plural(b.pj, 'partido', 'partidos')}` : plural(b.pj, 'partido oficial', 'partidos oficiales'), gol && `Mi goleador: ${gol.j.n}, con ${gol.g}`].filter(Boolean), foto: x?.j.foto ? foto(x.j) : prenda(ps) }, f); },
  // l: [{ j, n }] de mayor a menor. Los que empatan llevan el mismo número.
  mi2027: (f, { r, jugador: j, copas, aciertos }) => M.pronostico({ anio: '2027', aciertos, puesto: `${r.puesto}°`, clasicos: `${r.clas} de 2`, goleador: ape(j), goles: plural(r.n, 'gol', 'goles'), copas, foto: definido(foto(j)), web: `${WEB}/mi2027` }, f),
  ranking: (f, tema, grande, l) => M.lista({ tema, grande: String(grande), apellido: 1, nros: l.map((x) => l.findIndex((y) => y.n === x.n) + 1), filas: l.map((x, i) => [x.j.pl?.n ?? x.j.n, [miles(x.n)], x.n === l[0].n, ape(x.j)]), foto: foto(l[0].j) }, f),
  // l: los de la tabla de app/temporada27.js
  tabla: (f, tema, grande, l) => M.lista({ tema, grande, cab: ['Puntos', 'Dif.'], escudos: l.map((x) => (x.c.yo ? LANUS : escudo(x.c.R ?? { id: x.c.id, n: x.c.n }))), filas: l.map((x) => [x.c.n, [x.pts, signo(x.gf - x.gc)], x.c.yo]) }, f),
  once: (f, tema, grande, pie, puestos, anio = 9999) => { const a = enLineas(puestos.filter((x) => x.j)), mezcla = a.once.some((x) => x.j.foto !== 2); // con fotos de distinta época, los del plantel actual van con la del Museo
    return dibujarOnce(f, { nombre: tema, grande: grande.toUpperCase(), lineas: a.lineas, pie: [pie, WEB], once: a.once.map((x) => ({ ...x, n: ape(x.j), foto: { cara: CARA_MUY_BAJA.has(x.j.id) ? 0.36 : CARA_BAJA.has(x.j.id) ? 0.28 : undefined, marco: x.j.foto ? MARCOS[x.j.id] : undefined, ...(otra(x.j, anio) ?? (mezcla && x.j.foto === 2 && MARCOS[x.j.id] ? { src: `medios/m/${x.j.id}.webp` } : definido(foto(x.j)))) } })) }); },
  pregunta: (f, q, resp) => M.pregunta(q, f, resp),
  proximo: (f, x) => delProximo(x, f),
  // El resultado va sin goleadores ni minutos
  resultado: (f, { R, n, c, goles, tema, lineas, p }) => { const [a, b] = lados(R, n, c), fo = p ? fotoDe(p) : prenda([oficialesUlt()]); return M.cruce({ tema, L: { src: a }, V: { src: b }, marcador: (c === 'V' ? [goles[1], goles[0]] : goles).map(String), foto: fo.src, foto2: fo.tipo, cara: fo.cara, lineas }, f); },
  historial: (f, x) => { const b = balance(x.R ? x.R.ps.filter((y) => y.T.oficial) : []), [a, v] = lados(x.R, x.n, x.c), r = corto(x.R, x.n); return M.cruce({ tema: 'El historial', L: { n: x.c === 'V' ? r : 'Lanús', src: a }, V: { n: x.c === 'V' ? 'Lanús' : r, src: v }, cifras: [[miles(b.g), b.g === 1 ? 'ganado' : 'ganados'], [miles(b.e), b.e === 1 ? 'empatado' : 'empatados'], [miles(b.p), b.p === 1 ? 'perdido' : 'perdidos']], lineas: [plural(b.pj, 'partido oficial', 'partidos oficiales')] }, f); },
  reto: (f, d) => M.reto({ ...d, enlace: WEB }, f),
  // l: hasta nueve figuritas del álbum ya pegadas
  figuritas: (f, { pc, sub, l }) => M.figuritas({ pc, sub, enlace: WEB, l: l.map((x) => ({ src: `medios/j/${x.id}.webp`, n: ape(x.x), r: x.r, cara: CARA_MUY_BAJA.has(x.id) ? 0.36 : CARA_BAJA.has(x.id) ? 0.28 : 0.2 })) }, f),
  tablero: (f, { puntos, bien, F, K, celdas }) => M.tablero({ puntos: miles(puntos), sub: `${bien} de 9 casilleros`, enlace: WEB, col: K.map((r) => [marcaR(r), r.c]), fila: F.map((r) => [marcaR(r), r.c]), celdas }, f),
  carrera: (f, { apellido: a, num, nivel, arq, cifras, tit }) => M.carrera({ apellido: a, num, nivel, camiseta: `medios/c/titular-${arq ? 'arquero' : 'jugador'}-2027.webp`, cifras: cifras.map(([n, t]) => [typeof n === 'number' ? miles(n) : n, t]), copas: Object.entries(COPAS).map(([t, s]) => [`hoy-${s}`, tit.filter((x) => x === t).length]).filter((x) => x[1]) }, f),
};
const oficialesUlt = () => P.filter((p) => p.T.oficial).at(-1);
export async function dibujar(cual, f, ...a) { await M.letras(); return HACE[cual](f, ...a.map((x) => (typeof x === 'function' ? x() : x))); }
