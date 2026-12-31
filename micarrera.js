// Tu carrera granate: una carrera inventada, de las inferiores al retiro. Al final se la compara con los números reales del club.
// Cada año: dos consignas (app/consignas.js), a veces una oferta o una lesión, y el resumen de la temporada. Los dibujos están en app/trofeos.js.
import { el, poner, miles, plural, mini, quieto, papelitos } from './util.js';
import { D, C } from './datos.js';
import { cifra } from './vistas.js';
import { placaJuego } from './compartir.js';
import { mesa, final, tirar, uno, leer, guardar } from './mesa.js';
import { CONSIGNAS, puede } from './consignas.js';
import { copaDe, nombreCopa, temaDe, curva } from './trofeos.js';

const VERSION = 2, POS = { ARQ: 'Arquero', DEF: 'Defensor', MED: 'Mediocampista', DEL: 'Delantero' }, PIE = { D: 'Diestro', Z: 'Zurdo', A: 'Las dos' };
const tope = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n)), mayus = (t) => `${t[0].toUpperCase()}${t.slice(1)}`;
export const plata = (v) => (Math.round(v) < 1 ? 'US$\u00a00' : v < 1000 ? `US$\u00a0${miles(Math.round(v))}\u00a0mil` : `US$\u00a0${(v / 1000).toLocaleString('es-AR', { maximumFractionDigits: v < 10000 ? 1 : 0 })}\u00a0M`);

// ---------- Los clubes que pueden llamar: nombre, escudo, nivel, grupo y zona (letras de app/consignas.js) ----------
const EU = 'F X EUR I', EH = 'F X EUR', AR = 'F', AM = 'F X', BR = 'F X I';
export const CLUBES = [['Genoa', 782, 76, 'eu', EU], ['Betis', 878, 80, 'eu', EH], ['Porto', 220, 82, 'eu', EU], ['Benfica', 221, 83, 'eu', EU], ['Juventus', 802, 86, 'eu', EU], ['Lazio', 225, 82, 'eu', EU], ['Udinese', 942, 76, 'eu', EU], ['Torino', 934, 77, 'eu', EU], ['Bologna', 1092, 79, 'eu', EU], ['Parma', 1254, 75, 'eu', EU], ['Real Sociedad', 886, 80, 'eu', EH], ['Getafe', 1173, 76, 'eu', EH], ['Granada', 786, 73, 'eu', EH], ['Elche', 744, 73, 'eu', EH], ['Braga', 1305, 77, 'eu', EU], ['Olympiakos', 1244, 77, 'eu', EU], ['Fiorentina', 652, 80, 'eu', EU],
  ['Cruzeiro', 203, 76, 'am', BR], ['Gremio', 188, 75, 'am', BR], ['Flamengo', 168, 81, 'am', BR], ['Palmeiras', 261, 81, 'am', BR], ['Santos', 262, 73, 'am', BR], ['Corinthians', 151, 75, 'am', BR], ['Toluca', 216, 73, 'am', AM], ['Cruz Azul', 724, 73, 'am', AM], ['Tigres', 931, 74, 'am', AM], ['Santos Laguna', 176, 69, 'am', AM], ['Atlanta United', 678, 68, 'am', BR], ['Columbus Crew', 716, 68, 'am', BR], ['Colorado Rapids', 1122, 65, 'am', BR], ['Colo Colo', 228, 67, 'am', AM], ['Universidad de Chile', 171, 65, 'am', AM], ['Nacional', 184, 67, 'am', AM], ['Olimpia', 169, 65, 'am', AM], ['Libertad', 163, 64, 'am', AM], ['Cerro Porteño', 167, 64, 'am', AM],
  ['River', 50, 76, 'gr', AR], ['Boca', 67, 76, 'gr', AR], ['Racing', 43, 72, 'gr', AR], ['Independiente', 46, 69, 'gr', AR], ['San Lorenzo', 48, 67, 'gr', AR], ['Estudiantes', 42, 69, 'gr', AR], ['Banfield', 28, 62, 'ba', AR],
  ['Temperley', 82, 47, 'as', AR], ['Quilmes', 21, 50, 'as', AR], ['Los Andes', 80, 46, 'as', AR], ['Almagro', 68, 46, 'as', AR], ['Chacarita', 66, 48, 'as', AR], ['Deportivo Morón', 86, 46, 'as', AR], ['Atlanta', 45, 47, 'as', AR], ['Talleres de Escalada', 62, 45, 'as', AR]].map(([n, esc, niv, gr, zona]) => ({ n, esc, niv, gr, zona: zona.split(' ') }));
const LANUS = { n: 'Lanús', niv: 62, gr: '', zona: [] }, club = (e) => CLUBES[e.club - 1] ?? LANUS, num = (c) => CLUBES.indexOf(c) + 1; // e.club: 0 es Lanús
const HACIA = { eu: 3, am: 0, gr: -14, ba: -48, as: 0 }; // cómo lo toman los hinchas
const LESIONES = [['Desgarro en el isquiotibial', 18], ['Esguince de tobillo', 16], ['Pubalgia', 28], ['Fractura en un dedo del pie', 22], ['Rotura de meniscos', 38], ['Rotura de ligamentos cruzados', 80], ['Desgarro en el gemelo', 16], ['Luxación de hombro', 26]];
const GOL = { DEL: 0.36, MED: 0.12, DEF: 0.05, ARQ: 0 }, PASE = { DEL: 0.15, MED: 0.17, DEF: 0.06, ARQ: 0 };
const TORNEOS = [['el campeonato', 0.02], ['la Copa Argentina', 0.026], ['la Copa Sudamericana', 0.026], ['la Copa Libertadores', 0.007]];

const OBJ = [['Jugá 150 partidos en Lanús', (c) => c.pj >= 150], ['Salí campeón con Lanús', (c) => enLanus(c).length > 0], ['Ganá dos títulos con Lanús', (c) => enLanus(c).length >= 2], ['Ganá una copa internacional con Lanús', (c) => enLanus(c).some((t) => /Sudamericana|Libertadores/.test(t[1]))], ['Terminá como ídolo', (c) => puntos(c) >= 190], ['Jugá en otro club, volvé y retirate en Lanús', (c) => c.vueltas > 0 && !c.club], ['Llegá a 250 partidos en Lanús', (c) => c.pj >= 250], ['Llegá a valer 8 millones de dólares', (c) => Math.max(...c.vals) >= 8000], ['Jugá en la Selección', (c) => c.sel > 0], ['Sé capitán de Lanús', (c) => c.cap > 0]];
const enLanus = (c) => c.tit.filter((t) => !t[2]);

export const crear = (e, libre) => Object.assign(e, { v: VERSION, paso: 'alta', p: libre ? 'DEL' : uno(e, Object.keys(POS)), pie: 'D', ob: libre ? null : Math.floor(tirar(e) * OBJ.length) });
export function arrancar(e, nom, dorsal) {
  Object.assign(e, { nom, num: dorsal, e: 17, n: 36 + Math.floor(tirar(e) * 9), f: 78, c: 66, h: 12, d: 42, pj: 0, g: 0, a: 0, vi: 0, afpj: 0, afg: 0, afa: 0, afvi: 0, cap: 0, tur: 0, sel: 0, tit: [], les: [], club: 0, etapas: [[0, 17, 0, 0, 0]], vueltas: 0, anios: [], us: {}, plata: 0, sueldo: 6, vals: [], pot: 52 + (tirar(e) + tirar(e)) * 21, mi: 0, yr: null, av: null, paso: 'elige' });
  e.val = valor(e); e.vals.push(e.val); nuevoAnio(e); proximo(e);
}
const nuevoAnio = (e) => { e.mi = 0; e.yr = { l: 0, g: 0, a: 0, t: 0, les: null }; };
// En miles de dólares: sube con el nivel, baja con la edad, y pesa más si juega en Europa.
function valor(e) { const x = 95 * Math.exp((e.n - 45) * 0.122) * (e.e <= 21 ? 1.35 : e.e <= 26 ? 1.2 : e.e <= 29 ? 0.95 : e.e <= 31 ? 0.62 : e.e <= 33 ? 0.34 : e.e <= 35 ? 0.16 : 0.06) * (0.65 + (e.anios.at(-1)?.[2] ?? 6) / 75) * ({ eu: 1.35, gr: 1.12, am: 1.05 }[club(e).gr] ?? 1); return x < 1000 ? Math.max(20, Math.round(x / 10) * 10) : Math.round(x / 100) * 100; }

// ---------- Qué pasa ahora ----------
function mercado(e) {
  const c = club(e), libres = (gr) => CLUBES.filter((x) => gr.includes(x.gr) && x !== c && e.n >= x.niv - 7 && e.n <= x.niv + 16);
  if (e.prest) return null;
  if (!e.club && e.pj < 14 && e.e >= 18 && e.e <= 21 && tirar(e) < 0.4) { const l = CLUBES.filter((x) => x.gr === 'as'), a = uno(e, l), b = uno(e, l.filter((x) => x !== a)); return { id: 'prestamo', l: [num(a), num(b)] }; }
  const pasó = e.anios.length - (e.ultO ?? -9) < 2; if (pasó) return null;
  if (!e.club && (e.pj < 25 || e.e > 33 || tirar(e) > 0.33 + (e.n > 74 ? 0.12 : 0))) return null;
  if (e.club && tirar(e) > (e.e >= 31 ? 0.6 : 0.36)) return null;
  const l = [], gr = e.e <= 28 ? ['eu', 'eu', 'am', 'gr'] : e.e <= 31 ? ['am', 'am', 'gr'] : ['am', 'gr'];
  if (!e.club && tirar(e) < 0.1) l.push(CLUBES.find((x) => x.gr === 'ba'));
  for (let i = 0, n = 1 + Math.floor(tirar(e) * 3); i < n * 2 && l.length < n; i++) { const o = libres([uno(e, gr)]).filter((x) => !l.includes(x)); if (o.length) l.push(uno(e, o)); }
  if (!l.length && !e.club) return null; e.ultO = e.anios.length;
  return { id: 'oferta', l: l.map((x) => { const v = e.val * (0.85 + tirar(e) * 0.5); return [num(x), v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100, Math.max(20, Math.round((e.sueldo * 1.5 + e.val * (x.gr === 'eu' ? 0.16 : x.gr === 'ba' ? 0.14 : 0.1)) / 10) * 10)]; }), vuelta: e.club > 0 };
}
function proximo(e) {
  e.paso = 'elige';
  if (e.mi === 0) {
    if (!e.ley && e.e >= 33 && (e.e >= 36 || e.f < 34 || tirar(e) < 0.35)) return (e.ev = { id: 'retiro' }); // se pregunta una sola vez
    const o = mercado(e); if (o) return (e.ev = o);
  } else if (tirar(e) < tope(0.05 + (72 - e.f) * 0.0035 + (40 - e.c) * 0.001 + (e.e - 28) * 0.004, 0.03, 0.3)) { const [t, l] = LESIONES[Math.floor(tirar(e) ** 1.2 * LESIONES.length)]; return (e.ev = { id: 'lesion', t, l }); }
  const z = club(e).zona, l = CONSIGNAS.filter((q) => q.tema !== e.tema && puede(q, e, z)), sel = l.find((q) => q.tema === 'seleccion' && !e.sel);
  // las del puesto, la edad y el lugar salen más seguido que las generales
  const peso = (q) => (1 + (q.si.pos?.length === 1 ? 1.3 : 0) + (q.si.donde ? 0.8 : 0) + (q.si.a - q.si.de < 12 ? 0.8 : 0) + (q.si.tur || q.si.cap ? 5 : 0)) / (1 + 3 * (e.us[q.id] ?? 0)); let u = tirar(e) * l.reduce((s, q) => s + peso(q), 0);
  const q = sel && tirar(e) < 0.6 ? sel : l.find((x) => (u -= peso(x)) <= 0) ?? l[0] ?? CONSIGNAS.find((x) => !x.si.pos && x.si.de === 17 && x.si.a === 45);
  e.us[q.id] = (e.us[q.id] ?? 0) + 1; e.tema = q.tema; e.ev = { id: 'q', q: q.id };
}
// Lo que se lee y se elige. Cada opción: texto, y si hace falta club, línea chica y escudo.
export function situacion(e) {
  const v = e.ev, c = club(e);
  if (v.id === 'retiro') return { tema: 'grande', t: `Tenés ${e.e} años y las rodillas te hablan. ¿Cómo querés terminar?`, op: [{ t: 'Sigo hasta que el cuerpo aguante', s: 'No se pregunta más: seguís mientras te dé' }, { t: 'Esta es mi última temporada', s: 'Una vuelta más y colgás los botines' }, e.club && { t: 'Vuelvo a Lanús para despedirme', s: 'Seguís ahí mientras te dé', lanus: 1 }].filter(Boolean) };
  if (v.id === 'lesion') { const n = Math.round(v.l * 0.36); return { tema: 'medico', t: `${v.t}. Unos ${plural(n, 'partido', 'partidos')} afuera.`, op: [{ t: 'Rehabilitación completa', s: 'Volvés cuando dice el médico' }, { t: 'Apuro la vuelta', s: 'Si sale bien, perdés la mitad. Si no, es peor' }] }; }
  if (v.id === 'prestamo') return { tema: 'mercado', t: 'No sumás minutos en Primera. Te quieren a préstamo por un año.', op: [...v.l.map((i) => ({ t: `Me voy a ${CLUBES[i - 1].n}`, club: i, s: 'Un año, para jugar todos los fines de semana' })), { t: 'Me quedo a pelearla', s: 'En Lanús, desde atrás', lanus: 1 }] };
  if (v.id === 'oferta') return { tema: 'mercado', t: v.l.length === 0 ? `Lanús te quiere de vuelta. ¿Dejás ${c.n}?` : v.l.length > 1 ? `Sonó el teléfono ${v.l.length === 2 ? 'dos' : 'tres'} veces. ¿Qué hacés?` : `${CLUBES[v.l[0][0] - 1].n} te quiere.`, op: [...v.l.map(([i, m, s]) => ({ t: CLUBES[i - 1].n, club: i, s: `Ofrece ${plata(m)}. Sueldo: ${plata(s)} por año` })), v.vuelta ? { t: 'Vuelvo a Lanús', s: `Sueldo: ${plata(deCasa(e))} por año`, lanus: 1 } : null, { t: `Me quedo en ${c.n}`, club: e.club || null, lanus: e.club ? 0 : 1, s: `Sueldo: ${plata(e.sueldo)} por año` }].filter(Boolean) };
  const q = CONSIGNAS[v.q]; return { tema: q.tema, t: q.t, op: q.op.map((o) => ({ t: o.t })) };
}
const deCasa = (e) => Math.max(20, Math.round((e.val * 0.07 + 30) / 10) * 10);
const QUE = { n: 'Nivel', f: 'Físico', c: 'Cabeza', d: 'Técnico', h: 'Hinchas' };
function aplica(e, x) {
  const antes = { ...e }; e.n = tope(e.n + (x.n ?? 0), 20, 97); for (const k of ['f', 'c', 'd', 'h']) e[k] = tope(e[k] + (x[k] ?? 0));
  e.plata = Math.max(0, e.plata + (x.p ?? 0)); if (x.cap) e.cap = 1; e.tur = tope(e.tur + (x.tur ?? 0), 0, 9); e.sel += x.sel ?? 0; e.yr.g += x.g ?? 0; e.yr.a += x.a ?? 0; e.yr.l += (x.l ?? 0) / 100; e.yr.t += (x.t ?? 0) / 100;
  return [...Object.keys(QUE).map((k) => [QUE[k], Math.round(e[k]) - Math.round(antes[k])]), ['Plata', Math.round(e.plata - antes.plata), 1], ['Gol', x.g ?? 0], ['Asistencia', x.a ?? 0], ['Selección', x.sel ?? 0]].filter((q) => q[1]);
}
function pasa(e, i, prest) { e.club = i; e.prest = prest; e.etapas.push([i, e.e, 0, 0, 0]); if (!i) e.vueltas++; e.d = 46; }
export function decidir(e, i) {
  const v = e.ev; let x = {}, txt = '', bien = null;
  if (v.id === 'q') { const o = CONSIGNAS[v.q].op[i]; bien = o.pr === null ? null : tirar(e) < o.pr; [txt, x] = bien === false ? o.mal : o.bien; }
  else if (v.id === 'retiro') { e.ley = 1; if (i === 1) { e.ultima = 1; txt = 'Lo anunciaste en una conferencia, con toda tu familia sentada adelante.'; x = { h: 5, c: 6 }; } else if (i === 2) { pasa(e, 0); e.sueldo = deCasa(e); txt = 'Volviste a casa. La presentación fue con la cancha llena.'; x = { h: 14, c: 8 }; } else { txt = 'Mientras dé, se sigue. Vincha y a la cancha.'; x = { h: 2, c: 3 }; } }
  else if (v.id === 'lesion') { let l = v.l; if (i === 1) { bien = tirar(e) < 0.45; l = Math.round(l * (bien ? 0.5 : 1.5)); } l = Math.min(l, 95); txt = i === 0 ? 'Gimnasio, pileta y paciencia. Volviste bien.' : bien ? 'Volviste antes de lo que decía el parte.' : 'Recaída. Hubo que empezar de cero.'; x = { l, f: i === 0 ? 2 : bien ? -4 : -11, c: bien === false ? -8 : -3, d: -2, n: l > 60 ? -3 : 0 }; e.yr.les = v.t; }
  else if (v.id === 'prestamo') { if (i < v.l.length) { pasa(e, v.l[i], 1); txt = `Te presentaste en ${club(e).n} con un bolso y muchas ganas.`; x = { c: 3 }; } else { txt = 'Te quedaste. A ganarse el lugar en cada práctica.'; x = { d: 7, n: 1 }; } }
  else if (i < v.l.length) { const [j, m, s] = v.l[i], de = club(e), vend = !e.club; pasa(e, j); e.sueldo = s; const c = club(e); e.plata += Math.round(m * 0.05); txt = c.gr === 'ba' ? 'Firmaste con Banfield. En Lanús quemaron tu póster.' : `Firmaste con ${c.n}. ${de.n} cobró ${plata(m)}.`; x = { h: HACIA[c.gr] * (vend ? 1 : c.gr === 'ba' ? 1 : 0.4), c: c.gr === 'eu' ? -3 : 0 }; }
  else if (v.vuelta && i === v.l.length) { pasa(e, 0); e.sueldo = deCasa(e); txt = 'Volviste. La presentación fue con la cancha llena.'; x = { h: 15, c: 7 }; }
  else { const ba = v.l.some((q) => CLUBES[q[0] - 1].gr === 'ba'); txt = e.club ? `Te quedaste en ${club(e).n}. Renovaste la confianza.` : ba ? 'Se filtró el audio donde le cortás a Banfield. Ya hay remeras.' : 'La gente te esperó en la puerta del entrenamiento.'; x = e.club ? { d: 5 } : { h: ba ? 15 : 9, d: 5 }; e.sueldo = Math.round((e.sueldo * 1.15) / 10) * 10 || e.sueldo; }
  const cambios = aplica(e, x); if (v.id === 'lesion') e.yr.lp = x.l;
  e.av = { txt, bien, cambios };
  if (['retiro', 'oferta', 'prestamo'].includes(v.id)) { e.mi = 0.5; proximo(e); return; } // el mercado no gasta una consigna
  if (e.mi < 1) { e.mi = 1; proximo(e); } else temporada(e);
}
// La nota del año, de 1 a 10: cuánto jugó, lo que produjo para su puesto, el nivel frente a su club y cómo terminó el equipo. Con menos de 5 partidos no hay nota.
export function notaDe(e, { p, g, a, vi, pos, eq, t, tot, niv }) {
  if (p < 5) return null; const arq = e.p === 'ARQ', hizo = arq ? vi / p : (g + a * 0.7) / p, espera = arq ? 0.37 : GOL[e.p] + PASE[e.p] * 0.7, peso = { ARQ: 1.7, DEF: 0.55, MED: 1.25, DEL: 1.6 }[e.p], firme = Math.min(1, p / 15);
  const n = 5 + tope(hizo / espera - 1, -0.9, 1.3) * peso * firme + Math.min(1, p / (tot * 0.8)) * 0.9 + tope((e.n - 48 - (niv - 62) * 0.7) / 20, -1, 1.3) + (0.5 - pos / eq) * 0.9 + t.length * 0.35;
  return Math.round(tope(6.2 + (n - 6.5) * 1.5, 2, 10) * 10) / 10;
}
const TRAMO = [[8.5, 'Temporadón', 'n4'], [7.5, 'Gran año', 'n4'], [6.5, 'Buen año', 'n3'], [5.5, 'Cumplidor', 'n2'], [4.5, 'Año flojo', 'n1'], [0, 'Para el olvido', 'n0']], tramo = (n) => TRAMO.find((x) => n >= x[0]);
export const conNota = (e) => e.anios.filter((x) => x[8] > 0), notaMedia = (e) => { const l = conNota(e), pj = l.reduce((s, x) => s + x[2], 0); return pj ? l.reduce((s, x) => s + x[8] * x[2], 0) / pj : null; };
const nota1 = (n) => n.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function temporada(e) {
  const c = club(e), y = e.yr, base = 44 + (c.niv - 62) * 0.85, cab = 0.86 + e.c / 480, tot = c.gr === 'eu' ? 40 : 32 + Math.floor(tirar(e) * 10);
  let p = Math.round(tot * tope((e.n * 0.76 + e.d * 0.24 - base) / 32, 0.02, 0.96) * (0.62 + 0.38 * tope(e.f / 70, 0, 1)) * cab * Math.max(0, 1 - y.l) * (0.88 + tirar(e) * 0.12)); if (y.g + y.a > 0) p = Math.max(p, 3);
  const rinde = (e.n / (78 + (c.niv - 62) * 0.35)) ** 2, g = y.g + Math.round(p * GOL[e.p] * rinde * (0.55 + tirar(e) * 0.9)), a = y.a + Math.round(p * PASE[e.p] * rinde * (0.5 + tirar(e))), vi = e.p === 'ARQ' ? Math.round(p * (0.2 + e.n / 420) * (0.8 + tirar(e) * 0.4)) : 0;
  // el puesto en la tabla y los títulos
  const t = [], peso = p > 15 ? Math.max(0, e.n - c.niv) / 1500 : 0;
  if (p >= 5) { if (!c.gr) { for (const [n, pr] of TORNEOS) if (tirar(e) < pr + peso + y.t / 3 && t.length < 2) t.push(n); } else { const fuerte = Math.max(0, c.niv - 66) / 90; if (c.gr === 'gr' || c.gr === 'ba') { for (const [n, pr] of TORNEOS) if (tirar(e) < pr * (1 + fuerte * 9) + peso && t.length < 2) t.push(n); } else if (c.gr === 'as') { if (tirar(e) < 0.06) t.push('el ascenso'); } else { const s = Math.max(0, c.niv - (c.gr === 'eu' ? 75 : 66)) / 80; if (tirar(e) < 0.015 + s + peso) t.push('la liga'); if (tirar(e) < 0.03 + s * 0.7 + peso) t.push('la copa'); } } }
  const eq = c.gr === 'eu' || c.gr === 'am' ? 18 : c.gr === 'as' ? 36 : 30, medio = c.gr === 'gr' ? 8 : c.gr === 'eu' ? 9 : c.gr === 'am' ? 6 : 12, camp = t.some((x) => /campeonato|liga|ascenso/.test(x));
  const pos = camp ? 1 : tope(Math.round(medio + (tirar(e) + tirar(e) - 1) * eq * 0.45 - (peso * 60 + (t.length ? 3 : 0))), 2, eq);
  if (e.sel && e.n > 78 && e.e < 36) { e.sel += Math.round(2 + tirar(e) * 6); if (e.e % 4 === e.pie.charCodeAt(0) % 4 && tirar(e) < 0.22) t.push('la Copa América'); }
  for (const n of t) e.tit.push([e.e, n, n === 'la Copa América' ? -1 : e.club]);
  const k = c.gr === '' ? ['pj', 'g', 'a', 'vi'] : ['afpj', 'afg', 'afa', 'afvi']; e[k[0]] += p; e[k[1]] += g; e[k[2]] += a; e[k[3]] += vi; const et = e.etapas.at(-1); et[2] += p; et[3] += e.p === 'ARQ' ? vi : g; et[4] += a;
  if (y.les) e.les.push([e.e, y.les, Math.round((tot * Math.min(y.lp, 95)) / 100)]);
  const antes = e.val, casa = !c.gr; e.h = tope(e.h + (casa ? (p > 25 ? 3 : p < 8 ? -2 : 0) + t.length * 9 + (e.p === 'DEL' && g >= 14 ? 6 : 0) + (pos <= 5 ? 2 : 0) : -1)); e.d = tope(e.d + (50 - e.d) * 0.25 + (p > 25 ? 3 : 0)); e.c = tope(e.c + (62 - e.c) * 0.18 + t.length * 5);
  e.plata += Math.round(e.sueldo * 0.45); if (casa && p > 12) e.sueldo = Math.round(Math.max(e.sueldo, deCasa(e) * 0.8)); 
  e.anios.push([e.e, e.club, p, e.p === 'ARQ' ? vi : g, a, pos, t, 0]);
  const nota = notaDe(e, { p, g, a, vi, pos, eq, t, tot, niv: c.niv }), mejorN = Math.max(0, ...conNota(e).map((x) => x[8]));
  const falta = Math.max(0, e.pot - e.n) * (0.75 + p / 110); e.n = tope(e.n + (e.e < 22 ? falta * 0.2 + 1.5 : e.e < 27 ? falta * 0.16 : e.e < 31 ? falta * 0.05 : -(e.e - 30) * 0.9 + (e.f - 60) * 0.03), 20, 97); e.f = tope(e.f - (e.e < 28 ? 0.5 : e.e < 32 ? 2.5 : 4));
  e.val = valor(e); e.vals.push(e.val); e.anios.at(-1)[7] = e.val; e.anios.at(-1)[8] = nota;
  e.res = { e: e.e, p, g, a, vi, pos, eq, t, antes, les: y.les ? e.les.at(-1) : null, club: e.club, nota, record: nota > mejorN && mejorN > 0 }; e.e++; e.paso = 'pasó';
}
export function seguir(e) {
  const p = e.res.p; e.av = null;
  if (e.ultima || e.e >= 42 || (e.ley && (e.f < 10 || (p < 7 && e.e >= 35) || tirar(e) < (e.e - 35) * 0.11))) { e.paso = 'fin'; e.adios = e.ultima ? 'Te despediste como lo habías planeado.' : e.f < 10 ? 'El cuerpo dijo basta.' : 'Un lunes te levantaste y supiste que era el momento.'; return; }
  if (e.prest) { e.prest = 0; e.club = 0; e.etapas.push([0, e.e, 0, 0, 0]); e.d = 50; e.av = { txt: p > 18 ? 'Terminó el préstamo. Volviste a Lanús con ritmo y otra cara.' : 'Terminó el préstamo y volviste a Lanús. A empezar de nuevo.', bien: null, cambios: [] }; if (p > 18) e.n = tope(e.n + 2, 20, 97); }
  nuevoAnio(e); proximo(e);
}
export const puntos = (c) => c.pj * 0.3 + (c.p === 'ARQ' ? c.vi * 0.35 : (c.g + c.a * 0.4) * { DEL: 0.5, MED: 0.8, DEF: 1.4 }[c.p]) + enLanus(c).length * 18 + c.h * 0.6 + (c.cap ? 10 : 0) - (c.etapas.some((x) => CLUBES[x[0] - 1]?.gr === 'ba') ? 60 : 0);
const ESCALA = [[260, 'Leyenda'], [190, 'Ídolo'], [130, 'Referente'], [80, 'Querido'], [40, 'Uno más del plantel'], [-999, 'Paso fugaz']];
export const como = (c) => ESCALA.find((x) => puntos(c) >= x[0])[1];
const frente = (k, n) => { const l = D.J.filter((j) => j.t[C[k]] > n).sort((a, b) => a.t[C[k]] - b.t[C[k]]); return [l.length + 1, l[0]]; };

// ---------- La pantalla ----------
const FOTO = { clasico: 'platea', hinchada: 'platea', cancha: 'color', arquero: 'area', defensa: 'area', medio: 'estadio', ataque: 'area', entrena: 'estadio', vestuario: 'lanus', mercado: 'color', prensa: 'platea', grande: 'lanus' };
const escudo = (i, clase = '') => el('span', { class: `esc-m ${clase}`, 'aria-hidden': 'true' }, i ? el('img', { src: `medios/o/${CLUBES[i - 1].esc}.webp`, alt: '' }) : el('img', { src: 'medios/lanus/actual.webp', alt: '' }));
const deLanus = (n) => D.J.filter((j) => j.t[C.pj] >= 30 && j.fuera.some((x) => x[0] === 0 && x[1] === n)).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 2).map((j) => j.n);
let ultimo = null; // lo que mostraban las barras y los números, para que se muevan desde ahí
const desde = (k, v) => (ultimo && !quieto() ? ultimo[k] ?? v : v);
function cuenta(nodo, de, a, forma) { nodo.textContent = forma(a); if (de === a || quieto()) return nodo; const t0 = performance.now(), paso = (t) => { const x = Math.min(1, (t - t0) / 800), y = 1 - (1 - x) ** 4; nodo.textContent = forma(x < 1 ? de + (a - de) * y : a); if (x < 1) requestAnimationFrame(paso); }; nodo.textContent = forma(de); requestAnimationFrame(paso); return nodo; }
function cambio(nodo, de, a) { if (de !== a) nodo.animate([{ transform: `scaleX(${de / 100})` }, { transform: `scaleX(${a / 100})` }], { duration: 650, easing: 'cubic-bezier(.23, 1, .32, 1)' }); return nodo; }
const camiseta = (e) => el('div', { class: 'cami-c' }, e.club ? escudo(e.club, 'grande') : el('img', { src: `medios/c/titular-${e.p === 'ARQ' ? 'arquero' : 'jugador'}-2027-m.webp`, alt: '' }), el('b', { class: e.club ? 'afuera' : '' }, e.num));
function encabezado(e) {
  const barra = (t, k) => { const v = Math.round(e[k]), de = desde(k, v); return el('div', { class: 'med-c' }, el('span', {}, t), cuenta(el('b', {}), de, v, (x) => String(Math.round(x))), el('i', {}, cambio(el('u', { class: v < 30 ? 'poco' : '', estilo: { transform: `scaleX(${v / 100})` } }), de, v))); };
  const h = el('div', { class: 'carnet' }, el('div', { class: 'yo-c' }, camiseta(e), el('div', {}, el('h2', { class: 'tit' }, e.nom), el('p', {}, `${POS[e.p]} ${{ D: 'diestro', Z: 'zurdo', A: 'ambidiestro' }[e.pie]}, ${e.e} años${e.cap && !e.club ? ', capitán' : ''}`), el('p', { class: 'enclub' }, `${club(e).n}${e.prest ? ', a préstamo' : ''}`)),
    el('div', { class: 'vale-c' }, el('small', {}, 'Valor de mercado'), cuenta(el('b', {}), desde('val', e.val), e.val, plata), el('small', {}, 'En el banco: ', cuenta(el('span', {}), desde('plata', e.plata), e.plata, plata)))),
    el('div', { class: 'medidores' }, barra('Nivel', 'n'), barra('Físico', 'f'), barra('Cabeza', 'c'), barra('Técnico', 'd'), barra('Hinchas', 'h')));
  ultimo = { n: Math.round(e.n), f: Math.round(e.f), c: Math.round(e.c), d: Math.round(e.d), h: Math.round(e.h), val: e.val, plata: e.plata }; return h;
}
const chips = (l) => l.length > 0 && el('ul', { class: 'cambios-c' }, l.map(([t, n, p]) => el('li', { class: n > 0 ? 'sube' : 'baja' }, `${t} ${n > 0 ? '+' : '-'}${p ? plata(Math.abs(n)).replace('US$\u00a0', '') : Math.abs(n)}`)));
const loQuePaso = (a) => a && el('div', { class: `paso-c ${a.bien === null ? '' : a.bien ? 'bien' : 'mal'}`, role: 'status' }, a.bien !== null && el('b', {}, a.bien ? 'Salió bien' : 'Salió mal'), el('p', {}, a.txt), chips(a.cambios));
const sello = (n) => (n > 0 ? el('span', { class: `nota-c ${tramo(n)[2]}` }, nota1(n)) : el('span', { class: 'nota-c nada-n', title: 'Jugó menos de cinco partidos' }, 's/n'));
// Las notas de toda la carrera: una columna por año.
const notas = (e) => conNota(e).length > 1 && el('ol', { class: 'notas-c', 'aria-label': 'Nota de cada temporada' }, e.anios.map((x) => el('li', { 'aria-label': `A los ${x[0]}: ${x[8] > 0 ? nota1(x[8]) : 'sin nota'}` }, x[8] > 0 && el('b', {}, nota1(x[8])), el('i', { class: x[8] > 0 ? tramo(x[8])[2] : 'nada-n', estilo: { height: `${x[8] > 0 ? 6 + ((x[8] - 2) / 8) * 74 : 4}px` } }), el('small', {}, x[0]))));
const vitrina = (e, nueva = 0) => { const g = new Map(); for (const [ed, t, c] of e.tit) { const k = `${t}|${c}`; if (!g.has(k)) g.set(k, [t, c, []]); g.get(k)[2].push(ed); } return el('ul', { class: `estante ${nueva ? 'nuevas' : ''}` }, [...g.values()].map(([t, c, l]) => el('li', {}, copaDe(t), l.length > 1 && el('b', {}, `x${l.length}`), el('span', {}, nombreCopa(t)), el('small', {}, c === -1 ? 'Selección' : c ? CLUBES[c - 1].n : 'Lanús')))); };
function porAnio(e) {
  const arq = e.p === 'ARQ';
  return el('div', { class: 'desliza' }, el('table', { class: 'cuadro anios-c' }, el('thead', {}, el('tr', {}, ['Edad', 'Club', 'Nota', 'PJ', arq ? 'Invictas' : 'Goles', !arq && 'Asist.', 'Puesto', 'Títulos', 'Valor'].filter(Boolean).map((t) => el('th', { scope: 'col' }, t)))),
    el('tbody', {}, [...e.anios].reverse().map(([ed, c, p, g, a, pos, t, v, n]) => el('tr', { class: t.length ? 'campeon' : '' }, el('td', {}, ed), el('td', { class: 'club-c' }, escudo(c), el('span', {}, c ? CLUBES[c - 1].n : 'Lanús')), el('td', {}, sello(n)), el('td', {}, p), el('td', {}, g), !arq && el('td', {}, a), el('td', {}, `${pos}°`), el('td', {}, t.map(nombreCopa).join(', ') || '-'), el('td', {}, plata(v)))))));
}
function resumen(e) {
  const r = e.res, arq = e.p === 'ARQ', dif = e.val - r.antes, casa = !r.club, dato = (v, t, c = '') => el('div', { class: c }, el('b', {}, v), el('span', {}, t));
  return el('section', { class: `temporada-c ${r.t.length ? 'gloria' : ''}` }, el('div', { class: 'cinta-c' }, escudo(r.club), el('h3', { class: 'tit' }, `Temporada a los ${r.e}`), r.nota !== undefined && el('div', { class: `nota-g ${r.nota ? tramo(r.nota)[2] : ''}` }, r.nota ? cuenta(el('b', {}), quieto() ? r.nota : 0, r.nota, nota1) : el('b', {}, 's/n'), el('span', {}, r.nota ? (r.record ? 'Tu mejor año' : tramo(r.nota)[1]) : 'Pocos partidos'))),
    r.t.length > 0 && el('div', { class: 'festejo-c' }, r.t.map((t) => el('figure', {}, copaDe(t), el('figcaption', {}, t === 'la Copa América' ? '¡Copa América!' : `¡Campeón! ${nombreCopa(t)}`)))),
    el('div', { class: 'numeros-c' }, dato(r.p, r.p === 1 ? 'partido' : 'partidos'), arq ? dato(r.vi, r.vi === 1 ? 'valla invicta' : 'vallas invictas') : dato(r.g, r.g === 1 ? 'gol' : 'goles'), !arq && dato(r.a, r.a === 1 ? 'asistencia' : 'asistencias'), dato(`${r.pos}°`, `${casa ? 'Lanús' : CLUBES[r.club - 1].n}, de ${r.eq}`, r.pos === 1 ? 'uno' : '')),
    r.les && el('p', { class: 'parte-c' }, temaDe('medico'), `${r.les[1]}: ${plural(r.les[2], 'partido', 'partidos')} afuera.`),
    el('div', { class: 'cotiza' }, el('p', {}, 'Valor de mercado: ', el('b', {}, plata(e.val)), dif !== 0 && el('span', { class: dif > 0 ? 'sube' : 'baja' }, ` ${dif > 0 ? 'sube' : 'baja'} ${plata(Math.abs(dif))}`)), curva(e.vals, `Valor de mercado, de ${plata(e.vals[0])} a ${plata(e.val)}`)), conNota(e).length > 1 && el('div', { class: 'cotiza' }, el('p', {}, 'Tus notas. Promedio: ', el('b', {}, nota1(notaMedia(e)))), notas(e)));
}
export function micarrera(raiz) {
  ultimo = null; let fiesta = '';
  mesa(raiz, { clave: 'micarrera', titulo: 'Tu carrera granate', sub: 'De las inferiores al retiro', crear,
    reglas: ['Cada año te tocan dos consignas, según tu puesto, tu edad y dónde jugás. Algunas decisiones son seguras; otras, una apuesta.', 'El nivel te hace jugar; el físico, durar; la cabeza, rendir; la confianza del técnico, ser titular; los hinchas, ser ídolo.', 'Si rendís, sube tu valor y te van a querer comprar. Lo que hagas en otro club no suma en Lanús.', 'Cada temporada tiene una nota de 1 a 10: cuenta lo que jugaste, lo que produjiste para tu puesto, tu nivel frente al del club y cómo terminó el equipo.', 'El retiro se pregunta una sola vez, después de los 33.', 'Al final te comparamos con los números reales de la historia del club. Todo lo demás es inventado.', 'En "El de hoy" a todos les toca el mismo puesto, el mismo talento y el mismo objetivo.'],
    pintar: (caja, e, m) => {
      if (e.v !== VERSION) throw new Error('partida vieja');
      const va = (f) => { f(); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); };
      if (e.paso === 'alta') {
        ultimo = null; const g = leer('mg-micarrera-yo', ['', '10', 'D']), a = el('input', { type: 'text', class: 'entrada', maxlength: 24, 'aria-label': 'Tu apellido', placeholder: 'Tu apellido', autocomplete: 'off' }), n = el('input', { type: 'number', class: 'entrada', min: 1, max: 99, inputmode: 'numeric', 'aria-label': 'Tu número' }); a.value = g[0]; n.value = g[1]; e.pie = g[2] ?? e.pie;
        const recuerda = () => guardar('mg-micarrera-yo', [a.value, n.value, e.pie]), grupo = (t, l, k) => el('div', { class: 'campo' }, el('span', {}, t), el('div', { class: 'grupo suelto', role: 'group', 'aria-label': t }, Object.entries(l).map(([c, x]) => el('button', { type: 'button', 'aria-pressed': String(c === e[k]), onclick: () => { e[k] = c; recuerda(); m.guardar(); m.ver(); } }, x))));
        return poner(caja, el('div', { class: 'firma-c' }, el('div', { class: 'afiche-c' }, el('img', { class: 'cami-g', src: `medios/c/titular-${e.p === 'ARQ' ? 'arquero' : 'jugador'}-2027.webp`, alt: '' }), el('p', { class: 'tit' }, m.libre ? 'Tenés 17 años y Lanús te hace firmar' : `Tenés 17 años, sos ${POS[e.p].toLowerCase()} y Lanús te hace firmar`)),
          el('form', { class: 'alta', onsubmit: (ev) => { ev.preventDefault(); const nom = a.value.trim() || 'Granate', d = tope(Math.round(+n.value) || 10, 1, 99); recuerda(); va(() => arrancar(e, nom, d)); } },
            e.ob !== null && el('p', { class: 'objetivo' }, el('small', {}, 'Objetivo de hoy'), OBJ[e.ob][0]), el('div', { class: 'alta-dos' }, el('label', { class: 'campo' }, el('span', {}, 'Apellido'), a), el('label', { class: 'campo' }, el('span', {}, 'Número'), n)),
            m.libre && grupo('Puesto', POS, 'p'), grupo('Pierna hábil', PIE, 'pie'), el('button', { type: 'submit', class: 'boton' }, 'Firmar con Lanús'))));
      }
      const arq = e.p === 'ARQ', historia = (abierta) => e.anios.length > 0 && el('details', { class: 'historia-c', open: abierta }, el('summary', {}, 'Año por año'), porAnio(e)), copas = e.tit.length > 0 && el('section', { class: 'mueble' }, el('h3', { class: 'tit' }, 'Tu vitrina'), vitrina(e));
      if (e.paso === 'fin') {
        const [pp, ap] = frente('pj', e.pj), k = arq ? 'vi' : 'g', mio = arq ? e.vi : e.g, [pg, ag] = frente(k, mio), ok = e.ob === null ? puntos(e) >= 190 : OBJ[e.ob][1](e), t = como(e), L = e.tit.length, mejor = Math.max(...e.vals);
        m.cerrar(ok); // la primera vez guarda el resultado; después no hace nada
        const parecido = D.J.filter((j) => j.puesto === POS[e.p] && j.t[C.pj] >= 5).sort((a, b) => ((x) => x(a) - x(b))((j) => Math.abs(j.t[C.pj] - e.pj) / 10 + Math.abs(j.t[C[k]] - mio) / (arq ? 5 : 3)))[0];
        const etapas = e.etapas.filter((x) => x[2] > 0).reduce((l, x) => { if (l.length && l.at(-1)[0] === x[0]) l[l.length - 1] = [x[0], l.at(-1)[1], l.at(-1)[2] + x[2], l.at(-1)[3] + x[3], l.at(-1)[4] + x[4]]; else l.push([...x]); return l; }, []);
        return poner(caja, el('div', { class: 'despedida' }, camiseta({ ...e, club: 0 }), el('p', { class: 'tit' }, e.nom), el('p', {}, `${e.adios} Fueron ${plural(e.anios.length, 'temporada', 'temporadas')}, de los 17 a los ${e.e - 1}.`)),
          final(m, { titulo: 'Tu carrera granate', numero: t, texto: `${e.nom}, el ${e.num}`, nombre: 'tu-carrera-granate', h: 'micarrera', extra: [e.ob !== null && el('p', { class: `objetivo ${ok ? 'si' : ''}` }, el('small', {}, ok ? 'Objetivo cumplido' : 'Objetivo sin cumplir'), OBJ[e.ob][0]),
            el('div', { class: 'cifras de-a-tres' }, cifra(e.pj, 'partidos en Lanús'), cifra(mio, arq ? 'vallas invictas' : 'goles'), arq ? cifra(e.sel, 'en la Selección') : cifra(e.a, 'asistencias'), cifra(L, L === 1 ? 'título' : 'títulos'), cifra(plata(mejor), 'valor más alto'), cifra(plata(e.plata), 'en el banco'))], imagen: () => placaJuego('Tu carrera granate', t, `${e.nom}, el ${e.num}`, [], [['Partidos en Lanús', e.pj], [arq ? 'Vallas invictas' : 'Goles', mio], arq ? ['Valor más alto', plata(mejor)] : ['Asistencias', e.a], ['Títulos', L], notaMedia(e) && ['Nota promedio', nota1(notaMedia(e))], ['Puesto en partidos', `${pp}°`], [`Puesto en ${arq ? 'vallas invictas' : 'goles'}`, `${pg}°`]].filter(Boolean)) }),
          copas, el('section', { class: 'mueble claro' }, el('h3', { class: 'tit' }, 'Tu camino'), el('ol', { class: 'camino-c' }, etapas.map(([c, ed, p, g, a]) => el('li', {}, escudo(c), el('div', {}, el('b', {}, c ? CLUBES[c - 1].n : 'Lanús'), el('span', {}, `Desde los ${ed}: ${plural(p, 'partido', 'partidos')}, ${arq ? plural(g, 'valla invicta', 'vallas invictas') : `${plural(g, 'gol', 'goles')}, ${plural(a, 'asistencia', 'asistencias')}`}`)))), e.sel > 0 && el('li', {}, el('span', { class: 'esc-m' }, temaDe('seleccion')), el('div', {}, el('b', {}, 'Selección'), el('span', {}, plural(e.sel, 'partido', 'partidos'))))),
            notaMedia(e) && el('div', { class: 'cotiza' }, el('p', {}, 'Nota promedio de tu carrera: ', el('b', {}, nota1(notaMedia(e))), ((x) => `. Tu mejor año fue a los ${x[0]}, con ${nota1(x[8])}.`)([...conNota(e)].sort((x, y) => y[8] - x[8])[0])), notas(e)),
            el('div', { class: 'cotiza' }, el('p', {}, `Tu valor, año por año. Lo más alto: `, el('b', {}, plata(mejor))), curva(e.vals, `Valor de mercado año por año, con un máximo de ${plata(mejor)}`)), e.les.length > 0 && el('p', { class: 'parte-c' }, temaDe('medico'), e.les.map(([ed, t2, n]) => `${t2} a los ${ed} (${n} PJ)`).join(', '), '.')),
          el('div', { class: 'ranking-c' }, el('p', {}, `Con ${plural(e.pj, 'partido', 'partidos')} quedarías ${pp}° en la historia de Lanús`, ap ? `, justo detrás de ${ap.n} (${miles(ap.t[C.pj])}).` : ', por encima de todos.'), mio > 0 && el('p', {}, `En ${arq ? 'vallas invictas' : 'goles'}, ${pg}°`, ag ? `, detrás de ${ag.n} (${miles(ag.t[C[k]])}).` : ', por encima de todos.'), parecido && el('a', { href: `#j/${parecido.id}`, class: 'hito' }, mini(parecido), el('span', {}, el('span', { class: 'sub' }, 'Al que más te pareciste'), el('span', { class: 'nom' }, parecido.n), el('span', { class: 'sub' }, `${plural(parecido.t[C.pj], 'partido', 'partidos')} y ${arq ? plural(parecido.t[C.vi], 'valla invicta', 'vallas invictas') : plural(parecido.t[C.g], 'gol', 'goles')}`)), el('span'))), historia(true));
      }
      const obj = e.ob !== null && el('p', { class: 'meta-c' }, 'Objetivo: ', el('b', {}, OBJ[e.ob][0]));
      if (e.paso === 'pasó') {
        const clave = `${e.s}-${e.res.e}`; if (e.res.t.length && fiesta !== clave) { fiesta = clave; papelitos(); }
        return poner(caja, el('div', { class: 'carrera' }, encabezado(e), obj, loQuePaso(e.av), resumen(e), el('button', { type: 'button', class: 'boton ancho-c', onclick: () => va(() => seguir(e)) }, `Seguir, a los ${e.e}`), copas, historia(false)));
      }
      const s = situacion(e), foto = e.club && FOTO[s.tema] && s.tema !== 'mercado' ? null : FOTO[s.tema];
      poner(caja, el('div', { class: 'carrera' }, encabezado(e), obj, loQuePaso(e.av), el('section', { class: `consigna-c ${s.op.some((o) => o.s) ? 'pasa-c' : ''}` }, el('div', { class: `ilustra ${foto ? `foto-${foto}` : ''}` }, temaDe(s.tema)), el('p', { class: 'dice-c' }, s.t),
        el('div', { class: 'elegir-c' }, s.op.map((o, i) => { const antes = o.club && e.ev.id === 'oferta' && o.club !== e.club ? deLanus(CLUBES[o.club - 1].n) : []; return el('button', { type: 'button', onclick: () => va(() => decidir(e, i)) }, (o.club || o.lanus) && escudo(o.club || 0), el('span', {}, el('b', {}, o.t), o.s && el('small', {}, o.s), antes.length > 0 && el('small', { class: 'antes-c' }, `Jugaron ahí: ${antes.join(' y ')}`))); }))), copas, historia(false)));
    } });
}
export const _objetivos = OBJ;
