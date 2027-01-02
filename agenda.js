// Lo que viene: partidos, torneos, efemérides, cumpleaños y contratos. Lo usan el inicio y el Taller.
import { dia, esEquipo, elTorneo, delTorneo } from './util.js';
import { D, C, oficiales } from './datos.js';
import { marcador, equipos } from './vistas.js';
import { fixture } from './extras.js';

const md = (f) => f.slice(5), mas = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
const cruce = (x) => (x.c === 'V' ? `${x.n} vs. Lanús` : `Lanús vs. ${x.n}`), res = (p) => `${equipos(p)[0]} ${marcador(p)} ${equipos(p)[1]}`;
export function eventos(desde, dias) {
  const r = [], hasta = mas(desde, dias), pon = (f, tipo, t, h, s) => { if (f >= desde && f <= hasta) r.push({ f, tipo, t, h, s }); }, anios = [...new Set([desde.slice(0, 4), hasta.slice(0, 4)])];
  for (const x of fixture()) if (x.f) pon(x.f, 'partido', cruce(x), `#previa/${x.k}`, `${x.t}, ${x.i}${x.h ? `, ${x.h} h` : '. Día y hora a confirmar'}`);
  for (const [d, h, copa, et, det] of D.cal27) pon(d, 'torneo', `${copa}: ${et}`, '#torneos27', [h && `Hasta el ${dia(h)}`, det].filter(Boolean).join('. '));
  const act = new Set(D.plantel.filter((p) => !['vendido', 'libre'].includes(p.sit)).map((p) => p.j));
  for (const a of anios) {
    for (const j of D.J) if (j.nac && (act.has(j.i) || j.t[C.pj] >= 150)) pon(`${a}-${md(j.nac)}`, 'cumple', act.has(j.i) ? `${j.n} cumple ${a - +j.nac.slice(0, 4)}` : `Cumpleaños de ${j.n}`, `#j/${j.id}`, `Nació en ${j.nac.slice(0, 4)}. ${j.t[C.pj]} partidos en Lanús`);
    for (const p of oficiales()) { const n = a - p.anio; if (!p.jugado || n < 5 || n % 5 || p.gl === null) continue; const fin = p.T.titulo === 'principal' && p.T.ps.at(-1) === p, gol = p.gl - p.gr >= 4 && p.anio >= 1931, cl = p.R.id === 'banfield' && p.res === 'G'; if (fin || gol || cl) pon(`${a}-${md(p.f)}`, 'efemeride', `${n} años: ${res(p)}`, `#p/${p.id}`, fin ? `El último partido ${delTorneo(p.T.n)} ${p.T.anio}, que ganó Lanús` : cl ? 'Triunfo en el clásico' : `Goleada por ${elTorneo(p.T.n)}`); }
  }
  for (const p of D.plantel) if (p.hasta && !['vendido', 'libre'].includes(p.sit)) { const [m, a] = p.hasta.split('/').map(Number); pon(new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10), 'contrato', `Vence el contrato de ${D.J[p.j].n}`, `#j/${D.J[p.j].id}`, p.conf ? (esEquipo() ? `Confirmar: ${p.conf}` : p.contrato || 'Falta saber si renueva') : ''); }
  for (const c of D.cedidos) if (c[13]) pon(c[13], 'contrato', `Termina el préstamo de ${c[1]} en ${c[2]}`, '#plantel', c[14]);
  return r.sort((a, b) => a.f.localeCompare(b.f) || a.tipo.localeCompare(b.tipo));
}
