// De dónde sale cada dato, qué se guarda y a quién se le pide algo. Si se suma un servicio de afuera, contarlo acá.
import { el, poner, dia } from './util.js';
import { D } from './datos.js';
import { cab, sec } from './vistas.js';
import { escribir } from './enlaces.js';
import { HAY_CUENTAS } from './claves.js';

const DE = [
  ['Partidos, goles, jugadores, técnicos, árbitros, estadios, títulos y camisetas', 'Museo Granate, las estadísticas oficiales del club.', 'https://estadisticas.clublanus.com', 'Museo Granate'],
  ['Remates, pases, puntaje y otros números de cada jugador en 2026', 'Sofascore.', 'https://www.sofascore.com', 'Sofascore'],
  ['Partidos y goles en otros clubes y selecciones', 'Transfermarkt y Wikidata. Wikidata suele contar solo la liga.', 'https://www.wikidata.org', 'Wikidata'],
  ['Mercado de pases, contratos y cedidos', 'Comunicados del club, Transfermarkt, mercadodepases.ar, Fortaleza Granate, FotMob y la prensa. Los montos son los que se publicaron: pueden no ser los exactos.', 'https://mercadodepases.ar', 'mercadodepases.ar'],
  ['Resultados y técnicos de otros clubes', 'Las bases abiertas transfermarkt-datasets (CC0) y football-data, de schochastics (ODC-BY), más Wikipedia.', 'https://github.com/schochastics/football-data', 'football-data'],
  ['Calendario y tablas de 2027', 'AFA, Conmebol, Balón Latino y Mundo Ascenso. Los resultados del día, TheSportsDB.', 'https://www.afa.com.ar', 'AFA'],
  ['Videos', 'El canal de Momento Granate y los canales oficiales de la Liga Profesional, ESPN, TNT Sports, TyC Sports, Conmebol y el club, en YouTube.', 'https://www.youtube.com/@momentogranate', 'Nuestro canal'],
  ['Fotos y escudos', 'Club Atlético Lanús, Museo Granate, FotMob y Momento Granate. Los escudos y las marcas son de sus dueños. Dos de las copas de las imágenes para compartir son de LCont5, en Wikimedia Commons.'],
];
const punto = (t, ...h) => el('li', {}, el('b', {}, t), ' ', ...h);
function borrar() {
  const caja = el('div', { class: 'borrar-todo' });
  const inicio = () => poner(caja, el('button', { type: 'button', class: 'boton claro', onclick: segura }, 'Borrar lo guardado en este dispositivo'));
  const segura = () => { poner(caja, el('p', {}, el('b', {}, '¿Lo borramos? '), 'Se pierden tus puntos, el álbum, las rachas y las partidas. No se puede deshacer.'), el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton', onclick: ya }, 'Sí, borrar'), el('button', { type: 'button', class: 'boton claro', onclick: inicio }, 'Cancelar'))); caja.querySelector('button').focus(); };
  const ya = async () => {
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('mg-')) localStorage.removeItem(k); for (const k of await caches.keys()) if (k.startsWith('mg-')) await caches.delete(k); poner(caja, el('p', { role: 'status' }, 'Listo: no queda nada guardado. Si seguís usando la página, se vuelve a guardar lo necesario.')); } catch { poner(caja, el('p', { role: 'status' }, 'No se pudo borrar. Podés hacerlo desde la configuración del navegador, en los datos del sitio.')); }
  };
  inicio(); return caja;
}
export function fuentes(raiz) {
  poner(raiz, cab('Fuentes y privacidad', 'De dónde sale cada dato y qué guardamos'), el('div', { class: 'texto-largo' },
    el('p', { class: 'destaca' }, 'Momento Granate es un medio partidario. Este sitio no es el oficial del Club Atlético Lanús ni lo representa.'),
    sec('De dónde salen los datos', el('dl', { class: 'de-donde' }, DE.map(([t, x, h, n]) => el('div', {}, el('dt', {}, t), el('dd', {}, x, h && [' ', el('a', { href: h, target: '_blank', rel: 'noopener noreferrer' }, n), '.'])))),
      el('p', {}, `Los números de Lanús están al ${dia(D.consulta)}. Cuentan los partidos oficiales igual que el club: incluyen los 28 que figuran como no jugados.`)),
    sec('Si ves un error', el('p', {}, 'Puede haberlo: son más de cien años de partidos. Escribinos con el dato y, si la tenés, la fuente. También si sos el autor de una foto o de un contenido y querés que lo corrijamos o lo saquemos.'), escribir('Avisar de un error', 'Un dato para corregir', 'boton')),
    sec('Qué guardamos de vos', el('p', {}, HAY_CUENTAS ? 'Registrarse es optativo: se puede usar todo sin cuenta, menos el ranking y los grupos. No usamos cookies propias.' : 'No hay que registrarse. No te pedimos nombre, correo ni teléfono, y no usamos cookies propias.'), el('ul', {},
      punto('En tu dispositivo.', HAY_CUENTAS && 'Si no entrás con tu cuenta, esto no nos llega. ', 'Tus puntos, las partidas, el álbum, la pregunta del día, la fecha de nacimiento si la ponés en Tu vida granate, tu pronóstico de Mi 2027 y una copia del sitio para que abra sin señal.', !HAY_CUENTAS && ' Eso no nos llega.'),
      HAY_CUENTAS && punto('Si te creás una cuenta.', 'Guardamos tu nombre y tu correo de Google, tu apodo, lo que completes de tus datos (dónde vivís, año de nacimiento, si sos socio), tus grupos, tus puestos en el ranking y tu progreso en los juegos. La fecha de Tu vida granate no se sube. Los demás ven solo tu apodo, tu país y tus resultados. El resto lo ve únicamente el equipo de Momento Granate, para saber quiénes nos siguen. A los anunciantes les podemos contar totales, nunca tus datos. Te escribimos solo si marcaste que querés novedades. Podés cambiar o borrar todo en ', el('a', { href: '#cuenta' }, 'Tu cuenta'), ', o pedirlo por correo. Si tenés menos de 13 años, tiene que registrarte un adulto.'),
      punto('Las visitas.', 'Contamos cuántas veces se abre cada pantalla con ', el('a', { href: 'https://www.goatcounter.com/help/privacy', target: '_blank', rel: 'noopener noreferrer' }, 'GoatCounter'), '. También cuántas veces se vio entero un aviso del álbum. No usa cookies y dice no guardar la dirección IP. Vemos totales: la pantalla, el sitio desde el que se llegó, el navegador, el sistema, el idioma y el país.'),
      punto('El correo.', 'Si nos escribís, usamos tu dirección solo para contestarte.')), borrar()),
    sec('Servicios de otros', el('ul', {},
      HAY_CUENTAS && punto('Google', 'confirma quién sos al ingresar y guarda las cuentas en Firebase, su servicio de base de datos. No vemos tu contraseña. ', el('a', { href: 'https://firebase.google.com/support/privacy?hl=es', target: '_blank', rel: 'noopener noreferrer' }, 'Cómo cuida los datos'), '.'),
      punto('GitHub', 'aloja la página y registra la dirección IP de quien entra, por seguridad. ', el('a', { href: 'https://docs.github.com/es/pages/getting-started-with-github-pages/what-is-github-pages', target: '_blank', rel: 'noopener noreferrer' }, 'Qué dice GitHub'), '.'),
      punto('YouTube (Google)', 'manda las miniaturas, los números del canal y los videos. Usamos su reproductor de privacidad mejorada, pero al darle play se aplican las reglas de ', el('a', { href: 'https://policies.google.com/privacy?hl=es', target: '_blank', rel: 'noopener noreferrer' }, 'Google'), '.'))),
    sec('Publicidad', el('p', {}, 'Los avisos son de comercios que acompañan a Momento Granate y dicen "Publicidad". No te siguen ni cambian según lo que mirás. Si tocás uno, salís a la página o al teléfono de ese comercio.')),
    el('p', { class: 'chica' }, HAY_CUENTAS ? 'Actualizado el 02/01/2027.' : 'Actualizado el 31/12/2026.')));
  return 'Fuentes y privacidad';
}
