// Trivia y once ideal.
import { el, poner, norm, miles, dia, lista, mini, imagen, azar, mezclar, delDia, papelitos } from './util.js';
import { D, C, oficiales, sumar, etapa, jugadoresEn } from './datos.js';
import { cab, nada, enlace, estado, marcador, equipos } from './vistas.js';
import { compartirBoton, hoyISO } from './extras.js';
import { equipo, placa } from './compartir.js';

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio: no pasa nada */ } };

// Cada pregunta: { t, img, op: [textos], ok, h, tapa }
const otros = (l, x, n = 3) => mezclar(l.filter((y) => y !== x && y.n !== x.n)).slice(0, n);
function pregunta() {
  const con = D.J.filter((j) => j.foto && j.t[C.pj] >= 60), o = oficiales().filter((p) => p.jugado && p.gl !== null && p.gr !== null && p.anio >= 1990), tipo = azar(['quien', 'quien', 'salio', 'mas', 'anio', 'campeon']);
  if (tipo === 'quien') { const j = azar(con), cer = con.filter((x) => x.arquero === j.arquero && Math.abs((x.anios[0] ?? 0) - (j.anios[0] ?? 0)) < 15); const op = mezclar([j, ...otros(cer.length > 4 ? cer : con, j)]); return { t: '¿Quién es?', img: j, tapa: true, op: op.map((x) => x.n), ok: op.indexOf(j), h: `#j/${j.id}`, e: etapa(j) }; }
  if (tipo === 'salio') { const p = azar(o), ok = marcador(p), s = new Set([ok]); while (s.size < 4) s.add(`${Math.floor(Math.random() * 4)}-${Math.floor(Math.random() * 4)}`); const op = mezclar([...s]), [a, b] = equipos(p); return { t: `¿Cuánto salió ${a} contra ${b}?`, s: `${p.T.n}, ${dia(p.f)}`, esc: p.R, op, ok: op.indexOf(ok), h: `#p/${p.id}`, e: ok }; }
  if (tipo === 'mas') { const k = azar(['g', 'pj']), l = con.filter((x) => !x.arquero && x.t[C[k]] > 5), a = azar(l), b = azar(l.filter((x) => x.t[C[k]] !== a.t[C[k]])), op = [a, b]; return { t: k === 'g' ? '¿Quién hizo más goles en Lanús?' : '¿Quién jugó más partidos en Lanús?', par: op, op: op.map((x) => x.n), ok: a.t[C[k]] > b.t[C[k]] ? 0 : 1, h: `#duelo/jj|${a.id}|${b.id}`, e: `${a.n}: ${a.t[C[k]]}. ${b.n}: ${b.t[C[k]]}` }; }
  if (tipo === 'anio') { const j = azar(con.filter((x) => x.anios[0] >= 1970)), y = j.anios[0], s = new Set([y]); while (s.size < 4) { const z = y + Math.floor(Math.random() * 17) - 8; if (z <= D.anio) s.add(z); } const op = [...s].sort((a, b) => a - b); return { t: `¿En qué año debutó ${j.n} en Lanús?`, img: j, op: op.map(String), ok: op.indexOf(y), h: `#j/${j.id}`, e: String(y) }; }
  const T = D.T.filter((t) => t.titulo === 'principal' && t.ps.length), t = azar(T), pl = new Set(jugadoresEn(t.ps).map((x) => x.j)), l = con.filter((j) => j.anios.some((y) => Math.abs(y - t.anio) < 6)), j = azar(l.filter((x) => pl.has(x))), no = mezclar(l.filter((x) => !pl.has(x))).slice(0, 3), op = mezclar([j, ...no]);
  return { t: `¿Quién jugó la ${t.n} ${t.anio} que ganó Lanús?`.replace('la Torneo', 'el Torneo').replace('la Campeonato', 'el Campeonato'), op: op.map((x) => x.n), ok: op.indexOf(j), h: `#t/${t.id}`, e: j.n };
}
export function trivia(raiz) {
  const caja = el('div', { class: 'trivia' }); let n = 0, pts = 0; const TOTAL = 10;
  const fin = () => { const rec = Math.max(leer('mg-trivia', 0), pts); guardar('mg-trivia', rec); if (pts >= 7) papelitos(); poner(caja, el('div', { class: 'fin' }, el('b', {}, `${pts}/${TOTAL}`), el('p', { class: 'tit' }, pts === 10 ? 'Perfecto' : pts >= 7 ? 'Muy buena' : pts >= 4 ? 'Podés más' : 'A repasar la historia'), el('p', {}, `Tu mejor marca: ${rec} de ${TOTAL}`), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => { n = pts = 0; sigue(); } }, 'Jugar otra vez'), compartirBoton('Compartir', () => placa('Trivia granate', `Acerté ${pts} de ${TOTAL}. ¿Y vos?`), 'trivia-granate')))); };
  const sigue = () => {
    if (n >= TOTAL) return fin(); n++; let q; do { try { q = pregunta(); } catch { q = null; } } while (!q || q.ok < 0 || new Set(q.op).size !== q.op.length);
    const foto = q.img && el('div', { class: `quien ${q.tapa ? 'tapada' : ''} ${q.img.foto === 2 ? 'recorte' : ''}` }, imagen(q.img)), pie = el('div', { class: 'respuesta', 'aria-live': 'polite' });
    const bot = q.op.map((t, i) => el('button', { type: 'button', onclick: () => { if (pie.childNodes.length) return; const bien = i === q.ok; if (bien) pts++; foto?.classList.remove('tapada'); bot.forEach((b, k) => b.classList.add(k === q.ok ? 'bien' : k === i ? 'mal' : 'gris')); marca.textContent = `${pts} aciertos`; poner(pie, el('p', {}, el('b', {}, bien ? '¡Bien! ' : 'No. '), q.e), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: sigue }, n >= TOTAL ? 'Ver resultado' : 'Siguiente'), enlace(q.h, 'Ver más', 'boton claro'))); pie.querySelector('button').focus({ preventScroll: true }); pie.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, q.par ? mini(q.par[i]) : null, t));
    const marca = el('span', {}, `${pts} aciertos`);
    poner(caja, el('div', { class: 'avance' }, el('span', {}, `Pregunta ${n} de ${TOTAL}`), marca), el('div', { class: 'tira' }, el('i', { estilo: { width: `${(100 * n) / TOTAL}%` } })), foto, q.esc?.foto ? imagen(q.esc, 'esc-g') : null, el('h2', { class: 'tit' }, q.t), q.s && el('p', { class: 'chica' }, q.s), el('div', { class: `opciones-t ${q.op.length === 4 && q.op.every((t) => t.length < 6) ? 'cortas' : ''}` }, bot), pie);
  };
  poner(raiz, cab('Trivia'), caja); sigue();
}

// ---------- Once ideal ----------
const FORMAS = { '4-3-3': [4, 3, 3], '4-4-2': [4, 4, 2], '4-2-3-1': [4, 2, 3, 1], '3-5-2': [3, 5, 2], '5-3-2': [5, 3, 2], '3-4-3': [3, 4, 3] };
const lugares = (f) => { const l = [{ x: 50, y: 90, p: 'Arquero' }], F = FORMAS[f]; F.forEach((n, i) => { const y = 72 - (i * 58) / (F.length - 1); for (let k = 0; k < n; k++) l.push({ x: n === 1 ? 50 : n === 2 ? 32 + k * 36 : 11 + (k * 78) / (n - 1), y: y + (n > 3 && (k === 0 || k === n - 1) ? -4 : 0), p: i === 0 ? 'Defensor' : i === F.length - 1 ? 'Delantero' : 'Mediocampista' }); }); return l; };
export function once(raiz) {
  const e = Object.assign(estado('once', leer('mg-once', { f: '4-3-3', j: {}, t: 'Mi once ideal' }))), caja = el('div'), elegir = el('div'); let sel = null, todos = false;
  const js = [...D.J].filter((x) => x.t[C.pj]).sort((a, b) => b.t[C.pj] - a.t[C.pj]), de = (id) => D.J.find((x) => x.id === id), graba = () => guardar('mg-once', e);
  const tit = el('input', { type: 'text', maxlength: 34, 'aria-label': 'Nombre del equipo', class: 'titulo-once' }); tit.value = e.t; tit.addEventListener('input', () => { e.t = tit.value; graba(); });
  const mejor = () => { e.j = {}; const us = new Set(); lugares(e.f).forEach((l, i) => { const x = js.find((y) => y.puesto === l.p && !us.has(y)); if (x) { us.add(x); e.j[i] = x.id; } }); sel = null; graba(); pintar(); };
  const panel = () => { if (sel === null) return poner(elegir); const L = lugares(e.f)[sel], us = new Set(Object.values(e.j)), i = el('input', { type: 'search', placeholder: 'Buscar por nombre', 'aria-label': 'Buscar jugador', autocomplete: 'off' }), op = el('ul', { class: 'lista' });
    const ver = () => { const q = norm(i.value).split(/\s+/).filter(Boolean), l = js.filter((x) => !us.has(x.id) && (q.length || todos || x.puesto === L.p) && q.every((p) => x.b.includes(p))).slice(0, 30); poner(op, l.length ? l.map((x) => el('li', {}, el('button', { type: 'button', class: 'hito', onclick: () => { e.j[sel] = x.id; sel = null; graba(); pintar(); } }, mini(x), el('span', {}, el('span', { class: 'nom' }, x.n), el('span', { class: 'sub' }, [x.puesto, etapa(x)].filter(Boolean).join(' · '))), el('span', { class: 'n' }, miles(x.t[C.pj]), el('small', {}, 'PJ'))))) : nada('No encontré a nadie con ese nombre.')); };
    i.addEventListener('input', ver); poner(elegir, el('div', { class: 'cajon' }, el('div', { class: 'avance' }, el('h2', { class: 'tit' }, `Elegí: ${L.p.toLowerCase()}`), el('button', { type: 'button', class: 'ver', onclick: () => { sel = null; pintar(); } }, 'Cerrar')), el('div', { class: 'buscar chico' }, i), op)); ver(); elegir.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const pintar = () => { const L = lugares(e.f), n = L.filter((_, i) => e.j[i]).length; const tot = sumar(Object.values(e.j).slice(0, 11).flatMap((id) => de(id)?.of ?? []));
    poner(caja, el('div', { class: 'filtros' }, lista('Dibujo', Object.keys(FORMAS).map((f) => [f, f]), e.f, (v) => { e.f = v; sel = null; graba(); pintar(); }), el('label', { class: 'campo' }, el('span', {}, 'Nombre'), tit)),
      el('div', { class: 'cancha' }, L.map((l, i) => { const x = e.j[i] && de(e.j[i]); return el('button', { type: 'button', class: `lugar ${sel === i ? 'elegido' : ''}`, 'aria-label': x ? `${x.n}, cambiar` : `Elegir ${l.p.toLowerCase()}`, estilo: { left: `${l.x}%`, top: `${l.y}%` }, onclick: () => { sel = i; pintar(); } }, x ? mini(x) : el('span', { class: 'mini' }, '+'), el('b', {}, x ? x.n.split(' ').slice(-1)[0] : '')); })),
      el('div', { class: 'acciones' }, n === 11 ? compartirBoton('Compartir', () => equipo(e.t || 'Mi once ideal', e.f, L.map((l, i) => ({ ...l, j: de(e.j[i]) }))), 'once-ideal') : null, el('button', { type: 'button', class: `boton ${n === 11 ? 'claro' : ''}`, onclick: mejor }, 'Los que más jugaron'), n > 0 && el('button', { type: 'button', class: 'boton claro', onclick: () => { e.j = {}; sel = null; graba(); pintar(); } }, 'Vaciar')),
      el('p', { class: 'chica' }, n === 11 ? `Entre los once suman ${miles(tot[C.pj])} partidos y ${miles(tot[C.g])} goles en Lanús.` : `Tocá un lugar de la cancha para elegir. ${11 - n === 1 ? 'Falta 1' : `Faltan ${11 - n}`}.`), elegir); panel(); };
  poner(raiz, cab('Once ideal', 'Con todos los que jugaron en Lanús'), caja); pintar();
}

// ---------- Adiviná el jugador ----------
// Un desafío por día, el mismo para todos (sale de la fecha), y partidas libres. Seis intentos: cada error abre otra pista.
const INTENTOS = 6;
export function desafio(raiz) {
  const lote = [...D.J].filter((j) => j.t[C.pj] >= 80 && j.foto && j.anios.length && j.puesto).sort((a, b) => a.id.localeCompare(b.id)), hoy = hoyISO(), e = estado('desafio', { libre: false, j: null, mal: [] }), caja = el('div', { class: 'trivia' });
  const guardado = () => { const g = leer('mg-desafio', {}); return g.dia === hoy ? g : { dia: hoy, mal: [], fin: '', racha: g.racha ?? 0, ult: g.ult ?? '' }; };
  const ayer = () => { const d = new Date(`${hoy}T12:00:00`); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const pintar = () => {
    const G = e.libre ? e : guardado(), j = e.libre ? (e.j ??= azar(lote)) : lote[delDia(lote.length, 4)], mal = G.mal, fin = G.fin, t = j.t, T = D.T.filter((x) => x.titulo === 'principal' && j.of.some((f) => D.T[f[0]] === x)), amigo = jugadoresEn(j.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial).map(([p]) => p)).filter((x) => x.j !== j).sort((a, b) => b.pj - a.pj)[0];
    const pistas = [`${j.puesto}. En Lanús: ${etapa(j)}.`, `Tiene ${miles(t[C.pj])} partidos oficiales en el club.`, j.arquero ? `Terminó ${miles(t[C.vi])} partidos sin recibir goles.` : t[C.g] ? `Hizo ${miles(t[C.g])} ${t[C.g] === 1 ? 'gol' : 'goles'}.` : 'No hizo goles en partidos oficiales.', T.length ? `Fue parte de ${T.length === 1 ? 'un título' : `${T.length} títulos`}: ${T.map((x) => `${x.n} ${x.anio}`).join(', ')}.` : 'No ganó títulos principales con Lanús.', amigo ? `El compañero con el que más jugó es ${amigo.j.n}.` : `Nació en ${j.nac?.slice(0, 4) ?? 'un año sin dato'}.`, `Sus iniciales son ${j.n.split(' ').map((x) => `${x[0]}.`).join(' ')}`];
    const cierra = (bien) => { if (e.libre) e.fin = bien ? 'si' : 'no'; else { G.fin = bien ? 'si' : 'no'; G.racha = bien ? (G.ult === ayer() ? G.racha + 1 : 1) : 0; if (bien) G.ult = hoy; } if (bien) papelitos(); };
    const probar = (x) => { if (x === j) cierra(true); else { mal.push(x.id); if (mal.length >= INTENTOS) cierra(false); } if (!e.libre) guardar('mg-desafio', G); pintar(); };
    const caj = el('input', { type: 'search', placeholder: 'Escribí el apellido', 'aria-label': 'Buscar jugador', autocomplete: 'off' }), op = el('ul', { class: 'lista' });
    caj.addEventListener('input', () => { const q = norm(caj.value).split(/\s+/).filter(Boolean); const l = q.length && q.join('').length > 1 ? D.J.filter((x) => x.t[C.pj] && !mal.includes(x.id) && q.every((p) => x.b.includes(p))).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 8) : []; poner(op, l.map((x) => el('li', {}, el('button', { type: 'button', class: 'hito', onclick: () => probar(x) }, el('span', { class: 'mini' }, x.n[0]), el('span', {}, el('span', { class: 'nom' }, x.n), el('span', { class: 'sub' }, etapa(x))), el('span'))))); });
    const n = mal.length, cuadros = `${'✕'.repeat(n)}${fin === 'si' ? '●' : ''}`;
    poner(caja, el('div', { class: 'grupo', role: 'group', 'aria-label': 'Modo' }, [[false, 'El de hoy'], [true, 'Libre']].map(([v, r]) => el('button', { type: 'button', 'aria-pressed': String(v === e.libre), onclick: () => { e.libre = v; pintar(); } }, r))),
      el('div', { class: `quien ${fin ? '' : `tapada muy n${Math.min(n, 5)}`} ${j.foto === 2 ? 'recorte' : ''}` }, imagen(j, '', fin ? j.n : 'Foto borrosa del jugador')),
      fin ? el('div', { class: 'fin' }, el('p', { class: 'tit' }, fin === 'si' ? `¡Es ${j.n}!` : `Era ${j.n}`), el('p', {}, fin === 'si' ? `Lo sacaste en ${n + 1} ${n ? 'intentos' : 'intento'}.${!e.libre && G.racha > 1 ? ` Llevás ${G.racha} días seguidos.` : ''}` : 'Mañana hay otro.'), el('div', { class: 'acciones' }, e.libre ? el('button', { type: 'button', class: 'boton', onclick: () => { Object.assign(e, { j: null, mal: [], fin: '' }); pintar(); } }, 'Otro jugador') : compartirBoton('Compartir', () => placa('Desafío del día', fin === 'si' ? `Lo adiviné en ${n + 1} de ${INTENTOS}. ¿Y vos?` : 'Hoy no lo saqué. ¿Y vos?'), 'desafio-granate'), enlace(`#j/${j.id}`, 'Ver su ficha', 'boton claro')))
        : [el('div', { class: 'avance' }, el('span', {}, `Intento ${n + 1} de ${INTENTOS}`), el('span', { 'aria-hidden': 'true' }, cuadros)), el('ol', { class: 'pistas' }, pistas.slice(0, n + 1).map((p) => el('li', {}, p))), el('div', { class: 'buscar chico' }, caj), op, n < INTENTOS - 1 && el('p', { class: 'chica' }, 'Cada error abre otra pista y aclara la foto.')],
      n > 0 && el('p', { class: 'chica' }, 'Ya probaste con ', mal.map((id) => D.J.find((x) => x.id === id).n).join(', '), '.'));
  };
  poner(raiz, cab('Adiviná el jugador', 'Un jugador por día, con pistas'), caja); pintar();
}
