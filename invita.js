// La invitación a armar la formación, para el inicio. Va aparte para no bajar toda la pantalla antes de entrar.
import { el, ruta } from './util.js';
import { D, C } from './datos.js';
import { proximo } from './extras.js';
export function invitaFormacion() {
  const R = proximo()?.R, l = D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null && D.J[p.j].foto === 2 && !/quiroz/.test(D.J[p.j].id)).map((p) => D.J[p.j]).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 3);
  return el('a', { href: `#formacion${R ? `/${R.id}` : ''}`, class: 'invita' }, el('span', { class: 'invita-caras', 'aria-hidden': 'true' }, [l[1], l[0], l[2]].filter(Boolean).map((j) => el('span', { class: 'busto' }, el('img', { src: ruta(j), alt: '', class: 'estudio' })))), el('span', { class: 'invita-t' }, el('b', { class: 'tit' }, R ? `¿Cómo formarías ante ${R.n}?` : '¿Cómo formarías vos?'), el('span', {}, 'Armá tu equipo con el plantel actual y compartilo.'), el('i', { class: 'boton' }, 'Armar mi formación')));
}
