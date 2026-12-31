// El álbum de figuritas: se abren sobres que se ganan jugando, se pegan en sus páginas y las repetidas se canjean.
import { el, poner, miles, plural, dec, papelitos, quieto, lista, mezclar } from './util.js';
import { D, C, etapa } from './datos.js';
import { enlace, mas, estado } from './vistas.js';
import { hoyISO, cifrasDe } from './extras.js';
import { portadaJuego } from './mesa.js';
import { perfil, graba, figus, grabaFigus, son, botonSonido, logro, barraXP } from './premios.js';
import { insignia } from './arte.js';

export const todas = () => D.J.filter((j) => j.foto && j.t[C.pj]).sort((a, b) => a.id.localeCompare(b.id));
const campeones = (t) => (j) => j.of.some((f) => D.T[f[0]] === t && f[C.pj + 1]);
let bri, deBri; // brillantes: los que marcaron época
export const esBrillante = (j) => { if (deBri !== D) { deBri = D; const T = D.T.filter((t) => t.titulo === 'principal'); bri = new Set(D.J.filter((x) => x.t[C.pj] >= 200 || x.t[C.g] >= 45 || (x.t[C.pj] >= 110 && T.some((t) => campeones(t)(x))))); } return bri.has(j); };
export function paginas() {
  const l = todas(), T = D.T.filter((t) => t.titulo === 'principal').sort((a, b) => b.anio - a.anio), dec = (a, b) => (j) => j.anios.at(-1) >= a && j.anios.at(-1) <= b;
  return [['plantel', 'Plantel actual', (j) => j.pl?.sit === 'plantel'], ['brillantes', 'Las brillantes', esBrillante], ...T.map((t) => [t.id, `${t.n} ${t.anio}`, campeones(t)]), ['d20', 'De 2015 para acá', dec(2015, 2100)], ['d05', 'De 2005 a 2014', dec(2005, 2014)], ['d95', 'De 1995 a 2004', dec(1995, 2004)], ['d80', 'De 1980 a 1994', dec(1980, 1994)], ['antes', 'Los de antes', dec(0, 1979)]].map(([k, n, va]) => ({ k, n, l: l.filter(va).sort((a, b) => b.t[C.pj] - a.t[C.pj]) })).filter((p) => p.l.length);
}
// Cinco figuritas distintas por sobre. Las brillantes salen tres veces menos. La primera, tres de cada cinco veces, es una que falta: así el álbum se puede terminar.
export function abrir(tengo = {}, azar = Math.random) { const l = todas(), falta = l.filter((j) => !tengo[j.id]), r = falta.length && azar() < 0.6 ? [falta[Math.floor(azar() * falta.length)]] : []; while (r.length < 5) { const j = l[Math.floor(azar() * l.length)]; if (r.includes(j) || (esBrillante(j) && azar() > 0.35)) continue; r.push(j); } return r; }
const REPES = 8;
export const repetidas = (f) => Object.values(f).reduce((s, n) => s + n - 1, 0);
export function canjear(f) { let q = REPES; for (const k of Object.keys(f).sort((a, b) => f[b] - f[a])) while (q && f[k] > 1) { f[k]--; q--; } return q === 0; }

const figu = (j, { nueva, veces, tapada } = {}) => {
  const c = el('button', { type: 'button', class: `figu ${j.foto === 2 ? 'recorte' : ''} ${esBrillante(j) ? 'brillante' : ''} ${tapada ? 'tapada-f' : ''}`, 'aria-label': tapada ? 'Figurita boca abajo' : `Figurita de ${j.n}`, onclick: () => { if (c.classList.contains('tapada-f')) return c.destapa(); son('toque'); c.classList.toggle('vuelta'); } },
    el('span', { class: 'cara-a' }, el('img', { src: `medios/j/${j.id}.webp`, alt: '', loading: tapada ? 'eager' : 'lazy' }), j.pl?.num && el('i', {}, j.pl.num), el('b', { class: 'tit' }, j.n)), el('span', { class: 'cara-b' }, tapada ? el('img', { src: 'logo.png', alt: '', class: 'lomo' }) : [el('b', { class: 'tit' }, j.n), el('small', {}, [j.puesto || j.pos, etapa(j)].filter(Boolean).join(', ')), cifrasDe(j).map(([n, t]) => el('span', {}, el('b', {}, miles(n)), t))]));
  const s = el('div', { class: 'sobre' }, c, veces > 1 && el('small', { class: 'veces' }, `x${veces}`), nueva !== undefined && el('small', { class: `es-n ${nueva ? 'nueva' : ''}` }, nueva ? 'Nueva' : 'Repetida'));
  c.destapa = () => { if (!c.classList.contains('tapada-f')) return; c.classList.remove('tapada-f'); c.setAttribute('aria-label', `Figurita de ${j.n}`); s.classList.add('vista-f'); son(esBrillante(j) ? 'brilla' : nueva ? 'bien' : 'da'); c.alDestapar?.(); }; return s;
};
export function album(raiz) {
  const e = estado('album2', { pag: null, modo: 'mio', g: 'plantel', n: 24 }), caja = el('div', { class: 'juego j-album' }), P = paginas(), T = todas(); let sobre = null;
  const guardaL = (f) => { const n = Object.keys(f).filter((id) => T.some((j) => j.id === id)).length; logro('album', { n, parte: n / T.length, paginas: P.filter((p) => p.l.every((j) => f[j.id])).length, brillantes: P.find((p) => p.k === 'brillantes').l.filter((j) => f[j.id]).length }, hoyISO()); };
  const rasgar = () => { const p = perfil(); if (p.sobres < 1) return; const f = figus(), l = mezclar(abrir(f)).map((j) => { const nueva = !f[j.id]; f[j.id] = (f[j.id] ?? 0) + 1; return [j, nueva]; }); p.sobres--; graba(p); grabaFigus(f); sobre = { l, faltan: 5 }; son('sobre'); pintar(); guardaL(f); };
  const mesaS = () => { // el sobre abierto: cinco figuritas boca abajo
    const listo = el('div', { class: 'acciones centrado' }), sobres = perfil().sobres, l = sobre.l.map(([j, nueva], i) => { const s = figu(j, { nueva, tapada: true }), c = s.firstChild; s.style.setProperty('--i', i); c.alDestapar = () => { if (--sobre.faltan === 0) botones(); }; return s; });
    const botones = () => { const n = sobre.l.filter((x) => x[1]).length; if (sobre.l.some(([j, nu]) => nu && esBrillante(j))) papelitos(); poner(listo, el('p', { class: 'consigna' }, n ? `${plural(n, 'nueva', 'nuevas')} para el álbum` : 'Todas repetidas. Sirven para el canje'), sobres > 0 && el('button', { type: 'button', class: 'boton', onclick: rasgar }, `Abrir otro (${sobres})`), el('button', { type: 'button', class: 'boton claro', onclick: () => { sobre = null; pintar(); } }, 'Ir al álbum')); };
    poner(listo, el('p', { class: 'consigna' }, 'Tocalas para darlas vuelta'), el('button', { type: 'button', class: 'boton claro', onclick: () => l.forEach((s, i) => setTimeout(() => s.firstChild.destapa(), quieto() ? 0 : i * 170)) }, 'Dar vuelta todas'));
    return el('div', { class: 'abre-s' }, el('div', { class: 'cinco-f' }, l), listo);
  };
  const mio = () => {
    const f = figus(), tengo = T.filter((j) => f[j.id]).length, rep = repetidas(f), S = perfil().sobres, pag = P.find((p) => p.k === e.pag);
    if (pag) { const i = P.indexOf(pag), t = pag.l.filter((j) => f[j.id]).length; return [el('div', { class: 'cab-pag' }, el('button', { type: 'button', class: 'ver', onclick: () => { e.pag = null; pintar(); } }, 'Volver a las páginas'), el('h2', { class: 'tit' }, pag.n), el('p', {}, `${t} de ${pag.l.length}`), barraXP(t / pag.l.length, t / pag.l.length)), el('div', { class: 'album hoja-f' }, pag.l.map((j, k) => (f[j.id] ? figu(j, { veces: f[j.id] }) : el('div', { class: `hueco-f ${esBrillante(j) ? 'bri' : ''}` }, el('b', {}, k + 1), el('span', {}, j.n))))), el('div', { class: 'acciones centrado' }, i > 0 && el('button', { type: 'button', class: 'boton claro', onclick: () => ir(P[i - 1].k) }, 'Página anterior'), i < P.length - 1 && el('button', { type: 'button', class: 'boton', onclick: () => ir(P[i + 1].k) }, 'Página siguiente'))]; }
    return [el('div', { class: 'kiosco' }, el('button', { type: 'button', class: `sobre-g ${S ? '' : 'sin'}`, disabled: !S, onclick: rasgar, 'aria-label': S ? `Abrir un sobre. Tenés ${S}` : 'No tenés sobres' }, el('span', { class: 'solapa' }), el('img', { src: 'logo-chico.webp', alt: '' }), el('b', {}, '5 figuritas')), el('div', {}, el('p', { class: 'cuantos' }, el('b', {}, S), S === 1 ? 'sobre' : 'sobres'), S ? el('button', { type: 'button', class: 'boton', onclick: rasgar }, 'Abrir uno') : enlace('#juegos', 'Ganá sobres jugando', 'boton'), el('p', { class: 'chica' }, 'Cada juego del día te da uno. Subir de nivel, dos.'))),
      el('div', { class: 'avance-f' }, el('p', {}, el('b', {}, tengo), ` de ${T.length} figuritas, el ${dec((100 * tengo) / T.length, 0)}%`), barraXP(tengo / T.length, tengo / T.length)),
      el('div', { class: 'canje' }, insignia('cambia'), el('p', {}, el('b', {}, plural(rep, 'repetida', 'repetidas')), 'Ocho repetidas valen un sobre.'), el('button', { type: 'button', class: 'boton claro', disabled: rep < REPES, onclick: () => { const g = figus(); if (!canjear(g)) return; grabaFigus(g); const p = perfil(); p.sobres++; graba(p); son('linea'); pintar(); } }, 'Canjear')),
      el('ul', { class: 'paginas-f' }, P.map((p) => { const t = p.l.filter((j) => f[j.id]), q = t.slice(0, 3); return el('li', {}, el('button', { type: 'button', class: t.length === p.l.length ? 'llena' : '', onclick: () => ir(p.k) }, el('span', { class: 'tres-f', 'aria-hidden': 'true' }, [0, 1, 2].map((i) => (q[i] ? el('img', { src: `medios/j/${q[i].id}-m.webp`, alt: '', loading: 'lazy' }) : el('i')))), el('b', {}, p.n), el('span', {}, t.length === p.l.length ? 'Completa' : `${t.length} de ${p.l.length}`), barraXP(t.length / p.l.length, t.length / p.l.length))); }))];
  };
  const ir = (k) => { son('toque'); e.pag = k; pintar(); document.querySelector('.juego')?.scrollIntoView({ block: 'start' }); };
  const galeria = () => { const p = P.find((x) => x.k === e.g) ?? P[0]; return [lista('Página', P.map((x) => [x.k, x.n]), p.k, (v) => { e.g = v; e.n = 24; pintar(); }), el('p', { class: 'chica' }, `${plural(p.l.length, 'figurita', 'figuritas')}. Tocá una para darla vuelta.`), el('div', { class: 'album' }, p.l.slice(0, e.n).map((j) => { const s = figu(j); s.append(enlace(`#j/${j.id}`, 'Ver ficha', 'ver')); return s; })), mas(p.l.length - e.n, () => { e.n += 36; pintar(); })]; };
  const pintar = () => poner(caja, el('div', { class: 'barra-juego' }, el('div', { class: 'grupo', role: 'group', 'aria-label': 'Álbum' }, [['mio', 'Mi álbum'], ['todas', 'Ver todas']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === e.modo), onclick: () => { e.modo = k; sobre = null; pintar(); } }, t))), botonSonido()), sobre ? mesaS() : e.modo === 'mio' ? mio() : galeria());
  poner(raiz, portadaJuego('album', 'El álbum granate', `${T.length} figuritas para completar`), caja); pintar();
}
