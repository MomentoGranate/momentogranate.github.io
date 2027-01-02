// Los logos de las redes, dibujados acá para que tomen el color del texto.
const NS = 'http://www.w3.org/2000/svg';
const DIBUJO = {
  YouTube: [['path', { d: 'M4.6 4.4h14.8A3.6 3.6 0 0 1 23 8v8a3.6 3.6 0 0 1-3.6 3.6H4.6A3.6 3.6 0 0 1 1 16V8a3.6 3.6 0 0 1 3.6-3.6zM9.8 8.3v7.4l6.3-3.7z', fill: 'currentColor', 'fill-rule': 'evenodd' }]],
  Instagram: [['rect', { x: 2.5, y: 2.5, width: 19, height: 19, rx: 5.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.1 }], ['circle', { cx: 12, cy: 12, r: 4.4, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.1 }], ['circle', { cx: 17.4, cy: 6.6, r: 1.35, fill: 'currentColor' }]],
  TikTok: [['path', { d: 'M12.6 1.8h3.6c.2 2.6 1.9 4.5 4.6 4.8v3.6c-1.8 0-3.3-.5-4.6-1.4v6.9c0 4-2.8 6.6-6.4 6.6-3.7 0-6.5-2.8-6.5-6.3 0-3.8 3.1-6.6 7.2-6.200v3.800c-1.9-.4-3.5.7-3.5 2.4 0 1.5 1.2 2.6 2.7 2.6 1.7 0 2.9-1.1 2.9-3.200z', fill: 'currentColor' }]],
  X: [['path', { d: 'M1.9 2.500h6.400l4.7 6.4 5.6-6.400h2.800l-7.1 8.2 8 10.800h-6.400l-5.1-6.9-6 6.900H2l7.5-8.700zM6 4.300l11.1 15.300h1.700L7.7 4.300z', fill: 'currentColor', 'fill-rule': 'evenodd' }]],
};
export const marca = (red) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'marca-r'); s.setAttribute('aria-hidden', 'true'); for (const [t, p] of DIBUJO[red] ?? []) { const e = document.createElementNS(NS, t); for (const k in p) e.setAttribute(k, p[k]); s.append(e); } return s; };
