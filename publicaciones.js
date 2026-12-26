// Lo que publican el equipo, los medios partidarios y los periodistas sobre Lanús.
// Los videos de YouTube llegan solos; lo de X se carga en posteos.csv, porque esa red no deja leerlo desde otra app.
import { plegar } from './piezas.js';
import { el, poner, lista, dia, miles } from './util.js';
import { D, agrupar } from './datos.js';
import { nada, mas, estado } from './vistas.js';
import { CANALES } from './extras.js';
import { YOUTUBE } from './claves.js';

let guardado = null;
async function deYouTube() {
  if (guardado && Date.now() - guardado.t < 18e5) return guardado.l;
  const pide = async ([autor, id]) => { const r = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=8&playlistId=UU${id.slice(2)}&key=${YOUTUBE}`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); return ((await r.json()).items ?? []).map(({ snippet: s }) => ({ f: s.publishedAt, autor, red: 'YouTube', u: `https://www.youtube.com/watch?v=${s.resourceId.videoId}`, t: s.title, img: s.resourceId.videoId })); };
  const l = (await Promise.allSettled(CANALES.map(pide))).flatMap((x) => x.value ?? []); if (l.length) guardado = { t: Date.now(), l }; return l;
}
const diaDe = (f) => { if (f.length === 10) return f; const d = new Date(f); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const cargados = () => D.posteos.map(([f, autor, red, u, t]) => ({ f, autor, red, u, t }));
export const listaPosteos = (l) => el('ul', { class: 'posteos' }, l.map((x) => el('li', {}, el('a', { href: x.u, target: '_blank', rel: 'noopener noreferrer' }, x.img && el('img', { src: `https://i.ytimg.com/vi/${x.img}/mqdefault.jpg`, alt: '', loading: 'lazy' }), el('div', {}, el('b', {}, x.autor), el('p', {}, x.t), el('small', {}, `${dia(diaDe(x.f))} · ${x.red}`))))));
export function publicaciones() {
  const caja = el('div'), e = estado('posteos', { a: '', n: 25 }); let todas = cargados();
  const pintar = () => {
    const orden = [...todas].sort((a, b) => diaDe(b.f).localeCompare(diaDe(a.f)) || (b.f.length > 10 && a.f.length > 10 ? b.f.localeCompare(a.f) : 0)), l = orden.filter((x) => !e.a || x.autor === e.a), al = D.posteos[0]?.[0];
    poner(caja, plegar(lista('Quién', [['', 'Todos'], ...[...agrupar(todas, (x) => x.autor)].sort((a, b) => b[1].length - a[1].length).map(([n, x]) => [n, `${n} (${miles(x.length)})`])], e.a, (v) => { e.a = v; e.n = 25; pintar(); })),
      l.length ? [listaPosteos(l.slice(0, e.n)), mas(l.length - e.n, () => { e.n += 25; pintar(); })] : nada('No hay publicaciones cargadas.'), el('p', { class: 'chica' }, 'Los videos se actualizan solos. Lo de X está resumido y cargado a mano', al && ` hasta el ${dia(al)}`, '.'));
  };
  pintar(); deYouTube().then((l) => { if (l.length) { todas = [...cargados(), ...l]; if (caja.isConnected) pintar(); } }).catch(() => {});
  return caja;
}
export const propios = () => cargados().filter((x) => x.autor === 'Momento Granate');
