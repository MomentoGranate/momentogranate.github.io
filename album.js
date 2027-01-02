// El álbum de figuritas: las pantallas. Las cuentas están en figus.js.
import { el, poner, miles, plural, dec, papelitos, quieto, apellido } from './util.js';
import { C, P, primeros, balance, etapa } from './datos.js';
import { enlace, estado } from './vistas.js';
import { hoyISO, cifrasDe, compartirBoton } from './extras.js';
import { portadaJuego } from './mesa.js';
import { perfil, son, botonSonido, logro, barraXP } from './premios.js';
import { insignia } from './arte.js';
import { copaDe } from './trofeos.js';
import { placa } from './compartir.js';
import { CARA_BAJA, CARA_MUY_BAJA } from './caras.js';
import { SITIO_WEB } from './enlaces.js';
import { libro, mio, memoria, recuerda, abrir, pegar, premia, repetidas, canjear, pedir, regalar, leeRegalo, recibir, listas, numeros, CANJE, PEDIDO } from './figus.js';

const boton = (t, fn, clase = 'boton', mas = {}) => el('button', { type: 'button', class: clase, onclick: fn, ...mas }, t);
const TIPO = ['', 'Brillante', 'Dorada'], ancho = matchMedia('(min-width: 900px)');
// ---------- La figurita ----------
const foto = (x, ya) => (x.k === 'copa' ? [el('img', { src: x.src, alt: '', loading: ya ? 'eager' : 'lazy' }), copaDe(x.copa)] : el('img', { src: x.src ?? `medios/j/${x.x.id}.webp`, alt: '', loading: ya ? 'eager' : 'lazy', class: x.k === 'j' ? (CARA_MUY_BAJA.has(x.id) ? 'muy' : CARA_BAJA.has(x.id) ? 'baja' : '') : '' }));
const atras = (x) => {
  const fila = (n, t) => el('span', {}, el('b', {}, typeof n === 'number' ? miles(n) : n), t);
  if (x.k === 'j') { const j = x.x; return [el('small', {}, [j.puesto || j.pos, etapa(j)].filter(Boolean).join(', ')), cifrasDe(j).map(([n, t]) => fila(n, t))]; }
  if (x.k === 'dt') { const b = balance(x.x.ps.filter((p) => p.T.oficial)); return [el('small', {}, 'Técnico'), fila(b.pj, 'partidos'), fila(b.g, 'ganados'), fila(b.e, 'empatados'), fila(b.p, 'perdidos')]; }
  if (x.k === 'copa') { const b = balance(P.filter((p) => p.T === x.x)); return [el('small', {}, x.chica), b.pj > 0 && [fila(b.pj, 'partidos'), fila(b.g, 'ganados'), fila(b.gf, 'goles')]]; }
  return [el('small', {}, x.chica), fila(x.grande, x.k === 'esc' ? 'escudo' : 'camiseta')];
};
// op: { tapada, ya (carga la foto enseguida), toca } — toca: qué hacer al tocarla; si no, se da vuelta.
export function figurita(x, { tapada, ya, toca } = {}) {
  const ap = x.grande ?? apellido(x.n, primeros()), nom = x.grande ? x.chica : x.n.slice(0, Math.max(0, x.n.lastIndexOf(ap))).trim() || (x.k === 'dt' ? 'Técnico' : x.x.pos);
  const c = el('button', { type: 'button', class: `ab-f k-${x.k} r-${x.r} ${x.x?.foto === 2 ? 'recorte' : ''} ${tapada ? 'tapada' : ''}`, 'aria-label': tapada ? 'Figurita boca abajo' : `${x.n}, ${x.cod}`, onclick: () => (toca ? toca(c) : vuelta()) },
    el('span', { class: 'ab-a' }, el('span', { class: 'ab-foto' }, foto(x, ya)), el('i', {}, x.cod), el('span', { class: 'ab-n' }, el('small', {}, nom), el('b', {}, ap))),
    el('span', { class: 'ab-b' }, tapada ? el('img', { src: 'logo-chico.webp', alt: '' }) : [el('b', {}, x.n), atras(x)]));
  const vuelta = () => { son('toque'); c.classList.toggle('vuelta'); }; c.vuelta = vuelta;
  c.destapa = () => { if (!c.classList.contains('tapada')) return; c.classList.remove('tapada'); c.setAttribute('aria-label', `${x.n}, ${x.cod}`); son(x.r ? 'brilla' : 'da'); }; return c;
}
const manda = async (texto, b) => { try { if (navigator.share) await navigator.share({ text: texto }); else { await navigator.clipboard.writeText(texto); b.textContent = 'Copiado. Pegalo en el chat'; } return true; } catch (err) { if (err.name !== 'AbortError') b.textContent = 'No se pudo. Probá de nuevo'; return false; } };
function avisa(l) { if (!l.length) return; papelitos(); son('gana'); const d = l.filter((x) => x.dorado), c = el('div', { class: 'ab-aviso', role: 'status' }, insignia(d.length ? 'copa' : 'sobre'), el('div', {}, el('b', {}, l.length > 1 ? `Completaste ${l.length} cosas` : `Completaste ${l[0].n}`), `Ganaste ${[d.length && plural(d.length, 'sobre dorado', 'sobres dorados'), l.length - d.length && plural(l.length - d.length, 'sobre', 'sobres')].filter(Boolean).join(' y ')}.`)); document.querySelector('.ab-aviso')?.remove(); document.body.append(c); setTimeout(() => c.remove(), 4600); }
const mira = () => { const { f, pegada } = mio(), L = libro(), n = L.todas.filter((x) => f[x.id]).length; logro('album', { n, parte: L.todas.filter(pegada).length / L.todas.length, paginas: L.pags.filter((q) => q.l.every(pegada)).length, capitulos: L.caps.filter((q) => q.l.every(pegada)).length, brillantes: L.todas.filter((x) => x.r && f[x.id]).length, doradas: L.todas.filter((x) => x.r === 2 && f[x.id]).length }, hoyISO()); };

export function album(raiz, id) {
  const L = libro(), e = estado('album3', { v: 'album', pag: null, lado: '' }), caja = el('div', { class: 'juego j-album' }); let sobre = null, regalo = id ? leeRegalo(id) ?? 'roto' : null;
  const arriba = () => document.querySelector('.j-album')?.scrollIntoView({ block: 'start' }), ve = (v, pag = null) => { e.v = v; e.pag = pag; e.lado = ''; sobre = null; pintar(); };

  // ---------- Abrir un sobre ----------
  const rasga = (dorado) => { const l = abrir(dorado); if (!l) return; sobre = { l, i: 0, paso: 'cerrado', dorado }; pintar(); arriba(); mira(); };
  const escena = () => {
    const c = el('div', { class: `ab-escena ${sobre.dorado ? 'dorado' : ''}` }), nuevas = sobre.l.filter(([, n]) => n).length;
    if (sobre.paso === 'cerrado') {
      let x0 = null, listo = false; const s = el('button', { type: 'button', class: 'ab-sobre', 'aria-label': 'Rasgar el sobre' }, el('span', { class: 'ab-tira' }), el('span', { class: 'ab-cuerpo' }, el('img', { src: 'logo-chico.webp', alt: '' }), el('b', {}, sobre.dorado ? 'Sobre dorado' : 'El álbum granate'), el('small', {}, '5 figuritas')));
      const rompe = () => { if (listo) return; listo = true; son('sobre'); s.classList.add('roto'); setTimeout(() => { sobre.paso = 'una'; pintar(); }, quieto() ? 0 : 620); };
      s.addEventListener('pointerdown', (ev) => { x0 = ev.clientX; try { s.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } }); s.addEventListener('pointermove', (ev) => { if (x0 === null || listo) return; const k = Math.min(1, Math.abs(ev.clientX - x0) / 130); s.style.setProperty('--r', k); if (k === 1) rompe(); }); s.addEventListener('pointerup', () => { x0 = null; if (!listo) s.style.setProperty('--r', 0); }); s.addEventListener('click', rompe);
      poner(c, s, el('p', { class: 'consigna' }, 'Deslizá por el borde de arriba para rasgarlo')); return c;
    }
    if (sobre.paso === 'una') {
      const [x, nueva] = sobre.l[sobre.i], ultima = sobre.i === 4, dice = el('p', { class: 'consigna', role: 'status' }, 'Tocala para darla vuelta'), sigue = () => { if (ultima) { sobre.paso = 'todas'; if (nuevas) son('linea'); } else sobre.i++; pintar(); };
      const f = figurita(x, { tapada: true, ya: true, toca: (b) => { if (!b.classList.contains('tapada')) return sigue(); b.destapa(); c.classList.add(`sale-${x.r}`); if (x.r && nueva) papelitos(); poner(dice, el('b', { class: nueva ? 'nueva' : '' }, nueva ? 'Nueva' : 'Repetida'), x.r > 0 && `, ${TIPO[x.r].toLowerCase()}`, '. Tocá para seguir'); } });
      poner(c, el('ol', { class: 'ab-puntos', 'aria-label': `Figurita ${sobre.i + 1} de 5` }, sobre.l.map((_, i) => el('li', { class: i < sobre.i ? 'si' : i === sobre.i ? 'va' : '' }))), el('div', { class: 'ab-una' }, f), dice, boton('Ver las cinco', () => { sobre.paso = 'todas'; son('linea'); pintar(); }, 'ab-claro')); return c;
    }
    const { m } = mio(), S = perfil().sobres; poner(c, el('div', { class: 'ab-cinco' }, sobre.l.map(([x, nueva], i) => el('div', { estilo: { '--i': i } }, figurita(x, { ya: true }), el('small', { class: nueva ? 'nueva' : '' }, nueva ? 'Nueva' : 'Repetida')))),
      el('p', { class: 'consigna' }, nuevas ? `${plural(nuevas, 'nueva', 'nuevas')} para pegar` : 'Todas repetidas. Te sirven para cambiar'),
      el('div', { class: 'acciones centrado' }, m.sin.length > 0 && boton('Ir a pegarlas', aPegar, 'boton blanco'), S > 0 && boton(`Abrir otro (${S})`, () => rasga(false), m.sin.length ? 'ab-claro' : 'boton blanco'), m.dor > 0 && boton(`Abrir un dorado (${m.dor})`, () => rasga(true), 'ab-claro'), boton('Volver al álbum', () => ve('album'), 'ab-claro'))); return c;
  };

  // ---------- Pegar ----------
  const aPegar = () => { const { m } = mio(), q = m.sin.map((k) => L.por.get(k).pag).sort((a, b) => a - b); if (!q.length) return ve('album'); ve('album', q.find((p) => p >= (e.pag ?? 0)) ?? q[0]); arriba(); };
  const pega = (x, hueco) => { const premios = pegar([x.id]), f = figurita(x, { ya: true, toca: () => detalle(x) }); f.classList.add('recien'); hueco.replaceWith(f); son('da'); f.focus({ preventScroll: true }); avisa(premios); mira(); poner(document.querySelector('.ab-pie-p'), pieP()); document.querySelectorAll('.ab-hoja').forEach((h) => h.pone?.()); };
  const pegaTodas = () => { const { m } = mio(); avisa(pegar(m.sin)); son('linea'); mira(); pintar(); };

  // ---------- Una figurita de cerca ----------
  function detalle(x) {
    const { f, m } = mio(), n = f[x.id] ?? 0, rep = repetidas(f), d = el('dialog', { class: 'ab-ficha', 'aria-label': x.n }), cierra = () => d.close(), dice = el('p', { class: 'chica', role: 'status' }); d.addEventListener('close', () => d.remove()); d.addEventListener('click', (ev) => { if (ev.target === d) cierra(); });
    const ficha = x.k === 'j' ? `#j/${x.id}` : x.k === 'dt' ? `#dt/${x.x.id}` : x.k === 'copa' ? `#t/${x.x.id}` : x.k === 'cam' ? '#camisetas' : null;
    poner(d, boton('Cerrar', cierra, 'ab-cierra'), n ? figurita(x, { ya: true }) : el('div', { class: `ab-falta r-${x.r}` }, el('b', {}, x.cod), el('span', {}, 'Te falta')), el('h2', { class: 'tit' }, x.n), el('p', { class: 'chica' }, `${x.cod}. ${x.cap.n}${TIPO[x.r] ? `. ${TIPO[x.r]}` : ''}${n > 1 ? `. Tenés ${n}` : ''}`),
      el('div', { class: 'acciones centrado' }, n > 1 && boton('Regalar una repetida', (ev) => regala(x, ev.target, dice)), n > 0 && x.k === 'j' && compartirBoton('Compartir', placa('jugador', x.x), x.id), !n && boton(rep >= PEDIDO ? `Conseguirla por ${PEDIDO} repetidas` : `Con ${PEDIDO} repetidas la conseguís (tenés ${rep})`, () => { if (!pedir(x.id)) return; cierra(); son('gana'); mira(); aPegar(); }, 'boton', { disabled: rep < PEDIDO }), ficha && el('a', { class: 'boton claro', href: ficha, onclick: cierra }, x.k === 'cam' ? 'Ver las camisetas' : 'Ver su ficha')), dice);
    document.body.append(d); d.showModal();
  }
  // El regalo sale del álbum recién cuando se arma el enlace; si no se llega a mandar, el mismo botón lo vuelve a intentar.
  async function regala(x, b, dice) { b.enlace ??= regalar(x.id); if (!b.enlace) return; b.textContent = 'Mandar el regalo'; const t = `Te regalo la figurita de ${x.n} (${x.cod}) para tu álbum granate: ${SITIO_WEB}/#album/${encodeURIComponent(b.enlace)}`; poner(dice, 'Ya la sacamos de tus repetidas. Sirve para una sola persona: mandásela por privado.'); if (await manda(t, b)) son('linea'); }

  // ---------- El libro ----------
  const pieP = () => { const { m } = mio(), q = m.sin.length, otra = q && m.sin.some((k) => { const p = L.por.get(k).pag; return p < e.pag || p > e.pag + (ancho.matches ? 1 : 0); }); return q ? [el('p', {}, `Te ${q === 1 ? 'queda una' : `quedan ${q}`} para pegar`), el('div', { class: 'acciones centrado' }, otra && boton('Ir a la próxima', aPegar), q > 1 && boton('Pegar todas juntas', pegaTodas, 'boton claro'))] : []; };
  const hoja = (q) => {
    const h = el('section', { class: `ab-hoja cap-${q.cap.c}`, 'aria-label': `Página ${q.n}` }), cuenta = el('span'), barra = el('div');
    h.pone = () => { const { pegada } = mio(), n = q.l.filter(pegada).length; cuenta.textContent = n === q.l.length ? 'Completa' : `${n} de ${q.l.length}`; h.classList.toggle('llena', n === q.l.length); poner(barra, barraXP(n / q.l.length, n / q.l.length)); }; const { f, sin } = mio();
    poner(h, el('header', {}, el('div', {}, el('h2', { class: 'tit' }, q.cap.n), el('p', {}, q.cap.s)), cuenta), barra, el('div', { class: 'ab-nueve' }, q.l.map((x) => {
      if (!f[x.id]) return el('button', { type: 'button', class: `ab-hueco r-${x.r}`, 'aria-label': `Te falta ${x.n}, ${x.cod}`, onclick: () => { son('toque'); detalle(x); } }, el('b', {}, x.cod.split('-').pop()), el('span', {}, x.n));
      if (sin.has(x.id)) { const c = el('button', { type: 'button', class: 'ab-hueco pega', 'aria-label': `Pegar a ${x.n}`, onclick: () => pega(x, c) }, el('b', {}, 'Pegar'), el('span', {}, x.n)); return c; }
      const c = figurita(x, { toca: () => { son('toque'); detalle(x); } }); return f[x.id] > 1 ? el('div', { class: 'ab-con' }, c, el('small', {}, `x${f[x.id]}`)) : c;
    })), el('footer', {}, q.n)); h.pone(); return h;
  };
  const pasa = (d) => { const paso = ancho.matches ? 2 : 1, n = Math.max(0, Math.min(L.pags.length - 1, e.pag + d * paso)); if (n === e.pag) return; e.pag = n; e.lado = d > 0 ? 'va' : 'vuelve'; son('toque'); pintar(); };
  const abierto = () => {
    if (ancho.matches) e.pag -= e.pag % 2; const l = L.pags.slice(e.pag, e.pag + (ancho.matches ? 2 : 1)), c = el('div', { class: `ab-libro ${e.lado}`, tabindex: 0, role: 'group', 'aria-label': 'Álbum abierto. Con las flechas se pasan las páginas.' }, l.map(hoja)); const m = memoria(); m.ult = e.pag; recuerda(m); let t0 = null;
    c.addEventListener('touchstart', (ev) => { t0 = [ev.touches[0].clientX, ev.touches[0].clientY]; }, { passive: true }); c.addEventListener('touchend', (ev) => { if (!t0) return; const x = ev.changedTouches[0].clientX - t0[0], y = ev.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(x) > 55 && Math.abs(y) < Math.abs(x) * 0.6) pasa(x < 0 ? 1 : -1); }); c.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowRight') pasa(1); else if (ev.key === 'ArrowLeft') pasa(-1); });
    const sel = el('select', { 'aria-label': 'Ir a un capítulo', onchange: (ev) => { e.lado = ''; e.pag = L.caps[+ev.target.value].desde; pintar(); } }, L.caps.map((q, i) => el('option', { value: i, selected: q === l[0].cap }, q.n)));
    return [el('div', { class: 'ab-nav' }, boton('Índice', () => ve('album'), 'ab-indice'), sel), c, el('div', { class: 'ab-pasa' }, boton('Anterior', () => pasa(-1), 'boton claro', { disabled: e.pag === 0 }), el('span', {}, `${l[0].n} de ${L.pags.length}`), boton('Siguiente', () => pasa(1), 'boton claro', { disabled: e.pag + l.length >= L.pags.length })), el('div', { class: 'ab-pie-p' }, pieP())];
  };
  const tapa = () => {
    const { f, m, pegada } = mio(), n = L.todas.filter(pegada).length, S = perfil().sobres, pc = n === L.todas.length ? 100 : Math.min(99, Math.floor((1000 * n) / L.todas.length) / 10), llenas = L.pags.filter((q) => q.l.every(pegada)).length;
    return [el('div', { class: 'ab-mesa' },
      el('button', { type: 'button', class: 'ab-tapa', onclick: () => { son('toque'); ve('album', Math.min(m.ult, L.pags.length - 1)); arriba(); } }, el('img', { src: 'medios/lanus/actual.webp', alt: '' }), el('b', {}, 'Tu álbum'), el('span', { class: 'ab-pc' }, `${dec(pc < 10 ? pc : Math.floor(pc), pc > 0 && pc < 10 ? 1 : 0)}%`), el('span', {}, `${miles(n)} de ${miles(L.todas.length)} pegadas`), el('span', { class: 'ab-abrir' }, 'Abrir el álbum')),
      el('div', { class: 'ab-lado' },
        m.sin.length > 0 && el('div', { class: 'ab-tarea' }, el('p', {}, el('b', {}, m.sin.length), m.sin.length === 1 ? 'figurita para pegar' : 'figuritas para pegar'), boton('Ir a pegar', aPegar)),
        el('div', { class: 'ab-tarea' }, el('p', {}, el('b', {}, S), S === 1 ? 'sobre' : 'sobres'), S ? boton('Abrir uno', () => rasga(false)) : enlace('#juegos', 'Ganá sobres jugando', 'boton')),
        m.dor > 0 && el('div', { class: 'ab-tarea oro' }, el('p', {}, el('b', {}, m.dor), m.dor === 1 ? 'sobre dorado' : 'sobres dorados'), boton('Abrir', () => rasga(true))),
        el('p', { class: 'chica' }, `Cada juego del día te da un sobre. Cada página llena, otro. Un capítulo o una colección completa, un sobre dorado.${llenas ? ` Ya llenaste ${plural(llenas, 'página', 'páginas')}.` : ''}`),
        n > 0 && compartirBoton('Compartir mi álbum', placa('figuritas', { pc: `${dec(pc < 10 ? pc : Math.floor(pc), pc < 10 ? 1 : 0)}%`, sub: `${miles(n)} de ${miles(L.todas.length)} figuritas`, l: L.todas.filter((x) => pegada(x) && x.k === 'j').sort((a, b) => b.r - a.r || b.x.t[C.pj] - a.x.t[C.pj]).slice(0, 9) }), 'mi-album-granate', {}))),
      el('ol', { class: 'ab-caps' }, L.caps.map((q) => { const t = q.l.filter(pegada).length, p = q.l.filter((x) => f[x.id] && !pegada(x)).length, v = q.l.filter((x) => pegada(x)).slice(-3); return el('li', {}, el('button', { type: 'button', class: t === q.l.length ? 'llena' : '', onclick: () => { son('toque'); ve('album', q.desde); arriba(); } }, el('span', { class: `ab-tres k-${q.l[0].k}`, 'aria-hidden': 'true' }, [0, 1, 2].map((i) => (v[i]?.k === 'copa' ? el('span', {}, copaDe(v[i].copa)) : v[i] ? el('img', { src: v[i].k === 'j' ? `medios/j/${v[i].id}-m.webp` : v[i].src, alt: '', loading: 'lazy' }) : el('i')))), el('span', {}, el('b', {}, q.n), el('small', {}, t === q.l.length ? 'Completo' : `${t} de ${q.l.length}`, p > 0 && `, ${p} para pegar`), barraXP(t / q.l.length, t / q.l.length)))); }))];
  };
  const colecciones = () => { const { pegada, m } = mio(); return [el('p', {}, 'Juntá a todos los de una colección y ganás un sobre dorado, que trae siempre una brillante o una dorada.'), el('ul', { class: 'ab-cols' }, L.cols.map((q) => { const t = q.l.filter(pegada).length, lleno = t === q.l.length; return el('li', {}, el('details', { class: lleno ? 'llena' : '' }, el('summary', {}, el('span', {}, el('b', { class: 'tit' }, q.n), el('small', {}, q.s)), el('span', { class: 'ab-cta' }, lleno ? 'Completa' : `${t} de ${q.l.length}`), barraXP(t / q.l.length, t / q.l.length)), el('div', { class: 'ab-nueve' }, q.l.map((x) => (pegada(x) ? figurita(x, { toca: () => detalle(x) }) : el('button', { type: 'button', class: `ab-hueco r-${x.r} ${m.sin.includes(x.id) ? 'pega' : ''}`, onclick: () => (m.sin.includes(x.id) ? aPegar() : detalle(x)) }, el('b', {}, m.sin.includes(x.id) ? 'Pegar' : x.cod), el('span', {}, x.n))))))); }))]; };
  const cambiar = () => {
    const { f } = mio(), rep = repetidas(f), { faltan, repes } = listas(), reps = L.todas.filter((x) => f[x.id] > 1).sort((a, b) => b.r - a.r), txt = () => [`Mi álbum granate. ${repes.length ? 'Tengo repetidas:' : 'Todavía no tengo repetidas.'}`, ...repes.map(numeros), '', 'Me faltan:', ...faltan.map(numeros), '', `${SITIO_WEB}/#album`].join('\n');
    return [el('div', { class: 'ab-trueque' }, el('p', {}, el('b', {}, rep), rep === 1 ? 'repetida' : 'repetidas'), boton(`Cambiar ${CANJE} por un sobre`, () => { if (!canjear()) return; son('linea'); pintar(); }, 'boton', { disabled: rep < CANJE }), el('p', { class: 'chica' }, `Con ${PEDIDO} repetidas elegís una que te falte: tocá su lugar en el álbum.`)),
      el('section', { class: 'ab-amigos' }, el('h2', { class: 'tit' }, 'Cambiá con un amigo'), el('p', {}, 'Pasale tu lista, mirá cuáles le sirven y regalale las repetidas: le llega un enlace y la figurita queda en su álbum.'), boton('Pasar mi lista', (ev) => manda(txt(), ev.target))),
      reps.length > 0 && el('section', {}, el('h2', { class: 'tit' }, 'Tus repetidas'), el('p', { class: 'chica' }, 'Tocá una para regalarla.'), el('div', { class: 'ab-nueve muchas' }, reps.slice(0, 60).map((x) => el('div', { class: 'ab-con' }, figurita(x, { toca: () => detalle(x) }), el('small', {}, `x${f[x.id] - 1}`))))),
      el('details', { class: 'reglas' }, el('summary', {}, `Las ${miles(faltan.reduce((s, [, l]) => s + l.length, 0))} que me faltan`), el('ul', { class: 'ab-faltan' }, faltan.map(([q, l]) => el('li', {}, el('b', {}, q.n), numeros([q, l])))))];
  };
  const recibo = () => {
    const listo = (...x) => { regalo = null; history.replaceState(null, '', '#album'); ve(...x); };
    if (regalo === 'roto' || regalo.usado) return el('div', { class: 'ab-escena' }, el('p', { class: 'consigna' }, regalo === 'roto' ? 'Este enlace no trae ninguna figurita. Pedile a quien te lo mandó que lo copie entero.' : 'Esta figurita ya la recibiste, o la mandaste vos.'), boton('Ir a mi álbum', () => listo('album'), 'boton blanco'));
    const x = regalo.x, tengo = mio().f[x.id], f = figurita(x, { tapada: true, ya: true, toca: (b) => { if (!b.classList.contains('tapada')) return; if (!recibir(id)) return; b.destapa(); papelitos(); mira(); poner(pie, el('p', { class: 'consigna' }, tengo ? 'Ya la tenías: te queda como repetida' : `${x.n} es tuya`), el('div', { class: 'acciones centrado' }, !tengo && boton('Ir a pegarla', () => { listo('album'); aPegar(); }, 'boton blanco'), boton('Ver mi álbum', () => listo('album'), 'ab-claro'))); } }), pie = el('div', {}, el('p', { class: 'consigna' }, 'Te regalaron una figurita. Tocala para recibirla'));
    return el('div', { class: 'ab-escena' }, el('div', { class: 'ab-una' }, f), pie);
  };
  const VISTAS = { album: () => (e.pag === null ? tapa() : abierto()), colecciones, cambiar };
  const pintar = () => { if (!VISTAS[e.v]) e.v = 'album'; if (e.pag !== null && !L.pags[e.pag]) e.pag = null; poner(caja, el('div', { class: 'barra-juego' }, el('div', { class: 'grupo', role: 'group', 'aria-label': 'Álbum' }, [['album', 'Mi álbum'], ['colecciones', 'Colecciones'], ['cambiar', 'Cambiar']].map(([k, t]) => boton(t, () => { son('toque'); regalo = null; ve(k); }, '', { 'aria-pressed': String(k === e.v) }))), botonSonido()), regalo ? recibo() : sobre ? escena() : VISTAS[e.v]()); };
  const gira = () => { if (!caja.isConnected) { ancho.removeEventListener('change', gira); return; } if (e.pag !== null && !sobre) pintar(); }; ancho.addEventListener('change', gira);
  poner(raiz, portadaJuego('album', 'El álbum granate', `${miles(L.todas.length)} figuritas para pegar`), caja); pintar(); const ya = premia(); if (ya.length) { avisa(ya); pintar(); }
}
