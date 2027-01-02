// Junta titulares de Lanús desde los canales RSS que cada medio ofrece. Guarda título, medio, fecha y enlace: nunca el texto de la nota.
import fs from 'node:fs';
const MEDIOS = [
  ['Fortaleza Granate', 'https://www.fortalezagranate.com.ar/feed/', true],
  ['El Femenino', 'https://www.elfemenino.com.ar/feed/?s=lanus', false, 'femenino'],
  ['Olé', 'https://www.ole.com.ar/rss/lanus/', false],
  ['Doble Amarilla', 'https://www.dobleamarilla.com.ar/rss', false],
  ['El Gráfico', 'https://www.elgrafico.com.ar/rss', false],
  ['La Nación', 'https://www.lanacion.com.ar/arc/outboundfeeds/rss/category/deportes/futbol/?outputType=xml', false],
  ['Infobae', 'https://www.infobae.com/arc/outboundfeeds/rss/category/deportes/?outputType=xml', false],
  ['Clarín', 'https://www.clarin.com/rss/deportes/', false],
  ['Ámbito', 'https://www.ambito.com/rss/pages/deportes.xml', false],
];
const limpio = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const campo = (x, c) => limpio(x.match(new RegExp(`<${c}[^>]*>([\\s\\S]*?)</${c}>`))?.[1] ?? '');
const ARCHIVO = process.argv[2] ?? 'noticias.json', SOLO_RESULTADOS = process.env.SOLO === 'resultados'; // los días de partido, las vueltas cortas piden nada más que los resultados
let antes = [], viejos = {}, ytViejo = null; try { const j = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); antes = j.notas; viejos = j.resultados ?? {}; ytViejo = j.yt ?? null; } catch {}
// Disciplina de cada nota: sale de las categorías que le pone el medio y, si no trae, del título.
const CLASES = [['femenino', /femenin|futfem/i], ['basquet', /b[aá]sque/i], ['inferiores', /juvenil|inferiores|reserva|\bsub ?\d\d|(cuarta|quinta|sexta|s[eé]ptima|octava|novena) divisi[oó]n/i], ['otros', /super ?senior|hockey|v[oó]ley|futsal|\bfutbol 5|handball|nataci[oó]n/i], ['club', /institucional|\bsocios?\b|asamblea/i], ['mercado', /mercado de pases/i]];
const clase = (t, cats, fija) => fija ?? CLASES.find(([, r]) => cats.some((c) => r.test(c)))?.[0] ?? CLASES.slice(0, 5).find(([, r]) => r.test(t))?.[0] ?? 'primera';
// La primera vez se piden también las notas de los últimos meses, para que el calendario no arranque vacío.
if (!antes.some((n) => n.c)) for (let i = 2; i <= 6; i++) MEDIOS.push(['Fortaleza Granate', `https://www.fortalezagranate.com.ar/feed/?paged=${i}`, true]);
const m = new Map(antes.map((n) => [n.u, n])), estado = {};
if (!SOLO_RESULTADOS) await Promise.all(MEDIOS.map(async ([medio, url, todo, fija]) => {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'MomentoGranateNoticias/1.0' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(r.status);
    let n = 0;
    for (const [x] of (await r.text()).matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
      const t = campo(x, 'title'), u = campo(x, 'link'), f = new Date(campo(x, 'pubDate')), d = campo(x, 'description'), cats = [...x.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map((y) => limpio(y[1]));
      if (!t || !/^https:\/\//.test(u) || Number.isNaN(+f) || !(todo || /\blan[uú]s\b|\bgranate\b/i.test([t, d.slice(0, 400), ...cats].join(' ')))) continue;
      m.set(u, { t: t.slice(0, 220), u, m: medio, f: f.toISOString(), c: clase(t, cats.slice(0, todo ? 1 : 20), fija) }); n++;
    }
    estado[medio] = (+estado[medio] || 0) + n;
  } catch (e) { estado[medio] = 'error ' + e.message; }
}));
const limite = Date.now() - 365 * 864e5, notas = [...m.values()].filter((n) => +new Date(n.f) > limite && +new Date(n.f) < Date.now() + 864e5).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 500);

// Resultados de la Liga 2027, de TheSportsDB. Solo pide las fechas que se están jugando (como mucho tres por vez) y guarda los terminados.
// Clave: torneo-local-visitante, con los números de equipo de ese sitio. La app los usa hasta que se cargan en la base.
const FECHAS = {"A":["2027-01-24","2027-01-31","2027-02-07","2027-02-14","2027-02-21","2027-02-28","2027-03-07","2027-03-14","2027-03-21","2027-04-04","2027-04-11","2027-04-18","2027-04-25","2027-05-02","2027-05-09"],"C":["2027-07-04","2027-07-11","2027-07-18","2027-07-25","2027-08-01","2027-08-15","2027-08-22","2027-08-29","2027-09-05","2027-09-12","2027-09-19","2027-10-10","2027-10-17","2027-10-31","2027-11-07"]};
const resultados = { ...viejos }, cerca = Object.entries(FECHAS).flatMap(([t, l]) => l.map((f, i) => [t, i + 1, (Date.now() - Date.parse(f)) / 864e5])).filter(([, , d]) => d >= -5 && d <= 9).slice(0, 3);
for (const [t, n] of cerca) {
  try {
    const r = await fetch(`https://www.thesportsdb.com/api/v1/json/123/eventsround.php?id=4406&r=${n}&s=2027`, { headers: { 'user-agent': 'MomentoGranateNoticias/1.0' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(r.status);
    for (const e of (await r.json()).events ?? []) {
      const g = [Number(e.intHomeScore), Number(e.intAwayScore)], suyo = e.dateEvent < '2027-06-15' ? 'A' : 'C'; // el sitio junta Apertura y Clausura en el mismo número de fecha
      if (!['FT', 'Match Finished'].includes(e.strStatus) || e.intHomeScore === null || e.intAwayScore === null || !g.every(Number.isInteger) || !/^\d+$/.test(e.idHomeTeam) || !/^\d+$/.test(e.idAwayTeam)) continue;
      resultados[`${suyo}-${e.idHomeTeam}-${e.idAwayTeam}`] = g;
    }
    estado[`fecha ${t}${n}`] = 'ok';
  } catch (e) { estado[`fecha ${t}${n}`] = 'error ' + e.message; }
}
// Números públicos del canal de YouTube, tal como figuran en su página.
let yt = ytViejo;
if (!SOLO_RESULTADOS && Date.now() - (ytViejo?.t ?? 0) > 25 * 6e4) try {
  const r = await fetch('https://www.youtube.com/@momentogranate/about?hl=en', { headers: { 'user-agent': 'MomentoGranateNoticias/1.0', 'accept-language': 'en' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(r.status);
  const h = await r.text(), n = (k) => { const m = h.match(new RegExp(`"${k}":"([\\d.,]+) ?([KM]?)`)); return m ? Math.round(m[2] ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'K' ? 1e3 : 1e6) : +m[1].replace(/\D/g, '')) : null; };
  const y = { subs: n('subscriberCountText'), vistas: n('viewCountText'), videos: n('videoCountText') };
  if (!y.subs || !y.vistas) throw new Error('sin números'); yt = { ...y, t: Date.now() }; estado.YouTube = y;
} catch (e) { estado.YouTube = 'error ' + e.message; }
// Cuánto esperar hasta la próxima vuelta: 3 minutos si se está jugando la fecha (viernes a lunes, o los tres días de al lado, de 16 a 1), 10 si no.
const hora = (new Date().getUTCHours() + 21) % 24, juegan = cerca.some(([, , d]) => d >= -3 && d <= 3) && (hora >= 16 || hora < 1);
if (process.env.ESPERA) fs.writeFileSync(process.env.ESPERA, String(juegan ? 180 : 600));
console.log(estado, notas.length, Object.keys(resultados).length);
if (JSON.stringify([notas, resultados, yt]) !== JSON.stringify([antes, viejos, ytViejo])) fs.writeFileSync(ARCHIVO, JSON.stringify({ notas, resultados, yt }));
