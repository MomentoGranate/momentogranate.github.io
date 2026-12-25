// El año en números: todo lo que dejó una temporada de Lanús en una sola pantalla, con botones para saltar a cada parte.
import { el, poner, miles, dec, dia, plural, signo, lista, mini, quieto } from './util.js';
import { D, C, P, sumar, balance, racha, RACHAS, agrupar, edadEn } from './datos.js';
import { cab, sec, nada, enlace, cifra, barra, fila, filas, filaT, ranking, marcador, equipos, porCancha, tablaBal, extremos } from './vistas.js';
import { afiche, compartirBoton } from './extras.js';
import { promedio } from './estadisticas.js';
import { placaLista } from './compartir.js';

// ---------- Cuentas (sin pantalla, para poder controlarlas aparte) ----------
export const TRAMOS = ['1 a 15', '16 a 30', '31 a 45', '46 a 60', '61 a 75', '76 a 90', 'Alargue'];
const minuto = (g) => (g[1] ? parseInt(g[1], 10) : null);
const tramo = (m) => (m > 90 ? 6 : Math.max(0, Math.ceil(m / 15) - 1));
export function cuentas(a) {
  const ps = P.filter((p) => p.T.oficial && p.T.anio === a), con = ps.filter((p) => p.jugado && p.gl !== null && p.gr !== null);
  const js = D.J.map((j) => ({ j, s: sumar(j.of.filter((f) => D.T[f[0]].anio === a)) })).filter((x) => x.s[C.pj]);
  const favor = new Array(7).fill(0), contra = new Array(7).fill(0), banco = new Map(), tripletes = [];
  let sinMinuto = 0;
  for (const p of ps) {
    for (const g of p.goles) { const m = minuto(g); if (m === null) sinMinuto++; else (g[0] === 0 ? favor : contra)[tramo(m)]++; }
    for (const [i, gs] of agrupar(p.goles.filter((g) => g[0] === 0 && !g[4] && typeof g[2] === 'number'), (g) => g[2])) {
      if (gs.length > 2) tripletes.push({ j: D.J[i], p, n: gs.length });
      if (p.ap.some((x) => x[0] === i && x[1] === 1)) banco.set(i, (banco.get(i) ?? 0) + gs.length);
    }
  }
  // Cómo terminó según quién hizo el primer gol: solo los partidos con todos los goles y sus minutos cargados.
  const primero = [], recibio = [];
  for (const p of con) { if (!p.goles.length || p.goles.length !== p.gl + p.gr || p.goles.some((g) => !g[1])) continue; const orden = p.goles.map((g) => { const [m, x] = g[1].split('+').map(Number); return [m, x || 0, g[0]]; }).sort((x, y) => x[0] - y[0] || x[1] - y[1]); if (orden[1] && orden[1][0] === orden[0][0] && orden[1][1] === orden[0][1] && orden[1][2] !== orden[0][2]) continue; (orden[0][2] === 0 ? primero : recibio).push(p); }
  const debut = js.map(({ j, s }) => ({ j, s, p: j.ap.find(([p, x]) => p.T.oficial && x[1] !== 2)?.[0] })).filter((x) => x.p?.T.anio === a).sort((x, y) => (x.p.f ?? '').localeCompare(y.p.f ?? ''));
  return { ps, con, js, b: balance(ps), favor, contra, sinMinuto, banco, tripletes, primero, recibio, debut };
}

// ---------- Pantalla ----------
const UNO = { goles: 'gol', asistencias: 'asistencia', amarillas: 'amarilla', rojas: 'roja', ganados: 'ganado', ingresos: 'ingreso', minutos: 'minuto' };
const G = (p) => `${p.g}G ${p.e}E ${p.p}P`;
export function anio(raiz, id) {
  const anios = [...new Set(P.filter((p) => p.T.oficial).map((p) => p.T.anio))].sort((x, y) => y - x), a = id === undefined ? D.anio : +id; if (!anios.includes(a)) return false;
  const c = cuentas(a), { ps, con, js, b } = c, tarj = ps.reduce((n, p) => n + p.tarj.filter((t) => t[0] === 0).length, 0);
  const top = (f, u, sub, l = js, tope = 5) => { const r = l.map((x) => ({ x, v: f(x) })).filter((y) => y.v > 0).sort((y, z) => z.v - y.v || y.x.s[C.pj] - z.x.s[C.pj]); return r.length ? ranking(r.map(({ x, v }) => ({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: typeof u === 'function' ? u(v) : v, u: typeof u === 'function' ? null : v === 1 ? UNO[u] ?? u : u, s: sub(x) })), tope) : null; };
  const jugo = (x) => plural(x.s[C.pj], 'partido', 'partidos'), k = (n) => (x) => x.s[C[n]];
  const bloques = (...l) => { const v = l.filter(([, h]) => h); return v.length ? el('div', { class: 'dos' }, v.map(([t, h]) => el('div', { class: 'bloque' }, el('h3', {}, t), h))) : null; };
  const nota = (t) => el('p', { class: 'chica' }, t), arq = js.filter((x) => x.s[C.arq] > 0), minutos = js.filter((x) => !x.s[C.sinMin]);
  const goleador = [...js].sort((x, y) => y.s[C.g] - x.s[C.g] || x.s[C.pj] - y.s[C.pj])[0], ts = D.T.filter((t) => t.oficial && t.anio === a && t.ps.length);
  const max = Math.max(1, ...c.favor, ...c.contra), hay = c.favor.some(Boolean) || c.contra.some(Boolean), tramos = TRAMOS.map((t, i) => [t, c.favor[i], c.contra[i]]).filter((x, i) => i < 6 || x[1] || x[2]);
  const primer = balance(c.primero), recib = balance(c.recibio), con3 = [...con].sort((x, y) => y.gl + y.gr - x.gl - x.gr).filter((p) => p.gl + p.gr > 3).slice(0, 5), pen = ps.filter((p) => p.pl !== null && p.pr !== null), nj = b.nj;
  const faltan = b.gf + b.gc - ps.reduce((n, p) => n + p.goles.length, 0), pocas = tarj < ps.length / 2, est = ps.some((p) => p.est);
  const partes = [
    ['Torneos', [el('ul', { class: 'lista' }, ts.map(filaT)), porCancha(ps)]],
    ['Goles', [bloques(['Goleadores', top(k('g'), 'goles', jugo, js, 10)], ['Goles y asistencias', top((x) => (x.s[C.a] ? x.s[C.g] + x.s[C.a] : 0), 'entre los dos', (x) => `${plural(x.s[C.g], 'gol', 'goles')} y ${plural(x.s[C.a], 'asistencia', 'asistencias')}`)],
      ['Mejor promedio', top((x) => (x.s[C.g] >= 3 ? x.s[C.g] / x.s[C.pj] : 0), (v) => dec(v), (x) => `${x.s[C.g]} goles en ${jugo(x)}`)], ['Entrando desde el banco', top((x) => c.banco.get(x.j.i) ?? 0, 'goles', (x) => `de ${plural(x.s[C.g], 'gol', 'goles')} en el año`)], ['De penal', top(k('pen'), 'de penal', (x) => `de ${plural(x.s[C.g], 'gol', 'goles')} en el año`)]),
      nota([js.some((x) => x.s[C.g] > 2) && 'El promedio cuenta desde tres goles.', faltan > 0 && 'En las fichas de este año faltan autores de goles, así que la lista puede estar incompleta.'].filter(Boolean).join(' ')),
      c.tripletes.length > 0 && el('div', {}, el('h3', {}, 'Tres goles o más en un partido'), filas(c.tripletes.map((x) => x.p), (p) => c.tripletes.filter((x) => x.p === p).map((x) => `${x.j.n}, ${x.n} goles`).join(' · ')))]],
    js.some((x) => x.s[C.a]) && ['Asistencias', top(k('a'), 'asistencias', jugo, js, 10)],
    hay && ['Cuándo', [el('p', {}, 'En qué momento del partido hizo y recibió los goles.'), el('figure', { class: 'tramos' }, el('div', { class: 'tr-cab', 'aria-hidden': 'true' }, el('span', {}, 'Lanús'), el('span', {}, 'Minutos'), el('span', {}, 'Rivales')), el('ul', {}, tramos.map(([t, f, g]) => el('li', { 'aria-label': `${t}: ${f} a favor y ${g} en contra` }, el('div', { class: 'nuestro' }, el('b', {}, f), el('i', { estilo: { width: `${(f / max) * 78}%` } })), el('span', {}, t), el('div', {}, el('i', { estilo: { width: `${(g / max) * 78}%` } }), el('b', {}, g)))))),
      nota(['El descuento va con su tiempo.', c.sinMinuto > 0 && `${plural(c.sinMinuto, 'gol no tiene', 'goles no tienen')} minuto cargado.`, faltan > 0 && `${plural(faltan, "gol no figura", "goles no figuran")} en las fichas del club.`].filter(Boolean).join(' ')),
      primer.pj + recib.pj > 0 && el('div', { class: 'dos' }, [['Cuando hizo el primer gol', primer], ['Cuando recibió el primero', recib]].map(([t, x]) => el('div', { class: 'bloque' }, el('h3', {}, t), x.pj ? [barra(x), nota(`${plural(x.pj, 'partido', 'partidos')}, ${dec(x.ef, 0)}% de los puntos.`)] : nada('No pasó en todo el año.'))))]],
    ['Presencias', [bloques(['Más partidos', top(k('pj'), 'PJ', (x) => `${x.s[C.tit]} de titular`)], ['Más minutos', top(k('min'), 'minutos', jugo, minutos)], ['Más veces entró', top((x) => x.s[C.pj] - x.s[C.tit], 'ingresos', (x) => `de ${jugo(x)}`)], ['Más triunfos', top(k('gan'), 'ganados', (x) => `de ${jugo(x)}`)]), nota(`Lanús usó ${plural(js.length, 'jugador', 'jugadores')} en el año.`)]],
    arq.length > 0 && ['Arqueros', ranking([...arq].sort((x, y) => y.s[C.vi] - x.s[C.vi] || y.s[C.arq] - x.s[C.arq]).map((x) => ({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: x.s[C.vi], u: x.s[C.vi] === 1 ? 'invicta' : 'invictas', s: `${plural(x.s[C.arq], 'partido', 'partidos')}, ${plural(x.s[C.gc], 'gol recibido', 'goles recibidos')}` })))],
    tarj > 0 && ['Disciplina', [bloques(['Más amarillas', top(k('ta'), 'amarillas', jugo)], ['Más rojas', top(k('tr'), 'rojas', jugo)]), pocas && nota('De este año hay pocas tarjetas cargadas en las fichas del club.')]],
    ['Récords', [extremos(ps).some(Boolean) && el('div', { class: 'dos' }, extremos(ps)), con3.length > 0 && el('div', {}, el('h3', {}, 'Partidos con más goles'), filas(con3)), el('h3', {}, 'Rachas del año'), el('ul', { class: 'lista' }, RACHAS.map(([n, f]) => [n, racha(ps, f).mejor]).filter((x) => x[1].length > 1).map(([n, r]) => el('li', {}, el('div', { class: 'puesto simple' }, el('div', {}, el('div', { class: 'nom' }, n), el('div', { class: 'sub' }, `Del ${dia(r[0].f)} al ${dia(r.at(-1).f)}`)), el('div', { class: 'n' }, r.length, el('small', {}, 'partidos')))))), pen.length > 0 && el('div', {}, el('h3', {}, 'Definiciones por penales'), filas(pen))]],
    c.debut.length > 0 && ['Debuts', [el('p', {}, `${plural(c.debut.length, 'jugador debutó', 'jugadores debutaron')} con la camiseta de Lanús en partidos oficiales.`), el('ul', { class: 'lista' }, c.debut.map(({ j, p, s }) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, [`${dia(p.f)}, vs. ${p.R.n}`, edadEn(j.nac, p.f) > 13 && `${edadEn(j.nac, p.f)} años`].filter(Boolean).join(' · '))), el('div', { class: 'n' }, s[C.pj], el('small', {}, 'PJ'))))))]],
    ['Técnicos y árbitros', [tablaBal('Técnico', [...agrupar(ps, (p) => p.DT)].map(([x, l]) => [x.n, l, `#dt/${x.id}`])), tablaBal('Árbitro', [...agrupar(ps, (p) => p.A)].sort((x, y) => y[1].length - x[1].length).slice(0, 8).map(([x, l]) => [x.n, l, `#a/${x.id}`]))]],
    est && ['Estadísticas', promedio(ps)],
  ].filter(Boolean).map(([t, h]) => [t, sec(t, h)]);
  const ir = (s) => () => { s.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'start' }); const h = s.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  const placaAnio = () => placaLista('post', `Lanús ${a}`, 'El año en números', [['Partidos', [b.pj]], ['Ganados', [b.g], true], ['Empatados', [b.e]], ['Perdidos', [b.p]], ['Goles a favor', [b.gf]], ['Goles en contra', [b.gc]], ['Vallas invictas', [con.filter((p) => p.gr === 0).length]], ['Jugadores utilizados', [js.length]]], true);
  const goleadores = [...js].filter((x) => x.s[C.g]).sort((x, y) => y.s[C.g] - x.s[C.g] || x.s[C.pj] - y.s[C.pj]).slice(0, 10);
  const en = anios.indexOf(a);
  poner(raiz, afiche(goleador?.s[C.g] ? goleador.j : null, el('span', { class: 'rotulo' }, 'El año en números'), el('h1', { class: 'tit' }, a), el('p', {}, `${G(b)}. ${goleador?.s[C.g] ? `Goleador: ${goleador.j.n}, ${plural(goleador.s[C.g], 'gol', 'goles')}.` : ''}`)),
    el('div', { class: 'elige-anio' }, anios[en + 1] ? enlace(`#anio/${anios[en + 1]}`, `‹ ${anios[en + 1]}`, 'boton claro') : el('span'), lista('Temporada', anios.map((x) => [String(x), String(x)]), String(a), (v) => { location.hash = `#anio/${v}`; }), anios[en - 1] ? enlace(`#anio/${anios[en - 1]}`, `${anios[en - 1]} ›`, 'boton claro') : el('span')),
    barra(b), el('div', { class: 'cifras seis' }, cifra(b.pj, 'partidos'), cifra(signo(b.g - b.p), 'saldo (G - P)'), cifra(`${dec(b.ef, 0)}%`, 'de los puntos'), cifra(b.gf, 'goles a favor'), cifra(b.gc, 'en contra'), cifra(signo(b.dg), 'diferencia'), con.length > 0 && cifra(dec(con.reduce((n, p) => n + p.gl + p.gr, 0) / con.length), 'goles por partido'), cifra(con.filter((p) => p.gr === 0).length, 'vallas invictas'), cifra(con.filter((p) => !p.gl && !p.gr).length, 'partidos 0 a 0'), cifra(js.length, 'jugadores'), cifra(js.filter((x) => x.s[C.g]).length, 'con gol'), cifra(c.debut.length, 'debutantes')),
    nj > 0 && nota(`Incluye ${plural(nj, 'partido no jugado', 'partidos no jugados')}, como los cuenta el club.`),
    el('div', { class: 'acciones' }, compartirBoton('Compartir el año', placaAnio, `lanus-${a}`), goleadores.length > 1 && compartirBoton('Compartir goleadores', () => placaLista('post', `Goleadores ${a}`, 'Lanús, partidos oficiales', goleadores.map((x) => [x.j.n, [x.s[C.g]]])), `goleadores-${a}`)),
    el('nav', { class: 'saltos', 'aria-label': 'Ir a' }, el('div', {}, partes.map(([t, s]) => el('button', { type: 'button', onclick: ir(s) }, t)))),
    el('div', { class: 'anio' }, partes.map((x) => x[1])),
    enlace(`#temporada/${a}`, `Todos los partidos de ${a}`, 'ver'), el('p', { class: 'pie' }, `Fuente: estadísticas oficiales del club, consultadas el ${dia(D.consulta)}. Solo partidos oficiales. Los torneos que cruzan dos años van en el del club.`));
  return `${a} en números`;
}
