// El taller de Momento Granate: herramientas para preparar, transmitir y publicar.
import { el, poner, miles, dec, dia, plural, lista, botones, mini, ruta, signo, apellido } from './util.js';
import { D, C, P, oficiales, sumar, balance, racha, RACHAS, golesDe, jugadoresEn, primeros } from './datos.js';
import { cab, sec, nada, estado, enlace, marcador, equipos } from './vistas.js';
import { hoyPaso, rotuloDe, frase } from './efemerides.js';
import { fixture, proximo, frases, hitosDe, datoDelDia, hoyISO, compartirBoton } from './extras.js';
import { copiar, botonCopiar, bajar, bajarIcs } from './tabla.js';
import { fotosTaller } from './fotos.js';
import { contador } from './contador.js';
import { FORMATOS, placaCruce, placaLista, placaTexto, zocalo, enviarPng } from './compartir.js';

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin permiso para guardar */ } };
const delAnio = (j) => sumar(j.of.filter((f) => D.T[f[0]].anio === D.anio)), md = (f) => f.slice(5), mas = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
const cruce = (x) => (x.c === 'V' ? `${x.n} vs. Lanús` : `Lanús vs. ${x.n}`), res = (p) => `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`;
const aLanus = { n: 'Lanús', src: 'medios/lanus/actual.webp' }, club = (R, n) => ({ n: R?.n ?? n, src: R?.foto ? ruta(R) : null }), lados = (R, n, c) => (c === 'V' ? { L: club(R, n), V: aLanus } : { L: aLanus, V: club(R, n) });
const goleadores = (p) => p.goles.filter((g) => g[0] === 0).map((g) => `${typeof g[2] === 'number' ? D.J[g[2]].n : g[2] || 'sin dato'}${g[1] ? ` ${g[1]}'` : ''}${g[3] ? ' (penal)' : ''}${g[4] ? ' (en contra)' : ''}`);
const elegirCruce = (e, fn) => lista('Partido', fixture().filter((x) => !x.f || x.f >= hoyISO()).map((x) => [x.k, `${x.f ? dia(x.f).slice(0, 5) : 'Sin fecha'} · ${cruce(x)}`]), e.k, (v) => { e.k = +v; fn(); });

const TABS = [['guion', 'Guion', 'El partido que viene, armado para leer'], ['planilla', 'Planilla en vivo', 'Cronómetro, goles, tarjetas y cambios'], ['textos', 'Textos', 'Posteos listos para copiar'], ['placas', 'Placas', 'Imágenes para redes y transmisión'], ['zocalos', 'Zócalos', 'Nombres en pantalla, sin fondo'], ['calendario', 'Calendario', 'Efemérides, cumpleaños y vencimientos'], ['preguntas', 'Preguntas', 'Disparadores para conferencias y notas'], ['contador', 'Contador de suscriptores', 'El número exacto para mostrar en vivo']];
export function taller(raiz, tab) {
  const V = { guion, planilla, textos, placas, zocalos, calendario, preguntas, contador }, t = TABS.find((x) => x[0] === tab);
  if (!t) { poner(raiz, cab('Taller', 'Herramientas para preparar, transmitir y publicar'), el('div', { class: 'urgentes' }, [['#taller/planilla', 'Planilla en vivo', 'Cronómetro, goles, tarjetas y cambios'], ['#vivo', 'Modo transmisión', 'Letra grande y datos para leer al aire']].map(([h, n, s]) => el('a', { href: h }, el('b', { class: 'tit' }, n), el('span', {}, s)))), el('div', { class: 'accesos' }, TABS.filter((x) => x[0] !== 'planilla').map(([k, n, s]) => el('a', { href: `#taller/${k}` }, el('b', { class: 'tit' }, n), el('span', {}, s)))), fotosTaller()); return; }
  poner(raiz, cab(t[1], t[2]), V[t[0]]()); return t[1];
}

// ---------- Guion ----------
const TAREAS = ['Confirmar día, hora, estadio, árbitro y TV', 'Revisar la formación probable, lesionados y suspendidos', 'Placa de previa publicada', 'Zócalos de quienes salen al aire', 'Audio, cámara y conexión probados', 'Escudos y marcador cargados en la transmisión', 'Título, miniatura y descripción del vivo', 'Enlace del vivo en historias y en X', 'Batería y memoria de la cámara para campo de juego', 'Planilla en vivo abierta'];
function textoGuion(x) {
  const R = x.R, dt = D.dt27.find((t) => (R ? t[0] === R.id : t[1] === x.n)), act = D.plantel.filter((p) => p.sit === 'plantel').map((p) => D.J[p.j]), gol = act.filter((j) => !j.arquero).map((j) => [j, delAnio(j)[C.g]]).filter((y) => y[1]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return [`${cruce(x).toUpperCase()}`, `${x.t}, ${x.i}. ${x.f ? `Fin de semana del ${dia(x.f)} (CONFIRMAR día y hora)` : 'Fecha y sede: CONFIRMAR'}.`, 'Árbitro: COMPLETAR · TV: COMPLETAR', '',
    '1. APERTURA', 'Saludo, dónde estamos y quiénes transmiten.', R ? frases(R, x.c).slice(0, 2).join(' ') : `Lanús nunca jugó un partido oficial contra ${x.n}.`, '',
    '2. CÓMO LLEGAN', `Lanús, dirigido por ${oficiales().at(-1).DT.n}. Último partido oficial: ${res(oficiales().at(-1))} (${dia(oficiales().at(-1).f)}).`, `Goleadores del plantel en ${D.anio}: ${gol.map(([j, g]) => `${j.n} (${g})`).join(', ')}.`, dt?.[2] ? `${x.n}, dirigido por ${dt[2]}${dt[3] === 'OK' ? '' : ` (${dt[3]})`}.` : `Técnico de ${x.n}: COMPLETAR.`, '',
    '3. EL HISTORIAL', ...(R ? frases(R, x.c).slice(2).map((f) => `- ${f}`) : ['- No hay antecedentes oficiales.']), '',
    '4. FORMACIONES', 'Lanús: COMPLETAR', `${x.n}: COMPLETAR`, '', '5. ENTRETIEMPO', 'Resumen del primer tiempo, goles y figuras. Campo de juego.', ...hitosDe(4).map((h) => `- ${h.e.n}: le ${h.falta === 1 ? 'falta' : 'faltan'} ${h.falta} ${h.u} para ${h.t}.`), '',
    '6. CIERRE', 'Figura, próximo partido y pedir suscripción al canal.'].join('\n');
}
function guion() {
  const px = proximo() ?? fixture()[0], e = estado('guion', { k: px.k }), caja = el('div'); let hechas = leer('mg-tareas', {});
  const pintar = () => { const x = fixture()[e.k], a = el('textarea', { rows: 26, 'aria-label': 'Guion', spellcheck: 'false' }); a.value = textoGuion(x); const h = (hechas[e.k] ??= []);
    poner(caja, elegirCruce(e, pintar), el('p', { class: 'chica' }, 'Se arma solo con la base. Podés corregirlo acá antes de copiarlo; lo que falta queda marcado.'), a, el('div', { class: 'acciones' }, botonCopiar(() => a.value, 'Copiar el guion', 'boton'), x.R && enlace(`#vivo/${x.R.id}`, 'Modo transmisión', 'boton claro'), enlace(`#previa/${x.k}`, 'Previa completa', 'boton claro')),
      sec('Antes de salir al aire', el('ul', { class: 'lista tareas' }, TAREAS.map((t, i) => el('li', {}, el('label', {}, el('input', { type: 'checkbox', checked: h.includes(i), onchange: (ev) => { hechas[e.k] = ev.target.checked ? [...hechas[e.k], i] : hechas[e.k].filter((y) => y !== i); guardar('mg-tareas', hechas); } }), el('span', {}, t))))), el('p', { class: 'chica' }, 'Se guarda en este dispositivo, una lista por partido.'))); };
  pintar(); return caja;
}

// ---------- Planilla en vivo ----------
const TIPOS = { gol: 'Gol', rival: 'Gol rival', ama: 'Amarilla', roja: 'Roja', cambio: 'Cambio', nota: 'Nota' };
let reloj = null;
function planilla() {
  const px = proximo() ?? fixture()[0], vacia = (k) => ({ k, tiempo: 0, desde: null, acum: 0, ev: [], tit: [], arma: false }), caja = el('div', { class: 'planilla' }), tick = el('b', { class: 'tit' });
  let s = leer('mg-planilla', null) ?? vacia(px.k), modo = null, sale = null; if (!fixture()[s.k]) s = vacia(px.k);
  const g = () => guardar('mg-planilla', s), x = () => fixture()[s.k], pl = D.plantel.filter((p) => p.sit === 'plantel').map((p) => ({ j: D.J[p.j], num: p.num })).sort((a, b) => (+a.num || 99) - (+b.num || 99)), nom = (id) => D.J.find((j) => j.id === id)?.n ?? id;
  const ms = () => s.acum + (s.desde ? Date.now() - s.desde : 0), minuto = () => { if (!s.tiempo) return ''; const m = Math.floor(ms() / 6e4) + 1, tope = 45 * s.tiempo, b = 45 * (s.tiempo - 1); return b + m > tope ? `${tope}+${b + m - tope}` : String(b + m); };
  const pinta = () => { const t = Math.floor(ms() / 1000) + 2700 * Math.max(0, s.tiempo - 1); tick.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const cuenta = () => [s.ev.filter((v) => v.t === 'gol').length, s.ev.filter((v) => v.t === 'rival').length], tanteo = () => { const [a, b] = cuenta(); return x().c === 'V' ? `${x().n} ${b}-${a} Lanús` : `Lanús ${a}-${b} ${x().n}`; };
  const enCancha = () => { const c = new Set(s.tit); for (const v of s.ev) { if (v.t === 'cambio') { c.delete(v.j); c.add(v.e); } if (v.t === 'roja' && v.j) c.delete(v.j); } return c; };
  const linea = (v) => `${v.m ? `${v.m}' ` : ''}${{ gol: () => `Gol de Lanús${v.j ? `: ${nom(v.j)}` : ''}`, rival: () => `Gol de ${x().n}${v.d ? `: ${v.d}` : ''}`, ama: () => `Amarilla${v.j ? ` a ${nom(v.j)}` : ` para ${x().n}`}`, roja: () => `Roja${v.j ? ` a ${nom(v.j)}` : ` para ${x().n}`}`, cambio: () => `Entró ${nom(v.e)} por ${nom(v.j)}`, nota: () => v.d }[v.t]()}`;
  const sumarEv = (v) => { s.ev.push({ m: minuto(), ...v }); modo = sale = null; g(); pintar(); };
  const resumenTxt = () => [`${tanteo()} · ${x().t}, ${x().i}`, s.tit.length ? `Lanús: ${s.tit.map(nom).join(', ')}.` : null, ...s.ev.map(linea)].filter(Boolean).join('\n');
  const ap = (j) => apellido(j.n, primeros()), corto = (j) => (pl.filter((y) => ap(y.j) === ap(j)).length > 1 ? `${j.n[0]}. ${ap(j)}` : ap(j));
  const chips = (l, fn, prendido = () => false) => el('div', { class: 'fichas' }, l.map(({ j, num }) => el('button', { type: 'button', 'aria-pressed': String(prendido(j)), onclick: () => fn(j) }, el('b', {}, num || '·'), el('span', {}, corto(j)))));
  const pintar = () => {
    const en = enCancha(), con = s.tit.length > 0, juegan = con ? pl.filter((p) => en.has(p.j.id)) : pl, fuera = con ? pl.filter((p) => !en.has(p.j.id)) : pl, ult = s.ev.at(-1), campo = el('input', { type: 'text', placeholder: modo === 'rival' ? 'Autor (opcional)' : 'Qué pasó', 'aria-label': 'Detalle', class: 'entrada' });
    poner(caja, !s.ev.length && !s.tiempo && lista('Partido', fixture().map((y) => [y.k, `${y.f ? dia(y.f).slice(0, 5) : 'Sin fecha'} · ${cruce(y)}`]), s.k, (v) => { s = vacia(+v); g(); pintar(); }),
      el('div', { class: 'tanteador' }, el('span', { class: 'tit' }, tanteo()), tick, el('small', {}, s.tiempo ? (s.desde ? `${s.tiempo}° tiempo` : s.tiempo === 1 ? 'Entretiempo o pausa' : 'Pausa o final') : 'Sin empezar')),
      el('div', { class: 'acciones' }, !s.tiempo ? el('button', { type: 'button', class: 'boton', onclick: () => { s.tiempo = 1; s.desde = Date.now(); s.dia = hoyISO(); g(); pintar(); } }, 'Empieza el partido') : [el('button', { type: 'button', class: 'boton', onclick: () => { if (s.desde) { s.acum = ms(); s.desde = null; } else s.desde = Date.now(); g(); pintar(); } }, s.desde ? 'Parar el reloj' : 'Seguir'), s.tiempo === 1 && !s.desde && el('button', { type: 'button', class: 'boton claro', onclick: () => { s.tiempo = 2; s.acum = 0; s.desde = Date.now(); g(); pintar(); } }, 'Empieza el segundo tiempo')], s.tiempo > 0 && ['-1', '+1'].map((q) => el('button', { type: 'button', class: 'boton claro', 'aria-label': `${q} minuto`, onclick: () => { s.acum = Math.max(-(s.desde ? Date.now() - s.desde : 0), s.acum + +q * 6e4); g(); pinta(); } }, `${q}'`))),
      el('div', { class: 'botonera' }, Object.entries(TIPOS).map(([k, t]) => el('button', { type: 'button', class: k, 'aria-pressed': String(modo === k), onclick: () => { modo = modo === k ? null : k; sale = null; pintar(); } }, t))),
      modo && el('div', { class: 'paso' }, modo === 'nota' || modo === 'rival' ? [campo, el('button', { type: 'button', class: 'boton', onclick: () => { if (modo === 'nota' && !campo.value.trim()) return; sumarEv({ t: modo, d: campo.value.trim() }); } }, 'Anotar')] : modo === 'cambio' ? [el('p', {}, sale ? `Sale ${nom(sale)}. ¿Quién entra?` : '¿Quién sale?'), sale ? chips(fuera.filter((p) => p.j.id !== sale), (j) => sumarEv({ t: 'cambio', j: sale, e: j.id })) : chips(juegan, (j) => { sale = j.id; pintar(); })] : [el('p', {}, modo === 'gol' ? '¿Quién lo hizo?' : '¿A quién?'), chips(modo === 'gol' ? juegan : pl, (j) => sumarEv({ t: modo, j: j.id })), el('button', { type: 'button', class: 'boton claro', onclick: () => sumarEv({ t: modo }) }, modo === 'gol' ? 'En contra o sin autor' : `De ${x().n}`)]),
      ult && el('div', { class: 'duda' }, el('b', {}, linea(ult)), el('div', { class: 'acciones' }, botonCopiar(() => (ult.t === 'gol' ? `¡GOOOL de Lanús!${ult.m ? ` ${ult.m}'` : ''}${ult.j ? ` ${nom(ult.j)}.` : ''}\n\n${tanteo()}` : `${linea(ult)}.\n\n${tanteo()}`), 'Copiar para redes', 'boton'), el('button', { type: 'button', class: 'boton claro', onclick: () => { s.ev.pop(); g(); pintar(); } }, 'Deshacer'))),
      sec('Titulares', el('p', { class: 'chica' }, `${s.tit.length} de 11. Marcalos antes de empezar: así los cambios y los goles muestran solo a los que están en cancha.`), s.arma || !con ? [chips(pl, (j) => { if (s.tit.includes(j.id)) s.tit = s.tit.filter((y) => y !== j.id); else if (s.tit.length < 11) s.tit.push(j.id); s.arma = true; g(); pintar(); }, (j) => s.tit.includes(j.id)), con && el('button', { type: 'button', class: 'boton claro', onclick: () => { s.arma = false; g(); pintar(); } }, 'Listo')] : [el('p', {}, s.tit.map(nom).join(', '), '.'), el('button', { type: 'button', class: 'boton claro', onclick: () => { s.arma = true; pintar(); } }, 'Cambiar titulares')]),
      s.ev.length > 0 && sec('Lo que pasó', el('ul', { class: 'lista' }, s.ev.map((v, i) => el('li', {}, el('div', { class: 'puesto simple' }, el('div', {}, linea(v)), el('button', { type: 'button', class: 'enlace', 'aria-label': `Borrar: ${linea(v)}`, onclick: () => { s.ev.splice(i, 1); g(); pintar(); } }, 'Borrar')))))),
      el('div', { class: 'acciones' }, botonCopiar(resumenTxt, 'Copiar todo', 'boton'), el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`planilla-${x().f || 'partido'}.csv`, ['minuto;tipo;jugador;entra;detalle', ...s.ev.map((v) => [v.m, TIPOS[v.t], v.j ? nom(v.j) : '', v.e ? nom(v.e) : '', (v.d ?? '').replace(/[;"\n]/g, ' ')].join(';'))].join('\r\n')) }, 'Bajar para Excel'), s.tit.length === 11 && s.tiempo === 2 && el('button', { type: 'button', class: 'boton claro', onclick: () => bajar(`partido-${s.dia || x().f}.json`, JSON.stringify({ planilla: 1, fecha: s.dia || x().f, torneo: x().t, instancia: x().i, id_rival: x().R?.id ?? '', rival: x().n, condicion: x().c, titulares: s.tit, eventos: s.ev }, null, 1), 'application/json') }, 'Bajar para la base'), compartirBoton('Placa del resultado', () => { const [a, b] = cuenta(); return placaCruce('post', { rotulo: `${x().t} · ${x().i}`, ...lados(x().R, x().n, x().c), centro: x().c === 'V' ? `${b}-${a}` : `${a}-${b}`, lineas: [s.ev.filter((v) => v.t === 'gol').map((v) => `${v.j ? nom(v.j) : 'En contra'} ${v.m}'`).join(', ')] }); }, 'resultado'), (s.ev.length > 0 || s.tiempo > 0) && el('button', { type: 'button', class: 'boton claro', onclick: (ev) => { const b = ev.currentTarget; if (b.dataset.seguro) { s = vacia((proximo() ?? px).k); g(); pintar(); } else { b.dataset.seguro = 1; b.textContent = 'Tocá otra vez para borrar todo'; } } }, 'Empezar de cero')),
      el('p', { class: 'chica' }, 'Queda guardada en este dispositivo aunque se cierre la app. Al terminar, con los once marcados, “Bajar para la base” arma el archivo que suma el partido a la app: queda por confirmar hasta que salga la ficha del club.')); pinta();
  };
  clearInterval(reloj); reloj = setInterval(() => { if (!location.hash.startsWith('#taller/planilla')) clearInterval(reloj); else if (s.desde) pinta(); }, 500); pintar(); return caja;
}

// ---------- Textos para redes ----------
function textos() {
  const hoy = hoyISO(), u = oficiales().at(-1), px = proximo(), caja = [], ps = P.filter((p) => p.T.oficial && p.T.anio === D.anio), b = balance(ps), js = jugadoresEn(ps).sort((a, c) => c.g - a.g || a.pj - c.pj), ef = P.filter((p) => p.jugado && p.T.oficial && md(p.f) === md(hoy)).reverse(), cu = D.J.filter((j) => j.nac && md(j.nac) === md(hoy) && j.t[C.pj] >= 20).sort((a, c) => c.t[C.pj] - a.t[C.pj]), ant = px?.R && balance(px.R.ps.filter((p) => p.T.oficial));
  const pon = (t, txt) => { const a = el('textarea', { rows: Math.min(12, txt.split('\n').length + 3), 'aria-label': t }), n = el('small'), cuenta = () => { n.textContent = `${a.value.length} caracteres${a.value.length > 280 ? ': para X hay que acortarlo' : ''}`; }; a.value = txt; a.addEventListener('input', cuenta); cuenta(); caja.push(sec(t, a, el('div', { class: 'acciones junto' }, botonCopiar(() => a.value, 'Copiar', 'boton'), n))); };
  if (px) pon('La previa', `${px.t} · ${px.i}\n${cruce(px)}\n\n${px.R ? `Historial: ${ant.pj} partidos\nGanó Lanús: ${ant.g}\nEmpates: ${ant.e}\nPerdió Lanús: ${ant.p}\n\n${frases(px.R, px.c)[3] ?? ''}` : 'Primer cruce oficial de la historia.'}\n\n#Lanús`);
  pon('El último resultado', `Final: ${res(u)}\n${u.T.n}, ${u.inst}\n${goleadores(u).length ? `\nGoles de Lanús: ${goleadores(u).join(', ')}\n` : ''}\n#Lanús`);
  pon(`El año ${D.anio} en números`, `Lanús en ${D.anio}\n\n${b.pj} partidos: ${b.g} ganados, ${b.e} empatados y ${b.p} perdidos\n${b.gf} goles a favor y ${b.gc} en contra\n${dec(b.ef, 0)}% de los puntos\n\nGoleadores: ${js.slice(0, 3).map((x) => `${x.j.n} (${x.g})`).join(', ')}`);
  for (const p of ef.slice(0, 2)) pon(`Un día como hoy, en ${p.anio}`, `Un día como hoy, en ${p.anio}, ${{ G: 'Lanús le ganaba a', E: 'Lanús empataba con', P: 'Lanús perdía con' }[p.res]} ${p.R.n}: ${res(p)}.\n${p.T.n}${goleadores(p).length ? `\n\nGoles: ${goleadores(p).join(', ')}` : ''}`);
  for (const x of hoyPaso().filter((y) => !['Partido', 'Nacimiento'].includes(y.tipo)).slice(0, 4)) pon(rotuloDe(x), frase(x));
  if (cu.length) pon('Cumpleaños de hoy', cu.slice(0, 3).map((j) => `${j.n}: ${j.t[C.pj]} partidos${j.arquero ? '' : ` y ${plural(j.t[C.g], 'gol', 'goles')}`} en Lanús.`).join('\n'));
  for (const h of hitosDe(2)) pon(`Cerca de un récord: ${h.e.n}`, `A ${h.e.n} le ${h.falta === 1 ? 'falta' : 'faltan'} ${h.falta} ${h.u} para ${h.t} en Lanús.\n${h.s}.`);
  pon('El dato', datoDelDia().t); return [el('p', { class: 'chica' }, 'Podés corregirlos antes de copiar. Los números salen de la base, solo partidos oficiales.'), caja];
}

// ---------- Placas ----------
function placas() {
  const px = proximo() ?? fixture()[0], u = oficiales().at(-1), e = estado('placas', { q: 'previa', f: 'post', k: px.k, p: u.id, r: 'El dato', t: datoDelDia().t, j: '', o: 'g' }), caja = el('div'), muestra = el('div', { class: 'muestra' }); let c = null, turno = 0;
  const hacer = async () => { const yo = ++turno, x = fixture()[e.k], p = P.find((y) => y.id === e.p) ?? u, ps = P.filter((y) => y.T.oficial && y.T.anio === D.anio), js = jugadoresEn(ps);
    const n = await { previa: () => placaCruce(e.f, { rotulo: x.t, ...lados(x.R, x.n, x.c), centro: 'VS', lineas: [x.i, x.f ? `Fin de semana del ${dia(x.f)}` : 'Fecha a confirmar'] }), final: () => placaCruce(e.f, { rotulo: 'Final del partido', ...lados(p.R, '', p.cond), centro: marcador(p), lineas: [`${p.T.n} · ${p.inst}`, goleadores(p).join(', ')] }),
      historial: () => { const b = x.R ? balance(x.R.ps.filter((y) => y.T.oficial)) : balance([]); return placaCruce(e.f, { rotulo: 'El historial', ...lados(x.R, x.n, x.c), centro: 'VS', lineas: [`${plural(b.pj, 'partido', 'partidos')}`, `Ganó Lanús: ${b.g} · Empates: ${b.e} · Perdió: ${b.p}`, `Saldo: ${signo(b.g - b.p)}`] }); },
      ranking: () => { const k = e.o, l = js.sort((a, b) => b[k] - a[k]).filter((y) => y[k]).slice(0, 10); return placaLista(e.f, k === 'g' ? 'Goleadores' : 'Más partidos', `Lanús, temporada ${D.anio}`, l.map((y, i) => [y.j.n, [y[k]], !i])); }, texto: () => placaTexto(e.f, e.r, e.t, D.J.find((j) => j.id === e.j)) }[e.q](); if (yo !== turno) return; c = n; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Vista previa de la placa'); poner(muestra, c); };
  const pintar = () => { const pone = (k) => (v) => { e[k] = v; pintar(); }, caj = (k, filas, rot) => { const a = el(filas > 1 ? 'textarea' : 'input', { rows: filas > 1 ? filas : null, type: filas > 1 ? null : 'text', class: 'entrada', 'aria-label': rot }); a.value = e[k]; a.addEventListener('input', () => { e[k] = a.value; hacer(); }); return el('label', { class: 'campo largo' }, el('span', {}, rot), a); };
    poner(caja, el('div', { class: 'filtros' }, lista('Placa', [['previa', 'Previa'], ['final', 'Resultado final'], ['historial', 'Historial'], ['ranking', `Los mejores de ${D.anio}`], ['texto', 'Dato o textual']], e.q, pone('q')), lista('Tamaño', Object.entries(FORMATOS).map(([k, v]) => [k, `${v[0]} (${v[1]} x ${v[2]})`]), e.f, pone('f')),
      ['previa', 'historial'].includes(e.q) && lista('Partido', fixture().map((x) => [x.k, `${x.f ? dia(x.f).slice(0, 5) : 'Sin fecha'} · ${cruce(x)}`]), e.k, (v) => { e.k = +v; hacer(); }), e.q === 'final' && lista('Partido', oficiales().slice(-60).reverse().map((p) => [p.id, `${dia(p.f)} · ${res(p)}`]), e.p, pone('p')), e.q === 'ranking' && lista('De qué', [['g', 'Goles'], ['pj', 'Partidos']], e.o, pone('o')), e.q === 'texto' && lista('Foto', [['', 'Sin foto'], ...D.plantel.filter((p) => p.sit === 'plantel' && D.J[p.j].foto).map((p) => [D.J[p.j].id, D.J[p.j].n])], e.j, pone('j'))),
      e.q === 'texto' && [caj('r', 1, 'Título'), caj('t', 4, 'Texto')], muestra, el('div', { class: 'acciones' }, compartirBoton('Bajar o compartir', async () => c, `placa-${e.q}`), el('button', { type: 'button', class: 'boton claro', onclick: () => c && enviarPng(c, `placa-${e.q}`) }, 'Bajar en PNG'))); hacer(); };
  pintar(); return caja;
}

// ---------- Zócalos ----------
const EQUIPO = [['Ángel Carmé', 'Momento Granate'], ['Edu Guarniz', 'Relatos'], ['Lucho Leiva', 'Comentarios'], ['Lucas Buceta', 'Comentarios'], ['Andrés “Marroco” Damico', 'Previa y entretiempo'], ['Astor Carballo Luchetti', 'Campo de juego']];
function zocalos() {
  const e = estado('zocalos', { n: EQUIPO[0][0], r: EQUIPO[0][1] }), muestra = el('div', { class: 'muestra ajedrez' }); let c = null;
  const campo = (k, t) => { const i = el('input', { type: 'text', class: 'entrada', maxlength: 46 }); i.value = e[k]; i.addEventListener('input', () => { e[k] = i.value; ver(); }); return [i, el('label', { class: 'campo largo' }, el('span', {}, t), i)]; };
  const [n, cn] = campo('n', 'Nombre'), [r, cr] = campo('r', 'Rol o tema'), ver = async () => { c = await zocalo(e.n || ' ', e.r); poner(muestra, c); }, usar = (a, b) => { e.n = n.value = a; e.r = r.value = b; ver(); };
  const todos = el('button', { type: 'button', class: 'boton claro', onclick: async () => { todos.disabled = true; for (const [a, b] of EQUIPO) { await enviarPng(await zocalo(a, b), `zocalo-${a.split(' ')[0].toLowerCase()}`); await new Promise((ok) => setTimeout(ok, 400)); } todos.disabled = false; } }, 'Bajar los del equipo');
  ver(); return [el('p', {}, 'Imagen de 1920 x 1080 sin fondo: se carga en OBS, vMix o StreamYard y queda en su lugar.'), cn, cr, muestra, el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => c && enviarPng(c, `zocalo-${(e.n || 'nombre').toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-')}`) }, 'Bajar este'), todos),
    sec('El equipo', el('div', { class: 'fichas' }, EQUIPO.map(([a, b]) => el('button', { type: 'button', onclick: () => usar(a, b) }, el('span', {}, a))))), sec('El plantel', el('div', { class: 'fichas' }, D.plantel.filter((p) => p.sit === 'plantel').map((p) => { const j = D.J[p.j]; return el('button', { type: 'button', onclick: () => usar(j.n, [j.puesto || 'Jugador', `${j.t[C.pj]} partidos en Lanús`].join(' · ')) }, el('b', {}, p.num || '·'), el('span', {}, j.n)); })))];
}

// ---------- Calendario de contenidos ----------
export function eventos(desde, dias) {
  const r = [], hasta = mas(desde, dias), pon = (f, tipo, t, h, s) => { if (f >= desde && f <= hasta) r.push({ f, tipo, t, h, s }); }, anios = [...new Set([desde.slice(0, 4), hasta.slice(0, 4)])];
  for (const x of fixture()) if (x.f) pon(x.f, 'partido', cruce(x), `#previa/${x.k}`, `${x.t}, ${x.i}. Es el domingo de la fecha: el día y la hora están a confirmar`);
  for (const [d, h, copa, et, det] of D.cal27) pon(d, 'torneo', `${copa}: ${et}`, '#torneos27', [h && `Hasta el ${dia(h)}`, det].filter(Boolean).join('. '));
  const act = new Set(D.plantel.filter((p) => p.sit !== 'vendido').map((p) => p.j));
  for (const a of anios) {
    for (const j of D.J) if (j.nac && (act.has(j.i) || j.t[C.pj] >= 150)) pon(`${a}-${md(j.nac)}`, 'cumple', act.has(j.i) ? `${j.n} cumple ${a - +j.nac.slice(0, 4)}` : `Cumpleaños de ${j.n}`, `#j/${j.id}`, `Nació en ${j.nac.slice(0, 4)}. ${j.t[C.pj]} partidos en Lanús`);
    for (const p of oficiales()) { const n = a - p.anio; if (!p.jugado || n < 5 || n % 5 || p.gl === null) continue; const fin = p.T.titulo === 'principal' && p.T.ps.at(-1) === p, gol = p.gl - p.gr >= 4 && p.anio >= 1931, cl = p.R.id === 'banfield' && p.res === 'G'; if (fin || gol || cl) pon(`${a}-${md(p.f)}`, 'efemeride', `${n} años: ${res(p)}`, `#p/${p.id}`, fin ? `El último partido del ${p.T.n} ${p.T.anio}, que ganó Lanús` : cl ? 'Triunfo en el clásico' : `Goleada por el ${p.T.n}`); }
  }
  for (const p of D.plantel) if (p.hasta && p.sit !== 'vendido') { const [m, a] = p.hasta.split('/').map(Number); pon(new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10), 'contrato', `Vence el contrato de ${D.J[p.j].n}`, `#j/${D.J[p.j].id}`, p.conf ? `Confirmar: ${p.conf}` : ''); }
  for (const c of D.cedidos) if (c[13]) pon(c[13], 'contrato', `Termina el préstamo de ${c[1]} en ${c[2]}`, '#plantel', c[14]);
  return r.sort((a, b) => a.f.localeCompare(b.f) || a.tipo.localeCompare(b.tipo));
}
const CLASES = { partido: 'Partidos', torneo: 'Torneos', efemeride: 'Efemérides', cumple: 'Cumpleaños', contrato: 'Contratos y préstamos' };
function calendario() {
  const e = estado('calen', { d: '60', c: '' }), caja = el('div');
  const pintar = () => { const l = eventos(hoyISO(), +e.d).filter((x) => !e.c || x.tipo === e.c); let ant;
    poner(caja, el('div', { class: 'filtros' }, lista('Período', [['7', 'Próximos 7 días'], ['30', 'Próximos 30 días'], ['60', 'Próximos 60 días'], ['365', 'Próximo año']], e.d, (v) => { e.d = v; pintar(); }), lista('Mostrar', [['', 'Todo'], ...Object.entries(CLASES)], e.c, (v) => { e.c = v; pintar(); })), el('p', { class: 'chica' }, plural(l.length, 'fecha', 'fechas')),
      l.length ? el('ul', { class: 'lista' }, l.map((x) => { const nuevo = x.f !== ant; ant = x.f; return el('li', {}, el('a', { href: x.h, class: 'cal27' }, el('b', {}, nuevo ? dia(x.f).slice(0, 5) : ''), el('div', {}, el('div', { class: 'nom' }, x.t), el('div', { class: 'sub' }, [CLASES[x.tipo], x.s].filter(Boolean).join(' · '))))); })) : nada('No hay fechas en ese período.'), l.length > 0 && el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => bajarIcs('calendario-granate.ics', l.map((x) => ({ f: x.f, id: `${x.f}-${x.tipo}-${x.t}`, t: x.t, s: x.s }))) }, 'Bajar para el calendario'), botonCopiar(() => l.map((x) => `${dia(x.f)} · ${x.t}`).join('\n'), 'Copiar la lista')), el('p', { class: 'chica' }, 'El archivo se abre con Google Calendar (Importar), el calendario del iPhone o Outlook. Las efemérides son aniversarios redondos de goleadas, clásicos ganados y cierres de torneos ganados.')); };
  pintar(); return caja;
}

// ---------- Preguntas ----------
function preguntas() {
  const o = oficiales(), u = o.at(-1), px = proximo(), act = D.plantel.filter((p) => p.sit === 'plantel').map((p) => ({ p, j: D.J[p.j], s: delAnio(D.J[p.j]) })), dt = u.DT, ps = o.filter((p) => p.T.anio === D.anio), ult = o.slice(-10), b10 = balance(ult), l = balance(ps.filter((p) => p.cond === 'L')), v = balance(ps.filter((p) => p.cond === 'V')), cero = ult.filter((p) => p.gl === 0).length, T = [], J = [], G = [];
  T.push([`En los últimos 10 partidos Lanús sacó ${b10.g * 3 + b10.e} de 30 puntos, con ${b10.gf} goles a favor y ${b10.gc} en contra. ¿Qué balance hacés de ese tramo?`], [`En ${D.anio}, Lanús sacó el ${dec(l.ef, 0)}% de los puntos de local y el ${dec(v.ef, 0)}% de visitante. ¿A qué lo atribuís?`]);
  if (cero >= 3) T.push([`Lanús no convirtió en ${cero} de los últimos 10 partidos. ¿Pasa por la definición o por cómo se genera?`]);
  for (const [n, f] of RACHAS.slice(0, 4)) { const a = racha(o, f).actual.length; if (a >= 3) T.push([`${{ 'Triunfos seguidos': `Lanús ganó los últimos ${a} partidos`, 'Sin perder': `Lanús lleva ${a} partidos sin perder`, 'Derrotas seguidas': `Lanús perdió los últimos ${a} partidos`, 'Sin ganar': `Lanús lleva ${a} partidos sin ganar` }[n] ?? `${n}: ${a}`}. ¿Cómo se vive eso adentro del plantel?`]); }
  if (px?.R) { const h = balance(px.R.ps.filter((p) => p.T.oficial)), m = balance(px.R.ps.filter((p) => p.DT === dt && p.T.oficial)); T.push([`Se viene ${px.n}: el historial es de ${h.g} ganados, ${h.e} empatados y ${h.p} perdidos${m.pj ? `, y con vos en el banco, ${m.g}, ${m.e} y ${m.p}` : ''}. ¿Qué partido esperás?`]); }
  const vuelven = D.cedidos.filter((c) => /^Vuelve/.test(c[14])).map((c) => c[1]); if (vuelven.length) T.push([`Terminan los préstamos de ${vuelven.join(', ')}. ¿Quiénes entran en tus planes?`]);
  for (const { j, s } of act.filter((x) => x.s[C.pj] && x.s[C.tit] <= x.s[C.pj] * 0.35 && x.s[C.pj] >= 8).slice(0, 4)) T.push([`${j.n} jugó ${s[C.pj]} partidos en ${D.anio}, ${s[C.tit]} de titular. ¿Qué le falta para tener más lugar?`, j]);
  for (const { j, s } of [...act].sort((a, b) => b.s[C.min] - a.s[C.min]).slice(0, 4)) J.push([`${j.n}, jugaste ${s[C.pj]} partidos y ${miles(s[C.min])} minutos en ${D.anio}. ¿Cómo terminaste físicamente?`, j]);
  for (const h of hitosDe(5)) if (h.e.k === 'j') J.push([`${h.e.n}, te ${h.falta === 1 ? 'falta' : 'faltan'} ${h.falta} ${h.u} para ${h.t} en Lanús. ¿Lo tenés presente?`, h.e]);
  for (const { p, j } of act.filter((x) => x.p.hasta?.endsWith('/2027')).slice(0, 6)) J.push([`${j.n}, tu contrato vence en ${p.hasta}${p.conf ? ' (confirmar)' : ''}. ¿Hay charlas para renovar?`, j]);
  for (const { j, s } of act.filter((x) => x.j.puesto === 'Delantero' && x.s[C.pj] >= 10).slice(0, 4)) J.push([`${j.n}, hiciste ${plural(s[C.g], 'gol', 'goles')} en ${s[C.pj]} partidos. ¿Qué objetivo te ponés para el año que viene?`, j]);
  G.push(['Lanús entra directo a la fase de grupos de la Sudamericana 2027, y además juega la liga y la Copa Argentina. ¿Cuál es la prioridad?'], ['¿Cuántos refuerzos hacen falta y en qué puestos?'], ['La liga 2027 premia a los 16 mejores con los playoffs y consagra campeón al primero de la anual. ¿Cambia la forma de encarar el año?']);
  const bloque = (t, x) => sec(t, el('ul', { class: 'lista' }, x.map(([q, j]) => el('li', {}, el('div', { class: 'pregunta' }, j ? mini(j) : null, el('p', {}, q), el('button', { type: 'button', class: 'enlace', onclick: (ev) => copiar(q, ev.currentTarget) }, 'Copiar'))))));
  return [el('p', { class: 'chica' }, `Son disparadores armados con los datos hasta el ${dia(D.ultimoPartido)}. Revisá si algo cambió antes de preguntar.`), bloque(`Para ${dt.n}`, T), bloque('Para los jugadores', J), bloque('Para todos', G), el('div', { class: 'acciones' }, botonCopiar([...T, ...J, ...G].map((x) => `- ${x[0]}`).join('\n'), 'Copiar todas', 'boton'))];
}
