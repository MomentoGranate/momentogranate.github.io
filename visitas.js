// Cuenta cuántas veces se abre cada pantalla, sin cookies ni datos personales, con GoatCounter (gratis).
// Los números se ven en momentogranate.goatcounter.com. Con CODIGO vacío no cuenta ni manda nada.
import { esEquipo } from './util.js';
const CODIGO = 'momentogranate';
let anterior = null;
export function contar(titulo) {
  const h = location.hash.slice(1) || 'inicio';
  if (!CODIGO || h === anterior || esEquipo() || location.hostname !== 'momentogranate.github.io') return;
  const q = new URLSearchParams({ p: `/${h.split('|')[0]}`, t: titulo, rnd: Math.random().toString(36).slice(2) });
  if (anterior === null && document.referrer) q.set('r', new URL(document.referrer).origin);
  anterior = h; new Image().src = `https://${CODIGO}.goatcounter.com/count?${q}`;
}
