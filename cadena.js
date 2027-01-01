// La cadena: unir a dos jugadores de distintas épocas pasando por compañeros de equipo. Compañeros son los que estuvieron en la cancha en un mismo partido oficial.
import { el, poner, mini, plural } from './util.js';
import { D, C } from './datos.js';
import { enlace } from './vistas.js';
import { placa } from './compartir.js';
import { mesa, final, uno, mezcla, porId, corto, buscador, ayudas, vidas } from './mesa.js';
import { son } from './premios.js';

const ERRORES = 5, TOPE = 9;
let de = null, memo = null, famosos = null;
const arma = () => { if (de === D) return; de = D; memo = new Map(); famosos = D.J.filter((j) => j.foto && (j.honor || j.t[C.pj] >= 130) && j.anios.length); };
// Compañeros de un jugador: índice del otro => partidos juntos
export function companeros(j) { arma(); let m = memo.get(j.i); if (!m) { m = new Map(); for (const [p, a] of j.ap) if (a[1] !== 2 && p.T.oficial && p.jugado) for (const x of p.ap) if (x[1] !== 2 && typeof x[0] === 'number' && x[0] !== j.i) { const y = m.get(x[0]); y ? (y.n++, y.z = p.anio) : m.set(x[0], { n: 1, a: p.anio, z: p.anio }); } memo.set(j.i, m); } return m; }
// A cuántos pasos está cada uno de j
export function pasos(j) { const d = new Map([[j.i, 0]]); let l = [j.i]; while (l.length) { const s = []; for (const i of l) for (const k of companeros(D.J[i]).keys()) if (!d.has(k)) { d.set(k, d.get(i) + 1); s.push(k); } l = s; } return d; }
export function camino(a, b) { const d = pasos(b), r = [a]; while (r.at(-1) !== b) { const u = r.at(-1), n = [...companeros(u).keys()].filter((k) => d.get(k) === d.get(u.i) - 1).map((k) => D.J[k]).sort((x, y) => y.t[C.pj] - x.t[C.pj])[0]; if (!n) return null; r.push(n); } return r; }

const LEJOS = { normal: 3, facil: 2, dificil: 4 };
export function crearCadena(e) {
  arma(); const n = LEJOS[e.nv ?? 'normal'];
  for (let v = 0; v < 60; v++) { const a = uno(e, famosos), d = pasos(a), l = famosos.filter((j) => d.get(j.i) === n); if (!l.length) continue; const b = uno(e, l), viejo = a.anios[0] <= b.anios[0]; Object.assign(e, { a: (viejo ? a : b).id, b: (viejo ? b : a).id, min: n - 1, c: [], mal: 0, pi: 3, h: '' }); return; }
  throw new Error('sin cadena');
}
const juntos = (x, y) => { const q = companeros(x).get(y.i); return `${plural(q.n, 'partido', 'partidos')} juntos, ${q.a === q.z ? q.a : `${q.a} a ${q.z}`}`; };
const epoca = (j) => (j.anios[0] === j.anios.at(-1) ? `${j.anios[0]}` : `${j.anios[0]} a ${j.anios.at(-1)}`);
const nodo = (j, clase, pie) => el('li', { class: `cd-j ${clase}` }, mini(j), el('div', {}, el('b', { class: 'tit' }, j.n), el('span', {}, pie ?? epoca(j))));
const union = (t, clase = '') => el('li', { class: `cd-u ${clase}` }, t);

export function cadena(raiz) {
  mesa(raiz, { clave: 'cadena', titulo: 'La cadena', sub: 'Unilos pasando por compañeros', crear: crearCadena, niveles: [['normal', 'Normal'], ['facil', 'Fácil'], ['dificil', 'Difícil']],
    reglas: ['Te damos dos jugadores que no jugaron juntos.', 'Escribí un compañero del primero, después un compañero de ese, y así hasta llegar al otro.', 'Valen los que estuvieron en la cancha en un mismo partido oficial de Lanús. Ir al banco no cuenta.', `Con ${ERRORES} errores se termina. Si te metiste en un callejón, podés volver un paso.`, 'La ayuda te muestra cuatro compañeros: uno te acerca. Tenés tres.', 'Cuantos menos eslabones uses, mejor.'],
    pintar: (caja, e, m) => {
      const A = porId(e.a), B = porId(e.b), c = e.c.map(porId), u = c.at(-1) ?? A; if (!A || !B || c.some((x) => !x)) throw new Error('partida vieja');
      const cierra = (bien) => m.cerrar(bien, { pts: bien ? Math.max(0.3, 1 - (c.length - e.min) * 0.15 - e.mal * 0.06 - (3 - e.pi) * 0.08) : 0.2, marca: bien ? Math.max(1, 20 - e.c.length * 2 - e.mal) : 0, d: { justo: bien && e.c.length === e.min, limpio: !e.mal && e.pi === 3 } });
      const elige = (j) => {
        e.op = null; if (!companeros(u).has(j.i)) { e.mal++; e.av = `${corto(j)} y ${corto(u)} nunca coincidieron en la cancha.`; son('mal'); if (e.mal >= ERRORES) cierra(false); }
        else { e.c.push(j.id); e.av = ''; son('bien'); c.push(j); if (companeros(j).has(B.i)) cierra(true); else if (e.c.length >= TOPE) cierra(false); }
        m.guardar(); m.ver();
      };
      const ayuda = () => { const d = pasos(B), l = [...companeros(u).keys()].map((i) => D.J[i]).filter((j) => j !== B && ![e.a, ...e.c].includes(j.id)).sort((x, y) => y.t[C.pj] - x.t[C.pj]), bien = l.find((j) => d.get(j.i) < d.get(u.i)); e.pi--; e.av = ''; e.op = mezcla(e, [bien, ...l.filter((j) => j !== bien && d.get(j.i) >= d.get(u.i)).slice(0, 3)].filter(Boolean)).map((j) => j.id); m.guardar(); m.ver(); };
      const fila = [nodo(A, 'punta')]; c.forEach((j, i) => fila.push(union(juntos(c[i - 1] ?? A, j)), nodo(j, '')));
      if (e.fin === 'si') fila.push(union(juntos(c.at(-1), B)), nodo(B, 'punta')); else if (e.fin) fila.push(union('Se cortó', 'rota'), nodo(B, 'punta')); else fila.push(union('¿Quién sigue?', 'falta'), nodo(B, 'punta meta', `Hay que llegar hasta acá. Jugó de ${epoca(B)}`));
      if (e.fin) {
        const corta = camino(A, B), n = e.c.length, justo = e.fin === 'si' && n === e.min;
        poner(caja, final(m, { titulo: 'La cadena', numero: e.fin === 'si' ? plural(n, 'eslabón', 'eslabones') : 'Se cortó', texto: justo ? 'El camino más corto posible' : e.fin === 'si' ? `Los uniste. Se podía con ${e.min}` : `No llegaste hasta ${corto(B)}`, cuadros: ['v'.repeat(e.fin === 'si' ? n + 1 : n) + 'r'.repeat(e.mal)].filter(Boolean), nombre: 'la-cadena', h: 'cadena',
          imagen: placa('reto', { como: justo ? 'gane' : e.fin === 'si' ? 'casi' : 'perdi', juego: 'La cadena', numero: e.fin === 'si' ? plural(n, 'eslabón', 'eslabones') : 'Se cortó', frase: `De ${corto(A)} a ${corto(B)}. ¿Vos podés?` }) }),
          el('ol', { class: 'cadena' }, fila), !justo && corta && el('div', { class: 'cd-corta' }, el('p', { class: 'tit' }, 'Un camino más corto'), el('p', {}, corta.map((j, i) => [i > 0 && ' › ', enlace(`#j/${j.id}`, j.n)]))));
        return;
      }
      const b = buscador(elige, [e.a, e.b, ...e.c], `Un compañero de ${corto(u)}`);
      poner(caja, el('div', { class: 'avance' }, el('span', {}, `Se puede con ${e.min}`), vidas(ERRORES - e.mal, ERRORES)), el('ol', { class: 'cadena' }, fila.slice(0, -2)),
        el('div', { class: 'cd-busca' }, el('p', { class: 'cd-av', role: 'status' }, e.av || `¿Con quién jugó ${corto(u)}?`), e.op ? el('div', { class: 'cd-op' }, e.op.map(porId).map((j) => el('button', { type: 'button', onclick: () => elige(j) }, mini(j), el('span', {}, el('b', {}, j.n), epoca(j))))) : b.nodo,
          ayudas([['lupa', 'Mostrame cuatro', e.op ? 0 : e.pi, ayuda], ['flecha', 'Volver un paso', e.c.length, () => { e.c.pop(); e.op = null; e.av = ''; m.guardar(); m.ver(); }]])), el('ol', { class: 'cadena' }, fila.slice(-2)));
    } });
}
