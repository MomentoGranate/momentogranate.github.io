// Mercado de pases: refuerzos y bajas de cada ventana desde 2005, con montos, contratos y fuente. Sale de mercado.csv.
import { el, poner, dia, plural, lista, botones, imagen, mini, norm, esEquipo } from './util.js';
import { D } from './datos.js';
import { cab, sec, nada, estado, enlace, cifra } from './vistas.js';
import { telon } from './portadas.js';

const TIPO = { Compra: 'Compra', Venta: 'Venta', Libre: 'Libre', 'Préstamo': 'A préstamo', 'Fin de préstamo': 'Fin de préstamo', Inferiores: 'De Inferiores', Retiro: 'Se retiró', 'Sin dato': 'Sin dato del tipo de pase' };
const euros = (n) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 2 })} M €` : `${Math.round(n / 1e3)} mil €`);
// Lo que publicó la prensa, siempre en dólares: "$1.700.000" en la planilla es "USD 1,7 M".
const dolares = (t) => { if (!t || t === '$0') return ''; const m = t.match(/^\$([\d.]+)$/); return m ? `USD ${(+m[1].replaceAll('.', '') / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 2 })} M` : t; };
const clave = (v) => { const [q, a] = v.split(' '); return `${q === 'Verano' ? 'verano' : 'invierno'}-${a.replace('/', '-')}`; };

let pases;
function leer() {
  const cedido = new Map(D.cedidos.filter((c) => c[16]).map((c) => [norm(c[1]), c[16]]));
  return D.mercado.map(([f, v, i, n, o, d, tipo, hasta, precio, det, club, esc, pu, edad, valor, monto, duda]) => {
    const j = i !== null ? D.J[i] : null, foto = cedido.get(norm(n));
    return { f, v, j, n: j?.n ?? n, alta: d === 'Lanús', tipo, hasta, usd: dolares(precio), det, club, esc, pu, edad: +edad || 0, valor, monto, duda, cara: j?.foto ? j : foto ? { k: 'j', id: foto, n, foto: 2 } : null, R: D.R.find((r) => r.n === club && r.foto) };
  });
}
const escudo = (x) => (x.esc ? el('span', { class: 'mini esc', 'aria-hidden': 'true' }, el('img', { src: `medios/o/${x.esc}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.remove() })) : x.R ? mini(x.R) : null);
const precioDe = (x) => (x.usd ? [x.usd, x.monto ? `${euros(x.monto)} según Transfermarkt` : ''] : x.monto ? [euros(x.monto), 'según Transfermarkt'] : null);
const nombre = (x) => (x.j ? enlace(`#j/${x.j.id}`, x.n) : x.n);
const duda = (x) => esEquipo() && x.duda && el('p', { class: 'aviso-pase' }, el('span', { class: 'sello duda' }, x.tipo === 'Sin dato' ? 'Completar' : 'Verificar'), ` ${x.duda}.`);
// El contrato: el que dice el pase o, si sigue en Lanús, el del plantel.
const contrato = (x, ultimo) => {
  const pl = x.j?.pl, mes = (h) => h.split('-').slice(0, 2).reverse().join('/');
  if (x.tipo === 'Préstamo') return x.hasta ? `Préstamo hasta el ${dia(x.hasta)}` : '';
  if (x.alta && ultimo && pl?.hasta && ['plantel', 'cedido', 'vuelve'].includes(pl.sit)) return `Contrato hasta ${pl.hasta}${pl.conf ? ' (a confirmar)' : ''}`;
  return x.hasta ? `Contrato hasta ${mes(x.hasta)}` : '';
};
function ficha(x) {
  const p = precioDe(x), ult = !pases.some((y) => y !== x && y.j && y.j === x.j && y.alta && y.tipo !== 'Fin de préstamo' && y.orden < x.orden), c = contrato(x, ult);
  const cara = x.cara ? el('div', { class: `cara ${x.cara.foto === 2 ? 'recorte' : ''}` }, imagen(x.cara)) : el('div', { class: 'cara sin-foto' }, (x.j && telon(x.j)) || escudo(x));
  return el('li', { class: `fichaje ${x.alta ? 'llega' : 'sale'}` }, cara, el('div', { class: 'cuerpo' },
    el('h3', { class: 'tit' }, nombre(x)), el('p', { class: 'sub' }, [x.pu, x.edad > 0 && `${x.edad} años`].filter(Boolean).join(' · ')),
    el('p', { class: 'viaje' }, x.club ? [escudo(x), el('span', {}, el('small', {}, x.alta ? 'Llegó de' : 'Se fue a'), x.club)] : el('span', {}, x.tipo === 'Retiro' ? 'Dejó el fútbol' : 'Sin club informado')),
    el('p', { class: 'cuanto' }, el('b', {}, p ? p[0] : x.tipo === 'Sin dato' ? 'Sin dato' : TIPO[x.tipo]), el('span', {}, p ? [TIPO[x.tipo], p[1]].filter(Boolean).join('. ').replace('. según', ', según') : x.tipo === 'Compra' || x.tipo === 'Venta' ? 'Monto no informado' : x.tipo === 'Sin dato' ? 'No se informó cómo fue el pase' : '')),
    c && el('p', { class: 'firma' }, c), x.det && el('p', { class: 'sub' }, x.det), x.f && !/^Fin/.test(x.tipo) && el('p', { class: 'sub' }, dia(x.f)), duda(x)));
}
const corta = (x) => el('li', {}, el('div', { class: 'hito ex' }, x.cara ? mini(x.cara) : mini({ k: 'j', n: x.n, foto: 0 }), el('div', {}, el('div', { class: 'nom' }, nombre(x)), x.club && el('div', { class: 'ex-club' }, escudo(x), el('span', {}, x.club)), x.det && el('div', { class: 'sub' }, x.det), duda(x)), el('span')));
// Renglón de los más caros y del buscador: nombre, club, ventana y monto.
const renglon = (x, i) => { const p = precioDe(x); return el('li', {}, el('div', { class: `pase-fila ${i === null ? 'suelto' : ''}` }, i !== null && el('b', { class: 'nro' }, i + 1), x.cara ? mini(x.cara) : mini({ k: 'j', n: x.n, foto: 0 }), el('div', {}, el('div', { class: 'nom' }, nombre(x)), el('div', { class: 'ex-club' }, escudo(x), el('span', {}, `${x.alta ? 'De' : 'A'} ${x.club || 'sin club'}`)), el('div', { class: 'sub' }, enlace(`#mercado/${clave(x.v)}`, x.v))), el('div', { class: 'n' }, p ? (i === null ? p[0] : euros(x.monto)) : TIPO[x.tipo].replace('Sin dato del tipo de pase', 'Sin dato'), p && el('small', {}, i !== null && x.usd ? `${x.usd}, prensa` : TIPO[x.tipo])))); };

export function mercado(raiz, id) {
  pases = leer(); pases.forEach((x, i) => { x.orden = i; });
  const ventanas = [...new Set(pases.map((x) => x.v))], v = ventanas.find((x) => clave(x) === id) ?? ventanas[0], en = ventanas.indexOf(v), e = estado('mercado', { ver: 'ventana', q: '', lado: 'baja' });
  if (id) e.ver = 'ventana';
  const cuerpo = el('div'), arriba = el('div');
  const deVentana = () => {
    const l = pases.filter((x) => x.v === v), peso = (x) => (x.monto || 0) + (x.usd ? 1 : 0) + ({ Compra: 4, Venta: 4, Libre: 3, 'Préstamo': 2 }[x.tipo] ?? 1) / 10, por = (a, b) => peso(b) - peso(a);
    const altas = l.filter((x) => x.alta && !['Fin de préstamo', 'Inferiores'].includes(x.tipo)).sort(por), bajas = l.filter((x) => !x.alta && !['Fin de préstamo', 'Préstamo'].includes(x.tipo)).sort(por);
    const prestados = l.filter((x) => !x.alta && x.tipo === 'Préstamo').sort(por), otras = [['Volvieron de préstamo', l.filter((x) => x.alta && x.tipo === 'Fin de préstamo')], ['Subieron de Inferiores', l.filter((x) => x.tipo === 'Inferiores')], ['Terminaron su préstamo en Lanús', l.filter((x) => !x.alta && x.tipo === 'Fin de préstamo')]];
    const total = (y) => y.reduce((n, x) => n + x.monto, 0), abierto = en === 0;
    return [
      el('div', { class: 'elige-anio' }, ventanas[en + 1] ? enlace(`#mercado/${clave(ventanas[en + 1])}`, [el('span', { class: 'oculto' }, 'Mercado anterior'), el('span', { 'aria-hidden': 'true' }, '‹')], 'boton claro flecha') : el('span'), lista('Mercado', ventanas.map((x) => [clave(x), x]), clave(v), (x) => { location.hash = `#mercado/${x}`; }), en > 0 ? enlace(`#mercado/${clave(ventanas[en - 1])}`, [el('span', { class: 'oculto' }, 'Mercado siguiente'), el('span', { 'aria-hidden': 'true' }, '›')], 'boton claro flecha') : el('span')),
      el('div', { class: 'cifras seis' }, cifra(altas.length, altas.length === 1 ? 'refuerzo' : 'refuerzos'), cifra(bajas.length, bajas.length === 1 ? 'baja' : 'bajas'), cifra(prestados.length, 'cedidos'), total(l.filter((x) => x.alta)) > 0 && cifra(euros(total(l.filter((x) => x.alta))), 'en compras'), total(l.filter((x) => !x.alta)) > 0 && cifra(euros(total(l.filter((x) => !x.alta))), 'en ventas')),
      abierto && el('p', { class: 'chica' }, 'Este mercado sigue abierto: se actualiza a medida que se confirman los pases.'),
      sec('Refuerzos', altas.length ? el('ul', { class: 'fichajes' }, altas.map(ficha)) : nada(abierto ? 'Todavía no hay refuerzos confirmados.' : 'No hay refuerzos registrados en este mercado.')),
      sec('Bajas', bajas.length ? el('ul', { class: 'fichajes' }, bajas.map(ficha)) : nada('No hay bajas registradas en este mercado.')),
      prestados.length > 0 && sec('Se fueron a préstamo', el('ul', { class: 'fichajes' }, prestados.map(ficha))),
      el('div', { class: 'vitrina' }, otras.filter(([, y]) => y.length).map(([t, y]) => sec(t, el('ul', { class: 'lista' }, y.map(corta))))),
    ];
  };
  const caros = () => { const l = pases.filter((x) => x.monto && x.alta === (e.lado === 'alta')).sort((a, b) => b.monto - a.monto).slice(0, 25); return [botones('Lado', [['baja', 'Ventas'], ['alta', 'Compras']], e.lado, (x) => { e.lado = x; pintar(); }), el('ul', { class: 'lista' }, l.map((x, i) => renglon(x, i))), el('p', { class: 'chica' }, 'Ordenados por el monto en euros de Transfermarkt, desde 2005. Incluye los préstamos con cargo.')]; };
  const buscar = () => {
    const caja = el('div'), ver = () => { const q = norm(e.q.trim()), l = q.length < 2 ? [] : pases.filter((x) => norm(`${x.n} ${x.club}`).includes(q)); poner(caja, q.length < 2 ? el('p', { class: 'chica' }, 'Escribí al menos dos letras de un jugador o de un club.') : [el('p', { class: 'chica' }, plural(l.length, 'movimiento', 'movimientos')), l.length ? el('ul', { class: 'lista' }, l.slice(0, 80).map((x) => renglon(x, null))) : nada('No hay pases con ese nombre.')]); };
    ver(); return [el('input', { type: 'search', class: 'entrada', placeholder: 'Buscar por jugador o club', 'aria-label': 'Buscar por jugador o club', value: e.q, oninput: (ev) => { e.q = ev.target.value; ver(); } }), caja];
  };
  const pintar = () => { poner(arriba, botones('Ver', [['ventana', 'Por mercado'], ['caros', 'Los más caros'], ['buscar', 'Buscar']], e.ver, (x) => { e.ver = x; pintar(); })); poner(cuerpo, e.ver === 'caros' ? caros() : e.ver === 'buscar' ? buscar() : deVentana()); };
  poner(raiz, cab('Mercado de pases', 'Refuerzos, bajas, montos y contratos desde 2005'), arriba, cuerpo,
    el('p', { class: 'chica' }, 'Los montos en dólares son los que publicó la prensa; los de euros, de Transfermarkt. Pueden no coincidir. Los totales suman solo los montos conocidos en euros. Las listas vienen de Transfermarkt, mercadodepases.ar, la planilla de Momento Granate, Fortaleza Granate y FotMob. ', enlace('#plantel', 'Ver todos los contratos'), '.')); pintar();
  return id ? `Mercado, ${v}` : 'Mercado de pases';
}
