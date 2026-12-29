// Tabla ancha que se desliza con el dedo: la primera columna queda fija y cada título ordena.
import { el, poner, miles } from './util.js';
import { mas } from './vistas.js';

// cols: { k, t (título corto), n (nombre completo), v(fila) => número o null, f (cómo mostrarlo), inv (true si menos es mejor) }
// filas: cualquier cosa; nombre(fila, puesto) arma la primera columna. e guarda { ord, asc, n } entre visitas.
export function tablaAncha({ cols, filas, nombre, e, tope = 40, alOrdenar, titulo = 'Jugador', natural, clase = () => '' }) {
  const caja = el('div', { class: 'desliza', tabindex: '0', role: 'region', 'aria-label': 'Tabla que se desliza hacia el costado' });
  e.n ??= tope; if (!cols.some((c) => c.k === e.ord)) e.ord = natural ? null : cols[0].k; // natural: hasta que se toca un título, queda el orden en que vienen; tocar el primer título lo recupera. Si es un texto, dice cuál es ese orden
  const pintar = () => {
    const c = cols.find((x) => x.k === e.ord), signo = e.asc ? 1 : -1, x0 = caja.scrollLeft;
    const l = !c ? filas : filas.map((x) => ({ x, v: c.v(x) })).sort((a, b) => (a.v === null) - (b.v === null) || signo * (a.v - b.v) || (cols[0].v(b.x) ?? 0) - (cols[0].v(a.x) ?? 0)).map((x) => x.x);
    let nro = 0;
    poner(caja, el('table', { class: 'cuadro larga' },
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, typeof natural === 'string' ? el('button', { type: 'button', title: natural, 'aria-label': natural, onclick: () => { e.ord = null; e.asc = false; e.n = tope; pintar(); alOrdenar?.(); } }, titulo) : titulo), cols.map((h) => el('th', { scope: 'col', class: h.k === e.ord && 'activa', 'aria-sort': h.k === e.ord ? (e.asc ? 'ascending' : 'descending') : null }, el('button', { type: 'button', title: h.n, 'aria-label': `Ordenar por ${h.n}`, onclick: () => { e.asc = h.k === e.ord ? !e.asc : !!h.inv; e.ord = h.k; e.n = tope; pintar(); alOrdenar?.(); } }, h.t, el('i', { 'aria-hidden': 'true' }, h.k === e.ord ? (e.asc ? '▲' : '▼') : '')))))),
      el('tbody', {}, l.slice(0, e.n).map((x) => el('tr', { class: clase(x) }, el('th', { scope: 'row' }, nombre(x, ++nro)), cols.map((h) => { const v = h.v(x); return el('td', { class: `${h.k === e.ord ? 'activa' : ''} ${!v ? 'cero' : ''}` }, v === null ? '–' : h.nodo ? h.nodo(x) : (h.f ?? miles)(v)); }))))),
    mas(l.length - e.n, () => { e.n += 60; pintar(); }));
    caja.scrollLeft = x0;
  };
  pintar(); return caja;
}
export const copiar = async (texto, boton) => {
  let bien = true; try { await navigator.clipboard.writeText(texto); } catch { bien = false; }
  if (!boton) return; const t = boton.textContent; boton.textContent = bien ? 'Copiado' : 'No se pudo copiar'; setTimeout(() => { boton.textContent = t; }, 1600);
};
export const botonCopiar = (texto, rotulo = 'Copiar', clase = 'boton claro') => el('button', { type: 'button', class: clase, onclick: (ev) => copiar(typeof texto === 'function' ? texto() : texto, ev.currentTarget) }, rotulo);
export const bajar = (nombre, texto, tipo = 'text/csv') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + texto], { type: `${tipo};charset=utf-8` })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
// Archivo de calendario para el celular. eventos: { f, h (opcional), id, t, s }. Con hora dura dos horas; sin hora ocupa el día.
export const bajarIcs = (nombre, eventos) => {
  const esc = (t) => t.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), utc = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
  const cuando = (x) => { if (!x.h) return [`DTSTART;VALUE=DATE:${x.f.replaceAll('-', '')}`]; const t = Date.parse(`${x.f}T${x.h}:00-03:00`); return [`DTSTART:${utc(t)}`, `DTEND:${utc(t + 72e5)}`]; };
  const texto = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Momento Granate//Calendario//ES', ...eventos.flatMap((x) => ['BEGIN:VEVENT', `UID:${x.id.normalize('NFD').replace(/[^\w-]+/g, '-')}@momentogranate`, `DTSTAMP:${utc(Date.now())}`, ...cuando(x), `SUMMARY:${esc(x.t)}`, x.s && `DESCRIPTION:${esc(x.s)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT'].filter(Boolean)), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: 'text/calendar;charset=utf-8' })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
};
// Planilla para Excel o Google Sheets, con el mismo orden de columnas que se ve.
export const aCsv = (cols, filas, nombre) => [['Nombre', ...cols.map((c) => c.n)], ...filas.map((x) => [nombre(x), ...cols.map((c) => { const v = c.v(x); return v === null ? '' : String(Math.round(v * 100) / 100).replace('.', ','); })])].map((f) => f.map((v) => (/[;"]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v)).join(';')).join('\r\n');
