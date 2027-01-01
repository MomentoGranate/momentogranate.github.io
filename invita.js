// La invitación a armar la formación, para el inicio. Va aparte para no bajar toda la pantalla antes de entrar.
import { el, ruta, historiasVisibles } from './util.js';
import { arte } from './arte.js';
import { sec } from './vistas.js';
import { D, C } from './datos.js';
import { proximo, hoyISO } from './extras.js';
export function invitaFormacion() {
  const R = proximo()?.R, l = D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null && D.J[p.j].foto === 2 && !/quiroz/.test(D.J[p.j].id)).map((p) => D.J[p.j]).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 3);
  return el('a', { href: `#formacion${R ? `/${R.id}` : ''}`, class: 'invita' }, el('span', { class: 'invita-caras', 'aria-hidden': 'true' }, [l[1], l[0], l[2]].filter(Boolean).map((j) => el('span', { class: 'busto' }, el('img', { src: ruta(j), alt: '', class: 'estudio' })))), el('span', { class: 'invita-t' }, el('b', { class: 'tit' }, R ? `¿Cómo formarías ante ${R.n}?` : '¿Cómo formarías vos?'), el('span', {}, 'Armá tu equipo con el plantel actual y compartilo.'), el('i', { class: 'boton' }, 'Armar mi formación')));
}

// Mi 2027, en una franja: antes de armarlo invita; después, lleva a ver cómo viene. Se saca sola cuando termina el año.
export function invitaMi27() {
  if (hoyISO() > '2027-12-31') return null; let ya = false; try { ya = !!localStorage.getItem('mg-mi2027'); } catch { /* sin permiso para guardar */ }
  return el('a', { href: '#mi2027', class: 'invita-27' }, el('b', { class: 'tit', 'aria-hidden': 'true' }, '2027'), el('span', {}, el('strong', {}, ya ? 'Tu pronóstico del año' : '¿Cómo le va a ir a Lanús?'), ya ? 'Mirá en qué venís acertando.' : 'Dejá tu pronóstico antes del debut y compartilo.'));
}

// Lo que no es un juego por día: para entretenerse y aprender. Va en el inicio, debajo de los juegos.
export const paraQuedarse = () => sec('Para quedarse un rato', el('div', { class: 'naipes quedarse' }, [['vida', 'Tu vida granate', 'Poné cuándo naciste y mirá todo lo que viviste'], ['videoteca', 'La videoteca', 'Finales, goleadas y clásicos, uno atrás del otro'], ...(historiasVisibles() ? [['historias', 'Historias', 'Diez relatos. Por ahora, solo las ve el equipo']] : [])].map(([k, t, s]) => el('a', { href: `#${k}`, class: `carta-j pj-${k}` }, arte(k), el('div', { class: 'carta-pie' }, el('b', { class: 'tit' }, t), el('span', {}, s))))));
