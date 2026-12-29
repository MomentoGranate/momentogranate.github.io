// La pantalla de los zócalos: fondo transparente (o verde, con #verde). Muestra lo que manda el panel #zocalos/aire de la misma computadora y el mismo programa.
import { dibujarZocalo } from './compartir.js';

const canal = new BroadcastChannel('mg-zocalos'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('verde', location.hash === '#verde');

let actual = null, turno = 0, reloj = 0;
const mover = (c, entra) => c.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: quieto ? 1 : entra ? 480 : 260, direction: entra ? 'normal' : 'reverse', easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'both' }).finished;
const estado = () => canal.postMessage({ que: 'estoy', id: actual?.id ?? null });
async function sacar() { clearTimeout(reloj); const x = actual; actual = null; if (x) { await mover(x.c, false).catch(() => {}); x.c.remove(); } }
async function mostrar(z, segundos) {
  const mio = ++turno; const c = await dibujarZocalo(z); if (mio !== turno) return;
  await sacar(); if (mio !== turno) return;
  document.body.append(c); actual = { c, id: z.id }; estado(); mover(c, true).catch(() => {});
  if (segundos) reloj = setTimeout(async () => { turno++; await sacar(); estado(); }, segundos * 1000);
}
canal.onmessage = async ({ data }) => {
  if (data.que === 'hola') estado();
  if (data.que === 'mostrar') mostrar(data.z, data.segundos);
  if (data.que === 'sacar') { turno++; await sacar(); estado(); }
};
estado();
