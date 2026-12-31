// Más juegos de saber: el once incompleto, ¿quién soy? y el bingo granate.
import { el, poner, dia, plural, mini, imagen, escudoLanus, quieto } from './util.js';
import { D, C, oficiales, etapa, jugadoresEn, agrupar } from './datos.js';
import { enlace, marcador } from './vistas.js';
import { lugaresDe, pelota, loHizo } from './piezas.js';
import { pieDe, principal } from './posiciones.js';
import { mesa, final, uno, mezcla, tirar, turno, porId, corto, solo, buscador, vidas } from './mesa.js';
import { placa } from './compartir.js';
import { rasgos, rasgo, conocido } from './saber.js';
import { son, sacudir } from './premios.js';
import { insignia, marcaDe } from './arte.js';

const iniciales = (j) => j.n.split(' ').map((w) => `${w[0]}.`).join(' ');

// ---------- El once incompleto ----------
const ERRORES = 5, GRANDES = new Set(['banfield', 'river-plate', 'boca-juniors', 'racing-club', 'independiente', 'san-lorenzo']);
// Finales, triunfos en copas internacionales y triunfos a los grandes y a Banfield, desde 1996.
let recuerdos, deRec;
export const paraRecordar = () => { if (deRec !== D) { deRec = D; recuerdos = oficiales().filter((p) => p.jugado && p.gl !== null && p.f && p.anio >= 1996 && (/^Final/.test(p.inst) || (p.res === 'G' && (GRANDES.has(p.R.id) ? p.gl - p.gr >= 1 && p.anio >= 2003 : p.T.fam === 'Internacional'))) && p.ap.filter((a) => a[1] === 0 && typeof a[0] === 'number').length === 11 && lugaresDe(p)); } return recuerdos; };
const CUALES = { todos: () => true, finales: (p) => /^Final/.test(p.inst), copas: (p) => p.T.fam === 'Internacional', grandes: (p) => GRANDES.has(p.R.id), nuevos: (p) => p.anio >= 2020 };
export function crearOnce(e) {
  const p = turno(e, paraRecordar().filter(CUALES[e.nv ?? 'todos']))[0], bo = [];
  if (p.DT) { const l = D.DT.filter((x) => x !== p.DT && x.ps.some((q) => q.T.oficial && Math.abs(q.anio - p.anio) <= 7) && x.ps.length > 15), op = mezcla(e, [p.DT, ...mezcla(e, l).slice(0, 3)]); if (op.length === 4) bo.push({ t: '¿Quién dirigía a Lanús ese día?', op: op.map((x) => x.n), ok: op.indexOf(p.DT) }); }
  const en = new Set(p.ap.map((a) => a[0])), entro = p.ap.filter((a) => a[1] === 1 && typeof a[0] === 'number').map((a) => D.J[a[0]]), no = D.J.filter((j) => !en.has(j.i) && j.t[C.pj] >= 25 && j.anios.some((y) => Math.abs(y - p.anio) <= 1));
  if (entro.length && no.length >= 3) { const j = uno(e, entro), op = mezcla(e, [j, ...mezcla(e, no).slice(0, 3)]); bo.push({ t: '¿Quién entró desde el banco?', op: op.map((x) => x.n), ok: op.indexOf(j) }); }
  return Object.assign(e, { id: p.id, ok: [], mal: [], pi: {}, ph: 4, bo, br: [], fase: 'once' });
}
export function oncetapado(raiz) {
  mesa(raiz, { clave: 'oncetapado', titulo: 'El once incompleto', sub: 'Un partido inolvidable y once lugares vacíos', crear: crearOnce, version: 2, niveles: [['todos', 'Todos'], ['finales', 'Finales'], ['copas', 'Copas'], ['grandes', 'A los grandes'], ['nuevos', 'Desde 2020']], rotuloNiveles: 'Qué partidos',
    reglas: ['Escribí a los once titulares de Lanús en ese partido, en cualquier orden: cada uno va solo a su lugar.', 'Con cinco errores se termina.', 'Tocá un lugar vacío para pedir una pista: primero te dice en qué años estuvo; si lo tocás otra vez, las iniciales. Tenés cuatro.', 'Los goles de ese día se van completando cuando nombrás al que los hizo.', 'Al final hay dos preguntas de yapa.', 'Diez puntos por jugador, cinco si usaste una pista, y quince por cada pregunta.'],
    pintar: (caja, e, m) => {
      const p = oficiales().find((x) => x.id === e.id), g = p && lugaresDe(p); if (!g) throw new Error('partida vieja');
      const once = g.map((x) => D.J[x.a[0]].id), n = e.ok.length, nuevo = e.ult, abierto = e.fase !== 'once'; delete e.ult;
      const pts = () => e.ok.reduce((s, id) => s + (e.pi[id] ? 5 : 10), 0) + e.br.filter((r, i) => r === e.bo[i].ok).length * 15;
      const termina = () => { m.cerrar(e.ok.length === 11, { pts: pts() / 125, marca: pts(), d: { ok: e.ok.length, pis: Object.keys(e.pi).length, mal: e.mal.length } }); };
      const aBonus = () => { if (e.bo.length) e.fase = 'yapa'; else { e.fase = 'fin'; termina(); } };
      const probar = (j) => { const bien = once.includes(j.id); if (bien) { e.ok.push(j.id); e.ult = j.id; const h = p.goles.filter((x) => x[0] === 0 && x[2] === j.i && !x[4]).length; e.av = h ? `${corto(j)}, y además hizo ${h === 1 ? 'un gol' : `${h} goles`}.` : `${corto(j)}, bien.`; son('bien'); } else { e.mal.push(j.id); const s = p.ap.find((x) => x[0] === j.i); e.av = s ? `${corto(j)} estuvo, pero ${s[1] === 1 ? 'entró desde el banco' : 'se quedó en el banco'}.` : `${corto(j)} no estuvo.`; son('mal'); } if (e.ok.length === 11 || e.mal.length >= ERRORES) { if (e.ok.length === 11) son('linea'); aBonus(); } m.guardar(); m.ver(); if (!bien) sacudir(document.querySelector('.busca-j')); if (e.fase === 'once') document.querySelector('.busca-j input')?.focus({ preventScroll: true }); };
      const campo = el('div', { class: 'noche-c' }, el('div', { class: 'cancha armada' }, g.map(({ a: ap, x, y }) => { const j = D.J[ap[0]], si = e.ok.includes(j.id), pi = e.pi[j.id], est = { left: `${Math.min(90, Math.max(10, x))}%`, top: `${y}%` };
        if (si || abierto) return el(abierto ? 'a' : 'div', { href: abierto ? `#j/${j.id}` : null, class: `lugar lleno ${si ? 'acerto' : 'falto'} ${nuevo === j.id ? 'cae' : ''}`, estilo: est }, abierto && loHizo(p, ap), mini(j), el('b', {}, solo(j)));
        return el('button', { type: 'button', class: `lugar ${pi ? 'con-pista' : ''}`, disabled: pi === 2 || !e.ph, 'aria-label': pi ? `Pista: ${pi === 2 ? iniciales(j) : etapa(j)}` : `Pedir una pista: ${D.pos[ap[7]]}`, estilo: est, onclick: () => { e.pi[j.id] = (pi ?? 0) + 1; e.ph--; son('da'); m.guardar(); m.ver(); } }, el('span', { class: 'mini cami-v' }, insignia('camiseta'), el('u', {}, ap[5] || '?')), pi && el('small', { class: 'pista-l' }, pi === 2 ? iniciales(j) : `${j.anios[0]} a ${j.anios.at(-1)}`)); })));
      const goles = p.goles.filter((x) => x[0] === 0), cartel = el('div', { class: 'cartel-p' }, el('span', { class: 'copa-n' }, [p.T.n, p.T.anio, p.inst && !/^fecha/i.test(p.inst) && p.inst].filter(Boolean).join(', ')), el('div', { class: 'marca-p' }, el('span', {}, p.cond === 'V' ? mini(p.R) : escudoLanus('esc-c'), el('b', {}, p.cond === 'V' ? p.R.n : 'Lanús')), el('b', { class: 'res-p' }, marcador(p)), el('span', {}, p.cond === 'V' ? escudoLanus('esc-c') : mini(p.R), el('b', {}, p.cond === 'V' ? 'Lanús' : p.R.n))), el('span', {}, dia(p.f)), goles.length > 0 && el('ul', { class: 'goles-p' }, goles.map((x) => { const j = typeof x[2] === 'number' && D.J[x[2]], ve = e.fase === 'fin' || (j && e.ok.includes(j.id)); return el('li', { class: ve ? 'visto' : '' }, pelota(x[4]), x[1] ? `${x[1]}' ` : '', ve ? (j ? corto(j) : x[2] || 'Sin dato') : '¿?'); })));
      if (e.fase === 'yapa') { const i = e.br.length, q = e.bo[i]; return poner(caja, cartel, el('div', { class: 'yapa' }, el('p', { class: 'tit' }, n === 11 ? '¡Los once! Y ahora, la yapa' : `Sacaste ${n}. Todavía queda la yapa`), el('p', { class: 'consigna' }, q.t), el('div', { class: 'opciones-t' }, q.op.map((t, k) => el('button', { type: 'button', onclick: (ev) => { const l = [...ev.currentTarget.parentNode.children]; if (l[0].disabled) return; l.forEach((b, z) => { b.disabled = true; b.classList.add(z === q.ok ? 'bien' : z === k ? 'mal' : 'gris'); }); son(k === q.ok ? 'bien' : 'mal'); e.br.push(k); if (e.br.length === e.bo.length) e.fase = 'fin'; m.guardar(); setTimeout(() => { if (e.fase === 'fin') termina(); if (caja.isConnected) m.ver(); }, 1100); } }, t)))), campo); }
      if (e.fase === 'fin' && !e.fin) termina();
      poner(caja, e.fin && final(m, { titulo: 'El once incompleto', numero: `${n}/11`, texto: `${pts()} puntos`, nombre: 'once-incompleto', h: 'oncetapado', imagen: placa('reto', { como: n >= 9 ? 'gane' : n >= 5 ? 'casi' : 'perdi', juego: 'El once incompleto', numero: `${n} de 11`, frase: `${plural(pts(), 'punto', 'puntos')}. ¿Y vos?` }), cuadros: [once.map((id) => (e.ok.includes(id) ? (e.pi[id] ? 'a' : 'v') : 'g')).join('')].flatMap((s) => [s.slice(0, 6), s.slice(6)]), extra: [e.br.length > 0 && el('p', {}, `En la yapa, ${e.br.filter((r, i) => r === e.bo[i].ok).length} de ${e.bo.length}.`), enlace(`#p/${p.id}`, 'Ver la ficha del partido')] }), cartel,
        !e.fin && [el('div', { class: 'avance' }, el('span', {}, `${n} de 11`), vidas(ERRORES - e.mal.length, ERRORES)), buscador(probar, [...e.ok, ...e.mal]).nodo, el('p', { class: 'aviso-j', role: 'status' }, e.av)], campo,
        !e.fin && el('div', { class: 'acciones centrado' }, el('span', { class: 'chica' }, e.ph ? `Tocá una camiseta para pedir una pista. ${e.ph === 1 ? 'Queda 1' : `Quedan ${e.ph}`}.` : 'Ya usaste las pistas.'), el('button', { type: 'button', class: 'ver', onclick: () => { aBonus(); m.guardar(); m.ver(); } }, 'Me rindo')));
    } });
}

// ---------- ¿Quién soy? ----------
const RONDAS = 3;
// Los clubes de un jugador en orden. Los que no tienen año en ninguna fuente van aparte, al final.
export function camino(j) {
  const m = new Map();
  for (const f of j.fuera) if (f[0] === 0) { const w = (f[13] || '').match(/\d{4}/)?.[0] ?? j.otros.find((o) => o[3] && o[3] === f[2])?.[1]; m.set(f[2] || f[1], { n: f[1], id: f[2], y: w ? +w : null }); }
  if (!m.size) for (const o of j.otros) if (!/^Lanús/.test(o[0]) && !m.has(o[3] || o[0])) m.set(o[3] || o[0], { n: o[0], id: o[3], y: o[1] ? +o[1] : null });
  const l = [...m.values()], con = l.filter((x) => x.y).sort((a, b) => a.y - b.y); return { con, sin: l.filter((x) => !x.y) };
}
const LOTE = { normal: [45, 1995], facil: [100, 2000], dificil: [20, 1990] };
export const candidatos = (nv = 'normal') => D.J.filter((j) => j.t[C.pj] >= LOTE[nv][0] && j.anios.at(-1) >= LOTE[nv][1] && j.foto && j.puesto && camino(j).con.length >= 3).sort((a, b) => a.id.localeCompare(b.id));
export const crearQuien = (e) => Object.assign(e, { l: turno(e, candidatos(e.nv), RONDAS).map((j) => j.id), i: 0, ab: [], mal: [], pts: [], ab0: [], ve: false });
const frecuente = (l) => { const g = [...agrupar(l, (x) => x || undefined)].sort((a, b) => b[1].length - a[1].length)[0]; return g?.[0]; };
const clubLi = (x, conAnio) => el('li', {}, el('span', { class: 'mini esc' }, x.id ? el('img', { src: `medios/o/${x.id}.webp`, alt: '', onerror: (ev) => ev.target.replaceWith(x.n[0]) }) : x.n[0]), el('b', {}, x.n), conAnio && x.y && el('small', {}, x.y));
// Las tarjetas para dar vuelta: [clave, título, dibujo, cuánto cuesta, lo que dice]
export function tarjetas(j) {
  const t = j.t, { con, sin } = camino(j), ju = j.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial), dt = frecuente(ju.map(([p]) => p.DT)), dor = frecuente(ju.map(([, a]) => a[5])), pie = pieDe(j), deb = ju.map(([p]) => p).filter((p) => p.f).sort((a, b) => a.f.localeCompare(b.f))[0], am = jugadoresEn(ju.map(([p]) => p)).filter((x) => x.j !== j).sort((a, b) => b.pj - a.pj)[0];
  return [['puesto', 'Dónde juega', 'puesto', 10, () => [principal(j) || j.puesto, pie].filter(Boolean).join(', ')], ['nace', 'Dónde nació', 'nace', 10, () => [j.lugar, j.pais && j.pais !== 'Argentina' && !j.lugar?.includes(j.pais) ? j.pais : '', j.nac?.slice(0, 4)].filter(Boolean).join(', ') || null], ['anios', 'Cuándo estuvo', 'decada', 15, () => etapa(j)], ['num', 'Sus números', 'marca', 15, () => `${plural(t[C.pj], 'partido', 'partidos')} y ${j.arquero ? plural(t[C.vi], 'valla invicta', 'vallas invictas') : plural(t[C.g], 'gol', 'goles')}`],
    ['dt', 'Su técnico', 'dt', 15, () => dt && `El que más lo dirigió fue ${dt.n}`], ['debut', 'El debut', 'calendario', 15, () => deb && `Contra ${deb.R.n}, el ${dia(deb.f)}`], ['dorsal', 'Su camiseta', 'camiseta', 10, () => dor && `La que más usó fue la ${dor}`], ['camino', 'Toda su carrera', 'club', 20, () => con.length + sin.length > 2 && el('ol', { class: 'camino-j' }, con.map((x) => clubLi(x, true)), sin.map((x) => clubLi(x)))],
    ['amigo', 'Su compañero', 'dos', 20, () => am && `Con quien más jugó es ${am.j.n}`], ['foto', 'La foto', 'camara', 25, () => el('div', { class: `quien tapada muy n4 ${j.foto === 2 ? 'recorte' : ''}` }, imagen(j, '', 'Foto borrosa del jugador'))], ['letras', 'Las iniciales', 'letras', 30, () => iniciales(j)]].map(([k, n, d, c, f]) => ({ k, n, d, c, v: f() })).filter((x) => x.v);
}
export function quiensoy(raiz) {
  mesa(raiz, { clave: 'quiensoy', titulo: '¿Quién soy?', sub: 'Tres misterios y tarjetas para dar vuelta', crear: crearQuien, version: 2, niveles: [['normal', 'Normal'], ['facil', 'Conocidos'], ['dificil', 'Difíciles']],
    reglas: ['Cada jugador arranca valiendo 100 puntos y con dos clubes de su carrera a la vista.', 'Vos elegís qué tarjeta dar vuelta. Cada una tiene su precio: las que más dicen, más cuestan.', 'Cada error cuesta 15.', 'Cuando te quedás sin puntos, pasa al siguiente.', 'Las carreras salen de nuestra base: a alguna le puede faltar un club.'],
    pintar: (caja, e, m) => {
      const j = porId(e.l[Math.min(e.i, RONDAS - 1)]); if (!j) throw new Error('partida vieja');
      const tot = e.pts.reduce((a, b) => a + b, 0), T = tarjetas(j), vale = 100 - e.ab.reduce((s, k) => s + (T.find((x) => x.k === k)?.c ?? 0), 0) - e.mal.length * 15, nuevo = e.ult; delete e.ult;
      if (e.fin) return poner(caja, final(m, { titulo: '¿Quién soy?', numero: tot, texto: tot >= 240 ? 'De otro planeta' : tot >= 160 ? 'Muy buena' : tot >= 80 ? 'Bastante bien' : 'Mañana hay revancha', imagen: placa('reto', { como: 'casi', adivina: 1, juego: '¿Quién soy?', numero: String(tot), frase: 'Puntos de 300. ¿Y vos?' }), nombre: 'quien-soy', h: 'quiensoy', cuadros: e.pts.map((x) => 'v'.repeat(Math.round(x / 20)).padEnd(5, 'g')) }), el('ul', { class: 'lista' }, e.l.map((id, i) => { const x = porId(id); return el('li', {}, el('a', { href: `#j/${id}`, class: 'hito' }, mini(x), el('span', {}, el('span', { class: 'nom' }, x.n), el('span', { class: 'sub' }, etapa(x))), el('span', { class: 'n' }, e.pts[i], el('small', {}, 'puntos')))); })));
      const cierra = (pts) => { e.pts.push(pts); e.ab0.push(e.ab.length + e.mal.length); e.ve = true; };
      const probar = (x) => { if (x === j) { e.av = ''; e.ult = 'cara'; son('linea'); cierra(vale); } else { e.mal.push(x.id); e.av = `No es ${x.n}.`; son('mal'); if (vale - 15 <= 0) cierra(0); } m.guardar(); m.ver(); if (!e.ve) { sacudir(document.querySelector('.legajo')); document.querySelector('.busca-j input')?.focus({ preventScroll: true }); } };
      const sigue = () => { if (e.i + 1 >= RONDAS) m.cerrar(tot >= 150, { pts: tot / 260, marca: tot, d: { sacados: e.pts.filter(Boolean).length, perfecto: e.pts.some((x, i) => x === 100 && !e.ab0[i]) } }); else Object.assign(e, { i: e.i + 1, ab: [], mal: [], ve: false, av: '' }); m.guardar(); m.ver(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); };
      const marcas = el('div', { class: 'tres-m' }, [0, 1, 2].map((i) => el('span', { class: i < e.pts.length ? (e.pts[i] ? 'si' : 'no') : i === e.i ? 'ya' : '' }, i < e.pts.length ? e.pts[i] : i + 1)));
      if (e.ve) { const g = e.pts.at(-1); return poner(caja, marcas, el('div', { class: `revela ${nuevo ? 'llega-j' : ''}` }, el('div', { class: `foto-r ${j.foto === 2 ? 'recorte' : ''}` }, imagen(j, '', j.n)), el('div', {}, el('small', {}, g ? '¡Era!' : 'Era'), el('h2', { class: 'tit' }, j.n), el('p', {}, `${plural(j.t[C.pj], 'partido', 'partidos')} en Lanús, ${etapa(j)}.`), el('p', { class: 'suma' }, g ? `+${g}` : 'Sin puntos'), el('button', { type: 'button', class: 'boton', onclick: sigue }, e.i + 1 >= RONDAS ? 'Ver el resultado' : 'El siguiente'), enlace(`#j/${j.id}`, 'Su ficha')))); }
      const { con } = camino(j);
      poner(caja, marcas, el('div', { class: 'legajo' }, el('div', { class: `sombra-l ${j.foto === 2 ? 'recorte' : ''}`, 'aria-hidden': 'true' }, el('b', {}, '?')), el('div', {}, el('span', {}, 'Ahora vale'), el('b', { class: 'vale-q' }, vale), el('p', {}, 'Además de Lanús, jugó en')), el('ol', { class: 'camino-j dos-c' }, con.slice(0, 2).map((x) => clubLi(x)))),
        buscador(probar, e.mal, '¿Quién es?').nodo, el('p', { class: 'aviso-j', role: 'status' }, e.av),
        el('div', { class: 'tarjetas' }, T.map((x) => { const si = e.ab.includes(x.k); return si ? el('div', { class: `tarjeta abierta t-${x.k} ${nuevo === x.k ? 'gira' : ''}` }, el('small', {}, x.n), typeof x.v === 'string' ? el('b', {}, x.v) : x.v) : el('button', { type: 'button', class: 'tarjeta', disabled: vale - x.c <= 0, 'aria-label': `${x.n}, cuesta ${x.c} puntos`, onclick: () => { e.ab.push(x.k); e.ult = x.k; e.av = ''; son('da'); m.guardar(); const y = scrollY; m.ver(); scrollTo(0, y); } }, insignia(x.d), el('b', {}, x.n), el('small', {}, `-${x.c}`)); })),
        el('div', { class: 'acciones centrado' }, el('button', { type: 'button', class: 'ver', onclick: () => { son('pierde'); cierra(0); m.guardar(); m.ver(); } }, 'No lo saco')));
    } });
}

// ---------- Bingo granate ----------
const CASILLAS = 12, BOLILLAS = 22, META = { normal: 20, facil: 22, dificil: 18 }, FILAS_B = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11]];
export function crearBingo(e) {
  const R = rasgos(), tipos = [...new Set(R.map((x) => x.g))], meta = META[e.nv ?? 'normal'], P = D.J.filter((j) => conocido(j) && j.foto && j.t[C.pj] >= 60).sort((a, b) => a.id.localeCompare(b.id));
  for (let v = 0; v < 500; v++) {
    const l = [], n = {}; while (l.length < CASILLAS) { const g = tirar(e) < 0.25 ? 'club' : uno(e, tipos), x = uno(e, R.filter((y) => y.g === g)); if (l.includes(x) || (n[g] ?? 0) >= (g === 'club' ? 4 : 2)) continue; n[g] = (n[g] ?? 0) + 1; l.push(x); }
    // uno para cada casilla, empezando por las más difíciles: el cartón siempre se puede llenar antes que la máquina
    const us = new Set(), sale = [...l].sort((a, b) => a.q.size - b.q.size).map((x) => { const c = P.filter((j) => x.q.has(j) && !us.has(j)); if (!c.length) return null; const j = uno(e, c); us.add(j); return j; }); if (sale.includes(null)) continue;
    const resto = mezcla(e, P.filter((j) => !us.has(j) && l.filter((x) => x.q.has(j)).length >= 2)).slice(0, BOLILLAS - CASILLAS); if (resto.length < BOLILLAS - CASILLAS) continue;
    const antes = meta - 1 - CASILLAS, mq = mezcla(e, Array.from({ length: meta - 1 }, (_, i) => i + 1)).slice(0, CASILLAS - 1).concat(meta);
    return Object.assign(e, { c: l.map((x) => x.id), l: [...mezcla(e, [...sale, ...resto.slice(0, antes)]), ...resto.slice(antes)].map((j) => j.id), i: 0, p: Array(CASILLAS).fill(''), h: '', mq, mc: mezcla(e, Array.from({ length: CASILLAS }, (_, i) => i)), ph: 2, ve: 0, mal: 0 });
  }
  throw new Error('No salió el cartón');
}
export function bingo(raiz) {
  mesa(raiz, { clave: 'bingo', titulo: 'Bingo granate', sub: 'Vos contra la máquina', crear: crearBingo, version: 2, niveles: [['normal', 'Normal'], ['facil', 'Fácil'], ['dificil', 'Difícil']],
    reglas: ['Sale un jugador por vez. Tocá un casillero que cumpla: queda tapado.', 'La máquina juega con su cartón. Gana el primero que llena el suyo.', 'Si te equivocás, perdés ese jugador. Si no te conviene ubicarlo, podés pasar.', 'Una línea completa suma puntos.', 'La ayuda te marca en qué casilleros sirve el que salió. Tenés dos.', 'Tu cartón siempre se puede llenar antes que el de la máquina.'],
    pintar: (caja, e, m) => {
      const R = e.c.map(rasgo), j = porId(e.l[Math.min(e.i, BOLILLAS - 1)]); if (R.some((x) => !x) || !j) throw new Error('partida vieja');
      const tapa = (i) => e.p[i], lin = FILAS_B.filter((l) => l.every(tapa)), n = e.p.filter(Boolean).length, maq = e.mq.filter((x) => x <= e.i).length, nuevo = e.ult, ultM = e.ultM; delete e.ult; delete e.ultM;
      const pts = () => e.p.filter(Boolean).length * 10 + FILAS_B.filter((l) => l.every(tapa)).length * 15 + (e.p.every(Boolean) ? 60 + (BOLILLAS - e.i) * 5 : 0) - e.mal * 5;
      const sigue = (k) => { e.h += k; e.i++; e.ve = 0; e.ultM = e.mq.includes(e.i); const lleno = e.p.every(Boolean), pierde = !lleno && e.i >= Math.max(...e.mq); if (lleno || pierde || e.i >= BOLILLAS) m.cerrar(lleno, { pts: pts() / 230, marca: Math.max(0, pts()), d: { mal: e.mal } }); m.guardar(); m.ver(); };
      const toca = (i, b) => { if (R[i].q.has(j)) { const antes = lin.length; e.p[i] = j.id; e.ult = [i]; const l = FILAS_B.filter((x) => x.every(tapa)); if (l.length > antes) { e.ult.push(...l.filter((x) => x.includes(i)).flat()); e.av = '¡Línea!'; son('linea'); } else { e.av = ''; son('bien'); } sigue('v'); } else { e.mal++; e.av = `${corto(j)} no: no figura en "${R[i].t}".`; son('mal'); b.classList.add('tiembla'); caja.style.pointerEvents = 'none'; setTimeout(() => { caja.style.pointerEvents = ''; if (caja.isConnected) sigue('r'); }, quieto() ? 0 : 420); } };
      const mini12 = el('div', { class: `carton-m ${ultM ? 'marca' : ''}`, role: 'img', 'aria-label': `La máquina lleva ${maq} de ${CASILLAS}` }, Array.from({ length: CASILLAS }, (_, i) => el('i', { class: e.mc.indexOf(i) < maq ? 'si' : '' })));
      poner(caja, e.fin ? final(m, { titulo: 'Bingo granate', numero: n === CASILLAS ? '¡Bingo!' : `${n}/${CASILLAS}`, texto: n === CASILLAS ? `Le ganaste a la máquina con ${e.i} bolillas` : `La máquina cantó bingo${n >= 9 ? '. Te faltó poco' : ''}`, extra: el('p', {}, `${plural(Math.max(0, pts()), 'punto', 'puntos')} y ${plural(lin.length, 'línea', 'líneas')}.`), nombre: 'bingo-granate', h: 'bingo', imagen: placa('reto', { como: n === CASILLAS ? 'gane' : n >= 9 ? 'casi' : 'perdi', juego: 'Bingo granate', numero: n === CASILLAS ? '¡Bingo!' : `${n} de ${CASILLAS}`, frase: n === CASILLAS ? 'Le gané a la máquina. ¿Y vos?' : 'Ganó la máquina. ¿Te animás?' }), cuadros: [0, 3, 6, 9].map((f) => e.p.slice(f, f + 3).map((x) => (x ? 'v' : 'g')).join('')) })
        : el('div', { class: 'mesa-b' }, el('div', { class: 'bolon' }, el('div', { class: 'esfera' }, imagen(j)), el('span', {}, e.i + 1)), el('div', { class: 'dice-b' }, el('h2', { class: 'tit' }, j.n), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton claro', onclick: () => { e.av = ''; son('toque'); sigue('g'); } }, 'Paso'), el('button', { type: 'button', class: 'boton claro', disabled: !e.ph || !!e.ve, onclick: () => { e.ph--; e.ve = 1; son('da'); m.guardar(); m.ver(); } }, `¿Dónde va? (${e.ph})`))), el('div', { class: 'maq' }, mini12, el('small', {}, `La máquina: ${maq}`))),
        !e.fin && el('div', { class: 'avance' }, el('span', { class: `aviso-b ${/^¡/.test(e.av ?? '') ? 'bueno' : ''}`, role: 'status' }, e.av), el('span', {}, `Vos: ${n} de ${CASILLAS}`)),
        el('div', { class: 'carton' }, R.map((x, i) => { const q = e.p[i] && porId(e.p[i]), sirve = e.ve && !q && x.q.has(j), b = el(q || e.fin ? 'div' : 'button', { type: q || e.fin ? null : 'button', class: `casilla ${q ? 'tapada-b' : ''} ${sirve ? 'sirve' : ''} ${nuevo?.[0] === i ? 'sella' : ''} ${nuevo?.slice(1).includes(i) ? 'enlinea' : ''}`, onclick: q || e.fin ? () => {} : () => toca(i, b) }, q ? [el('span', { class: 'sello-b' }, imagen(q)), el('b', {}, corto(q)), el('span', {}, x.c)] : [marcaDe(x), el('span', {}, x.c)]); return b; })),
        !e.fin && e.i > 0 && el('div', { class: 'salieron', 'aria-hidden': 'true' }, e.l.slice(0, e.i).map((id, i) => el('span', { class: `s-${e.h[i]}` }, mini(porId(id)))).reverse()));
    } });
}
