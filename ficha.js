// Dos pestañas de la ficha del jugador: sus goles (cuándo, a quién, con quién) y sus estadísticas.
import { el, poner, miles, dec, dia, signo, plural, lista, mini } from './util.js';
import { D, C, P, filaEn, balance, racha, agrupar } from './datos.js';
import { sec, nada, estado, dato, mas, barra, ranking, marcador, enlace } from './vistas.js';
import { detalleDe } from './detalle.js';
import { TRAMOS, tramo } from './tramos.js';

const min = (g) => { const [m, x = 0] = g[1].split('+').map(Number); return [m, x]; };
const antes = (a, b) => { const [m, x] = min(a), [n, y] = min(b); return m - n || x - y; };
// ¿Se conocen todos los goles del partido y sus minutos? Sin eso no se puede saber cómo iba.
const completo = (p) => p.jugado && p.gl !== null && p.gr !== null && p.goles.length === p.gl + p.gr && p.goles.every((g) => g[1]);

// ---------- Cuentas ----------
// Cada gol suyo, con el resultado parcial después de hacerlo. abre: fue el primero del partido. vale: el que dejó arriba para siempre a Lanús.
export function golesDeJugador(j) {
  const r = [], ap = new Map(j.ap);
  for (const p of [...j.gp].filter((x) => x.T.oficial).sort((a, b) => a.i - b.i)) {
    const todo = completo(p), orden = todo ? [...p.goles].sort(antes) : p.goles; let l = 0, v = 0;
    for (const g of orden) { g[0] === 0 ? l++ : v++; if (g[0] === 0 && g[2] === j.i && !g[4]) r.push({ p, g, a: ap.get(p), parcial: todo ? [l, v] : null, abre: todo && l + v === 1, vale: todo && p.gl > p.gr && l === p.gr + 1 }); }
  }
  return r;
}
// Goles de los dos equipos mientras estuvo en la cancha, en los partidos donde se sabe cuándo entró, cuándo salió y todos los goles.
// En un partido. null: no se sabe.
export function mientras(p, a) {
  if (a[1] === 2 || a[2] === null || !completo(p) || (a[1] === 1 && a[3] === null)) return null;
  const de = a[1] === 0 ? 0 : a[3], ha = a[4] ?? (a[1] === 0 && a[2] < 90 ? a[2] : 999), s = { gf: 0, gc: 0 };
  for (const g of p.goles) { const m = min(g)[0]; if ((de === 0 || m > de) && m <= ha) g[0] === 0 ? s.gf++ : s.gc++; }
  return s;
}
// En muchos.
export function enCancha(j, va = (p) => p.T.oficial) {
  const s = { pj: 0, min: 0, gf: 0, gc: 0, total: 0 };
  for (const [p, a] of j.ap) {
    const c = va(p) && mientras(p, a); if (!c) continue;
    s.pj++; s.min += a[2]; s.total += p.gl; s.gf += c.gf; s.gc += c.gc;
  }
  return s;
}
// Todo lo que se puede contar de un jugador en un período.
export function cuentasDe(j, va) {
  const ap = j.ap.filter(([p, a]) => va(p) && a[1] !== 2), ps = ap.map((x) => x[0]), s = filaEn(j, va), en = enCancha(j, va), gs = golesDeJugador(j).filter((x) => va(x.p)), jugo = new Set(ps);
  const conMin = ap.filter(([, a]) => a[2] !== null), hizo = agrupar(gs, (x) => x.p), da = agrupar([...j.gp].filter(va).flatMap((p) => p.goles.filter((g) => g[0] === 0 && g[5] === j.i && j.i).map(() => p)), (p) => p);
  // Sin él: los partidos de Lanús entre el primero y el último que jugó en cada año.
  const sin = []; for (const [, l] of agrupar(ps, (p) => p.anio)) { const de = l[0].i, ha = l.at(-1).i; for (let i = de; i <= ha; i++) if (va(P[i]) && !jugo.has(P[i])) sin.push(P[i]); }
  const media = (l) => (l.length ? l.reduce((x, y) => x + y, 0) / l.length : null);
  return { ap, ps, s, en, gs, sin, minutos: s[C.sinMin] ? null : s[C.min], enteros: conMin.filter(([, a]) => a[1] === 0 && a[2] >= 90 && !a[4]).length, conMin: conMin.length,
    sale: media(ap.filter(([, a]) => a[1] === 0 && a[4]).map(([, a]) => a[4])), entra: media(ap.filter(([, a]) => a[1] === 1 && a[3]).map(([, a]) => a[3])),
    equipo: ps.reduce((n, p) => n + (p.gl ?? 0), 0), conGol: hizo.size, dobles: [...hizo.values()].filter((l) => l.length === 2).length, triples: [...hizo.values()].filter((l) => l.length > 2).length,
    seguidos: racha(ps, (p) => hizo.has(p)), sumando: racha(ps, (p) => hizo.has(p) || da.has(p)), ceros: racha(ap.filter(([, a]) => D.pos[a[7]] === 'Arquero').map((x) => x[0]), (p) => p.gr === 0) };
}

// ---------- Pantalla: sus goles ----------
const columnas = (rotulo, datos) => { const top = Math.max(1, ...datos.map((x) => x[1])); return el('figure', { class: 'columnas parejas', role: 'group', 'aria-label': rotulo }, el('ul', {}, datos.map(([t, n]) => el('li', { 'aria-label': `${t}: ${n}` }, el('b', {}, n || ''), n > 0 && el('i', { estilo: { '--h': n / top } }), el('span', {}, t))))); };
export function susGoles(j) {
  const gs = golesDeJugador(j), da = [...j.gp].filter((p) => p.T.oficial).flatMap((p) => p.goles.filter((g) => g[0] === 0 && g[5] === j.i && j.i && !g[4]).map((g) => ({ p, g }))), n = gs.length, conM = gs.filter((x) => x.g[1]);
  const t = new Array(7).fill(0); for (const x of conM) t[tramo(min(x.g)[0])]++;
  const cuenta = (f) => gs.filter(f).length, conPar = gs.filter((x) => x.parcial).length, pct = (k) => (k ? `${miles(k)} (${dec((100 * k) / n, 0)}%)` : null);
  const socios = (l, f) => ranking([...agrupar(l.filter((x) => typeof f(x) === 'number'), f)].map(([i, x]) => ({ n: D.J[i].n, e: D.J[i], h: `#j/${D.J[i].id}`, v: x.length, u: x.length === 1 ? 'gol' : 'goles' })).sort((a, b) => b.v - a.v), 5);
  const deEl = gs.filter((x) => x.g[5]), rival = [...agrupar(gs, (x) => x.p.R)].sort((a, b) => b[1].length - a[1].length || b[1].at(-1).p.i - a[1].at(-1).p.i);
  const caja = el('div'); let tope = 8;
  const pintar = () => poner(caja, el('ul', { class: 'lista' }, [...gs].reverse().slice(0, tope).map(({ p, g, a, parcial }) => el('li', {}, el('a', { href: `#p/${p.id}`, class: 'hito' }, mini(p.R), el('div', {}, el('div', { class: 'nom' }, `${p.cond === 'V' ? 'En cancha de' : 'A'} ${p.R.n}`), el('div', { class: 'sub' }, [dia(p.f), g[3] && 'de penal', a?.[1] === 1 && 'entrando desde el banco', typeof g[5] === 'number' && g[5] && `asistió ${D.J[g[5]].n}`].filter(Boolean).join(' · ')), parcial && el('div', { class: 'sub' }, `Con ese gol quedó ${parcial.join('-')}. Terminó ${p.gl}-${p.gr}.`)), el('div', { class: 'n' }, g[1] ? `${g[1]}'` : '–'))))), mas(n - tope, () => { tope += 20; pintar(); }));
  pintar();
  return [n > 0 && [sec('En qué momento los hace', conM.length ? columnas('Goles cada quince minutos', TRAMOS.map((x, i) => [x.replace(' a ', '-'), t[i]]).filter((x, i) => i < 6 || x[1])) : nada('Sin minutos cargados.'), el('p', { class: 'chica' }, `Minutos del partido. El descuento va con su tiempo.${n > conM.length ? ` ${plural(n - conM.length, 'gol no tiene', 'goles no tienen')} minuto cargado.` : ''}`)),
    sec('Cómo son', el('dl', { class: 'datos' }, dato('Goles', miles(n)), dato('De local', pct(cuenta((x) => x.p.cond === 'L'))), dato('De visitante', pct(cuenta((x) => x.p.cond === 'V'))), dato('Siendo titular', pct(cuenta((x) => x.a?.[1] === 0))), dato('Entrando desde el banco', pct(cuenta((x) => x.a?.[1] === 1))), dato('De penal', pct(cuenta((x) => x.g[3]))), dato('Abrió el marcador', pct(cuenta((x) => x.abre))), dato('El gol del triunfo', pct(cuenta((x) => x.vale)))), el('p', { class: 'chica' }, 'El gol del triunfo es el que dejó a Lanús arriba para siempre: en un 3-1, el segundo.', conPar < n && ` En ${miles(n - conPar)} de sus goles no se sabe cómo iba el partido.`)),
    sec('A quién le hizo más', ranking(rival.map(([r, l]) => ({ n: r.n, e: r, h: `#r/${r.id}`, v: l.length, u: l.length === 1 ? 'gol' : 'goles', s: `El último, el ${dia(l.at(-1).p.f)}` })), 5))],
  (deEl.length > 0 || da.length > 0) && el('div', { class: 'dos socios' }, deEl.length > 0 && el('div', {}, el('h3', {}, 'Quién lo asiste'), socios(deEl, (x) => x.g[5])), da.length > 0 && el('div', {}, el('h3', {}, 'A quién asiste'), socios(da, (x) => x.g[2]))),
  n > 0 && sec('Gol por gol', caja), el('p', { class: 'chica' }, 'Solo partidos oficiales. En los años viejos el club casi no informa asistencias.')];
}

// ---------- Pantalla: estadísticas ----------
export function estadisticasDe(j) {
  const A = j.arquero, anios = [...j.anios].reverse(), e = estado(`est-${j.id}`, { per: anios.includes(D.anio) ? String(D.anio) : 'todo' }), caja = el('div');
  const pintar = () => {
    const va = (p) => p.T.oficial && (e.per === 'todo' || p.T.anio === +e.per), c = cuentasDe(j, va), { s, en } = c, pj = s[C.pj], ga = s[C.g] + s[C.a], m = c.minutos, bc = balance(c.ps), bs = balance(c.sin);
    const cada = (n) => (m && n ? `${dec((n / m) * 90)} cada 90 minutos` : null), par = (r, u) => (r.mejor.length > 1 ? `${r.mejor.length} ${u} (${dia(r.mejor[0].f)} al ${dia(r.mejor.at(-1).f)})` : null);
    // Puesto entre los que jugaron en Lanús ese año
    const orden = e.per === 'todo' ? null : (k) => { const v = s[C[k]]; return v ? D.J.filter((x) => x !== j && x.anios.includes(+e.per) && x.of.filter((f) => D.T[f[0]].anio === +e.per).reduce((q, f) => q + f[C[k] + 1], 0) > v).length + 1 : null; }, lugar = (k, t) => orden && dato(t, orden(k) && `${orden(k)}° de Lanús en ${e.per}`);
    poner(caja, lista('Período', [['todo', 'Toda su etapa en Lanús'], ...anios.map((a) => [String(a), String(a)])], e.per, (v) => { e.per = v; pintar(); }),
      !pj ? nada('No jugó en ese período.') : [
        sec('Tiempo en cancha', el('dl', { class: 'datos' }, dato('Partidos', `${miles(pj)} (${miles(s[C.tit])} de titular)`), dato('Minutos', m ? miles(m) : s[C.min] ? `${miles(s[C.min])} (incompleto)` : null), dato('Minutos por partido', m ? dec(m / pj, 0) : null), dato('Partidos completos', c.conMin ? `${miles(c.enteros)} de ${miles(c.conMin)}` : null), dato('Cuando sale, lo hace a los', c.sale && `${dec(c.sale, 0)}' en promedio`), dato('Cuando entra, lo hace a los', c.entra && `${dec(c.entra, 0)}' en promedio`), lugar('min', 'Puesto en minutos'))),
        A ? sec('En el arco', el('dl', { class: 'datos' }, dato('Goles recibidos', miles(s[C.gc])), dato('Por partido', s[C.arq] ? dec(s[C.gc] / s[C.arq]) : null), dato('Minutos por gol recibido', m && s[C.gc] ? dec(m / s[C.gc], 0) : null), dato('Vallas invictas', s[C.vi] ? `${miles(s[C.vi])} (${dec((100 * s[C.vi]) / s[C.arq], 0)}%)` : null), dato('Mejor racha invicta', par(c.ceros, 'partidos'))))
          : sec('En ataque', ga ? el('dl', { class: 'datos' }, dato('Goles', s[C.g] && [miles(s[C.g]), cada(s[C.g])].filter(Boolean).join(', ')), dato('Asistencias', s[C.a] && [miles(s[C.a]), cada(s[C.a])].filter(Boolean).join(', ')), dato('Minutos por gol', m && s[C.g] ? miles(Math.round(m / s[C.g])) : null), dato('Minutos por gol o asistencia', m && ga ? miles(Math.round(m / ga)) : null), dato('Participó en', c.equipo ? `${dec((100 * ga) / c.equipo, 0)}% de los goles de Lanús en sus partidos` : null), dato('Partidos con gol', c.conGol && miles(c.conGol)), dato('Dobletes', c.dobles && miles(c.dobles)), dato('Tripletes o más', c.triples && miles(c.triples)), dato('Más partidos seguidos con gol', par(c.seguidos, 'partidos')), dato('Seguidos con gol o asistencia', par(c.sumando, 'partidos')), lugar('g', 'Puesto en goles'), lugar('a', 'Puesto en asistencias')) : nada('Sin goles ni asistencias en ese período.')),
        detalleDe(j, va),
        en.pj > 0 && sec('Lanús mientras está en la cancha', el('div', { class: 'cifras' }, el('div', { class: 'cifra' }, el('b', {}, en.gf), el('span', {}, 'goles a favor')), el('div', { class: 'cifra' }, el('b', {}, en.gc), el('span', {}, 'en contra')), el('div', { class: 'cifra' }, el('b', {}, signo(en.gf - en.gc)), el('span', {}, 'diferencia'))), el('p', { class: 'chica' }, `Solo los goles que hubo con él jugando, en ${plural(en.pj, 'partido', 'partidos')}${en.pj < pj ? ` de ${miles(pj)}: en el resto faltan minutos o goles` : ''}.`)),
        sec('Con él y sin él', el('h3', {}, 'Con él'), barra(bc), el('p', { class: 'chica' }, `${plural(bc.pj, 'partido', 'partidos')}, ${dec(bc.ef, 0)}% de los puntos.`), bs.pj > 0 ? [el('h3', {}, 'Sin él'), barra(bs), el('p', { class: 'chica' }, `${plural(bs.pj, 'partido', 'partidos')}, ${dec(bs.ef, 0)}% de los puntos. Son los que se perdió entre el primero y el último que jugó en cada año.${bs.pj < 10 ? ' Son pocos: no alcanza para sacar conclusiones.' : ''}`)] : el('p', { class: 'chica' }, 'No se perdió ningún partido entre el primero y el último de cada año.')),
        s[C.ta] + s[C.tr] > 0 && sec('Disciplina', el('dl', { class: 'datos' }, dato('Amarillas', s[C.ta] && miles(s[C.ta])), dato('Partidos por amarilla', s[C.ta] ? dec(pj / s[C.ta], 1) : null), dato('Rojas', s[C.tr] && miles(s[C.tr])), lugar('ta', 'Puesto en amarillas')))],
      el('p', { class: 'chica' }, 'Partidos oficiales, según las fichas del club.'));
  };
  pintar(); return caja;
}
