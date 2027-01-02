// El álbum de figuritas: las pantallas. Las cuentas están en figus.js.
import { el, poner, miles, plural, dec, papelitos, quieto, apellido } from './util.js';
import { D, C, P, primeros, balance, etapa } from './datos.js';
import { estado } from './vistas.js';
import { hoyISO, compartirBoton } from './extras.js';
import { portadaJuego } from './mesa.js';
import { perfil, graba, son, botonSonido, logro, barraXP } from './premios.js';
import { insignia } from './arte.js';
import { copaDe } from './trofeos.js';
import { placa } from './compartir.js';
import { CARA_BAJA, CARA_MUY_BAJA, CARAS } from './caras.js';
import { SITIO_WEB } from './enlaces.js';
import { libroAbierto, abreTapa } from './libro.js';
import { pieDe, principal } from './posiciones.js';
import { ANUNCIANTES, grande as avisoGrande } from './anuncios.js';
import { suceso } from './visitas.js';
import { libro, mio, memoria, recuerda, abrir, pegar, premia, repetidas, canjear, pedir, regalar, leeRegalo, recibir, listas, numeros, CANJE, PEDIDO } from './figus.js';

const boton = (t, fn, clase = 'boton', mas = {}) => el('button', { type: 'button', class: clase, onclick: fn, ...mas }, t);
const TIPO = ['', 'Brillante', 'Dorada'], ancho = matchMedia('(min-width: 900px)');
// ---------- La figurita ----------
const foto = (x, ya) => (x.k === 'copa' ? [el('img', { src: x.src, alt: '', loading: ya ? 'eager' : 'lazy' }), copaDe(x.copa)] : el('img', { src: x.src ?? `medios/j/${x.x.id}.webp`, alt: '', loading: ya ? 'eager' : 'lazy', class: x.k === 'j' ? (CARA_MUY_BAJA.has(x.id) ? 'muy' : CARA_BAJA.has(x.id) ? 'baja' : '') : '', estilo: x.k === 'dt' && CARAS[`dt/${x.x.id}`] > 30 ? { 'object-position': `50% ${Math.min(100, Math.max(0, (CARAS[`dt/${x.x.id}`] - 30) / 0.4))}%` } : null }));
// Lo que dice cada figurita: l, el renglón debajo del nombre; c, los tres números; f, la ficha de atrás. Solo con datos de la base: lo que no está, no sale.
const fecha = (f) => f?.split('-').reverse().join('/'), hechas = new Map();
function datos(x) {
  if (hechas.has(x.id)) return hechas.get(x.id); let r;
  if (x.k === 'j') {
    const j = x.x, t = j.t, tit = D.T.filter((q) => q.titulo && j.of.some((f) => D.T[f[0]] === q && f[C.pj + 1]));
    const tercero = tit.length ? [tit.length, tit.length === 1 ? 'título' : 'títulos'] : t[C.a] ? [t[C.a], t[C.a] === 1 ? 'asistencia' : 'asistencias'] : [t[C.gan], t[C.gan] === 1 ? 'triunfo' : 'triunfos'];
    r = { l: j.puesto || j.pos || '', c: [[t[C.pj], t[C.pj] === 1 ? 'partido' : 'partidos'], j.arquero ? [t[C.vi], t[C.vi] === 1 ? 'valla inv.' : 'vallas inv.'] : [t[C.g], t[C.g] === 1 ? 'gol' : 'goles'], tercero],
      f: [['En Lanús', etapa(j)], ['Nació', [fecha(j.nac), j.lugar?.split(',')[0]].filter(Boolean).join(', ')], ['Puesto', [principal(j) || j.puesto || j.pos, pieDe(j).toLowerCase()].filter(Boolean).join(', ')], ['Títulos', tit.length > 2 ? `${tit.length}, entre ${Math.min(...tit.map((q) => q.anio))} y ${Math.max(...tit.map((q) => q.anio))}` : tit.map((q) => `${q.n.replace(/^(Torneo|Campeonato)( de)? /, '')} ${q.anio}`).join(', ')]] };
  } else if (x.k === 'dt') {
    const ps = x.x.ps.filter((p) => p.T?.oficial).sort((a, b) => (a.f < b.f ? -1 : 1)), b = balance(ps), an = [...new Set(ps.map((p) => +p.f.slice(0, 4)))], tit = D.T.filter((q) => q.titulo && ps.some((p) => p.T === q));
    r = { l: 'Técnico', c: [[b.pj, 'partidos'], [b.g, 'ganados'], [b.e, 'empatados']], f: [['Años', an[0] === an.at(-1) ? an[0] : `${an[0]} a ${an.at(-1)}`], ['Títulos', tit.length && `${tit.slice(0, 3).map((q) => `${q.n.replace(/^(Torneo|Campeonato)( de)? /, '')} ${q.anio}`).join(', ')}`]] };
  } else if (x.k === 'copa') {
    const ps = P.filter((p) => p.T === x.x), b = balance(ps), i = D.T.indexOf(x.x), gol = D.J.map((j) => [j, j.of.find((f) => f[0] === i)?.[C.g + 1] ?? 0]).sort((a, c) => c[1] - a[1])[0], dt = [...new Set(ps.map((p) => p.DT?.n).filter(Boolean))];
    r = { l: x.x.titulo === 'ascenso' ? 'Ascenso' : 'Campeón', c: b.pj ? [[b.pj, 'partidos'], [b.g, 'ganados'], [b.gf, 'goles']] : [], f: [['Técnico', dt.length < 3 && dt.join(' y ')], ['Goleador', gol?.[1] > 0 && `${gol[0].n}, ${gol[1]}`], ['Goles', b.pj > 0 && `${b.gf} a favor, ${b.gc} en contra`]] };
  } else if (x.k === 'cam') {
    const c = x.x, n = D.C.find((q) => q.id === c[0])?.ps?.filter((p) => p.T?.oficial).length ?? 0, m = c[5] && c[5] !== 'Sin marca' ? c[5] : '';
    r = { l: 'Titular', c: [], f: [['Años', c[1] === c[2] ? c[1] : `${c[1]} a ${c[2]}`], ['Marca', m], ['Partidos', n > 0 && `${miles(n)}, según el Museo`]] };
  } else { const a = +x.grande, sig = D.escudos.find((y) => y > a); r = { l: a ? `Desde ${a}` : 'El que usa hoy', c: [], f: [['Año', a || 'Actual'], ['El siguiente', sig]] }; }
  r.f = r.f.filter(([, v]) => v || v === 0); hechas.set(x.id, r); return r;
}
const escudoDe = (x) => { const a = x.k === 'j' ? x.x.anios[Math.floor(x.x.anios.length / 2)] : x.k === 'dt' ? +x.x.ps.at(-1).f.slice(0, 4) : 0, e = D.escudos.filter((y) => y <= a).at(-1) ?? D.escudos[0]; return a ? `medios/lanus/${x.k === 'j' && x.x.pl?.sit === 'plantel' ? 'actual' : e}.webp` : null; };
// op: { tapada, ya (carga la foto enseguida), toca } — toca: qué hacer al tocarla; si no, se da vuelta.
export function figurita(x, { tapada, ya, toca } = {}) {
  const q = datos(x), esc = escudoDe(x);
  const ap = x.grande ?? apellido(x.n, primeros()), nom = x.grande ? x.chica : x.n.slice(0, Math.max(0, x.n.lastIndexOf(ap))).trim() || (x.k === 'dt' ? 'Técnico' : x.x.pos);
  const c = el('button', { type: 'button', class: `ab-f k-${x.k} r-${x.r} ${x.x?.foto === 2 ? 'recorte' : ''} ${tapada ? 'tapada' : ''}`, 'aria-label': tapada ? 'Figurita boca abajo' : x.n, onclick: () => (toca ? toca(c) : vuelta()) },
    el('span', { class: 'ab-a' }, el('span', { class: 'ab-foto' }, foto(x, ya), el('img', { class: 'ab-mg', src: 'logo-chico.webp', alt: '' })), el('span', { class: 'ab-placa' }, esc && el('span', { class: 'ab-esc' }, el('img', { src: esc, alt: '', loading: ya ? 'eager' : 'lazy' })), el('small', {}, nom), el('b', { class: String(ap).length > 10 ? 'largo-n' : '' }, ap), el('span', { class: 'ab-l' }, q.c.length ? q.c.slice(0, 2).map(([n, t]) => el('span', {}, el('b', {}, miles(n)), ` ${t}`)) : q.l))),
    el('span', { class: 'ab-b' }, tapada ? el('img', { src: 'logo-chico.webp', alt: '' }) : [el('img', { class: 'ab-marca', src: 'logo-chico.webp', alt: '' }), el('b', {}, x.n), el('span', { class: `ab-datos ${q.f.reduce((s, [, v]) => s + String(v).length, 0) > 95 ? 'muchos' : ''}` }, q.f.map(([k, v]) => el('span', {}, el('small', {}, k), el('b', {}, v))))]));
  const vuelta = () => { son('toque'); c.classList.toggle('vuelta'); }; c.vuelta = vuelta;
  c.destapa = () => { if (!c.classList.contains('tapada')) return; c.classList.remove('tapada'); c.setAttribute('aria-label', x.n); son(x.r ? 'brilla' : 'da'); }; return c;
}
const manda = async (texto, b) => { try { if (navigator.share) await navigator.share({ text: texto }); else { await navigator.clipboard.writeText(texto); b.textContent = 'Copiado. Pegalo en el chat'; } return true; } catch (err) { if (err.name !== 'AbortError') b.textContent = 'No se pudo. Probá de nuevo'; return false; } };
function avisa(l) { if (!l.length) return; papelitos(); son('gana'); const d = l.filter((x) => x.dorado), s = l.filter((x) => !x.dorado && !x.sin).length, c = el('div', { class: 'ab-aviso', role: 'status' }, insignia(d.length ? 'copa' : 'sobre'), el('div', {}, el('b', {}, l.length > 1 ? `Completaste ${l.length} cosas` : `Completaste ${l[0].n}`), d.length + s ? `Ganaste ${[d.length && plural(d.length, 'sobre dorado', 'sobres dorados'), s && plural(s, 'sobre', 'sobres')].filter(Boolean).join(' y ')}.` : 'Con otra página llena ganás un sobre.')); document.querySelector('.ab-aviso')?.remove(); document.body.append(c); setTimeout(() => c.remove(), 4600); }
const mira = () => { const { f, pegada } = mio(), L = libro(), n = L.todas.filter((x) => f[x.id]).length; logro('album', { n, parte: L.todas.filter(pegada).length / L.todas.length, paginas: L.pags.filter((q) => q.l.every(pegada)).length, capitulos: L.caps.filter((q) => q.l.every(pegada)).length, brillantes: L.todas.filter((x) => x.r && f[x.id]).length, doradas: L.todas.filter((x) => x.r === 2 && f[x.id]).length }, hoyISO()); };

export function album(raiz, id) {
  const L = libro(), e = estado('album3', { v: 'album', pag: null }), caja = el('div', { class: 'juego j-album' }); let sobre = null, regalo = id ? leeRegalo(id) ?? 'roto' : null;
  const arriba = () => document.querySelector('.j-album')?.scrollIntoView({ block: 'start' }), ve = (v, pag = null) => { e.v = v; e.pag = pag; sobre = null; pintar(); };

  // ---------- Abrir un sobre ----------
  const rasga = (dorado) => { const l = abrir(dorado); if (!l) return; suceso('album-sobre', 'Abrieron un sobre'); sobre = { l, i: 0, paso: 'cerrado', dorado }; pintar(); arriba(); mira(); };
  const sobreDe = (dorado) => [el('span', { class: 'ab-tira' }), el('span', { class: 'ab-cuerpo' }, el('img', { src: 'logo-chico.webp', alt: '' }), el('b', {}, dorado ? 'Sobre dorado' : 'El álbum granate'), el('small', {}, '5 figuritas'))];
  const escena = () => {
    const c = el('div', { class: `ab-escena ${sobre.dorado ? 'dorado' : ''}` }), nuevas = sobre.l.filter(([, n]) => n).length;
    if (sobre.paso === 'cerrado') {
      let x0 = null, listo = false; const s = el('button', { type: 'button', class: 'ab-sobre', 'aria-label': 'Rasgar el sobre' }, sobreDe(sobre.dorado));
      const rompe = () => { if (listo) return; listo = true; son('sobre'); s.classList.add('roto'); setTimeout(() => { sobre.paso = 'una'; pintar(); }, quieto() ? 0 : 620); };
      s.addEventListener('pointerdown', (ev) => { x0 = ev.clientX; try { s.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } }); s.addEventListener('pointermove', (ev) => { if (x0 === null || listo) return; const k = Math.min(1, Math.abs(ev.clientX - x0) / 130); s.style.setProperty('--r', k); if (k === 1) rompe(); }); s.addEventListener('pointerup', () => { x0 = null; if (!listo) s.style.setProperty('--r', 0); }); s.addEventListener('click', rompe);
      poner(c, s, el('p', { class: 'consigna' }, 'Deslizá por el borde de arriba para rasgarlo')); return c;
    }
    if (sobre.paso === 'una') {
      const [x, nueva] = sobre.l[sobre.i], ultima = sobre.i === 4, dice = el('p', { class: 'consigna', role: 'status' }, 'Tocala para darla vuelta'), sigue = () => { if (ultima) { sobre.paso = 'todas'; if (nuevas) son('linea'); } else sobre.i++; pintar(); };
      const f = figurita(x, { tapada: true, ya: true, toca: (b) => { if (!b.classList.contains('tapada')) return sigue(); b.destapa(); c.classList.add(`sale-${x.r}`); if (x.r && nueva) papelitos(); poner(dice, el('b', { class: nueva ? 'nueva' : '' }, nueva ? 'Nueva' : 'Repetida'), x.r > 0 && `, ${TIPO[x.r].toLowerCase()}`, '. Tocá para seguir'); } });
      poner(c, el('ol', { class: 'ab-puntos', 'aria-label': `Figurita ${sobre.i + 1} de 5` }, sobre.l.map((_, i) => el('li', { class: i < sobre.i ? 'si' : i === sobre.i ? 'va' : '' }))), el('div', { class: 'ab-una' }, f), dice, boton('Ver las cinco', () => { sobre.paso = 'todas'; son('linea'); pintar(); }, 'ab-claro')); return c;
    }
    const { m } = mio(), S = perfil().sobres; poner(c, el('div', { class: 'ab-cinco' }, sobre.l.map(([x, nueva], i) => el('div', { estilo: { '--i': i } }, figurita(x, { ya: true, toca: () => { son('toque'); detalle(x, sobre.l.map(([y]) => y)); } }), el('small', { class: nueva ? 'nueva' : '' }, nueva ? 'Nueva' : 'Repetida')))),
      el('p', { class: 'consigna' }, nuevas ? `${plural(nuevas, 'nueva', 'nuevas')} para pegar. Tocá una para verla de cerca` : 'Todas repetidas: te sirven para cambiar. Tocá una para verla de cerca'),
      el('div', { class: 'acciones centrado' }, m.sin.length > 0 && boton('Ir a pegarlas', aPegar, 'boton blanco'), S === 0 && faltanAvisos().length > 0 && boton('Otro sobre por ver un aviso', mirar, 'ab-claro'), S > 0 && boton(`Abrir otro (${S})`, () => rasga(false), m.sin.length ? 'ab-claro' : 'boton blanco'), m.dor > 0 && boton(`Abrir un dorado (${m.dor})`, () => rasga(true), 'ab-claro'), boton('Volver al álbum', () => ve('album'), 'ab-claro'))); return c;
  };

  // ---------- Pegar ----------
  const aPegar = () => { const { m } = mio(), q = m.sin.map((k) => L.por.get(k).pag).sort((a, b) => a - b); if (!q.length) return ve('album'); const n = q.find((p) => p >= (e.pag ?? 0)) ?? q[0]; if (e.v === 'album' && e.pag !== null && !sobre && abiertoYa?.caja.isConnected && Math.abs(n - e.pag) > 1) return abiertoYa.ir(n); ve('album', n); arriba(); };
  const pega = (x, hueco) => { const premios = pegar([x.id]), f = figurita(x, { ya: true, toca: () => detalle(x) }); f.classList.add('recien'); hueco.replaceWith(f); son('da'); f.focus({ preventScroll: true }); avisa(premios); mira(); poner(document.querySelector('.ab-pie-p'), pieP()); document.querySelectorAll('.ab-hoja').forEach((h) => h.pone?.()); };
  const pegaTodas = () => { const { m } = mio(); avisa(pegar(m.sin)); son('linea'); mira(); pintar(); };

  // ---------- Una figurita de cerca ----------
  // entre: las que se pueden pasar de a una sin cerrar (las cinco del sobre)
  function detalle(x, entre) {
    const { f, m } = mio(), n = f[x.id] ?? 0, rep = repetidas(f), d = el('dialog', { class: 'ab-ficha', 'aria-label': x.n }), cierra = () => d.close(), dice = el('p', { class: 'chica', role: 'status' }); d.addEventListener('close', () => d.remove()); d.addEventListener('click', (ev) => { if (ev.target === d) cierra(); });
    const ficha = x.k === 'j' ? `#j/${x.id}` : x.k === 'dt' ? `#dt/${x.x.id}` : x.k === 'copa' ? `#t/${x.x.id}` : x.k === 'cam' ? '#camisetas' : null;
    const va = (k) => { son('toque'); d.addEventListener('close', () => detalle(entre[(entre.indexOf(x) + k + entre.length) % entre.length], entre), { once: true }); cierra(); }, f1 = n ? figurita(x, { ya: true, toca: (b) => { b.vuelta(); gira.textContent = b.classList.contains('vuelta') ? 'Ver el frente' : 'Darla vuelta'; } }) : null, gira = n ? boton('Darla vuelta', () => f1.click(), 'ab-claro') : null;
    poner(d, boton('Cerrar', cierra, 'ab-cierra'), n ? el('div', { class: 'ab-cerca' }, entre && boton('‹', () => va(-1), 'ab-pasa-f', { 'aria-label': 'La anterior' }), f1, entre && boton('›', () => va(1), 'ab-pasa-f', { 'aria-label': 'La siguiente' })) : el('div', { class: `ab-falta r-${x.r}` }, el('b', {}, x.num), el('span', {}, 'Te falta')), el('h2', { class: 'tit' }, x.n), el('p', { class: 'chica' }, `${x.cap.n}, número ${x.num}${TIPO[x.r] ? `. ${TIPO[x.r]}` : ''}${n > 1 ? `. Tenés ${n}` : ''}`),
      el('div', { class: 'acciones centrado' }, ficha && el('a', { class: 'boton blanco', href: ficha, onclick: cierra }, x.k === 'cam' ? 'Ver las camisetas' : 'Ver su ficha'), gira, n > 1 && boton('Regalar una repetida', (ev) => regala(x, ev.target, dice), 'ab-claro'), n > 0 && x.k === 'j' && compartirBoton('Compartir', placa('jugador', x.x), x.id), !n && boton(rep >= PEDIDO ? `Conseguirla por ${PEDIDO} repetidas` : `Con ${PEDIDO} repetidas la conseguís (tenés ${rep})`, () => { if (!pedir(x.id)) return; cierra(); son('gana'); mira(); aPegar(); }, 'boton', { disabled: rep < PEDIDO })), dice);
    document.body.append(d); d.showModal();
  }
  // El regalo sale del álbum recién cuando se arma el enlace; si no se llega a mandar, el mismo botón lo vuelve a intentar.
  async function regala(x, b, dice) { b.enlace ??= regalar(x.id); if (!b.enlace) return; b.textContent = 'Mandar el regalo'; const t = `Te regalo la figurita de ${x.n} para tu álbum granate: ${SITIO_WEB}/#album/${encodeURIComponent(b.enlace)}`; poner(dice, 'Ya la sacamos de tus repetidas. Sirve para una sola persona: mandásela por privado.'); if (await manda(t, b)) son('linea'); }

  // ---------- El libro ----------
  const pieP = () => { const { m } = mio(), q = m.sin.length, otra = q && m.sin.some((k) => { const p = L.por.get(k).pag; return p < e.pag || p > e.pag + (ancho.matches ? 1 : 0); }); return q ? [el('p', {}, `Te ${q === 1 ? 'queda una' : `quedan ${q}`} para pegar`), el('div', { class: 'acciones centrado' }, otra && boton('Ir a la próxima', aPegar), q > 1 && boton('Pegar todas juntas', pegaTodas, 'boton claro'))] : []; };
  const hoja = (q) => {
    const h = el('section', { class: `ab-hoja cap-${q.cap.c}`, 'aria-label': `Página ${q.n}`, 'data-marca': MARCA[q.cap.c] ?? `${+q.cap.c < 30 ? '20' : '19'}${q.cap.c}` }), cuenta = el('span'), barra = el('div');
    h.pone = () => { const { pegada } = mio(), n = q.l.filter(pegada).length; cuenta.textContent = n === q.l.length ? 'Completa' : `${n} de ${q.l.length}`; h.classList.toggle('llena', n === q.l.length); poner(barra, barraXP(n / q.l.length, n / q.l.length)); }; const { f, sin } = mio();
    poner(h, el('header', {}, el('div', {}, el('h2', { class: 'tit' }, q.cap.n), el('p', {}, q.cap.s)), cuenta), barra, el('div', { class: 'ab-nueve' }, q.l.map((x) => {
      if (!f[x.id]) return el('button', { type: 'button', class: `ab-hueco r-${x.r}`, 'aria-label': `Te falta ${x.n}`, onclick: () => { son('toque'); detalle(x); } }, el('b', {}, x.num), el('span', {}, x.n), el('small', {}, datos(x).l));
      if (sin.has(x.id)) { const c = el('button', { type: 'button', class: 'ab-hueco pega', 'aria-label': `Pegar a ${x.n}`, onclick: () => pega(x, c) }, el('b', {}, 'Pegar'), el('span', {}, x.n)); return c; }
      const c = figurita(x, { ya: true, toca: () => { son('toque'); detalle(x); } }); return f[x.id] > 1 ? el('div', { class: 'ab-con' }, c, el('small', {}, `x${f[x.id]}`)) : c;
    })), el('footer', {}, q.n)); h.pone(); return h;
  };
  const MARCA = { ESC: '1915', COP: 'Campeón', CAM: 'Granate', DT: 'DT', PLA: '2027', ANT: '1915' };
  const abierto = () => {
    const dos = ancho.matches; if (dos) e.pag -= e.pag % 2; const nav = el('select', { 'aria-label': 'Ir a un capítulo', onchange: (ev) => b.ir(L.caps[+ev.target.value].desde) }, L.caps.map((q, i) => el('option', { value: i }, q.n))), antes = boton('Anterior', () => b.pasa(-1), 'boton claro'), luego = boton('Siguiente', () => b.pasa(1), 'boton claro'), cuenta = el('span', { role: 'status' }), pie = el('div', { class: 'ab-pie-p' });
    // Lo que rodea al libro sigue a la página, y se bajan antes las fotos de las hojas vecinas
    const alPasar = (n) => { e.pag = n; const m = memoria(); m.ult = n; recuerda(m); nav.value = L.caps.indexOf(L.pags[n].cap); antes.disabled = n === 0; luego.disabled = n + (dos ? 2 : 1) >= L.pags.length; cuenta.textContent = `${dos && L.pags[n + 1] ? `${n + 1} y ${n + 2}` : n + 1} de ${L.pags.length}`; poner(pie, pieP()); const { f } = mio(); for (const q of [n - 2, n - 1, n + 1, n + 2, n + 3]) for (const x of L.pags[q]?.l ?? []) if (f[x.id] && x.k === 'j') new Image().src = `medios/j/${x.id}.webp`; };
    const b = libroAbierto({ dos, total: L.pags.length, pag: e.pag, hoja: (i) => hoja(L.pags[i]), alPasar, suena: son }); abiertoYa = b; alPasar(e.pag);
    return [el('div', { class: 'ab-nav' }, boton('Cerrar', () => ve('album'), 'ab-indice'), nav), b.caja, el('div', { class: 'ab-pasa' }, antes, cuenta, luego), pie];
  };
  let abiertoYa = null;

  // ---------- Un sobre por mirar un aviso ----------
  // Uno por anunciante y por día. Cuenta solo mientras se está viendo; si se cierra antes, no hay sobre.
  const SEG = 8, faltanAvisos = () => { const a = memoria().avi; return ANUNCIANTES.filter((x) => a?.d !== hoyISO() || !a.l.includes(x.id)); };
  const mirar = () => {
    const a = faltanAvisos()[0]; if (!a) return; let t = 0, ult = null, listo = false; const d = el('dialog', { class: 'ab-pub', 'aria-label': `Publicidad de ${a.n}` }), barra = el('i'), dice = el('p', { role: 'status' }, `Tu sobre, en ${SEG} segundos`), b = boton('Abrir mi sobre', () => { d.close(); rasga(false); }, 'boton blanco', { disabled: true }), x = boton('Cerrar sin sobre', () => d.close(), 'ab-claro');
    const gana = () => { listo = true; const p = perfil(); p.sobres++; graba(p); const m = memoria(), h = hoyISO(); m.avi = { d: h, l: [...(m.avi?.d === h ? m.avi.l : []), a.id] }; recuerda(m); suceso(`aviso-visto-${a.id}`, `Aviso visto entero: ${a.n}`); b.disabled = false; x.textContent = 'Guardarlo para después'; dice.textContent = 'Listo, el sobre es tuyo'; son('sobre'); b.focus(); };
    const tic = () => { if (!d.open || listo) return; const h = performance.now(); if (ult !== null && !document.hidden) t += Math.min(400, h - ult); ult = h; barra.style.transform = `scaleX(${Math.min(1, t / (SEG * 1000))})`; const q = Math.ceil(SEG - t / 1000); if (q <= 0) return gana(); const s = `Tu sobre, en ${q} ${q === 1 ? 'segundo' : 'segundos'}`; if (dice.textContent !== s) dice.textContent = s; setTimeout(tic, 100); };
    poner(d, el('small', {}, 'Publicidad'), avisoGrande(a), el('div', { class: 'ab-pub-b' }, barra), dice, el('div', { class: 'acciones centrado' }, b, x)); d.addEventListener('close', () => { d.remove(); if (!sobre) pintar(); }); document.body.append(d); d.showModal(); tic();
  };
  const tapa = () => {
    const { f, m, pegada } = mio(), n = L.todas.filter(pegada).length, S = perfil().sobres, quedan = faltanAvisos().length, pc = n === L.todas.length ? 100 : Math.min(99, Math.floor((1000 * n) / L.todas.length) / 10), llenas = L.pags.filter((q) => q.l.every(pegada)).length;
    // El mostrador: el sobre en grande, listo para tocar. Si no quedan, cómo conseguir más.
    const dorado = m.dor > 0, hay = dorado || S > 0, tocar = () => rasga(dorado);
    const mostrador = el('section', { class: `ab-mostrador ${dorado ? 'dorado' : ''} ${hay ? '' : 'sin'}`, 'aria-label': 'Tus sobres' },
      el('button', { type: 'button', class: 'ab-pila', disabled: !hay, 'aria-label': dorado ? 'Abrir un sobre dorado' : 'Abrir un sobre', onclick: tocar }, Array.from({ length: Math.min(2, Math.max(0, S + m.dor - 1)) }, () => el('span', { class: 'ab-sobre detras', 'aria-hidden': 'true' }, el('span', { class: 'ab-cuerpo' }))), el('span', { class: 'ab-sobre' }, sobreDe(dorado))),
      el('div', { class: 'ab-most-t' }, el('h2', { class: 'tit' }, hay ? `Tenés ${[dorado && plural(m.dor, 'sobre dorado', 'sobres dorados'), S > 0 && plural(S, 'sobre', 'sobres')].filter(Boolean).join(' y ')}` : 'No te quedan sobres'), el('p', {}, dorado ? 'El dorado trae siempre una brillante o una dorada.' : hay ? 'Cinco figuritas en cada uno.' : 'Cada juego del día te da uno.'),
        el('div', { class: 'acciones' }, hay ? boton(dorado ? 'Abrir el dorado' : 'Abrir un sobre', tocar, 'boton oro-b') : el('a', { href: '#juegos', class: 'boton oro-b' }, 'Jugar por un sobre'), dorado && S > 0 && boton('Abrir uno común', () => rasga(false), 'ab-claro')),
        quedan > 0 && el('button', { type: 'button', class: 'ab-gratis', onclick: mirar }, el('span', { class: 'ab-gratis-l', 'aria-hidden': 'true' }, faltanAvisos().map((a) => el('img', { src: `av-${a.id}.webp`, alt: '', estilo: { background: a.c } }))), el('span', {}, el('b', {}, quedan === 1 ? 'Un sobre más, gratis' : `${quedan} sobres más, gratis`), 'Mirás un aviso de ocho segundos y es tuyo'))));
    return [mostrador, el('div', { class: 'ab-mesa' },
      el('div', { class: 'ab-cerrado' }, el('button', { type: 'button', class: 'ab-tapa', onclick: async (ev) => { const b = ev.currentTarget; if (b.disabled) return; b.disabled = true; son('pagina'); const u = Math.min(m.ult, L.pags.length - 1); await abreTapa(b, hoja(L.pags[u])); if (!caja.isConnected || e.v !== 'album' || sobre) return; ve('album', u); arriba(); } }, el('span', { class: 'ab-orla', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(() => el('i'))), el('img', { src: 'medios/lanus/actual.webp', alt: '' }), el('b', {}, 'Álbum', el('br'), 'granate'), el('span', { class: 'ab-lema' }, 'Jugadores, técnicos, camisetas y copas'), el('span', { class: 'ab-pc' }, `${dec(pc < 10 ? pc : Math.floor(pc), pc > 0 && pc < 10 ? 1 : 0)}%`), el('span', {}, `${miles(n)} de ${miles(L.todas.length)} pegadas`), el('span', { class: 'ab-abrir' }, 'Abrir el álbum'))),
      el('div', { class: 'ab-lado' },
        m.sin.length > 0 && el('div', { class: 'ab-tarea' }, el('p', {}, el('b', {}, m.sin.length), m.sin.length === 1 ? 'figurita para pegar' : 'figuritas para pegar'), boton('Ir a pegar', aPegar)),
        el('p', { class: 'chica' }, `Cada juego del día te da un sobre. Cada dos páginas llenas, otro. Un capítulo o una colección completa, un sobre dorado.${llenas ? ` Ya llenaste ${plural(llenas, 'página', 'páginas')}.` : ''}`),
        n > 0 && compartirBoton('Compartir mi álbum', placa('figuritas', { pc: `${dec(pc < 10 ? pc : Math.floor(pc), pc < 10 ? 1 : 0)}%`, sub: `${miles(n)} de ${miles(L.todas.length)} figuritas`, l: L.todas.filter((x) => pegada(x) && x.k === 'j').sort((a, b) => b.r - a.r || b.x.t[C.pj] - a.x.t[C.pj]).slice(0, 9) }), 'mi-album-granate', {}))),
      el('ul', { class: 'ab-clases' }, ['Comunes', 'Brillantes', 'Doradas'].map((t, r) => { const l = L.todas.filter((x) => x.r === r); return el('li', { class: `r-${r}` }, el('i', { class: 'ab-a' }), el('span', {}, el('b', {}, t), el('small', {}, `${miles(l.filter(pegada).length)} de ${miles(l.length)}`))); })),
      el('ol', { class: 'ab-caps' }, L.caps.map((q) => { const t = q.l.filter(pegada).length, p = q.l.filter((x) => f[x.id] && !pegada(x)).length, v = q.l.filter((x) => pegada(x)).slice(-3); return el('li', {}, el('button', { type: 'button', class: t === q.l.length ? 'llena' : '', onclick: () => { son('toque'); ve('album', q.desde); arriba(); } }, el('span', { class: `ab-tres k-${q.l[0].k}`, 'aria-hidden': 'true' }, [0, 1, 2].map((i) => (v[i]?.k === 'copa' ? el('span', {}, copaDe(v[i].copa)) : v[i] ? el('img', { src: v[i].k === 'j' ? `medios/j/${v[i].id}-m.webp` : v[i].src, alt: '', loading: 'lazy' }) : el('i')))), el('span', {}, el('b', {}, q.n), el('small', {}, t === q.l.length ? 'Completo' : `${t} de ${q.l.length}`, p > 0 && `, ${p} para pegar`), barraXP(t / q.l.length, t / q.l.length)))); }))];
  };
  const colecciones = () => { const { pegada, m } = mio(); return [el('p', {}, 'Juntá a todos los de una colección y ganás un sobre dorado, que trae siempre una brillante o una dorada.'), el('ul', { class: 'ab-cols' }, L.cols.map((q) => { const t = q.l.filter(pegada).length, lleno = t === q.l.length; return el('li', {}, el('details', { class: lleno ? 'llena' : '' }, el('summary', {}, el('span', {}, el('b', { class: 'tit' }, q.n), el('small', {}, q.s)), el('span', { class: 'ab-cta' }, lleno ? 'Completa' : `${t} de ${q.l.length}`), barraXP(t / q.l.length, t / q.l.length)), el('div', { class: 'ab-nueve' }, q.l.map((x) => (pegada(x) ? figurita(x, { toca: () => detalle(x) }) : el('button', { type: 'button', class: `ab-hueco r-${x.r} ${m.sin.includes(x.id) ? 'pega' : ''}`, onclick: () => (m.sin.includes(x.id) ? aPegar() : detalle(x)) }, el('b', {}, m.sin.includes(x.id) ? 'Pegar' : x.num), el('span', {}, x.n))))))); }))]; };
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
