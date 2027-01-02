// Lo que pasa ahora: el partido de Lanús minuto a minuto y los resultados de la fecha. Los junta la tarea en vivo (app-automatico/.github/vivo.mjs).
// Durante los partidos hay una lectura nueva cada 30 segundos, con un nombre distinto cada vez para que llegue al instante.
import { el, poner, mini, imagen, escudoLanus } from './util.js';
import { D, P, falta, aPartido } from './datos.js';
import { enFila, fechaDe, horaDe } from './sumar.js';
import { cuadroVideo } from './extras.js';

const SITIO = 'https://raw.githubusercontent.com/MomentoGranate/momentogranate.github.io/vivo/', TURNO = 30e3, GUARDA = 'mg-terminados';
const X = { al: 0, rapido: 0, liga: {}, p: null }, avisan = new Set(); let listo = false, firma = '', terminados = null, visto = 0;
const bajar = async (que) => { const r = await fetch(SITIO + que, { signal: AbortSignal.timeout(8000) }); return r.ok ? r.json() : null; };

// f se llama cada vez que cambia algo, mientras el elemento siga en la pantalla.
export const alCambiar = (nodo, f) => { const q = () => { if (!nodo.isConnected) avisan.delete(q); else f(); }; setTimeout(() => avisan.add(q), 0); return nodo; };
const avisar = () => { for (const q of [...avisan]) q(); };
function recibir(j) {
  if (!j || j.al <= X.al) return; const nuevo = JSON.stringify([j.liga, j.p]);
  X.al = j.al; X.rapido = j.rapido; X.liga = { ...X.liga, ...j.liga }; X.p = j.p; listo = true; if ('px' in j) guardarPx(j.px);
  if (j.p?.fase === 'fin') guardarFin([j.p]);
  if (nuevo !== firma) { firma = nuevo; avisar(); }
}
// El próximo partido, desde siete días antes: { cuando, hora: 1 si está confirmada, rival, club, arb, ult, once }. Queda guardado para que el inicio abra ya completo.
const PX = 'mg-proximo'; let px = null, alProximo = () => {}, hechoPx = '';
try { px = JSON.parse(localStorage.getItem(PX)); } catch { /* sin permiso */ }
function guardarPx(x) { if (JSON.stringify(x) === JSON.stringify(px)) return; px = x; try { localStorage.setItem(PX, JSON.stringify(x)); } catch { /* sin permiso para guardar */ } if (D) { const antes = JSON.stringify(D.fixture); alFixture(); if (JSON.stringify(D.fixture) !== antes || x) alProximo(); } }
const llana = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').trim();
const suRival = (x) => (x.club ? D.c27.find((c) => c[0] === x.club)?.[2] ?? null : D.R.find((r) => llana(r.n) === llana(x.rival))?? null);
// Pone en el fixture el día, la hora y el árbitro que llegaron. Si ya están cargados en la base, manda la base.
export function alFixture() {
  if (!px || !D || Date.parse(px.cuando) < Date.now() - 864e5) return; const r = suRival(px), f = fechaDe(px), nom = px.copa || `Torneo ${+f.slice(5, 7) < 7 ? 'Apertura' : 'Clausura'}`; if (r === null) return;
  const x = D.fixture.find((y) => y[1] === nom && y[3] === r && (!y[0] || Math.abs(Date.parse(y[0]) - Date.parse(f)) < 7 * 864e5)), a = px.arb ? D.A.findIndex((y) => llana(y.n) === llana(px.arb)) : -1;
  if (!x) { if (px.hora && px.liga !== 85) D.fixture.push([f, nom, INSTANCIA[px.ronda] ?? '', r, D.R[r].n, px.neutral ? 'N' : px.lo ? 'L' : 'V', 'OK', horaDe(px), a < 0 ? null : a]); return; }
  if (px.hora && !x[7]) { x[0] = f; x[7] = horaDe(px); x[6] = 'OK'; } if (a >= 0 && (x[8] === null || x[8] === undefined || x[8] < 0)) x[8] = a;
}
const INSTANCIA = { 'round-of-64': '32avos de Final', 'round-of-32': '16avos de Final', 'round-of-16': 'Octavos de Final', 'quarter-finals': 'Cuartos de Final', quarterfinals: 'Cuartos de Final', 'semi-finals': 'Semifinal', semifinals: 'Semifinal', final: 'Final', 'group-stage': 'Fase de grupos' };
export const elProximo = (R) => (px && R && suRival(px) === D.R.indexOf(R) && Date.parse(px.cuando) > Date.now() - 864e5 ? px : null);

// Los partidos de Lanús terminados que todavía no están en la base. Quedan en el dispositivo, así también se ven sin señal.
export const losTerminados = () => { if (!terminados) try { terminados = JSON.parse(localStorage.getItem(GUARDA)) ?? []; } catch { terminados = []; } return terminados; };
let alTerminar = () => {};
function guardarFin(l) {
  const antes = JSON.stringify(losTerminados()); terminados = [...terminados.filter((x) => !l.some((y) => y.id === x.id)), ...l].sort((a, b) => a.cuando.localeCompare(b.cuando)).slice(-12); if (JSON.stringify(terminados) === antes) return;
  try { localStorage.setItem(GUARDA, JSON.stringify(terminados)); } catch { /* sin permiso para guardar */ } alTerminar();
}
async function buscar() {
  if (document.hidden || !navigator.onLine) return;
  try {
    if (X.rapido) { const n = Math.floor(Date.now() / TURNO); for (const k of [n, n - 1, n - 2]) { const j = await bajar(`v/${k}.json`); if (j) { recibir(j); return; } } }
    if (Date.now() - visto < 6e4) return; visto = Date.now(); recibir(await bajar('vivo.json'));
  } catch { /* sin señal: queda lo último */ } finally { if (!listo) { listo = true; avisar(); } }
}
// La lectura de cada turno está lista a los 10 segundos: se pide a los 14, con un poco de azar para no pedir todos juntos.
export function arrancarVivo(f, g) {
  alTerminar = f; alProximo = g; buscar(); bajar('partidos.json').then((l) => l?.length && guardarFin(l)).catch(() => {});
  const otra = () => { const t = 14e3 + Math.random() * 6e3, resto = TURNO - (Date.now() % TURNO) + t; setTimeout(() => { if (X.rapido || Date.now() - visto > 29e4) buscar(); otra(); }, resto); }; otra();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - X.al > 4e4) buscar(); });
}
export const yaMiro = () => listo;
// Para la tabla: [goles local, goles visitante, 1 si terminó, minuto, período]
export const deLiga = (t, a, b) => X.liga[`${t}|${a}|${b}`] ?? null;

// ---------- El partido de Lanús ----------
// El minuto corre solo entre una lectura y otra.
export function minuto(v) {
  if (v.fase === 'fin') return v.pen ? 'Final por penales' : 'Final'; if (v.fase === 'parado') return 'Suspendido'; if (v.fase === 'antes') return Date.parse(v.cuando) > Date.now() ? `Empieza a las ${horaDe(v)}` : 'Por empezar';
  if (/HT/.test(v.per)) return 'Entretiempo'; if (/PEN/.test(v.per)) return 'Penales';
  const [de, ha] = { '1T': [0, 45], '2T': [45, 90] }[v.per] ?? [null], m = de !== null && v.t0 ? de + Math.floor((Date.now() - Date.parse(v.t0)) / 6e4) + 1 : v.min; if (de !== null && m > ha) return m - ha < 20 ? `${ha}+${m - ha}'` : `${v.min ?? ha}'`; return m ? `${m}'` : 'En juego';
}
let hecho = null, deX = null, deD = null;
// El partido como lo usa el resto de la app. null si no hay, o si ya está en la base.
export function enVivo() {
  if (!X.p || !D || falta) return null; if (deX === X.p && deD === D) return hecho; deX = X.p; deD = D; hecho = null; const v = X.p;
  const d = { ...D, plantel: D.plantel.map((p) => ({ ...p })) }, h = enFila(d, v); if (!h || P.some((p) => p.id === h.fila[0])) return null;
  const sin = (x) => (typeof x === 'number' && x >= D.J.length ? d.jugadores[x].n : x), f = h.fila; f[21] = f[21].map((a) => [sin(a[0]), ...a.slice(1, 8), ...(typeof sin(a[8]) === 'number' ? [a[8]] : [])]); f[22] = f[22].map((g) => g.map((x, i) => (i === 2 || i === 5 ? sin(x) : x))); f[23] = f[23].map((c) => c.map((x, i) => (i === 1 ? sin(x) : x)));
  const p = aPartido(f, P.length); if (!p.T) { const [n, anio] = d.torneos[h.T]; p.T = { i: -1, id: '', n, anio, oficial: true, cat: 'Oficial', ps: [] }; }
  p.anio = +fechaDe(v).slice(0, 4); p.vivo = v; D.ej[p.id] = Object.fromEntries(Object.entries(h.ej).filter(([i]) => +i < D.J.length)); D.rivalesVivo = { ...D.rivalesVivo, [p.id]: losDeEllos(v) }; return (hecho = p);
}
// El rival: [dorsal, nombre, titular, puntaje, entró, salió]
export const losDeEllos = (v) => (v.eq[1]?.j ?? []).map(([id, n, dor, tit]) => [dor, n, tit, v.num[id]?.[1] ?? null, v.cambios.find((c) => c[0] === 1 && c[2] === id)?.[1] ?? null, v.cambios.find((c) => c[0] === 1 && c[4] === id)?.[1] ?? null]);

const bando = (R, n, clase) => el('div', { class: 'bando' }, R ? (R.foto ? imagen(R, 'esc-g') : mini(R)) : escudoLanus('esc-g'), el('b', { class: 'tit' }, n, clase));
const ultimo = (v) => { const g = v.goles.at(-1); return g ? `${g[4] === 2 ? 'En contra de ' : 'Gol de '}${g[3] || (g[0] ? v.rival : 'Lanús')}, ${g[1]}'` : ''; };
// Recién terminado: ya está entre los partidos, pero el inicio lo sigue mostrando unas horas.
const elDeRecien = () => { const v = X.p, p = v?.fase === 'fin' && P.find((x) => x.f === fechaDe(v) && x.T.oficial); return p ? { ...p, vivo: v } : null; };
// El marcador grande del inicio. Se pone al día solo; cuando el partido no está en juego devuelve null.
export function marcadorVivo() {
  const caja = el('div', { class: 'en-vivo-caja' }), pintar = () => {
    const p = enVivo() ?? elDeRecien(), v = p?.vivo; if (!v || (v.fase === 'antes' && !v.conf)) { caja.hidden = true; poner(caja); return; } caja.hidden = false; const L = bando(null, 'Lanús'), V = bando(p.R, p.R.n), vi = p.cond === 'V', m = v.gl === null || v.fase === 'antes' ? 'vs' : vi ? `${v.gr}-${v.gl}` : `${v.gl}-${v.gr}`;
    poner(caja, el('a', { class: 'en-vivo', href: `#p/${p.id}` }, el('div', { class: 'cruza' }, vi ? V : L, el('span', { class: 'entre' }, el('b', {}, m), reloj(v), v.pen && el('small', {}, `Penales: ${vi ? `${v.pen[1]}-${v.pen[0]}` : `${v.pen[0]}-${v.pen[1]}`}`)), vi ? L : V), el('p', {}, ultimo(v) || `${p.T.n}, ${p.inst}`), el('span', { class: 'ver' }, v.fase === 'antes' ? 'Ver la formación' : 'Goles, formación y estadísticas')));
  };
  pintar(); return alCambiar(caja, pintar);
}
// El minuto, que avanza aunque no llegue nada nuevo.
export const reloj = (v) => { const n = el('span', { class: `minuto-v ${v.fase}` }, minuto(v)); const t = setInterval(() => { if (!n.isConnected) return clearInterval(t); const x = minuto(v); if (n.textContent !== x) n.textContent = x; }, 5000); return n; };
// La transmisión de Momento Granate en YouTube. La encuentra la tarea en vivo: X.p.tv es [id del video, 1 si está al aire].
// En el inicio (sin p) sale solo al aire; en la ficha del partido, también cuando quedó grabada.
export function laTransmision(p) {
  const caja = el('div', { class: 'tv', hidden: true }); let esta = '';
  const ver = () => {
    const v = X.p, [id, aire] = v?.tv ?? [], va = id && (aire || (p && v.fase === 'fin')) && (!p || p.f === fechaDe(v)), firma = va ? id + aire : ''; if (firma === esta || (caja.querySelector('iframe') && esta.startsWith(id ?? ' '))) return; esta = firma; caja.hidden = !va; caja.classList.remove('mirando'); if (!va) return poner(caja);
    const t = aire ? 'La transmisión de Momento Granate, en vivo' : 'La transmisión de Momento Granate', marco = el('div', { class: 'pantalla' });
    poner(marco, el('button', { type: 'button', 'aria-label': `Ver ${t}`, onclick: () => { poner(marco, cuadroVideo(id, t)); caja.classList.add('mirando'); } }, el('img', { src: `https://i.ytimg.com/vi/${id}/hqdefault${aire ? '_live' : ''}.jpg`, alt: '', onerror: (e) => e.target.remove() }), el('span', { class: 'play' })));
    poner(caja, marco, el('p', {}, el('b', {}, aire ? 'Mirá la transmisión en vivo' : 'Mirá la transmisión completa'), el('a', { href: `https://www.youtube.com/watch?v=${id}`, target: '_blank', rel: 'noopener noreferrer' }, aire ? 'Comentar en YouTube' : 'Abrir en YouTube')));
  };
  ver(); return alCambiar(caja, ver);
}
// Los otros partidos de la fecha que se están jugando.
export function enJuego() { const c27 = new Map((D.c27 ?? []).map((c) => [c[0], c])); return Object.entries(X.liga).filter(([, x]) => !x[2]).map(([k, x]) => { const [, a, b] = k.split('|'); return { a: c27.get(a), b: c27.get(b), x }; }).filter((y) => y.a && y.b && y.a[0] !== 'lanus' && y.b[0] !== 'lanus'); }
export const minutoLiga = (x) => (x[2] ? 'Final' : /HT/.test(x[4]) ? 'Entretiempo' : x[3] ? `${Math.min(x[3], 90)}'` : 'En juego');
