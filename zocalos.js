// Zócalos: los datos del partido, cortos y listos para poner en pantalla. Se eligen antes (#zocalos) y se largan en vivo desde el panel (#zocalos/aire).
import { el, poner, dia, plural, lista, botones, mini, ruta, escudoLanus } from './util.js';
import { D, C, oficiales, sumar, balance, racha, RACHAS, jugadoresEn } from './datos.js';
import { cab, sec, nada, enlace, marcador, equipos, estado } from './vistas.js';
import { fixture, proximo, hitosDe, hoyISO } from './extras.js';
import { copiar, botonCopiar } from './tabla.js';
import { dibujarZocalo, enviarPng } from './compartir.js';

const GUARDA = 'mg-zocalos', MARCA = 'MG-ZOCALOS:';
const leer = () => { try { const x = JSON.parse(localStorage.getItem(GUARDA)); return Array.isArray(x) ? x : []; } catch { return []; } };
const guardar = (l) => { try { localStorage.setItem(GUARDA, JSON.stringify(l)); } catch { /* sin permiso para guardar */ } };
let serie = 0; const nuevoId = () => `${Date.now().toString(36)}${serie++}`;
const EQUIPO = [['Ángel Carmé', 'Momento Granate'], ['Edu Guarniz', 'Relatos'], ['Lucho Leiva', 'Comentarios'], ['Lucas Buceta', 'Comentarios'], ['Andrés “Marroco” Damico', 'Previa y entretiempo'], ['Astor Carballo Luchetti', 'Campo de juego']];
const GRUPOS = [['rival', 'Contra este rival'], ['llega', 'Cómo llega Lanús'], ['cerca', 'Por cumplirse'], ['jug', 'Jugadores'], ['mg', 'Nosotros']];

const gep = (b) => [plural(b.g, 'ganado', 'ganados'), plural(b.e, 'empatado', 'empatados'), plural(b.p, 'perdido', 'perdidos')].join(', ');
const foto = (x) => (x?.foto ? { src: ruta(x), tipo: x.k === 'r' ? 'escudo' : x.foto === 2 ? 'recorte' : 'foto' } : null), LANUS = { src: 'medios/lanus/actual.webp', tipo: 'escudo' };
// Cada zócalo: r (rótulo chico), x (lo principal), s (detalle) y la imagen, si tiene.
export function datosPara(x) {
  const R = x?.R, o = oficiales(), l = [], pon = (g, r, t, s, i) => l.push({ g, r, x: t, s: s ?? '', i: i ?? null });
  const act = D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null).map((p) => D.J[p.j]), deAct = new Set(act), dt = o.at(-1).DT;
  if (R) {
    const ps = R.ps.filter((p) => p.T.oficial), jugados = ps.filter((p) => p.jugado), b = balance(ps), e = foto(R);
    if (!ps.length) pon('rival', `Lanús y ${R.n}`, 'Primer partido oficial de la historia', '', e);
    else {
      pon('rival', `Historial con ${R.n}`, gep(b), `${plural(b.pj, 'partido oficial', 'partidos oficiales')}`, e);
      const loc = ps.filter((p) => p.cond === x.c), bl = balance(loc); if (loc.length && x.c !== 'N') pon('rival', `${x.c === 'L' ? 'De local' : 'De visitante'} contra ${R.n}`, gep(bl), plural(bl.pj, 'partido', 'partidos'), e);
      const u = jugados.at(-1); if (u) pon('rival', 'La última vez', `${equipos(u)[0]} ${marcador(u)} ${equipos(u)[1]}`, `${dia(u.f)}, ${u.T.n}`, e);
      for (const [n, f] of RACHAS.slice(0, 4)) { const a = racha(ps, f).actual.length, t = { 'Triunfos seguidos': `Lanús ganó los últimos ${a}`, 'Sin perder': `${a} partidos sin perder`, 'Derrotas seguidas': `Lanús perdió los últimos ${a}`, 'Sin ganar': `${a} partidos sin ganar` }[n]; if (a >= 3 && t) pon('rival', `Racha contra ${R.n}`, t, 'Partidos oficiales', e); }
      const js = jugadoresEn(ps).sort((a, z) => z.g - a.g || a.pj - z.pj), goles = (y) => `${y.j.n}: ${plural(y.g, 'gol', 'goles')}`, en = (y) => `En ${plural(y.pj, 'partido', 'partidos')}`;
      if (js[0]?.g) pon('rival', `Máximo goleador contra ${R.n}`, js.filter((y) => y.g === js[0].g).length > 1 ? `${js.filter((y) => y.g === js[0].g).map((y) => y.j.n).slice(0, 2).join(' y ')}: ${js[0].g}` : goles(js[0]), en(js[0]), foto(js[0].j));
      for (const y of js.filter((z) => z.g && deAct.has(z.j)).slice(0, 4)) pon('rival', `Le convirtió a ${R.n}`, goles(y), en(y), foto(y.j));
      const mp = js.filter((y) => deAct.has(y.j)).sort((a, z) => z.pj - a.pj)[0]; if (mp?.pj > 2) pon('rival', `El del plantel que más lo enfrentó`, `${mp.j.n}: ${plural(mp.pj, 'partido', 'partidos')}`, `Con la camiseta de Lanús, contra ${R.n}`, foto(mp.j));
      const pd = ps.filter((p) => dt && p.DT === dt); if (pd.length) pon('rival', `${dt.n} contra ${R.n}`, gep(balance(pd)), `${plural(pd.length, 'partido', 'partidos')} como técnico de Lanús`, foto(dt));
      const may = jugados.filter((p) => p.gl - p.gr > 1).sort((a, z) => z.gl - z.gr - a.gl + a.gr)[0]; if (may) pon('rival', `La mayor goleada a ${R.n}`, `${equipos(may)[0]} ${marcador(may)} ${equipos(may)[1]}`, `${dia(may.f)}, ${may.T.n}`, LANUS);
      if (x.A) { const ba = balance(x.A.ps.filter((p) => p.T.oficial)); if (ba.pj) pon('rival', `El árbitro: ${x.A.n}`, gep(ba), `Lanús en ${plural(ba.pj, 'partido', 'partidos')} con él`, null); }
    }
  }
  const anio = o.at(-1).T.anio, del = o.filter((p) => p.T.anio === anio), ba = balance(del), u5 = balance(o.slice(-5));
  pon('llega', 'Los últimos cinco de Lanús', gep(u5), `${plural(u5.gf, 'gol', 'goles')} a favor y ${u5.gc} en contra`, LANUS);
  pon('llega', `Lanús en ${anio}`, gep(ba), `${plural(ba.pj, 'partido', 'partidos')}, ${ba.gf} goles a favor y ${ba.gc} en contra`, LANUS);
  if (dt) { const bd = balance(dt.ps.filter((p) => p.T.oficial)); pon('llega', `${dt.n} en Lanús`, gep(bd), `${plural(bd.pj, 'partido', 'partidos')}, ${Math.round(bd.ef)}% de los puntos`, foto(dt)); }
  const s = (j) => sumar(j.of.filter((f) => D.T[f[0]].anio === anio)), con = act.map((j) => ({ j, s: s(j) }));
  for (const [k, u1, u2, t] of [['g', 'gol', 'goles', 'Goleador'], ['a', 'asistencia', 'asistencias', 'Más asistencias'], ['pj', 'partido', 'partidos', 'Más partidos']]) { const m = Math.max(...con.map((y) => y.s[C[k]])), q = con.filter((y) => y.s[C[k]] === m); if (m > 0 && q.length <= 2) pon('llega', `${t} del plantel en ${anio}`, `${q.map((y) => y.j.n).join(' y ')}: ${plural(m, u1, u2)}`, q.length > 1 ? 'Cada uno' : '', q.length === 1 ? foto(q[0].j) : null); }
  for (const h of hitosDe(12)) pon('cerca', h.e.k === 'dt' ? 'El técnico' : 'Cerca de una marca', h.e.n, `Le ${h.falta === 1 ? 'falta' : 'faltan'} ${h.falta} ${h.u} para ${h.t}`, foto(h.e));
  for (const { j, s: y } of con) pon('jug', [j.pl?.num && `N.° ${j.pl.num}`, j.puesto].filter(Boolean).join(', ') || 'Lanús', j.n, y[C.pj] ? `${plural(y[C.pj], 'partido', 'partidos')}${j.arquero ? ` y ${plural(y[C.vi], 'valla invicta', 'vallas invictas')}` : y[C.g] ? ` y ${plural(y[C.g], 'gol', 'goles')}` : ''} en ${anio}. ${plural(j.t[C.pj], 'partido', 'partidos')} en Lanús` : j.t[C.pj] ? `${plural(j.t[C.pj], 'partido', 'partidos')} en Lanús` : 'Todavía no debutó en Lanús', foto(j));
  for (const [n, r] of EQUIPO) pon('mg', r, n, '');
  return l;
}

const igual = (a, b) => a.r === b.r && a.x === b.x && a.s === b.s;
const tira = (z) => [z.i ? el('img', { src: z.i.src, alt: '', loading: 'lazy', class: z.i.tipo, onerror: (e) => e.target.remove() }) : null, el('span', { class: 'zoc-t' }, el('small', {}, z.r), el('b', {}, z.x), z.s && el('span', {}, z.s))];

export function zocalos(raiz, id) {
  if (id === 'aire') return aire(raiz);
  const prox = proximo(), e = estado('zocalos', { k: prox?.k ?? 0, g: 'rival' }); let l = leer(), ver = null;
  const elegir = el('div'), mia = el('div'), muestra = el('div', { class: 'muestra ajedrez zoc-muestra' }), cruce = (x) => (x.c === 'V' ? `${x.n} vs. Lanús` : `Lanús vs. ${x.n}`);
  const mostrar = async (z) => { ver = z; muestra.hidden = !z; if (z) { const c = await dibujarZocalo(z); if (ver === z) poner(muestra, c); } };
  const grabar = () => { guardar(l); pintarMia(); pintar(); };
  const pintar = () => {
    const todos = datosPara(fixture()[e.k]), v = todos.filter((z) => z.g === e.g);
    poner(elegir, botones('Tipo de dato', GRUPOS, e.g, (g) => { e.g = g; pintar(); }), v.length ? el('ul', { class: 'zocs' }, v.map((z) => { const esta = l.find((y) => igual(y, z)); return el('li', { class: esta ? 'esta' : '' }, el('button', { type: 'button', class: 'zoc', 'aria-pressed': String(!!esta), onclick: () => { if (esta) l = l.filter((y) => y !== esta); else { const { g, ...q } = z; l.push({ ...q, id: nuevoId() }); mostrar(l.at(-1)); } grabar(); } }, tira(z), el('span', { class: 'zoc-mas' }, esta ? 'Quitar' : 'Sumar'))); })) : nada('No hay datos de este tipo para este partido.'));
  };
  const mover = (i, d) => { [l[i], l[i + d]] = [l[i + d], l[i]]; grabar(); };
  const ficha = (z, i) => {
    const li = el('li'), campo = (k, t) => { const n = el('input', { type: 'text', class: 'entrada', maxlength: 90 }); n.value = z[k]; n.addEventListener('input', () => { z[k] = n.value; guardar(l); mostrar(z); }); return el('label', { class: 'campo largo' }, el('span', {}, t), n); };
    const editar = () => { mostrar(z); poner(li, el('div', { class: 'zoc-editar' }, campo('r', 'Arriba, en chico'), campo('x', 'Lo principal'), campo('s', 'Detalle'), z.i && el('button', { type: 'button', class: 'boton claro', onclick: (ev) => { z.i = null; ev.currentTarget.remove(); guardar(l); mostrar(z); } }, 'Sacar la foto'), el('button', { type: 'button', class: 'boton', onclick: grabar }, 'Listo'))); };
    poner(li, el('button', { type: 'button', class: 'zoc', onclick: () => { mostrar(z); muestra.scrollIntoView({ block: 'center' }); } }, tira(z)), el('div', { class: 'zoc-acc' }, el('button', { type: 'button', disabled: i ? null : '', 'aria-label': `Subir ${z.x}`, onclick: () => mover(i, -1) }, 'Subir'), el('button', { type: 'button', disabled: i < l.length - 1 ? null : '', 'aria-label': `Bajar ${z.x}`, onclick: () => mover(i, 1) }, 'Bajar'), el('button', { type: 'button', 'aria-label': `Editar ${z.x}`, onclick: editar }, 'Editar'), el('button', { type: 'button', 'aria-label': `Quitar ${z.x}`, onclick: () => { l = l.filter((y) => y !== z); if (ver === z) mostrar(null); grabar(); } }, 'Quitar'))); if (z.nuevo) { delete z.nuevo; editar(); } return li;
  };
  const bajar = async (ev) => { const b = ev.currentTarget; b.disabled = true; for (const [i, z] of l.entries()) { await enviarPng(await dibujarZocalo(z), `zocalo-${String(i + 1).padStart(2, '0')}-${z.x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`); await new Promise((ok) => setTimeout(ok, 400)); } b.disabled = false; };
  const pintarMia = () => poner(mia, el('div', { class: 'acciones' }, l.length > 0 && enlace('#zocalos/aire', 'Poner al aire', 'boton'), el('button', { type: 'button', class: 'boton claro', onclick: () => { l.push({ id: nuevoId(), r: '', x: '', s: '', i: null, nuevo: true }); pintarMia(); } }, 'Escribir uno')),
    l.length ? el('ol', { class: 'zocs lista-mia' }, l.map(ficha)) : nada('Todavía no elegiste ninguno. Tocá los datos de abajo para sumarlos.'), l.length > 0 && el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton claro', onclick: bajar }, 'Guardar como imágenes'), botonCopiar(() => MARCA + JSON.stringify(l), 'Copiar la lista'), el('button', { type: 'button', class: 'boton claro', onclick: (ev) => { const b = ev.currentTarget; if (b.dataset.seguro) { l = []; mostrar(null); grabar(); } else { b.dataset.seguro = 1; b.textContent = 'Tocá otra vez para vaciar'; } } }, 'Vaciar')), pegar());
  const pegar = () => { const t = el('textarea', { rows: 2, class: 'entrada', placeholder: 'Pegá acá la lista copiada en otro dispositivo', 'aria-label': 'Lista copiada' }), av = el('p', { class: 'chica', role: 'status' }); t.addEventListener('input', () => { const q = sana(t.value); if (!q) { av.textContent = t.value.trim() ? 'Eso no es una lista de zócalos.' : ''; return; } l = [...l, ...q.filter((z) => !l.some((y) => igual(y, z)))]; grabar(); }); return el('details', { class: 'zoc-pegar' }, el('summary', {}, 'Traer una lista de otro dispositivo'), t, av); };
  muestra.hidden = true; const partidos = fixture().filter((x) => !x.f || x.f >= hoyISO());
  poner(raiz, cab('Zócalos', 'Datos listos para poner en pantalla'), sec('Los que van', muestra, mia), sec('Para elegir', lista('Partido', partidos.map((x) => [x.k, `${x.f ? dia(x.f).slice(0, 5) : 'Sin fecha'}, ${cruce(x)}`]), e.k, (v) => { e.k = +v; pintar(); }), elegir), el('p', { class: 'chica' }, 'Los números salen de los partidos oficiales, contados igual que el club.'));
  pintarMia(); pintar(); if (l[0]) mostrar(l[0]);
}
// Lo pegado viene de afuera: se toma solo texto y las imágenes de la propia app.
export function sana(t) {
  if (!t.trim().startsWith(MARCA)) return null;
  try { const q = JSON.parse(t.trim().slice(MARCA.length)), s = (v) => String(v ?? '').slice(0, 90); return Array.isArray(q) ? q.slice(0, 80).map((z) => ({ id: nuevoId(), r: s(z.r), x: s(z.x), s: s(z.s), i: /^medios\/[\w/-]+\.webp$/.test(z.i?.src) ? { src: z.i.src, tipo: ['escudo', 'recorte'].includes(z.i.tipo) ? z.i.tipo : 'foto' } : null })) : null; } catch { return null; }
}

// ---------- El panel para largarlos en vivo ----------
let canal = null;
function aire(raiz) {
  canal?.close(); canal = new BroadcastChannel('mg-zocalos'); const l = leer(), e = estado('aire', { seg: 10 }), caja = el('div'), luz = el('p', { class: 'zoc-luz', role: 'status' }), pantalla = new URL('aire.html', location.href).href.split('#')[0]; let id = null, visto = 0;
  const pintar = () => poner(caja, el('ul', { class: 'zocs panel' }, l.map((z) => el('li', {}, el('button', { type: 'button', class: 'zoc', 'aria-pressed': String(z.id === id), onclick: () => canal.postMessage(z.id === id ? { que: 'sacar' } : { que: 'mostrar', z, segundos: e.seg }) }, tira(z), z.id === id && el('span', { class: 'zoc-mas' }, 'Al aire'))))));
  const estadoLuz = () => { const ok = Date.now() - visto < 5000; luz.className = `zoc-luz ${ok ? 'ok' : ''}`; const t = ok ? 'Pantalla conectada' : 'Falta conectar la pantalla'; if (luz.textContent !== t) luz.textContent = t; };
  canal.onmessage = ({ data }) => { if (data.que !== 'estoy') return; visto = Date.now(); estadoLuz(); if (data.id !== id) { id = data.id; pintar(); } };
  const mio = canal, latido = setInterval(() => { if (canal !== mio || !raiz.isConnected) { clearInterval(latido); mio.close(); return; } mio.postMessage({ que: 'hola' }); estadoLuz(); }, 2000); setTimeout(() => mio === canal && mio.postMessage({ que: 'hola' }), 50);
  const seg = el('div'), pintarSeg = () => poner(seg, botones('Cuánto dura', [[6, '6 s'], [10, '10 s'], [15, '15 s'], [0, 'Fijo']], e.seg, (v) => { e.seg = v; pintarSeg(); }));
  poner(raiz, el('div', { class: 'zoc-barra' }, enlace('#zocalos', 'Volver', 'boton claro'), luz, el('button', { type: 'button', class: 'boton', onclick: () => canal.postMessage({ que: 'sacar' }) }, 'Sacar')), seg, l.length ? caja : nada('No hay zócalos en la lista. Elegilos en Zócalos, o pegá ahí la lista que armaste en otro dispositivo.'),
    el('details', { class: 'zoc-pegar' }, el('summary', {}, 'Cómo conectar la pantalla'), el('p', {}, el('b', {}, 'Con OBS: '), 'agregá una fuente de Navegador de 1920 x 1080 con la dirección de la pantalla. Después, en Paneles, Paneles de navegador personalizados, agregá la dirección de este panel. Los dos tienen que estar dentro de OBS.'), el('p', {}, el('b', {}, 'Con otro programa: '), 'abrí la pantalla con fondo verde en este mismo navegador, capturá esa ventana y sacale el verde.'), el('div', { class: 'acciones' }, botonCopiar(pantalla, 'Copiar dirección de la pantalla'), botonCopiar(() => location.href, 'Copiar dirección del panel'), el('a', { class: 'boton claro', href: `${pantalla}#verde`, target: '_blank', rel: 'noopener' }, 'Abrir con fondo verde'))));
  pintar(); pintarSeg(); estadoLuz(); return 'Zócalos al aire';
}
