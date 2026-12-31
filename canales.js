// Lo último de los canales partidarios de YouTube, todo junto y del más nuevo al más viejo (Noticias > Videos).
import { el, poner, lista, norm, icono, plural } from './util.js';
import { sec, nada, mas, enlace, estado } from './vistas.js';
import { filtrar } from './piezas.js';
import { CANALES, cuadroVideo, ultimosVideos, cuando, nombrados } from './extras.js';
import { YOUTUBE } from './claves.js';

const NUEVO = 24 * 36e5; // un video es "Nuevo" durante un día
let guardado = null;
// Los últimos 50 de cada canal. Se vuelven a pedir recién a la media hora: cada pedido gasta del cupo gratuito de YouTube.
async function traer() {
  if (guardado && Date.now() - guardado.t < 18e5) return guardado;
  const pide = async ([canal, id]) => {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=UU${id.slice(2)}&key=${YOUTUBE}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(r.status);
    return ((await r.json()).items ?? []).filter((x) => x.contentDetails?.videoPublishedAt).map((x) => ({ id: x.contentDetails.videoId, t: x.snippet.title.normalize('NFKC'), f: x.contentDetails.videoPublishedAt, canal })); // los privados y borrados vienen sin fecha; NFKC pasa a letras comunes los títulos en negrita, para poder buscarlos
  };
  const r = await Promise.allSettled(CANALES.map(pide)), l = r.flatMap((x) => x.value ?? []).sort((a, b) => b.f.localeCompare(a.f)), d = { t: Date.now(), l, faltan: CANALES.filter((c, i) => r[i].status === 'rejected') };
  if (!d.faltan.length) guardado = d; return d;
}

// Al tocar un video se mira ahí mismo. Si había otro andando, vuelve a su foto.
let soltar = null;
function tarjeta(v) {
  const m = el('div', { class: 'pantalla' }), foto = () => poner(m, el('button', { type: 'button', 'aria-label': `Ver ${v.t}`, onclick: () => { soltar?.(); soltar = foto; poner(m, cuadroVideo(v.id, v.t)); } }, el('img', { src: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }), el('span', { class: 'play' })));
  foto();
  return el('article', { class: 'video' }, m, Date.now() - new Date(v.f) < NUEVO && el('span', { class: 'sello principal' }, 'Nuevo'), el('div', { class: 'nom' }, v.t), el('div', { class: 'sub' }, `${v.canal} · ${cuando(v.f)}`), el('a', { class: 'sub', href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir en YouTube'));
}

const porCanal = (l) => l.map((c) => sec(c[0], ultimosVideos(c), enlace(`https://www.youtube.com/${c[2]}`, 'Ver el canal', 'ver')));
export function canales() {
  const caja = el('div', {}, el('p', { class: 'chica' }, 'Buscando videos…')), e = estado('canales', { q: '', c: '', j: '', n: 24 });
  traer().then(({ l, faltan }) => {
    if (!l.length) return poner(caja, porCanal(CANALES)); // sin la lista queda un reproductor por canal
    const js = nombrados(l), cuerpo = el('div'), filtros = el('div', { class: 'filtros' }), pone = (k) => (v) => { e[k] = v; e.n = 24; pintar(); };
    const busca = el('input', { type: 'search', placeholder: 'Buscar en los títulos', 'aria-label': 'Buscar videos', autocomplete: 'off' });
    const pintar = () => {
      const deEl = js.find((x) => x[0].id === e.j)?.[1], q = norm(e.q).split(/\s+/).filter(Boolean), r = l.filter((v) => (!e.c || v.canal === e.c) && (!deEl || deEl.includes(v)) && q.every((p) => norm(v.t).includes(p)));
      poner(filtros, lista('Canal', [['', 'Todos'], ...CANALES.map(([n]) => [n, l.filter((v) => v.canal === n).length]).filter((x) => x[1]).map(([n, k]) => [n, `${n} (${k})`])], e.c, pone('c')), lista('Jugador', [['', 'Todos'], ...js.map(([j, x]) => [j.id, `${j.n} (${x.length})`])], e.j, pone('j')));
      // "Ver más" suma abajo: si hay un video andando, no se corta.
      const grilla = el('div', { class: 'videos ancho' }, r.slice(0, e.n).map(tarjeta)), pie = el('div'), masVideos = () => poner(pie, mas(r.length - e.n, () => { grilla.append(...r.slice(e.n, e.n + 24).map(tarjeta)); e.n += 24; masVideos(); }));
      masVideos(); poner(cuerpo, (q.length > 0 || e.c || e.j) && el('p', { class: 'chica' }, plural(r.length, 'video', 'videos')), r.length ? [grilla, pie] : nada('No hay videos con eso.'));
    };
    busca.value = e.q; busca.addEventListener('input', () => { e.q = busca.value; e.n = 24; pintar(); }); pintar();
    poner(caja, el('div', { class: 'buscar chico' }, icono('buscar'), busca), filtrar(filtros), cuerpo, faltan.length > 0 && porCanal(faltan), el('p', { class: 'chica' }, 'Los últimos 50 videos de cada canal. Se actualizan solos.'));
  });
  return caja;
}
