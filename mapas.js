// Mapas de tiros y de calor. Los tiros de 2026 son de Sofascore; el resto lo marca Momento Granate tocando la cancha (Taller > Mapas).
// Medidas: x de 0 a 100, de izquierda a derecha mirando al arco que se ataca; y: 0 es ese arco y 100 el propio.
import { el, poner, dia, plural, lista, botones, apellido } from './util.js';
import { D, P, primeros, agrupar } from './datos.js';
import { sec, nada, estado, dato } from './vistas.js';
import { fixture, hoyISO, compartirBoton } from './extras.js';
import { bajar } from './tabla.js';
import { placaMapa } from './compartir.js';

export const TIPOS = [['gol', 'Gol', 'Goles'], ['arco', 'Al arco', 'Al arco'], ['palo', 'Palo', 'Palos'], ['tapado', 'Tapado', 'Tapados'], ['afuera', 'Afuera', 'Afuera']];
const GUARDA = 'mg-mapas', todos = () => { try { return JSON.parse(localStorage.getItem(GUARDA)) ?? {}; } catch { return {}; } }, guardar = (v) => { try { localStorage.setItem(GUARDA, JSON.stringify(v)); return true; } catch { return false; } };

// ---------- De dónde salen las marcas: manda la base; si no hay, lo marcado en este dispositivo ----------
const cerca = (a, b) => a && b && Math.abs(Date.parse(a) - Date.parse(b)) <= 10 * 864e5;
const propias = (p, T = todos()) => T[p.id] ?? Object.values(T).find((x) => !x.id_partido && x.id_rival === p.R.id && x.torneo === p.T.n && cerca(x.fecha, p.f));
export function marcasDe(p, T) {
  const t = D.tiros?.[p.id], c = D.toques?.[p.id], m = t && c ? null : propias(p, T), i = (id) => D.J.findIndex((j) => j.id === id);
  return { tiros: t?.map(([eq, j, tipo, min, x, y, so]) => ({ eq, j, tipo, m: min, x, y, so })) ?? (m?.tiros ?? []).map((v) => ({ ...v, j: v.j ? i(v.j) : null })), toques: c?.map(([j, x, y]) => ({ j, x, y })) ?? (m?.toques ?? []).map((v) => ({ ...v, j: i(v.j) })), local: !t && !c && !!m };
}

// ---------- La cancha ----------
const NS = 'http://www.w3.org/2000/svg', s = (tag, props, ...h) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) if (v !== null && v !== undefined) e.setAttribute(k, v); e.append(...h.filter(Boolean)); return e; };
const LARGO = 105, ANCHO = 68, M = 3; // en metros, con un margen alrededor
const lineas = (media) => { const d = [`M0 0H68V${media ? 52.5 : 105}H0Z`, 'M13.84 0V16.5H54.16V0', 'M24.84 0V5.500H43.16V0', 'M26.69 16.5A9.150 9.150 0 0 0 41.31 16.5', 'M30.34 0V-2H37.66V0', media ? 'M24.85 52.5A9.150 9.150 0 0 1 43.15 52.5' : 'M0 52.5H68M24.85 52.5A9.150 9.150 0 0 1 43.15 52.5A9.150 9.150 0 0 1 24.85 52.5M13.84 105V88.5H54.16V105M24.84 105V99.5H43.16V105M26.69 88.5A9.150 9.150 0 0 1 41.31 88.5M30.34 105V107H37.66V105']; return s('path', { d: d.join(''), class: 'raya' }); };
const forma = (t, X, Y) => (t === 'palo' ? s('path', { d: `M${X} ${Y - 1.8}L${X + 1.8} ${Y}L${X} ${Y + 1.8}L${X - 1.8} ${Y}Z`, class: 'm-palo' }) : t === 'tapado' ? s('rect', { x: X - 1.3, y: Y - 1.3, width: 2.6, height: 2.6, class: 'm-tapado' }) : s('circle', { cx: X, cy: Y, r: t === 'gol' ? 1.9 : 1.5, class: `m-${t}` }));
function campo({ media, marcas = [], nombre, tocar }) {
  const h = (media ? LARGO / 2 : LARGO) + 2 * M, v = s('svg', { viewBox: `${-M} ${-M} ${ANCHO + 2 * M} ${h}`, class: 'campo-svg', role: 'img', 'aria-label': nombre }, lineas(media), ...marcas);
  if (tocar) v.addEventListener('click', (e) => { const r = v.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * (ANCHO + 2 * M) - M, y = ((e.clientY - r.top) / r.height) * h - M, lim = (n, t) => Math.round(Math.min(100, Math.max(0, (n / t) * 100)) * 10) / 10; tocar(lim(x, ANCHO), lim(y, LARGO)); });
  return v;
}
const punto = (t) => { const g = forma(t.tipo, (t.x / 100) * ANCHO, (t.y / 100) * LARGO); const q = t.j !== null && t.j !== undefined && t.j >= 0 ? D.J[t.j].n : null; g.append(s('title', {}, [TIPOS.find((x) => x[0] === t.tipo)[1], q, t.m && `${t.m}'`].filter(Boolean).join(', '))); return g; };
const llave = (l) => el('ul', { class: 'llave-mapa' }, TIPOS.map(([k, , t]) => [k, t, l.filter((x) => x.tipo === k).length]).filter((x) => x[2]).map(([k, t, n]) => el('li', {}, s('svg', { viewBox: '-2.5 -2.5 5 5', 'aria-hidden': 'true' }, forma(k, 0, 0)), `${t}: `, el('b', {}, n))));
export const mapaTiros = (l, tocar) => el('figure', { class: 'mapa' }, campo({ media: l.every((t) => t.y <= 50), marcas: l.map(punto), nombre: `Mapa de tiros: ${plural(l.length, 'tiro', 'tiros')}`, tocar }), l.length > 0 && llave(l));

// Calor: cuánto pasó por cada metro cuadrado. Cada toque pesa también en lo que tiene cerca.
const COLOR = [[255, 213, 130, 0], [255, 190, 92, 150], [240, 120, 50, 205], [178, 38, 42, 232], [96, 14, 28, 245]];
export function calor(l) {
  const c = document.createElement('canvas'); c.width = ANCHO; c.height = LARGO; const x = c.getContext('2d'), im = x.createImageData(ANCHO, LARGO), g = new Float32Array(ANCHO * LARGO); let max = 0;
  for (const t of l) { const X = (t.x / 100) * ANCHO, Y = (t.y / 100) * LARGO; for (let j = Math.max(0, Math.floor(Y - 14)); j < Math.min(LARGO, Y + 14); j++) for (let i = Math.max(0, Math.floor(X - 14)); i < Math.min(ANCHO, X + 14); i++) { const k = j * ANCHO + i; g[k] += Math.exp(-((i + 0.5 - X) ** 2 + (j + 0.5 - Y) ** 2) / 40); if (g[k] > max) max = g[k]; } }
  g.forEach((v, k) => { const q = max ? Math.min(3.999, (v / max) * 4) : 0, a = Math.floor(q), f = q - a; for (let n = 0; n < 4; n++) im.data[k * 4 + n] = COLOR[a][n] + (COLOR[a + 1][n] - COLOR[a][n]) * f; });
  x.putImageData(im, 0, 0); return c;
}
export const mapaCalor = (l, tocar) => { const c = calor(l); c.setAttribute('aria-hidden', 'true'); return el('figure', { class: 'mapa con-calor' }, el('div', {}, c, campo({ nombre: `Mapa de calor: ${plural(l.length, 'toque', 'toques')}. El arco de arriba es el que ataca.`, tocar })), el('figcaption', {}, `${plural(l.length, 'toque marcado', 'toques marcados')}. El arco de arriba es el que ataca.`)); };

const avisoLocal = (si) => si && el('p', { class: 'duda' }, el('b', {}, 'Solo en este dispositivo. '), 'Para que lo vean todos hay que cargarlo en la base.');
const resumenTiros = (l) => `${plural(l.length, 'tiro', 'tiros')}, ${l.filter((t) => t.tipo === 'gol' || t.tipo === 'arco').length} al arco y ${plural(l.filter((t) => t.tipo === 'gol').length, 'gol', 'goles')}`;

// ---------- En la ficha del partido y en la del jugador ----------
export function mapasPartido(p) {
  const { tiros, toques, local } = marcasDe(p); if (!tiros.length && !toques.length) return null;
  const e = estado(`mapa-${p.id}`, { eq: tiros.some((t) => t.eq === 0) || !tiros.length ? '0' : '1', j: '', jc: '' }), a = el('div'), b = el('div');
  const pintar = () => { const l = tiros.filter((t) => String(t.eq) === e.eq && (!e.j || e.eq === '1' || String(t.j) === e.j)), quienes = [...agrupar(tiros.filter((t) => t.eq === 0 && t.j !== null && t.j >= 0), (t) => t.j)].sort((x, y) => y[1].length - x[1].length);
    if (tiros.length) poner(a, el('h3', {}, 'Tiros'), botones('Equipo', [['0', 'Lanús'], ['1', p.R.n]], e.eq, (v) => { e.eq = v; pintar(); }), e.eq === '0' && quienes.length > 1 && lista('Jugador', [['', 'Todos'], ...quienes.map(([j, x]) => [String(j), `${D.J[j].n} (${x.length})`])], e.j, (v) => { e.j = v; pintar(); }), l.length ? mapaTiros(l) : nada('Sin tiros marcados.'), l.length > 0 && el('div', { class: 'acciones' }, compartirBoton('Compartir el mapa', () => placaMapa({ titulo: e.eq === '1' ? p.R.n : e.j ? D.J[+e.j].n : 'Tiros de Lanús', sub: `${p.cond === 'V' ? `${p.R.n} ${p.gr}-${p.gl} Lanús` : `Lanús ${p.gl}-${p.gr} ${p.R.n}`}, ${dia(p.f)}`, pie: resumenTiros(l), tiros: l }), `tiros-${p.id}`)));
    const con = [...agrupar(toques, (t) => t.j)]; if (con.length) { e.jc ||= String(con[0][0]); const m = toques.filter((t) => String(t.j) === e.jc); poner(b, el('h3', {}, 'Mapa de calor'), lista('Jugador', con.map(([j, x]) => [String(j), `${D.J[j].n} (${x.length})`]), e.jc, (v) => { e.jc = v; pintar(); }), mapaCalor(m), el('div', { class: 'acciones' }, compartirBoton('Compartir el mapa', () => placaMapa({ titulo: D.J[+e.jc].n, sub: `Mapa de calor, ${dia(p.f)} contra ${p.R.n}`, pie: plural(m.length, 'toque', 'toques'), calor: calor(m) }), `calor-${p.id}`))); } };
  pintar(); return sec('Mapas', avisoLocal(local), el('div', { class: 'dos' }, tiros.length > 0 && a, toques.length > 0 && b), el('p', { class: 'chica' }, tiros.some((t) => t.so) ? 'Tiros: según Sofascore. El arco de arriba es el que ataca cada equipo.' : 'Marcados por Momento Granate mirando el partido.'));
}
export function mapasJugador(j, ps) {
  const T = todos(), l = ps.map((p) => marcasDe(p, T)), tiros = l.flatMap((m) => m.tiros.filter((t) => t.eq === 0 && t.j === j.i)), toques = l.flatMap((m) => m.toques.filter((t) => t.j === j.i)), n = (k) => l.filter((m) => m[k].some((t) => t.j === j.i && !t.eq)).length; if (!tiros.length && !toques.length) return null;
  const caja = (t, m, titulo, datos) => el('div', {}, el('h3', {}, titulo), m, el('p', { class: 'chica' }, t), el('div', { class: 'acciones' }, compartirBoton('Compartir el mapa', () => placaMapa({ titulo: j.n, sub: titulo, pie: t, ...datos() }), `${titulo.toLowerCase().replaceAll(' ', '-')}-${j.id}`)));
  return sec('Mapas', avisoLocal(l.some((m) => m.local)), el('div', { class: 'dos' }, tiros.length > 0 && caja(`${resumenTiros(tiros)}, en ${plural(n('tiros'), 'partido', 'partidos')}`, mapaTiros(tiros), 'Mapa de tiros', () => ({ tiros })), toques.length > 0 && caja(`En ${plural(n('toques'), 'partido marcado', 'partidos marcados')}`, mapaCalor(toques), 'Mapa de calor', () => ({ calor: calor(toques) }))), tiros.some((t) => t.so) && el('p', { class: 'chica' }, 'Tiros: según Sofascore, desde 2026.'));
}

// ---------- Taller: marcar ----------
export function marcarMapas() {
  const caja = el('div', { class: 'marcar' }), px = fixture().map((x) => ({ clave: `${x.f}|${x.R?.id ?? x.n}|${x.t}`, f: x.f, R: x.R, n: x.n, t: x.t })).filter((x) => x.f && x.f >= hoyISO()).slice(0, 6), ya = P.filter((p) => p.T.oficial && p.f && p.ap.length).slice(-60).reverse().map((p) => ({ clave: p.id, f: p.f, R: p.R, n: p.R.n, t: p.T.n, p }));
  const e = estado('marcar', { clave: ya[0].clave, que: 'tiros', eq: 0, tipo: 'arco', j: '', m: '' }), quien = (x) => x.p ? x.p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number').map((a) => ({ j: D.J[a[0]], num: a[5] })) : D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null).map((p) => ({ j: D.J[p.j], num: p.num })).sort((a, b) => (+a.num || 99) - (+b.num || 99));
  const pintar = () => {
    const T = todos(), x = [...px, ...ya].find((y) => y.clave === e.clave) ?? ya[0], enBase = x.p && (D.tiros?.[x.p.id] || D.toques?.[x.p.id]), m = T[x.clave] ?? { id_partido: x.p?.id ?? '', fecha: x.f, id_rival: x.R?.id ?? '', rival: x.n, torneo: x.t, tiros: [], toques: [] }, js = quien(x); if (!js.some((y) => y.j.id === e.j)) e.j = '';
    const graba = () => { T[x.clave] = m; if (!m.tiros.length && !m.toques.length) delete T[x.clave]; e.lleno = !guardar(T); pintar(); }, cambia = (k) => (v) => { e[k] = v; pintar(); }, i = (id) => D.J.findIndex((j) => j.id === id);
    const corto = (j) => { const a = apellido(j.n, primeros()); return js.filter((y) => apellido(y.j.n, primeros()) === a).length > 1 ? `${j.n[0]}. ${a}` : a; };
    const chips = el('div', { class: 'fichas' }, js.map(({ j, num }) => el('button', { type: 'button', 'aria-pressed': String(e.j === j.id), onclick: () => { e.j = e.j === j.id ? '' : j.id; pintar(); } }, el('b', {}, num || '·'), el('span', {}, corto(j)))));
    const tiros = e.que === 'tiros', l = tiros ? m.tiros.filter((t) => t.eq === e.eq).map((t) => ({ ...t, j: t.j ? i(t.j) : null })) : m.toques.filter((t) => t.j === e.j), ult = tiros ? m.tiros.at(-1) : m.toques.at(-1);
    const sumar = (X, Y) => { if (tiros) m.tiros.push({ eq: e.eq, j: e.eq === 0 ? e.j : '', tipo: e.tipo, m: e.m, x: X, y: Y }); else m.toques.push({ j: e.j, x: X, y: Y }); graba(); };
    poner(caja, lista('Partido', [{ grupo: 'Por jugar', opciones: px.map((y) => [y.clave, `${dia(y.f).slice(0, 5)} · ${y.n}`]) }, { grupo: 'Jugados', opciones: ya.map((y) => [y.clave, `${dia(y.f)} · ${y.n}${T[y.clave] ? ' (marcado)' : ''}`]) }], x.clave, cambia('clave')),
      enBase && el('p', { class: 'duda' }, 'Este partido ya tiene mapas en la base: lo que marques acá no los cambia.'),
      botones('Qué marcar', [['L', 'Tiros de Lanús'], ['R', `Tiros de ${x.n}`], ['C', 'Toques de un jugador']], tiros ? (e.eq ? 'R' : 'L') : 'C', (v) => { e.que = v === 'C' ? 'toques' : 'tiros'; e.eq = v === 'R' ? 1 : 0; pintar(); }),
      tiros && botones('Cómo terminó', TIPOS.map(([k, t]) => [k, t]), e.tipo, cambia('tipo')),
      (!tiros || !e.eq) && [el('p', {}, tiros ? '¿Quién pateó?' : '¿A quién seguís?'), chips],
      tiros && el('label', { class: 'campo corto' }, el('span', {}, 'Minuto (opcional)'), el('input', { type: 'number', min: 1, max: 120, inputmode: 'numeric', class: 'entrada', value: e.m, oninput: (ev) => { e.m = ev.target.value; } })),
      el('p', { class: 'chica' }, tiros ? `Tocá la cancha en el lugar del tiro. El arco de arriba es el que ataca ${e.eq ? x.n : 'Lanús'}, en los dos tiempos.` : 'Tocá la cancha cada vez que toca la pelota. El arco de arriba es siempre el que ataca Lanús: en el segundo tiempo, dalo vuelta.'),
      !tiros && !e.j ? nada('Elegí primero al jugador.') : tiros ? mapaTiros(l, sumar) : mapaCalor(l, sumar),
      e.lleno && el('p', { class: 'duda' }, 'No se pudo guardar en este dispositivo: bajá el archivo antes de salir.'),
      el('div', { class: 'acciones' }, ult && el('button', { type: 'button', class: 'boton claro', onclick: () => { (tiros ? m.tiros : m.toques).pop(); graba(); } }, tiros ? 'Borrar el último tiro' : 'Borrar el último toque'), (m.tiros.length > 0 || m.toques.length > 0) && el('button', { type: 'button', class: 'boton', onclick: () => bajar(`mapas-${x.f}-${x.R?.id ?? 'rival'}.json`, JSON.stringify({ mapas: 1, ...m }, null, 1), 'application/json') }, 'Bajar para la base'), x.p && (m.tiros.length > 0 || m.toques.length > 0) && el('a', { href: `#p/${x.p.id}`, class: 'boton claro' }, 'Ver en el partido')),
      sec('Lo marcado', el('dl', { class: 'datos' }, dato('Tiros de Lanús', m.tiros.filter((t) => t.eq === 0).length || null), dato(`Tiros de ${x.n}`, m.tiros.filter((t) => t.eq === 1).length || null), [...agrupar(m.toques, (t) => t.j)].map(([j, v]) => dato(`Toques de ${D.J[i(j)]?.n ?? j}`, v.length))), !m.tiros.length && !m.toques.length && el('p', {}, 'Todavía nada.'), el('p', { class: 'chica' }, 'Queda guardado en este dispositivo. Para que lo vean todos, bajá el archivo y cargalo en la base.')));
  };
  pintar(); return caja;
}
