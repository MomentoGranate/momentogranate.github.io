// Juegos de saber: la grilla (también de a dos), más o menos y conexiones. Acá viven los rasgos, que también usa el bingo.
import { el, poner, miles, plural, imagen, mini, mezclar, apellido, quieto } from './util.js';
import { D, C, golesDe, etapas, primeros } from './datos.js';
import { mesa, final, tirar, uno, mezcla, porId, corto, buscador, leer, guardar, ayudas, vidas } from './mesa.js';
import { placa } from './compartir.js';
import { son, sacudir, anunciar } from './premios.js';
import { insignia, marcaDe } from './arte.js';

// ---------- Rasgos: todo lo que se puede decir de un jugador con la base ----------
// { id, t: texto, c: texto corto, g: familia, q: quiénes lo cumplen }
let cache, deCache, mapa;
export function rasgos() {
  if (deCache === D) return cache; deCache = D;
  const J = D.J.filter((j) => j.t[C.pj]), r = [], mas = (id, t, g, va, c = t) => { const q = new Set(typeof va === 'function' ? J.filter(va) : va); if (q.size) r.push({ id, t, c, g, q }); };
  const clubes = new Map(), club = (id, n, j) => { if (!id) return; const x = clubes.get(id) ?? { n, q: new Set() }; if (n) x.n = n; x.q.add(j); clubes.set(id, x); };
  for (const j of J) { for (const o of j.otros) if (!/^Lanús/.test(o[0])) club(o[3], '', j); for (const f of j.fuera) if (f[0] === 0) club(f[2], f[1], j); }
  for (const [id, x] of clubes) if (x.n && x.q.size >= 12) { const n = { Talleres: 'Talleres (Córdoba)', 'Central Córdoba': 'Central Córdoba (Santiago)' }[x.n] ?? x.n; mas(`club-${id}`, `También jugó en ${n}`, 'club', x.q, n); }
  for (const t of D.T) if (t.titulo === 'principal') mas(`tit-${t.id}`, `Jugó la ${t.n} ${t.anio} que ganamos`.replace('la Torneo', 'el Torneo'), 'titulo', new Set(t.ps.flatMap((p) => p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => D.J[a[0]]))), `Campeón ${t.n.replace(/^(Copa|Torneo) /, '')} ${t.anio}`);
  for (const p of ['Arquero', 'Defensor', 'Mediocampista', 'Delantero']) mas(`pu-${p}`, p, 'puesto', (j) => j.puesto === p);
  for (const d of [1980, 1990, 2000, 2010, 2020]) mas(`dec-${d}`, d < 2000 ? `Jugó en Lanús en los ${d - 1900}` : d === 2020 ? 'Jugó en Lanús de 2020 para acá' : `Jugó en Lanús entre ${d} y ${d + 9}`, 'decada', (j) => j.anios.some((a) => a >= d && a < d + 10), d < 2000 ? `Acá en los ${d - 1900}` : d === 2020 ? 'Acá desde 2020' : `Acá entre ${d} y ${d + 9}`);
  for (const [n, k] of [[100, 'pj'], [200, 'pj'], [20, 'g'], [40, 'g']]) mas(`${k}-${n}`, `${n} ${k === 'pj' ? 'partidos' : 'goles'} o más en Lanús`, 'marca', (j) => j.t[C[k]] >= n, `${n} ${k === 'pj' ? 'partidos' : 'goles'} o más`);
  mas('extranjero', 'No nació en la Argentina', 'pais', (j) => j.pais && j.pais !== 'Argentina', 'Extranjero');
  mas('volvio', 'Se fue de Lanús y volvió', 'vuelta', (j) => etapas(j).length > 1, 'Se fue y volvió');
  mas('capitan', 'Salió a la cancha como capitán', 'capitan', (j) => j.ap.some(([p, a]) => a[6] && a[1] === 0 && p.T.oficial), 'Fue capitán');
  mas('expulsado', 'Lo echaron al menos dos veces', 'roja', (j) => j.t[C.tr] >= 2, 'Dos rojas o más');
  mas('copa', 'Le hizo un gol a un equipo de otro país', 'gol', (j) => [...j.gp].some((p) => p.T.oficial && p.R.pais !== 'Argentina' && golesDe(p, j.i)), 'Gol a un equipo de afuera');
  for (const id of ['banfield', 'river-plate', 'boca-juniors', 'racing-club', 'independiente', 'san-lorenzo']) { const R = D.R.find((x) => x.id === id), n = R?.n.replace(/ (Club|Plate|Juniors)$/, ''); if (R) mas(`gol-${id}`, `Le hizo un gol a ${n}`, 'gol', (j) => [...j.gp].some((p) => p.T.oficial && p.R === R && golesDe(p, j.i)), `Gol a ${n}`); }
  for (const x of D.DT) { const ps = x.ps.filter((p) => p.T.oficial); if (ps.length >= 60 && ps.at(-1).anio >= 1985) { const n = { 'robert-carlos-mario-gomez': 'Mario Gómez' }[x.id] ?? apellido(x.n, primeros()); mas(`dt-${x.id}`, `Jugó con ${n} de técnico`, 'dt', new Set(ps.flatMap((p) => p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => D.J[a[0]]))), `Dirigido por ${n}`); } }
  mapa = new Map(r.map((x) => [x.id, x])); return (cache = r);
}
export const conocido = (j) => j.t[C.pj] >= 40 && j.anios.at(-1) >= 1985;
export const rasgo = (id) => { rasgos(); return mapa.get(id); };
export const cumplen = (a, b) => [...a.q].filter((j) => b.q.has(j)).sort((x, y) => y.t[C.pj] - x.t[C.pj]);
const suave = () => (quieto() ? 'auto' : 'smooth'), alBuscar = () => { document.querySelector('.busca-j input')?.focus({ preventScroll: true }); document.querySelector('.cajon-g')?.scrollIntoView({ block: 'center', behavior: suave() }); }, alTablero = () => document.querySelector('.pizarra')?.scrollIntoView({ block: 'center', behavior: suave() });
// El nombre ya elegido, esperando que se toque su casillero.
const elegidoG = (j, cambia) => el('div', { class: 'elegido-g' }, mini(j), el('span', {}, el('b', {}, j.n), el('small', {}, 'Tocá el casillero donde va')), el('button', { type: 'button', class: 'ver', onclick: cambia }, 'Cambiar'));

// ---------- La grilla ----------
const INTENTOS = 12, LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], EXIGE = { facil: [9, 45], normal: [4, 0], dificil: [2, 0], dos: [6, 40] };
export function crearGrilla(e, libre, modo) {
  const [min, club] = EXIGE[modo === 'dos' ? 'dos' : e.nv ?? 'normal'], R = rasgos().filter((x) => x.g !== 'club' || x.q.size >= club), tipos = [...new Set(R.map((x) => x.g))];
  for (let v = 0; v < 6000; v++) {
    const l = [], n = {}; while (l.length < 6) { const g = tirar(e) < 0.4 ? 'club' : uno(e, tipos), x = uno(e, R.filter((y) => y.g === g)); if (l.includes(x) || (n[g] ?? 0) >= (g === 'club' ? 3 : 1)) continue; n[g] = (n[g] ?? 0) + 1; l.push(x); }
    const f = l.slice(0, 3), c = l.slice(3); if (!f.every((a) => c.every((b) => cumplen(a, b).filter(conocido).length >= min - Math.floor(v / 1500) * 2))) continue;
    return Object.assign(e, { f: f.map((x) => x.id), c: c.map((x) => x.id), p: Array(9).fill(''), sel: null }, modo === 'dos' ? { du: Array(9).fill(-1), tu: 0, robo: [1, 1], seg: 0 } : { q: Array(9).fill(0), n: 0, pi: {}, ph: 2 });
  }
  throw new Error('No salió una grilla');
}
// Cuánto vale una respuesta: 100 si es el que menos jugó de todos los que cumplen, 20 si es el más obvio.
export function rareza(a, b, j) { const l = cumplen(a, b), i = l.indexOf(j); return l.length < 2 ? 100 : Math.round(20 + (80 * i) / (l.length - 1)); }
const lineasDe = (va) => LINEAS.filter((l) => l.every(va));
const encabeza = (x) => el('div', { class: 'rasgo' }, marcaDe(x), el('span', {}, x.c));
function tableroG(F, K, celda) { return el('div', { class: 'grilla3' }, el('span', { class: 'esquina' }), K.map(encabeza), F.map((x, f) => [encabeza(x), [0, 1, 2].map((c) => celda(f * 3 + c))])); }
export function grilla(raiz) {
  mesa(raiz, { clave: 'grilla', titulo: 'La grilla', sub: 'Un jugador para cada cruce', crear: crearGrilla, version: 2, modos: [['dos', 'De a dos']], niveles: [['normal', 'Normal'], ['facil', 'Fácil'], ['dificil', 'Difícil']],
    reglas: ['Escribí un jugador de Lanús y después tocá el casillero donde va: tiene que cumplir lo de su fila y lo de su columna.', 'Cada jugador se usa una sola vez y tenés 12 intentos.', 'Cuanto menos obvio, más vale: de 20 a 100 puntos por casillero, según cuántos partidos jugó entre todos los que cumplen.', 'Cada línea de tres, también en diagonal, suma 50.', 'Una pista muestra las iniciales de uno que sirve en el casillero que elijas. Ese casillero vale la mitad.', 'De a dos: por turnos, gana el primero que hace tres en línea. Si alguien se equivoca, pasa el turno. Cada uno puede robar un casillero una vez, con otro jugador que cumpla.', 'Vale lo que dice nuestra base: si falta un club en la carrera de alguien, puede no tomarlo.'],
    pintar: (caja, e, m) => {
      const F = e.f.map(rasgo), K = e.c.map(rasgo); if ([...F, ...K].some((x) => !x)) throw new Error('grilla vieja');
      if (m.modo === 'dos') return deADos(caja, e, m, F, K);
      const bien = e.p.filter(Boolean).length, lin = lineasDe((i) => e.p[i]), tot = e.q.reduce((a, b) => a + b, 0) + lin.length * 50, nuevo = e.ult; delete e.ult;
      const termina = (ok) => m.cerrar(ok, { pts: tot / 900, marca: tot, d: { bien: e.p.filter(Boolean).length, raros: e.q.filter((x) => x >= 90).length } });
      const probar = (i) => { const j = porId(e.cand), a = F[Math.floor(i / 3)], b = K[i % 3], antes = lineasDe((k) => e.p[k]).length; e.n++;
        if (a.q.has(j) && b.q.has(j)) { e.p[i] = j.id; e.q[i] = Math.round(rareza(a, b, j) / (e.pi[i] ? 2 : 1)); e.cand = null; e.av = ''; e.ult = [i]; const l = lineasDe((k) => e.p[k]); if (l.length > antes) { e.ult.push(...l.flat()); e.av = l.length - antes > 1 ? '¡Dos líneas juntas! +100' : '¡Línea! +50'; son('linea'); } else son('bien'); }
        else { const x = a.q.has(j) ? b : a; e.av = `${j.n} no va ahí: no figura en "${x.t}". Probá en otro casillero o cambiá el nombre.`; son('mal'); }
        const ok = e.p.every(Boolean); if (ok || e.n >= INTENTOS) { e.cand = null; const l = lineasDe((k) => e.p[k]).length; m.cerrar(ok, { pts: (e.q.reduce((x, y) => x + y, 0) + l * 50) / 900, marca: e.q.reduce((x, y) => x + y, 0) + l * 50, d: { bien: e.p.filter(Boolean).length, raros: e.q.filter((x) => x >= 90).length } }); }
        const falla = !!e.cand; m.guardar(); m.ver(); if (falla) sacudir(document.querySelectorAll('.pizarra .celda')[i]); };
      const elige = (j) => { e.cand = j.id; e.pm = false; e.av = ''; son('toque'); m.guardar(); m.ver(); alTablero(); }, b = !e.fin && !e.cand && buscador(elige, e.p, 'Escribí un jugador');
      const celda = (i) => { const j = e.p[i] && porId(e.p[i]), cu = e.fin && !j && cumplen(F[Math.floor(i / 3)], K[i % 3]).filter((x) => !e.p.includes(x.id)); if (j) return el('a', { class: `celda bien ${nuevo?.[0] === i ? 'gira' : ''} ${nuevo?.slice(1).includes(i) ? 'enlinea' : ''}`, href: `#j/${j.id}` }, j.foto ? imagen(j) : el('span', { class: 'inic' }, corto(j)[0]), el('i', { class: e.q[i] >= 90 ? 'raro' : '' }, e.q[i]), el('b', {}, corto(j)));
        if (cu) return el('div', { class: 'celda no' }, cu[0]?.foto && imagen(cu[0]), el('small', {}, cu.slice(0, 2).map(corto).join(', ')));
        return el('button', { type: 'button', class: `celda ${e.cand || (e.pm && !e.pi[i]) ? 'espera' : ''}`, 'aria-label': `${F[Math.floor(i / 3)].t}, ${K[i % 3].t}`, onclick: () => { if (e.pm) return pista(i); if (e.cand) return probar(i); e.av = 'Primero escribí un jugador.'; m.ver(); alBuscar(); } }, e.pi[i] ? el('span', { class: 'ini-p' }, porId(e.pi[i]).n.split(' ').map((x) => x[0]).join('.')) : '+'); };
      const pista = (i) => { const l = cumplen(F[Math.floor(i / 3)], K[i % 3]).filter((j) => !e.p.includes(j.id)); if (!l.length || e.pi[i]) return; e.pi[i] = l[0].id; e.ph--; e.pm = false; e.av = ''; son('da'); m.guardar(); m.ver(); };
      poner(caja, e.fin ? final(m, { titulo: 'La grilla', numero: tot, texto: bien === 9 ? `Completa en ${e.n} intentos` : `${bien} de 9 casilleros`, imagen: placa('tablero', { puntos: tot, bien, F, K, celdas: e.p.map((x, i) => (x ? e.q[i] : null)) }), cuadros: [0, 3, 6].map((f) => e.p.slice(f, f + 3).map((x, k) => (!x ? 'g' : e.q[f + k] >= 90 ? 'm' : e.pi[f + k] ? 'a' : 'v')).join('')), nombre: 'la-grilla', h: 'grilla', extra: lin.length > 0 && el('p', {}, `${plural(lin.length, 'línea', 'líneas')}: ${lin.length * 50} puntos más.`) }) : el('div', { class: 'tanteador-j' }, el('span', {}, el('b', {}, miles(tot)), 'puntos'), el('span', {}, el('b', {}, `${bien}/9`), 'casilleros'), el('span', {}, el('b', {}, INTENTOS - e.n), 'intentos')),
        !e.fin && el('div', { class: 'cajon-g' }, e.cand ? elegidoG(porId(e.cand), () => { e.cand = null; m.guardar(); m.ver(); alBuscar(); }) : b.nodo, ayudas([['pista', e.pm ? 'Tocá un casillero' : 'Pista', e.ph, () => { e.pm = !e.pm; e.cand = null; m.ver(); alTablero(); }, !!e.pm]])),
        el('div', { class: 'pizarra' }, tableroG(F, K, celda)), el('p', { class: `aviso-j ${/^¡/.test(e.av ?? '') ? 'bueno' : ''}`, role: 'status' }, !e.fin && e.av),
        e.fin && bien < 9 && el('p', { class: 'chica' }, 'En los que faltaron van algunas respuestas posibles.'),
        !e.fin && e.n > 0 && el('button', { type: 'button', class: 'ver', onclick: () => { e.cand = null; termina(false); m.ver(); } }, 'Me rindo'));
    } });
}
const EQ = ['Granate', 'Blanco'];
function deADos(caja, e, m, F, K) {
  const nuevo = e.ult; delete e.ult; const ganador = [0, 1].find((x) => lineasDe((i) => e.du[i] === x).length), lin = ganador === undefined ? [] : lineasDe((i) => e.du[i] === ganador).flat(), cuenta = (x) => e.du.filter((y) => y === x).length;
  const pasa = () => { e.tu = 1 - e.tu; e.cand = null; };
  const cierra = () => { const g = [0, 1].find((x) => lineasDe((i) => e.du[i] === x).length); if (g !== undefined) e.gana = g; else if (e.p.every(Boolean)) e.gana = cuenta(0) === cuenta(1) ? 2 : cuenta(0) > cuenta(1) ? 0 : 1; else return; e.cand = null; m.cerrar(true, { pts: 0.7, d: { dos: true } }); };
  const probar = (i) => { const j = porId(e.cand), a = F[Math.floor(i / 3)], b = K[i % 3]; if (a.q.has(j) && b.q.has(j)) { if (e.du[i] >= 0) e.robo[e.tu]--; e.p[i] = j.id; e.du[i] = e.tu; e.ult = i; e.av = ''; son('bien'); pasa(); cierra(); } else { e.av = `${j.n} no va ahí. Pasa el turno.`; son('mal'); pasa(); } m.guardar(); m.ver(); };
  const b = !e.fin && !e.cand && buscador((j) => { e.cand = j.id; e.av = ''; son('toque'); m.guardar(); m.ver(); alTablero(); }, e.p, 'Escribí un jugador');
  const celda = (i) => { const j = e.p[i] && porId(e.p[i]), roba = j && !e.fin && e.du[i] !== e.tu && e.robo[e.tu] > 0, puede = !e.fin && (!j || roba); return el(puede ? 'button' : 'div', { type: puede ? 'button' : null, class: `celda ${j ? `bien eq${e.du[i]}` : ''} ${puede && e.cand ? 'espera' : ''} ${nuevo === i ? 'gira' : ''} ${lin.includes(i) ? 'enlinea' : ''}`, 'aria-label': `${F[Math.floor(i / 3)].t}, ${K[i % 3].t}${j ? `, de ${EQ[e.du[i]]}: ${j.n}` : ''}`, onclick: () => { if (!puede) return; if (e.cand) return probar(i); e.av = 'Primero escribí un jugador.'; m.ver(); alBuscar(); } }, j ? [j.foto ? imagen(j) : el('span', { class: 'inic' }, corto(j)[0]), el('b', {}, corto(j))] : '+'); };
  poner(caja, e.fin ? el('div', { class: `fin fin-juego ${m.recien ? 'recien' : ''} gano` }, el('p', { class: 'tit' }, e.gana === 2 ? 'Empate' : `Ganó ${EQ[e.gana]}`), el('p', {}, lin.length ? 'Tres en línea.' : `Por casilleros: ${cuenta(0)} a ${cuenta(1)}.`), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => { m.visto(); m.nueva(); } }, 'Revancha')))
    : el('div', { class: 'duelistas' }, EQ.map((n, i) => el('div', { class: `eq${i} ${e.tu === i ? 'turno' : ''}` }, el('b', { class: 'tit' }, n), el('span', {}, e.tu === i ? 'Te toca' : 'Espera'), el('small', {}, e.robo[i] ? 'Le queda un robo' : 'Ya robó')))),
    !e.fin && el('div', { class: 'cajon-g' }, e.cand ? elegidoG(porId(e.cand), () => { e.cand = null; m.guardar(); m.ver(); alBuscar(); }) : b.nodo, el('button', { type: 'button', class: 'ver', onclick: () => { pasa(); m.guardar(); m.ver(); } }, 'No sé, paso el turno')),
    el('div', { class: 'pizarra' }, tableroG(F, K, celda)), el('p', { class: 'aviso-j', role: 'status' }, !e.fin && e.av),
    e.fin && el('p', { class: 'chica' }, 'Cada revancha trae una grilla nueva.'));
  if (m.recien) { m.visto(); if (e.pr?.logros.length) anunciar(e.pr.logros); }
}

// ---------- Más o menos ----------
// Cada etapa compara otra cosa. q: 'j' jugadores o 'r' rivales; v: el número; min: desde cuánto entra.
const jug = (k, min, extra = () => true) => ({ q: 'j', v: (j) => j.t[C[k]], va: (j) => j.foto && j.t[C[k]] >= min && j.t[C.pj] >= 40 && extra(j) });
const oficialesR = new Map(); let deRiv; const conR = (r) => { if (deRiv !== D) { deRiv = D; oficialesR.clear(); } if (!oficialesR.has(r)) { const ps = r.ps.filter((p) => p.T.oficial); oficialesR.set(r, [ps.length, ps.filter((p) => p.res === 'G').length]); } return oficialesR.get(r); };
export const MEDIDA = {
  pj: { ...jug('pj', 60), u: 'partidos', t: 'partidos en Lanús', dice: ['Partidos', 'en Lanús'] }, g: { ...jug('g', 5, (j) => !j.arquero), u: 'goles', t: 'goles en Lanús', dice: ['Goles', 'en Lanús'] }, ta: { ...jug('ta', 8, (j) => j.anios[0] >= 1992), u: 'amarillas', t: 'amarillas en Lanús', dice: ['Amarillas', 'en Lanús'] },
  rj: { q: 'r', v: (r) => conR(r)[0], va: (r) => r.foto && conR(r)[0] >= 12, u: 'partidos', t: 'partidos contra Lanús', dice: ['Partidos', 'contra Lanús'] }, rg: { q: 'r', v: (r) => conR(r)[1], va: (r) => r.foto && conR(r)[0] >= 12 && conR(r)[1] >= 3, u: 'derrotas', t: 'derrotas contra Lanús', dice: ['Derrotas', 'contra Lanús'] },
};
const TRAMO = 5, ETAPAS = 7, ent = (k, id) => (MEDIDA[k].q === 'j' ? porId(id) : D.R.find((r) => r.id === id));
function cadena(e, k, n, etapa) { // cada vez más parejos: primero se llevan mucho, después casi nada
  const M = MEDIDA[k], L = (M.q === 'j' ? D.J : D.R).filter(M.va).sort((a, b) => a.id.localeCompare(b.id)), l = [uno(e, L)], us = new Set(l);
  while (l.length < n) { const a = M.v(l.at(-1)), min = [0.45, 0.28, 0.14, 0.07][etapa] ?? 0.01, max = [9, 4, 1.4, 0.9][etapa] ?? 0.6, dif = (j) => Math.abs(M.v(j) - a) / Math.max(M.v(j), a);
    let c = L.filter((j) => !us.has(j) && M.v(j) !== a && dif(j) >= min && dif(j) <= max); if (!c.length) c = L.filter((j) => !us.has(j) && M.v(j) !== a); if (!c.length) break;
    const arriba = c.filter((j) => M.v(j) > a), abajo = c.filter((j) => M.v(j) < a), x = uno(e, arriba.length && abajo.length ? (tirar(e) < 0.5 ? arriba : abajo) : c); l.push(x); us.add(x); } // mitad y mitad: que no convenga contestar siempre lo mismo
  return l.map((x) => x.id);
}
export function crearMas(e) {
  const orden = ['pj', 'g', ...mezcla(e, ['rj', 'ta', 'pj', 'rg', 'g'])];
  return Object.assign(e, { et: orden.slice(0, ETAPAS).map((k, i) => ({ k, l: cadena(e, k, TRAMO + 1, i) })), i: 0, es: 0, cam: 1, dat: 2, pts: 0, dd: 0 });
}
const NOMBRE_E = ['Inferiores', 'Reserva', 'Debut', 'Titular', 'Copa', 'Final', 'Leyenda'];
export function masomenos(raiz) {
  let reloj = null;
  mesa(raiz, { clave: 'masomenos', titulo: 'Más o menos', sub: 'Siete etapas, hasta que falles', crear: crearMas, version: 2, niveles: [['normal', 'Tranquilo'], ['reloj', 'Contra reloj']], rotuloNiveles: 'Ritmo',
    reglas: ['Ves el número de uno y tenés que decir si el siguiente tiene más o menos.', 'Cada cinco aciertos pasás de etapa: cambia lo que se compara y son más parejos.', 'Al pasar de etapa ganás un escudo, que te salva de un error. Podés juntar hasta dos.', 'Una vez podés cambiar al que te tocó, y dos veces pedir un dato: te decimos entre qué números está.', 'En las libres podés jugar contra reloj: ocho segundos por duelo, desde el segundo.', 'Los números son los oficiales del club, a hoy.'],
    pintar: (caja, e, m) => {
      clearInterval(reloj); const n = Math.min(Math.floor(e.i / TRAMO), ETAPAS - 1), pos = e.i - n * TRAMO, E = e.et[n], M = MEDIDA[E?.k], fin = e.i >= ETAPAS * TRAMO, A = !fin && ent(E.k, E.l[pos]), B = !fin && ent(E.k, E.l[pos + 1]), rec = leer('mg-mas-rec2', 0); if (!fin && (!A || !B)) throw new Error('partida vieja');
      const cuadros = () => Array.from({ length: Math.ceil(Math.max(1, e.i) / TRAMO) }, (_, f) => Array.from({ length: TRAMO }, (_, k) => (f * TRAMO + k < e.i ? 'v' : 'g')).join(''));
      if (e.fin) return poner(caja, final(m, { titulo: 'Más o menos', numero: e.i, texto: fin ? '¡Pasaste todas las etapas!' : `Llegaste a la etapa ${NOMBRE_E[n]}`, imagen: placa('reto', { como: fin ? 'gane' : n > 0 ? 'casi' : 'perdi', juego: 'Más o menos', numero: plural(e.i, 'acierto', 'aciertos'), frase: fin ? 'Pasé todas las etapas. ¿Y vos?' : `Llegué a la etapa ${NOMBRE_E[n]}. ¿Y vos?` }), cuadros: cuadros(), nombre: 'mas-o-menos', h: 'masomenos', extra: !fin && el('p', {}, `${A.n} tiene ${miles(M.v(A))} ${M.t} y ${B.n}, ${miles(M.v(B))}.`) }));
      let quieta = false; const cierra = () => { if (e.i > rec) guardar('mg-mas-rec2', e.i); m.cerrar(e.i >= 10, { pts: e.i / 18, marca: e.i, d: { i: e.i } }); };
      const cartas = el('div', { class: 'cuales' }), dice = (mas) => { if (quieta) return; quieta = true; clearInterval(reloj); const bien = mas !== null && mas === M.v(B) > M.v(A), c = cartas.lastChild, num = el('b', {}, '0'); c.classList.add(bien ? 'bien' : 'mal'); poner(c.querySelector('.valor'), num, M.u); const hasta = M.v(B), t0 = performance.now(), dur = quieto() ? 0 : 520;
        const paso = (t) => { const x = dur ? Math.min(1, (t - t0) / dur) : 1; num.textContent = miles(Math.round(hasta * (1 - (1 - x) ** 3))); if (x < 1) return requestAnimationFrame(paso); resuelve(); };
        const resuelve = () => { son(bien ? 'bien' : 'mal'); if (bien) { e.i++; if (e.i % TRAMO === 0 && e.i < ETAPAS * TRAMO) { e.es = Math.min(2, e.es + 1); e.nueva = 1; setTimeout(() => son('linea'), 250); } } else if (e.es > 0) { e.es--; e.salvo = 1; e.i++; } const sigue = bien || e.salvo; if (!sigue || e.i >= ETAPAS * TRAMO) { if (!sigue) sacudir(cartas); m.guardar(); setTimeout(() => { cierra(); if (caja.isConnected) m.ver(); }, sigue ? 700 : 1500); return; }
          e.dd = 0; m.guardar(); setTimeout(() => { if (!caja.isConnected) return; if (!quieto() && e.i % TRAMO) cartas.classList.add('corren'); setTimeout(() => { if (caja.isConnected) m.ver(); }, quieto() || !(e.i % TRAMO) ? 0 : 340); }, bien ? 620 : 1200); };
        requestAnimationFrame(paso); };
      const valorB = M.v(B), rango = () => { const paso = valorB > 100 ? 50 : valorB > 30 ? 20 : 10, a = Math.floor((valorB - 1) / paso) * paso; return `Entre ${Math.max(1, a)} y ${a + paso}`; };
      const carta = (x, abierta) => el('div', { class: `cual ${M.q === 'r' ? 'de-club' : ''}` }, M.q === 'r' ? el('span', { class: 'esc-cual' }, mini(x)) : imagen(x), el('div', { class: 'pie-c' }, el('h2', { class: 'tit' }, x.n), el('div', { class: 'valor' }, abierta && [el('b', {}, miles(M.v(x))), M.u]), !abierta && [e.dd ? el('p', { class: 'dato-c' }, rango()) : null, el('div', { class: 'mas-menos' }, el('button', { type: 'button', class: 'boton', onclick: () => dice(true) }, el('b', {}, 'Más'), ` ${M.u}`), el('button', { type: 'button', class: 'boton claro', onclick: () => dice(false) }, el('b', {}, 'Menos'), ` ${M.u}`))]));
      cartas.append(carta(A, true), carta(B, false));
      const cambiar = () => { e.cam--; const us = new Set(E.l), L = (M.q === 'j' ? D.J : D.R).filter((x) => M.va(x) && !us.has(x.id) && M.v(x) !== M.v(A) && (pos + 2 > TRAMO || M.v(x) !== M.v(ent(E.k, E.l[pos + 2])))); E.l[pos + 1] = uno(e, L).id; e.dd = 0; m.guardar(); m.ver(); };
      const nueva = e.nueva, salvo = e.salvo; delete e.nueva; delete e.salvo;
      const barra = e.nv === 'reloj' && e.i > 0 && el('div', { class: 'mecha' }, el('i'));
      poner(caja, el('div', { class: `etapa-m e${n} ${nueva ? 'llega-j' : ''}` }, el('div', {}, el('small', {}, `Etapa ${n + 1} de ${ETAPAS}`), el('b', { class: 'tit' }, NOMBRE_E[n])), el('div', { class: 'puntitos', 'aria-hidden': 'true' }, Array.from({ length: TRAMO }, (_, i) => el('i', { class: i < pos ? 'si' : i === pos ? 'ya' : '' }))), el('div', { class: 'escudos-m', role: 'img', 'aria-label': plural(e.es, 'escudo', 'escudos') }, [0, 1].map((i) => insignia('escudo', i < e.es ? 'si' : '')))),
        el('div', { class: 'avance' }, el('span', {}, salvo ? 'Te salvó el escudo' : nueva ? 'Ganaste un escudo' : `Racha: ${e.i}`), el('span', {}, `Mejor: ${Math.max(rec, e.i)}`)), barra,
        el('div', { class: `mide-m m-${E.k} ${nueva || (e.i === 0 && !e.dd) ? 'cambia-m' : ''}` }, el('small', {}, nueva ? 'Ahora se comparan' : 'Se comparan'), el('b', {}, M.dice[0]), el('span', {}, M.dice[1])),
        el('p', { class: 'consigna centro' }, M.q === 'r' ? `¿${B.n} tiene más o menos ${M.t} que ${A.n}?` : `¿${corto(B)} tiene más o menos ${M.t} que ${corto(A)}?`), cartas,
        ayudas([['cambia', 'Cambiar', e.cam, cambiar], ['pista', 'Dato', e.dd ? 0 : e.dat, () => { e.dat--; e.dd = 1; m.guardar(); m.ver(); }]]));
      if (barra) { const T0 = Date.now(), DUR = 8000, i = barra.firstChild; if (!quieto()) i.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: DUR, fill: 'forwards' }); let ult = 9; reloj = setInterval(() => { if (!barra.isConnected) return clearInterval(reloj); const q = Math.ceil((DUR - (Date.now() - T0)) / 1000); if (q <= 3 && q < ult && q > 0) { son('tic'); barra.classList.add('apura'); } ult = q; if (q <= 0) { clearInterval(reloj); dice(null); } }, 120); }
    } });
}

// ---------- Conexiones ----------
const ERRORES = 4, TONOS = ['v', 'a', 'b', 'm'], PIDE = { normal: [60, 1990], facil: [110, 1995], dificil: [40, 1985] };
export function crearConexiones(e) {
  const [pj, desde] = PIDE[e.nv ?? 'normal'], ok = (j) => j.t[C.pj] >= pj && j.anios.at(-1) >= desde, R = rasgos().filter((x) => x.id !== 'capitan' && [...x.q].filter(ok).length >= 5), tipos = [...new Set(R.map((x) => x.g))];
  for (let v = 0; v < 9000; v++) {
    const gs = []; while (gs.length < 4) { const g = tirar(e) < 0.35 ? 'club' : uno(e, tipos), x = uno(e, R.filter((y) => y.g === g)); if (gs.includes(x) || gs.filter((y) => y.g === g).length >= (g === 'club' ? 2 : 1)) continue; gs.push(x); }
    const solo = gs.map((x) => [...x.q].filter((j) => ok(j) && gs.every((y) => y === x || !y.q.has(j)))); // cada jugador entra en un solo grupo: hay una única solución
    if (solo.some((l) => l.length < (e.nv === 'facil' ? 4 : 5))) continue;
    const dif = (x) => ({ club: 3, dt: 3, titulo: 2, gol: 4, vuelta: 5, roja: 5, marca: 2, decada: 1, puesto: 1, pais: 1 }[x.g] ?? 3) + (1 - Math.min(1, x.q.size / 150)), us = new Set(), G = gs.map((x, i) => ({ r: x.id, d: dif(x), j: mezcla(e, solo[i].sort((a, b) => a.id.localeCompare(b.id))).filter((j) => !us.has(corto(j)) && us.add(corto(j))).slice(0, 4).map((j) => j.id) })).sort((a, b) => a.d - b.d); if (G.some((x) => x.j.length < 4)) continue;
    return Object.assign(e, { g: G, o: mezcla(e, G.flatMap((x) => x.j)), sel: [], ok: [], mal: 0, prob: [], pi: [], ph: 2 });
  }
  throw new Error('No salieron las conexiones');
}
export function conexiones(raiz) {
  mesa(raiz, { clave: 'conexiones', titulo: 'Conexiones', sub: 'Cuatro grupos de cuatro', crear: crearConexiones, version: 2, niveles: [['normal', 'Normal'], ['facil', 'Fácil'], ['dificil', 'Difícil']],
    reglas: ['Hay 16 jugadores y cuatro grupos escondidos: compañeros de un título, un mismo club, un técnico, un puesto.', 'Marcá cuatro que tengan algo en común y probá.', 'Cada jugador entra en un solo grupo.', 'Con cuatro errores se termina.', 'Los colores van del grupo más fácil, el verde, al más bravo, el violeta.', 'Una pista te dice qué une a uno de los grupos que faltan. Tenés dos.'],
    pintar: (caja, e, m) => {
      const G = e.g.map((x) => ({ ...x, R: rasgo(x.r) })), de = (id) => G.findIndex((x) => x.j.includes(id)); if (G.some((x) => !x.R || x.j.some((id) => !porId(id)))) throw new Error('partida vieja');
      const faltan = e.o.filter((id) => !e.ok.includes(de(id))), nuevo = e.ult; delete e.ult; let ocupado = false;
      const termina = (bien) => { const pts = e.ok.length * 200 + (bien ? (ERRORES - e.mal) * 50 : 0) - e.pi.length * 50; m.cerrar(bien, { pts: pts / 1000, marca: Math.max(0, pts), d: { mal: e.mal, pi: e.pi.length } }); };
      const caras = el('div', { class: `fichas-c ${e.nv === 'dificil' ? 'sin-foto' : ''}` }, faltan.map((id) => { const j = porId(id), si = e.sel.includes(id), b = el('button', { type: 'button', 'aria-pressed': String(si), onclick: () => { if (ocupado) return; const esta = e.sel.includes(id); if (esta) e.sel = e.sel.filter((x) => x !== id); else if (e.sel.length < 4) e.sel.push(id); else return; son('toque'); b.setAttribute('aria-pressed', String(!esta)); probarB.disabled = e.sel.length !== 4; soltar.disabled = !e.sel.length; poner(aviso); m.guardar(); } }, e.nv !== 'dificil' && mini(j), el('span', {}, corto(j))); b.dataset.id = id; return b; }));
      const aviso = el('p', { class: 'aviso-j', role: 'status' }, !e.fin && e.av), marcados = () => [...caras.children].filter((b) => e.sel.includes(b.dataset.id));
      const probar = () => { if (ocupado) return; const s = e.sel.map(de), k = [...e.sel].sort().join(); if (e.prob.some((x) => x.k === k)) { poner(aviso, 'Esos cuatro ya los probaste.'); sacudir(caras); return; } ocupado = true; e.prob.push({ k, s }); const bien = new Set(s).size === 1;
        marcados().forEach((b, i) => { b.classList.add(bien ? 'junta' : 'tiembla'); b.style.setProperty('--i', i); }); son(bien ? 'linea' : 'mal');
        if (bien) { e.ok.push(s[0]); e.sel = []; e.av = ''; e.ult = s[0]; if (e.ok.length === 4) termina(true); } else { e.mal++; e.av = Math.max(...s.map((x) => s.filter((y) => y === x).length)) === 3 ? 'Casi: tenés tres bien.' : 'No es un grupo.'; if (e.mal >= ERRORES) termina(false); }
        m.guardar(); setTimeout(() => { if (caja.isConnected) m.ver(); }, quieto() ? 0 : bien ? 620 : 520); };
      const probarB = el('button', { type: 'button', class: 'boton', disabled: e.sel.length !== 4, onclick: probar }, 'Probar'), soltar = el('button', { type: 'button', class: 'boton claro', disabled: !e.sel.length, onclick: () => { e.sel = []; m.guardar(); m.ver(); } }, 'Soltar');
      const banda = (i, perdido) => el('div', { class: `banda b${i} ${perdido ? 'perdida' : ''} ${nuevo === i ? 'llega-j' : ''}` }, el('b', {}, marcaDe(G[i].R), G[i].R.t), el('div', {}, G[i].j.map((id) => el('a', { href: `#j/${id}` }, mini(porId(id)), corto(porId(id))))));
      const pista = () => { const i = [0, 1, 2, 3].find((x) => !e.ok.includes(x) && !e.pi.includes(x)); if (i === undefined) return; e.pi.push(i); e.ph--; m.guardar(); m.ver(); };
      const pend = e.pi.filter((i) => !e.ok.includes(i));
      poner(caja, e.fin ? final(m, { titulo: 'Conexiones', numero: `${e.ok.length}/4`, texto: e.fin === 'si' ? (e.mal ? `Con ${plural(e.mal, 'error', 'errores')}` : 'Sin errores') : 'Se terminaron los intentos', cuadros: e.prob.map((x) => x.s.map((i) => TONOS[i]).join('')), nombre: 'conexiones', h: 'conexiones', imagen: placa('reto', { como: e.fin === 'si' ? 'gane' : e.ok.length > 1 ? 'casi' : 'perdi', juego: 'Conexiones', numero: `${e.ok.length} de 4`, frase: e.fin === 'si' ? (e.mal ? `Con ${plural(e.mal, 'error', 'errores')}. ¿Y vos?` : 'Sin errores. ¿Y vos?') : 'Hoy no salió. ¿Y a vos?' }) }) : el('div', { class: 'avance' }, el('span', {}, `${e.ok.length} de 4 grupos`), vidas(ERRORES - e.mal, ERRORES)),
        e.ok.map((i) => banda(i)), e.fin === 'no' && [0, 1, 2, 3].filter((i) => !e.ok.includes(i)).map((i) => banda(i, true)),
        !e.fin && [pend.length > 0 && el('div', { class: 'pistas-c' }, pend.map((i) => el('p', {}, insignia('pista'), `Hay un grupo así: ${G[i].R.t}`))), caras, aviso, el('div', { class: 'acciones centrado' }, probarB, soltar, el('button', { type: 'button', class: 'boton claro', onclick: () => { e.o = mezclar(e.o); m.guardar(); m.ver(); } }, 'Mezclar')), ayudas([['pista', 'Pista', e.ph, pista]])]);
    } });
}
