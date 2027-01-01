// La videoteca: los resúmenes oficiales y los videos propios en listas que siguen solas. Los de otros canales son solo los de resumenes.csv.
import { el, poner, dia, plural, miles, lista, apellido, mezclar } from './util.js';
import { D, P, golesDe, primeros } from './datos.js';
import { cab, equipos, marcador, enlace, mas } from './vistas.js';
import { resumenesDe } from './goles.js';
import { porVistas } from './extras.js';
import { vueltas } from './momentos.js';

const GRANDES = new Set(['river-plate', 'boca-juniors', 'racing-club', 'independiente', 'san-lorenzo']), YT = 'https://www.youtube-nocookie.com';
const nom = (p) => `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`, limpio = (t) => t.replace(/\s*\|.*$/, '').replaceAll('#', '').replace(/^\[[^\]]*\]\s*/, '').replace(/\p{Extended_Pictographic}/gu, '').trim() || t;
const deRes = (f) => resumenesDe(f).sort((a, b) => b.p.f.localeCompare(a.p.f)).map((r) => ({ id: r[0], t: nom(r.p), s: `${r.p.T.n}, ${dia(r.p.f)}`, p: r.p, canal: r[2] }));
const propios = (tipo) => porVistas(D.videos.filter((v) => v[2] === tipo)).slice(0, 40).map((v) => { const p = v[4] && P.find((x) => x.id === v[4]); return { id: v[0], t: (tipo === 'entrevista' || tipo === 'programa') && v[7] ? v[7] : p ? nom(p) : limpio(v[1]), s: [v[9] ? `${miles(v[9])} vistas` : '', p && dia(p.f)].filter(Boolean).join(', '), p, canal: 'Momento Granate' }; });
let de = null, memo = null;
export function listas() {
  if (de === D) return memo; de = D; const vuelta = new Set(vueltas(P.filter((p) => p.T.oficial && p.res === 'G')).dio.map((x) => x.p));
  memo = [
    ['finales', 'Finales y vueltas olímpicas', (p) => p.T.oficial && (/^final/i.test(p.inst) || p.id === '2007-12-02-boca-juniors')],
    ['remontadas', 'Los que dio vuelta', (p) => vuelta.has(p)], ['goleadas', 'Goleadas', (p) => p.res === 'G' && p.gl - p.gr >= 3], ['clasicos', 'Clásicos con Banfield', (p) => p.R.id === 'banfield'],
    ['copas', 'Triunfos por las copas', (p) => p.T.fam === 'Internacional' && p.res === 'G'], ['grandes', 'Triunfos ante los grandes', (p) => GRANDES.has(p.R.id) && p.res === 'G'],
  ].map(([k, t, f]) => ({ k, t, l: deRes(f) })).concat([['transmision', 'Nuestras transmisiones'], ['reaccion', 'La reacción de los hinchas'], ['entrevista', 'Entrevistas'], ['programa', 'Programas']].map(([k, t]) => ({ k, t, l: propios(k), nuestra: true }))).filter((x) => x.l.length > 1);
  return memo;
}
// Los goles de un jugador, de los que tienen video
const goleadores = () => { const c = new Map(); for (const r of resumenesDe(() => true)) for (const i of new Set(r.p.goles.filter((g) => g[0] === 0 && !g[4] && typeof g[2] === 'number').map((g) => g[2]))) c.set(i, (c.get(i) ?? 0) + 1); return [...c].filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1]).map(([i, n]) => [D.J[i].id, `${D.J[i].n} (${n})`]); };
const buscar = (k) => { if (k.startsWith('de-')) { const j = D.J.find((x) => x.id === k.slice(3)); if (!j) return null; return { k, t: `Los goles de ${apellido(j.n, primeros())}`, l: deRes((p) => golesDe(p, j.i) > 0) }; } return listas().find((x) => x.k === k); };
const foto = (v, q = 'mqdefault') => el('img', { src: `https://i.ytimg.com/vi/${v.id}/${q}.jpg`, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() });

function ver(raiz, x) {
  let l = [...x.l], en = 0, tope = 12, marco = null; const pantalla = el('div', { class: 'pantalla' }), pie = el('div', { class: 'vt-pie' }), cola = el('ol', { class: 'vt-cola' }), resto = el('div'), ajena = (v) => v.canal !== 'Momento Granate';
  const poneVideo = () => {
    const v = l[en]; marco = el('iframe', { src: `${YT}/embed/${v.id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`, title: v.t, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' });
    // Le pide al reproductor que avise cuando termina o cuando no se puede ver
    marco.addEventListener('load', () => { const di = (m) => marco?.contentWindow?.postMessage(JSON.stringify({ ...m, id: 1, channel: 'widget' }), YT); di({ event: 'listening' }); for (const f of ['onStateChange', 'onError']) di({ event: 'command', func: 'addEventListener', args: [f] }); });
    poner(pantalla, marco); datos();
  };
  const datos = (aviso) => { const v = l[en]; poner(pie, aviso && el('p', { class: 'vt-aviso', role: 'status' }, aviso), el('h2', { class: 'tit' }, v.t), el('p', { class: 'sub' }, [v.s, v.p?.inst].filter(Boolean).join('. ')), el('div', { class: 'vt-va' }, v.p && enlace(`#p/${v.p.id}`, 'La ficha del partido'), el('a', { href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' }, ajena(v) ? `Abrir en YouTube (${v.canal})` : 'Abrir en YouTube')),
    el('div', { class: 'acciones' }, el('button', { type: 'button', class: 'boton claro', disabled: en === 0, onclick: () => ir(en - 1) }, 'Anterior'), el('button', { type: 'button', class: 'boton', disabled: en === l.length - 1, onclick: () => ir(en + 1) }, 'Siguiente'), el('button', { type: 'button', class: 'boton claro', onclick: () => { l = mezclar(l); en = 0; poneVideo(); pintaCola(); } }, 'Mezclar'))); };
  const ir = (i) => { if (i < 0 || i >= l.length) return; en = i; if (en >= tope) tope = en + 6; poneVideo(); pintaCola(); };
  const pintaCola = () => { poner(cola, l.slice(0, tope).map((v, i) => el('li', {}, el('button', { type: 'button', 'aria-current': i === en ? 'true' : null, onclick: () => { ir(i); pantalla.scrollIntoView({ block: 'center' }); } }, el('span', { class: 'vt-mini' }, foto(v)), el('span', {}, el('b', {}, v.t), el('small', {}, v.s)))))); poner(resto, mas(l.length - tope, () => { tope += 24; pintaCola(); })); };
  const oye = (e) => { if (!pantalla.isConnected && marco) { if (!raiz.isConnected) removeEventListener('message', oye); return; } if (e.origin !== YT || e.source !== marco?.contentWindow) return; let m; try { m = JSON.parse(e.data); } catch { return; } const fin = (m.event === 'onStateChange' && m.info === 0) || (m.event === 'infoDelivery' && m.info?.playerState === 0); if (fin && !marco.dataset.fin) { marco.dataset.fin = 1; if (en < l.length - 1) ir(en + 1); } if (m.event === 'onError') datos('Este video no se deja ver acá. Abrilo en YouTube o pasá al siguiente.'); };
  addEventListener('message', oye);
  pantalla.append(el('button', { type: 'button', 'aria-label': `Ver ${l[0].t}`, onclick: poneVideo }, foto(l[0], 'hqdefault'), el('span', { class: 'play' })));
  poner(raiz, cab(x.t, `${plural(l.length, 'video', 'videos')}, uno atrás del otro`), el('div', { class: 'vt-ver' }, el('div', {}, pantalla, pie), el('div', {}, cola, resto)), el('a', { href: '#videoteca', class: 'ver' }, 'Todas las listas')); datos(); pintaCola();
}
export function videoteca(raiz, id) {
  if (id) { const x = buscar(id); if (!x?.l.length) return false; ver(raiz, x); return x.t; }
  const tapa = (x) => el('a', { href: `#videoteca/${x.k}`, class: 'vt-lista' }, el('span', { class: 'vt-tapa' }, x.l.slice(0, 3).map((v) => foto(v)), el('span', { class: 'play' })), el('b', { class: 'tit' }, x.t), el('span', {}, plural(x.l.length, 'video', 'videos'))), todas = listas();
  poner(raiz, cab('La videoteca', 'Elegí una lista y dejala correr'), el('div', { class: 'vt-listas' }, todas.filter((x) => !x.nuestra).map(tapa)),
    el('div', { class: 'vt-de' }, lista('Los goles de', [['', 'Elegí un jugador'], ...goleadores()], '', (v) => { if (v) location.hash = `#videoteca/de-${v}`; })), el('h2', { class: 'tit vt-t' }, 'De Momento Granate'), el('div', { class: 'vt-listas' }, todas.filter((x) => x.nuestra).map(tapa)),
    el('p', { class: 'chica' }, 'Los resúmenes son de canales oficiales: Liga Profesional, ESPN Fans, TNT Sports, TyC Sports, Conmebol y el club.'));
  return 'La videoteca';
}
