// Los datos llegan en dos partes: datos.json, con lo justo para empezar, y resto.json, con lo que pesa y casi ninguna pantalla usa al abrir
// (goles y tarjetas de los rivales, estadísticas, carreras en otros clubes y mercado). unir(base, resto) devuelve los datos completos.
export const SUELTAS = ['mercado', 'ej', 'ejCampos', 'exLanus'];
const partirLista = (l) => (l.some((x) => x[0] !== 0) ? [l.map((x) => (x[0] === 0 ? 0 : 1)).join(''), l.filter((x) => x[0] !== 0)] : 0);
export const juntar = (l, r) => { if (!r) return l; let a = 0, b = 0; return [...r[0]].map((c) => (c === '0' ? l[a++] : r[1][b++])); };
export function partir(d) { // la usa publicar.mjs
  const base = { ...d, parte: 1 }, resto = {};
  for (const k of SUELTAS) { resto[k] = d[k]; base[k] = Array.isArray(d[k]) ? [] : {}; }
  resto.fuera = d.jugadores.map((j) => (j.fuera.length ? j.fuera : 0)); base.jugadores = d.jugadores.map((j) => ({ ...j, fuera: [] }));
  resto.p = d.partidos.map((x) => [partirLista(x[22]), partirLista(x[23]), x[24]]);
  base.partidos = d.partidos.map((x) => { const y = [...x]; y[22] = x[22].filter((g) => g[0] === 0); y[23] = x[23].filter((g) => g[0] === 0); y[24] = 0; return y; });
  return { base, resto };
}
export function unir(base, resto) {
  const d = { ...base }; delete d.parte; for (const k of SUELTAS) d[k] = resto[k];
  d.jugadores = base.jugadores.map((j, i) => ({ ...j, fuera: resto.fuera[i] || [] }));
  d.partidos = base.partidos.map((x, i) => { const y = [...x], [g, t, e] = resto.p[i]; y[22] = juntar(x[22], g); y[23] = juntar(x[23], t); y[24] = e; return y; });
  return d;
}
