// Junta titulares de Lanús desde los canales RSS que cada medio ofrece. Guarda título, medio, fecha y enlace: nunca el texto de la nota.
import fs from 'node:fs';
const MEDIOS = [
  ['Fortaleza Granate', 'https://www.fortalezagranate.com.ar/feed/', true],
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
const ARCHIVO = process.argv[2] ?? 'noticias.json';
let antes = []; try { antes = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')).notas; } catch {}
const m = new Map(antes.map((n) => [n.u, n])), estado = {};
await Promise.all(MEDIOS.map(async ([medio, url, todo]) => {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'MomentoGranateNoticias/1.0' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(r.status);
    let n = 0;
    for (const [x] of (await r.text()).matchAll(/<item[\s>][\s\S]*?<\/item>/g)) {
      const t = campo(x, 'title'), u = campo(x, 'link'), f = new Date(campo(x, 'pubDate')), d = campo(x, 'description');
      if (!t || !/^https:\/\//.test(u) || Number.isNaN(+f) || !(todo || /\blan[uú]s\b|\bgranate\b/i.test(t + ' ' + d.slice(0, 400)))) continue;
      m.set(u, { t: t.slice(0, 220), u, m: medio, f: f.toISOString() }); n++;
    }
    estado[medio] = n;
  } catch (e) { estado[medio] = 'error ' + e.message; }
}));
const limite = Date.now() - 45 * 864e5, notas = [...m.values()].filter((n) => +new Date(n.f) > limite && +new Date(n.f) < Date.now() + 864e5).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 120);
console.log(estado, notas.length);
if (JSON.stringify(notas) !== JSON.stringify(antes)) fs.writeFileSync(ARCHIVO, JSON.stringify({ notas }));
