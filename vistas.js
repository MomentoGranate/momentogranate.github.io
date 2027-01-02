import { susGoles } from './ficha.js';
import { penales as verPenales, penalesAtajados, tanda } from './penales.js';
import { linea, remontadas, abrirMarcador, loQueCobra } from './momentos.js';
import { dondeJuega, enUnaLinea, principal, pieDe } from './posiciones.js';
import { enLaHistoria } from './puestos.js';
import { laSemana } from './semana.js';
import { verJugador } from './enpartido.js';
import { partidoAPartido, rachaDe } from './porpartido.js';
import { el, poner, norm, miles, dec, dia, plural, signo, icono, quieto, botones, lista, mini, imagen, escudoLanus, delDia, papelitos, apellido, esEquipo, perezosa } from './util.js';
import { CARA_BAJA, CARA_MUY_BAJA } from './caras.js';
import { preguntaDeHoy } from './pregunta.js';
import { falta, alCompletar, D, C, P, era, FAMILIAS, oficiales, sumar, etapa, etapas, balance, racha, RACHAS, golesDe, jugadoresEn, agrupar, edadEn, filaEn, verdugos, primeros } from './datos.js';
import { botonFotos } from './fotos.js';
import { compartirFicha } from './enlaces.js';
import { citar, enFrase } from './cita.js';
import { hoyParaCompartir, hoyPaso } from './efemerides.js';
import { listaLugares } from './puestos.js';
import { afiche, curiosidades, datoDelDia, tarjetaDato, hitosDe, filaHito, verHito, proximo, fixture, cruceProximo, traerNoticias, listaNoticias, videos, porVistas, textuales, vistas, contadores, cuadroVideo, compartirFigurita } from './extras.js';
import { enVivo, yaMiro, alCambiar, marcadorVivo, reloj, losDeEllos, enJuego, minutoLiga, laTransmision } from './ahora.js';
import { deUnPartido, promedio } from './estadisticas.js';
import { numeroVivo, contadorYT, seguir } from './envivo.js';
import { zonas26 } from './temporada27.js';
import { tarjetas, delPartido, deJugador, resumenesDe } from './goles.js';
import { verEquipo, titularDe } from './equipotipo.js';
import { filtrar, plegar, porDecada, porAnio, cancha, loHizo, pelota, totales, hechos } from './piezas.js';
import { cruce, marcas } from './portadas.js';
import { percha, camisetaDelDia, oficialesDe } from './museo.js';
import { diaDePartido, partidoDeHoy, verDisponibles, suBaja } from './diapartido.js';
import { diaLargo } from './meses.js';
import { eventos as agenda } from './agenda.js';
import { hoyISO } from './extras.js';
import { juegosDeHoy } from './mesa.js';
import { invitaAlbum, invitaFormacion, invitaAvisos, invitaMi27, invitaDebut, paraQuedarse } from './invita.js';
import { aviso } from './anuncios.js';
import { carrera, porPuesto, puestoDe, puestoLibre, secPuesto, PUESTOS } from './carrera.js';
import { tablaDe } from './rendimiento.js';

// ---------- Memoria de filtros (se conserva al volver atrás) ----------
const memoria = {};
export const estado = (clave, base) => (memoria[clave] ??= { ...base });
// Al cambiar de época, los filtros por año vuelven a "toda la historia".
export const olvidarPeriodos = () => { for (const m of Object.values(memoria)) if (m.per) m.per = 'todo'; };

// ---------- Piezas ----------
export const cab = (titulo, sub, ...extra) => el('div', { class: 'cab' }, el('h1', { class: 'tit' }, titulo), sub && el('p', {}, sub), ...extra);
export const sec = (titulo, ...h) => el('section', { class: 'sec' }, el('h2', { class: 'tit' }, titulo), ...h);
export const nada = (t) => el('p', { class: 'nada' }, t);
export const enlace = (h, t, clase) => el('a', { href: h, class: clase }, t);
export const chip = (res) => el('span', { class: `chip ${res}`, title: { G: 'Ganó', E: 'Empató', P: 'Perdió' }[res] }, res);
export const cifra = (n, t, clase) => el('div', { class: `cifra ${clase ?? ''}` }, el('b', {}, typeof n === 'number' ? miles(n) : n), el('span', {}, t));
export const dato = (k, v) => (v ? el('div', {}, el('dt', {}, k), el('dd', {}, v)) : null);
export const mas = (n, fn) => n > 0 && el('button', { class: 'mas', type: 'button', onclick: fn }, `Ver más (${miles(n)})`);
const fuente = (p) => el('p', { class: 'pie' }, p && (p.vivo || D.vivos?.[p.id]) ? 'Datos en vivo de BSD (sports.bzzoiro.com). No son oficiales: el club publica su ficha después.' : `Fuente: estadísticas oficiales del club, consultadas el ${dia(D.consulta)}.`);
const nota = (b) => (b.nj ? el('p', { class: 'chica' }, `Incluye ${plural(b.nj, 'partido no jugado', 'partidos no jugados')}, como los cuenta el club.`) : null);

export const barra = (b) => el('div', { class: 'gep' }, [['g', 'G', 'ganados'], ['e', 'E', 'empatados'], ['p', 'P', 'perdidos']].map(([k, l, t]) => b[k] > 0 && el('div', { class: l, estilo: { 'flex-grow': b[k] }, title: `${b[k]} ${t}` }, el('b', {}, miles(b[k])), el('span', {}, l))));
// Saldo: partidos ganados menos perdidos, con su signo y su color.
export const saldo = (n, tag = 'td', ...h) => el(tag, { class: `saldo ${n > 0 ? 'mas-s' : n < 0 ? 'menos-s' : ''}` }, signo(n), ...h);
export const resumen = (b) => [barra(b), el('div', { class: 'cifras seis' }, cifra(b.pj, 'partidos'), cifra(signo(b.g - b.p), 'saldo (G - P)'), cifra(`${dec(b.ef, 0)}%`, 'de los puntos'), cifra(b.gf, 'goles a favor'), cifra(b.gc, 'en contra'), cifra(signo(b.dg), 'dif. de gol')), nota(b)];

export const marcador = (p) => (p.gl === null || p.gr === null ? (p.jugado ? 's/d' : 'no se jugó') : p.cond === 'V' ? `${p.gr}-${p.gl}` : `${p.gl}-${p.gr}`);
export const equipos = (p) => (p.cond === 'V' ? [p.R.n, 'Lanús'] : ['Lanús', p.R.n]);
const penales = (p) => (p.pl === null || p.pr === null ? '' : `${p.pl > p.pr ? 'Ganó' : 'Perdió'} ${p.pl}-${p.pr} por penales`);
export const fila = (p, extra) => { const [a, b] = equipos(p), v = p.cond === 'V', esc = (r) => (r ? mini(p.R) : el('span', { class: 'mini esc' }, escudoLanus())); return el('li', {}, el('a', { href: `#p/${p.id}`, class: 'partido' }, chip(p.res), el('div', {}, el('div', { class: 'cruce' }, esc(v), el('span', {}, a), el('b', {}, (v ? p.gr : p.gl) ?? '–'), esc(!v), el('span', {}, b), el('b', {}, (v ? p.gl : p.gr) ?? '–')), el('div', { class: 'sub' }, [dia(p.f), p.T.n, p.inst, !p.jugado ? 'No se jugó' : p.gl === null || p.gr === null ? 'Sin resultado' : '', penales(p)].filter(Boolean).join(' · ')), extra ? el('div', { class: 'sub fuerte' }, extra) : hechos(p)))); };
export const filas = (ps, extra) => (ps.length ? el('ul', { class: 'lista partidos' }, ps.map((p) => fila(p, extra?.(p)))) : nada('No hay partidos con esos filtros.'));
// Lista de partidos que se va abriendo de a poco, del más nuevo al más viejo.
export const listado = (ps, extra) => { const caja = el('div'), orden = [...ps].reverse(); let n = 30; const pintar = () => poner(caja, filas(orden.slice(0, n), extra), mas(orden.length - n, () => { n += 100; pintar(); })); pintar(); return caja; };

// Tira con los últimos cinco: resultado, escudo y fecha, del más nuevo al más viejo.
export const ultimos = (ps, extra) => el('div', { class: 'ultimos' }, ps.slice(-5).reverse().map((p) => el('a', { href: `#p/${p.id}`, 'aria-label': `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}, ${dia(p.f)}` }, chip(p.res), mini(p.R), el('b', {}, marcador(p)), extra ? extra(p) : el('small', {}, p.anio === D.anio ? dia(p.f).slice(0, 5) : `${dia(p.f).slice(0, 6)}${dia(p.f).slice(8)}`))));
export const listaVerdugos = (ps, tope = 10, clubes = true) => ranking(verdugos(ps).filter((x) => x.g > 1).map((x) => ({ n: x.n, e: clubes ? x.clubes[0][0] : null, h: x.ps.length === 1 ? `#p/${x.ps[0].id}` : `#r/${x.clubes[0][0].id}`, v: x.g, u: 'goles', s: [clubes && x.clubes.map(([r, n]) => (x.clubes.length > 1 ? `${r.n} (${n})` : r.n)).join(', '), x.a === x.z ? x.a : `${x.a} a ${x.z}`].filter(Boolean).join(' · ') })), tope);

export const tablaBal = (titulo, grupos) => el('div', { class: 'marco' }, el('table', { class: 'cuadro' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, titulo), ['PJ', 'G', 'E', 'P'].map((t) => el('th', { scope: 'col' }, t)), el('th', { scope: 'col', title: 'Saldo: ganados menos perdidos' }, '±'), ['GF', 'GC', 'DIF'].map((t) => el('th', { scope: 'col', class: 'ancha' }, t)), el('th', { scope: 'col' }, '%'))),
  el('tbody', {}, grupos.map(([n, ps, h]) => { const b = balance(ps); return el('tr', {}, el('td', {}, h ? enlace(h, n) : n), [b.pj, b.g, b.e, b.p].map((x) => el('td', { class: !x && 'cero' }, miles(x))), saldo(b.g - b.p), el('td', { class: 'ancha' }, miles(b.gf)), el('td', { class: 'ancha' }, miles(b.gc)), el('td', { class: 'ancha' }, signo(b.dg)), el('td', {}, dec(b.ef, 0))); }))));
const porCantidad = (m) => [...m].sort((a, b) => b[1].length - a[1].length);
const COND = [['L', 'Local'], ['V', 'Visitante'], ['N', 'Neutral']];
export const porCancha = (ps) => tablaBal('Condición', COND.map(([k, n]) => [n, ps.filter((p) => p.cond === k)]).filter((x) => x[1].length));
const porCompetencia = (ps) => tablaBal('Competencia', porCantidad(agrupar(ps, (p) => p.T.n)).map(([n, x]) => [n, x, `#c/${encodeURIComponent(n)}`]));
const conEsc = (r) => [mini(r), el('span', {}, r.n)];
const entidad = (titulo, letra, ps, clave, tope = 999) => tablaBal(titulo, porCantidad(agrupar(ps, clave)).slice(0, tope).map(([e, x]) => [letra === 'r' ? conEsc(e) : e.n, x, `#${letra}/${e.id}`]));

export const leyendaPlantel = () => el('p', { class: 'leyenda-plantel' }, el('i'), 'Plantel actual');
// Los tres primeros, con foto grande. x: { e: quién es, n, h, lugar, v, u, clase }
export const podio = (l, chico) => el('ol', { class: `podio ${chico ? 'chico' : ''}` }, l.map((x) => el('li', { class: x.clase }, el('a', { href: x.h, class: x.e.foto === 2 ? 'recorte' : x.e.foto && CARA_BAJA.has(x.e.id) ? `cara-baja ${CARA_MUY_BAJA.has(x.e.id) ? 'muy' : ''}` : '' }, x.e.foto ? imagen(x.e) : mini(x.e), el('span', { class: 'lugar-n' }, `${x.lugar}°`), el('span', { class: 'pie-podio' }, el('b', { class: 'tit' }, x.n), el('span', {}, el('b', {}, x.v), ` ${x.u ?? ''}`))))));
// items: { n, e, h, v, u, s, yo }. Con conPodio, los tres primeros van arriba con foto.
export const ranking = (items, tope = 10, conPodio = false) => {
  const caja = el('div'), num = (v) => (typeof v === 'number' ? miles(v) : v), plantel = (x) => (x.e?.pl?.sit === 'plantel' ? 'plantel' : ''), tres = conPodio && items.length > 4 && items.slice(0, 3).every((x) => x.e && x.h);
  const max = items.length > 1 && items.every((x) => typeof x.v === 'number' && x.v <= items[0].v && x.v > 0) ? items[0].v : 0, puesto = []; items.forEach((x, i) => { puesto[i] = i && x.v === items[i - 1].v ? puesto[i - 1] : i + 1; }); let n = tope;
  const fila = (x, i) => el('li', {}, el(x.h ? 'a' : 'div', { href: x.h, class: `puesto ${x.e ? 'con-mini' : ''} ${x.yo ? 'yo' : ''} ${plantel(x)}` }, el('span', { class: 'nro' }, puesto[i]), x.e && mini(x.e), el('div', {}, el('div', { class: 'nom' }, x.n), x.s && el('div', { class: 'sub' }, x.s), max > 0 && el('i', { class: 'largo', 'aria-hidden': 'true', estilo: { '--v': x.v / max } })), el('div', { class: 'n' }, num(x.v), x.u && el('small', {}, x.u))));
  const pintar = () => poner(caja, !items.length ? nada('Sin datos con esos filtros.') : [tres && podio(items.slice(0, 3).map((x, i) => ({ ...x, v: num(x.v), u: x.u === 'PJ' ? (x.v === 1 ? 'partido' : 'partidos') : x.u, lugar: puesto[i], clase: plantel(x) })), true), el('ol', { class: 'lista rank' }, items.slice(0, n).map((x, i) => (tres && i < 3 ? null : fila(x, i))))], mas(items.length - n, () => { n += 50; pintar(); }));
  pintar(); return caja;
};
export const deJug = (js, k, u, tope, conPodio) => ranking(js.filter((x) => x[k] > 0).sort((a, b) => b[k] - a[k] || (k === 'g' ? a.pj - b.pj : b.g - a.g)).map((x) => ({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: x[k], u, s: k === 'pj' ? `${x.gan}G ${x.emp}E ${x.per}P` : plural(x.pj, 'partido', 'partidos') })), tope, conPodio);

// La pestaña elegida queda siempre a la vista, aunque la tira no entre entera en el celular.
const aLaVista = (tira) => requestAnimationFrame(() => { const b = tira.querySelector('[aria-pressed=true]'); if (b) tira.scrollLeft = b.offsetLeft - tira.offsetLeft - (tira.clientWidth - b.offsetWidth) / 2; });
// Un bloque que necesita la segunda parte de los datos: ocupa su lugar y se llena cuando llega.
export const luego = (f, clase = '') => { if (!falta) return f(); const c = el('p', { class: `nada luego ${clase}` }, 'Cargando…'); alCompletar(() => { const t = el('div'); poner(t, f()); c.replaceWith(...t.childNodes); }); return c; };
export const pestanas = (clave, opciones, pintar) => { const e = estado(clave, { tab: opciones[0][0] }), caja = el('div'), barraP = el('div', { class: 'pestanas', role: 'group', 'aria-label': 'Secciones' }); let act = opciones.some((o) => o[0] === e.tab) ? e.tab : opciones[0][0]; const ir = (tocada) => { poner(barraP, opciones.map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === act), onclick: () => { e.tab = act = v; ir(true); } }, t))); aLaVista(barraP); if (tocada && falta) { poner(caja, el('p', { class: 'nada' }, 'Cargando…')); alCompletar(() => ir()); } else poner(caja, pintar(act)); }; ir(); return [barraP, caja]; };

// ---------- Filtros comunes ----------
const decadas = () => { const a = []; for (let y = Math.floor(D.anio / 10) * 10; y >= 1910; y -= 10) a.push([`d${y}`, `${y} a ${y + 9}`]); return a; };
const periodos = () => [['todo', 'Toda la historia'], { grupo: 'Por década', opciones: decadas() }, { grupo: 'Por año', opciones: [...new Set(D.T.filter((t) => t.oficial).map((t) => t.anio))].sort((a, b) => b - a).map((a) => [String(a), String(a)]) }];
const enPeriodo = (v) => (v === 'todo' ? () => true : v[0] === 'd' ? (a) => a >= +v.slice(1) && a <= +v.slice(1) + 9 : (a) => a === +v);
const competencias = () => [['todas', 'Todas'], { grupo: 'Por tipo', opciones: FAMILIAS.map(([k, t]) => [`f:${k}`, t]) }, { grupo: 'Por competencia', opciones: [...new Set(D.T.filter((t) => t.oficial).map((t) => t.n))].sort((a, b) => a.localeCompare(b, 'es')).map((n) => [`n:${n}`, n]) }];
const enCompetencia = (v) => (v === 'todas' ? () => true : v[0] === 'f' ? (t) => t.fam === v.slice(2) : (t) => t.n === v.slice(2));
const filtroT = (e) => { const a = enPeriodo(e.per), b = enCompetencia(e.comp); return (t) => t.oficial && a(t.anio, t) && b(t); };

// ---------- Inicio ----------
const enAnio = (j, a) => sumar(j.of.filter((f) => D.T[f[0]].anio === a))[C.pj];
// Resultados del buscador, por tipo.
export function resultadosDe(q) {
  const pal = norm(q).split(/\s+/).filter(Boolean), va = (b2) => pal.every((p) => b2.includes(p));
  const g = (titulo, items) => items.length > 0 && sec(titulo, el('ul', { class: 'lista' }, items.slice(0, 8).map(([h, n, s, v, u]) => el('li', {}, el('a', { href: h, class: 'puesto simple' }, el('div', {}, el('div', { class: 'nom' }, n), el('div', { class: 'sub' }, s)), el('div', { class: 'n' }, miles(v), el('small', {}, u)))))), items.length > 8 && el('p', { class: 'chica' }, `Hay ${miles(items.length - 8)} más: escribí un poco más para achicar la lista.`));
  const n = (x) => x.ps.filter((p) => p.T.oficial).length, ent = (l, letra, s) => l.filter((x) => va(x.b)).map((x) => [`#${letra}/${x.id}`, x.n, s(x), n(x), 'PJ']).sort((a, z) => z[3] - a[3]);
  const r = [g('Jugadores', D.J.filter((j) => va(j.b)).sort((x, y) => y.t[C.pj] - x.t[C.pj]).map((j) => [`#j/${j.id}`, j.n, j.pos, j.t[C.pj], 'PJ'])), g('Rivales', ent(D.R, 'r', (x) => { const z = balance(x.ps.filter((p) => p.T.oficial)); return `${z.g}G ${z.e}E ${z.p}P`; })), g('Torneos', D.T.filter((t) => t.oficial && va(norm(`${t.n} ${t.anio}`))).sort((x, y) => y.anio - x.anio).map((t) => [`#t/${t.id}`, `${t.n} ${t.anio}`, t.campania || t.resultado, t.ps.length, 'PJ'])), g('Técnicos', ent(D.DT, 'dt', () => 'Técnico')), g('Árbitros', ent(D.A, 'a', () => 'Árbitro')), g('Estadios', ent(D.E, 'e', (x) => x.pais))].filter(Boolean);
  return r.length ? r : nada('No encontré nada con ese nombre.');
}

export function inicio(raiz, modo) {
  const hoy = new Date(), md = `${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  const anio = P.filter((p) => p.T.oficial && p.T.anio === D.anio), b = balance(anio), js = jugadoresEn(anio), ult = oficiales().at(-1);
  const e = estado('buscar', { q: '' }), abajo = el('div');
  const caja = el('input', { type: 'search', id: 'buscar', placeholder: 'Jugador, rival, torneo, técnico…', 'aria-label': 'Buscar en toda la página', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  caja.value = e.q; caja.addEventListener('input', () => { e.q = caja.value; pintar(); });
  const efem = P.filter((p) => p.jugado && p.T.oficial && p.f.slice(5) === md).reverse();
  const enTarjeta = hoyPaso().slice(0, 3), cumple = D.J.filter((j) => j.nac?.slice(5) === md && j.t[C.pj] >= 20 && !enTarjeta.some((x) => x.tipo === 'Nacimiento' && x.t.startsWith(`Nació ${j.n},`))).sort((x, y) => y.t[C.pj] - x.t[C.pj]);
  const titulos = D.T.filter((t) => t.titulo === 'principal');
  const px = proximo(), hit = hitosDe(4), noti = el('div'); if (esEquipo()) traerNoticias().then((l) => l.length && poner(noti, sec('Noticias', listaNoticias(l.slice(0, 6)), enlace('#noticias', 'Más noticias, otras disciplinas y calendario', 'ver'))));
  const anioCon = b.pj >= 15 ? D.anio : D.anio - 1, caras = D.J.filter((j) => j.foto === 2 && ['plantel', 'vuelve'].includes(j.pl?.sit) && enAnio(j, anioCon) >= 10), fig = caras[delDia(caras.length)] ?? D.J.find((j) => j.foto), num = sumar(fig.of.filter((f) => D.T[f[0]].anio === anioCon));
  const top = porVistas(D.videos), prueba = modo === 'partido', juega = prueba || partidoDeHoy(), semana = agenda(hoyISO(), 14).filter((x) => x.f <= hoyISO() || x.tipo !== 'contrato').slice(0, 6), dichos = D.videos.filter((v) => v[10]), res = resumenesDe((p) => p.res === 'G'), vencen = D.plantel.filter((p) => p.sit === 'plantel' && p.hasta === `${md.slice(0, 2)}/${hoy.getFullYear()}`).map((p) => [D.J[p.j], p]);
  const hoyFue = () => sec('Un día como hoy', hoyParaCompartir(), efem.length || cumple.length ? [efem.length ? [filas(efem.slice(0, 6)), efem.length > 6 && el('p', { class: 'chica' }, `Y ${efem.length - 6} partidos más en esta fecha.`)] : null, cumple.length ? el('div', { class: 'caras' }, cumple.map((j) => el('a', { href: `#j/${j.id}` }, j.foto ? imagen(j) : el('span', { class: 'letra' }, j.n[0]), el('span', {}, j.n), el('small', { class: 'sub' }, `Nació en ${j.nac.slice(0, 4)}`)))) : null] : enTarjeta.length ? null : nada('Lanús no jugó partidos oficiales en esta fecha.'));
  const llega = () => sec('Cómo llega Lanús', ultimos(oficiales()));
  // Los otros partidos de la fecha, mientras se juegan.
  const fecha = () => { const c = el('div'), ver = () => { const l = enJuego(); poner(c, l.length > 0 && sec('En juego ahora', el('ul', { class: 'lista cruces27' }, l.map(({ a, b, x }) => el('li', {}, el('span', { class: 'loc' }, a[1]), a[2] === null ? el('span') : mini(D.R[a[2]]), el('b', { class: 'res27' }, `${x[0]}-${x[1]}`, el('small', {}, minutoLiga(x))), b[2] === null ? el('span') : mini(D.R[b[2]]), el('span', {}, b[1])))), enlace('#torneos27', 'La tabla, al minuto', 'ver'))); }; ver(); return alCambiar(c, ver); };
  const portada = () => juega ? [diaDePartido(prueba), invitaAvisos(), fecha(), aviso(), invitaFormacion(), juegosDeHoy(), invitaAlbum(), preguntaDeHoy(), paraQuedarse(), hoyFue(), fuente()] : [
    fecha(), laSemana(), invitaAvisos(), invitaFormacion(), invitaDebut(), invitaMi27(), juegosDeHoy(), invitaAlbum(), paraQuedarse(), preguntaDeHoy(), aviso(),
    el('div', { class: 'portal' }, el('div', {}, noti, sec('El dato del día', tarjetaDato(datoDelDia()), enlace('#datos', `Ver los ${miles(curiosidades().length)} datos`, 'ver')), !esEquipo() && llega()), el('div', {}, esEquipo() && llega(), hoyFue())),
    sec('El plantel', plantilla(), enlace('#plantel', 'Plantel y contratos', 'ver')),
    el('div', { class: 'franja granate' }, sec(`Temporada ${D.anio}`, resumen(b), enlace(`#anio/${D.anio}`, 'El año en números', 'ver'))),
    sec(`Lo mejor de ${D.anio}`, el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goleadores'), deJug(js, 'g', 'goles', 5)), el('div', {}, el('h3', {}, 'Más partidos'), deJug(js, 'pj', 'PJ', 5)))),
    el('div', { class: 'franja oscura' }, sec('Momento Granate', el('div', { class: 'canal' }, contadorYT(), contadores(true)), videos([top.find((v) => v[2] === 'transmision'), top.find((v) => v[2] === 'programa'), top.find((v) => v[2] === 'entrevista'), top.find((v) => v[2] === 'reaccion')].filter(Boolean)), enlace('#mg', 'Transmisiones, programas, cortos y textuales', 'ver'))),
    el('div', { class: 'dos' }, el('div', {}, semana.length > 0 && sec('Lo que se viene', el('ul', { class: 'lista' }, semana.map((x) => el('li', {}, el('a', { href: x.h, class: 'cal27' }, el('b', {}, dia(x.f).slice(0, 5)), el('div', {}, el('div', { class: 'nom' }, x.t), x.s && el('div', { class: 'sub' }, x.s)))))), enlace('#proximo', 'El calendario', 'ver')),
      vencen.length > 0 && sec('Contratos que vencen este mes', el('ul', { class: 'lista' }, vencen.map(([j, p]) => el('li', {}, el('a', { href: `#j/${j.id}`, class: 'hito' }, mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, p.contrato || 'Falta saber si renueva')), el('div'))))))),
    el('div', {}, hit.length > 0 && sec('Cerca de un récord', el('ul', { class: 'lista' }, hit.map(filaHito)), enlace('#hitos', 'Ver todos', 'ver')), sec('Del ropero', camisetaDelDia(), enlace('#camisetas', `Ver las ${D.C.length} camisetas`, 'ver')))),
    el('div', { class: 'dos' }, res.length > 0 && sec('Un triunfo para volver a ver', tarjetas([res[delDia(res.length, 8)]])), dichos.length > 0 && sec('Lo dijo en Momento Granate', textuales([dichos[delDia(dichos.length, 2)]]))),
    el('div', { class: 'franja granate' }, sec('Los títulos', el('div', { class: 'estrellas' }, titulos.sort((x, y) => x.anio - y.anio).map((t) => enlace(`#t/${t.id}`, [el('b', {}, t.anio), el('span', {}, t.n)]))), enlace('#historia', 'Ver la línea de tiempo', 'ver'))),
    sec('Más para ver', el('div', { class: 'accesos' }, [['#goles', 'Goles en video', 'Los resúmenes, desde 2007'], ['#camisetas', 'Camisetas', 'Todas, desde 1915'], ['#glorias', 'Glorias', 'Leyendas, ídolos y selección'], ['#rendimiento', 'Rendimiento', 'Los números de cada jugador']].map(([h, t, s]) => el('a', { href: h }, el('b', { class: 'tit' }, t), el('span', {}, s))))),];
  // El próximo partido va adentro de la tapa, para que el humo sea uno solo. Mientras se busca, se esconde.
  const viene = !juega && px && el('div', { class: 'que-viene' }, cruceProximo(px), enlace('#proximo', 'Calendario completo', 'ver'));
  const pintar = () => { const busca = norm(e.q).trim().length > 1; if (viene) viene.hidden = busca || !!enVivo(); poner(abajo, busca ? resultadosDe(e.q) : portada()); };
  poner(raiz, el('h1', { class: 'oculto' }, 'Momento Granate'), el('div', { class: `tapa ${juega ? 'juega' : ''}` }, !juega && marcadorVivo(), !juega && laTransmision(), !juega && portadas({ fig, num, anioCon, px, b, js, efem, hit }), el('div', { class: 'buscar' }, icono('buscar'), caja), viene), abajo);
  pintar(); if (viene) alCambiar(viene, () => { viene.hidden = norm(e.q).trim().length > 1 || !!enVivo(); });
}

// Las tres transmisiones con más vistas: se ven ahí mismo y se elige cuál.
function masVistas(vs) {
  const caja = el('div', { class: 'afiche masvista' });
  const pintar = (k) => {
    const v = vs[k], p = P.find((x) => x.id === v[4]), t = p ? `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}` : 'Transmisión de Lanús', foto = (x, q) => el('img', { src: `https://i.ytimg.com/vi/${x[0]}/${q}.jpg`, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() });
    const m = el('div', { class: 'pantalla' }), lado = (R) => (R ? mini(R) : escudoLanus('esc-c')); m.append(el('button', { type: 'button', 'aria-label': `Ver ${t}`, onclick: () => poner(m, cuadroVideo(v[0], t)) }, foto(v, 'maxresdefault'), el('span', { class: 'play' })));
    poner(caja, el('span', { class: 'rotulo' }, ['Nuestra transmisión más vista', 'La segunda más vista', 'La tercera más vista'][k]), m, el('div', { class: 'mv-dato' }, el('div', { class: 'mv-num tit' }, numeroVivo(v[0], v[9]), el('span', {}, 'vistas')), p && el('a', { href: `#p/${p.id}` }, el('span', { class: 'mv-cruce tit' }, lado(p.cond === 'V' ? p.R : null), marcador(p), lado(p.cond === 'V' ? null : p.R)), el('small', {}, `${p.T.n}, ${dia(p.f)}`))),
      el('div', { class: 'mv-otras' }, vs.map((x, i) => el('button', { type: 'button', 'aria-pressed': String(i === k), 'aria-label': `Transmisión ${i + 1} de ${vs.length}`, onclick: () => pintar(i) }, foto(x, 'mqdefault')))));
  };
  seguir(vs.map((v) => v[0])); pintar(0); return caja;
}

// El plantel en fila, con las fotos de estudio.
const plantilla = () => el('div', { class: 'plantilla' }, D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null && D.J[p.j].foto === 2).sort((x, y) => (+x.num || 99) - (+y.num || 99)).map((p) => el('a', { href: `#j/${D.J[p.j].id}`, class: 'figurin' }, el('i', { 'aria-hidden': 'true' }, p.num), imagen(D.J[p.j]), el('b', { class: 'tit' }, apellido(D.J[p.j].n, primeros())))).map(perezosa));

// ---------- Portadas: se pasan con el dedo y cada día empieza por una distinta ----------
function portadas({ fig, num, anioCon, px, b, js, efem }) {
  const tapa = (h, rotulo, foto, grande, titulo, texto, clase = '') => el('a', { href: h, class: `afiche ${foto?.foto ? 'con-foto' : ''} ${foto?.foto === 2 ? 'recorte' : ''} ${clase}` }, grande !== null && el('span', { class: 'letrota', 'aria-hidden': 'true' }, grande), foto?.foto && el('div', { class: 'retrato' }, imagen(foto)), el('div', { class: 'texto' }, el('span', { class: 'rotulo' }, rotulo), el('h2', { class: 'tit' }, titulo), el('p', {}, texto)));
  const conFoto = (l) => l.filter((x) => x.e?.foto && x.e.k !== 'r'), delDiaDe = (l, s) => l[delDia(l.length, s)], l = [];
  const ap = apellido(fig.n, primeros()), figura = tapa(`#j/${fig.id}`, 'La figura del día', fig, ap, fig.n, fig.arquero ? `${plural(num[C.pj], 'partido', 'partidos')} y ${plural(num[C.vi], 'valla invicta', 'vallas invictas')} en ${anioCon}` : `${plural(num[C.pj], 'partido', 'partidos')} y ${plural(num[C.g], 'gol', 'goles')} en ${anioCon}`, 'gigante'); figura.firstChild.style.setProperty('--letras', Math.max(5, ap.length)); l.push(figura);
  const h = delDiaDe(conFoto(hitosDe()).filter((x) => x.e !== fig).slice(0, 8), 1); if (h) l.push(tapa(verHito(h), 'Cerca de un récord', h.e, h.falta, `${h.falta === 1 ? 'Le falta' : 'Le faltan'} ${h.falta} ${h.u}`, `${h.e.n}, para ${h.t}. ${h.s}.`));
  const vs = porVistas(D.videos.filter((x) => x[2] === 'transmision')).slice(0, 3); if (vs.length) l.push(masVistas(vs));
  const rec = [['pj', 'El que más jugó', 'partidos con la camiseta de Lanús'], ['g', 'El máximo goleador', 'goles en partidos oficiales'], ['vi', 'El rey del cero', 'vallas invictas'], ['a', 'El que más asistió', 'asistencias cargadas'], ['pen', 'El dueño de los penales', 'goles de penal']], [k, rt, tx] = rec[delDia(rec.length, 3)], j = D.J.filter((x) => k !== 'g' || !x.arquero).sort((x, y) => y.t[C[k]] - x.t[C[k]])[0]; l.push(tapa(`#j/${j.id}`, 'Récord histórico', j, miles(j.t[C[k]]), j.n, `${rt}: ${miles(j.t[C[k]])} ${tx}.`, 'cifra-larga'));
  const golea = [...js].sort((x, y) => y.g - x.g)[0]?.j; l.push(el('a', { href: `#anio/${D.anio}`, class: `afiche numeros ${golea?.foto ? 'con-foto' : ''} ${golea?.foto === 2 ? 'recorte' : ''}` }, golea?.foto && el('div', { class: 'retrato' }, imagen(golea)), el('div', { class: 'texto' }, el('span', { class: 'rotulo' }, `El año en números`), el('h2', { class: 'tit' }, D.anio), el('div', { class: 'trio' }, [[b.g, 'ganados'], [b.e, 'empatados'], [b.p, 'perdidos']].map(([n, t]) => el('div', {}, el('b', {}, n), el('span', {}, t)))), el('p', {}, `${b.gf} goles a favor y ${b.gc} en contra. Goleador: ${golea?.n}.`))));
  const deHoy = conFoto(hoyPaso()).find((x) => x.e !== fig), c = deHoy ?? delDiaDe(conFoto(curiosidades()), 4); if (c) l.push(tapa(c.h, deHoy ? `Un día como hoy, en ${c.a}` : 'El dato', c.e, null, c.t, '', 'frase'));
  const t = delDiaDe(D.T.filter((x) => x.titulo === 'principal'), 5), go = jugadoresEn(t.ps).sort((x, y) => y.g - x.g || y.pj - x.pj).map((x) => x.j).find((x) => x.foto && ![j, fig, h?.e, c?.e].includes(x)); l.push(tapa(`#t/${t.id}`, 'Para siempre', go, t.anio, 'Campeón', `${t.n} ${t.anio}.${go?.foto ? ` En la foto, ${go.n}.` : ''}`, 'cifra-larga'));
  // Solo partidos con marcador, y ganados o empatados: si no hay, no va esta portada.
  const conM = efem.filter((p) => p.gl !== null && p.gr !== null), ef = conM.find((p) => p.res === 'G') ?? conM.find((p) => p.res === 'E'); if (ef) l.push(el('a', { href: `#p/${ef.id}`, class: 'afiche choque' }, el('span', { class: 'rotulo' }, `Un día como hoy, en ${ef.anio}`), cruce(ef.R, el('span', { class: 'entre' }, el('b', {}, marcador(ef))), ef.cond === 'V', 'h2'), el('p', {}, `${ef.T.n}, ${dia(ef.f)}`)));
  if (px) l.splice(1, 0, el('div', { class: 'afiche cruce-tapa' }, el('span', { class: 'rotulo' }, 'Lo que viene'), cruceProximo(px), el('p', {}, `${px.R ? balance(px.R.ps.filter((p) => p.T.oficial)).pj : 0} partidos en la historia. Tocá para ver la previa.`)));
  const ini = 1 + delDia(l.length - 1, 6), orden = [l[0], ...[...l.slice(ini), ...l.slice(1, ini)].map(perezosa)], pista = el('div', { class: 'pista', tabindex: '0', role: 'group', 'aria-label': 'Portadas' }, orden), puntos = el('div', { class: 'puntos' }, orden.map((_, i) => el('button', { type: 'button', 'aria-label': `Portada ${i + 1} de ${orden.length}`, onclick: () => { quietas = true; ir(i); } })));
  let quietas = quieto(), en = 0;
  const ir = (i) => pista.scrollTo({ left: i * pista.clientWidth, behavior: quieto() ? 'auto' : 'smooth' }), marcar = () => { en = Math.round(pista.scrollLeft / (pista.clientWidth || 1)); if (pista.isConnected) for (const i of orden[en + 1]?.querySelectorAll('img') ?? []) i.loading = 'eager'; /* la que sigue se va bajando */ [...puntos.children].forEach((x, i) => x.setAttribute('aria-current', String(i === en))); };
  pista.addEventListener('scroll', marcar, { passive: true }); for (const ev of ['pointerdown', 'wheel', 'focusin', 'keydown']) pista.addEventListener(ev, () => { quietas = true; }, { passive: true }); marcar();
  const reloj = setInterval(() => { if (quietas || (!pista.isConnected && en)) { clearInterval(reloj); return; } if (pista.isConnected && !document.hidden && scrollY < 200) ir((en + 1) % orden.length); }, 6000);
  return [pista, puntos];
}

// ---------- Jugadores ----------
const ORDEN = { lin: ['Posición', ''], pj: ['Partidos', 'PJ'], g: ['Goles', 'goles'], prom: ['Goles por partido', 'por PJ'], a: ['Asistencias', 'asist.'], tit: ['Titularidades', 'titular'], min: ['Minutos', 'min'], gan: ['Triunfos', 'ganados'], ef: ['% de triunfos', '% ganó'], ta: ['Amarillas', 'amarillas'], tr: ['Rojas', 'rojas'], vi: ['Vallas invictas', 'invictas'], az: ['Nombre', ''] };
export function jugadores(raiz) {
  const e = estado('jugadores', { q: '', per: era === 'amat' ? 'todo' : String(D.anio), comp: 'todas', pos: '', rec: '', ord: era === 'amat' ? 'pj' : 'lin', n: 60 }), cuerpo = el('div');
  const caja = el('input', { type: 'search', placeholder: 'Buscar por nombre', 'aria-label': 'Buscar por nombre', autocomplete: 'off', spellcheck: 'false' }); caja.value = e.q;
  caja.addEventListener('input', () => { e.q = caja.value; e.n = 60; pintar(); });
  const filtros = el('div', { class: 'filtros' });
  const pone = (k) => (v) => { if (k === 'per' && ['lin', 'pj'].includes(e.ord)) e.ord = /^\d/.test(v) ? 'lin' : 'pj'; e[k] = v; e.n = 60; pintar(); };
  const pintar = () => {
    poner(filtros, lista('Período', periodos(), e.per, pone('per')), lista('Competencia', competencias(), e.comp, pone('comp')), lista('Posición', [['', 'Todas'], ['Arquero', 'Arqueros'], ['Defensor', 'Defensores'], ['Mediocampista', 'Mediocampistas'], ['Delantero', 'Delanteros']], e.pos, pone('pos')), lista('Reconocimiento', [['', 'Todos'], ['sel', 'Jugaron en su selección'], ['Leyenda', 'Leyendas'], ['Ídolo', 'Ídolos'], ['Referente', 'Referentes']], e.rec, (v) => { if (v) { e.per = 'todo'; if (e.ord === 'lin') e.ord = 'pj'; } pone('rec')(v); }), lista('Ordenar por', Object.entries(ORDEN).map(([k, v]) => [k, v[0]]), e.ord, pone('ord')));
    const va = filtroT(e), pal = norm(e.q).split(/\s+/).filter(Boolean), min = ['prom', 'ef'].includes(e.ord) ? (/^\d/.test(e.per) ? 5 : 20) : 1;
    const val = { prom: (s) => s[C.g] / s[C.pj], ef: (s) => (100 * s[C.gan]) / s[C.pj] }[e.ord] ?? ((s) => s[C[e.ord === 'lin' ? 'pj' : e.ord]]);
    let l = D.J.filter((j) => (!e.pos || j.puesto === e.pos) && (!e.rec || (e.rec === 'sel' ? j.seleccion : j.honor === e.rec)) && (e.ord !== 'vi' || j.arquero) && !(j.arquero && ['g', 'prom'].includes(e.ord)) && pal.every((p) => j.b.includes(p))).map((j) => ({ j, s: sumar(j.of.filter((f) => va(D.T[f[0]]))) })).filter((x) => x.s[C.pj] >= min);
    l.sort(e.ord === 'az' ? (a, b) => a.j.n.localeCompare(b.j.n, 'es') : (a, b) => val(b.s) - val(a.s) || b.s[C.pj] - a.s[C.pj]);
    const seg = e.ord === 'lin' || e.ord === 'pj' || e.ord === 'az' ? null : (x) => [e.ord === 'prom' ? dec(val(x.s)) : e.ord === 'ef' ? dec(val(x.s), 0) : miles(val(x.s)), ORDEN[e.ord][1]];
    const comun = (x) => (x.j.arquero ? [miles(x.s[C.vi]), 'invictas'] : [miles(x.s[C.g]), 'goles']);
    poner(cuerpo, el('p', { class: 'chica' }, plural(l.length, 'jugador', 'jugadores'), min > 1 && ` con ${min} partidos o más`, ['a', 'ta', 'tr'].includes(e.ord) && '. En los años viejos faltan asistencias y tarjetas'),
      !l.length ? nada('No hay jugadores con esos filtros.') : e.ord === 'lin' ? porPuesto(l, va).map(([t, g]) => secPuesto(t, renglones(g))) : renglones(l.slice(0, e.n)), e.ord !== 'lin' && mas(l.length - e.n, () => { e.n += 200; pintar(); }), fuente());
    function renglones(g) { return el('ol', { class: 'lista rank' }, g.map((x, i) => { const [v, u] = (seg ?? comun)(x); return el('li', {}, el('a', { href: `#j/${x.j.id}`, class: 'puesto doble con-mini' }, el('span', { class: 'nro' }, i + 1), mini(x.j), el('div', {}, el('div', { class: 'nom' }, x.j.n), el('div', { class: 'sub' }, x.j.pos), totales(x.s)), el('div', { class: 'n' }, miles(x.s[C.pj]), el('small', {}, 'PJ')), el('div', { class: 'n' }, v, el('small', {}, u)))); })); }
  };
  poner(raiz, cab('Jugadores', 'Partidos oficiales en Lanús'), el('div', { class: 'buscar chico' }, icono('buscar'), caja), filtrar(filtros), cuerpo);
  pintar();
}

// Para los que se fueron y volvieron: los números de cada paso por el club, el último primero.
function porEtapa(j) {
  const l = etapas(j); if (l.length < 2) return null;
  return sec('Etapa por etapa', el('div', { class: 'etapas' }, l.map(({ a, b, t }, i) => {
    const va = (p) => p.T.oficial && p.anio >= a && p.anio <= b, s = filaEn(j, va), ps = j.ap.filter(([p, x]) => x[1] !== 2 && va(p)).map((x) => x[0]).sort((x, y) => x.i - y.i), n = (c) => s[C[c]];
    return el('article', {}, el('h3', { class: 'tit' }, t), el('p', { class: 'chica' }, ps.length === 1 ? `Jugó el ${dia(ps[0].f)} contra ${ps[0].R.n}.` : i ? `Volvió el ${dia(ps[0].f)} contra ${ps[0].R.n}.` : `Desde el ${dia(ps[0].f)} hasta el ${dia(ps.at(-1).f)}.`),
      el('div', { class: 'cifras' }, cifra(n('pj'), n('pj') === 1 ? 'partido' : 'partidos'), cifra(n('tit'), 'de titular'), j.arquero ? [cifra(n('gc'), 'recibidos'), cifra(n('vi'), 'invictas')] : [cifra(n('g'), n('g') === 1 ? 'gol' : 'goles'), cifra(n('a'), 'asistencias')]), barra(balance(ps)),
      el('p', { class: 'chica' }, [n('min') && `${miles(n('min'))} minutos${n('sinMin') ? ' (incompleto)' : ''}`, plural(n('ta'), 'amarilla', 'amarillas'), plural(n('tr'), 'roja', 'rojas'), n('pen') && plural(n('pen'), 'gol de penal', 'goles de penal')].filter(Boolean).join(' · ')));
  }).reverse()));
}
// La edad de hoy va solo en los que siguen o jugaron hace poco: de los más antiguos no se sabe si viven.
const edadHoy = (j) => (j.nac && (j.pl || (j.ap.findLast(([p, a]) => a[1] !== 2 && p.T.oficial)?.[0].anio ?? 0) >= D.anio - 20) ? edadEn(j.nac, hoyISO()) : null);
// Las cabeceras de las fichas van aparte porque también las usa herramientas/livianas.mjs: cada dirección propia la trae ya escrita.
const cabezaJ = (j) => { const t = j.t, A = j.arquero, pl = j.pl, edad = edadHoy(j); return afiche(j, pl?.num && el('span', { class: 'dorsalote', 'aria-hidden': 'true' }, pl.num), el('h1', { class: 'tit' }, j.n), j.honor && el('span', { class: 'sello principal' }, `${j.honor} del club`), el('p', {}, [j.apodo && `“${j.apodo}”`, principal(j) || j.pos, pieDe(j), edad && `${edad} años`, etapa(j), pl?.sit === 'cedido' && `Cedido en ${pl.club}`].filter(Boolean).join(' · ')), t[C.pj] + t[C.g] > 0 && el('div', { class: 'cifras' }, cifra(t[C.pj], 'partidos'), ...(A ? [cifra(t[C.gc], 'goles recibidos'), cifra(t[C.vi], 'vallas invictas')] : [cifra(t[C.g], 'goles'), cifra(t[C.a], 'asistencias')]), cifra(t[C.tit], 'de titular'))); };
const cabezaR = (x, entre, numeros) => el('div', { class: 'afiche choque' }, cruce(x, entre), numeros, (x.id === 'banfield' || x.pais !== 'Argentina') && el('p', {}, x.id === 'banfield' ? 'El clásico del sur' : x.pais));
const cabezaE = (x, letra) => afiche(x, el('h1', { class: 'tit' }, x.n), el('p', {}, { dt: 'Técnico de Lanús', a: 'Árbitro', e: x.pais }[letra]));
const cabezaP = (p) => { const [a, b] = equipos(p), nom = (x) => (typeof x === 'number' ? enlace(`#j/${D.J[x].id}`, D.J[x].n) : x || 'Sin dato'), lado = (r, n) => el('span', {}, r ? r.foto && imagen(r, 'esc-g') : escudoLanus('esc-g'), n); return el('div', { class: 'ficha marcador' }, el('p', {}, [p.T.id ? enlace(`#t/${p.T.id}`, `${p.T.n} ${p.T.anio}`) : `${p.T.n} ${p.T.anio}`, p.inst && ` · ${p.inst}`]), el('h1', { class: 'tit' }, p.cond === 'V' ? lado(p.R, a) : lado(null, a), el('b', {}, p.vivo && (p.gl === null || p.vivo.fase === 'antes') ? 'vs' : marcador(p)), p.cond === 'V' ? lado(null, b) : lado(p.R, b)), p.goles.length > 0 && el('div', { class: 'autores' }, (p.cond === 'V' ? [1, 0] : [0, 1]).map((q) => el('ul', { 'aria-label': `Goles de ${q ? p.R.n : 'Lanús'}` }, [...agrupar(p.goles.filter((g) => g[0] === q), (g) => g[2] || 'Sin dato')].map(([k, gs]) => el('li', {}, pelota(), ' ', nom(k), ' ', gs.map((g) => `${g[1] ? `${g[1]}'` : ''}${g[3] ? ' (p)' : ''}${g[4] ? ' (e/c)' : ''}`.trim()).filter(Boolean).join(', ')))))), p.vivo ? el('p', {}, reloj(p.vivo), penales(p) && ` · ${penales(p)}`) : el('p', {}, chip(p.res), ' ', [penales(p), p.alargue && 'Con alargue', { suspendido: 'Partido suspendido', puntos_por_escritorio: 'Puntos por escritorio', no_jugado: 'No se jugó', marcador_desconocido: 'Marcador desconocido' }[p.sit]].filter(Boolean).join(' · '))); };
export const cabezas = {
  j: (id) => cabezaJ(D.J.find((x) => x.id === id)), p: (id) => cabezaP(P.find((x) => x.id === id)), dt: (id) => cabezaE(D.DT.find((x) => x.id === id), 'dt'),
  r: (id) => { const x = D.R.find((y) => y.id === id), ps = x.ps.filter((p) => p.T.oficial); return cabezaR(x, el('span', { class: 'entre' }, el('b', {}, miles(ps.length)), ps.length === 1 ? 'partido' : 'partidos'), el('div', {}, marcas(balance(ps), x))); },
};
export function jugador(raiz, id) {
  const j = D.J.find((x) => x.id === id); if (!j) return false;
  const t = j.t, A = j.arquero, pl = j.pl, jug = j.ap.filter(([p, a]) => a[1] !== 2), of = jug.filter(([p]) => p.T.oficial), ps = of.map((x) => x[0]);
  const edad = edadHoy(j);
  const conGol = of.filter(([p]) => golesDe(p, j.i));
  const ganados = D.T.filter((x) => (x.titulo === 'principal' || x.titulo === 'ascenso') && j.of.some((f) => f[0] === x.i && f[C.pj + 1] > 0));
  const COLS = A ? [['PJ', 'pj'], ['TIT', 'tit'], ['GR', 'gc'], ['VI', 'vi'], ['TA', 'ta'], ['TR', 'tr']] : [['PJ', 'pj'], ['TIT', 'tit'], ['G', 'g'], ['A', 'a'], ['TA', 'ta'], ['TR', 'tr']];
  const cel = (s, tag) => COLS.map(([, c]) => el(tag, { class: !s[C[c]] && 'cero' }, miles(s[C[c]])));
  const cuadro = (fs, modo) => {
    const v = fs.filter((f) => f[C.pj + 1] || f[C.g + 1]), r = [];
    if (modo === 'anio') for (const a of [...new Set(v.map((f) => D.T[f[0]].anio))].sort((x, y) => y - x)) { const d = v.filter((f) => D.T[f[0]].anio === a); r.push(el('tr', { class: 'anio' }, el('th', { scope: 'row' }, a), cel(sumar(d), 'th')), ...d.map((f) => el('tr', {}, el('td', {}, enlace(`#t/${D.T[f[0]].id}`, D.T[f[0]].n)), cel(f.slice(1), 'td')))); }
    else for (const [k, d] of [...agrupar(v, (f) => D.T[f[0]].n)].map(([k, d]) => [k, sumar(d)]).sort((x, y) => y[1][C.pj] - x[1][C.pj])) r.push(el('tr', {}, el('td', {}, k), cel(d, 'td')));
    return el('div', { class: 'marco' }, el('table', { class: 'cuadro' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, modo === 'anio' ? 'Temporada' : 'Competencia'), COLS.map(([n]) => el('th', { scope: 'col' }, n)))), el('tbody', {}, r, el('tr', { class: 'total' }, el('th', { scope: 'row' }, 'Total'), cel(sumar(v), 'th')))));
  };
  const vs = [...agrupar(of, ([p]) => p.R)].map(([r, x]) => { const q = x.map((y) => y[0]); return { r, q, b: balance(q), g: q.reduce((s, p) => s + golesDe(p, j.i), 0) }; });
  const victima = [...vs].sort((a, b) => b.g - a.g || a.q.length - b.q.length)[0];
  const suma = (x) => (x ? `${dia(x.f)}, vs. ${x.R.n}` : null);
  const notas = porVistas(D.videos.filter((v) => v[8].includes(j.id))).sort((a, b) => (b[2] === 'entrevista' || b[2] === 'programa') - (a[2] === 'entrevista' || a[2] === 'programa')), dichos = notas.filter((v) => v[10] && v[8].length === 1), victimaDe = () => (victima?.r ?? D.R[0]).id;
  const enVideo = deJugador(j);
  const prendas = [...new Set(ps.flatMap((p) => p.cam))].filter((c) => (c.para === 'Arquero') === A).reverse();
  const armario = (l) => { const caja = el('div'), pintar = (n) => poner(caja, percha(l.slice(0, n)), mas(l.length - n, () => pintar(l.length))); pintar(l.length > 6 ? 4 : 6); return caja; };
  const contrato = () => [
      sec('Contrato', el('dl', { class: 'datos' }, dato('Vence', pl.hasta || (pl.sit !== 'libre' && 'Sin dato')), pl.sit !== 'libre' && dato('Fuente', fuenteDe(pl.nota)), dato('Situación', { plantel: 'En el plantel', cedido: `Cedido en ${pl.club}`, vendido: `Vendido, juega en ${pl.club}`, libre: pl.club ? `Se fue libre, juega en ${pl.club}` : 'Ya no está en Lanús', vuelve: 'Volvió de su préstamo, a definir' }[pl.sit])), pl.contrato && el('p', {}, pl.contrato), esEquipo() && pl.conf && el('p', { class: 'duda' }, el('b', {}, 'Confirmar. '), pl.conf)),
      pl.datos && sec('Más datos', el('p', {}, pl.datos)), esEquipo() && pl.pj > 0 && luego(() => j.fuera.length > 0 && el('p', { class: 'chica' }, `En la planilla de Momento Granate su carrera suma ${plural(pl.pj, 'partido', 'partidos')}${A ? '' : ` y ${plural(pl.g ?? 0, 'gol', 'goles')}`}.`), 'oculto')];
  const porRival = () => el('div', { class: 'marco' }, el('table', { class: 'cuadro' }, el('thead', {}, el('tr', {}, ['Rival', 'PJ', 'Goles', 'G', 'E', 'P', '±'].map((x) => el('th', { scope: 'col' }, x)))), el('tbody', {}, vs.sort((a, b) => b.q.length - a.q.length || b.g - a.g).map((x) => el('tr', {}, el('td', {}, enlace(`#r/${x.r.id}`, conEsc(x.r))), [x.q.length, x.g, x.b.g, x.b.e, x.b.p].map((n) => el('td', { class: !n && 'cero' }, n)), saldo(x.b.g - x.b.p))))));
  const porTecnico = () => { const g = [...agrupar(of, ([p]) => p.DT ?? 0)].map(([d, x]) => { const q = new Set(x.map((y) => y[0])); return [d, filaEn(j, (p) => q.has(p))]; }).sort((a, b) => b[1][C.pj] - a[1][C.pj] || b[1][C.g] - a[1][C.g]); return [el('div', { class: 'marco' }, el('table', { class: 'cuadro' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Técnico'), COLS.map(([n]) => el('th', { scope: 'col' }, n)))), el('tbody', {}, g.map(([d, s]) => el('tr', {}, el('td', {}, d ? enlace(`#dt/${d.id}`, d.n) : 'Sin técnico informado'), cel(s, 'td'))), el('tr', { class: 'total' }, el('th', { scope: 'row' }, 'Total'), cel(filaEn(j, (p) => p.T.oficial), 'th'))))), el('p', { class: 'chica' }, A ? 'GR: goles recibidos. VI: vallas invictas. ' : 'A: asistencias. ', 'TIT: titular. TA y TR: amarillas y rojas. Cuenta los partidos en los que jugó con cada uno.')]; };
  const enLanus = () => { const caja = el('div'), e = estado('ficha', { modo: 'anio' }), otros = j.s.filter((f) => D.T[f[0]].cat !== 'Oficial' && f[C.pj + 1]); const pintar = () => poner(caja, botones('Agrupar', [['anio', 'Temporada'], ['comp', 'Competencia'], ...(of.length ? [['dt', 'Técnico'], ['riv', 'Rival']] : [])], e.modo, (v) => { e.modo = v; pintar(); }), e.modo === 'dt' && of.length ? porTecnico() : e.modo === 'riv' && of.length ? porRival() : [j.of.length ? cuadro(j.of, e.modo === 'comp' ? 'comp' : 'anio') : nada('Sin partidos oficiales.'), otros.length > 0 && sec('Amistosos y no oficiales', cuadro(otros, e.modo === 'comp' ? 'comp' : 'anio')), el('p', { class: 'chica' }, A ? 'GR: goles recibidos. VI: vallas invictas. ' : 'A: asistencias. ', 'TIT: titular. TA y TR: amarillas y rojas.')]); pintar(); return sec('En Lanús', caja); };
  const deGoles = () => { const caja = el('div'); let n = 8; const pintar = () => poner(caja, el('p', { class: 'chica' }, `${plural(enVideo.length, 'partido', 'partidos')} con goles suyos. Son los resúmenes completos.`), tarjetas(enVideo.slice(0, n)), mas(enVideo.length - n, () => { n += 16; pintar(); })); pintar(); return caja; };
  const deMG = () => { const caja = el('div'); let n = 12; const pintar = () => poner(caja, dichos.length > 0 && sec('Lo que dijo', textuales(dichos)), sec('En Momento Granate', videos(notas.slice(0, n)), mas(notas.length - n, () => { n += 24; pintar(); }))); pintar(); return caja; };
  const tabs = {
    partidos: () => partidoAPartido(j, pl ? undefined : 'todo'), suyos: () => susGoles(j),
    videos: () => [enVideo.length > 0 && sec('Sus goles', deGoles()), notas.length > 0 && deMG()],
    resumen: () => [
      ...(esEquipo() ? j.rev : []).map((r) => el('p', { class: 'duda' }, el('b', {}, 'Verificar. '), r + '.')),
      pl?.sit === 'plantel' && luego(() => rachaDe(j), 'alto'),
      j.arquero ? luego(() => porEtapa(j), 'oculto') : porEtapa(j), dondeJuega(j), enLaHistoria(j),
      pl && contrato(), suBaja(j),
      ganados.length > 0 && sec('Títulos y ascensos', el('div', { class: 'estrellas' }, ganados.sort((a, b) => a.anio - b.anio).map((x) => enlace(`#t/${x.id}`, [el('b', {}, x.anio), el('span', {}, x.n)], x.titulo))), el('p', { class: 'chica' }, 'Torneos ganados en los que jugó al menos un partido.')),
      j.anios.length > 2 && sec('Año por año', porAnio(j)),
      ps.length > 0 && sec('Números', el('dl', { class: 'datos' },
        dato('Minutos', t[C.min] ? miles(t[C.min]) + (t[C.sinMin] ? ' (incompleto)' : '') : null), dato(A ? 'Recibidos por partido' : 'Goles por partido', t[C.pj] ? dec(t[A ? C.gc : C.g] / t[C.pj]) : null),
        !A && t[C.g] ? dato('Minutos por gol', !t[C.sinMin] && miles(Math.round(t[C.min] / t[C.g]))) : null, t[C.pen] ? dato('Goles de penal', miles(t[C.pen])) : null, dato('Penales errados', j.penErrados && miles(j.penErrados)), dato('Veces capitán', ((n) => n && miles(n))(j.ap.filter(([p, x]) => p.T.oficial && x[6] && x[1] !== 2).length)), A && t[C.g] ? dato('Goles', miles(t[C.g])) : null, A ? dato('% de vallas invictas', t[C.arq] ? dec((100 * t[C.vi]) / t[C.arq], 0) + '%' : null) : null,
        t[C.pj] > 0 && dato('Tarjetas', `${plural(t[C.ta], 'amarilla', 'amarillas')}, ${plural(t[C.tr], 'roja', 'rojas')}`), t[C.pj] > 0 && dato('Ingresó desde el banco', miles(t[C.pj] - t[C.tit])),
        dato('Debut', suma(ps[0])), dato('Último partido', suma(ps.at(-1))), dato('Primer gol', suma(conGol[0]?.[0])), !A && victima?.g > 1 ? dato('Rival al que más le hizo', `${victima.r.n} (${victima.g})`) : null)),
      sec([j.apodo, j.seleccion, j.numeros, j.nac, j.lugar, j.pais, pl].some(Boolean) ? 'Datos personales' : 'En el museo', el('dl', { class: 'datos vacia' }, dato('Apodo', j.apodo), dato('Selección', j.seleccion.replaceAll(',', ', ')), dato('Números que usó', j.numeros.replaceAll(',', ', ')), dato('Nacimiento', j.nac ? dia(j.nac) : null), dato('Edad', edad && `${edad} años`), dato('Edad al debutar en Lanús', ps[0] && edadEn(j.nac, ps[0].f) > 13 && `${edadEn(j.nac, ps[0].f)} años`), dato('Edad en su último partido', !edad && ps.length > 1 && edadEn(j.nac, ps.at(-1).f) > 13 && `${edadEn(j.nac, ps.at(-1).f)} años`), dato('Lugar', j.lugar), dato('Nacionalidad', j.pais), dato('Pierna hábil', pieDe(j)), dato('Altura', pl?.alt && pl.alt.replace('.', ',') + ' m'), !j.numeros.split(',').includes(String(pl?.num)) && dato('Número', pl?.num)), enlace(`https://estadisticas.clublanus.com/jugadores/${j.id}`, 'Ver su ficha en el Museo Granate', 'ver')),
      prendas.length > 0 && sec('Las camisetas que vistió', armario(prendas)),
      sec('Más de este jugador', el('div', { class: 'acciones' }, t[C.pj] > 0 && enlace(`#duelo/jr|${j.id}|${victimaDe(j)}`, 'Contra cada equipo', 'boton claro'), t[C.pj] > 0 && compartirFigurita(j), t[C.pj] > 0 && citar(`${j.n} jugó ${plural(t[C.pj], 'partido oficial', 'partidos oficiales')} en Lanús${A ? `, con ${plural(t[C.vi], 'valla invicta', 'vallas invictas')}` : `, con ${plural(t[C.g], 'gol', 'goles')} y ${plural(t[C.a], 'asistencia', 'asistencias')}`}.`), esEquipo() && botonFotos(j.id)))],
    carrera: () => [carrera(j), jug.length > 0 && enLanus()],
  };
  poner(raiz, cabezaJ(j),
    el('div', { class: 'acciones' }, t[C.pj] > 0 && enlace(`#duelo/jj|${j.id}|${j.id === 'jose-sand' ? 'lautaro-acosta' : 'jose-sand'}`, 'Comparar', 'boton claro'), compartirFicha('j', j.id, j.n)),
    pestanas('jugador', [['resumen', 'Resumen'], ...(jug.length ? [['partidos', 'Partidos']] : []), ...(t[C.g] + t[C.a] > 0 ? [['suyos', 'Goles']] : []), ['carrera', 'Carrera'], ...(enVideo.length || notas.length ? [['videos', 'Videos']] : [])], (v) => tabs[v]()), fuente());
  return j.n;
}

// ---------- Listas de rivales, técnicos, árbitros y estadios ----------
const TIPOS = {
  r: { t: 'Rivales', fila: 'R', sub: 'Historial completo contra cada equipo', busca: 'Buscar rival' },
  dt: { t: 'Técnicos', fila: 'DT', sub: 'Todos los que dirigieron a Lanús', busca: 'Buscar técnico' },
  a: { t: 'Árbitros', fila: 'A', sub: 'Cómo le fue a Lanús con cada uno', busca: 'Buscar árbitro' },
  e: { t: 'Estadios', fila: 'E', sub: 'Resultados de Lanús en cada cancha', busca: 'Buscar estadio' },
};
export function entidades(raiz, letra) {
  const T = TIPOS[letra], e = estado('l' + letra, { q: '', per: 'todo', comp: 'todas', cond: '', min: '1', ord: 'pj', n: 60 }), filtros = el('div', { class: 'filtros' }), cuerpo = el('div');
  const caja = el('input', { type: 'search', placeholder: T.busca, 'aria-label': T.busca, autocomplete: 'off', spellcheck: 'false' }); caja.value = e.q; caja.addEventListener('input', () => { e.q = caja.value; e.n = 60; pintar(); });
  const pone = (k) => (v) => { e[k] = v; e.n = 60; pintar(); };
  const pintar = () => {
    poner(filtros, lista('Período', periodos(), e.per, pone('per')), lista('Competencia', competencias(), e.comp, pone('comp')), letra !== 'e' && lista('Condición', [['', 'Todas'], ...COND], e.cond, pone('cond')), lista('Mínimo de partidos', [['1', '1'], ['5', '5'], ['10', '10'], ['20', '20'], ['50', '50']], e.min, pone('min')), lista('Ordenar por', [['pj', 'Partidos'], ['g', 'Triunfos'], ['p', 'Derrotas'], ['saldo', 'Mejor saldo'], ['malo', 'Peor saldo'], ['dg', 'Diferencia de gol'], ['ef', 'Mejor % de puntos'], ['peor', 'Peor % de puntos'], ['ult', 'Más reciente'], ['az', 'Nombre']], e.ord, pone('ord')));
    const va = filtroT(e), pal = norm(e.q).split(/\s+/).filter(Boolean);
    const l = D[T.fila].filter((x) => pal.every((p) => x.b.includes(p))).map((x) => { const ps = x.ps.filter((p) => va(p.T) && (!e.cond || p.cond === e.cond)); return { x, ps, b: balance(ps) }; }).filter((x) => x.b.pj >= +e.min);
    const O = { pj: (x) => x.b.pj, g: (x) => x.b.g, p: (x) => x.b.p, saldo: (x) => x.b.g - x.b.p, malo: (x) => x.b.p - x.b.g, dg: (x) => x.b.dg, ef: (x) => x.b.ef, peor: (x) => -x.b.ef };
    l.sort(e.ord === 'az' ? (a, b) => a.x.n.localeCompare(b.x.n, 'es') : e.ord === 'ult' ? (a, b) => b.ps.at(-1).f.localeCompare(a.ps.at(-1).f) : (a, b) => O[e.ord](b) - O[e.ord](a) || b.b.pj - a.b.pj);
    poner(cuerpo, el('p', { class: 'chica' }, `${miles(l.length)} en la lista. Partidos oficiales.`), l.length ? el('ul', { class: 'lista' }, l.slice(0, e.n).map(({ x, b }) => el('li', {}, el('a', { href: `#${letra}/${x.id}`, class: `rival con-saldo ${'r dt'.includes(letra) ? 'con-mini' : ''}` }, 'r dt'.includes(letra) && mini(x), el('div', { class: 'nom' }, x.n), el('div', { class: 'n' }, miles(b.pj), el('small', {}, 'PJ')), saldo(b.g - b.p, 'div', el('small', {}, 'saldo')), el('div', { class: 'n' }, `${dec(b.ef, 0)}%`, el('small', {}, 'puntos')), barra(b))))) : nada('No hay resultados con esos filtros.'), mas(l.length - e.n, () => { e.n += 100; pintar(); }), fuente());
  };
  poner(raiz, cab(T.t, T.sub), el('div', { class: 'buscar chico' }, icono('buscar'), caja), filtrar(filtros), cuerpo); pintar();
}

const rachasDe = (ps) => el('dl', { class: 'datos' }, RACHAS.slice(0, 4).map(([n, f]) => { const r = racha(ps, f); return r.mejor.length > 1 ? dato(n, `${r.mejor.length} (${r.mejor[0].anio === r.mejor.at(-1).anio ? r.mejor[0].anio : `${r.mejor[0].anio} a ${r.mejor.at(-1).anio}`})`) : null; }));
export const actual = (ps) => { const x = RACHAS.slice(0, 4).map(([n, f]) => [n, racha(ps, f).actual.length]).filter((y) => y[1] > 1); return x.length ? x.map(([n, k]) => `${n.toLowerCase()}: ${k}`).join(' · ') : null; };
export const extremos = (ps) => { const v = ps.filter((p) => p.gl !== null && p.gr !== null), d = (p) => p.gl - p.gr; const g = v.filter((p) => p.res === 'G' && d(p) > 0).sort((a, b) => d(b) - d(a) || b.gl - a.gl)[0], q = v.filter((p) => p.res === 'P' && d(p) < 0).sort((a, b) => d(a) - d(b) || b.gr - a.gr)[0]; return [g && el('div', {}, el('h3', {}, 'Mayor triunfo'), filas([g])), q && el('div', {}, el('h3', {}, 'Peor derrota'), filas([q]))]; };

const NUM = ['', '', 'dos', 'tres', 'cuatro'];
export function entidadFicha(raiz, letra, id) {
  const x = D[TIPOS[letra].fila].find((y) => y.id === id); if (!x) return false;
  const e = estado('f' + letra + id, { alc: 'todo' }), caja = el('div'), marcador2 = el('div'), entre = el('span', { class: 'entre' }, 'vs.'), todos = x.ps.filter((p) => p.T.oficial);
  const am = x.ps.filter((p) => p.T.cat !== 'Oficial');
  const ALC = [['todo', 'Todo'], ['prim', 'Primera'], ['ult', 'Últimos 10']].filter(([k]) => k === 'todo' || (k === 'prim' ? todos.some((p) => p.T.fam !== 'Primera') && todos.some((p) => p.T.fam === 'Primera') : todos.length > 10));
  const pintar = () => {
    const ps = e.alc === 'prim' ? todos.filter((p) => p.T.fam === 'Primera') : e.alc === 'ult' ? todos.slice(-10) : todos;
    const conOnce = 'r dt'.split(' ').includes(letra) ? verEquipo(ps, letra === 'dt' ? ['El equipo de', x.n, 'Los que más veces puso de titulares'] : ['Los que más jugaron contra', x.n, 'Los que más veces fueron titulares']) : null, js = () => jugadoresEn(ps), tabs = {
      equipo: () => sec(letra === 'r' ? `El equipo que más jugó contra ${x.n}` : 'El equipo que más usó', conOnce),
      resumen: () => [letra === 'e' && (x.dir || x.inau) && el('dl', { class: 'datos' }, dato('Dirección', x.dir && el('a', { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${x.n}, ${x.dir}`)}`, target: '_blank', rel: 'noopener noreferrer' }, x.dir)), dato('Inauguración', x.inau && (/^\d{4}-/.test(x.inau) ? dia(x.inau) : x.inau))), porDecada(ps) && sec('Década por década', porDecada(ps)), ps.length > 0 && sec(ps.length < 2 ? 'Último partido' : 'Últimos cinco'.replace('cinco', ps.length < 5 ? NUM[ps.length] : 'cinco'), ultimos(ps), actual(ps) && el('p', { class: 'chica' }, 'Racha actual, ', actual(ps))), ps.length > 1 && el('div', { class: 'dos' }, extremos(ps)), letra === 'a' && luego(() => loQueCobra(ps)), 'r dt'.split(' ').includes(letra) && luego(() => abrirMarcador(ps)), ps.length > 1 && sec('Rachas', rachasDe(ps)), letra !== 'e' && sec('Local y visitante', porCancha(ps)), sec('Por competencia', porCompetencia(ps))],
      jugadores: () => { const l = js(); return [letra === 'dt' && [tablaDe(ps, id + e.alc)], el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goleadores'), deJug(l, 'g', 'goles', 15, true)), el('div', {}, el('h3', {}, 'Más partidos'), deJug(l, 'pj', 'PJ', 15, true))), letra === 'r' && verdugos(ps).some((x) => x.g > 1) && sec('Los que más goles nos hicieron', listaVerdugos(ps, 10, false))]; },
      partidos: () => listado(ps),
      cruces: () => [letra !== 'r' && sec('Por rival', entidad('Rival', 'r', ps, (p) => p.R)), letra !== 'a' && sec('Por árbitro', entidad('Árbitro', 'a', ps, (p) => p.A, 60)), letra !== 'e' && sec('Por estadio', entidad('Estadio', 'e', ps, (p) => p.E, 40)), letra !== 'dt' && sec('Por técnico de Lanús', entidad('Técnico', 'dt', ps, (p) => p.DT))],
    };
    if (letra === 'r' && ps.length) { poner(marcador2, marcas(balance(ps), x)); poner(entre, el('b', {}, miles(ps.length)), ps.length === 1 ? 'partido' : 'partidos'); }
    poner(caja, ps.length ? [ALC.length > 1 && botones('Alcance', ALC, e.alc, (v) => { e.alc = v; pintar(); }), letra === 'r' ? resumen(balance(ps)).slice(1) : resumen(balance(ps)), pestanas('ent', [['resumen', 'Resumen'], ...(conOnce ? [['equipo', 'Equipo']] : []), ['partidos', 'Partidos'], ['jugadores', 'Jugadores'], ['cruces', letra === 'r' ? 'Árbitros y canchas' : 'Rivales y más']], (v) => tabs[v]())] : nada('No hay partidos oficiales.'), am.length > 0 && sec('Amistosos y no oficiales', listado(am)), fuente());
  };
  const nos = letra === 'r' ? D.videos.filter((v) => v[4] && x.ps.some((p) => p.id === v[4])) : letra === 'dt' ? D.videos.filter((v) => v[7] && norm(v[7]).includes(x.b)) : [];
  const clasico = letra === 'r' && id === 'banfield', px = clasico && fixture().find((y) => y.R === x && y.f >= hoyISO());
  poner(raiz, letra === 'r' ? cabezaR(x, entre, todos.length > 0 && marcador2) : cabezaE(x, letra),
    letra === 'r' && todos.length > 0 && el('div', { class: 'acciones par' }, esEquipo() && enlace(`#vivo/${x.id}`, 'Modo transmisión', 'boton'), enlace(`#duelo/dr|mauricio-pellegrino|${x.id}`, 'Con Pellegrino', 'boton claro'), compartirFicha('r', x.id, `Lanús y ${x.n}`), citar(`Lanús y ${x.n} jugaron ${plural(todos.length, 'partido oficial', 'partidos oficiales')}${era === 'todo' ? '' : era === 'prof' ? ' en el profesionalismo' : ' en el amateurismo'}: ${enFrase(balance(todos))} de Lanús.`)),
    letra === 'dt' && todos.length > 0 && el('div', { class: 'acciones' }, enlace(`#duelo/dd|${x.id}|${x.id === 'mauricio-pellegrino' ? 'ramon-cabrero' : 'mauricio-pellegrino'}`, 'Comparar', 'boton claro'), enlace(`#duelo/dr|${x.id}|${porCantidad(agrupar(todos, (p) => p.R))[0][0].id}`, 'Contra cada equipo', 'boton claro'), compartirFicha('dt', x.id, x.n), citar(`${x.n} dirigió a Lanús en ${plural(todos.length, 'partido oficial', 'partidos oficiales')}: ${enFrase(balance(todos))}.`), esEquipo() && botonFotos(x.id, 'dt')),
    caja, px && sec('El próximo clásico', cruceProximo(px)), letra === 'r' && resumenesDe((p) => p.R === x).length > 0 && sec('Resúmenes en video', tarjetas(resumenesDe((p) => p.R === x).slice(0, 6)), enlace('#goles', 'Todos los goles', 'ver')), nos.length > 0 && sec('En Momento Granate', videos(nos.slice(0, 6)))); pintar();
  return x.n;
}

// ---------- Torneos ----------
export const sello = (t) => t.resultado && el('span', { class: `sello ${t.titulo || (/Subc/.test(t.resultado) ? 'sub' : '')}` }, t.titulo === 'ascenso' ? 'Campeón y ascenso' : t.resultado);
export const filaT = (t) => { const b = balance(t.ps); return el('li', {}, el('a', { href: `#t/${t.id}`, class: 'torneo' }, el('span', { class: 'ano' }, t.anio), el('div', {}, el('div', { class: 'nom' }, t.n, ' ', sello(t)), el('div', { class: 'sub' }, t.campania.length > 120 ? t.campania.slice(0, 118) + '…' : t.campania)), el('div', { class: 'n' }, miles(b.pj), el('small', {}, `${b.g}G ${b.e}E ${b.p}P`)))); };
export function torneos(raiz) {
  const e = estado('torneos', { ver: 'torneos', per: 'todo', fam: '', res: '', ord: 'nuevo', n: 60 }), filtros = el('div', { class: 'filtros' }), cuerpo = el('div');
  const pone = (k) => (v) => { e[k] = v; e.n = 60; pintar(); };
  const pintar = () => {
    const va = enPeriodo(e.per);
    let l = D.T.filter((t) => t.oficial && t.ps.length && va(t.anio, t) && (!e.fam || t.fam === e.fam) && (e.ver !== 'torneos' || !e.res || (e.res === 'c' ? t.titulo : e.res === 's' ? /Subc/.test(t.resultado) : /puesto|Semif/.test(t.resultado))));
    poner(filtros, lista('Período', periodos().slice(0, 2), e.per, pone('per')), lista('Tipo', [['', 'Todos'], ...FAMILIAS], e.fam, pone('fam')), e.ver === 'torneos' && lista('Resultado', [['', 'Todos'], ['c', 'Campeón'], ['s', 'Subcampeón'], ['b', 'Entre los cinco primeros o semifinal']], e.res, pone('res')), lista('Ordenar por', [['nuevo', 'Más nuevo'], ['viejo', 'Más viejo'], ['ef', 'Mejor % de puntos'], ['pj', 'Partidos']], e.ord, pone('ord')));
    const orden = (a, b) => (e.ord === 'viejo' ? a.a - b.a : e.ord === 'ef' ? b.b.ef - a.b.ef : e.ord === 'pj' ? b.b.pj - a.b.pj : b.a - a.a);
    const con = (x) => ({ ...x, b: balance(x.ps) });
    let v;
    if (e.ver === 'torneos') v = el('ul', { class: 'lista' }, l.map((t) => con({ t, a: t.anio + (t.ps.at(-1).f ? +t.ps.at(-1).f.slice(5, 7) / 100 : 0), ps: t.ps })).sort(orden).map((x) => filaT(x.t)));
    else {
      const g = [...agrupar(l, (t) => (e.ver === 'anio' ? t.anio : t.n))].map(([k, ts]) => con({ k, ts, a: Math.max(...ts.map((t) => t.anio)), ps: ts.flatMap((t) => t.ps) })).sort(orden);
      v = el('ul', { class: 'lista' }, g.map((x) => { const c = x.ts.filter((t) => t.titulo).length; return el('li', {}, el('a', { href: e.ver === 'anio' ? `#temporada/${x.k}` : `#c/${encodeURIComponent(x.k)}`, class: 'rival' }, el('div', { class: 'nom' }, x.k, c > 0 && el('span', { class: 'sello principal' }, c === 1 ? 'Campeón' : `Campeón ${c} veces`), e.ver === 'comp' && el('div', { class: 'sub' }, plural(x.ts.length, 'edición', 'ediciones'))), el('div', { class: 'n' }, miles(x.b.pj), el('small', {}, 'PJ')), el('div', { class: 'n' }, `${dec(x.b.ef, 0)}%`, el('small', {}, 'puntos')), barra(x.b))); }));
      l = g;
    }
    poner(cuerpo, el('p', { class: 'chica' }, `${miles(l.length)} en la lista`), l.length ? v : nada('No hay torneos con esos filtros.'), fuente());
    poner(modo, botones('Ver', [['torneos', 'Torneos'], ['anio', 'Temporadas'], ['comp', 'Competencias']], e.ver, (x) => { e.ver = x; pintar(); }));
  };
  const modo = el('div');
  poner(raiz, cab('Campeonatos', { todo: 'Todos los torneos oficiales desde 1915', prof: 'Torneos oficiales desde 1931', amat: 'Torneos oficiales hasta 1930' }[era]), modo, filtrar(filtros), cuerpo); pintar();
}
const plantelDe = (ps) => { const l = jugadoresEn(ps); return el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Goleadores'), deJug(l, 'g', 'goles', 10, true)), el('div', {}, el('h3', {}, 'Más partidos'), deJug(l, 'pj', 'PJ', 10, true))); };
export function torneo(raiz, id) {
  const t = D.T.find((x) => x.id === id); if (!t) return false;
  const e = [...t.ps], once = verEquipo(e, titularDe(t));
  poner(raiz, afiche({ k: 't', ps: t.ps }, el('h1', { class: 'tit' }, `${t.n} ${t.anio}`), el('p', {}, t.campania), sello(t)), e.length ? [resumen(balance(e)), pestanas('torneo', [...(once ? [['equipo', 'Equipo']] : []), ['partidos', 'Partidos'], ['jugadores', 'Jugadores'], ...(zonas26(t) ? [['tabla', 'Zonas A y B']] : []), ...(e.some((p) => p.est) ? [['est', 'Estadísticas']] : []), ['mas', 'Más datos']], (v) => (v === 'equipo' ? sec('El equipo', once) : v === 'partidos' ? listado(e) : v === 'tabla' ? zonas26(t) : v === 'est' ? promedio(e) : v === 'jugadores' ? plantelDe(e) : [sec('Técnicos', entidad('Técnico', 'dt', e, (p) => p.DT)), sec('Local y visitante', porCancha(e)), e.length > 1 && sec('Extremos', el('div', { class: 'dos' }, extremos(e)))]))] : nada('Sin partidos cargados.'), fuente());
  if (t.titulo) papelitos();
  return `${t.n} ${t.anio}`;
}
export function temporada(raiz, a) {
  const ts = D.T.filter((t) => t.oficial && t.anio === +a && t.ps.length), ps = P.filter((p) => p.T.oficial && p.T.anio === +a), once = verEquipo(ps, ['El Lanús de', String(a)]); if (!ps.length) return false;
  poner(raiz, cab(`Temporada ${a}`, 'Todos los torneos oficiales de ese año'), resumen(balance(ps)), enlace(`#anio/${a}`, 'El año en números', 'boton'), pestanas('temporada', [...(once ? [['equipo', 'Equipo']] : []), ['torneos', 'Torneos'], ['jugadores', 'Jugadores'], ['partidos', 'Partidos'], ...(ps.some((p) => p.est) ? [['est', 'Estadísticas']] : []), ['mas', 'Más datos']], (v) => (v === 'equipo' ? sec('El equipo', once) : v === 'est' ? promedio(ps) : v === 'torneos' ? [el('ul', { class: 'lista' }, ts.map(filaT)), sec('Por competencia', tablaBal('Competencia', ts.map((t) => [t.n, t.ps, `#t/${t.id}`])))] : v === 'jugadores' ? plantelDe(ps) : v === 'partidos' ? listado(ps) : [sec('Local y visitante', porCancha(ps)), sec('Rachas', rachasDe(ps)), el('div', { class: 'dos' }, extremos(ps)), sec('Técnicos', entidad('Técnico', 'dt', ps, (p) => p.DT))])), fuente());
  return `Temporada ${a}`;
}
export function competencia(raiz, n) {
  const ts = D.T.filter((t) => t.oficial && t.n === n && t.ps.length), ps = P.filter((p) => p.T.oficial && p.T.n === n); if (!ps.length) return false;
  poner(raiz, cab(n, plural(ts.length, 'edición', 'ediciones')), resumen(balance(ps)), pestanas('comp', [['ed', 'Ediciones'], ['jugadores', 'Jugadores'], ['rivales', 'Rivales'], ['partidos', 'Partidos'], ['mas', 'Más datos']], (v) => (v === 'ed' ? el('ul', { class: 'lista' }, ts.sort((a, b) => b.anio - a.anio).map(filaT)) : v === 'jugadores' ? plantelDe(ps) : v === 'rivales' ? entidad('Rival', 'r', ps, (p) => p.R) : v === 'partidos' ? listado(ps) : [sec('Local y visitante', porCancha(ps)), sec('Rachas', rachasDe(ps)), el('div', { class: 'dos' }, extremos(ps))])), fuente());
  return n;
}
export function titulos(raiz) {
  const g = (f) => D.T.filter((t) => t.oficial && f(t)).sort((a, b) => b.anio - a.anio);
  const vitrina = (l) => (l.length ? el('div', { class: 'vitrina' }, l.map((t) => { const b = balance(t.ps), dt = porCantidad(agrupar(t.ps, (p) => p.DT))[0]?.[0], go = jugadoresEn(t.ps).sort((x, y) => y.g - x.g)[0]; return el('a', { href: `#t/${t.id}`, class: go?.j.foto ? `con-cara ${go.j.foto === 2 ? 'recorte' : ''}` : '' }, go?.j.foto ? imagen(go.j) : null, el('b', { class: 'tit' }, t.anio), el('div', {}, el('div', { class: 'nom' }, t.n), el('div', { class: 'sub' }, t.campania), el('div', { class: 'sub' }, [`${b.g}G ${b.e}E ${b.p}P`, dt && `DT: ${dt.n}`, go?.g && `Goleador: ${go.j.n} (${go.g})`].filter(Boolean).join(' · ')))); })) : nada('Ninguno en esta época.'));
  const pr = g((t) => t.titulo === 'principal'), as = g((t) => t.titulo === 'ascenso'), su = g((t) => t.resultado === 'Subcampeón');
  poner(raiz, cab('Títulos', 'Según las estadísticas oficiales del club'), el('div', { class: 'cifras oscuras' }, cifra(pr.length, 'títulos', 'oro'), cifra(pr.filter((t) => t.fam === 'Internacional').length, 'internacionales'), cifra(as.length, 'torneos de ascenso'), cifra(su.length, 'subcampeonatos')), sec('Títulos principales', vitrina(pr)), sec('Torneos de ascenso ganados', vitrina(as)), sec('Subcampeonatos', vitrina(su)),
    sec('Distinciones', el('ul', { class: 'clubes' }, D.honores.map(([n, a]) => el('li', {}, n, el('span', {}, a)))), el('p', { class: 'chica' }, 'La Copa Círculo Militar premiaba la caballerosidad deportiva: el club la registra, pero no se jugaba.')), fuente());
}

// ---------- Récords ----------
export function records(raiz) {
  const e = estado('records', { cat: 'jug', per: 'todo', comp: 'todas' }), filtros = el('div', { class: 'filtros' }), cuerpo = el('div'), modo = el('div');
  const pintar = () => {
    poner(modo, el('div', { class: 'pestanas', role: 'group', 'aria-label': 'Récords' }, [['jug', 'Jugadores'], ['puesto', 'Por posición'], ['arq', 'Arqueros'], ['marcas', 'Marcas'], ['equipo', 'Equipo'], ['verdugos', 'Verdugos'], ['rachas', 'Rachas'], ['vuelta', 'Remontadas'], ['penales', 'Penales'], ['capitan', 'Capitanes'], ['camisetas', 'Camisetas'], ['estadios', 'Estadios']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === e.cat), onclick: () => { e.cat = v; pintar(); } }, t)))); aLaVista(modo.firstChild);
    poner(filtros, lista('Período', periodos(), e.per, (v) => { e.per = v; pintar(); }), lista('Competencia', competencias(), e.comp, (v) => { e.comp = v; pintar(); }));
    const va = filtroT(e), ps = P.filter((p) => va(p.T)), dos = (...x) => el('div', { class: 'dos' }, x.map(([t, h]) => el('div', { class: 'bloque' }, el('h2', { class: 'tit' }, t), h)));
    const js = D.J.map((j) => ({ j, s: sumar(j.of.filter((f) => va(D.T[f[0]]))) })).filter((x) => x.s[C.pj]);
    const top = (k, u, f = () => true, conPodio = false) => ranking(js.filter((x) => x.s[C[k]] > 0 && f(x)).sort((a, b) => b.s[C[k]] - a.s[C[k]] || a.s[C.pj] - b.s[C.pj]).map((x) => ({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: x.s[C[k]], u, s: k === 'pj' ? x.j.pos : plural(x.s[C.pj], 'partido', 'partidos') })), 10, conPodio);
    const prom = (l, f, d, u, s) => ranking(l.map((x) => ({ x, k: f(x) })).sort((a, b) => b.k - a.k).map(({ x, k }) => ({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: dec(d < 0 ? -k : k, Math.abs(d)), u, s: s(x) })));
    const v = {
      jug: () => dos(['Goleadores', top('g', 'goles', undefined, true)], ['Más partidos', top('pj', 'PJ', undefined, true)], ['Mejor promedio de gol', prom(js.filter((x) => x.s[C.g] >= 10 && x.s[C.pj] >= 20), (x) => x.s[C.g] / x.s[C.pj], 2, 'por PJ', (x) => `${x.s[C.g]} goles en ${x.s[C.pj]} partidos`)], ['Goles de penal', top('pen', 'penales')], ['Más triunfos', top('gan', 'ganados')], ['Asistencias', top('a', 'asist.')], ['Más amarillas', top('ta', 'amarillas')], ['Más expulsiones', top('tr', 'rojas')]),
      arq: () => { const l = js.filter((x) => x.j.arquero); return dos(['Vallas invictas', top('vi', 'invictas', (x) => x.j.arquero, true)], ['Penales atajados', penalesAtajados(ps)], ['Más partidos', top('pj', 'PJ', (x) => x.j.arquero, true)], ['Menos goles por partido', prom(l.filter((x) => x.s[C.arq] >= 20), (x) => -x.s[C.gc] / x.s[C.arq], -2, 'por PJ', (x) => `${x.s[C.gc]} goles en ${x.s[C.arq]} partidos`)], ['Mejor % de vallas invictas', prom(l.filter((x) => x.s[C.arq] >= 20), (x) => (100 * x.s[C.vi]) / x.s[C.arq], 1, '%', (x) => `${x.s[C.vi]} en ${x.s[C.arq]} partidos`)]); },
      puesto: () => { const r = (l, k, u) => ranking(l.filter((x) => x.s[C[k]] > 0).sort((a, b) => b.s[C[k]] - a.s[C[k]] || a.s[C.pj] - b.s[C.pj]).map((x) => ({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: x.s[C[k]], u, s: k === 'pj' ? x.j.pos : plural(x.s[C.pj], 'partido', 'partidos') })), 5); return [porPuesto(js, va).filter(([t]) => t !== PUESTOS[11]).map(([t, l]) => sec(['Defensores', 'Mediocampistas', 'Delanteros'].includes(t) ? `${t} sin puesto exacto` : t, el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Más partidos'), r(l, 'pj', 'PJ')), t === PUESTOS[0] ? el('div', {}, el('h3', {}, 'Vallas invictas'), r(l, 'vi', 'invictas')) : el('div', {}, el('h3', {}, 'Más goles'), r(l, 'g', 'goles'))))), el('p', { class: 'chica' }, 'Cada jugador aparece en un solo puesto: el que más veces ocupó como titular en el período elegido, según las formaciones del club. Suma todos sus partidos y goles, también los que jugó en otra posición.')]; },
      marcas: () => {
        const anio = [], uno = [], edad = [];
        for (const x of js) for (const [a, fs] of agrupar(x.j.of.filter((f) => va(D.T[f[0]])), (f) => D.T[f[0]].anio)) { const g = sumar(fs)[C.g]; if (g > 4) anio.push({ n: x.j.n, e: x.j, h: `#j/${x.j.id}`, v: g, u: 'goles', s: `En ${a}` }); }
        for (const p of ps) for (const [i, gs] of agrupar(p.goles.filter((g) => g[0] === 0 && !g[4] && typeof g[2] === 'number'), (g) => g[2])) { if (gs.length > 2) uno.push({ n: D.J[i].n, e: D.J[i], h: `#p/${p.id}`, v: gs.length, u: 'goles', s: `vs. ${p.R.n}, ${dia(p.f)}`, f: p.f }); }
        for (const { j } of js) { if (!j.nac) continue; const l = j.ap.filter(([p, a]) => a[1] !== 2 && p.f && va(p.T)); if (!l.length) continue; const ed = (p) => (new Date(p.f) - new Date(j.nac)) / 31556952000; edad.push({ j, a: l[0][0], z: l.at(-1)[0], ea: ed(l[0][0]), ez: ed(l.at(-1)[0]), g: l.find(([p]) => golesDe(p, j.i))?.[0] }); if (edad.at(-1).g) edad.at(-1).eg = ed(edad.at(-1).g); }
        const an = (x) => { const a = Math.floor(x), m = Math.floor((x - a) * 12); return `${a} años${m ? ` y ${m} m.` : ''}`; };
        const r = (l, k, p) => ranking(l.map((x) => ({ n: x.j.n, e: x.j, h: `#p/${x[p].id}`, v: an(x[k]), s: `${dia(x[p].f)}, vs. ${x[p].R.n}${x[k] < 16 ? ' · según la fecha de nacimiento del club' : ''}` })));
        return [dos(['Goles en un año', ranking(anio.sort((a, b) => b.v - a.v))], ['Goles en un partido', ranking(uno.sort((a, b) => b.v - a.v || b.f.localeCompare(a.f)))], ['Más jóvenes en jugar', r([...edad].sort((a, b) => a.ea - b.ea), 'ea', 'a')], ['Más jóvenes en convertir', r(edad.filter((x) => x.g).sort((a, b) => a.eg - b.eg), 'eg', 'g')], ['Más grandes en jugar', r([...edad].sort((a, b) => b.ez - a.ez), 'ez', 'z')]), el('p', { class: 'chica' }, 'Las edades salen solo de los jugadores con fecha de nacimiento cargada. En los más antiguos esa fecha puede tener errores.')];
      },
      equipo: () => {
        const m = ps.filter((p) => p.jugado && p.gl !== null && p.gr !== null), dif = (p) => p.gl - p.gr;
        const pp = (l) => filas(l.slice(0, 10));
        const an = [...agrupar(ps, (p) => p.T.anio)].map(([a, x]) => [a, balance(x)]).filter((x) => x[1].pj >= 15);
        const te = (l, f, u) => ranking(l.map(([a, b]) => ({ n: `Temporada ${a}`, h: `#temporada/${a}`, v: f(b), u, s: `${b.g}G ${b.e}E ${b.p}P` })));
        return dos(['Mayores goleadas', pp(m.filter((p) => dif(p) > 0).sort((a, b) => dif(b) - dif(a) || b.gl - a.gl))], ['Peores derrotas', pp(m.filter((p) => dif(p) < 0).sort((a, b) => dif(a) - dif(b) || b.gr - a.gr))], ['Partidos con más goles', pp([...m].sort((a, b) => b.gl + b.gr - a.gl - a.gr))], ['Mejores temporadas', te([...an].sort((a, b) => b[1].ef - a[1].ef), (b) => `${dec(b.ef, 0)}%`, 'puntos')], ['Más goles en un año', te([...an].sort((a, b) => b[1].gf - a[1].gf), (b) => b.gf, 'goles')], ['Más triunfos en un año', te([...an].sort((a, b) => b[1].g - a[1].g), (b) => b.g, 'ganados')]);
      },
      verdugos: () => [sec('Los que más goles nos hicieron', listaVerdugos(ps, 25)), el('p', { class: 'chica' }, 'Suma los goles de cada rival a Lanús en todos sus clubes, sin contar los goles en contra. Los nombres salen de las fichas del club. Si alguien figura solo con el apellido, no se suma entre clubes distintos.')],
      camisetas: () => marcasDe([...agrupar(ps.flatMap((p) => p.cam.filter((c) => c.para === 'Jugador').map((c) => [c, p])), (y) => y[0])].map(([c, l]) => [c, l.map((y) => y[1])]), 'camiseta', 10, 'Con qué camiseta jugó, según el Museo Granate. Hay dato en unos tres de cada cuatro partidos; de 2023 a 2025 el club cargó muy pocos.'),
      estadios: () => marcasDe([...agrupar(ps, (p) => p.E)], 'e', 10, 'Incluye la cancha de Lanús y todas las que visitó.'),
      vuelta: () => remontadas(ps), penales: () => verPenales(ps),
      // Solo cuántas veces lo fue cada uno (pedido del usuario).
      capitan: () => { const m = new Map(); let con = 0; for (const p of ps) { const l = p.ap.filter((a) => a[6] && a[1] !== 2 && typeof a[0] === 'number'); if (l.length) con++; for (const a of l) m.set(a[0], (m.get(a[0]) ?? 0) + 1); }
        return m.size ? [sec('Más veces capitán', ranking([...m].sort((a, b) => b[1] - a[1] || D.J[a[0]].n.localeCompare(D.J[b[0]].n)).map(([i, n]) => ({ n: D.J[i].n, e: D.J[i], h: `#j/${D.J[i].id}`, v: n, u: n === 1 ? 'vez' : 'veces' })), 20, true)), el('p', { class: 'chica' }, `El club informa el capitán en ${miles(con)} de estos ${miles(ps.length)} partidos. En los demás no se sabe, así que alguno puede tener más.`)] : nada('El club no informa el capitán en esos partidos.'); },
      rachas: () => [el('ul', { class: 'lista' }, RACHAS.map(([n, f]) => { const r = racha(ps, f); return el('li', {}, el('div', { class: 'puesto simple' }, el('div', {}, el('div', { class: 'nom' }, n), el('div', { class: 'sub' }, r.mejor.length ? [`Del ${dia(r.mejor[0].f)} al ${dia(r.mejor.at(-1).f)}`, r.iguales && `repetida ${plural(r.iguales, 'vez', 'veces')} más`, r.actual.length > 1 && `Racha actual: ${r.actual.length}`].filter(Boolean).join(' · ') : 'Sin datos')), el('div', { class: 'n' }, miles(r.mejor.length), el('small', {}, 'partidos')))); })), el('p', { class: 'chica' }, 'Cuenta solo partidos jugados y con fecha. Los definidos por penales valen como triunfo o derrota, igual que en el club.')],
    };
    poner(cuerpo, ps.length ? v[e.cat]() : nada('No hay partidos con esos filtros.'), fuente()); cuerpo.className = 'con-plantel'; if (cuerpo.querySelector('.puesto.plantel')) cuerpo.prepend(leyendaPlantel());
  };
  poner(raiz, cab('Récords', 'Elegí el período y la competencia'), modo, filtrar(filtros), cuerpo, listaLugares()); pintar();
}

// Récords de algo que se repite (camisetas o estadios): cada elemento con sus partidos.
function marcasDe(l, letra, min, aclara) {
  const b = l.map(([x, ps]) => { const g = jugadoresEn(ps).sort((a, c) => c.g - a.g)[0]; return { x, b: balance(ps), g }; }), con = b.filter((y) => y.b.pj >= min), r = (o, v, u, s = (y) => `${y.b.g}G ${y.b.e}E ${y.b.p}P`) => ranking(o.map((y) => ({ n: y.x.n, e: letra === 'camiseta' ? { ...y.x } : null, h: `#${letra}/${y.x.id}`, v: v(y), u, s: s(y) })));
  return [el('div', { class: 'dos' }, [['Más partidos', r([...b].sort((p, q) => q.b.pj - p.b.pj), (y) => y.b.pj, 'PJ')], ['Mejor % de puntos', r([...con].sort((p, q) => q.b.ef - p.b.ef), (y) => `${dec(y.b.ef, 0)}%`, 'puntos')], ['Peor % de puntos', r([...con].sort((p, q) => p.b.ef - q.b.ef), (y) => `${dec(y.b.ef, 0)}%`, 'puntos')], ['El goleador de cada una', r([...b].filter((y) => y.g?.g).sort((p, q) => q.g.g - p.g.g), (y) => y.g.g, 'goles', (y) => y.g.j.n)]].map(([t, h]) => el('div', { class: 'bloque' }, el('h2', { class: 'tit' }, t), h))), el('p', { class: 'chica' }, `Los porcentajes piden ${min} partidos o más. ${aclara}`)];
}

// ---------- Partidos ----------
export function partidos(raiz) {
  const e = estado('partidos', { q: '', per: 'todo', comp: 'todas', cond: '', res: '', ord: 'nuevo' }), filtros = el('div', { class: 'filtros' }), cuerpo = el('div');
  const caja = el('input', { type: 'search', placeholder: 'Rival o fecha (22/11/2025)', 'aria-label': 'Buscar por rival o fecha', autocomplete: 'off', spellcheck: 'false' }); caja.value = e.q; caja.addEventListener('input', () => { e.q = caja.value; pintar(); });
  const pone = (k) => (v) => { e[k] = v; pintar(); };
  const pintar = () => {
    poner(filtros, lista('Período', periodos(), e.per, pone('per')), lista('Competencia', competencias(), e.comp, pone('comp')), lista('Condición', [['', 'Todas'], ...COND], e.cond, pone('cond')), lista('Resultado', [['', 'Todos'], ['G', 'Ganados'], ['E', 'Empatados'], ['P', 'Perdidos'], ['pen', 'Por penales']], e.res, pone('res')), lista('Ordenar por', [['nuevo', 'Más nuevo'], ['viejo', 'Más viejo'], ['dif', 'Mayor diferencia'], ['gol', 'Más goles']], e.ord, pone('ord')));
    const va = filtroT(e), q = norm(e.q).trim();
    let ps = P.filter((p) => va(p.T) && (!e.cond || p.cond === e.cond) && (!e.res || (e.res === 'pen' ? p.pl !== null : p.res === e.res)) && (!q || p.R.b.includes(q) || (/^\d/.test(q) && dia(p.f).includes(q))));
    const b = balance(ps);
    if (e.ord === 'viejo') ps = [...ps].reverse(); // el listado muestra de atrás para adelante
    if (e.ord === 'dif') ps = [...ps].sort((x, y) => Math.abs((x.gl ?? 0) - (x.gr ?? 0)) - Math.abs((y.gl ?? 0) - (y.gr ?? 0)));
    if (e.ord === 'gol') ps = [...ps].sort((x, y) => (x.gl ?? 0) + (x.gr ?? 0) - (y.gl ?? 0) - (y.gr ?? 0));
    poner(cuerpo, ps.length ? [resumen(b), listado(ps)] : nada('No hay partidos con esos filtros.'), fuente());
  };
  poner(raiz, cab('Partidos', 'Todos los oficiales, con formación y goles'), el('div', { class: 'buscar chico' }, icono('buscar'), caja), filtrar(filtros), cuerpo); pintar();
}
export function partido(raiz, id) {
  const v = enVivo(), p = P.find((x) => x.id === id) ?? (v?.id === id ? v : null);
  // El enlace de un partido en juego puede abrirse antes de que llegue la primera lectura.
  if (!p) { if (yaMiro() || id.slice(0, 4) <= String(D.ultimoPartido).slice(0, 4) && id.slice(0, 10) <= D.ultimoPartido) return false; poner(raiz, alCambiar(nada('Buscando el partido…'), () => { const x = raiz.parentNode && partido(raiz, id); if (x === false) location.replace('#inicio'); })); return 'Partido'; }
  if (p.vivo && !raiz.dataset.vivo) { raiz.dataset.vivo = '1'; alCambiar(raiz, () => { if (enVivo()?.id === id) { const y = scrollY; partido(raiz, id); scrollTo(0, y); } }); }
  const ellos = p.vivo ? losDeEllos(p.vivo) : D.vivos?.[p.id] ? losDeEllos(D.vivos[p.id]) : [];
  const [a, b] = equipos(p), nom = (x) => (typeof x === 'number' ? enlace(`#j/${D.J[x].id}`, D.J[x].n) : x || 'Sin dato');
  // Al tocar a uno de Lanús se abre lo que hizo en este partido (enpartido.js).
  const abre = (x) => verJugador(p.id, x), toca = (x) => (x === '' || x === null ? 'Sin dato' : el('button', { type: 'button', class: 'nom-t', onclick: () => abre(x) }, typeof x === 'number' ? D.J[x].n : x));
  const tit = p.ap.filter((x) => x[1] === 0), ing = p.ap.filter((x) => x[1] === 1), ban = p.ap.filter((x) => x[1] === 2);
  const alin = (l, f) => el('ul', { class: 'once' }, l.map((x) => el('li', {}, el('span', { class: 'nro' }, x[5]), el('span', {}, toca(x[0]), x[6] ? ' (C)' : ''), el('span', { class: 'sub' }, f(x)))));
  const antes = p.R.ps.filter((x) => x.T.oficial && x.i < p.i), ant = balance(antes);
  const vid = D.videos.filter((v) => v[4] === p.id);
  const once = cancha(p) && sec('Así formó Lanús', el('p', { class: 'chica' }, 'Tocá a un jugador para ver lo que hizo en el partido.'), cancha(p, abre), ing.length > 0 && el('div', { class: 'entraron' }, el('h3', {}, 'Ingresaron'), el('ul', { class: 'lista' }, [...ing].sort((x, y) => (x[3] ?? 999) - (y[3] ?? 999)).map((x) => { const j = D.J[x[0]], sale = typeof x[8] === 'number' ? D.J[x[8]] : null; return el('li', {}, el('div', { class: 'entro' }, el('span', { class: 'nro' }, x[5]), j ? mini(j) : el('span'), el('div', {}, el('div', { class: 'nom' }, toca(x[0])), el('div', { class: 'sub' }, x[3] && el('b', { class: 'entra' }, `▲ ${x[3]}' `), sale && `por ${sale.n}`)), loHizo(p, x))); })))), planteles = tit.length > 0 && sec('Lanús', el('div', { class: 'dos' }, el('div', {}, el('h3', {}, 'Titulares'), alin(tit, (x) => (x[4] ? `salió ${x[4]}'` : ''))), el('div', {}, ing.length > 0 && [el('h3', {}, 'Ingresaron'), alin(ing, (x) => (x[3] ? `${x[3]}'` : ''))], ban.length > 0 && [el('h3', {}, 'En el banco'), alin(ban, () => '')]))), eje = linea(p);
  const datos = el('dl', { class: 'datos' }, dato('Fecha', [dia(p.f), p.hora].filter(Boolean).join(' · ')), dato('Estadio', p.E && enlace(`#e/${p.E.id}`, p.E.n)), dato('Árbitro', p.A && enlace(`#a/${p.A.id}`, p.A.n)), dato('Técnico de Lanús', p.DT && enlace(`#dt/${p.DT.id}`, p.DT.n)), dato('Técnico rival', p.dtRival), dato('Esquemas', [p.esq && `Lanús ${p.esq}`, p.esqR && `rival ${p.esqR}`].filter(Boolean).join(', ')));
  const previos = antes.slice(-5).reverse();
  const tabs = {
    res: () => [el('div', { class: once && eje ? 'partido-dos' : null }, once, eje), tanda(p), datos, !once && planteles, delPartido(p).length > 0 && sec('El resumen', tarjetas(delPartido(p))), vid.length > 0 && sec('Este partido en Momento Granate', videos(vid)), p.detalle && sec('Detalle', el('p', {}, p.detalle))],
    est: () => deUnPartido(p, [a, b]),
    jug: () => [planteles, ellos.length > 0 && sec(p.R.n, el('div', { class: 'dos' }, [['Titulares', ellos.filter((x) => x[2])], ['Ingresaron', ellos.filter((x) => !x[2] && x[4])]].filter((g) => g[1].length).map(([t, l]) => el('div', {}, el('h3', {}, t), el('ul', { class: 'once' }, l.map(([dor, n, , pun, e, s]) => el('li', {}, el('span', { class: 'nro' }, dor || ''), el('span', {}, n), el('span', { class: 'sub' }, [e && `▲ ${e}'`, s && `▼ ${s}'`, pun && dec(pun, 1)].filter(Boolean).join(' · '))))))))), p.cam.length > 0 && sec('La camiseta', percha(p.cam))],
    ant: () => [sec('Antes de este partido', antes.length ? [barra(ant), el('p', { class: 'chica' }, `${plural(ant.pj, 'partido', 'partidos')} contra ${p.R.n}. `, enlace(`#r/${p.R.id}`, 'Ver el historial completo'))] : el('p', {}, `Fue el primer partido oficial contra ${p.R.n}.`)), previos.length > 0 && sec(previos.length === 1 ? 'El anterior' : 'Los últimos cruces', filas(previos)), previos.length > 0 && abrirMarcador(antes)],
  };
  // El video va en su propio lugar: si se mueve o se vuelve a dibujar, se corta.
  let [arriba, tv, abajo] = raiz.partes?.[0].isConnected && raiz.partes[3] === p.id ? raiz.partes : []; if (!arriba) { arriba = el('div'); tv = laTransmision(p); abajo = el('div'); raiz.partes = [arriba, tv, abajo, p.id]; poner(raiz, arriba, tv, abajo); }
  poner(arriba, cabezaP(p)); poner(abajo,
    !p.vivo && el('div', { class: 'acciones' }, compartirFicha('p', p.id, `${a} ${marcador(p)} ${b}`)), el('div', { class: 'h-p' }, pestanas(`partido${p.id}`, [['res', 'Resumen'], p.est && ['est', 'Estadísticas'], p.ap.length > 0 && ['jug', 'Planteles'], ['ant', 'Antes']].filter(Boolean), (v) => tabs[v]())), fuente(p));
  return p.vivo ? `${a} vs ${b}` : `${a} ${marcador(p)} ${b}`;
}

// ---------- Plantel, contratos y cedidos ----------
// De la nota de un contrato, al hincha le sirve solo de dónde sale el vencimiento. Lo demás son apuntes del equipo.
const fuenteDe = (n) => n?.match(/Vencimiento según[^.]*\./)?.[0] ?? null;
export function plantel(raiz) {
  const mes = (h) => { const [m, a] = h.split('/').map(Number); return a * 12 + m; }, h = new Date(), ahora = h.getFullYear() * 12 + h.getMonth() + 1;
  const hoy = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  const jug = D.plantel.map((p) => ({ p, j: D.J[p.j] })), s26 = (j) => sumar(j.of.filter((f) => D.T[f[0]].anio === D.anio));
  const tabs = {
    plantel: () => porPuesto(jug.filter((x) => x.p.sit === 'plantel').sort((a, b) => s26(b.j)[C.pj] - s26(a.j)[C.pj]), (T) => T.anio === D.anio).map(([t, l]) => secPuesto(t, el('ul', { class: 'lista rank' }, l.map(({ p, j }) => { const s = s26(j); return el('li', {}, el('a', { href: `#j/${j.id}`, class: 'puesto doble con-mini' }, el('span', { class: 'nro dorsal' }, p.num), mini(j), el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, principal(j) || j.pos), totales(s)), el('div', { class: 'n' }, s[C.pj], el('small', {}, `PJ ${D.anio}`)), el('div', { class: 'n' }, j.arquero ? s[C.vi] : s[C.g], el('small', {}, j.arquero ? 'invictas' : 'goles')))); })))),
    disponibles: verDisponibles,
    contratos: () => { const con = jug.filter((x) => x.p.hasta && !['vendido', 'libre'].includes(x.p.sit)).sort((a, b) => mes(a.p.hasta) - mes(b.p.hasta)), sin = jug.filter((x) => !x.p.hasta && !['vendido', 'libre'].includes(x.p.sit)); return [el('ul', { class: 'lista' }, con.map(({ p, j }) => { const q = mes(p.hasta) - ahora; return el('li', {}, el('a', { href: `#j/${j.id}`, class: 'contrato' }, el('div', {}, el('div', { class: 'nom' }, j.n), el('div', { class: 'sub' }, [p.sit === 'cedido' && `Cedido en ${p.club}.`, p.sit === 'vuelve' && 'Volvió de su préstamo, a definir.', p.contrato, fuenteDe(p.nota)].filter(Boolean).join(' ')), esEquipo() && p.conf && el('span', { class: 'sello duda' }, `Confirmar: ${p.conf}`)), el('span', { class: `vence ${q <= 0 ? 'ya' : q <= 6 ? 'pronto' : ''}` }, p.hasta, el('small', {}, p.conf && q <= 0 ? 'sin confirmar' : q < 0 ? 'vencido' : q === 0 ? 'vence este mes' : q <= 12 ? `en ${plural(q, 'mes', 'meses')}` : '')))); })), sin.length > 0 && sec('Falta la fecha de vencimiento', el('p', {}, sin.map((x, i) => [i ? ', ' : '', enlace(`#j/${x.j.id}`, x.j.n)]))), el('p', { class: 'chica' }, 'Fuentes: comunicados del club, Transfermarkt, FotMob, Fortaleza Granate y la planilla de Momento Granate, al ', dia(D.plantelAl), '.')]; },
    cedidos: () => {
      const e = estado('cedidos', { ord: 'pos' }), caja = el('div');
      const l = D.cedidos.map(([i, n, club, min, pj, tit, ing, ban, nc, nov, est, g, as, hasta, sigue, nota, foto, pu]) => ({ j: i !== null ? D.J[i] : null, n, club, min, pj, tit, ing, ban, nc, nov, est, g, as, hasta, sigue, nota, foto, k: i !== null && !pu ? puestoDe(D.J[i]) : puestoLibre(pu) })).sort((a, b) => b.min - a.min);
      const ficha = (x) => {
        const cara = x.j?.foto ? x.j : { k: 'j', id: x.foto, n: x.n, foto: x.foto ? 2 : 0 }, corto = /^Vuelve/.test(x.sigue) ? 'Vuelve' : /^Sigue/.test(x.sigue) ? 'Sigue' : /^Va a/.test(x.sigue) ? 'Nuevo préstamo' : x.sigue ? 'A confirmar' : 'Sin dato';
        return el('li', {}, el('div', { class: 'cedido' }, mini(cara), el('div', {}, el('div', { class: 'nom' }, x.j ? enlace(`#j/${x.j.id}`, x.n) : x.n), el('div', { class: 'sub' }, [x.club, x.hasta && `hasta\u00a0${x.hasta.slice(5, 7)}/${x.hasta.slice(0, 4)}`].filter(Boolean).join(' · ')), x.j && el('div', { class: 'sub' }, enUnaLinea(x.j))), el('span', { class: `sello ${corto === 'Vuelve' ? 'llega' : ''}` }, corto),
          x.pj + x.ban + x.nc === 0 ? el('p', { class: 'sub destino' }, `${x.sigue}.`) : el('div', { class: 'cinco' }, [['PJ', x.pj], ['titular', x.tit], ['minutos', x.min], ['goles', x.g], ['asist.', x.as]].map(([t, y]) => el('div', { class: 'n' }, y === null ? '–' : miles(y), el('small', {}, t)))),
          el('details', {}, el('summary', {}, 'Más datos', esEquipo() && x.est !== 'OK' && el('b', { class: 'sello duda' }, x.est === 'CONFIRMAR' ? 'A confirmar' : 'En revisión')), x.sigue && el('p', {}, x.sigue, '.'), x.pj + x.ban + x.nc > 0 && el('p', {}, `Entró desde el banco: ${x.ing}. En el banco sin entrar: ${x.ban}. No convocado: ${x.nc}.`), x.nov && el('p', {}, x.nov, '.'), esEquipo() && x.est !== 'OK' && x.nota && el('p', {}, x.nota, '.'))));
      };
      const vigente = l.filter((x) => x.hasta > hoy), fin = l.filter((x) => x.hasta <= hoy);
      const grupo = (t, y) => y.length > 0 && secPuesto(t, el('ul', { class: 'lista' }, y.map(ficha)));
      const pintar = () => poner(caja, plegar(lista('Ordenar por', [['pos', 'Posición'], ['sit', 'Quién vuelve y quién sigue'], ['min', 'Minutos'], ['pj', 'Partidos'], ['g', 'Goles']], e.ord, (y) => { e.ord = y; pintar(); })),
        e.ord === 'pos' ? [el('h2', { class: 'tit tramo-c' }, 'A préstamo'), PUESTOS.map((t, i) => grupo(t, vigente.filter((x) => x.k === i))), fin.length > 0 && el('h2', { class: 'tit tramo-c' }, 'Terminaron su préstamo'), PUESTOS.map((t, i) => grupo(t, fin.filter((x) => x.k === i)))] : e.ord === 'sit' ? [grupo('Vuelven a Lanús', l.filter((x) => /^Vuelve/.test(x.sigue))), grupo('Siguen a préstamo', l.filter((x) => /^(Sigue|Va a)/.test(x.sigue))), grupo('A confirmar', l.filter((x) => !/^(Vuelve|Sigue|Va a)/.test(x.sigue)))] : el('ul', { class: 'lista' }, [...l].sort((a, b) => (b[e.ord] ?? -1) - (a[e.ord] ?? -1)).map(ficha)),
        el('p', { class: 'chica' }, `Datos al ${dia(D.cedidosAl)}, de la planilla de Momento Granate, FotMob y Fortaleza Granate. Un guion es un dato que falta.`));
      pintar(); return caja;
    },
  };
  poner(raiz, cab('Plantel', `Los números son de ${D.anio}`), pestanas('plantel', [['plantel', 'Lista'], ['disponibles', 'Disponibles'], ['contratos', 'Contratos'], ['cedidos', 'Cedidos']], (v) => tabs[v]()));
}

export function menu(raiz, grupos) {
  poner(raiz, cab('Menú'), grupos.map(([g, l]) => sec(g, el('ul', { class: 'lista menu' }, l.map(([h, t, s, subs]) => el('li', {}, el('a', { href: h }, el('div', { class: 'nom' }, t), el('div', { class: 'sub' }, s)), subs && el('div', { class: 'atajos' }, subs.map(([x, n]) => el('a', { href: x }, n)))))))));
}
