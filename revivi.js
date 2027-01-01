// Reviví el partido: pasa un partido viejo minuto a minuto, sin contar antes cómo terminó, y va preguntando. Solo los que tienen todos los goles con su minuto.
import { el, poner, mini, dia, mezclar, azar, apellido, escudoLanus, papelitos, delDia, plural } from './util.js';
import { D, P, primeros } from './datos.js';
import { cab, sec, equipos, marcador, mas, enlace } from './vistas.js';
import { enOrden } from './momentos.js';
import { pelota } from './piezas.js';
import { escudoDe } from './portadas.js';
import { tarjetas, delPartido } from './goles.js';
import { hoyISO, compartirBoton } from './extras.js';
import { placa } from './compartir.js';
import { leer, guardar } from './mesa.js';
import { premiar, anunciar, son, botonSonido } from './premios.js';

const K = 'mg-revivi', GRANDES = new Set(['river-plate', 'boca-juniors', 'racing-club', 'independiente', 'san-lorenzo']), ape = (i) => apellido(D.J[i].n, primeros()), min = (t) => String(t).split('+').map(Number);
const sirve = (p) => p.T.oficial && p.jugado && p.f && p.gl !== null && enOrden(p) && p.ap.filter((a) => a[1] === 0 && typeof a[0] === 'number').length === 11 && (p.pl === null || tandaDe(p));
// La tanda tiro por tiro, solo si coincide con el resultado
function tandaDe(p) { const t = D.tandas[p.id]; return t && [0, 1].every((q) => t.filter((x) => x[0] === q && x[2] === 'convertido').length === (q ? p.pr : p.pl)) ? t : null; }
let de = null, grupos = null, todos = null;
function armar() {
  if (de === D) return grupos; de = D; todos = P.filter((p) => p.anio >= 1990 && sirve(p));
  const usados = new Set(), toma = (f) => { const l = todos.filter((p) => !usados.has(p) && f(p)); for (const p of l) usados.add(p); return l.reverse(); };
  grupos = [['Finales', toma((p) => /^final/i.test(p.inst) || p.id === '2007-12-02-boca-juniors')], ['Mano a mano por las copas', toma((p) => p.T.fam === 'Internacional' && /final/i.test(p.inst))], ['El clásico', toma((p) => p.R.id === 'banfield')], ['Contra los grandes', toma((p) => GRANDES.has(p.R.id) && p.goles.length > 1)]].filter((g) => g[1].length);
  return grupos;
}

// ---------- Lo que fue pasando ----------
function hechosDe(p) {
  const l = [], va = (t, k, x) => { const [m, x2 = 0] = min(t); if (m >= 1 && m <= 120) l.push({ m, x: x2, t, k, o: l.length, ...x }); };
  for (const g of enOrden(p)) va(g[1], 'gol', { q: g[0], g });
  for (const c of p.tarj) if (c[3]) va(c[3], 'tarjeta', { q: c[0], c });
  for (const [q, quien, t, r] of p.fallo) if (t) va(t, 'fallo', { q, quien, r });
  for (const a of p.ap) if (a[1] === 1 && a[3] && typeof a[0] === 'number') va(a[3], 'cambio', { q: 0, a });
  return l.sort((a, b) => a.m - b.m || a.x - b.x || a.o - b.o);
}
const nom = (x) => (typeof x === 'number' ? D.J[x].n : x || 'Sin dato');

function jugar(raiz, p, alSalir) {
  const H = hechosDe(p), fin = H.some((h) => h.m > 90) || p.ap.some((a) => a[2] > 100) ? 120 : 90, L = p.cond !== 'V', T = p.pl !== null ? tandaDe(p) : null;
  const s = { m: 0, i: 0, a: 0, b: 0, ok: 0, de: 0, paso: 260, corre: false }; let reloj = null, otra = null, pen = null;
  const marca = el('b', { class: 'rv-goles tit' }), hora = el('span', { class: 'rv-min' }), riel = el('i'), relato = el('ol', { class: 'rv-relato', 'aria-live': 'polite' }), centro = el('div', { class: 'rv-centro' }), manda = el('div', { class: 'rv-manda' });
  const pinta = () => { poner(marca, L ? `${s.a}-${s.b}` : `${s.b}-${s.a}`); hora.textContent = `${s.m}'`; riel.style.width = `${(s.m / fin) * 100}%`; };
  const suma = (...h) => relato.prepend(...h), renglon = (t, clase, dib, ...x) => suma(el('li', { class: clase }, el('span', { class: 'min' }, t), dib, el('span', {}, x)));
  const viva = () => raiz.isConnected && marca.isConnected, dentro = (ms, f) => { clearTimeout(reloj); reloj = setTimeout(() => { if (viva()) f(); }, ms); };
  const seguir = () => { s.corre = true; botonera(); dentro(s.paso, tic); }, parar = () => { s.corre = false; clearTimeout(reloj); botonera(); };
  const botonera = () => poner(manda, !otra && [el('button', { type: 'button', class: 'boton', onclick: () => { son('toque'); s.corre ? parar() : pen ? pen() : seguir(); } }, s.corre ? 'Pausa' : 'Seguir'), el('button', { type: 'button', class: 'boton claro', 'aria-pressed': String(s.paso < 200), onclick: () => { s.paso = s.paso < 200 ? 260 : 90; son('toque'); botonera(); } }, s.paso < 200 ? 'Más lento' : 'Más rápido'), botonSonido()]);
  // Frena el partido hasta que contesta. op: [texto, valor]. bueno: el valor correcto, o null si todavía no se sabe.
  const preguntar = (t, op, bueno, luego) => {
    parar(); otra = true; botonera(); let listo = false;
    poner(centro, el('div', { class: 'rv-pregunta' }, el('p', { class: 'tit' }, t), el('div', {}, op.map(([x, v]) => el('button', { type: 'button', onclick: (ev) => {
      if (listo) return; listo = true; for (const b of ev.currentTarget.parentNode.children) b.disabled = true;
      if (bueno !== null) { s.de++; const bien = v === bueno; if (bien) s.ok++; son(bien ? 'bien' : 'mal'); ev.currentTarget.className = bien ? 'bien' : 'mal'; if (!bien) ev.currentTarget.parentNode.children[op.findIndex((y) => y[1] === bueno)].className = 'bien'; } else { son('toque'); ev.currentTarget.className = 'va'; }
      dentro(bueno === null ? 500 : 1400, () => { otra = null; poner(centro); luego(v); });
    } }, x)))));
    centro.querySelector('button')?.focus({ preventScroll: true });
  };
  const grito = (q) => { poner(centro, el('div', { class: `rv-gol ${q ? 'de-ellos' : ''}` }, el('b', { class: 'tit' }, q ? `Gol de ${p.R.n}` : '¡Gol de Lanús!'))); son(q ? 'mal' : 'gana'); };
  const ocurre = (h) => { // devuelve true si frena
    if (h.k === 'gol') {
      const [q, , quien, penal, contra, asis] = h.g; if (q === 0) s.a++; else s.b++; pinta();
      const cuenta = () => renglon(`${h.t}'`, `gol ${q ? 'de-ellos' : ''}`, pelota(contra), el('b', {}, nom(quien)), `${contra ? ', en contra' : penal ? ', de penal' : ''}${asis ? `. Asistió ${nom(asis)}` : ''}. ${equipos(p)[0]} ${L ? `${s.a}-${s.b}` : `${s.b}-${s.a}`} ${equipos(p)[1]}`);
      if (q === 0 && typeof quien === 'number' && !contra) {
        const en = p.ap.filter((a) => a[1] !== 2 && typeof a[0] === 'number' && a[0] !== quien && D.pos[a[7]] !== 'Arquero' && (a[1] === 0 || (a[3] ?? 999) <= h.m) && !(a[4] && a[4] < h.m)).map((a) => a[0]);
        grito(0); otra = true; botonera(); dentro(1300, () => preguntar('¿Quién lo hizo?', mezclar([quien, ...mezclar(en).slice(0, 3)]).map((i) => [ape(i), i]), quien, () => { cuenta(); seguir(); })); return true;
      }
      cuenta(); grito(q); dentro(1700, () => { poner(centro); tic(); }); return true;
    }
    if (h.k === 'tarjeta') renglon(`${h.t}'`, 'chico', el('i', { class: h.c[2] ? 'roja' : 'amarilla', role: 'img', 'aria-label': h.c[2] ? 'Roja' : 'Amarilla' }), nom(h.c[1]), h.q ? `, de ${p.R.n}` : '');
    if (h.k === 'cambio') renglon(`${h.t}'`, 'chico', el('span', { class: 'entra', 'aria-label': 'Cambio' }, '▲'), `Entra ${nom(h.a[0])}`, typeof h.a[8] === 'number' ? ` por ${nom(h.a[8])}` : '');
    if (h.k === 'fallo') renglon(`${h.t}'`, 'chico', el('span', { class: 'fallo', 'aria-hidden': 'true' }, '×'), h.r === 'atajado' ? `Le atajan el penal a ${nom(h.quien)}` : `${nom(h.quien)} erra un penal`, h.q ? `, de ${p.R.n}` : '');
    return false;
  };
  const tic = () => {
    while (s.i < H.length && H[s.i].m <= s.m) if (ocurre(H[s.i++])) return;
    if (s.m === 45 && !s.et) { s.et = true; renglon('ET', 'pausa', null, `Entretiempo: ${equipos(p)[0]} ${L ? `${s.a}-${s.b}` : `${s.b}-${s.a}`} ${equipos(p)[1]}`); preguntar(`Entretiempo. ¿Cómo termina${fin > 90 || T ? ' a los 90' : ''}?`, [['Gana Lanús', 'G'], ['Empatan', 'E'], [`Gana ${p.R.n.replace(/ \(.*/, '')}`, 'P']], null, (v) => { s.voto = v; seguir(); }); return; }
    if (s.m === 90 && !s.nov) { s.nov = true; const r = s.a > s.b ? 'G' : s.a < s.b ? 'P' : 'E'; s.de++; if (s.voto === r) s.ok++; if (fin > 90) renglon("90'", 'pausa', null, 'Van al suplementario'); }
    if (s.m >= fin) { if (T) return penales(); return termina(); }
    s.m++; pinta(); if (s.corre) dentro(s.paso, tic);
  };
  const penales = () => {
    let k = 0, a = 0, b = 0; const f = [0, 1].map(() => el('div', { class: 'rv-tiros' })), va = el('b', { class: 'tit' }, '0-0'), dice = el('p', { role: 'status' }, 'Se define por penales.');
    poner(centro, el('div', { class: 'rv-penales' }, va, el('div', {}, el('span', {}, 'Lanús'), f[0]), el('div', {}, el('span', {}, p.R.n), f[1]), dice));
    pen = () => { s.corre = true; botonera(); dentro(1000, tiro); };
    const tiro = () => { if (k >= T.length) { pen = null; dentro(900, termina); return; } const [q, quien, r] = T[k++], gol = r === 'convertido'; if (gol) q ? b++ : a++; f[q].append(el('i', { class: gol ? 'si' : 'no', 'aria-label': gol ? 'Gol' : 'No' })); va.textContent = `${a}-${b}`; dice.textContent = `${nom(quien)}: ${gol ? 'gol' : r === 'atajado' ? 'atajado' : 'afuera'}.`; son(gol === (q === 0) ? 'bien' : 'mal'); dentro(s.paso < 200 ? 650 : 1300, tiro); };
    pen();
  };
  const termina = () => {
    clearTimeout(reloj); s.corre = false; const g = p.res === 'G', penal = p.pl !== null ? ` (${L ? `${p.pl}-${p.pr}` : `${p.pr}-${p.pl}`} en los penales)` : '', x = leer(K, {}), ya = x[p.id] !== undefined; x[p.id] = Math.max(s.ok, x[p.id] ?? 0); guardar(K, x);
    const pr = ya ? null : premiar({ k: 'revivi', libre: true, bien: s.ok === s.de, hoy: hoyISO(), pts: s.de ? s.ok / s.de : 0.5, d: { vistos: Object.keys(x).length } }); if (pr?.logros.length) setTimeout(() => anunciar(pr.logros), 900); if (g) { papelitos(); son('gana'); }
    poner(manda); poner(centro, el('div', { class: 'rv-fin' }, el('p', { class: 'vd-cursiva' }, 'Final del partido'), el('b', { class: 'tit' }, `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`), penal && el('p', {}, `Por penales, ${g ? 'para Lanús' : `para ${p.R.n}`}${penal}`), s.de > 0 && el('p', {}, `Acertaste ${s.ok} de ${s.de}.${pr ? ` Sumaste ${pr.xp - pr.antes} puntos.` : ''}`)));
    const v = delPartido(p), otros = todos.filter((y) => x[y.id] === undefined && y !== p);
    relato.before(el('div', { class: 'acciones' }, otros.length > 0 && el('button', { type: 'button', class: 'boton', onclick: () => { location.hash = `#revivi/${azar(otros.filter((y) => armar().some((z) => z[1].includes(y))).concat(otros).slice(0, 60)).id}`; } }, 'Otro partido'), compartirBoton('Compartir', placa('resultado', { R: p.R, n: p.R.n, c: p.cond, goles: [p.gl, p.gr], tema: 'Reviví el partido', lineas: [`${p.T.n}, ${dia(p.f)}`, p.pl !== null && `${g ? 'Ganó' : 'Perdió'} Lanús por penales`].filter(Boolean), p }), `revivi-${p.id}`), enlace(`#p/${p.id}`, 'La ficha del partido', 'boton claro')), ...(v.length ? [sec('Ahora, las imágenes', tarjetas(v))] : []), el('h2', { class: 'tit rv-t' }, 'Cómo fue'));
  };
  const lado = (yo) => el('div', { class: 'rv-eq' }, yo ? escudoLanus('esc-g') : escudoDe(p.R), el('span', {}, yo ? 'Lanús' : p.R.n.replace(/ \(.*/, ''))), once = p.ap.filter((a) => a[1] === 0 && typeof a[0] === 'number').map((a) => ape(a[0]));
  poner(raiz, el('div', { class: 'rv-tablero' }, el('p', { class: 'rv-que' }, [p.T.n, p.inst, dia(p.f)].filter(Boolean).join(', ')), el('div', { class: 'rv-cruce' }, lado(L), el('div', {}, marca, hora), lado(!L)), el('div', { class: 'rv-riel', 'aria-hidden': 'true' }, riel), centro, manda), relato, el('button', { type: 'button', class: 'ver', onclick: () => { clearTimeout(reloj); alSalir(); } }, 'Ver todos los partidos'));
  pinta(); poner(centro, el('p', { class: 'rv-once' }, el('b', {}, 'Los once: '), `${once.join(', ')}.`, p.DT && ` DT: ${p.DT.n}.`)); botonera(); manda.firstChild.textContent = 'Empezar'; manda.firstChild.addEventListener('click', () => poner(centro), { once: true });
}

export function revivi(raiz, id) {
  armar(); const salir = () => { location.hash = '#revivi'; };
  if (id) { const p = P.find((x) => x.id === id); if (!p || !sirve(p)) return false; todos.includes(p) || todos.push(p); jugar(raiz, p, salir); return `Reviví ${equipos(p).join(' con ')}`; }
  const x = leer(K, {}), fin = grupos[0][1], hoy = fin[delDia(fin.length, 31)], caja = el('div');
  const uno = (p) => { const v = x[p.id] !== undefined; return el('li', {}, el('a', { href: `#revivi/${p.id}`, class: 'rv-uno' }, mini(p.R), el('div', {}, el('div', { class: 'nom' }, p.R.n), el('div', { class: 'sub' }, `${/final/i.test(p.inst) ? `${p.inst}, ` : ''}${p.T.n} ${p.anio}`)), el('span', { class: v ? 'ya' : '' }, v ? marcador(p) : '?'))); };
  const bloque = ([t, l]) => { const c = el('div'); let n = 6; const ver = () => poner(c, el('ul', { class: 'lista' }, l.slice(0, n).map(uno)), mas(l.length - n, () => { n += 20; ver(); })); ver(); return sec(t, c); };
  poner(caja, el('a', { href: `#revivi/${hoy.id}`, class: 'rv-hoy' }, el('span', { class: 'vd-cursiva' }, 'El de hoy'), el('span', { class: 'rv-escs' }, escudoLanus('esc-g'), el('b', { class: 'tit' }, 'vs.'), escudoDe(hoy.R)), el('b', { class: 'tit' }, hoy.R.n), el('span', {}, `${hoy.inst}, ${hoy.T.n} ${hoy.anio}`), el('i', { class: 'boton' }, 'Revivirlo')),
    el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton claro', onclick: () => { location.hash = `#revivi/${azar(todos).id}`; } }, 'Uno al azar'), el('span', { class: 'chica' }, `${plural(Object.keys(x).length, 'partido visto', 'partidos vistos')} de ${todos.length}`)), el('div', { class: 'rv-grupos' }, grupos.map(bloque)));
  poner(raiz, cab('Reviví el partido', 'Minuto a minuto y sin saber cómo termina. Elegí uno.'), caja); return 'Reviví el partido';
}
