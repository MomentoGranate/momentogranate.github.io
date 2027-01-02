// Cuenta cuántas veces se abre cada pantalla, sin cookies ni datos personales, con GoatCounter (gratis).
// Los números se ven en momentogranate.goatcounter.com. Con CODIGO vacío no cuenta ni manda nada.
import { esEquipo } from './util.js';
const CODIGO = 'momentogranate';
let anterior = null;
// Un hecho suelto (por ejemplo, un aviso visto entero). Tampoco lleva datos personales.
export function suceso(clave, titulo) { if (!CODIGO || esEquipo() || location.hostname !== 'momentogranate.github.io') return; new Image().src = `https://${CODIGO}.goatcounter.com/count?${new URLSearchParams({ p: clave, t: titulo, e: 'true', rnd: Math.random().toString(36).slice(2) })}`; }
export function contar(titulo) {
  const h = location.hash.slice(1) || 'inicio';
  if (!CODIGO || h === anterior || esEquipo() || location.hostname !== 'momentogranate.github.io') return;
  const q = new URLSearchParams({ p: `/${h.split('|')[0]}`, t: titulo, rnd: Math.random().toString(36).slice(2) });
  if (anterior === null && document.referrer) q.set('r', new URL(document.referrer).origin);
  anterior = h; new Image().src = `https://${CODIGO}.goatcounter.com/count?${q}`;
}
