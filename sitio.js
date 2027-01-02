// El marco de la página: encabezado con menú, buscador, pie y animaciones. Las pantallas las arma vistas.js.
import { HAY_CUENTAS, HAY_AVISOS } from './claves.js';
import { el, poner, icono, quieto, norm, dia, esEquipo, historiasVisibles, debutVisible } from './util.js';
import { D } from './datos.js';
import { resultadosDe } from './vistas.js';
import { acompanan } from './anuncios.js';
import { escribir } from './enlaces.js';

// Menú del sitio: [enlace, nombre, subsecciones].
const SITIO = [
  ['#juegos', 'Juegos', [['#formacion', 'Tu formación'], ['#album', 'El álbum'], ['#juegos', 'Todos los juegos'], ['#pregunta', 'La pregunta del día'], ...(debutVisible() ? [['#debut', 'Camino al debut']] : []), ['#armalo', 'Armá tu Lanús'], ['#micarrera', 'Tu carrera granate'], ...(HAY_CUENTAS ? [['#ranking', 'Ranking y grupos'], ['#cuenta', 'Tu cuenta']] : []), ['#grilla', 'La grilla'], ['#masomenos', 'Más o menos'], ['#conexiones', 'Conexiones'], ['#oncetapado', 'El once incompleto'], ['#quiensoy', '¿Quién soy?'], ['#bingo', 'Bingo granate'], ['#cadena', 'La cadena'], ['#tanda', 'Copa Argentina'], ['#impostor', 'El impostor'], ['#desafio', 'Adiviná el jugador'], ['#trivia', 'Trivia'], ['#once', 'Once ideal'], ['#duelo', 'Mano a mano']]],
  ['#proximo', 'Temporada', [['#proximo', 'Calendario'], ['#mi2027', 'Mi 2027'], ['#torneos27', 'Tablas y torneos'], ['#anio', 'El año en números'], ['#duelo/tt', 'Comparar años']]],
  ['#plantel', 'Jugadores', [['#plantel', 'Plantel'], ['#jugadores', 'Todos los jugadores'], ['#rendimiento', 'Rendimiento'], ['#mercado', 'Mercado de pases'], ['#exlanus', 'Los ex hoy'], ['#glorias', 'Glorias']]],
  ['#partidos', 'Partidos', [['#partidos', 'Todos los partidos'], ['#goles', 'Goles en video'], ['#videoteca', 'La videoteca'], ['#rivales', 'Rivales'], ['#tecnicos', 'Técnicos'], ['#arbitros', 'Árbitros'], ['#estadios', 'Estadios']]],
  ['#historia', 'Historia', [['#historia', 'Línea de tiempo'], ['#vida', 'Tu vida granate'], ...(historiasVisibles() ? [['#historias', 'Historias']] : []), ['#records', 'Récords'], ['#hitos', 'Por cumplirse'], ['#temporadas', 'Año por año'], ['#torneos', 'Campeonatos'], ['#titulos', 'Títulos'], ['#camisetas', 'Camisetas'], ['#presidentes', 'Presidentes'], ['#datos', 'Datos de color']]],
  ['#noticias', 'Noticias'],
  ['#mg', 'Nosotros', [['#mg', 'Videos y transmisiones'], ['#equipo', 'El equipo'], ...(HAY_AVISOS ? [['#avisos', 'Avisos al celular']] : []), ['#fuentes', 'Fuentes y privacidad']]],
  ['#taller', 'Taller', [['#zocalos', 'Zócalos'], ['#vivo', 'Modo transmisión'], ['#taller', 'Todo el taller']]],
];
const HOY = () => esEquipo() && ['', 'Lanús hoy', [['#noticias', 'Noticias']]];
// Lo del equipo (Taller y noticias de otros medios) se prende tocando cinco veces el logo del pie. No es una clave: solo lo saca de la vista.
let toques = 0, ultimo = 0; const tocarLogo = () => { const t = Date.now(); toques = t - ultimo < 900 ? toques + 1 : 1; ultimo = t; if (toques === 5) { toques = 0; location.hash = '#taller'; } };
const visible = () => SITIO.filter((s) => !['#taller', '#noticias'].includes(s[0]) || esEquipo());
const deQuien = (h) => SITIO.find((s) => s[0] === h || s[2]?.some((x) => x[0] === h))?.[0];
const boton = (nombre, dibujo, clase, onclick) => el('button', { class: `redondo ${clase}`, type: 'button', 'aria-label': nombre, onclick }, icono(dibujo));

// ---------- Ventanas: menú del celular y buscador ----------
const ventana = (clase, nombre, ...h) => { const d = el('dialog', { class: clase, 'aria-label': nombre }, ...h); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('a')) d.close(); }); document.body.append(d); return d; };
let menu, busca, caja;
export function abrirBuscador() { if (!D || busca.open) return; menu.close(); busca.showModal(); caja.select(); }

// ---------- Encabezado: se arma una sola vez; después solo se marca dónde estamos ----------
let volver, cab, calma = 0; // al cambiar de pantalla el encabezado no se esconde
export function armarSitio(alVolver) {
  cab = document.querySelector('#cabecera');
  const res = el('div', { class: 'res' }), ayuda = () => el('p', { class: 'chica' }, 'Escribí un jugador, un rival, un torneo, un técnico, un árbitro o un estadio.');
  caja = el('input', { type: 'search', placeholder: '¿Qué buscás?', 'aria-label': 'Buscar en toda la página', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  caja.addEventListener('input', () => poner(res, norm(caja.value).trim().length > 1 ? resultadosDe(caja.value) : ayuda())); poner(res, ayuda());
  busca = ventana('ventana-busca', 'Buscador', el('div', { class: 'dentro' }, el('div', { class: 'renglon-busca' }, el('div', { class: 'buscar' }, icono('buscar'), caja), boton('Cerrar el buscador', 'cerrar', '', () => busca.close())), res));
  menu = ventana('ventana-menu', 'Menú', el('div', { class: 'vm-cab' }, el('a', { href: '#inicio', class: 'nombre' }, el('img', { src: 'logo.png', alt: '', width: 40 }), el('span', { class: 'tit' }, 'Momento Granate')), boton('Cerrar el menú', 'cerrar', '', () => menu.close())),
    el('ul', {}, visible().map(([h, t, s], i) => el('li', { estilo: { '--i': i } }, s ? el('details', { name: 'menu' }, el('summary', { class: 'tit' }, t), el('div', {}, s.map(([x, n]) => el('a', { href: x }, n)))) : el('a', { href: h, class: 'tit' }, t)))));
  volver = boton('Volver', 'volver', 'volver', alVolver);
  const nav = el('nav', { class: 'arriba', 'aria-label': 'Secciones' }, visible().map(([h, t, s]) => el('div', {}, el('a', { href: h, 'data-h': h, class: s ? 'con-sub' : '' }, t), s && el('div', { class: 'desplegable' }, s.map(([x, n]) => el('a', { href: x, 'data-s': x }, n))))));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.add('cerrado'); document.activeElement?.blur(); } });
  nav.addEventListener('pointerleave', () => nav.classList.remove('cerrado')); nav.addEventListener('keydown', () => nav.classList.remove('cerrado'));
  poner(cab, el('div', { class: 'dentro' }, el('button', { type: 'button', class: 'salto', onclick: () => document.querySelector('#vista').focus() }, 'Ir al contenido'), volver, el('a', { href: '#inicio', class: 'nombre', 'aria-label': 'Momento Granate, ir al inicio' }, el('img', { src: 'logo.png', alt: '', width: 40 }), el('span', { class: 'tit' }, 'Momento Granate')), nav,
    boton('Buscar', 'buscar', 'lupa', abrirBuscador), boton('Abrir el menú', 'menu', 'hambur', () => menu.showModal())));
  poner(document.querySelector('#pie'), el('div', { class: 'dentro' }, el('div', { class: 'pie-marca' }, el('img', { src: 'logo-chico.webp', alt: 'Momento Granate', width: 190, loading: 'lazy', onclick: tocarLogo }), el('p', {}, 'Medio partidario del Club Atlético Lanús.'), el('p', { class: 'pie-fuente' }, `Datos: estadísticas oficiales del club, al ${dia(D.consulta)}.`), el('p', { class: 'pie-fuente' }, 'Sitio partidario: no es el oficial del club.'), el('p', { class: 'pie-contacto' }, escribir('Escribinos', 'Desde la página'), escribir('Anunciá con nosotros', 'Quiero anunciar en Momento Granate'))), acompanan(),
    el('nav', { 'aria-label': 'Mapa del sitio' }, [HOY(), ...visible().filter((s) => s[2])].filter(Boolean).map(([, t, s]) => el('div', {}, el('b', { class: 'tit' }, t), s.map(([x, n]) => el('a', { href: x }, n)))))));
  addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest?.('input, textarea, select, dialog')) { e.preventDefault(); abrirBuscador(); } });
  let antes = scrollY; addEventListener('scroll', () => { const y = scrollY; if (performance.now() < calma) { antes = y; return; } if (Math.abs(y - antes) < 6) return; document.body.classList.toggle('escondida', y > antes && y > 160); antes = y; }, { passive: true });
}
export function marcarSitio(seccion, interna) {
  calma = performance.now() + 500; const q = deQuien(seccion); document.body.classList.remove('escondida'); volver.hidden = !interna;
  for (const a of cab.querySelectorAll('[data-h], [data-s]')) a.toggleAttribute('data-aca', (a.dataset.h ?? a.dataset.s) === (a.dataset.h ? q : seccion));
}
export const cerrarVentanas = () => { menu?.close(); busca?.close(); };

// ---------- Animaciones: los datos se dibujan cuando aparecen en pantalla ----------
const MOV = '.gep, .columnas, .estrellas, .ultimos, .plantilla, .accesos, .par-dato, .tramos';
const numero = (b) => { const fin = b.textContent, m = fin.match(/^([+-]?)([\d.]+)(%?)$/), n = m && Number(m[2].replaceAll('.', '')); if (!m || n < 8) return; const t0 = performance.now(), paso = (t) => { if (!b.isConnected) return; const k = Math.min(1, (t - t0) / 800); b.textContent = k < 1 ? m[1] + Math.round(n * (1 - (1 - k) ** 4)).toLocaleString('es-AR') + m[3] : fin; if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); setTimeout(() => { b.textContent = fin; }, 1100); };
let ojo;
export function animar(raiz) {
  ojo?.disconnect(); if (quieto()) return;
  ojo = new IntersectionObserver((l) => { for (const { target: t, isIntersecting } of l) { if (!isIntersecting) continue; ojo.unobserve(t); if (t.tagName === 'B') numero(t); else { t.classList.add('vio'); setTimeout(() => t.classList.remove('mov', 'vio'), 1300); } } }, { threshold: 0.12 });
  for (const t of raiz.querySelectorAll(MOV)) { if (t.closest('.rival')) continue; const hijos = t.matches('.columnas') ? t.querySelectorAll('li') : t.children; [...hijos].slice(0, 40).forEach((h, i) => h.style.setProperty('--i', Math.min(i, 14))); t.classList.add('mov'); ojo.observe(t); }
  for (const b of raiz.querySelectorAll('.cifra b, .trio b')) if (!(document.body.classList.contains('sin-entrada') && b.closest('.afiche'))) ojo.observe(b); // la cabecera ya se estaba viendo
}

// Pasar de una pantalla a otra: la foto o el escudo que se tocó viaja hasta la portada de la ficha.
let tocada = null;
addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); tocada = a && /^#(j|dt|r)\//.test(a.getAttribute('href')) ? a.querySelector('.mini img, .figurin img, .con-cara img') ?? (a.matches('.figurin') ? a.querySelector('img') : null) : null; }, true);
export function pasar(cambiar) {
  const de = tocada; tocada = null; cerrarVentanas();
  if (!document.startViewTransition || quieto() || document.hidden) { cambiar(); return; }
  if (de?.isConnected && de.naturalWidth) de.style.viewTransitionName = 'foto';
  let a, tx; const t = document.startViewTransition(async () => {
    de?.style.removeProperty('view-transition-name'); cambiar(); if (!de) return;
    a = document.querySelector('#vista .afiche .retrato img, #vista .afiche .escudote'); if (!a) return;
    a.style.animation = 'none'; a.style.viewTransitionName = 'foto'; tx = a.closest('.afiche').querySelector('.texto'); if (tx) tx.style.viewTransitionName = 'texto'; await Promise.race([a.decode().catch(() => {}), new Promise((r) => setTimeout(r, 160))]);
  });
  t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { a?.style.removeProperty('view-transition-name'); tx?.style.removeProperty('view-transition-name'); });
}
