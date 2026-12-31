// Tu carrera granate: una carrera inventada, de las inferiores al retiro. Al final se la compara con los números reales del club.
import { el, poner, miles, plural, mini } from './util.js';
import { D, C } from './datos.js';
import { cifra } from './vistas.js';
import { placaJuego } from './compartir.js';
import { mesa, final, tirar, uno, leer, guardar } from './mesa.js';

const POS = { ARQ: 'Arquero', DEF: 'Defensor', MED: 'Mediocampista', DEL: 'Delantero' };
const tope = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));

// ---------- Situaciones ----------
// si: cuándo puede salir. op: [lo que se elige, chance de que salga bien (o null si es seguro), lo bueno, lo malo].
// Cada final: [texto, { n: nivel, f: físico, h: hinchas, d: confianza del técnico, les: parte de la temporada perdida, pj, g }].
const S = (id, t, op, si = () => true, veces = 1) => ({ id, t, op, si, veces });
const joven = (c) => c.e <= 20, grande = (c) => c.e >= 30, hecho = (c) => c.pj >= 40, ataca = (c) => c.p === 'DEL' || c.p === 'MED';
const SITIOS = [
  S('pension', 'Estás en la pensión del club y extrañás a tu familia. El domingo hay entrenamiento optativo.', [['Me quedo a entrenar', null, ['El cuerpo técnico te vio solo en la cancha y lo anotó.', { d: 8, n: 2 }]], ['Viajo a mi casa', null, ['Volviste renovado y con la cabeza limpia.', { f: 5, n: 1 }]]], joven),
  S('cambiopuesto', 'El técnico te quiere probar en otro puesto. No es el tuyo.', [['Acepto', 0.6, ['Le encontraste la vuelta y ahora sos más completo.', { n: 5, d: 8 }], ['No te sentiste cómodo y perdiste ritmo.', { n: -1, d: 3 }]], ['Le digo que prefiero mi lugar', 0.45, ['Lo entendió y te dio la chance donde rendís.', { n: 2, d: 4 }], ['No le gustó. Vas al banco un tiempo.', { d: -10 }]]], (c) => c.e <= 24 && c.p !== 'ARQ'),
  S('estudio', 'Terminás el secundario o te entrenás doble turno.', [['Termino el secundario', null, ['Cumpliste con los dos. Tu vieja, orgullosa.', { d: 3, f: 2 }]], ['Doble turno', 0.6, ['Diste un salto físico.', { f: 6, n: 3 }], ['Te sobrecargaste y paraste un mes.', { f: -4, les: 0.15 }]]], joven),
  S('debutclasico', 'Se lesiona el titular en la semana del clásico con Banfield. El técnico te pregunta si estás.', [['Estoy', 0.55, ['Partidazo. La tribuna cantó tu apellido.', { h: 14, n: 3, d: 6 }], ['Te pesó y perdimos. Se habló toda la semana.', { h: -7, n: 1 }]], ['Prefiero ir de a poco', null, ['Fuiste al banco. Nadie se enojó, nadie se enteró.', { d: -4 }]]], (c) => c.e <= 23),
  S('representante', 'Un representante conocido te ofrece llevar tu carrera y te regala los botines.', [['Firmo con él', 0.5, ['Te ordenó los números y la cabeza.', { n: 2, f: 2 }], ['Filtró que te querías ir. A la gente no le cayó bien.', { h: -8 }]], ['Sigo con mi familia', null, ['Decisión tranquila.', { h: 3 }]]], (c) => c.e <= 23),
  S('penal', 'Último minuto, 0 a 0, penal para Lanús. El encargado no quiere patear.', [['Lo pateo yo, al medio', 0.72, ['El arquero se tiró. Gol y triunfo.', { h: 9, g: 1 }], ['El arquero se quedó parado. Qué bronca.', { h: -6 }]], ['Lo pateo yo, al ángulo', 0.62, ['Imposible de atajar. Se vino la cancha abajo.', { h: 12, g: 1, n: 1 }], ['Se fue por arriba.', { h: -6 }]], ['Que lo patee otro', null, ['Lo metió un compañero. Festejaste igual.', { d: -2 }]]], (c) => c.p !== 'ARQ' && c.pj > 15, 2),
  S('atajar', 'Definición por penales. Quinto tiro del rival: si lo atajás, pasamos.', [['Me tiro a la derecha', 0.4, ['¡Lo sacaste! Te llevaron en andas.', { h: 15, n: 2 }], ['Fue al otro lado. Nadie te reprocha nada.', { h: -1 }]], ['Espero hasta el final', 0.42, ['Aguantaste y lo tapaste con el pie.', { h: 15, n: 2 }], ['Pateó al ángulo.', { h: -1 }]]], (c) => c.p === 'ARQ' && c.pj > 10, 2),
  S('rodilla', 'Sentís una molestia en la rodilla y el sábado hay partido.', [['Juego infiltrado', 0.4, ['Aguantaste los 90. El vestuario te respeta.', { d: 9, h: 5, f: -4 }], ['Se rompió la rodilla. Varios meses afuera.', { f: -14, les: 0.6, n: -3 }]], ['Aviso y paro', null, ['Tres semanas y a otra cosa.', { les: 0.12, d: -2 }]]], (c) => c.e >= 19, 2),
  S('gimnasio', 'El preparador físico te arma un plan aparte para la pretemporada.', [['Lo hago entero', 0.75, ['Volaste todo el año.', { f: 9, n: 2 }], ['Te pasaste de carga y arrancaste cansado.', { f: -3 }]], ['Hago lo de todos', null, ['Cumpliste.', { f: 2 }]]], () => true, 2),
  S('noche', 'Cumpleaños de un compañero, dos días antes del partido.', [['Paso un rato', 0.55, ['Saludaste y a las doce estabas en tu casa.', { d: 1, f: 1 }], ['Apareció una foto a las cuatro de la mañana.', { h: -9, d: -9 }]], ['Me quedo en casa', null, ['Descansaste. El grupo te cargó un poco.', { f: 3 }]], ['Invito yo y cierro el lugar', 0.35, ['Unió al grupo y ganaron cinco seguidos.', { d: 6, n: 2, h: 2 }], ['Se enteró el presidente.', { d: -14, h: -4 }]]], (c) => c.e >= 19),
  S('banfield', 'Gol tuyo en el clásico. ¿Cómo lo festejás?', [['Me saco la camiseta', null, ['Amarilla y foto para siempre.', { h: 13, g: 1 }]], ['Dedo a la boca, mirando a la visita', 0.6, ['La gente lo pintó en una bandera.', { h: 17, g: 1 }], ['Te expulsaron y te dieron dos fechas.', { h: 8, g: 1, les: 0.05, d: -4 }]], ['Abrazo con todos', null, ['El técnico lo puso de ejemplo.', { h: 7, d: 5, g: 1 }]]], (c) => c.p !== 'ARQ' && c.pj > 10),
  S('silbidos', 'Racha mala. La platea te silba cada vez que la tocás.', [['La pido más', 0.5, ['La diste vuelta y terminaron aplaudiendo.', { h: 10, n: 3 }], ['Erraste dos y te sacaron.', { h: -6, d: -4 }]], ['Hablo con la prensa', 0.45, ['Fuiste honesto y se valoró.', { h: 5 }], ['Se entendió mal.', { h: -8 }]], ['Sigo callado', null, ['El tiempo acomodó las cosas.', { h: 1, n: 1 }]]], hecho),
  S('tecnico', 'Llega un técnico nuevo y arranca de cero con todos.', [['Me quedo después de hora', null, ['Le gustó tu actitud.', { d: 9, f: -1, n: 1 }]], ['Le pido una charla', 0.55, ['Te explicó qué quiere de vos.', { d: 11, n: 2 }], ['Le pareció apurado.', { d: -5 }]]], (c) => c.e >= 20, 3),
  S('renueva', 'Se termina tu contrato y el club te ofrece menos de lo que esperabas.', [['Firmo igual, por la camiseta', null, ['El anuncio explotó de corazones granates.', { h: 13 }]], ['Pido un poco más', 0.55, ['Llegaron a un acuerdo.', { h: 2, d: 2 }], ['Se estiró meses y te hicieron la cruz un rato.', { h: -8, les: 0.15 }]]], hecho, 2),
  S('juveniles', 'Te piden que hables con los pibes de las inferiores.', [['Voy todas las semanas', null, ['Los chicos te tienen de póster.', { h: 8, d: 3, f: -1 }]], ['Voy una vez', null, ['Se sacaron fotos y listo.', { h: 3 }]]], (c) => c.pj > 80),
  S('cinta', 'El capitán se va y el plantel te propone la cinta.', [['La acepto', 0.75, ['Capitán de Lanús. No se le explica a cualquiera.', { h: 12, d: 8, cap: 1 }], ['Te pesó al principio, pero la llevás.', { h: 5, n: -2, cap: 1 }]], ['Que la lleve otro', null, ['Hablás igual, sin cinta.', { d: 1 }]]], (c) => c.pj > 120 && !c.cap),
  S('altura', 'Partido de copa en la altura. Falta el aire y vamos empatando.', [['Presiono igual', 0.45, ['Forzaste el error y ganamos.', { h: 11, n: 2 }], ['Terminaste con calambres y te cambiaron.', { f: -5 }]], ['Bajo un cambio', null, ['Empate y a casa. Buen negocio.', { d: 4 }]]], hecho),
  S('gambeta', 'Mano a mano con el arquero, y un compañero solo al lado.', [['Defino yo', 0.55, ['Golazo.', { h: 7, g: 1, n: 1 }], ['La tapó. Tu compañero todavía te está pidiendo la pelota.', { d: -4, h: -3 }]], ['Se la doy', null, ['La empujó y te señaló a vos.', { d: 6, h: 3 }]]], ataca, 2),
  S('cruce', 'El delantero rival se te va solo. Sos el último.', [['Lo bajo', null, ['Roja, pero el resultado se mantuvo.', { h: 6, d: 2, les: 0.04 }]], ['Aguanto y le cierro el arco', 0.5, ['Se la sacaste limpia. Ovación.', { h: 9, n: 3 }], ['Te gambeteó y fue gol.', { h: -5, n: -1 }]]], (c) => c.p === 'DEF', 2),
  S('salida', 'El técnico te pide salir jugando desde el área, aunque presionen.', [['Salgo jugando', 0.6, ['Te animaste y el equipo creció.', { n: 5, d: 6 }], ['La perdiste en el área. Gol en contra.', { h: -8, d: 1 }]], ['Reviento cuando hace falta', null, ['La tribuna, tranquila.', { h: 3, d: -3 }]]], (c) => c.p === 'ARQ' || c.p === 'DEF'),
  S('redes', 'Una frase tuya en una nota se hace viral, sacada de contexto.', [['Aclaro en un video', 0.6, ['Quedó como una anécdota.', { h: 4 }], ['Lo empeoraste.', { h: -6 }]], ['Dejo que pase', null, ['A los tres días hablaban de otra cosa.', { h: -1 }]]], hecho),
  S('vecino', 'Un nene te reconoce en el barrio y te pide los botines.', [['Se los doy', null, ['Volviste a tu casa en medias. La foto dio la vuelta.', { h: 8 }]], ['Le firmo la remera', null, ['No se la sacó por una semana.', { h: 4 }]]], (c) => c.pj > 20),
  S('dieta', 'Pasaste los treinta. La nutricionista te arma un plan en serio.', [['Lo sigo al pie de la letra', null, ['Te sentís de 25.', { f: 10 }]], ['El asado no se negocia', null, ['El vestuario te banca, la balanza no.', { f: -5, d: 2, h: 2 }]]], grande),
  S('pibe', 'Un pibe de 19 juega en tu puesto y la rompe.', [['Le enseño todo', null, ['Se lo ganó, y lo dice en cada nota.', { h: 9, d: 5, les: 0.12 }]], ['Le peleo cada minuto', 0.5, ['Te mantuvo joven.', { n: 3, f: 2, d: 3 }], ['Te ganó el puesto.', { d: -9, les: 0.25 }]]], grande, 2),
  S('estatua', 'Los hinchas juntan plata para pintarte en un mural cerca de la cancha.', [['Voy a pintar con ellos', null, ['Quedaste lleno de pintura granate.', { h: 12 }]], ['Les mando una camiseta firmada', null, ['La enmarcaron al lado del mural.', { h: 6 }]]], (c) => c.h >= 70 && c.pj > 150),
  S('prestamo', 'El técnico te lo dice de frente: este año no vas a tener lugar. Hay un club del ascenso que te quiere a préstamo.', [['Me voy un año a jugar', null, ['Jugaste todos los domingos, en canchas de tierra y con hinchadas arriba tuyo. Volviste hecho.', { n: 7, f: 3, d: 10, h: -1, prest: 1, les: 1 }]], ['Me quedo a pelearla', 0.35, ['Te ganaste el lugar a pura insistencia.', { d: 18, n: 3, h: 5 }], ['Miraste casi todo desde el banco.', { d: -4, n: 1, les: 0.5 }]]], (c) => c.e >= 19 && c.e <= 27 && c.anios.at(-1)?.[1] < 14, 2),
  S('final', 'Final. En la charla técnica todos te miran a vos.', [['Hablo yo', 0.65, ['Salieron a comerse la cancha.', { h: 8, d: 5, tit: 0.12 }], ['Se te quebró la voz. Valió igual.', { h: 5 }]], ['Pongo un audio de las familias', null, ['No quedó nadie sin llorar.', { d: 6, tit: 0.07 }]]], (c) => c.pj > 100, 2),
];
const AFUERA = [['Europa', ['un club de Italia', 'un club de España', 'un club de Portugal', 'un club de Francia'], 74, 5], ['América', ['un club de Brasil', 'un club de México', 'un club de los Estados Unidos'], 68, 1], ['Grande', ['River', 'Boca', 'Racing', 'San Lorenzo', 'Independiente'], 66, -20], ['Banfield', ['Banfield'], 58, -55]];
const OBJ = [['Llegá a 200 partidos en Lanús', (c) => c.pj >= 200], ['Ganá dos títulos con Lanús', (c) => c.tit.length >= 2], ['Ganá una copa internacional con Lanús', (c) => c.tit.some((t) => /Sudamericana|Libertadores/.test(t[1]))], ['Terminá como ídolo', (c) => puntos(c) >= 190], ['Jugá en otro club, volvé y retirate en Lanús', (c) => c.vueltas > 0 && c.club === ''], ['Llegá a 250 partidos en Lanús', (c) => c.pj >= 250]];

export const crear = (e, libre) => Object.assign(e, { paso: 'alta', p: libre ? 'DEL' : uno(e, Object.keys(POS)), ob: libre ? null : Math.floor(tirar(e) * OBJ.length) });
export function arrancar(e, nom, num) { const p = e.p; Object.assign(e, { nom, num, e: 17, n: 34 + Math.floor(tirar(e) * 9), f: 78, h: 12, d: 40, pj: 0, g: 0, vi: 0, cap: 0, tit: [], af: [], club: '', vueltas: 0, anios: [], us: {}, p, pot: 50 + (tirar(e) + tirar(e)) * 21, paso: 'elige' }); proximo(e); }
function proximo(e) {
  e.res = null;
  if (e.e >= 32 && (e.e >= 41 || tirar(e) < 0.35 + (e.e - 32) * 0.12)) return (e.ev = { id: 'retiro' });
  if (!e.club && e.pj >= 30 && e.e >= 19 && e.e <= 31 && tirar(e) < 0.3) { const l = AFUERA.filter((x) => e.n >= x[2] - 6 && (x[0] !== 'Europa' || e.e < 28)); if (l.length) { const x = l.length > 1 && tirar(e) < 0.85 ? uno(e, l.filter((y) => y[0] !== 'Banfield')) : uno(e, l); return (e.ev = { id: 'oferta', q: x[0], club: uno(e, x[1]) }); } }
  const l = SITIOS.filter((s) => (e.us[s.id] ?? 0) < s.veces && s.si(e) && s.id !== e.ult); const s = uno(e, l.length ? l : SITIOS.filter((x) => x.veces > 1 && x.si(e))); e.us[s.id] = (e.us[s.id] ?? 0) + 1; e.ult = s.id; e.ev = { id: s.id };
}
// Lo que se lee y se elige en cada vuelta.
export function situacion(e) {
  const v = e.ev;
  if (v.id === 'retiro') return e.e >= 41 ? { t: 'El cuerpo dijo basta. Llegó la hora.', op: ['Me retiro'] } : { t: `Tenés ${e.e} años y las rodillas te hablan. ¿Un año más?`, op: ['Un año más', 'Me retiro en Lanús'] };
  if (v.id === 'oferta') return { t: v.q === 'Banfield' ? 'Suena el teléfono: te llama Banfield, con mucha plata.' : `${v.club[0].toUpperCase()}${v.club.slice(1)} quiere comprarte. El club te deja decidir.`, op: [v.q === 'Banfield' ? 'Los escucho y firmo' : 'Me voy', v.q === 'Banfield' ? 'Corto el teléfono' : 'Me quedo en Lanús'] };
  if (v.id === 'vuelta') return { t: `Pasaron ${v.a} años en ${v.club}: ${plural(v.pj, 'partido', 'partidos')}${e.p === 'ARQ' ? '' : ` y ${plural(v.g, 'gol', 'goles')}`}. Lanús te quiere de vuelta.`, op: ['Vuelvo a casa', 'Sigo afuera'] };
  const s = SITIOS.find((x) => x.id === v.id); return { t: s.t, op: s.op.map((o) => o[0]) };
}
const aplica = (e, x) => { e.n = tope(e.n + (x.n ?? 0), 20, 97); e.f = tope(e.f + (x.f ?? 0)); e.h = tope(e.h + (x.h ?? 0)); e.d = tope(e.d + (x.d ?? 0)); if (x.cap) e.cap = 1; e.g += x.g ?? 0; };
const GOL = { DEL: 0.36, MED: 0.12, DEF: 0.05, ARQ: 0 };
const TORNEOS = [['el campeonato', 0.022], ['la Copa Argentina', 0.028], ['la Copa Sudamericana', 0.028], ['la Copa Libertadores', 0.008]];
const crece = (e) => { const falta = Math.max(0, e.pot - e.n); e.n = tope(e.n + (e.e < 22 ? falta * 0.2 + 1.5 : e.e < 27 ? falta * 0.16 : e.e < 31 ? falta * 0.05 : -(e.e - 30) * 0.9 + (e.f - 60) * 0.03), 20, 97); e.f = tope(e.f - (e.e < 28 ? 0.5 : e.e < 32 ? 2.5 : 4)); };
export function decidir(e, i) {
  const v = e.ev; let x = {}, txt = '';
  if (v.id === 'retiro' && (e.e >= 41 || i === 1)) { e.paso = 'fin'; return; }
  if (v.id === 'oferta') {
    if (i === 0) { const q = AFUERA.find((y) => y[0] === v.q), a = 2 + Math.floor(tirar(e) * 3); let pj = 0, g = 0; for (let k = 0; k < a; k++) { crece(e); const p = Math.round(38 * tope((e.n - q[2] + 22) / 32, 0.15, 0.95) * (0.75 + tirar(e) * 0.25)); pj += p; g += Math.round(p * GOL[e.p] * (e.n / 78) ** 2 * (0.6 + tirar(e) * 0.8)); e.e++; } aplica(e, { h: q[3] }); e.af.push([v.club, a, pj, g]); e.club = v.club; e.ev = { id: 'vuelta', club: v.club, a, pj, g }; return; }
    x = { h: v.q === 'Banfield' ? 16 : 11, d: 4 }; txt = v.q === 'Banfield' ? 'Se filtró el audio donde cortás. Ya hay remeras.' : 'La gente te esperó en la puerta del entrenamiento.';
  } else if (v.id === 'vuelta') {
    if (i === 1 || e.e >= 38) { if (e.e >= 34) { e.paso = 'fin'; return; } const a = 2; let pj = 0, g = 0; for (let k = 0; k < a; k++) { crece(e); const p = Math.round(24 + tirar(e) * 12); pj += p; g += Math.round(p * GOL[e.p] * (e.n / 80) ** 2 * (0.6 + tirar(e) * 0.8)); e.e++; } const u = e.af.at(-1); u[1] += a; u[2] += pj; u[3] += g; aplica(e, { h: -6 }); e.ev = { ...v, a: u[1], pj: u[2], g: u[3] }; return; }
    e.club = ''; e.vueltas++; x = { h: 16, d: 14 }; txt = 'Volviste. La presentación fue con la cancha llena.';
  } else if (v.id === 'retiro') { x = { h: 3 }; txt = 'Un año más, con la vincha puesta.'; } else { const o = SITIOS.find((s) => s.id === v.id).op[i], bien = o[1] === null || tirar(e) < o[1], f = bien ? o[2] : o[3]; [txt, x] = f; e.bien = o[1] === null ? null : bien; }
  if (x.prest) { const pj = 22 + Math.floor(tirar(e) * 12); e.af.push(['el ascenso, a préstamo', 1, pj, Math.round(pj * GOL[e.p] * 0.7)]); }
  aplica(e, x); temporada(e, x, txt);
}
function temporada(e, x, txt) {
  const p = Math.round((30 + Math.floor(tirar(e) * 11)) * tope((e.n * 0.75 + e.d * 0.25 - 44) / 34, 0.02, 0.95) * (0.6 + 0.4 * tope(e.f / 70, 0, 1)) * (1 - (x.les ?? 0)) * (0.88 + tirar(e) * 0.12)), g = Math.round(p * GOL[e.p] * (e.n / 78) ** 2.2 * (0.55 + tirar(e) * 0.9)), vi = e.p === 'ARQ' ? Math.round(p * (0.2 + e.n / 420) * (0.8 + tirar(e) * 0.4)) : 0;
  e.pj += p; e.g += g; e.vi += vi; const plus = (p > 15 ? Math.max(0, e.n - 62) / 1500 : 0) + (x.tit ?? 0) / 2, t = [];
  if (p >= 5) for (const [n, pr] of TORNEOS) if (tirar(e) < pr + plus && t.length < 2) t.push(n);
  for (const n of t) e.tit.push([e.e, `${n[0].toUpperCase()}${n.slice(1)}`]);
  aplica(e, { h: (p > 25 ? 3 : p < 8 ? -2 : 0) + t.length * 9 + (e.p === 'DEL' && g >= 14 ? 6 : 0), d: (50 - e.d) * 0.25 + (p > 25 ? 3 : 0) });
  e.anios.push([e.e, p, e.p === 'ARQ' ? vi : g, t]); e.res = { txt, e: e.e, p, g: g + (x.g ?? 0), vi, t, bien: e.bien ?? null }; delete e.bien; crece(e); e.e++; e.paso = 'pasó';
}
export const seguir = (e) => { e.paso = 'elige'; proximo(e); };
export const puntos = (c) => c.pj * 0.3 + (c.p === 'ARQ' ? c.vi * 0.35 : c.g * { DEL: 0.5, MED: 0.9, DEF: 1.5 }[c.p]) + c.tit.length * 18 + c.h * 0.6 + (c.cap ? 10 : 0) - (c.af.some((x) => x[0] === 'Banfield') ? 60 : 0);
const ESCALA = [[260, 'Leyenda'], [190, 'Ídolo'], [130, 'Referente'], [80, 'Querido'], [40, 'Uno más del plantel'], [-999, 'Paso fugaz']];
export const como = (c) => ESCALA.find((x) => puntos(c) >= x[0])[1];
const frente = (k, n) => { const l = D.J.filter((j) => j.t[C[k]] > n).sort((a, b) => a.t[C[k]] - b.t[C[k]]); return [l.length + 1, l[0]]; };

export function micarrera(raiz) {
  mesa(raiz, { clave: 'micarrera', titulo: 'Tu carrera granate', sub: 'De las inferiores al retiro, en unos minutos', crear,
    reglas: ['Cada año te toca una situación y elegís qué hacer. Algunas decisiones son seguras; otras, una apuesta.', 'El nivel te hace jugar; el físico, durar; la confianza del técnico, ser titular; los hinchas, ser ídolo.', 'Si rendís, te van a querer comprar. Lo que hagas en otro club no suma en Lanús.', 'Al final te comparamos con los números reales de la historia del club. Todo lo demás es inventado.', 'En "El de hoy" a todos les toca el mismo puesto, el mismo talento y el mismo objetivo.'],
    pintar: (caja, e, m) => {
      const va = (f) => { f(); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); };
      if (e.paso === 'alta') {
        const g = leer('mg-micarrera-yo', ['', '10']), a = el('input', { type: 'text', class: 'entrada', maxlength: 16, 'aria-label': 'Tu apellido', placeholder: 'Tu apellido', autocomplete: 'off' }), n = el('input', { type: 'number', class: 'entrada', min: 1, max: 99, inputmode: 'numeric', 'aria-label': 'Tu número' }); a.value = g[0]; n.value = g[1];
        return poner(caja, el('form', { class: 'alta', onsubmit: (ev) => { ev.preventDefault(); const nom = a.value.trim() || 'Granate', num = tope(Math.round(+n.value) || 10, 1, 99); guardar('mg-micarrera-yo', [nom, String(num)]); va(() => arrancar(e, nom, num)); } },
          e.ob !== null && el('p', { class: 'objetivo' }, el('small', {}, 'Objetivo de hoy'), OBJ[e.ob][0]), el('div', { class: 'alta-dos' }, el('label', { class: 'campo' }, el('span', {}, 'Apellido'), a), el('label', { class: 'campo' }, el('span', {}, 'Número'), n)),
          m.libre ? el('div', { class: 'grupo suelto', role: 'group', 'aria-label': 'Puesto' }, Object.entries(POS).map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === e.p), onclick: () => { e.p = k; guardar('mg-micarrera-yo', [a.value, n.value]); m.guardar(); m.ver(); } }, t))) : el('p', {}, `Hoy te toca ser ${POS[e.p].toLowerCase()}.`), el('button', { type: 'submit', class: 'boton' }, 'Firmar con Lanús')));
      }
      const arq = e.p === 'ARQ', tabla = el('div', { class: 'desliza' }, el('table', { class: 'cuadro anios-c' }, el('thead', {}, el('tr', {}, ['Edad', 'PJ', arq ? 'Invictas' : 'Goles', 'Títulos'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, [...e.anios].reverse().map(([ed, p, g, t]) => el('tr', { class: t.length ? 'campeon' : '' }, el('td', {}, ed), el('td', {}, p), el('td', {}, g), el('td', {}, t.map((x) => x.replace(/^(el|la) /, '')).join(', ') || '-'))))));
      if (e.paso === 'fin') {
        const [pp, ap] = frente('pj', e.pj), k = arq ? 'vi' : 'g', mio = arq ? e.vi : e.g, [pg, ag] = frente(k, mio), ok = e.ob === null ? puntos(e) >= 190 : OBJ[e.ob][1](e), t = como(e), L = e.tit.length;
        m.cerrar(ok); // la primera vez guarda el resultado; después no hace nada
        const parecido = D.J.filter((j) => j.puesto === POS[e.p] && j.t[C.pj] >= 5).sort((a, b) => ((x) => x(a) - x(b))((j) => Math.abs(j.t[C.pj] - e.pj) / 10 + Math.abs(j.t[C[k]] - mio) / (arq ? 5 : 3)))[0];
        return poner(caja, final(m, { titulo: 'Tu carrera granate', numero: t, texto: `${e.nom}, el ${e.num}`, nombre: 'tu-carrera-granate', h: 'micarrera', extra: [e.ob !== null && el('p', { class: `objetivo ${ok ? 'si' : ''}` }, el('small', {}, ok ? 'Objetivo cumplido' : 'Objetivo sin cumplir'), OBJ[e.ob][0]),
          el('div', { class: 'cifras' }, cifra(e.pj, 'partidos'), cifra(mio, arq ? 'vallas invictas' : 'goles'), cifra(L, L === 1 ? 'título' : 'títulos'), cifra(e.e - 1, 'años al retirarte'))], imagen: () => placaJuego('Tu carrera granate', t, `${e.nom}, el ${e.num}`, [], [['Partidos en Lanús', e.pj], [arq ? 'Vallas invictas' : 'Goles', mio], ['Títulos', L], ['Puesto en partidos', `${pp}°`], [`Puesto en ${arq ? 'vallas invictas' : 'goles'}`, `${pg}°`]]) }),
          el('div', { class: 'ranking-c' }, el('p', {}, `Con ${plural(e.pj, 'partido', 'partidos')} quedarías ${pp}° en la historia de Lanús`, ap ? `, justo detrás de ${ap.n} (${miles(ap.t[C.pj])}).` : ', por encima de todos.'), mio > 0 && el('p', {}, `En ${arq ? 'vallas invictas' : 'goles'}, ${pg}°`, ag ? `, detrás de ${ag.n} (${miles(ag.t[C[k]])}).` : ', por encima de todos.'), parecido && el('a', { href: `#j/${parecido.id}`, class: 'hito' }, mini(parecido), el('span', {}, el('span', { class: 'sub' }, 'Al que más te pareciste'), el('span', { class: 'nom' }, parecido.n), el('span', { class: 'sub' }, `${plural(parecido.t[C.pj], 'partido', 'partidos')} y ${arq ? plural(parecido.t[C.vi], 'valla invicta', 'vallas invictas') : plural(parecido.t[C.g], 'gol', 'goles')}`)), el('span'))),
          e.af.length > 0 && el('p', {}, 'También jugaste en ', e.af.map(([c, a, p]) => `${c} (${plural(a, 'año', 'años')}, ${p} PJ)`).join(', '), '.'), tabla);
      }
      const barra = (t, v) => el('div', { class: 'barra-c' }, el('span', {}, t), el('i', {}, el('u', { estilo: { width: `${Math.round(v)}%` } })), el('b', {}, Math.round(v)));
      const tablero = el('div', { class: 'ficha-c' }, el('div', { class: 'camiseta-c', 'aria-hidden': 'true' }, el('b', {}, e.num)), el('div', {}, el('h2', { class: 'tit' }, e.nom), el('p', {}, `${POS[e.p]}, ${e.e} años${e.cap ? ', capitán' : ''}`), el('p', {}, `${plural(e.pj, 'partido', 'partidos')}, ${arq ? plural(e.vi, 'valla invicta', 'vallas invictas') : plural(e.g, 'gol', 'goles')}, ${plural(e.tit.length, 'título', 'títulos')}`)), el('div', { class: 'barras-c' }, barra('Nivel', e.n), barra('Físico', e.f), barra('Técnico', e.d), barra('Hinchas', e.h)));
      const obj = e.ob !== null && el('p', { class: 'chica' }, 'Objetivo: ', OBJ[e.ob][0].toLowerCase().replace('lanús', 'Lanús'), '.');
      if (e.paso === 'pasó') { const r = e.res; return poner(caja, tablero, obj, el('div', { class: `escena ${r.bien === null ? '' : r.bien ? 'bien' : 'mal'}` }, el('p', { class: 'dicho' }, r.txt), el('p', {}, `Temporada a los ${r.e}: ${plural(r.p, 'partido', 'partidos')}${arq ? ` y ${plural(r.vi, 'valla invicta', 'vallas invictas')}` : ` y ${plural(r.g, 'gol', 'goles')}`}.`), r.t.length > 0 && el('p', { class: 'copa-c' }, `¡Ganaron ${r.t.join(' y ')}!`), el('button', { type: 'button', class: 'boton', onclick: () => va(() => seguir(e)) }, 'Seguir')), e.anios.length > 1 && tabla); }
      const s = situacion(e); poner(caja, tablero, obj, el('div', { class: 'escena' }, el('p', { class: 'dicho' }, s.t), el('div', { class: 'opciones-c' }, s.op.map((t, i) => el('button', { type: 'button', onclick: () => va(() => decidir(e, i)) }, t)))), e.anios.length > 0 && tabla);
    } });
}
export const _objetivos = OBJ;
