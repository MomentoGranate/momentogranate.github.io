// Datos de color con fecha: lo que pasó en Lanús un día como hoy (o como el que se elija), listo para compartir.
import { citar } from './cita.js';
import { el, poner, miles, dia, plural, mini } from './util.js';
import { D, C, P, agrupar, golesDe, edadEn } from './datos.js';
import { sec, nada, enlace, mas, marcador, equipos } from './vistas.js';
import { placa } from './compartir.js';
import { compartirBoton, hoyISO } from './extras.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const diaMes = (md) => `${+md.slice(3)} de ${MESES[+md.slice(0, 2) - 1]}`;
const resultado = (p) => `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`, contra = (p) => `${p.cond === 'V' ? 'en cancha de' : 'ante'} ${p.R.n}`;

// Todo lo que tiene fecha, agrupado por mes y día. peso: cuánto importa, para ordenar.
let guardado = new Map(), jugados = new Map(), de = null;
function armar(solo) {
  if (de !== D) { de = D; guardado = new Map(); jugados = new Map(); }
  if (guardado.has(solo)) return guardado.get(solo);
  const es = (f) => f.slice(5) === solo; // solo el día pedido: armar los 366 tardaba
  const m = new Map(), pon = (f, tipo, peso, t, h, e) => { const k = f.slice(5); if (!m.has(k)) m.set(k, []); m.get(k).push({ f, a: +f.slice(0, 4), tipo, peso, t, h, e }); };
  const sigue = new Set([...D.plantel, ...D.cedidos].map((x) => x.j ?? x[0])), of = P.filter((p) => p.T.oficial && p.jugado), vistos = new Set();
  for (const T of D.T) if (T.titulo === 'principal' || T.titulo === 'ascenso') { const p = T.ps.filter((x) => x.jugado).at(-1); if (p && es(p.f)) { vistos.add(p); pon(p.f, T.titulo === 'principal' ? 'Título' : 'Ascenso', 100, T.titulo === 'principal' ? `Lanús jugó el último partido del ${T.n} ${T.anio}, que ganó: ${resultado(p)}.` : `Lanús cerró el ${T.n} ${T.anio}, el del ascenso: ${resultado(p)}.`, `#p/${p.id}`, p.R); } }
  for (const p of of) {
    if (!es(p.f) || p.gl === null || p.gr === null) continue;
    const dif = p.gl - p.gr, clasico = p.R.id === 'banfield' && p.res === 'G', copa = p.T.fam === 'Internacional' && p.res === 'G';
    for (const [i, g] of agrupar(p.goles.filter((x) => x[0] === 0 && !x[4] && typeof x[2] === 'number'), (x) => x[2])) if (g.length >= 3) { vistos.add(p); pon(p.f, 'Goleador', 70 + g.length * 4 + (p.anio >= 1990 ? 6 : 0), `${D.J[i].n} le hizo ${g.length} goles a ${p.R.n}: ${resultado(p)}.`, `#p/${p.id}`, D.J[i]); }
    if (vistos.has(p)) continue;
    if (clasico) pon(p.f, 'Clásico', 80 + dif * 3, `Lanús le ganó el clásico a Banfield: ${resultado(p)}.`, `#p/${p.id}`, p.R);
    else if (dif >= 4) pon(p.f, 'Goleada', 60 + dif * 3, `Lanús goleó a ${p.R.n}: ${resultado(p)}.`, `#p/${p.id}`, p.R);
    else if (copa) pon(p.f, 'Copas', 58 + dif, `Lanús le ganó a ${p.R.n} por la ${p.T.n}: ${resultado(p)}.`, `#p/${p.id}`, p.R);
    else pon(p.f, 'Partido', (p.res === 'G' ? 20 : p.res === 'E' ? 10 : 5) + (p.anio >= 1990 ? 8 : 0), `${{ G: 'Lanús le ganó a', E: 'Lanús empató con', P: 'Lanús perdió con' }[p.res]} ${p.R.n} por el ${p.T.n}: ${resultado(p)}.`.replace(/por el ((?:Copa|Liga|Recopa|Superliga|Primera|Segunda|Tercera|Supercopa|Promoción))/, 'por la $1'), `#p/${p.id}`, p.R);
  }
  for (const j of D.J) {
    const pj = j.t[C.pj], peso = Math.min(30, pj / 12);
    if (j.nac && es(j.nac) && !/-(00|)$/.test(j.nac) && j.nac.length === 10 && (pj >= 20 || j.pl?.sit === 'plantel')) pon(j.nac, 'Nacimiento', 45 + peso, `Nació ${j.n}, que jugó ${plural(pj, 'partido', 'partidos')} en Lanús${j.arquero ? (j.t[C.vi] ? ` y terminó ${miles(j.t[C.vi])} con la valla invicta` : '') : j.t[C.g] ? ` e hizo ${plural(j.t[C.g], 'gol', 'goles')}` : ''}.`, `#j/${j.id}`, j);
    if (pj < 20) continue;
    const ap = jugados.get(j) ?? j.ap.filter(([p, a]) => a[1] !== 2 && p.T.oficial && p.jugado).map((x) => x[0]).sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0)); jugados.set(j, ap); if (!ap.length) continue;
    const a = ap[0], z = ap.at(-1), g = es(a.f) && golesDe(a, j.i);
    if (es(a.f)) pon(a.f, 'Debut', 48 + peso + (g ? 8 : 0), `${j.n} debutó en Lanús ${contra(a)}${g ? ` y convirtió ${plural(g, 'gol', 'goles')}` : ''}: ${resultado(a)}. ${j.pl?.sit === 'plantel' ? 'Ya lleva' : 'Jugó'} ${miles(pj)} partidos.`, `#j/${j.id}`, j);
    if (es(z.f) && pj >= 50 && !sigue.has(j.i) && z.anio < D.anio) pon(z.f, 'Último partido', 40 + peso, `${j.n} jugó su último partido en Lanús ${contra(z)}: ${resultado(z)}. Fueron ${miles(pj)} en total.`, `#j/${j.id}`, j);
    if (!j.arquero && j.t[C.g] >= 10) { const c = ap.find((p) => golesDe(p, j.i)); if (c && c !== a && es(c.f)) pon(c.f, 'Primer gol', 44 + Math.min(20, j.t[C.g] / 5), `${j.n} hizo su primer gol en Lanús, ${contra(c)}: ${resultado(c)}. Llegó a ${miles(j.t[C.g])}.`, `#p/${c.id}`, j); }
    for (const n of [100, 200, 300, 400]) if (pj > n && ap[n - 1] && es(ap[n - 1].f)) pon(ap[n - 1].f, 'Marca', 50 + n / 20, `${j.n} llegó a los ${n} partidos en Lanús ${contra(ap[n - 1])}: ${resultado(ap[n - 1])}.`, `#j/${j.id}`, j);
  }
  for (const x of D.DT) { const ps = x.ps.filter((p) => p.T.oficial && p.jugado); if (ps.length >= 40 && es(ps[0].f)) pon(ps[0].f, 'Técnico', 46 + ps.length / 10, `${x.n} dirigió por primera vez a Lanús: ${resultado(ps[0])}. ${ps.at(-1).anio === D.anio ? 'Ya lleva' : 'Dirigió'} ${miles(ps.length)} partidos.`, `#dt/${x.id}`, x); }
  for (const l of m.values()) l.sort((a, b) => b.peso - a.peso || b.a - a.a);
  guardado.set(solo, m.get(solo) ?? []); return guardado.get(solo);
}
export const delMesDia = (md) => armar(md);
export const hoyPaso = () => delMesDia(hoyISO().slice(5));
export const rotuloDe = (x) => (x.tipo === 'Nacimiento' ? `Cumpleaños, ${dia(x.f)}` : `${x.tipo}, ${dia(x.f)}`);
export const frase = (x) => `Un día como hoy, en ${x.a}: ${x.t}`;
export const tarjetaFecha = (x) => { const n = +hoyISO().slice(0, 4) - x.a; return el('article', { class: 'dato-color' }, el('div', { class: 'cuando' }, x.e && mini(x.e), el('div', {}, el('b', { class: 'tit' }, x.a), el('small', {}, `${x.tipo === 'Nacimiento' ? 'Cumpleaños' : x.tipo}${n > 0 && n % 5 === 0 && x.tipo !== 'Nacimiento' ? `, hace ${n} años` : ''}`))), el('p', { class: 'medio' }, x.t), el('div', { class: 'acciones' }, enlace(x.h, 'Ver más', 'boton claro'), compartirBoton('Compartir', placa('fecha', x), `un-dia-como-hoy-${x.f}`), citar(`${dia(x.f)}. ${x.t}`, x.h))); };

// La sección de Datos de color: arranca en hoy y se puede ir a cualquier día, para preparar el posteo antes.
export function porFecha() {
  const caja = el('div'); let f = hoyISO(), n = 6, tipo = '';
  const mover = (d) => { const x = new Date(`${f}T12:00:00`); x.setDate(x.getDate() + d); f = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; n = 6; tipo = ''; pintar(); };
  const pintar = () => {
    const todo = delMesDia(f.slice(5)), l = todo.filter((x) => !tipo || x.tipo === tipo), tipos = [...new Set(todo.map((x) => x.tipo))], cal = el('input', { type: 'date', 'aria-label': 'Elegir el día' }); cal.value = f; cal.addEventListener('change', () => { if (cal.value) { f = cal.value; n = 6; tipo = ''; pintar(); } });
    poner(caja, el('div', { class: 'elige-dia' }, el('button', { type: 'button', class: 'boton claro', 'aria-label': 'Día anterior', onclick: () => mover(-1) }, '‹'), cal, el('button', { type: 'button', class: 'boton claro', 'aria-label': 'Día siguiente', onclick: () => mover(1) }, '›'), f !== hoyISO() && el('button', { type: 'button', class: 'boton claro', onclick: () => { f = hoyISO(); n = 6; tipo = ''; pintar(); } }, 'Hoy')),
      tipos.length > 1 && el('div', { class: 'grupo suelto', role: 'group', 'aria-label': 'Tipo de dato' }, ['', ...tipos].map((t) => el('button', { type: 'button', 'aria-pressed': String(t === tipo), onclick: () => { tipo = t; n = 6; pintar(); } }, t === 'Nacimiento' ? 'Cumpleaños' : t || 'Todo'))),
      l.length ? el('div', { class: 'mural' }, l.slice(0, n).map(tarjetaFecha)) : nada('No hay datos cargados para ese día.'), mas(l.length - n, () => { n += 12; pintar(); }));
  };
  // Lo mejor de los días que siguen, para prepararlo con tiempo.
  const vienen = []; for (let i = 1; i <= 45 && vienen.length < 7; i++) { const x = new Date(`${hoyISO()}T12:00:00`); x.setDate(x.getDate() + i); const g = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`, d = delMesDia(g.slice(5)).find((y) => y.tipo !== 'Partido'); if (d) vienen.push([g, d]); }
  pintar(); return [sec('Por fecha', caja), vienen.length > 0 && sec('Los próximos días', el('ul', { class: 'lista vienen' }, vienen.map(([g, d]) => el('li', {}, el('button', { type: 'button', class: 'cal27', onclick: () => { f = g; n = 6; tipo = ''; pintar(); caja.scrollIntoView({ block: 'center' }); } }, el('b', {}, dia(g).slice(0, 5)), el('div', {}, el('div', { class: 'nom' }, `${d.a}: ${d.t}`), el('div', { class: 'sub' }, d.tipo === 'Nacimiento' ? 'Cumpleaños' : d.tipo)))))))];
}
// En el inicio: los tres mejores del día.
export const hoyParaCompartir = () => { const l = hoyPaso(); return l.length ? [el('div', { class: 'mural' }, l.slice(0, 3).map(tarjetaFecha)), l.length > 3 && enlace('#datos', `Ver los ${l.length} datos de hoy`, 'ver')] : null; };
