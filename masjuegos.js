// Más juegos de saber: el once incompleto, ¿quién soy? y el bingo granate.
import { el, poner, dia, plural, mini, imagen } from './util.js';
import { D, C, oficiales, etapa } from './datos.js';
import { enlace, marcador, equipos } from './vistas.js';
import { lugaresDe } from './piezas.js';
import { mesa, final, uno, mezcla, tirar, turno, porId, corto, solo, buscador } from './mesa.js';
import { rasgos, rasgo, conocido } from './saber.js';

// ---------- El once incompleto ----------
const ERRORES = 5, PISTAS = 3, GRANDES = new Set(['banfield', 'river-plate', 'boca-juniors', 'racing-club', 'independiente', 'san-lorenzo']);
// Finales, triunfos en copas internacionales y triunfos a los grandes y a Banfield, desde 1996.
export const paraRecordar = () => oficiales().filter((p) => p.jugado && p.gl !== null && p.f && p.anio >= 1996 && (/^Final/.test(p.inst) || (p.res === 'G' && (GRANDES.has(p.R.id) ? p.gl - p.gr >= 1 && p.anio >= 2003 : p.T.fam === 'Internacional'))) && p.ap.filter((a) => a[1] === 0 && typeof a[0] === 'number').length === 11 && lugaresDe(p));
export const crearOnce = (e) => Object.assign(e, { id: turno(e, paraRecordar())[0].id, ok: [], mal: [], pis: [] });
export function oncetapado(raiz) {
  mesa(raiz, { clave: 'oncetapado', titulo: 'El once incompleto', sub: 'Un partido para recordar y once lugares vacíos', crear: crearOnce,
    reglas: ['Escribí a los once titulares de Lanús en ese partido, en cualquier orden: cada uno va solo a su lugar.', `Con ${ERRORES} errores se termina.`, `Si te trabás, tocá un lugar vacío y te muestra las iniciales. Tenés ${PISTAS}.`],
    pintar: (caja, e, m) => {
      const p = oficiales().find((x) => x.id === e.id), g = p && lugaresDe(p); if (!g) throw new Error('partida vieja');
      const [a, b] = equipos(p), once = g.map((x) => D.J[x.a[0]].id), n = e.ok.length;
      const probar = (j) => { if (once.includes(j.id)) { e.ok.push(j.id); e.av = `${j.n}, bien.`; } else { e.mal.push(j.id); const s = p.ap.find((x) => x[0] === j.i); e.av = s ? `${j.n} estuvo, pero ${s[1] === 1 ? 'entró desde el banco' : 'se quedó en el banco'}.` : `${j.n} no estuvo.`; } if (e.ok.length === 11) m.cerrar(true); else if (e.mal.length >= ERRORES) m.cerrar(false); m.guardar(); m.ver(); if (!e.fin) document.querySelector('.busca-j input')?.focus({ preventScroll: true }); };
      const quedan = PISTAS - e.pis.length;
      const campo = el('div', { class: 'cancha armada' }, g.map(({ a: ap, x, y }) => { const j = D.J[ap[0]], si = e.ok.includes(j.id), ini = e.pis.includes(j.id), est = { left: `${Math.min(90, Math.max(10, x))}%`, top: `${y}%` }, letras = j.n.split(' ').map((w) => w[0]).join('');
        if (si || e.fin) return el(e.fin ? 'a' : 'div', { href: e.fin ? `#j/${j.id}` : null, class: `lugar lleno ${si ? 'acerto' : 'falto'}`, estilo: est }, mini(j), el('b', {}, solo(j)));
        return el('button', { type: 'button', class: 'lugar', disabled: ini || !quedan, 'aria-label': ini ? `Iniciales ${letras}` : `Ver iniciales: ${D.pos[ap[7]]}`, estilo: est, onclick: () => { e.pis.push(j.id); m.guardar(); m.ver(); } }, el('span', { class: 'mini' }, ini ? letras : '?'), ap[5] ? el('small', {}, ap[5]) : null); }));
      poner(caja, e.fin && final(m, { titulo: 'El once incompleto', numero: `${n}/11`, texto: n === 11 ? 'Los once' : n > 7 ? 'Casi todos' : n > 3 ? 'Medio equipo' : 'Partido difícil', nombre: 'once-incompleto', h: 'oncetapado', cuadros: [g.map((x) => (e.ok.includes(D.J[x.a[0]].id) ? (e.pis.includes(D.J[x.a[0]].id) ? 'a' : 'v') : 'g')).join('')].flatMap((s) => [s.slice(0, 6), s.slice(6)]), extra: enlace(`#p/${p.id}`, 'Ver la ficha del partido') }),
        el('div', { class: 'partido-j' }, el('span', {}, [p.T.n, p.T.anio, p.inst && !/^fecha/i.test(p.inst) && p.inst].filter(Boolean).join(', ')), el('b', { class: 'tit' }, `${a} ${marcador(p)} ${b}`), el('span', {}, dia(p.f))),
        !e.fin && [el('div', { class: 'avance' }, el('span', {}, `${n} de 11`), el('span', {}, ERRORES - e.mal.length === 1 ? 'Te queda 1 error' : `Te quedan ${ERRORES - e.mal.length} errores`)), buscador(probar, [...e.ok, ...e.mal]).nodo, el('p', { class: 'aviso-j', role: 'status' }, e.av)], campo,
        !e.fin && el('div', { class: 'acciones centrado' }, el('span', { class: 'chica' }, quedan ? `Tocá un lugar para ver las iniciales: ${quedan === 1 ? 'queda 1 pista' : `quedan ${quedan} pistas`}.` : 'Ya usaste las pistas.'), el('button', { type: 'button', class: 'ver', onclick: () => { m.cerrar(false); m.ver(); } }, 'Me rindo')));
    } });
}

// ---------- ¿Quién soy? ----------
const RONDAS = 3, MAXIMO = 6;
// Los clubes de un jugador en orden. Los que no tienen año en ninguna fuente van aparte, al final.
export function camino(j) {
  const m = new Map();
  for (const f of j.fuera) if (f[0] === 0) { const w = (f[13] || '').match(/\d{4}/)?.[0] ?? j.otros.find((o) => o[3] && o[3] === f[2])?.[1]; m.set(f[2] || f[1], { n: f[1], id: f[2], y: w ? +w : null }); }
  if (!m.size) for (const o of j.otros) if (!/^Lanús/.test(o[0]) && !m.has(o[3] || o[0])) m.set(o[3] || o[0], { n: o[0], id: o[3], y: o[1] ? +o[1] : null });
  const l = [...m.values()], con = l.filter((x) => x.y).sort((a, b) => a.y - b.y); return { con, sin: l.filter((x) => !x.y) };
}
export const candidatos = () => D.J.filter((j) => j.t[C.pj] >= 45 && j.anios.at(-1) >= 1995 && j.foto && j.puesto && camino(j).con.length >= 3).sort((a, b) => a.id.localeCompare(b.id));
export const crearQuien = (e) => Object.assign(e, { l: turno(e, candidatos(), RONDAS).map((j) => j.id), i: 0, p: 0, mal: [], pts: [], ve: false });
export function quiensoy(raiz) {
  mesa(raiz, { clave: 'quiensoy', titulo: '¿Quién soy?', sub: 'Tres jugadores de Lanús, por los clubes donde pasaron', crear: crearQuien,
    reglas: [`Cada jugador arranca valiendo ${MAXIMO} puntos.`, 'Ves dos clubes de su carrera. Cada error, o cada pista que pidas, abre otra y vale un punto menos.', 'Las carreras salen de nuestra base: a alguna le puede faltar un club.'],
    pintar: (caja, e, m) => {
      const j = porId(e.l[Math.min(e.i, RONDAS - 1)]); if (!j) throw new Error('partida vieja');
      const tot = e.pts.reduce((a, b) => a + b, 0);
      if (e.fin) return poner(caja, final(m, { titulo: '¿Quién soy?', numero: `${tot}/${RONDAS * MAXIMO}`, texto: tot === RONDAS * MAXIMO ? 'Perfecto' : tot >= 12 ? 'Muy buena' : tot >= 6 ? 'Bastante bien' : 'Mañana hay revancha', nombre: 'quien-soy', h: 'quiensoy', cuadros: e.pts.map((x) => 'v'.repeat(x).padEnd(MAXIMO, 'g')) }), el('ul', { class: 'lista' }, e.l.map((id, i) => { const x = porId(id); return el('li', {}, el('a', { href: `#j/${id}`, class: 'hito' }, mini(x), el('span', {}, el('span', { class: 'nom' }, x.n), el('span', { class: 'sub' }, etapa(x))), el('span', { class: 'n' }, e.pts[i], el('small', {}, e.pts[i] === 1 ? 'punto' : 'puntos')))); })));
      const { con, sin } = camino(j), p = e.p, ver = e.ve;
      const club = (x) => el('li', {}, el('span', { class: 'mini esc' }, x.id ? el('img', { src: `medios/o/${x.id}.webp`, alt: '', onerror: (ev) => ev.target.replaceWith(x.n[0]) }) : x.n[0]), el('b', {}, x.n), (p >= 2 || ver) && x.y && el('small', {}, x.y));
      const t = j.t, datos = [(p >= 2 || ver) && `En Lanús: ${etapa(j)}.`, (p >= 3 || ver) && `${j.puesto}. ${plural(t[C.pj], 'partido', 'partidos')} y ${j.arquero ? plural(t[C.vi], 'valla invicta', 'vallas invictas') : plural(t[C.g], 'gol', 'goles')} en el club.`, p >= 5 && !ver && `Sus iniciales: ${j.n.split(' ').map((w) => `${w[0]}.`).join(' ')}`].filter(Boolean);
      const cierra = (pts) => { e.pts.push(pts); e.ve = true; }, otra = () => { if (e.p >= MAXIMO - 1) cierra(0); else e.p++; };
      const probar = (x) => { if (x === j) { e.av = ''; cierra(MAXIMO - e.p); } else { e.mal.push(x.id); e.av = `No es ${x.n}.`; otra(); } m.guardar(); m.ver(); }, SIGUE = ['El resto de su carrera', 'Los años', 'El puesto y sus números', 'La foto borrosa', 'Las iniciales'];
      poner(caja, el('div', { class: 'avance' }, el('span', {}, `Jugador ${e.i + 1} de ${RONDAS}`), el('span', {}, `${plural(tot, 'punto', 'puntos')}`)),
        (p >= 4 || ver) && el('div', { class: `quien ${ver ? '' : 'tapada muy n3'} ${j.foto === 2 ? 'recorte' : ''}` }, imagen(j, '', ver ? j.n : 'Foto borrosa del jugador')),
        ver ? el('div', { class: 'centro' }, el('h2', { class: 'tit' }, e.pts.at(-1) ? `¡Es ${j.n}!` : `Era ${j.n}`), el('p', {}, e.pts.at(-1) ? `Sumaste ${plural(e.pts.at(-1), 'punto', 'puntos')}.` : 'Esta vez no sumaste.'), el('button', { type: 'button', class: 'boton', onclick: () => { if (e.i + 1 >= RONDAS) m.cerrar(tot >= 12); else Object.assign(e, { i: e.i + 1, p: 0, mal: [], ve: false }); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); } }, e.i + 1 >= RONDAS ? 'Ver el resultado' : 'El siguiente')) : el('p', { class: 'consigna' }, p ? 'Jugó en Lanús y también en' : 'Jugó en Lanús y en estos dos clubes, entre otros'),
        el('ol', { class: 'camino-j' }, (p || ver ? con : con.slice(0, 2)).map(club), (p || ver) && sin.map(club)), datos.map((d) => el('p', { class: 'dato-j' }, d)),
        !ver && [el('p', { class: 'aviso-j', role: 'status' }, e.av), buscador(probar, e.mal).nodo, el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton claro', onclick: () => { e.av = ''; otra(); m.guardar(); m.ver(); } }, p < MAXIMO - 1 ? `Pista: ${SIGUE[p].toLowerCase()}` : 'Me rindo'), el('span', { class: 'chica' }, `Ahora vale ${plural(MAXIMO - p, 'punto', 'puntos')}.`))]);
    } });
}

// ---------- Bingo granate ----------
const CASILLAS = 12, BOLILLAS = 20;
export function crearBingo(e) {
  const R = rasgos(), tipos = [...new Set(R.map((x) => x.g))], P = D.J.filter((j) => conocido(j) && j.foto && j.t[C.pj] >= 60).sort((a, b) => a.id.localeCompare(b.id));
  for (let v = 0; v < 500; v++) {
    const l = [], n = {}; while (l.length < CASILLAS) { const g = tirar(e) < 0.25 ? 'club' : uno(e, tipos), x = uno(e, R.filter((y) => y.g === g)); if (l.includes(x) || (n[g] ?? 0) >= (g === 'club' ? 4 : 2)) continue; n[g] = (n[g] ?? 0) + 1; l.push(x); }
    // uno para cada casilla, empezando por las más difíciles: el cartón siempre se puede llenar
    const us = new Set(), sale = [...l].sort((a, b) => a.q.size - b.q.size).map((x) => { const c = P.filter((j) => x.q.has(j) && !us.has(j)); if (!c.length) return null; const j = uno(e, c); us.add(j); return j; }); if (sale.includes(null)) continue;
    const resto = mezcla(e, P.filter((j) => !us.has(j) && l.filter((x) => x.q.has(j)).length >= 2)).slice(0, BOLILLAS - CASILLAS); if (resto.length < BOLILLAS - CASILLAS) continue;
    return Object.assign(e, { c: l.map((x) => x.id), l: mezcla(e, [...sale, ...resto]).map((j) => j.id), i: 0, p: Array(CASILLAS).fill(''), h: '' });
  }
  throw new Error('No salió el cartón');
}
export function bingo(raiz) {
  mesa(raiz, { clave: 'bingo', titulo: 'Bingo granate', sub: `Doce casilleros y ${BOLILLAS} jugadores`, crear: crearBingo,
    reglas: ['Sale un jugador por vez. Tocá un casillero que cumpla: queda tapado.', 'Si te equivocás, perdés ese jugador.', 'Si no te conviene ubicarlo, podés pasar.', `Hay ${BOLILLAS} jugadores para doce casilleros. El cartón siempre se puede llenar.`],
    pintar: (caja, e, m) => {
      const R = e.c.map(rasgo), j = porId(e.l[Math.min(e.i, BOLILLAS - 1)]); if (R.some((x) => !x) || !j) throw new Error('partida vieja');
      const n = e.p.filter(Boolean).length, sigue = (k) => { e.h += k; e.i++; const lleno = e.p.every(Boolean); if (lleno || e.i >= BOLILLAS) m.cerrar(lleno); m.guardar(); m.ver(); };
      const toca = (i) => { if (R[i].q.has(j)) { e.p[i] = j.id; e.av = ''; sigue('v'); } else { e.av = `${corto(j)} no: no figura en "${R[i].t}".`; sigue('r'); } };
      poner(caja, e.fin ? final(m, { titulo: 'Bingo granate', numero: n === CASILLAS ? '¡Bingo!' : `${n}/${CASILLAS}`, texto: n === CASILLAS ? `Con ${e.i} jugadores` : n >= 9 ? 'Te faltó poco' : 'La próxima sale', nombre: 'bingo-granate', h: 'bingo', cuadros: [0, 3, 6, 9].map((f) => e.p.slice(f, f + 3).map((x) => (x ? 'v' : 'g')).join('')) }) : el('div', { class: 'bolilla' }, imagen(j), el('div', {}, el('span', {}, `Jugador ${e.i + 1} de ${BOLILLAS}`), el('h2', { class: 'tit' }, j.n), el('button', { type: 'button', class: 'boton claro', onclick: () => { e.av = ''; sigue('g'); } }, 'Paso'))),
        !e.fin && el('div', { class: 'avance' }, el('span', { class: 'aviso-b', role: 'status' }, e.av), el('span', {}, `${n} de ${CASILLAS}`)),
        el('div', { class: 'carton' }, R.map((x, i) => { const q = e.p[i] && porId(e.p[i]); return el(q || e.fin ? 'div' : 'button', { type: q || e.fin ? null : 'button', class: `casilla ${q ? 'tapada-b' : ''}`, onclick: q || e.fin ? () => {} : () => toca(i) }, el('span', {}, x.t), q && el('b', {}, corto(q))); })));
    } });
}
