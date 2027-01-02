// Los partidos de Armá tu Lanús: jugadas con nombre y apellido, un planteo según cómo juega el rival y dos decisiones más durante el partido.
import { el, poner, mini, imagen, escudoLanus, quieto } from './util.js';
import { D } from './datos.js';
import { tirar, uno, porId, corto, leer, guardar } from './mesa.js';

const RIVALES = [[/^(Metropolitanos|Zulia|Blooming|Always Ready|Aragua|Caracas)$/, 70], [/^(Danubio|Universitario|The Strongest|Olmedo|Everton|Bolivar|Melgar)$/, 74], [/^(Libertad|Emelec|Cerro Porteño|Deportivo Cali|Barcelona|Universidad de Chile)$/, 78], [/^(Olimpia|Nacional|San Lorenzo|Liga de Quito|Independiente del Valle|Chivas de Guadalajara)$/, 80], [/^(Vasco Da Gama|Atlético Mineiro|Corinthians|Vélez Sarsfield|Estudiantes \(La Plata\))$/, 82], [/^(River Plate|Fluminense|Gremio|Cruzeiro|San Pablo)$/, 85], [/^(Flamengo|Palmeiras|Boca Juniors|Santos)$/, 87]];
export const FASES = ['Fecha 1', 'Fecha 2', 'Fecha 3', 'Octavos', 'Cuartos', 'Semifinal', 'Final'];
// Planteos: gol propio, gol ajeno, pelota. Cada uno le gana a una forma de jugar y sufre con otra.
export const PLANTEOS = [
  ['Presionar arriba', 1.12, 1.1, 4, 'Ahoga al que sale tocando. Deja espacios y cansa al final.'],
  ['Tener la pelota', 1, 0.96, 9, 'Abre al que se mete atrás. Sufre si te presionan.'],
  ['Esperar y salir de contra', 0.9, 0.84, -9, 'Castiga al que ataca con muchos. Le cuesta contra el que espera.'],
];
const ESTILOS = [['Sale tocando desde el fondo', 0, 2], ['Se mete atrás y espera', 1, 0], ['Ataca con mucha gente', 2, 1]]; // cómo juega, qué planteo le gana, con cuál sufrís
// Para los últimos veinte minutos.
export const PLANES = [['Salir a buscarlo', 1.4, 1.45, 'Más gol para los dos lados'], ['Seguir igual', 1, 1, 'No se toca nada'], ['Cuidar el resultado', 0.6, 0.68, 'Pasa menos cerca de los dos arcos']];
const TRAMOS = [[1, 45, 0.46], [46, 69, 0.26], [70, 94, 0.28]];

const poisson = (e, lam) => { let k = 0, p = Math.exp(-lam), s = p; const u = tirar(e); while (u > s && k < 14) { k++; p *= lam / k; s += p; } return k; };
const pesado = (e, l, peso) => { const w = l.map(peso); let u = tirar(e) * w.reduce((a, b) => a + b, 0); return l[w.findIndex((x) => (u -= x) <= 0)] ?? l.at(-1); };
export const fuerzas = (once) => { const w = (f) => { let s = 0, n = 0; for (const x of once) { const p = f(x.k); s += x.f * p; n += p; } return s / n; }; return { atq: w((k) => ({ 9: 3, 8: 2.2, 6: 1.8, 5: 0.6, 1: 0.4, 3: 0.4 })[k] ?? 0), med: w((k) => ({ 5: 2, 6: 2.2, 8: 0.8, 1: 0.5, 3: 0.5 })[k] ?? 0), def: w((k) => ({ 0: 2.6, 2: 2, 1: 1.3, 3: 1.3, 5: 1.4, 6: 0.3 })[k] ?? 0) }; };
// Jugadas: cuántas de cada diez, aproximadamente, terminan en gol; qué tan seguido pasan; quién define según su puesto.
const JUGADAS = {
  centro: [0.16, 3, { 9: 6, 8: 2, 6: 1, 2: 0.6, 5: 0.5 }], pared: [0.24, 2.6, { 9: 4, 8: 3.5, 6: 3, 5: 0.6 }], lejos: [0.08, 2.4, { 6: 4, 5: 3, 8: 3, 9: 1.5, 1: 0.7, 3: 0.7 }],
  contra: [0.28, 1.2, { 8: 5, 9: 4, 6: 2 }], corner: [0.12, 1.7, { 2: 5, 9: 4, 5: 1 }], libre: [0.08, 0.7, { 6: 5, 8: 2, 5: 2, 9: 1, 3: 1 }], penal: [0.77, 0.1, { 9: 6, 6: 4, 8: 2 }],
};
const TIPOS = Object.keys(JUGADAS), MEDIA = TIPOS.reduce((s, t) => s + JUGADAS[t][0] * JUGADAS[t][1], 0) / TIPOS.reduce((s, t) => s + JUGADAS[t][1], 0);

// p: { r: rival, f: su fuerza, es: cómo juega, gl, gr, a: goles de Lanús [minuto, id], h: hechos [minuto, qué, id, jugada, quién la da], po: pelota por tramo, pt: planteos, paso: tramos jugados (3, terminado), pen, pk }
const conRoja = (p) => p.h.some((x) => x[1] === 'roja'), suRoja = (p) => p.h.some((x) => x[1] === 'su roja');
function tramo(e, once, p, pl, pa = 1) {
  const [desde, hasta, parte] = TRAMOS[p.paso], F = fuerzas(once), [, gana, sufre] = ESTILOS[p.es], [, x, y, po] = PLANTEOS[pl], [, px, py] = PLANES[pa], bien = pl === gana, mal = pl === sufre, cansa = p.paso === 2 && pl === 0 && p.pt[0] === 0;
  const pelota = Math.max(27, Math.min(73, Math.round(50 + (F.med - p.f) * 0.8 + po + (p.es === 1 ? 5 : p.es === 0 ? -5 : 0) + (tirar(e) - 0.5) * 9 - (conRoja(p) ? 8 : 0) + (suRoja(p) ? 8 : 0))));
  const la = 1.45 * Math.exp(((F.atq * 0.72 + F.med * 0.28) - p.f - 3.5) / 20) * parte * x * px * (bien ? 1.2 : mal ? 0.86 : 1) * (conRoja(p) ? 0.72 : 1) * (suRoja(p) ? 1.35 : 1) * (cansa ? 0.9 : 1);
  const lb = 1.2 * Math.exp((p.f + 3.5 - (F.def * 0.76 + F.med * 0.24)) / 20) * parte * y * py * (bien ? 0.88 : mal ? 1.18 : 1) * (conRoja(p) ? 1.35 : 1) * (suRoja(p) ? 0.72 : 1) * (cansa ? 1.15 : 1);
  const min = () => desde + Math.floor(tirar(e) * (hasta - desde + 1)), h = [], arq = once[0].id, tipo = () => pesado(e, TIPOS, (t) => JUGADAS[t][1] * (t === 'contra' && pl === 2 ? 2.6 : 1)), echado = p.h.find((q) => q[1] === 'roja')?.[2], en = once.filter((q) => q.id !== echado);
  for (let i = poisson(e, la / MEDIA); i > 0; i--) {
    const t = tipo(), [xg, , quien] = JUGADAS[t], n = pesado(e, en, (q) => (quien[q.k] ?? 0.02) * (0.35 + q.g * 3)), a = pesado(e, en.filter((q) => q !== n), (q) => ({ 6: 4, 8: 3.5, 5: 2, 1: 2, 3: 2, 9: 1.5, 2: 0.4 }[q.k] ?? 0.05) * (0.3 + (q.as ?? 0.1) * 4));
    h.push([min(), tirar(e) < xg ? 'gol' : uno(e, ['palo', 'afuera', 'afuera', 'afuera', 'tapada', 'tapada', 'tapada']), n.id, t, a.id]);
  }
  for (let i = poisson(e, lb / MEDIA); i > 0; i--) { const t = tipo(); h.push([min(), tirar(e) < JUGADAS[t][0] ? 'en contra' : uno(e, ['atajada', 'atajada', 'atajada', 'susto', 'susto']), arq, t]); }
  if (tirar(e) < 0.5) h.push([min(), 'amarilla', pesado(e, en, (q) => ({ 2: 3, 5: 3, 1: 2, 3: 2, 0: 0.2 }[q.k] ?? 0.6)).id]);
  if (!conRoja(p) && tirar(e) < (pl === 0 ? 0.03 : 0.016)) h.push([hasta, 'roja', pesado(e, en, (q) => ({ 2: 3, 5: 3, 1: 2, 3: 2, 0: 0 }[q.k] ?? 0.5)).id]);
  if (!suRoja(p) && tirar(e) < 0.024) h.push([hasta, 'su roja', '']);
  // Un solo hecho por minuto, así el relato no se pisa.
  h.sort((a, b) => a[0] - b[0]); for (let i = 1; i < h.length; i++) if (h[i][0] <= h[i - 1][0]) h[i][0] = h[i - 1][0] + 1; for (let i = h.length - 1, tope = hasta; i >= 0; i--, tope--) h[i][0] = Math.min(h[i][0], tope);
  p.gl += h.filter((q) => q[1] === 'gol').length; p.gr += h.filter((q) => q[1] === 'en contra').length; p.h.push(...h); p.a.push(...h.filter((q) => q[1] === 'gol').map((q) => [q[0], q[2]])); p.po.push(pelota); p.pt.push(pl); p.paso++;
}
export const gano = (p) => (p.pen ? p.pen[0] > p.pen[1] : p.gl > p.gr);
const sorteaR = (e, i, no = []) => uno(e, D.R.filter((x) => x.foto && RIVALES[i][0].test(x.n) && !no.includes(x.id))).id;

// ---------- El grupo: cuatro equipos, pasan dos ----------
const OTROS = [[1, 2], [0, 2], [0, 1]]; // en cada fecha, los dos que no juegan con Lanús
export function crearGrupo(e) { const id = [0, 1, 2].map((i) => sorteaR(e, i)); e.gr = { id, o: OTROS.map(([a, b]) => { const d = (RIVALES[a][1] - RIVALES[b][1]) / 15; return [poisson(e, 1.25 * Math.exp(d)), poisson(e, 1.25 * Math.exp(-d))]; }) }; }
export function tablaGrupo(e, n = Math.min(3, e.r.filter((p) => p.paso === 3).length)) {
  const T = ['lanus', ...e.gr.id].map((id, i) => ({ id, i, pj: 0, pts: 0, gf: 0, gc: 0 })), va = (a, b, x, y) => { for (const [q, f, c] of [[a, x, y], [b, y, x]]) { q.pj++; q.gf += f; q.gc += c; q.pts += f > c ? 3 : f === c ? 1 : 0; } };
  for (let i = 0; i < n; i++) { va(T[0], T[i + 1], e.r[i].gl, e.r[i].gr); va(T[OTROS[i][0] + 1], T[OTROS[i][1] + 1], ...e.gr.o[i]); }
  return T.sort((a, b) => b.pts - a.pts || (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf || a.i - b.i);
}
export function empezar(e) { const i = e.r.length, r = i < 3 && e.gr ? e.gr.id[i] : sorteaR(e, i), p = { r, f: RIVALES[i][1], es: Math.floor(tirar(e) * 3), gl: 0, gr: 0, a: [], h: [], po: [], pt: [], paso: 0, visto: 0 }; e.r.push(p); return p; }
export function jugar(e, once, pl, pa = 1) {
  const p = e.r.at(-1); tramo(e, once, p, pl, pa); if (p.paso < 3 || e.r.length <= 3 || p.gl !== p.gr) return p;
  const A = (once[0].f - 76) / 180, pat = [...once].sort((a, b) => b.k - a.k).map((x) => x.id); p.pk = []; let x = 0, y = 0; // penales: el arquero propio ayuda
  for (let k = 0; ; k++) { const a = tirar(e) < 0.76, b = tirar(e) < 0.76 - A, rest = 4 - k; x += a; p.pk.push([1, a ? 1 : 0, pat[k % 11]]); if (k < 5 && (x - y > rest + 1 || y - x > rest)) break; y += b; p.pk.push([0, b ? 1 : 0]); if (k < 4 ? Math.abs(x - y) > rest : x !== y) break; if (k > 14) { p.pk.push([1, 1, pat[0]], [0, 0]); x++; break; } }
  p.pen = [x, y]; return p;
}
export const terminado = (e) => { const t = e.r.length; if (!t || e.r.at(-1).paso < 3 || t < 3) return false; if (t === 3) return tablaGrupo(e, 3).findIndex((x) => x.i === 0) > 1; return t === 7 || !gano(e.r.at(-1)); };
// Todo junto: el técnico acierta el planteo la mitad de las veces.
export function jugarTodo(e, once) { const sigue = () => { const p = e.r.at(-1); while (p.paso < 3) jugar(e, once, tirar(e) < 0.5 ? ESTILOS[p.es][1] : Math.floor(tirar(e) * 3), p.paso < 2 ? 1 : p.gl < p.gr ? 0 : 1); p.visto = 3; }; if (e.r.length && e.r.at(-1).paso < 3) sigue(); while (!terminado(e)) { empezar(e); sigue(); } }

// ---------- Números y puntajes ----------
const NUESTROS = ['gol', 'palo', 'afuera', 'tapada'], SUYOS = ['en contra', 'atajada', 'susto'];
const numeros = (p, hasta = 99) => { const h = p.h.filter((x) => x[0] <= hasta), c = (l) => h.filter((x) => l.includes(x[1])).length, n = Math.max(1, TRAMOS.filter((t) => t[1] <= hasta).length), po = Math.round(p.po.slice(0, n).reduce((a, b, i) => a + b * TRAMOS[i][2], 0) / TRAMOS.slice(0, Math.min(n, p.po.length)).reduce((a, t) => a + t[2], 0)); return [['Posesión', po, 100 - po, '%'], ['Remates', c(NUESTROS), c(SUYOS)], ['Al arco', c(['gol', 'tapada']), c(['en contra', 'atajada'])]]; };
// El puntaje de cada uno en un partido, de 1 a 10.
export function puntajes(p, once) {
  const g = p.gl - p.gr;
  return once.map((x) => { let n = 6 + (x.f - 82) / 18 + Math.max(-0.6, Math.min(0.6, g * 0.25)) + (((p.f * 31 + x.f * 17 + x.k * 7 + p.h.length * 5) % 9) - 4) / 14; for (const [, q, id, , a] of p.h) { if (id === x.id) n += { gol: 1.15, tapada: 0.1, palo: 0.15, afuera: -0.05, amarilla: -0.3, roja: -2, atajada: 0.18, 'en contra': -0.15 }[q] ?? 0; if (a === x.id) n += q === 'gol' ? 0.75 : 0.1; } if (x.k <= 3) n += p.gr ? -0.3 * p.gr : x.k ? 0.6 : 0.4; if (x.k === 0 && p.pk) n += 0.5 * p.pk.filter((q) => !q[0] && !q[1]).length; return { id: x.id, n: Math.max(2, Math.min(10, Math.round(n * 10) / 10)) }; }).sort((a, b) => b.n - a.n);
}
export const dec1 = (n) => n.toFixed(1).replace('.', ',');
export const figuraDe = (e, once) => { const s = new Map(); for (const p of e.r) for (const x of puntajes(p, once)) s.set(x.id, (s.get(x.id) ?? 0) + x.n); const [id, n] = [...s].sort((a, b) => b[1] - a[1])[0]; return { id, n: n / e.r.length }; };

// ---------- El relato ----------
const ARMA = { centro: ['{a} desborda y manda el centro para {n}.', '{a} levanta la cabeza y la pone en el área. Va {n}.'], pared: ['Pared entre {a} y {n}.', '{a} filtra el pase y {n} queda de cara al arco.'], lejos: ['{a} se la deja a {n}, que prueba de afuera.', '{n} se perfila de lejos.'], contra: ['¡Contra! {a} lanza a {n}, mano a mano.', 'Roba {a} y sale disparado {n}.'], corner: ['Córner de {a}. Salta {n}.', '{a} al segundo palo, aparece {n}.'], libre: ['Tiro libre para {n}. Hay barrera.', 'Falta en la puerta del área. Le pega {n}.'], penal: ['¡Penal para Lanús! Va {n}.'] };
const TERMINA = { gol: ['¡Gol de {n}!', '¡Adentro! ¡Golazo de {n}!', '¡Gol granate! Lo grita {n}.'], palo: ['¡En el palo!', 'Pega en el travesaño.'], afuera: ['Se va cerca.', 'La tira por arriba.', 'Apenas desviado.'], tapada: ['La saca el arquero.', 'Vuela el arquero y la manda al córner.'] };
const SUYA = { centro: 'Centro de {r}, cabezazo.', pared: '{r} entra tocando.', lejos: 'Remate de lejos de {r}.', contra: '{r} sale rápido y encara.', corner: 'Córner para {r}.', libre: 'Tiro libre para {r}.', penal: 'Penal para {r}.' };
const SALE = { 'en contra': ['Gol de {r}. Hay que remontar.', 'Gol de {r}. Silencio en la popular.'], atajada: ['¡Qué atajada de {n}!', '{n} la manda al córner.', 'Se la queda {n}.'], susto: ['Se va afuera. Nos salvamos.', 'Pega en el palo de {n}.'] };
const nom = (id) => (id ? corto(porId(id)) : ''), pon = (t, h, r) => t.replaceAll('{n}', nom(h[2])).replaceAll('{a}', nom(h[4])).replaceAll('{r}', r), cual = (l, h) => l[(h[0] * 7 + (h[2] || 'x').length) % l.length];
const arma = (h, r) => (ARMA[h[3]] && NUESTROS.includes(h[1]) ? pon(cual(ARMA[h[3]], h), h, r) : SUYOS.includes(h[1]) ? pon(SUYA[h[3]], h, r) : '');
const termina = (h, r) => (h[1] === 'amarilla' ? `Amarilla para ${nom(h[2])}.` : h[1] === 'roja' ? `Roja para ${nom(h[2])}. Lanús, con diez.` : h[1] === 'su roja' ? `Roja en ${r}. Juegan con diez.` : pon(cual(TERMINA[h[1]] ?? SALE[h[1]], h), h, r));
export const minuto = (m) => (m > 90 ? `90+${m - 90}'` : `${m}'`);
const VELOZ = [['Normal', 85], ['Rápido', 40]], RIV = [[93, 50], [78, 14], [81, 38], [81, 62], [78, 86], [66, 30], [68, 50], [66, 70], [54, 18], [52, 50], [54, 82]];

// caja: dónde se dibuja. p: el partido. sigue: qué hacer al terminar. Lo jugado ya está guardado: si se recarga, el tramo empieza de nuevo y da lo mismo.
export function enVivo(caja, { e, p, once, lugares, i, guarda, sigue }) {
  const R = D.R.find((x) => x.id === p.r); let vel = leer('mg-armalo-vel', 0), reloj = null, ahora = p.visto ? TRAMOS[p.visto - 1][1] : 0, cola = [], espera = 0, dx = 0, dr = 0;
  const num = el('b', { class: 'tanteo-v' }, '0-0'), tiempoT = el('span', { class: 'reloj-v' }, "0'"), barra = el('i', {}), relato = el('ol', { class: 'relato', 'aria-live': 'polite' }), mandos = el('div', { class: 'acciones centrado' }), grito = el('div', { class: 'grito', 'aria-hidden': 'true' }), pelota = el('i', { class: 'pelota-v' }), dicho = el('p', { class: 'dicho-v', 'aria-hidden': 'true' });
  const base = lugares.map((l) => [l.y > 85 ? 6 : 8 + (100 - l.y) * 0.62, 8 + l.x * 0.84]), caras = base.map(([x, y], k) => el('span', { class: `jug-v ${k ? '' : 'arq'}`, estilo: { left: `${x}%`, top: `${y}%` } }, mini(porId(once[k].id)))), suyos = RIV.map(([x, y], k) => el('span', { class: `riv-v ${k ? '' : 'arq'}`, estilo: { left: `${x}%`, top: `${y}%` } }));
  const campo = el('div', { class: 'campo-v', 'aria-hidden': 'true' }, suyos, caras, pelota, dicho, grito);
  poner(caja, el('div', { class: 'vivo-c' }, el('div', { class: 'marcador-v' }, el('small', {}, FASES[i]), el('div', {}, el('span', {}, escudoLanus('esc-c'), 'Lanús'), num, el('span', {}, mini(R), R.n)), tiempoT, el('div', { class: 'linea-v' }, barra)), campo, mandos, relato));
  const pone = (o, x, y) => { o.style.setProperty('--x', x); o.style.setProperty('--y', y); }, mueve = (x, y) => pone(pelota, x, y), corre1 = (v) => { dx = v < 0 ? v * 0.55 : v; dr = v > 0 ? v * 0.5 : v; campo.style.setProperty('--dx', dx); campo.style.setProperty('--dr', dr); };
  const aNuestro = (k) => mueve(base[k][0] + (k ? dx : 0) + 2.5, base[k][1] + 4), aSuyo = (k) => mueve(RIV[k][0] + (k ? dr : 0) - 1, RIV[k][1] + 3), vuelve = () => caras.forEach((c) => pone(c, 0, 0));
  mueve(50, 50);
  const cuenta = (hasta) => { const v = p.h.filter((x) => x[0] <= hasta); num.textContent = `${v.filter((x) => x[1] === 'gol').length}-${v.filter((x) => x[1] === 'en contra').length}`; };
  const renglon = (h) => relato.prepend(el('li', { class: `h-${h[1].replace(' ', '-')}` }, el('b', {}, minuto(h[0])), el('span', {}, [arma(h, R.n), termina(h, R.n)].filter(Boolean).join(' '))));
  const reloj1 = (m) => { ahora = m; tiempoT.textContent = minuto(m); barra.style.transform = `scaleX(${Math.min(1, m / 94)})`; };
  // Una jugada, paso a paso: quién la da, quién define y cómo termina. Cada paso dura unos toques del reloj.
  const jugada = (h) => {
    const nuestra = NUESTROS.includes(h[1]), suya = SUYOS.includes(h[1]), poca = h[1] === 'afuera' || h[1] === 'susto', arco0 = h[0] % 2 ? 30 : 70, va = (f, n) => cola.push([f, n]), di = (t) => { dicho.textContent = t; dicho.classList.toggle('va', !!t); };
    if (poca) { va(() => { renglon(h); cuenta(h[0]); corre1(nuestra ? 14 : -14); mueve(nuestra ? 99 : 1, arco0); di(arma(h, R.n)); }, 7); va(() => di(''), 2); return; }
    if (!nuestra && !suya) { va(() => { renglon(h); const c = caras[once.findIndex((x) => x.id === h[2])]; if (h[1] === 'roja') c?.classList.add('afuera'); if (h[1] === 'su roja') suyos[6].classList.add('afuera'); di(termina(h, R.n)); }, 7); va(() => di(''), 1); return; }
    const parada = ['corner', 'libre', 'penal'].includes(h[3]), dy = 50 + ((h[0] * 13) % 21) - 10, arco = h[1] === 'afuera' || h[1] === 'susto' ? dy < 50 ? 30 : 70 : 44 + ((h[0] * 5) % 12);
    if (nuestra) {
      const n = once.findIndex((x) => x.id === h[2]), a = once.findIndex((x) => x.id === h[4]), desde = { lejos: 74, libre: 74, penal: 87 }[h[3]] ?? 86, lado = base[a][1] < 50 ? 9 : 91;
      va(() => { corre1(h[3] === 'contra' ? 10 : 20); if (h[3] === 'corner') { pone(caras[a], 97 - base[a][0] - dx, lado - base[a][1]); mueve(97, lado); } else if (!parada) aNuestro(a); di(arma(h, R.n)); }, parada ? 6 : 5);
      va(() => { pone(caras[n], desde - base[n][0] - dx, dy - base[n][1]); if (h[3] === 'centro') { pone(caras[a], 84 - base[a][0] - dx, lado - base[a][1]); mueve(85, lado); } else mueve(desde + 2, dy); }, 5);
      if (h[3] === 'centro' || h[3] === 'corner') va(() => mueve(desde + 2, dy), 4);
      va(() => { mueve(h[1] === 'tapada' ? 92 : h[1] === 'palo' ? 97.5 : 99, h[1] === 'palo' ? 39 : arco); if (h[1] === 'tapada') pone(suyos[0], -1, arco - 50); const c = caras[n]; c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); }, 3);
    } else {
      const k = 8 + (h[0] % 3);
      va(() => { corre1(h[3] === 'contra' ? -8 : -19); aSuyo(5 + (h[0] % 3)); di(arma(h, R.n)); }, 5);
      va(() => { const x = h[3] === 'lejos' || h[3] === 'libre' ? 27 : 14; pone(suyos[k], x - RIV[k][0] - dr, dy - RIV[k][1]); mueve(x - 1, dy); }, 5);
      va(() => { mueve(h[1] === 'atajada' ? 7 : 1, arco); if (h[1] === 'atajada') { pone(caras[0], 0, arco - 50); caras[0].classList.remove('salta'); void caras[0].offsetWidth; caras[0].classList.add('salta'); } }, 3);
    }
    const g = h[1] === 'gol' || h[1] === 'en contra';
    va(() => { renglon(h); di(g ? '' : termina(h, R.n)); cuenta(h[0]); if (g) { grito.className = `grito va ${h[1] === 'gol' ? 'si' : 'no'}`; poner(grito, h[1] === 'gol' ? el('span', {}, '¡Gol!', el('small', {}, nom(h[2]))) : `Gol de ${R.n}`); num.classList.remove('late'); void num.offsetWidth; num.classList.add('late'); } }, g ? 12 : 7);
    va(() => { di(''); grito.className = 'grito'; vuelve(); suyos.forEach((c) => pone(c, 0, 0)); corre1(0); if (g) mueve(50, 50); else if (nuestra) aSuyo(2); else aNuestro(2); }, g ? 4 : 2);
  };
  const corre = (t, listo) => {
    const [desde, hasta] = TRAMOS[t], frenar = () => { clearInterval(reloj); reloj = null; }, hechos = p.h.filter((h) => h[0] >= desde && h[0] <= hasta), hecho = new Set();
    const fin = () => { frenar(); cola = []; grito.className = 'grito'; dicho.classList.remove('va'); vuelve(); corre1(0); mueve(50, 50); for (const h of hechos) if (!hecho.has(h)) renglon(h); reloj1(hasta); cuenta(hasta); for (const h of hechos) { if (h[1] === 'roja') caras[once.findIndex((x) => x.id === h[2])]?.classList.add('afuera'); if (h[1] === 'su roja') suyos[6].classList.add('afuera'); } p.visto = t + 1; guarda(); listo(); };
    const toque = () => { if (!campo.isConnected) return frenar(); if (espera > 0) { espera--; return; } if (cola.length) { const [f, n] = cola.shift(); f(); espera = n; return; } if (ahora >= hasta) return fin();
      reloj1(Math.max(desde, ahora + 1)); const h = hechos.find((x) => x[0] === ahora); if (h) { hecho.add(h); return jugada(h); }
      if (ahora % 2 === 0) { const mia = Math.random() * 100 < p.po[t], k = 1 + Math.floor(Math.random() * 10); corre1(mia ? 2 + Math.random() * 10 : -2 - Math.random() * 10); (mia ? aNuestro : aSuyo)(k); } };
    const arranca = () => { frenar(); campo.classList.toggle('veloz', !!vel); reloj = setInterval(toque, VELOZ[vel][1]); };
    const botones = () => poner(mandos, el('button', { type: 'button', class: 'boton claro', onclick: () => { vel = 1 - vel; guardar('mg-armalo-vel', vel); botones(); arranca(); } }, vel ? 'Velocidad normal' : 'Más rápido'), el('button', { type: 'button', class: 'boton claro', onclick: fin }, t === 2 ? 'Ir al final' : 'Ir a la próxima decisión'));
    if (quieto()) return fin(); botones(); arranca();
  };
  const tabla = (hasta) => el('div', { class: 'numeros-v' }, numeros(p, hasta).map(([t, a, b, u = '']) => el('div', {}, el('b', {}, `${a}${u}`), el('span', {}, t), el('b', {}, `${b}${u}`), el('i', {}, el('u', { estilo: { width: `${a + b ? (a / (a + b)) * 100 : 50}%` } })))));
  const planteos = (sigo) => el('div', { class: 'planes' }, PLANTEOS.map(([t, , , , s], k) => el('button', { type: 'button', 'aria-pressed': p.pt.length ? String(p.pt.at(-1) === k) : null, onclick: () => sigo(k) }, el('b', {}, t), el('span', {}, s))));
  const va = (pl, pa) => { const t = p.paso; jugar(e, once, pl, pa); guarda(); corre(t, t === 2 ? cierraYa : decide); };
  const decide = () => {
    if (p.paso === 0) { const F = fuerzas(once), L = [['Ataque', F.atq], ['Mediocampo', F.med], ['Defensa', F.def]]; tiempoT.textContent = 'Previa'; return poner(mandos, el('div', { class: 'previa-v' }, el('p', { class: 'estilo-v' }, `${R.n}: `, el('b', {}, ESTILOS[p.es][0].toLowerCase())), el('p', { class: 'chica' }, L.map(([t, v]) => `${t} ${Math.round(v)}`).join(', '), `. ${R.n}, ${p.f} de fuerza.`)), el('p', { class: 'consigna' }, '¿Cómo lo jugamos?'), planteos((k) => va(k))); }
    if (p.paso === 1) { tiempoT.textContent = 'Entretiempo'; return poner(mandos, tabla(45), el('p', { class: 'consigna' }, `${R.n}: ${ESTILOS[p.es][0].toLowerCase()}. ¿Cambiamos algo?`), planteos((k) => va(k))); }
    poner(mandos, el('p', { class: 'consigna' }, 'Quedan veinte minutos'), el('div', { class: 'planes' }, PLANES.map(([t, , , s], k) => el('button', { type: 'button', onclick: () => va(p.pt.at(-1), k) }, el('b', {}, t), el('span', {}, s)))));
  };
  const cierre = (arriba) => { const g = gano(p), f = puntajes(p, once)[0], j = porId(f.id); tiempoT.textContent = 'Final'; poner(mandos, arriba, el('p', { class: `veredicto ${g ? 'si' : p.gl === p.gr && !p.pen ? '' : 'no'}` }, p.pen ? `${g ? 'Pasás' : 'Afuera'} por penales, ${p.pen[0]}-${p.pen[1]}` : g ? '¡Ganaste!' : p.gl === p.gr ? 'Empate' : 'Derrota'), tabla(), el('div', { class: 'figura-v' }, j.foto ? imagen(j) : mini(j), el('span', {}, el('small', {}, 'La figura'), el('b', {}, corto(j))), el('strong', {}, dec1(f.n))), el('button', { type: 'button', class: 'boton', onclick: sigue }, 'Seguir')); };
  const penales = () => { // de a uno
    const fila = (yo) => el('div', { class: 'tiros-v' }, yo ? escudoLanus('esc-c') : mini(R)), a = fila(true), b = fila(false), dice = el('p', { class: 'dicho', role: 'status' }, 'Definición por penales'); let k = 0; tiempoT.textContent = 'Penales';
    const uno1 = () => { const [yo, si, id] = p.pk[k++]; (yo ? a : b).append(el('i', { class: si ? 'si' : 'no' }, si ? '✓' : '✕')); poner(dice, yo ? `${nom(id)}: ${si ? 'adentro' : 'lo erró'}` : si ? `${R.n} lo metió` : `¡Lo atajó ${nom(once[0].id)}!`); };
    const t = el('div', { class: 'tanda-v' }, a, b, dice), todos = () => { clearInterval(reloj); while (k < p.pk.length) uno1(); cierre(t); };
    if (quieto()) return todos(); poner(mandos, t, el('button', { type: 'button', class: 'boton claro', onclick: todos }, 'Ver el final'));
    reloj = setInterval(() => { if (!t.isConnected) return clearInterval(reloj); if (k >= p.pk.length) return todos(); uno1(); }, 900);
  };
  const cierraYa = () => (p.pk ? penales() : cierre());
  for (const h of p.h) if (h[0] <= ahora) { renglon(h); if (h[1] === 'roja') caras[once.findIndex((x) => x.id === h[2])]?.classList.add('afuera'); if (h[1] === 'su roja') suyos[6].classList.add('afuera'); } if (ahora) { reloj1(ahora); cuenta(ahora); }
  if (p.visto >= 3) cierraYa(); else if (p.paso > p.visto) corre(p.visto, p.visto === 2 ? cierraYa : decide); else decide();
}
