// La invitación a armar la formación, para el inicio. Va aparte para no bajar toda la pantalla antes de entrar.
import { el, ruta, perezosa, historiasVisibles, debutVisible } from './util.js';
import { HAY_AVISOS } from './claves.js';
import { arte } from './arte.js';
import { sec } from './vistas.js';
import { D, C } from './datos.js';
import { fixture, hoyISO, proximo } from './extras.js';
export function invitaFormacion() {
  const R = proximo()?.R, l = D.plantel.filter((p) => p.sit === 'plantel' && p.j !== null && D.J[p.j].foto === 2 && !/quiroz/.test(D.J[p.j].id)).map((p) => D.J[p.j]).sort((a, b) => b.t[C.pj] - a.t[C.pj]).slice(0, 3);
  return perezosa(el('a', { href: `#formacion${R ? `/${R.id}` : ''}`, class: 'invita' }, el('span', { class: 'invita-caras', 'aria-hidden': 'true' }, [l[1], l[0], l[2]].filter(Boolean).map((j) => el('span', { class: 'busto' }, el('img', { src: ruta(j), alt: '', class: 'estudio' })))), el('span', { class: 'invita-t' }, el('b', { class: 'tit' }, R ? `¿Cómo formarías ante ${R.n}?` : '¿Cómo formarías vos?'), el('span', {}, 'Armá tu equipo con el plantel actual y compartilo.'), el('i', { class: 'boton' }, 'Armar mi formación'))));
}

// El álbum, en una franja: cuántas figuritas tiene y qué hay para hacer. Lee lo guardado sin bajar el álbum entero.
export function invitaAlbum() {
  const lee = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? {}; } catch { return {}; } }, n = Object.keys(lee('mg-album')).length, sin = (lee('mg-album-m').sin ?? []).length, S = lee('mg-perfil').sobres ?? 3, l = ['lautaro-acosta', 'jose-sand', 'juan-hector-guidi'].map((id) => D.J.find((j) => j.id === id)).filter((j) => j?.foto);
  return el('a', { href: '#album', class: 'invita-alb' }, el('span', { class: 'abanico-a', 'aria-hidden': 'true' }, l.map((j) => el('img', { src: ruta(j), alt: '', loading: 'lazy' }))), el('span', {}, el('b', { class: 'tit' }, 'El álbum granate'), el('span', {}, n ? `Ya tenés ${n === 1 ? 'una figurita' : `${n} figuritas`}. ${sin ? `${sin === 1 ? 'Hay una' : `Hay ${sin}`} para pegar.` : ''}` : 'Más de 600 figuritas: jugadores, técnicos, camisetas, escudos y copas.'), el('i', { class: 'boton' }, S ? `Abrir ${S === 1 ? 'un sobre' : `${S} sobres`}` : sin ? 'Ir a pegarlas' : 'Ver mi álbum')));
}

// Mi 2027, en una franja: antes de armarlo invita; después, lleva a ver cómo viene. Se saca sola cuando termina el año.
export function invitaMi27() {
  if (hoyISO() > '2027-12-31') return null; let ya = false; try { ya = !!localStorage.getItem('mg-mi2027'); } catch { /* sin permiso para guardar */ }
  return el('a', { href: '#mi2027', class: 'invita-27' }, el('b', { class: 'tit', 'aria-hidden': 'true' }, '2027'), el('span', {}, el('strong', {}, ya ? 'Tu pronóstico del año' : '¿Cómo le va a ir a Lanús?'), ya ? 'Mirá en qué venís acertando.' : 'Dejá tu pronóstico antes del debut y compartilo.'));
}

// Camino al debut: el número del día. Se saca sola cuando pasó el primer partido.
export function invitaDebut() {
  const x = debutVisible() && fixture().filter((y) => y.f).sort((a, b) => a.f.localeCompare(b.f))[0]; if (!x || x.f < hoyISO()) return null;
  const n = Math.min(22, Math.max(1, Math.round((Date.parse(x.f) - Date.parse(hoyISO())) / 864e5))); let mio; try { mio = D.J.find((j) => j.id === JSON.parse(localStorage.getItem('mg-debut'))?.[n]); } catch { /* sin permiso para guardar */ }
  return el('a', { href: '#debut', class: 'invita-27' }, el('b', { class: 'tit', 'aria-hidden': 'true' }, n), el('span', {}, el('strong', {}, mio ? `Tu ${n}: ${mio.n}` : `¿Cuál es tu ${n}?`), mio ? 'Mirá las camisetas que ya elegiste.' : `Un número por día hasta el partido con ${x.n}. Hoy, la ${n}.`));
}

// Lo que no es un juego por día: para entretenerse y aprender. Va en el inicio, debajo de los juegos.
export const paraQuedarse = () => sec('Para quedarse un rato', el('div', { class: 'naipes quedarse' }, [['vida', 'Tu vida granate', 'Poné cuándo naciste y mirá todo lo que viviste'], ['videoteca', 'La videoteca', 'Finales, goleadas y clásicos, uno atrás del otro'], ...(historiasVisibles() ? [['historias', 'Historias', 'Diez relatos. Por ahora, solo las ve el equipo']] : [])].map(([k, t, s]) => el('a', { href: `#${k}`, class: `carta-j pj-${k}` }, arte(k), el('div', { class: 'carta-pie' }, el('b', { class: 'tit' }, t), el('span', {}, s))))));

// Los avisos al celular: se ofrecen hasta que se prenden.
export function invitaAvisos() {
  let ya = true; try { ya = localStorage.getItem('mg-avisos') !== null; } catch { /* sin permiso para guardar */ } if (!HAY_AVISOS || ya) return null;
  return el('a', { href: '#avisos', class: 'invita-av' }, el('span', {}, el('strong', {}, 'Que no se te pase un gol'), 'Prendé los avisos: la formación, los goles y cuando estamos en vivo.'), el('i', { class: 'boton claro' }, 'Ver los avisos'));
}
