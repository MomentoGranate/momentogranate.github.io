// Lo que se gana jugando: experiencia, niveles, logros, sobres de figuritas y el sonido. Todo queda en el dispositivo.
import { el, poner, quieto } from './util.js';
import { insignia } from './arte.js';

const K = 'mg-perfil';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio: no pasa nada */ } };
const NUEVO = { xp: 0, sobres: 3, logros: {}, j: {}, libres: 0, dia: '', hechos: [], son: true };
export const perfil = () => { const p = { ...NUEVO, ...leer(K, {}) }; p.logros = { ...p.logros }; p.j = { ...p.j }; p.hechos = [...p.hechos]; return p; };
export const graba = (p) => guardar(K, p);
export const figus = () => leer('mg-album', {});
export const grabaFigus = (f) => guardar('mg-album', f);

// ---------- Niveles ----------
export const NIVELES = [['Pibe del barrio', 0], ['Inferiores', 200], ['Reserva', 600], ['Debutante', 1300], ['Titular', 2600], ['Referente', 4600], ['Capitán', 7600], ['Ídolo', 12000], ['Leyenda granate', 19000]];
export function nivelDe(xp) { let i = 0; while (i < NIVELES.length - 1 && xp >= NIVELES[i + 1][1]) i++; const a = NIVELES[i][1], b = NIVELES[i + 1]?.[1] ?? null; return { i, n: NIVELES[i][0], a, b, parte: b ? (xp - a) / (b - a) : 1, falta: b ? b - xp : 0 }; }

// ---------- Logros ----------
// [clave, nombre, qué hay que hacer, dibujo, condición]. x: { k: juego, libre, bien, d: detalles de esa partida, racha }; p: el perfil ya sumado.
const en = (k, f) => (x, p) => x.k === k && f(x.d ?? {}, x, p);
const POR_DIA = 12; // los de HOY en app/mesa.js
export const LOGROS = [
  ['debut', 'El debut', 'Terminá tu primera partida', 'pelota', (x, p) => Object.keys(p.j).length > 0],
  ['doble', 'Doble turno', 'Jugá cinco de los del día en una jornada', 'reloj', (x, p) => p.hechos.length >= 5],
  ['jornada', 'Jornada completa', 'Terminá todos los juegos de un día', 'sol', (x, p) => p.hechos.length >= POR_DIA],
  ['semana', 'Abonado', 'Siete días seguidos con un mismo juego', 'calendario', (x) => !x.libre && x.racha >= 7],
  ['mes', 'Socio vitalicio', 'Treinta días seguidos con un mismo juego', 'calendario', (x) => !x.libre && x.racha >= 30],
  ['cien', 'Cien partidas', 'Terminá cien partidas', 'marca', (x, p) => Object.values(p.j).reduce((s, y) => s + y.n, 0) >= 100],
  ['grilla', 'Nueve de nueve', 'Completá La grilla', 'grilla', en('grilla', (d) => d.bien === 9)],
  ['rara', 'Memoria de elefante', 'Sumá 90 o más en tres casilleros de una grilla', 'lupa', en('grilla', (d) => d.raros >= 3)],
  ['mas10', 'De racha', 'Diez aciertos en Más o menos', 'flecha', en('masomenos', (d) => d.i >= 10)],
  ['mas20', 'Imparable', 'Veinte aciertos en Más o menos', 'fuego', en('masomenos', (d) => d.i >= 20)],
  ['conex', 'Telepatía', 'Resolvé Conexiones sin errores ni pistas', 'red', en('conexiones', (d, x) => x.bien && !d.mal && !d.pi)],
  ['once', 'De memoria', 'Completá El once incompleto', 'camiseta', en('oncetapado', (d) => d.ok === 11)],
  ['oncep', 'Lo vi en la cancha', 'Completá el once sin pistas ni errores', 'ojo', en('oncetapado', (d) => d.ok === 11 && !d.pis && !d.mal)],
  ['quien', 'Detective', 'Sacá los tres jugadores de ¿Quién soy?', 'lupa', en('quiensoy', (d) => d.sacados === 3)],
  ['quienb', 'Con dos clubes me alcanza', 'Adiviná a uno sin dar vuelta ninguna tarjeta', 'rayo', en('quiensoy', (d) => d.perfecto)],
  ['bingo', 'Bingo', 'Llená el cartón antes que la máquina', 'bolilla', en('bingo', (d, x) => x.bien)],
  ['bingol', 'Sin errores', 'Hacé bingo sin equivocarte', 'estrella', en('bingo', (d, x) => x.bien && !d.mal)],
  ['triv', 'Diez de diez', 'Acertá las diez de la trivia', 'corona', en('trivia', (d) => d.ok === 10 && d.tot === 10)],
  ['trivs', 'Sobreviviente', 'Quince seguidas en Supervivencia', 'escudo', en('trivia', (d) => d.nv === 'super' && d.ok >= 15)],
  ['trivr', 'Contra el reloj', 'Quince aciertos en un minuto', 'reloj', en('trivia', (d) => d.nv === 'reloj' && d.ok >= 15)],
  ['adiv', 'A la segunda', 'Adiviná el jugador en dos intentos o menos', 'rayo', en('desafio', (d, x) => x.bien && d.n <= 2)],
  ['armalo', 'Campeón de América', 'Ganá la Libertadores en Armá tu Lanús', 'copa', en('armalo', (d, x) => x.bien)],
  ['siete', 'Siete de siete', 'Ganá todos los partidos de Armá tu Lanús', 'corona', en('armalo', (d) => d.g === 7)],
  ['carrera', 'Misión cumplida', 'Cumplí el objetivo de Tu carrera granate', 'camino', en('micarrera', (d, x) => x.bien)],
  ['tateti', 'Tres en línea', 'Terminá una grilla de a dos', 'dos', en('grilla', (d) => d.dos)],
  ['impos', 'Entre amigos', 'Jugá cinco rondas de El impostor', 'mascara', en('impostor', (d) => d.rondas >= 5)],
  ['quim', 'Se conocen de memoria', 'Armá un once ideal con 80 de química', 'red', en('once', (d) => d.quim >= 80)],
  ['cadena', 'El camino más corto', 'Resolvé La cadena con los eslabones justos', 'camino', en('cadena', (d) => d.justo)],
  ['ataja', 'El dueño del arco', 'Atajá tres penales en una tanda', 'escudo', en('tanda', (d) => d.at >= 3)],
  ['tandal', 'No falló nadie', 'Ganá el cruce del día en la Copa Argentina convirtiendo todos', 'pelota', en('tanda', (d) => d.limpio)],
  ['tandac', 'Campeón desde los doce pasos', 'Ganá la Copa Argentina por penales', 'copa', en('tanda', (d) => d.copa)],
  ['figu', 'Coleccionista', 'Llegá a 100 figuritas distintas', 'album', en('album', (d) => d.n >= 100)],
  ['figum', 'Medio álbum', 'Pegá la mitad del álbum', 'album', en('album', (d) => d.parte >= 0.5)],
  ['pagina', 'Página llena', 'Completá una página del álbum', 'estrella', en('album', (d) => d.paginas >= 1)],
  ['capit', 'Capítulo cerrado', 'Completá un capítulo entero del álbum', 'album', en('album', (d) => d.capitulos >= 1)],
  ['dorada', 'Oro granate', 'Que te toque una figurita dorada', 'copa', en('album', (d) => d.doradas >= 1)],
  ['lleno', 'Álbum lleno', 'Pegá todas las figuritas', 'estrella', en('album', (d) => d.parte === 1)],
  ['brilla', 'Brillante', 'Que te toquen cinco figuritas brillantes', 'sol', en('album', (d) => d.brillantes >= 5)],
];
function revisar(p, x) { const l = LOGROS.filter(([k, , , , f]) => !p.logros[k] && f(x, p)); for (const [k] of l) { p.logros[k] = x.hoy; p.xp += 50; } return l.map((q) => q[0]); }

// Una partida terminada. Devuelve lo que se ganó, para mostrarlo en el final.
export function premiar(x) {
  const p = perfil(), antes = p.xp, sob = p.sobres; if (p.dia !== x.hoy) { p.dia = x.hoy; p.hechos = []; }
  const pts = Math.max(0, Math.min(1, x.pts ?? (x.bien ? 1 : 0.35))), j = { n: 0, g: 0, m: 0, ...p.j[x.k] };
  j.n++; if (x.bien) j.g++; const rec = x.marca > j.m; if (rec) j.m = x.marca; p.j[x.k] = j;
  p.xp += x.libre ? Math.round(5 + 15 * pts) : Math.round(20 + 50 * pts + (x.bien ? 20 : 0));
  if (x.libre) { if (++p.libres % 3 === 0) p.sobres++; } else if (!p.hechos.includes(x.k)) { p.hechos.push(x.k); p.sobres += p.hechos.length === POR_DIA ? 3 : 1; }
  const lo = revisar(p, x), sube = nivelDe(p.xp).i > nivelDe(antes).i; if (sube) p.sobres += 2; graba(p);
  return { antes, xp: p.xp, sobres: p.sobres - sob, logros: lo, sube, rec: rec && j.n > 1 };
}
// Para lo que no es una partida (el álbum, el once ideal, el impostor): solo mira los logros.
export function logro(k, d, hoy) { const p = perfil(), antes = p.xp, l = revisar(p, { k, d, hoy, libre: true }); if (!l.length) return; if (nivelDe(p.xp).i > nivelDe(antes).i) p.sobres += 2; graba(p); anunciar(l); }

// ---------- Avisos de logros ----------
const cola = []; let mostrando = false;
export function anunciar(claves) { cola.push(...claves); if (!mostrando) siguiente(); }
function siguiente() {
  const k = cola.shift(); if (!k) { mostrando = false; return; } mostrando = true; const [, n, t, dib] = LOGROS.find((x) => x[0] === k);
  const c = el('div', { class: 'aviso-logro', role: 'status' }, el('span', { class: 'medalla' }, insignia(dib)), el('div', {}, el('small', {}, 'Logro nuevo'), el('b', {}, n), el('span', {}, t))); document.body.append(c); son('logro');
  setTimeout(() => c.classList.add('sale-l'), 3000); setTimeout(() => { c.remove(); siguiente(); }, 3350);
}

// ---------- Sonido: notas cortas hechas en el momento, sin archivos ----------
let ctx, prendido = null;
export const conSonido = () => (prendido ??= perfil().son);
const NOTAS = { // [frecuencia, cuándo, cuánto dura, forma, volumen]
  golpe: [[130, 0, 0.09, 'sine', 0.6], [75, 0.01, 0.12, 'triangle', 0.5]], toque: [[520, 0, 0.05, 'triangle', 0.25]], bien: [[660, 0, 0.09, 'triangle', 0.4], [990, 0.08, 0.16, 'triangle', 0.4]], mal: [[210, 0, 0.14, 'sawtooth', 0.16], [150, 0.11, 0.22, 'sawtooth', 0.16]], tic: [[1100, 0, 0.03, 'square', 0.07]], gira: [[300, 0, 0.04, 'square', 0.08]], da: [[420, 0, 0.05, 'triangle', 0.3], [640, 0.05, 0.08, 'triangle', 0.3]],
  linea: [[660, 0, 0.1, 'triangle', 0.4], [830, 0.09, 0.1, 'triangle', 0.4], [990, 0.18, 0.1, 'triangle', 0.4], [1320, 0.27, 0.24, 'triangle', 0.4]], gana: [[523, 0, 0.14, 'triangle', 0.45], [659, 0.13, 0.14, 'triangle', 0.45], [784, 0.26, 0.14, 'triangle', 0.45], [1047, 0.39, 0.42, 'triangle', 0.5], [784, 0.39, 0.42, 'sine', 0.3]], pierde: [[392, 0, 0.18, 'triangle', 0.35], [330, 0.17, 0.18, 'triangle', 0.35], [262, 0.34, 0.4, 'triangle', 0.35]], logro: [[880, 0, 0.09, 'sine', 0.35], [1175, 0.09, 0.09, 'sine', 0.35], [1760, 0.18, 0.3, 'sine', 0.3]], pagina: [[240, 0, 0.05, 'triangle', 0.1], [340, 0.05, 0.06, 'triangle', 0.1], [190, 0.13, 0.08, 'sine', 0.16]], sobre: [[180, 0, 0.09, 'sawtooth', 0.12], [260, 0.06, 0.09, 'sawtooth', 0.12], [520, 0.16, 0.2, 'triangle', 0.35]], brilla: [[1318, 0, 0.1, 'sine', 0.3], [1568, 0.08, 0.1, 'sine', 0.3], [2093, 0.16, 0.34, 'sine', 0.3]],
};
const TEMBLOR = { bien: 14, mal: [30, 40, 30], linea: [12, 40, 24], gana: [20, 50, 20, 50, 50], brilla: 25 };
export function son(n) {
  if (!conSonido()) return; try { if (TEMBLOR[n]) navigator.vibrate?.(TEMBLOR[n]); } catch { /* el navegador no deja */ }
  try { ctx ??= new (window.AudioContext ?? window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); const t = ctx.currentTime;
    for (const [f, d, l, forma, v] of NOTAS[n] ?? []) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = forma; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(v * 0.32, t + d + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d + l); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + l + 0.03); } } catch { /* sin sonido: se juega igual */ }
}
export function botonSonido() {
  const b = el('button', { type: 'button', class: 'bot-ico', onclick: () => { prendido = !conSonido(); const p = perfil(); p.son = prendido; graba(p); pinta(); son('bien'); } }), pinta = () => { b.setAttribute('aria-label', conSonido() ? 'Apagar el sonido' : 'Prender el sonido'); b.setAttribute('aria-pressed', String(conSonido())); poner(b, insignia(conSonido() ? 'sonido' : 'mudo')); }; pinta(); return b;
}

// ---------- Piezas para mostrar ----------
export const barraXP = (de, a) => { const i = el('i'), va = (n) => { i.style.transform = `scaleX(${Math.max(0.015, n)})`; }; va(quieto() ? a : de); if (de !== a && !quieto()) setTimeout(() => va(a), 350); return el('div', { class: 'barra-xp' }, i); };
export const medallas = (claves) => el('ul', { class: 'medallas' }, LOGROS.map(([k, n, t, dib]) => { const si = claves[k]; return el('li', { class: si ? 'ganada' : '' }, el('span', { class: 'medalla' }, insignia(dib)), el('b', {}, n), el('span', {}, t)); }));
// Un número que sube solo hasta su valor.
export function subir(nodo, hasta, ms = 700) { if (quieto() || hasta < 2) { nodo.textContent = hasta.toLocaleString('es-AR'); return; } const t0 = performance.now(), paso = (t) => { const k = Math.min(1, (t - t0) / ms); nodo.textContent = Math.round(hasta * (1 - (1 - k) ** 3)).toLocaleString('es-AR'); if (k < 1 && nodo.isConnected) requestAnimationFrame(paso); }; nodo.textContent = '0'; requestAnimationFrame(paso); }
export const sacudir = (n) => { if (!n) return; n.classList.remove('sacude'); void n.offsetWidth; n.classList.add('sacude'); };
