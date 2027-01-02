// Cuenta qué se usa de la página, sin cookies ni datos personales, con GoatCounter (gratis).
// Los números se ven en momentogranate.goatcounter.com. Con CODIGO vacío no cuenta ni manda nada.
// Pantallas: empiezan con /. Hechos: empiezan con una palabra (juego-, aviso-, comparte-, sale-, error-, tiempo-...).
import { esEquipo } from './util.js';
const CODIGO = 'momentogranate', cuenta = () => CODIGO && !esEquipo() && location.hostname === 'momentogranate.github.io';
const manda = (q) => { new Image().src = `https://${CODIGO}.goatcounter.com/count?${new URLSearchParams({ ...q, rnd: Math.random().toString(36).slice(2) })}`; };
let anterior = null;
// Un hecho suelto (por ejemplo, un juego terminado). Tampoco lleva datos personales: nunca lo que alguien escribió.
export function suceso(clave, titulo) { if (cuenta()) manda({ p: clave, t: titulo, e: 'true' }); }
export function contar(titulo) {
  const h = location.hash.slice(1) || 'inicio';
  if (h === anterior || !cuenta()) return;
  const q = { p: `/${h.split('|')[0]}`, t: titulo }; if (anterior === null && document.referrer) q.r = new URL(document.referrer).origin;
  anterior = h; manda(q);
}
const donde = () => (location.hash.slice(1) || 'inicio').split('/')[0];
// Lo que se mide solo en toda la página: salidas a otros sitios, instalación, tiempo de uso y errores.
export function escuchar() {
  addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (!a || a.matches('.av-pieza, .acompanan a')) return; if (a.protocol === 'mailto:') return suceso('sale-correo', 'Tocaron el correo'); if (/^https?:$/.test(a.protocol) && a.host !== location.host) { const h = a.hostname.replace(/^www\./, ''); suceso(`sale-${h}`, `Salieron a ${h}`); } }, true);
  addEventListener('appinstalled', () => suceso('instala', 'Instalaron la página en el teléfono'));
  if (matchMedia('(display-mode: standalone)').matches) suceso('abre-instalada', 'La abrieron desde el ícono');
  // Minutos con la página a la vista
  let seg = 0; const hitos = [1, 3, 10, 20, 40], reloj = setInterval(() => { if (document.visibilityState !== 'visible') return; seg += 10; if (seg >= hitos[0] * 60) { const m = hitos.shift(); suceso(`tiempo-${String(m).padStart(2, '0')}-min`, `Estuvieron ${m} min o más`); if (!hitos.length) clearInterval(reloj); } }, 10000);
  // Errores: uno de cada clase y hasta cinco por visita
  const vistos = new Set(), error = (x) => { const t = String(x?.message ?? x ?? '').replace(/https?:\S+/g, '').slice(0, 90); if (!t || vistos.has(t) || vistos.size >= 5) return; vistos.add(t); suceso(`error-${donde()}`, `Error: ${t}`); };
  addEventListener('error', (e) => { if (e.message) error(e.message); }); addEventListener('unhandledrejection', (e) => error(e.reason));
}
