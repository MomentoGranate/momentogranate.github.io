// Juegos de saber: la grilla, más o menos, conexiones y el impostor.
import { el, poner, miles, plural, imagen, mezclar, apellido } from './util.js';
import { D, C, golesDe, etapas, primeros } from './datos.js';
import { cab, enlace } from './vistas.js';
import { mesa, final, tirar, uno, mezcla, porId, corto, buscador, leer, guardar } from './mesa.js';

// ---------- Rasgos: todo lo que se puede decir de un jugador con la base ----------
// { id, t: texto corto, g: familia, q: quiénes lo cumplen }
let cache, deCache;
export function rasgos() {
  if (deCache === D) return cache; deCache = D;
  const J = D.J.filter((j) => j.t[C.pj]), r = [], mas = (id, t, g, va) => { const q = new Set(typeof va === 'function' ? J.filter(va) : va); if (q.size) r.push({ id, t, g, q }); };
  const clubes = new Map(), club = (id, n, j) => { if (!id) return; const x = clubes.get(id) ?? { n, q: new Set() }; if (n) x.n = n; x.q.add(j); clubes.set(id, x); };
  for (const j of J) { for (const o of j.otros) if (!/^Lanús/.test(o[0])) club(o[3], '', j); for (const f of j.fuera) if (f[0] === 0) club(f[2], f[1], j); }
  for (const [id, x] of clubes) if (x.n && x.q.size >= 12) mas(`club-${id}`, `También jugó en ${{ Talleres: 'Talleres (Córdoba)', 'Central Córdoba': 'Central Córdoba (Santiago)' }[x.n] ?? x.n}`, 'club', x.q);
  for (const t of D.T) if (t.titulo === 'principal') mas(`tit-${t.id}`, `Jugó la ${t.n} ${t.anio} que ganamos`.replace('la Torneo', 'el Torneo'), 'titulo', new Set(t.ps.flatMap((p) => p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => D.J[a[0]]))));
  for (const [p, t] of [['Arquero', 'Arquero'], ['Defensor', 'Defensor'], ['Mediocampista', 'Mediocampista'], ['Delantero', 'Delantero']]) mas(`pu-${p}`, t, 'puesto', (j) => j.puesto === p);
  for (const d of [1980, 1990, 2000, 2010, 2020]) mas(`dec-${d}`, d < 2000 ? `Jugó en Lanús en los ${d - 1900}` : d === 2020 ? 'Jugó en Lanús de 2020 para acá' : `Jugó en Lanús entre ${d} y ${d + 9}`, 'decada', (j) => j.anios.some((a) => a >= d && a < d + 10));
  for (const [n, k] of [[100, 'pj'], [200, 'pj'], [20, 'g'], [40, 'g']]) mas(`${k}-${n}`, `${n} ${k === 'pj' ? 'partidos' : 'goles'} o más en Lanús`, 'marca', (j) => j.t[C[k]] >= n);
  mas('extranjero', 'No nació en la Argentina', 'pais', (j) => j.pais && j.pais !== 'Argentina');
  mas('volvio', 'Se fue de Lanús y volvió', 'vuelta', (j) => etapas(j).length > 1);
  mas('capitan', 'Salió a la cancha como capitán', 'capitan', (j) => j.ap.some(([p, a]) => a[6] && a[1] === 0 && p.T.oficial));
  mas('expulsado', 'Lo echaron al menos dos veces', 'roja', (j) => j.t[C.tr] >= 2);
  mas('copa', 'Le hizo un gol a un equipo de otro país', 'gol', (j) => [...j.gp].some((p) => p.T.oficial && p.R.pais !== 'Argentina' && golesDe(p, j.i)));
  for (const id of ['banfield', 'river-plate', 'boca-juniors', 'racing-club', 'independiente', 'san-lorenzo']) { const R = D.R.find((x) => x.id === id); if (R) mas(`gol-${id}`, `Le hizo un gol a ${R.n.replace(/ (Club|Plate|Juniors)$/, '')}`, 'gol', (j) => [...j.gp].some((p) => p.T.oficial && p.R === R && golesDe(p, j.i))); }
  for (const x of D.DT) { const ps = x.ps.filter((p) => p.T.oficial); if (ps.length >= 60 && ps.at(-1).anio >= 1985) mas(`dt-${x.id}`, `Jugó con ${{ 'robert-carlos-mario-gomez': 'Mario Gómez' }[x.id] ?? apellido(x.n, primeros())} de técnico`, 'dt', new Set(ps.flatMap((p) => p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => D.J[a[0]])))); }
  return (cache = r);
}
export const conocido = (j) => j.t[C.pj] >= 40 && j.anios.at(-1) >= 1985;
export const rasgo = (id) => rasgos().find((x) => x.id === id);
const cumplen = (a, b) => [...a.q].filter((j) => b.q.has(j)).sort((x, y) => y.t[C.pj] - x.t[C.pj]);

// ---------- La grilla ----------
const INTENTOS = 12;
export function crearGrilla(e) {
  const R = rasgos(), tipos = [...new Set(R.map((x) => x.g))];
  for (let v = 0; v < 4000; v++) {
    const l = [], n = {}; while (l.length < 6) { const g = tirar(e) < 0.4 ? 'club' : uno(e, tipos), x = uno(e, R.filter((y) => y.g === g)); if (l.includes(x) || (n[g] ?? 0) >= (g === 'club' ? 3 : 1)) continue; n[g] = (n[g] ?? 0) + 1; l.push(x); }
    const f = l.slice(0, 3), c = l.slice(3); if (f.every((a) => c.every((b) => cumplen(a, b).filter(conocido).length >= 4))) return Object.assign(e, { f: f.map((x) => x.id), c: c.map((x) => x.id), p: Array(9).fill(''), n: 0, sel: null });
  }
  throw new Error('No salió una grilla');
}
export function grilla(raiz) {
  mesa(raiz, { clave: 'grilla', titulo: 'La grilla', sub: 'Un jugador para cada cruce', crear: crearGrilla,
    reglas: ['Tocá un casillero y escribí un jugador de Lanús que cumpla lo de su fila y lo de su columna.', 'Cada jugador se usa una sola vez.', `Tenés ${INTENTOS} intentos para los nueve casilleros.`, 'Vale lo que dice nuestra base: si falta un club en la carrera de alguien, puede no tomarlo.'],
    pintar: (caja, e, m) => {
      const F = e.f.map(rasgo), K = e.c.map(rasgo); if ([...F, ...K].some((x) => !x)) throw new Error('grilla vieja');
      const bien = e.p.filter(Boolean).length, aviso = el('p', { class: 'aviso-j', role: 'status' }, e.av ?? '');
      const probar = (j) => { const i = e.sel; e.n++; if (F[Math.floor(i / 3)].q.has(j) && K[i % 3].q.has(j)) { e.p[i] = j.id; e.sel = null; e.av = ''; } else { const x = F[Math.floor(i / 3)].q.has(j) ? K[i % 3] : F[Math.floor(i / 3)]; e.av = `${j.n} no: no figura en "${x.t}".`; } const ok = e.p.every(Boolean); if (ok || e.n >= INTENTOS) { e.sel = null; m.cerrar(ok); } m.guardar(); m.ver(); };
      const b = e.sel !== null && !e.fin && buscador(probar, e.p);
      const celda = (i) => { const j = e.p[i] && porId(e.p[i]), cu = e.fin && !j && cumplen(F[Math.floor(i / 3)], K[i % 3]); return j ? el('a', { class: 'celda bien', href: `#j/${j.id}` }, j.foto ? imagen(j) : el('span', { class: 'inic' }, corto(j)[0]), el('b', {}, corto(j))) : cu ? el('div', { class: 'celda no' }, el('small', {}, cu.slice(0, 3).map(corto).join(', '))) : el('button', { type: 'button', class: `celda ${e.sel === i ? 'sel' : ''}`, 'aria-label': `${F[Math.floor(i / 3)].t}, ${K[i % 3].t}`, onclick: () => { e.sel = i; e.av = ''; m.ver(); document.querySelector('.busca-j input')?.focus({ preventScroll: true }); document.querySelector('.busca-j')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, e.sel === i ? '?' : '+'); };
      poner(caja, !e.fin && el('div', { class: 'avance' }, el('span', {}, `${bien} de 9`), el('span', {}, INTENTOS - e.n === 1 ? 'Queda 1 intento' : `Quedan ${INTENTOS - e.n} intentos`)),
        e.fin && final(m, { titulo: 'La grilla', numero: `${bien}/9`, texto: bien === 9 ? `Completa en ${e.n} intentos` : bien > 5 ? 'Muy buena' : 'La próxima sale', cuadros: [0, 3, 6].map((f) => e.p.slice(f, f + 3).map((x) => (x ? 'v' : 'g')).join('')), nombre: 'la-grilla', h: 'grilla' }),
        el('div', { class: 'grilla3' }, el('span'), K.map((x) => el('div', { class: 'rasgo' }, x.t)), F.map((x, f) => [el('div', { class: 'rasgo' }, x.t), [0, 1, 2].map((c) => celda(f * 3 + c))])),
        aviso, b && el('div', { class: 'cajon' }, el('p', { class: 'consigna' }, `${F[Math.floor(e.sel / 3)].t} y ${K[e.sel % 3].t.replace(/^[A-Z](?=[a-záéíóú])/, (c) => c.toLowerCase())}`), b.nodo),
        e.fin && bien < 9 && el('p', { class: 'chica' }, 'En los que faltaron van algunas respuestas posibles.'),
        !e.fin && e.n > 0 && el('button', { type: 'button', class: 'ver', onclick: () => { m.cerrar(false); m.ver(); } }, 'Me rindo'));
    } });
}

// ---------- Más o menos ----------
const MEDIDA = { pj: ['partidos', 'partidos en Lanús', 60], g: ['goles', 'goles en Lanús', 5], ta: ['amarillas', 'amarillas en Lanús', 8] };
const lote = (k) => D.J.filter((j) => j.foto && j.t[C[k]] >= MEDIDA[k][2] && j.t[C.pj] >= 40 && (k !== 'ta' || j.anios[0] >= 1992) && !(k === 'g' && j.arquero)).sort((a, b) => a.id.localeCompare(b.id));
const LARGO = 40;
export function crearMas(e, libre, k) {
  e.k = k ?? uno(e, libre ? ['pj', 'g'] : ['pj', 'g', 'pj', 'g', 'ta']); const L = lote(e.k), v = (j) => j.t[C[e.k]], l = [uno(e, L)], us = new Set(l);
  while (l.length < LARGO) { // cada vez más parejos: primero se llevan mucho, después casi nada
    const a = v(l.at(-1)), n = l.length, min = n < 4 ? 0.45 : n < 8 ? 0.25 : n < 14 ? 0.1 : 0.01, max = n < 8 ? 9 : n < 14 ? 1.2 : 0.7, dif = (j) => Math.abs(v(j) - a) / Math.max(v(j), a);
    let c = L.filter((j) => !us.has(j) && v(j) !== a && dif(j) >= min && dif(j) <= max); if (!c.length) c = L.filter((j) => !us.has(j) && v(j) !== a); if (!c.length) break;
    const arriba = c.filter((j) => v(j) > a), abajo = c.filter((j) => v(j) < a), x = uno(e, arriba.length && abajo.length ? (tirar(e) < 0.5 ? arriba : abajo) : c); l.push(x); us.add(x); // mitad y mitad: que no convenga contestar siempre lo mismo
  }
  return Object.assign(e, { l: l.map((j) => j.id), i: 0 });
}
export function masomenos(raiz) {
  mesa(raiz, { clave: 'masomenos', titulo: 'Más o menos', sub: 'Una racha, hasta que falles', crear: crearMas,
    reglas: ['Ves los números de un jugador y tenés que decir si el siguiente tiene más o menos.', 'Al principio se llevan mucho; después, casi nada.', 'Con un error se termina.', 'Los números son los oficiales del club, a hoy.'],
    pintar: (caja, e, m) => {
      const [n, largo] = MEDIDA[e.k], A = porId(e.l[e.i]), B = porId(e.l[e.i + 1]), v = (j) => j.t[C[e.k]], rec = leer('mg-mas-rec', {}); if (!A || !B) throw new Error('partida vieja');
      let quieto = false; const dice = (mas) => { if (quieto) return; quieto = true; const bien = mas === v(B) > v(A), c = caja.querySelector('.cual:last-of-type'); c.classList.add(bien ? 'bien' : 'mal'); poner(c.querySelector('.valor'), el('b', {}, miles(v(B))), n);
        if (bien) { e.i++; if (e.i > (rec[e.k] ?? 0)) { rec[e.k] = e.i; guardar('mg-mas-rec', rec); } } const fin = !bien || e.i >= e.l.length - 1; if (fin) { e.mal = !bien; if (e.mal) e.i = Math.min(e.i, e.l.length - 2); m.cerrar(e.i >= 10); } m.guardar(); setTimeout(() => { if (caja.isConnected) m.ver(); }, bien ? 900 : 1500); };
      const tarj = (j, valor, bot) => el('div', { class: 'cual' }, imagen(j), el('div', { class: 'pie-c' }, el('h2', { class: 'tit' }, j.n), el('div', { class: 'valor' }, valor && [el('b', {}, miles(v(j))), n]), bot));
      const medidas = m.libre && el('div', { class: 'grupo', role: 'group', 'aria-label': 'Qué se compara' }, Object.entries(MEDIDA).map(([k, x]) => el('button', { type: 'button', 'aria-pressed': String(k === e.k), onclick: () => { if (k === e.k) return; delete e.fin; delete e.mal; crearMas(e, true, k); m.guardar(); m.ver(); } }, x[0][0].toUpperCase() + x[0].slice(1))));
      const bot = () => el('div', { class: 'mas-menos' }, el('button', { type: 'button', class: 'boton', onclick: () => dice(true) }, 'Más'), el('button', { type: 'button', class: 'boton claro', onclick: () => dice(false) }, 'Menos'));
      if (e.fin) { const total = e.i >= e.l.length - 1; return poner(caja, medidas, final(m, { titulo: 'Más o menos', numero: String(e.i), texto: e.i === 1 ? 'acierto seguido' : 'aciertos seguidos', img: `${e.i === 1 ? 'acierto seguido' : 'aciertos seguidos'} con los ${n}. ¿Y vos?`, nombre: 'mas-o-menos', h: 'masomenos', extra: el('p', {}, `Tu mejor marca en ${n}: ${rec[e.k] ?? 0}.`) }), !total && el('p', { class: 'centro' }, `${A.n} tiene ${miles(v(A))} y ${B.n}, ${miles(v(B))}.`)); }
      poner(caja, medidas, el('div', { class: 'avance' }, el('span', {}, `Racha: ${e.i}`), el('span', {}, `Mejor: ${rec[e.k] ?? 0}`)), el('p', { class: 'consigna' }, `¿${B.n} tiene más o menos ${largo}?`), el('div', { class: 'cuales' }, tarj(A, true), tarj(B, false, bot())));
    } });
}

// ---------- Conexiones ----------
const ERRORES = 4, TONOS = ['v', 'a', 'b', 'm'];
export function crearConexiones(e) {
  const R = rasgos().filter((x) => x.id !== 'capitan'), tipos = [...new Set(R.map((x) => x.g))], ok = (j) => j.t[C.pj] >= 60 && j.anios.at(-1) >= 1990;
  for (let v = 0; v < 4000; v++) {
    const gs = []; while (gs.length < 4) { const g = tirar(e) < 0.35 ? 'club' : uno(e, tipos), x = uno(e, R.filter((y) => y.g === g)); if (gs.includes(x) || gs.filter((y) => y.g === g).length >= (g === 'club' ? 2 : 1)) continue; gs.push(x); }
    const solo = gs.map((x) => [...x.q].filter((j) => ok(j) && gs.every((y) => y === x || !y.q.has(j)))); // cada jugador entra en un solo grupo: hay una única solución
    if (solo.some((l) => l.length < 5)) continue;
    const us = new Set(), l = solo.map((s) => mezcla(e, s.sort((a, b) => a.id.localeCompare(b.id))).filter((j) => !us.has(corto(j)) && us.add(corto(j))).slice(0, 4).map((j) => j.id));
    return Object.assign(e, { g: gs.map((x, i) => ({ r: x.id, j: l[i] })), o: mezcla(e, l.flat()), sel: [], ok: [], mal: 0, prob: [] });
  }
  throw new Error('No salieron las conexiones');
}
export function conexiones(raiz) {
  mesa(raiz, { clave: 'conexiones', titulo: 'Conexiones', sub: 'Cuatro grupos de cuatro', crear: crearConexiones,
    reglas: ['Hay 16 jugadores y cuatro grupos escondidos: compañeros de un título, un mismo club, un técnico, un puesto.', 'Marcá cuatro que tengan algo en común y probá.', 'Cada jugador entra en un solo grupo.', `Con ${ERRORES} errores se termina.`],
    pintar: (caja, e, m) => {
      const G = e.g.map((x) => ({ ...x, R: rasgo(x.r) })), de = (id) => G.findIndex((x) => x.j.includes(id)); if (G.some((x) => !x.R || x.j.some((id) => !porId(id)))) throw new Error('partida vieja');
      const faltan = e.o.filter((id) => !e.ok.includes(de(id)));
      const probar = () => { const s = e.sel.map(de), k = [...e.sel].sort().join(); if (e.prob.some((x) => x.k === k)) { e.av = 'Esos cuatro ya los probaste.'; return m.ver(); } e.prob.push({ k, s }); if (new Set(s).size === 1) { e.ok.push(s[0]); e.sel = []; e.av = ''; if (e.ok.length === 4) m.cerrar(true); } else { e.mal++; e.av = Math.max(...s.map((x) => s.filter((y) => y === x).length)) === 3 ? 'Casi: tenés tres bien.' : 'No es un grupo.'; if (e.mal >= ERRORES) m.cerrar(false); } m.guardar(); m.ver(); };
      const banda = (i, perdido) => el('div', { class: `banda b${i} ${perdido ? 'perdida' : ''}` }, el('b', {}, G[i].R.t), el('span', {}, G[i].j.map((id) => corto(porId(id))).join(', ')));
      poner(caja, e.fin ? final(m, { titulo: 'Conexiones', numero: `${e.ok.length}/4`, texto: e.fin === 'si' ? (e.mal ? `Con ${plural(e.mal, 'error', 'errores')}` : 'Sin errores') : 'Se terminaron los intentos', cuadros: e.prob.map((x) => x.s.map((i) => TONOS[i]).join('')), nombre: 'conexiones', h: 'conexiones' }) : el('div', { class: 'avance' }, el('span', {}, `${e.ok.length} de 4 grupos`), el('span', {}, ERRORES - e.mal === 1 ? 'Te queda 1 error' : `Te quedan ${ERRORES - e.mal} errores`)),
        e.ok.map((i) => banda(i)), e.fin === 'no' && [0, 1, 2, 3].filter((i) => !e.ok.includes(i)).map((i) => banda(i, true)),
        !e.fin && el('div', { class: 'fichas-c' }, faltan.map((id) => { const si = e.sel.includes(id); return el('button', { type: 'button', 'aria-pressed': String(si), onclick: () => { if (si) e.sel = e.sel.filter((x) => x !== id); else if (e.sel.length < 4) e.sel.push(id); e.av = ''; m.guardar(); m.ver(); } }, corto(porId(id))); })),
        el('p', { class: 'aviso-j', role: 'status' }, !e.fin && e.av),
        !e.fin && el('div', { class: 'acciones centrado' }, el('button', { type: 'button', class: 'boton', disabled: e.sel.length !== 4, onclick: probar }, 'Probar'), el('button', { type: 'button', class: 'boton claro', onclick: () => { e.o = mezclar(e.o); m.ver(); } }, 'Mezclar'), e.sel.length > 0 && el('button', { type: 'button', class: 'boton claro', onclick: () => { e.sel = []; m.ver(); } }, 'Soltar')));
    } });
}

// ---------- El impostor: en grupo, con un solo celular ----------
const TEMAS = { idolos: ['Los más conocidos', () => D.J.filter((j) => j.t[C.pj] >= 150 && j.anios.at(-1) >= 1995)], plantel: ['Plantel actual', () => D.J.filter((j) => j.pl?.sit === 'plantel' && j.t[C.pj])], siglo: ['Desde 2000', () => D.J.filter((j) => j.t[C.pj] >= 40 && j.anios.at(-1) >= 2000)], campeones: ['Campeones', () => { const T = new Set(D.T.filter((t) => t.titulo === 'principal' && t.anio > 1990)); return D.J.filter((j) => j.t[C.pj] >= 30 && j.of.some((f) => T.has(D.T[f[0]]) && f[C.pj + 1])); }], rivales: ['Equipos rivales', () => D.R.filter((r) => r.foto && r.ps.filter((p) => p.T.oficial).length >= 40)] };
export function impostor(raiz) {
  const cfg = Object.assign({ quienes: ['', '', '', ''], imp: 1, tema: 'idolos', pista: true }, leer('mg-impostor', {})), caja = el('div', { class: 'juego impostor' }); let r = null;
  const nombre = (i) => cfg.quienes[i].trim() || `Jugador ${i + 1}`, N = () => cfg.quienes.length, graba = () => guardar('mg-impostor', cfg);
  const repartir = () => { graba(); const l = TEMAS[cfg.tema][1](); r = { x: l[Math.floor(Math.random() * l.length)], imp: new Set(mezclar([...cfg.quienes.keys()]).slice(0, cfg.imp)), i: 0, ve: false, arranca: Math.floor(Math.random() * N()) }; pintar(); };
  const pista = (x) => (x.k === 'r' ? (x.pais && x.pais !== 'Argentina' ? `Es de ${x.pais}` : 'Es argentino') : [x.puesto, x.anios.length && `estuvo en Lanús ${x.anios.at(-1) >= 2020 ? 'hace poco' : `por ${x.anios.at(-1)}`}`].filter(Boolean).join(', '));
  const armar = () => {
    const pone = (n) => { while (N() < n) cfg.quienes.push(''); cfg.quienes.length = n; if (n < 6) cfg.imp = 1; graba(); pintar(); };
    return [el('div', { class: 'imp-cant' }, el('button', { type: 'button', class: 'boton claro', 'aria-label': 'Uno menos', disabled: N() <= 3, onclick: () => pone(N() - 1) }, '−'), el('p', {}, el('b', {}, N()), 'jugadores'), el('button', { type: 'button', class: 'boton claro', 'aria-label': 'Uno más', disabled: N() >= 12, onclick: () => pone(N() + 1) }, '+')),
      el('div', { class: 'imp-nombres' }, cfg.quienes.map((q, i) => { const c = el('input', { type: 'text', class: 'entrada', maxlength: 18, placeholder: `Jugador ${i + 1}`, 'aria-label': `Nombre del jugador ${i + 1}` }); c.value = q; c.addEventListener('input', () => { cfg.quienes[i] = c.value; graba(); }); return c; })),
      el('p', { class: 'consigna' }, 'Qué toca'), el('div', { class: 'grupo suelto' }, Object.entries(TEMAS).map(([k, [t]]) => el('button', { type: 'button', 'aria-pressed': String(k === cfg.tema), onclick: () => { cfg.tema = k; graba(); pintar(); } }, t))),
      N() >= 6 && [el('p', { class: 'consigna' }, 'Impostores'), el('div', { class: 'grupo' }, [1, 2].map((n) => el('button', { type: 'button', 'aria-pressed': String(n === cfg.imp), onclick: () => { cfg.imp = n; graba(); pintar(); } }, n)))],
      el('p', { class: 'consigna' }, 'Al impostor le damos una pista'), el('div', { class: 'grupo' }, [[true, 'Sí'], [false, 'No']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === cfg.pista), onclick: () => { cfg.pista = v; graba(); pintar(); } }, t))),
      el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: repartir }, 'Repartir')),
      el('ol', { class: 'pistas' }, ['El celular pasa de mano en mano y cada uno mira lo suyo a solas.', 'A todos les toca el mismo nombre, menos al impostor, que solo sabe que es impostor.', 'Por turno, cada uno dice una palabra sobre lo que le tocó, sin regalarlo.', 'Después de una o dos vueltas se vota. Si el impostor zafa, o si lo descubren pero adivina el nombre, gana.'].map((t) => el('li', {}, t)))];
  };
  const pintar = () => {
    if (!r) return poner(caja, armar());
    if (r.i < N()) { const yo = r.imp.has(r.i); return poner(caja, el('div', { class: `pase ${r.ve ? 'abierto' : ''}` }, r.ve ? [yo ? el('b', { class: 'tit' }, 'Sos el impostor') : [r.x.foto && el('div', { class: 'pase-foto' }, imagen(r.x)), el('b', { class: 'tit' }, r.x.n)], el('p', {}, yo ? (cfg.pista ? `Una pista: ${pista(r.x)}.` : 'Escuchá a los demás y disimulá.') : 'Que no se te note.'), el('button', { type: 'button', class: 'boton', onclick: () => { r.i++; r.ve = false; pintar(); } }, r.i === N() - 1 ? 'Listo, a jugar' : 'Ya lo vi, pasalo')] : [el('p', {}, 'Le toca mirar a'), el('b', { class: 'tit' }, nombre(r.i)), el('button', { type: 'button', class: 'boton', onclick: () => { r.ve = true; pintar(); } }, 'Ver lo mío')])); }
    if (!r.fin) return poner(caja, el('div', { class: 'pase' }, el('p', {}, 'Empieza hablando'), el('b', { class: 'tit' }, nombre(r.arranca)), el('p', {}, `Hay ${cfg.imp === 1 ? 'un impostor' : 'dos impostores'}. Cuando hayan votado, abrilo.`), el('button', { type: 'button', class: 'boton', onclick: () => { r.fin = true; pintar(); } }, 'Mostrar quién era')));
    poner(caja, el('div', { class: 'pase abierto' }, el('p', {}, cfg.imp === 1 ? 'El impostor era' : 'Los impostores eran'), el('b', { class: 'tit' }, [...r.imp].map(nombre).join(' y ')), el('p', {}, 'Lo que había que adivinar: ', enlace(`#${r.x.k}/${r.x.id}`, r.x.n)), el('div', { class: 'acciones centrado' }, el('button', { type: 'button', class: 'boton', onclick: repartir }, 'Otra ronda'), el('button', { type: 'button', class: 'boton claro', onclick: () => { r = null; pintar(); } }, 'Cambiar jugadores'))));
  };
  poner(raiz, cab('El impostor', 'Para jugar en grupo con un solo celular'), caja); pintar();
}
