// Los partidos de Armá tu Lanús: se juegan de a un tiempo, con relato minuto a minuto y una decisión en el entretiempo.
import { el, poner, mini, escudoLanus, quieto } from './util.js';
import { D } from './datos.js';
import { tirar, uno, porId, corto, leer, guardar } from './mesa.js';

const RIVALES = [[/^(Metropolitanos|Zulia|Blooming|Always Ready|Aragua|Caracas)$/, 68], [/^(Danubio|Universitario|The Strongest|Olmedo|Everton|Bolivar|Melgar)$/, 72], [/^(Libertad|Emelec|Cerro Porteño|Deportivo Cali|Barcelona|Universidad de Chile)$/, 75], [/^(Olimpia|Nacional|San Lorenzo|Liga de Quito|Independiente del Valle|Chivas de Guadalajara)$/, 78], [/^(Vasco Da Gama|Atlético Mineiro|Corinthians|Vélez Sarsfield|Estudiantes \(La Plata\))$/, 80], [/^(River Plate|Fluminense|Gremio|Cruzeiro|San Pablo)$/, 83], [/^(Flamengo|Palmeiras|Boca Juniors|Santos)$/, 86]];
export const FASES = ['Fecha 1', 'Fecha 2', 'Fecha 3', 'Octavos', 'Cuartos', 'Semifinal', 'Final'];
// Lo que se elige en el entretiempo: cuánto cambia el gol propio y el ajeno en el segundo tiempo.
export const PLANES = [['Salir a buscarlo', 1.35, 1.35, 'Más gol para los dos lados'], ['Seguir igual', 1, 1, 'No se toca nada'], ['Cuidar el resultado', 0.6, 0.66, 'Pasa menos cerca de los dos arcos']];
const goles = (e, lam) => { let k = 0, p = Math.exp(-lam), s = p; const u = tirar(e); while (u > s && k < 8) { k++; p *= lam / k; s += p; } return k; };
export const fuerzas = (once) => { const w = (f) => { let s = 0, n = 0; for (const x of once) { const p = f(x.k); s += x.f * p; n += p; } return s / n; }; return { atq: w((k) => ({ 9: 3, 8: 2.2, 6: 1.8, 5: 0.6, 1: 0.4, 3: 0.4 })[k] ?? 0), def: w((k) => ({ 0: 2.6, 2: 2, 1: 1.3, 3: 1.3, 5: 1.4, 6: 0.3 })[k] ?? 0) }; };
const elegido = (e, once, peso) => { const w = once.map(peso); let u = tirar(e) * w.reduce((a, b) => a + b, 0); return (once[w.findIndex((x) => (u -= x) <= 0)] ?? once.at(-1)).id; };
const ataca = (e, once) => elegido(e, once, (x) => ({ 9: 5, 8: 3, 6: 2.4, 5: 0.9, 1: 0.5, 3: 0.5, 2: 0.7 }[x.k] ?? 0) * (0.35 + x.g * 3));

// p: { r: rival, f: su fuerza, gl, gr, a: goles de Lanús [minuto, id], h: hechos [minuto, qué, id], paso, pen, pk }. paso: 1 primer tiempo jugado, 2 terminado.
function tiempo(e, once, p, plan) {
  const { atq, def } = fuerzas(once), dos = p.paso === 1, parte = dos ? 0.54 : 0.46, [, x, y] = PLANES[plan], desde = dos ? 46 : 1, dura = dos ? 48 : 45, min = () => desde + Math.floor(tirar(e) * dura);
  const la = 1.5 * Math.exp((atq - p.f - 2) / 17) * parte * x, lb = 1.2 * Math.exp((p.f + 2 - def) / 17) * parte * y, h = [], arq = once[0].id;
  const gl = goles(e, la), gr = goles(e, lb);
  for (let i = 0; i < gl; i++) h.push([min(), 'gol', ataca(e, once)]);
  for (let i = 0; i < gr; i++) h.push([min(), 'en contra', '']);
  for (let i = goles(e, la * 2.2); i > 0; i--) h.push([min(), uno(e, ['palo', 'afuera', 'tapada', 'tapada']), ataca(e, once)]);
  for (let i = goles(e, lb * 2.2); i > 0; i--) h.push([min(), uno(e, ['atajada', 'atajada', 'susto']), arq]);
  if (tirar(e) < 0.6) h.push([min(), 'amarilla', elegido(e, once, (q) => ({ 2: 3, 5: 3, 1: 2, 3: 2 }[q.k] ?? 0.6))]);
  h.sort((a, b) => a[0] - b[0]); p.gl += gl; p.gr += gr; p.h.push(...h); p.a.push(...h.filter((q) => q[1] === 'gol').map((q) => [q[0], q[2]])); p.paso = dos ? 2 : 1;
}
export const gano = (p) => (p.pen ? p.pen[0] > p.pen[1] : p.gl > p.gr);
export function empezar(e, once) { const i = e.r.length, [re, f] = RIVALES[i], R = uno(e, D.R.filter((x) => x.foto && re.test(x.n))), p = { r: R.id, f, gl: 0, gr: 0, a: [], h: [], paso: 0 }; e.r.push(p); tiempo(e, once, p, 1); return p; }
export function completar(e, once, plan = 1) {
  const p = e.r.at(-1); p.plan = plan; tiempo(e, once, p, plan);
  if (e.r.length > 3 && p.gl === p.gr) { // penales: el arquero propio ayuda
    const A = (once[0].f - 76) / 180, pat = [...once].sort((a, b) => b.k - a.k).map((x) => x.id); p.pk = []; let x = 0, y = 0;
    for (let k = 0; ; k++) { const a = tirar(e) < 0.76, b = tirar(e) < 0.76 - A, rest = 4 - k; x += a; p.pk.push([1, a ? 1 : 0, pat[k % 11]]); if (k < 5 && (x - y > rest + 1 || y - x > rest)) break; y += b; p.pk.push([0, b ? 1 : 0]); if (k < 4 ? Math.abs(x - y) > rest : x !== y) break; if (k > 14) { p.pk.push([1, 1, pat[0]], [0, 0]); x++; break; } }
    p.pen = [x, y];
  }
  return p;
}
export const terminado = (e) => { const r = e.r, t = r.length; if (!t || r.at(-1).paso === 1) return false; if (t < 3) return false; if (t === 3) return r.reduce((s, p) => s + (p.gl > p.gr ? 3 : p.gl === p.gr ? 1 : 0), 0) < 4; return t === 7 || !gano(r.at(-1)); };
export function jugarTodo(e, once) { if (e.r.at(-1)?.paso === 1) completar(e, once); while (!terminado(e)) { empezar(e, once); completar(e, once); } }

// ---------- El relato ----------
const DICE = { gol: ['¡Gol de Lanús! {n}, a la red.', '¡Golazo de {n}!', '¡Gol! La empujó {n}.', '¡{n} de cabeza! Gol granate.'], 'en contra': ['Gol de {r}. Hay que remontar.', 'Lo hizo {r}. Silencio en la popular.', 'Gol de {r}, en una contra.'], palo: ['¡En el palo! Casi lo grita {n}.', 'El travesaño le dijo que no a {n}.'], afuera: ['{n} la tiró por arriba.', 'Se fue cerca el remate de {n}.'], tapada: ['Le sacaron el gol a {n}.', 'Remató {n} y voló el arquero.'], atajada: ['¡Qué atajada de {n}!', '{n} la mandó al córner.', 'Mano a mano, y ganó {n}.'], susto: ['{r} la tiró afuera. Nos salvamos.', 'Pegó en el palo de {n}. Suspiro largo.'], amarilla: ['Amarilla para {n}.'] };
const frase = ([min, k, id], r) => { const l = DICE[k]; return l[(min * 7 + (id || r).length) % l.length].replace('{n}', id ? corto(porId(id)) : '').replace('{r}', r); };
export const minuto = (m) => (m > 90 ? `90+${m - 90}'` : `${m}'`);
const VELOZ = [['Normal', 120], ['Rápido', 45]];

// caja: dónde se dibuja. p: el partido. sigue: qué hacer al terminar. Todo lo jugado ya está guardado: si se recarga, el tiempo empieza de nuevo y da lo mismo.
export function enVivo(caja, { e, p, once, lugares, i, guarda, sigue }) {
  const R = D.R.find((x) => x.id === p.r); let vel = leer('mg-armalo-vel', 0), reloj = null, ahora = p.visto === 1 ? 45 : 0, pausa = 0;
  const num = el('b', { class: 'tanteo-v' }, '0-0'), tiempoT = el('span', { class: 'reloj-v' }, "0'"), barra = el('i', {}), relato = el('ol', { class: 'relato', 'aria-live': 'polite' }), mandos = el('div', { class: 'acciones centrado' }), grito = el('div', { class: 'grito', 'aria-hidden': 'true' }), pelota = el('i', { class: 'pelota-v' });
  const caras = lugares.map((l, k) => el('span', { class: 'jug-v', estilo: { left: `${4 + (100 - l.y) * 0.64}%`, top: `${8 + l.x * 0.84}%` } }, mini(porId(once[k].id))));
  const campo = el('div', { class: 'campo-v', 'aria-hidden': 'true' }, el('span', { class: 'arco-r' }, mini(R)), caras, pelota, grito), mueve = (x, y) => { pelota.style.setProperty('--x', x); pelota.style.setProperty('--y', y); };
  poner(caja, el('div', { class: 'vivo-c' }, el('div', { class: 'marcador-v' }, el('small', {}, FASES[i]), el('div', {}, el('span', {}, escudoLanus('esc-c'), 'Lanús'), num, el('span', {}, mini(R), R.n)), tiempoT, el('div', { class: 'linea-v' }, barra)), campo, mandos, relato));
  mueve(50, 50);
  const cuenta = (hasta) => { const v = p.h.filter((x) => x[0] <= hasta); num.textContent = `${v.filter((x) => x[1] === 'gol').length}-${v.filter((x) => x[1] === 'en contra').length}`; };
  const renglon = (h) => relato.prepend(el('li', { class: `h-${h[1].replace(' ', '-')}` }, el('b', {}, minuto(h[0])), el('span', {}, frase(h, R.n))));
  const pone = (hasta) => { ahora = hasta; tiempoT.textContent = hasta === 45 ? 'Entretiempo' : hasta >= 93 ? 'Final' : minuto(hasta); barra.style.transform = `scaleX(${Math.min(1, hasta / 93)})`; cuenta(hasta); };
  const pasa = (h) => {
    renglon(h); const nuestro = !['en contra', 'atajada', 'susto'].includes(h[1]) && h[1] !== 'amarilla'; if (h[1] !== 'amarilla') mueve(nuestro ? 96 : 4, 50 + ((h[0] * 13) % 17) - 8);
    const c = h[2] && caras[once.findIndex((x) => x.id === h[2])]; if (c) { c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); }
    if (h[1] === 'gol' || h[1] === 'en contra') { pausa = h[1] === 'gol' ? 14 : 8; grito.className = `grito va ${h[1] === 'gol' ? 'si' : 'no'}`; poner(grito, h[1] === 'gol' ? '¡Gol!' : `Gol de ${R.n}`); num.classList.remove('late'); void num.offsetWidth; num.classList.add('late'); } else pausa = 5;
  };
  const corre = (hasta, listo) => {
    const frenar = () => { clearInterval(reloj); reloj = null; }, arranca = () => { frenar(); reloj = setInterval(() => { if (!campo.isConnected) return frenar(); if (pausa > 0) { pausa--; if (!pausa) grito.className = 'grito'; return; } if (ahora >= hasta) { frenar(); pone(hasta); return listo(); } const m = ahora + 1; pone(m === 45 && hasta !== 45 ? 46 : m); if (m % 3 === 0) mueve(20 + Math.random() * 62, 14 + Math.random() * 72); for (const h of p.h) if (h[0] === m) pasa(h); }, VELOZ[vel][1]); };
    const botones = () => poner(mandos, el('button', { type: 'button', class: 'boton claro', onclick: () => { vel = 1 - vel; guardar('mg-armalo-vel', vel); botones(); arranca(); } }, vel ? 'Velocidad normal' : 'Más rápido'), el('button', { type: 'button', class: 'boton claro', onclick: () => { frenar(); grito.className = 'grito'; for (const h of p.h) if (h[0] > ahora && h[0] <= hasta) renglon(h); pone(hasta); listo(); } }, 'Ir al final del tiempo'));
    if (quieto()) { for (const h of p.h) if (h[0] > ahora && h[0] <= hasta) renglon(h); pone(hasta); return listo(); }
    botones(); arranca();
  };
  const cierre = () => { p.visto = 3; guarda(); const g = gano(p); poner(mandos, el('p', { class: `veredicto ${g ? 'si' : p.gl === p.gr && !p.pen ? '' : 'no'}` }, p.pen ? `${g ? 'Pasás' : 'Afuera'} por penales, ${p.pen[0]}-${p.pen[1]}` : g ? '¡Ganaste!' : p.gl === p.gr ? 'Empate' : 'Derrota'), el('button', { type: 'button', class: 'boton', onclick: sigue }, 'Seguir')); mueve(50, 50); };
  const penales = () => { // de a uno
    const fila = (yo) => el('div', { class: 'tiros-v' }, yo ? escudoLanus('esc-c') : mini(R)), a = fila(true), b = fila(false), dice = el('p', { class: 'dicho', role: 'status' }, 'Definición por penales'); let k = 0; tiempoT.textContent = 'Penales';
    const uno1 = () => { const [yo, si, id] = p.pk[k++]; (yo ? a : b).append(el('i', { class: si ? 'si' : 'no' }, si ? '✓' : '✕')); poner(dice, yo ? `${corto(porId(id))}: ${si ? 'adentro' : 'lo erró'}` : si ? `${R.n} lo metió` : `¡Lo atajó ${corto(porId(once[0].id))}!`); };
    const todos = () => { while (k < p.pk.length) uno1(); cierre(); };
    poner(mandos, el('div', { class: 'tanda-v' }, a, b, dice), el('button', { type: 'button', class: 'boton claro', onclick: () => { clearInterval(reloj); todos(); } }, 'Ver el final')); const t = mandos.firstChild;
    const fin = () => { cierre(); mandos.prepend(t); };
    if (quieto()) { while (k < p.pk.length) uno1(); return fin(); }
    reloj = setInterval(() => { if (!t.isConnected) return clearInterval(reloj); if (k >= p.pk.length) { clearInterval(reloj); return fin(); } uno1(); }, 900);
  };
  const segundo = () => corre(93, () => (p.pk ? penales() : cierre()));
  const descanso = () => { p.visto = 1; guarda(); poner(mandos, el('p', { class: 'consigna' }, 'Entretiempo. ¿Cómo salís?'), el('div', { class: 'planes' }, PLANES.map(([t, , , s], k) => el('button', { type: 'button', onclick: () => { completar(e, once, k); p.visto = 2; guarda(); segundo(); } }, el('b', {}, t), el('span', {}, s))))); };
  if (p.visto >= 1) { for (const h of p.h) if (h[0] <= 45) renglon(h); pone(45); if (p.paso === 1) descanso(); else { ahora = 45; segundo(); } } else corre(45, descanso);
}
