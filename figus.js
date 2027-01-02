// El álbum por dentro, sin pantalla: qué figuritas hay, en qué capítulo y página va cada una, cómo salen los sobres, los premios y los cambios.
import { D, C } from './datos.js';
import { perfil, graba, figus, grabaFigus } from './premios.js';
import { leer, guardar, semilla } from './mesa.js';

export const POR_PAGINA = 6;
// Una camiseta titular por época. Para sumar una, agregar su id al final: las demás conservan su número.
const CAMISETAS = ['1915-1919', '1922-1927', '1929-1930', '1934', '1935-1950', '1951', '1954-1955', '1959-1964', '1965-1970-2', '1976-1977', '1980', '1984', '1988', '1991-1992', '1996', '1999', '2001-2002', '2005', '2007', '2010-2011', '2013', '2016', '2017-2018', '2021', '2023', '2025', '2027'].map((a) => `titular-jugador-${a}`);
const COPA = [[/Apertura|Transici|Campeonato|Primera Divisi/, 'el campeonato'], [/Copa Sudamericana/, 'la Copa Sudamericana']];
const CATEGORIA = { 'campeonato-nacional-b': 'Nacional B', 'campeonato-primera-b': 'Primera B', 'campeonato-primera-division-b': 'Primera B', 'torneo-de-primera-division-c': 'Primera C' };
const fichaT = (t) => ({ id: `copa_${t.id}`, k: 'copa', x: t, n: `${t.n} ${t.anio}`, grande: String(t.anio), chica: t.titulo === 'ascenso' ? `Ascenso, ${CATEGORIA[t.id.replace(/-\d+$/, '')] ?? t.n}` : t.n.replace('Juan Domingo', 'J. D.'), src: camisetaDe(t.anio), copa: t.titulo === 'ascenso' ? 'el ascenso' : COPA.find(([r]) => r.test(t.n))?.[1] ?? 'la copa', r: t.titulo === 'ascenso' ? 1 : 2 });
const decada = (j) => Math.floor(j.anios[Math.floor(j.anios.length / 2)] / 10) * 10;
const debut = (d) => d.ps.reduce((m, p) => (p.f < m ? p.f : m), '9999');
// La titular que se usaba ese año o, si no está, la más cercana: va detrás de la copa
const camisetaDe = (a) => { const l = D.camisetas.filter((c) => /^titular-jugador-/.test(c[0])), lejos = (c) => (a < c[1] ? c[1] - a : a > c[2] ? a - c[2] : 0); return `medios/c/${[...l].sort((x, y) => lejos(x) - lejos(y) || (x[2] - x[1]) - (y[2] - y[1]))[0][0]}.webp`; };
let A, de;
// { caps: capítulos, todas, por: Map id → figurita, pags: páginas en orden, cols: colecciones }. Figurita: { id, k, x, n, r (0 común, 1 brillante, 2 dorada), cod, cap, pag }
export function libro() {
  if (de === D) return A; de = D;
  const J = D.J.filter((j) => j.foto && j.t[C.pj]), T = D.T.filter((t) => t.titulo === 'principal'), ganó = (t) => (j) => j.of.some((f) => D.T[f[0]] === t && f[C.pj + 1]);
  // Los de mucho nombre aunque hayan jugado poco en Lanús: selección mayor o un valor de mercado alto
  const val = new Map(); for (const m of D.mercado) if (m[2] !== null && m[14]) val.set(m[2], Math.max(val.get(m[2]) ?? 0, m[14]));
  const fama = (j) => { const s = j.fuera.filter((f) => f[0] === 1).reduce((n, f) => n + (+f[3] || 0), 0), n = j.t[C.pj]; return (s >= 20 && n >= 10) || (s >= 10 && n >= 50) || ((val.get(j.i) ?? 0) >= 3e6 && n >= 25); };
  const oro = (j) => j.t[C.pj] >= 300 || j.t[C.g] >= 90, bri = (j) => j.t[C.pj] >= 200 || j.t[C.g] >= 45 || (j.t[C.pj] >= 110 && T.some((t) => ganó(t)(j))) || fama(j);
  const de1 = (j) => ({ id: j.id, k: 'j', x: j, n: j.n, r: oro(j) ? 2 : bri(j) ? 1 : 0 }), act = (j) => j.pl?.sit === 'plantel', linea = { Arquero: 0, Defensor: 1, Mediocampista: 2, Delantero: 3 };
  const porDebut = (a, b) => a.anios[0] - b.anios[0] || (a.id < b.id ? -1 : 1), dec = (va) => J.filter((j) => !act(j) && va(decada(j))).sort(porDebut).map(de1);
  const caps = [
    ['ESC', 'Los escudos', 'Cómo fue cambiando desde 1917', [...D.escudos.map((a) => ({ id: `esc_${a}`, k: 'esc', n: `Escudo de ${a}`, grande: String(a), chica: 'El escudo', src: `medios/lanus/${a}.webp`, r: 0 })), { id: 'esc_actual', k: 'esc', n: 'Escudo actual', grande: 'Hoy', chica: 'El escudo', src: 'medios/lanus/actual.webp', r: 1 }]],
    ['COP', 'Los títulos', 'Las vueltas olímpicas, también las del ascenso', D.T.filter((t) => t.titulo).sort((a, b) => a.anio - b.anio).map(fichaT)],
    ['CAM', 'Las camisetas', 'La granate, de época en época', CAMISETAS.map((id) => D.camisetas.find((c) => c[0] === id)).filter(Boolean).map((c) => ({ id: `cam_${c[0]}`, k: 'cam', x: c, n: `Camiseta ${c[1] === c[2] ? `de ${c[1]}` : `de ${c[1]} a ${c[2]}`}`, grande: c[1] === c[2] ? String(c[1]) : `${c[1]}-${String(c[2]).slice(2)}`, chica: c[5] && c[5] !== 'Sin marca' ? c[5] : 'Camiseta titular', src: `medios/c/${c[0]}.webp`, r: 0 }))],
    ['DT', 'Los técnicos', 'Los que más dirigieron al equipo', D.DT.filter((d) => d.foto && d.ps.filter((p) => p.T?.oficial).length >= 28).sort((a, b) => (debut(a) < debut(b) ? -1 : 1)).map((d) => ({ id: `dt_${d.id}`, k: 'dt', x: d, n: d.n, src: `medios/dt/${d.id}.webp`, r: d.id === 'ramon-cabrero' ? 2 : d.ps.length >= 200 ? 1 : 0 }))],
    ['PLA', 'El plantel', 'Los de ahora', J.filter(act).sort((a, b) => linea[a.pos] - linea[b.pos] || (+a.pl.num || 99) - (+b.pl.num || 99)).map(de1)],
    ['20', 'De 2020 para acá', 'Dos copas internacionales en pocos meses', dec((d) => d >= 2020)],
    ['10', 'Los años 2010', 'La Sudamericana, el Transición y una final de América', dec((d) => d === 2010)],
    ['00', 'Los años 2000', 'El primer título de Primera', dec((d) => d === 2000)],
    ['90', 'Los años 90', 'La vuelta a Primera y la Conmebol', dec((d) => d === 1990)],
    ['80', 'Los años 80', 'De la C a pelear el ascenso', dec((d) => d === 1980)],
    ['70', 'Los años 70', 'Ascensos y descensos', dec((d) => d === 1970)],
    ['60', 'Los años 60', 'Los Albañiles y el ascenso del 64', dec((d) => d === 1960)],
    ['50', 'Los años 50', 'Los Globetrotters', dec((d) => d === 1950)],
    ['40', 'Los años 40', 'El profesionalismo, ya en marcha', dec((d) => d === 1940)],
    ['ANT', 'Los primeros', 'Hasta 1939', dec((d) => d < 1940)],
  ].map(([c, n, s, l]) => ({ c, n, s, l })).filter((q) => q.l.length);
  const pags = [], por = new Map();
  for (const q of caps) { q.desde = pags.length; for (let i = 0; i < q.l.length; i += POR_PAGINA) { const p = { id: `${q.c}${i / POR_PAGINA}`, cap: q, n: pags.length + 1, l: q.l.slice(i, i + POR_PAGINA) }; for (const x of p.l) { x.cap = q; x.num = q.l.indexOf(x) + 1; x.pag = pags.length; por.set(x.id, x); } pags.push(p); } q.hasta = pags.length; }
  const deJ = (l) => l.map((j) => por.get(j.id)).filter(Boolean), mas = (f, n, va = () => true) => deJ(J.filter(va).sort((a, b) => f(b) - f(a)).slice(0, n)), todas = [...por.values()];
  const cols = [['leyendas', 'Las doradas', 'Las copas y los que pasaron los 300 partidos o los 90 goles', todas.filter((x) => x.r === 2)], ['goles', 'Los once goleadores', 'Los que más gritaron en Lanús', mas((j) => j.t[C.g], 11)], ['guantes', 'Los guantes', 'Los nueve arqueros con más vallas invictas', mas((j) => j.t[C.vi], 9, (j) => j.arquero)], ['eternos', 'Los eternos', 'Los once con más partidos', mas((j) => j.t[C.pj], 11)], ...T.sort((a, b) => b.anio - a.anio).map((t) => [t.id, `${t.n} ${t.anio}`, 'Los campeones', deJ(J.filter(ganó(t)).sort((a, b) => b.t[C.pj] - a.t[C.pj]))])].map(([id, n, s, l]) => ({ id, n, s, l })).filter((q) => q.l.length);
  A = { caps, pags, por, todas, cols }; return A;
}

// ---------- Lo guardado ----------
// mg-album: { id: cuántas tengo }. mg-album-m: sin (las que faltan pegar), pre (páginas, capítulos y colecciones ya premiados), dor (sobres dorados), reg (regalos ya usados), ult (última página)
export const memoria = () => ({ sin: [], pre: [], dor: 0, reg: [], ult: 0, ...leer('mg-album-m', {}) });
export const recuerda = (m) => guardar('mg-album-m', m);
// Lo que tengo y lo que falta pegar, sin lo que ya no está en el álbum
export function mio() { const L = libro(), f = Object.fromEntries(Object.entries(figus()).filter(([id, n]) => L.por.has(id) && n > 0)), m = memoria(); m.sin = m.sin.filter((id) => f[id]); return { f, m, sin: new Set(m.sin), pegada: (x) => !!f[x.id] && !m.sin.includes(x.id) }; }
export const repetidas = (f) => Object.values(f).reduce((s, n) => s + n - 1, 0);

// ---------- Los sobres ----------
const PESO = [1, 0.35, 0.14];
// Cinco distintas. La primera, tres de cada cinco veces, es una que falta: así el álbum se puede terminar. En el sobre dorado la primera es brillante o dorada, de las que faltan si quedan.
export function reparte(f, dorado = false, azar = Math.random) {
  const l = libro().todas, una = (q) => q[Math.floor(azar() * q.length)], r = [];
  if (dorado) { const b = l.filter((x) => x.r), q = b.filter((x) => !f[x.id]); r.push(una(q.length ? q : b)); }
  else { const q = l.filter((x) => !f[x.id]); if (q.length && azar() < 0.6) r.push(una(q)); }
  while (r.length < 5) { const x = una(l); if (!r.includes(x) && azar() < PESO[x.r]) r.push(x); }
  return r;
}
// Abre uno y guarda todo en el momento: si se cierra la página, no se pierde nada. Devuelve [[figurita, es nueva]] con la mejor al final.
export function abrir(dorado) {
  const p = perfil(), { f, m } = mio(); if (dorado ? m.dor < 1 : p.sobres < 1) return null;
  const l = reparte(f, dorado).sort((a, b) => a.r - b.r).map((x) => { const nueva = !f[x.id]; f[x.id] = (f[x.id] ?? 0) + 1; if (nueva) m.sin.push(x.id); return [x, nueva]; });
  if (dorado) m.dor--; else { p.sobres--; graba(p); } grabaFigus(f); recuerda(m); return l;
}
// Pega y devuelve los premios: cada dos páginas llenas dan un sobre; cada capítulo o colección completa, un sobre dorado.
export function pegar(ids) { const m = memoria(), s = new Set(ids); m.sin = m.sin.filter((id) => !s.has(id)); recuerda(m); return premia(); }
export function premia() {
  const { m, pegada } = mio(), L = libro(), p = perfil(), r = [], va = (k, l, n, dorado) => { if (m.pre.includes(k) || !l.every(pegada)) return; m.pre.push(k); const par = !dorado && m.pre.filter((x) => x.startsWith('h-')).length % 2; if (dorado) m.dor++; else if (!par) p.sobres++; r.push({ n, dorado, sin: !!par }); };
  for (const q of L.pags) va(`h-${q.id}`, q.l, `la página ${q.n}`, false); for (const q of L.caps) va(`c-${q.c}`, q.l, q.n, true); for (const q of L.cols) va(`x-${q.id}`, q.l, q.n, true);
  if (r.length) { graba(p); recuerda(m); } return r;
}

// ---------- Cambios ----------
export const CANJE = 8, PEDIDO = 20;
const gasta = (f, n) => { if (repetidas(f) < n) return false; for (const k of Object.keys(f).sort((a, b) => f[b] - f[a])) while (n && f[k] > 1) { f[k]--; n--; } return true; };
export function canjear() { const { f } = mio(); if (!gasta(f, CANJE)) return false; grabaFigus(f); const p = perfil(); p.sobres++; graba(p); return true; }
// Una que falta, elegida, a cambio de veinte repetidas
export function pedir(id) { const { f, m } = mio(); if (f[id] || !gasta(f, PEDIDO)) return false; f[id] = 1; m.sin.push(id); grabaFigus(f); recuerda(m); return true; }
// Un regalo viaja adentro de un enlace: la figurita, un número irrepetible y un control. Sin servidor, cada dispositivo anota los que ya usó.
const control = (id, t) => (semilla(`${id}|${t}|figurita granate`) >>> 0).toString(36);
export function regalar(id) { const { f, m } = mio(); if (!(f[id] > 1)) return null; f[id]--; const t = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); m.reg.push(t); grabaFigus(f); recuerda(m); return `${id}~${t}~${control(id, t)}`; }
export function leeRegalo(c) { let q; try { q = decodeURIComponent(c).split('~'); } catch { return null; } const [id, t, h] = q, x = libro().por.get(id); return x && t && h === control(id, t) ? { x, t, usado: memoria().reg.includes(t) } : null; }
export function recibir(c) { const r = leeRegalo(c); if (!r || r.usado) return null; const { f, m } = mio(), nueva = !f[r.x.id]; f[r.x.id] = (f[r.x.id] ?? 0) + 1; if (nueva) m.sin.push(r.x.id); m.reg.push(r.t); grabaFigus(f); recuerda(m); return { x: r.x, nueva }; }
// "Me faltan" y "Repetidas", por capítulo y con los números, para pasar por WhatsApp
export function listas() { const { f } = mio(), por = (va) => libro().caps.map((q) => [q, q.l.filter(va)]).filter(([, l]) => l.length); return { faltan: por((x) => !f[x.id]), repes: por((x) => f[x.id] > 1) }; }
export const numeros = ([q, l]) => `${q.n}: ${l.map((x) => x.num).join(', ')}`;
