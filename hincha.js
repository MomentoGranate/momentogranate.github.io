// Las pantallas de la cuenta: ingreso con Google, datos del hincha, ranking de Tu carrera granate, grupos y, para el equipo, quiénes son. Lo que habla con la base está en app/cuenta.js.
import { el, poner, miles, plural, esEquipo } from './util.js';
import { cab, sec } from './vistas.js';
import { hoyISO } from './extras.js';
import { CUENTAS } from './claves.js';
import { SITIO_WEB, compartirEnlace, CORREO } from './enlaces.js';
import { insignia } from './arte.js';
import { leer } from './mesa.js';
import * as Q from './cuenta.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const boton = (t, f, clase = 'boton') => el('button', { type: 'button', class: clase, onclick: f }, t), nada = (t) => el('p', { class: 'nada', role: 'status' }, t);
const ERROR = (e) => (e?.codigo === 'RED' ? 'No hay señal. Probá de nuevo en un rato.' : e?.codigo === 'SESION' || e?.estado === 401 || e?.estado === 400 ? 'Se cerró tu sesión. Volvé a entrar.' : e?.estado === 429 ? 'Hoy entró muchísima gente y se llenó el cupo del día. Tu carrera quedó guardada: se anota sola mañana.' : 'Algo falló. Probá de nuevo.');
const paises = (() => { let l; return () => (l ??= (() => { const n = new Intl.DisplayNames(['es-AR'], { type: 'region' }); return 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PR PS PT PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW'.split(' ').map((c) => [c, n.of(c)]).sort((a, b) => (a[0] === 'AR' ? -1 : b[0] === 'AR' ? 1 : a[1].localeCompare(b[1], 'es'))); })()); })();
const pais = (c) => paises().find((x) => x[0] === c)?.[1] ?? c;
const PROV = ['Buenos Aires (GBA)', 'Buenos Aires (interior)', 'Ciudad de Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'];
const OPC = { socio: ['¿Sos socio o socia?', ['Sí', 'Lo fui', 'No']], cancha: ['¿Vas a la cancha?', ['Siempre', 'A veces', 'Vivo lejos', 'No voy']], como: ['¿Cómo nos conociste?', ['YouTube', 'Instagram', 'TikTok', 'X', 'Por un amigo', 'Buscando en internet', 'Otra forma']] };

// ---------- Entrar ----------
const DE_APP = () => /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Line\/|Twitter/i.test(navigator.userAgent); // ahí Google no deja entrar
let google; const traeGoogle = () => (google ??= new Promise((si, no) => { const s = el('script', { src: 'https://accounts.google.com/gsi/client', async: true }); s.onload = si; s.onerror = () => { google = null; s.remove(); no(new Error('No cargó')); }; document.head.append(s); }));
function ingreso(alEntrar) {
  const c = el('div', { class: 'entrar-g' }); if (DE_APP()) { poner(c, el('p', {}, el('b', {}, 'Google no deja entrar desde esta aplicación. '), 'Copiá el enlace y abrilo en Chrome o Safari.'), compartirEnlace(`${SITIO_WEB}/${location.hash}`, 'Momento Granate', 'boton', 'Copiar el enlace')); return c; }
  const lugar = el('div', { class: 'boton-g' }), dice = el('p', { role: 'status' }); poner(c, lugar, dice);
  traeGoogle().then(() => { globalThis.google.accounts.id.initialize({ client_id: CUENTAS.cliente, callback: async ({ credential }) => { dice.textContent = 'Entrando…'; try { const tenia = await Q.entrar(credential); Q.vigila(); if (tenia) { await Q.baja().catch(() => {}); Q.enviar().catch(() => {}); } alEntrar(); } catch (e) { dice.textContent = ERROR(e); } } }); globalThis.google.accounts.id.renderButton(lugar, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', locale: 'es-419', width: 300 }); }).catch(() => { dice.textContent = 'No se pudo cargar el botón de Google. Revisá la señal y volvé a abrir esta pantalla.'; });
  return c;
}
const QUE_DA = [['corona', 'El ranking', 'Cada carrera suma puntos. Una tabla general, la del mes y la de hoy.'], ['dos', 'Tu grupo', 'Armás una tabla con tus amigos y la pasás por WhatsApp.'], ['album', 'Nada se pierde', 'El álbum, los puntos y los logros, en cualquier celular o computadora.']];
const puerta = (alEntrar) => el('div', { class: 'puerta' }, el('ul', { class: 'que-da' }, QUE_DA.map(([d, t, x]) => el('li', {}, insignia(d), el('div', {}, el('b', { class: 'tit' }, t), el('span', {}, x))))), ingreso(alEntrar), el('p', { class: 'chica' }, 'No vemos tu contraseña. ', el('a', { href: '#fuentes' }, 'Qué guardamos y para qué'), '.'));

// ---------- Los datos ----------
function ficha(alGuardar) {
  const s = Q.sesion(), y = s.yo ?? {}, campo = (t, n, clase = '') => el('label', { class: `campo ${clase}` }, el('span', {}, t), n), entrada = (v, x) => { const n = el('input', { type: 'text', class: 'entrada', autocomplete: 'off', ...x }); n.value = v ?? ''; return n; };
  const lista = (l, v, vacio) => { const n = el('select', {}, vacio && el('option', { value: '' }, vacio), l.map(([k, t]) => el('option', { value: k }, t))); n.value = v ?? ''; if (n.selectedIndex < 0) n.selectedIndex = 0; return n; };
  const apodo = entrada(y.apodo ?? (s.nombre ?? '').split(' ')[0], { maxlength: 20, required: true }), pa = lista(paises(), y.pais ?? 'AR'), pr = el('span', { class: 'hueco-p' }), zona = entrada(y.zona, { maxlength: 60, placeholder: 'Ej.: Remedios de Escalada' }), nace = entrada(y.nace || '', { inputmode: 'numeric', maxlength: 4, placeholder: 'Ej.: 1994' });
  let prov; const provincias = (v) => { prov = pa.value === 'AR' ? lista(PROV.map((x) => [x, x]), v, 'Elegí') : entrada(v, { maxlength: 60 }); poner(pr, campo(pa.value === 'AR' ? 'Provincia' : 'Estado o región', prov)); }; provincias(y.provincia); pa.addEventListener('change', () => provincias(''));
  const otras = Object.entries(OPC).map(([k, [t, l]]) => [k, t, lista(l.map((x) => [x, x]), y[k], 'Prefiero no decir')]), tilde = (t, v) => { const i = el('input', { type: 'checkbox' }); i.checked = Boolean(v); return [i, el('label', { class: 'tilde' }, i, el('span', {}, t))]; };
  const [nov, novL] = tilde('Quiero que me escriban por correo con novedades de Momento Granate.', y.novedades), [ok, okL] = tilde(['Acepto que guarden estos datos como dice ', el('a', { href: '#fuentes' }, 'Fuentes y privacidad'), '. Tengo 13 años o más, o me registra un adulto.'], y.acepto), dice = el('p', { class: 'aviso-j', role: 'alert' });
  const manda = el('button', { type: 'submit', class: 'boton' }, s.yo ? 'Guardar los cambios' : 'Crear mi cuenta');
  return el('form', { class: 'ficha-h', onsubmit: async (e) => { e.preventDefault(); const a = apodo.value.replace(/\s+/g, ' ').trim(), n = Number(nace.value.trim()) || 0; dice.textContent = a.length < 2 ? 'Poné un apodo de dos letras o más.' : n && (n < 1915 || n > new Date().getFullYear() - 4) ? 'Revisá el año de nacimiento.' : !ok.checked ? 'Falta aceptar cómo se guardan los datos.' : ''; if (dice.textContent) return;
    manda.disabled = true; try { await Q.guardarDatos({ apodo: a, pais: pa.value, provincia: prov.value.trim(), zona: zona.value.trim(), nace: n, ...Object.fromEntries(otras.map(([k, , x]) => [k, x.value])), novedades: nov.checked, acepto: true }); if (!s.yo) { Q.vigila(); await Q.baja().catch(() => {}); await Q.enviar().catch(() => {}); } alGuardar(); } catch (x) { dice.textContent = ERROR(x); manda.disabled = false; } } },
    el('div', { class: 'dos-h' }, campo('Apodo', apodo, 'todo-h'), el('p', { class: 'chica todo-h' }, 'El apodo y el país se ven en el ranking. Lo demás lo vemos solo nosotros y es optativo.'), campo('¿En qué país vivís?', pa), pr, campo('Ciudad o barrio', zona), campo('Año de nacimiento', nace), otras.map(([, t, x]) => campo(t, x))), okL, novL, dice, manda);
}

// ---------- Tu cuenta ----------
export function cuenta(raiz) {
  const caja = el('div', { class: 'hincha' }), ver = () => { const s = Q.sesion();
    if (!s) return poner(caja, puerta(ver)); if (!s.yo) return poner(caja, el('h2', { class: 'tit' }, 'Un último paso'), el('p', {}, 'Contanos quién sos. Lleva un minuto.'), ficha(() => { const v = leer('mg-vuelve', ''); try { localStorage.removeItem('mg-vuelve'); } catch { /* nada guardado */ } if (v) location.hash = v; else ver(); }));
    const y = s.yo, dice = el('p', { role: 'status' }), zona = el('div', { class: 'salida' }), pide = () => poner(zona, el('p', {}, el('b', {}, '¿Borramos tu cuenta? '), 'Se borran tus datos, tus puestos en el ranking y el progreso guardado. Lo que hay en este dispositivo queda. No se puede deshacer.'), el('div', { class: 'acciones' }, boton('Sí, borrar mi cuenta', async () => { poner(zona, nada('Borrando…')); try { const entero = await Q.borrarCuenta(); poner(caja, el('p', { role: 'status' }, entero ? 'Listo: tu cuenta se borró.' : `Listo: se borraron todos tus datos. Queda solo tu correo en el ingreso de Google; si querés que lo saquemos, escribinos a ${CORREO}.`), el('a', { href: '#juegos', class: 'boton' }, 'Ir a los juegos')); } catch (e) { poner(zona, nada(ERROR(e))); } }), boton('Cancelar', normal, 'boton claro'))), normal = () => poner(zona, el('div', { class: 'acciones' }, boton('Salir de la cuenta', async () => { const bien = await Q.salir(); ver(); if (!bien) caja.prepend(el('p', { role: 'status' }, 'Saliste, pero lo último que jugaste no se llegó a guardar en tu cuenta. Sigue en este dispositivo.')); }, 'boton claro'), boton('Borrar mi cuenta', pide, 'boton claro'))); normal();
    poner(caja, el('div', { class: 'carnet-h' }, el('div', {}, el('small', {}, 'Hincha granate'), el('b', { class: 'tit' }, y.apodo), el('span', {}, [y.zona, y.provincia, pais(y.pais)].filter(Boolean).join(', '))), el('img', { src: 'medios/lanus/actual.webp', alt: '' })), el('div', { class: 'acciones' }, el('a', { href: '#ranking', class: 'boton' }, 'Ver el ranking'), esEquipo() && el('a', { href: '#hinchas', class: 'boton claro' }, 'Quiénes se registraron')), el('p', { class: 'chica' }, `Entraste con ${s.mail}. El álbum, los puntos y las partidas se guardan solos en tu cuenta.`), el('details', { class: 'cambia-h' }, el('summary', {}, 'Cambiar mis datos'), ficha(() => { ver(); caja.prepend(el('p', { role: 'status' }, 'Guardado. En el ranking, el apodo nuevo sale desde tu próxima carrera.')); })), dice, zona); };
  poner(raiz, cab('Tu cuenta', 'Un solo ingreso para todo'), caja); ver(); return 'Tu cuenta';
}

// ---------- El ranking ----------
let que = 'total';
const cual = () => (que === 'dia' ? hoyISO() : que === 'mes' ? hoyISO().slice(0, 7) : ''), TIT = () => (que === 'total' ? 'Tabla general' : que === 'dia' ? 'Carrera de hoy' : que === 'mes' ? `Puntos de ${MESES[+hoyISO().slice(5, 7) - 1]}` : 'La mejor carrera de cada uno');
const detalle = (d) => (d.pts === null || d.pts === undefined ? 'Todavía no jugó' : [plural(d.pj, 'partido', 'partidos'), ...(d.vi && !d.g ? [] : [plural(d.g, 'gol', 'goles')]), ...(d.vi && !d.a ? [] : [plural(d.a, 'asistencia', 'asistencias')]), ...(d.vi ? [plural(d.vi, 'valla invicta', 'vallas invictas')] : [])].join(', '));
function filas(l, conPais = true, saca) {
  const yo = Q.sesion()?.uid; let p = 0, ant = null;
  return el('ol', { class: 'tabla-r' }, l.map((x, i) => { if (x.d.pts !== ant) { p = i + 1; ant = x.d.pts; } const sin = x.d.pts === null || x.d.pts === undefined; return el('li', { class: `${x.id === yo ? 'yo' : ''} ${!sin && p <= 3 ? `p${p}` : ''}` }, el('b', { class: 'pos-r' }, sin ? '-' : p), el('span', {}, el('b', {}, x.d.apodo), el('small', {}, detalle(x.d), conPais && x.d.pais && x.d.pais !== 'AR' ? `. ${pais(x.d.pais)}` : '')), el('b', { class: 'pts-r' }, sin ? '' : miles(x.d.pts)), saca && saca(x)); }));
}
const selector = (ver) => el('div', { class: 'grupo', role: 'group', 'aria-label': 'Período' }, [['total', 'General'], ['mes', 'Mes'], ['dia', 'Hoy'], ['siempre', 'Récord']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === que), onclick: () => { que = k; ver(); } }, t)));
export function ranking(raiz) {
  const caja = el('div', { class: 'hincha' }), lugar = el('div'), ver = () => {
    const s = Q.sesion()?.yo, k = que, c = cual(); poner(lugar, nada('Cargando…'));
    poner(caja, selector(ver), sec(TIT(), el('p', { class: 'sub' }, que === 'total' ? 'Suman todas tus carreras: la del día y las libres. Cuanto más jugás, más subís.' : que === 'dia' ? 'A todos les toca el mismo talento y el mismo objetivo. Vale la primera de "El de hoy" y suma lo que hacés en Lanús.' : que === 'mes' ? 'Suman todas las carreras del mes. El primero arranca de cero.' : 'La mejor de cada uno, en una sola partida.'), lugar), !s && el('div', { class: 'llamado-r' }, el('p', {}, el('b', {}, 'Para aparecer acá hay que tener cuenta.')), el('a', { href: '#cuenta', class: 'boton' }, 'Entrar con Google')), s && misGrupos(ver));
    const ahora = async () => { if (s) await Q.enviar().catch(() => {}); const l = await Q.tabla(k, c), yo = s && !l.some((x) => x.id === Q.sesion()?.uid) ? await Q.puesto(k, c).catch(() => null) : null; if (k !== que) return;
      const saca = esEquipo() && s && ((x) => boton('Sacar', async (e) => { const b = e.currentTarget; if (b.dataset.seguro !== 'si') { b.dataset.seguro = 'si'; b.textContent = '¿Seguro?'; return; } try { await Q.sacar(k, c, x.id); b.closest('li').remove(); } catch { b.textContent = 'No se pudo'; } }, 'ver'));
      poner(lugar, l.length ? filas(l, true, saca) : nada(k === 'dia' ? 'Hoy no jugó nadie todavía. Podés ser el primero.' : 'Todavía no hay nadie.'), yo && el('p', { class: 'tu-puesto' }, 'Estás ', el('b', {}, `${miles(yo.n)}°`), ` con ${plural(yo.d.pts, 'punto', 'puntos')}.`), el('a', { href: '#micarrera', class: 'boton' }, 'Jugar Tu carrera')); };
    ahora().catch((e) => { if (k === que) poner(lugar, nada(ERROR(e))); });
  };
  poner(raiz, cab('Ranking', 'Tu carrera granate'), caja); ver(); return 'Ranking';
}

// ---------- Grupos ----------
function misGrupos() {
  const l = el('div'), nombre = el('input', { type: 'text', class: 'entrada', maxlength: 30, placeholder: 'Ej.: Los de la platea', 'aria-label': 'Nombre del grupo' }), dice = el('p', { class: 'aviso-j', role: 'alert' });
  Q.grupos().then((g) => poner(l, g.length ? el('ul', { class: 'mis-g' }, g.map((x) => el('li', {}, el('a', { href: `#grupo/${x.id}` }, x.d.nombre)))) : el('p', {}, 'Armá uno, pasá el enlace y compitan entre ustedes.'))).catch(() => poner(l, nada('No se pudieron traer tus grupos.')));
  return sec('Tus grupos', l, el('form', { class: 'nuevo-g', onsubmit: async (e) => { e.preventDefault(); const n = nombre.value.trim(), b = e.submitter; if (n.length < 2) { dice.textContent = 'Ponele un nombre al grupo.'; return; } if ((Q.sesion().yo.grupos ?? []).length >= 20) { dice.textContent = 'Podés estar en hasta veinte grupos.'; return; } if (b) b.disabled = true; try { location.hash = `#grupo/${await Q.crearGrupo(n)}`; } catch (x) { dice.textContent = ERROR(x); if (b) b.disabled = false; } } }, nombre, el('button', { type: 'submit', class: 'boton' }, 'Crear grupo')), dice);
}
export function grupo(raiz, id = '') {
  const g = id.toUpperCase(), caja = el('div', { class: 'hincha' }), ver = async () => {
    const s = Q.sesion(); if (!s?.yo) { try { localStorage.setItem('mg-vuelve', `#grupo/${g}`); } catch { /* sin permiso para guardar */ } return poner(caja, el('h2', { class: 'tit' }, 'Te invitaron a un grupo'), el('p', {}, 'Entrá con Google para sumarte y competir en Tu carrera granate.'), s ? ficha(ver) : puerta(ver)); } try { localStorage.removeItem('mg-vuelve'); } catch { /* nada guardado */ }
    poner(caja, nada('Cargando…')); const x = await Q.grupo(g); if (!x) return poner(caja, nada('Ese grupo no existe. Pedí el enlace de nuevo.'), el('a', { href: '#ranking', class: 'boton' }, 'Ver el ranking'));
    const estoy = (s.yo.grupos ?? []).includes(g), dueno = x.d.dueno === s.uid; if (!estoy) { const n = (await Q.miembros(g)).length, b = boton('Sumarme', async () => { b.disabled = true; try { await Q.unirse(g); await ver(); } catch (e) { b.disabled = false; b.after(nada(e.codigo === 'LLENO' ? 'El grupo ya tiene cincuenta personas: no entra nadie más.' : ERROR(e))); } }); return poner(caja, el('h2', { class: 'tit' }, x.d.nombre), el('p', {}, `${n === 1 ? 'Hay una persona' : `Son ${n}`} en este grupo.`), b); }
    await Q.enviar().catch(() => {}); const l = await Q.tablaGrupo(g, que, cual()), otra = () => ver().catch((e) => poner(caja, nada(ERROR(e))));
    const saca = dueno && ((m) => m.id !== s.uid && boton('Sacar', async (e) => { const b = e.currentTarget; if (b.dataset.seguro !== 'si') { b.dataset.seguro = 'si'; b.textContent = '¿Seguro?'; return; } try { await Q.dejar(g, m.id); otra(); } catch { b.textContent = 'No se pudo'; } }, 'ver'));
    const sale = boton('Salir del grupo', async () => { if (sale.dataset.seguro !== 'si') { sale.dataset.seguro = 'si'; sale.textContent = '¿Seguro que salís?'; return; } try { await Q.dejar(g); location.hash = '#ranking'; } catch { sale.textContent = 'No se pudo'; } }, 'boton claro');
    poner(caja, el('h2', { class: 'tit' }, x.d.nombre), selector(otra), sec(TIT(), filas(l, false, saca)), el('div', { class: 'acciones' }, compartirEnlace(`${SITIO_WEB}/#grupo/${g}`, `Sumate a ${x.d.nombre}, en Tu carrera granate`, 'boton', 'Invitar'), el('a', { href: '#micarrera', class: 'boton claro' }, 'Jugar'), sale));
  };
  poner(raiz, cab('Tu grupo', 'Tu carrera granate entre amigos'), caja); ver().catch((e) => poner(caja, nada(ERROR(e)))); return 'Tu grupo';
}

// ---------- Al terminar una carrera ----------
export async function alTerminar(c, dia) {
  const s = Q.sesion(); if (!s?.yo) { poner(c, el('div', {}, el('b', { class: 'tit' }, 'Esta carrera puede entrar al ranking'), el('span', {}, 'Entrá con Google y te la anotamos.')), el('a', { href: '#cuenta', class: 'boton' }, 'Entrar')); return; }
  poner(c, nada('Anotando tu carrera…')); try { await Q.enviar(); const k = 'total', p = await Q.puesto(k, ''); poner(c, el('div', {}, el('b', { class: 'tit' }, p ? `Estás ${miles(p.n)}° en la tabla general` : 'Tu carrera quedó anotada'), el('span', {}, Q.pendientes().length ? 'Estos puntos se suman en menos de un minuto.' : p ? `Ya sumaste ${plural(p.d.pts, 'punto', 'puntos')}.` : '')), el('a', { href: '#ranking', class: 'boton', onclick: () => { que = k; } }, 'Ver el ranking')); }
  catch (e) { poner(c, el('div', {}, el('span', {}, `${ERROR(e)}${e?.estado === 429 ? '' : ' Tu carrera quedó guardada para anotarla.'}`))); }
}

// ---------- Para el equipo: quiénes se registraron ----------
export function hinchas(raiz) {
  const caja = el('div', { class: 'hincha' }); poner(raiz, cab('Quiénes se registraron', 'Solo lo ve el equipo'), caja); if (!esEquipo()) return false;
  const cuenta = (l, f) => { const m = new Map(); for (const x of l) { const v = f(x); if (v) m.set(v, (m.get(v) ?? 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); }, barras = (t, l, tope = 12) => l.length > 0 && sec(t, el('ol', { class: 'barras-h' }, l.slice(0, tope).map(([n, c]) => el('li', {}, el('span', {}, n), el('b', {}, miles(c)), el('i', { estilo: { width: `${(100 * c) / l[0][1]}%` } })))));
  const baja = (nombre, l, cols) => { const q = (v) => { const t = String(v ?? '').replace(/^[=+\-@\t]/, "'$&"); return /[;"\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t; }, a = el('a', { href: URL.createObjectURL(new Blob([`\ufeff${[cols, ...l.map((x) => cols.map((k) => (k === 'novedades' ? (x[k] ? 'sí' : 'no') : k === 'pais' ? pais(x[k]) : q(x[k]))))].map((f) => f.join(';')).join('\r\n')}`], { type: 'text/csv' })), download: nombre }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const ver = async () => { poner(caja, nada('Cargando…')); const l = (await Q.todos()).map((x) => x.d), y = new Date().getFullYear(), nov = l.filter((x) => x.novedades), edad = (n) => { const e = y - n; return n ? (e < 18 ? 'Menos de 18' : e < 25 ? '18 a 24' : e < 35 ? '25 a 34' : e < 50 ? '35 a 49' : e < 65 ? '50 a 64' : '65 o más') : ''; };
    poner(caja, el('div', { class: 'cifras' }, [[l.length, 'registrados'], [nov.length, 'quieren novedades'], [l.filter((x) => x.pais !== 'AR').length, 'viven afuera']].map(([n, t]) => el('div', { class: 'cifra' }, el('b', {}, miles(n)), el('span', {}, t)))), el('div', { class: 'acciones' }, boton('Bajar todos', () => baja('hinchas.csv', l, ['apodo', 'nombre', 'mail', 'pais', 'provincia', 'zona', 'nace', 'socio', 'cancha', 'como', 'novedades'])), boton('Bajar los que quieren novedades', () => baja('novedades.csv', nov, ['nombre', 'mail']), 'boton claro')), el('p', { class: 'chica' }, 'Escribiles solo a los que quieren novedades. El archivo tiene datos personales: no lo compartas.'),
      barras('Dónde viven', cuenta(l, (x) => pais(x.pais))), barras('Provincia', cuenta(l.filter((x) => x.pais === 'AR'), (x) => x.provincia)), barras('Ciudad o barrio', cuenta(l, (x) => x.zona), 25), barras('Edad', cuenta(l, (x) => edad(x.nace))), barras('Socios', cuenta(l, (x) => x.socio)), barras('Van a la cancha', cuenta(l, (x) => x.cancha)), barras('Cómo nos conocieron', cuenta(l, (x) => x.como))); };
  ver().catch((e) => poner(caja, nada(e?.estado === 403 ? 'Tu cuenta no está en la lista del equipo.' : ERROR(e)), !Q.sesion() && el('a', { href: '#cuenta', class: 'boton' }, 'Entrar'))); return 'Quiénes se registraron';
}
