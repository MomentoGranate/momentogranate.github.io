// Avisos al celular: qué se avisa de cada partido y cómo se manda. Lo usa vivo.mjs. La clave llega en AVISOS_CLAVE y nunca se escribe.
// Cada suscripción está en Firestore (colección "avisos") cifrada por la página: la lista se puede leer, pero solo se entiende con esta clave.
import crypto from 'node:crypto';

const b64 = (b) => Buffer.from(b).toString('base64url'), de64 = (s) => Buffer.from(s, 'base64url'), hkdf = (sal, k, info, n) => Buffer.from(crypto.hkdfSync('sha256', k, sal, info, n));
const par = (d) => { const e = crypto.createECDH('prime256v1'); if (d) e.setPrivateKey(de64(d)); else e.generateKeys(); return e; };
const LISTA = process.env.AVISOS_LISTA ?? 'https://firestore.googleapis.com/v1/projects/momento-granate/databases/(default)/documents:runQuery', CONTACTO = 'mailto:momentogranate@gmail.com';
// Solo a los servicios de avisos de los navegadores: nadie puede hacer que esto le escriba a otra dirección.
const SERVICIOS = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com|jmt\d+\.google\.com)\//;

export function claves(texto) { const [f, c] = String(texto ?? '').trim().split('.'); if (!f || !c) return null; const firma = par(f), caja = par(c), q = firma.getPublicKey(); return { firma, caja, pub: b64(q), key: crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: b64(Buffer.concat([Buffer.alloc(32), firma.getPrivateKey()]).subarray(-32)), x: b64(q.subarray(1, 33)), y: b64(q.subarray(33)) } }) }; }
// Lo que cifró la página: clave de un solo uso (65), inicio (12) y el contenido.
export function abrir(k, texto) {
  const b = de64(texto), suya = b.subarray(0, 65), d = crypto.createDecipheriv('aes-256-gcm', crypto.createHash('sha256').update(k.caja.computeSecret(suya)).update(suya).digest(), b.subarray(65, 77)); d.setAuthTag(b.subarray(-16));
  return JSON.parse(Buffer.concat([d.update(b.subarray(77, -16)), d.final()]).toString());
}
// El cifrado que piden los navegadores (RFC 8291). uno y sal se pasan solo para probar.
export function cifrar(s, texto, uno = par(), sal = crypto.randomBytes(16)) {
  const el = de64(s.p), yo = uno.getPublicKey(), ikm = hkdf(de64(s.a), uno.computeSecret(el), Buffer.concat([Buffer.from('WebPush: info\0'), el, yo]), 32);
  const c = crypto.createCipheriv('aes-128-gcm', hkdf(sal, ikm, 'Content-Encoding: aes128gcm\0', 16), hkdf(sal, ikm, 'Content-Encoding: nonce\0', 12)), largo = Buffer.alloc(4); largo.writeUInt32BE(4096);
  return Buffer.concat([sal, largo, Buffer.from([65]), yo, c.update(Buffer.concat([Buffer.from(texto), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
const pases = new Map();
function pase(k, url) {
  const aud = new URL(url).origin, ya = pases.get(aud); if (ya && ya[1] > Date.now()) return ya[0];
  const t = `${b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))}.${b64(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: CONTACTO }))}`, x = `vapid t=${t}.${b64(crypto.sign('sha256', Buffer.from(t), { key: k.key, dsaEncoding: 'ieee-p1363' }))}, k=${k.pub}`;
  pases.set(aud, [x, Date.now() + 10 * 36e5]); return x;
}

// ---------- Qué se avisa ----------
const hora = (x) => new Date(Date.parse(x) - 3 * 36e5).toISOString(), apellido = (n) => String(n).split(' ').slice(1).join(' ') || n;
const marca = (p) => (p.lo ? `Lanús ${p.gl}-${p.gr} ${p.rival}` : `${p.rival} ${p.gr}-${p.gl} Lanús`), cruce = (p) => (p.lo ? `Lanús vs. ${p.rival}` : `${p.rival} vs. Lanús`);
// av: lo ya avisado, para no repetir aunque la tarea se reinicie. { id, hechos: [], gl, gr, espera }. Devuelve los avisos nuevos: [{ tema: 'p' partido, 'g' goles o 'v' en vivo, t, c, k, u, dura }]
export function nuevos(av, { p, px, aire }, ahora = Date.now()) {
  const l = [];
  // El canal al aire: un aviso por video. Al tocarlo se abre en YouTube.
  if (aire && !(av.vivos ?? []).includes(aire.id)) { av.vivos = [...(av.vivos ?? []), aire.id].slice(-30); l.push({ tema: 'v', k: `vivo-${aire.id}`, t: 'Estamos en vivo', c: aire.t || 'Momento Granate está al aire en YouTube.', u: `https://www.youtube.com/watch?v=${aire.id}`, dura: 2700 }); }
  const x = p ?? (px?.hora ? px : null); if (!x) return l;
  if (av.id !== x.id) { av.id = x.id; av.hechos = []; av.gl = av.gr = null; av.espera = 0; }
  const una = (k, f) => { if (av.hechos.includes(k)) return; av.hechos.push(k); const a = f(); if (a) l.push({ tema: 'p', k: `${x.id}-${k}`, dura: 3600, ...a }); }, h = hora(x.cuando), hoy = new Date(ahora - 3 * 36e5).toISOString();
  const falta = Date.parse(x.cuando) - ahora;
  if (h.slice(0, 10) === hoy.slice(0, 10) && hoy.slice(11, 13) >= '10' && falta > 90 * 6e4) una('dia', () => ({ t: 'Hoy juega Lanús', c: `${cruce(x)}, a las ${h.slice(11, 16)}.`, dura: 4 * 3600 }));
  if (!p) return l;
  const once = p.eq?.[0]?.j?.filter((j) => j[3]) ?? [];
  if (p.conf && p.fase === 'antes' && once.length === 11 && falta > -10 * 6e4) una('once', () => ({ t: 'Está la formación de Lanús', c: `${once.map((j) => apellido(j[1])).join(', ')}.` }));
  if (p.fase === 'juego') {
    if ((p.min ?? 0) <= 12) una('empieza', () => ({ t: 'Empezó el partido', c: `${cruce(p)}. Seguilo minuto a minuto.`, dura: 900 }));
    const a = [p.gl ?? 0, p.gr ?? 0];
    if (av.gl === null) { [av.gl, av.gr] = (p.min ?? 0) <= 12 ? [0, 0] : a; } // si la tarea arranca con el partido empezado, no avisa goles viejos
    if (a[0] < av.gl || a[1] < av.gr) { [av.gl, av.gr] = a; av.espera = 0; l.push({ tema: 'g', k: `${p.id}-gol`, t: 'Gol anulado', c: `${marca(p)}.`, dura: 600 }); }
    else if (a[0] > av.gl || a[1] > av.gr) {
      const lado = a[0] > av.gl ? 0 : 1, g = p.goles.filter((z) => z[0] === lado), sabe = g.length >= a[lado] && g.at(-1)?.[3];
      if (sabe || ++av.espera > 1) { [av.gl, av.gr] = a; av.espera = 0; const z = sabe ? g.at(-1) : null; l.push({ tema: 'g', k: `${p.id}-gol`, t: lado ? `Gol de ${p.rival}` : '¡Gol de Lanús!', c: `${marca(p)}.${z ? ` ${z[4] === 2 ? `${z[3]}, en contra` : z[3]}, ${z[1]}'${z[4] === 1 ? ', de penal' : ''}.` : ''}`, dura: 900 }); }
    }
  }
  if (p.fase === 'fin' && ahora - Date.parse(p.cuando) < 5 * 36e5) una('final', () => { const g = p.pen ? p.pen[0] - p.pen[1] : p.gl - p.gr; return { t: g > 0 ? 'Ganó Lanús' : g < 0 ? 'Perdió Lanús' : 'Empató Lanús', c: `${marca(p)}${p.pen ? ` (${p.lo ? `${p.pen[0]}-${p.pen[1]}` : `${p.pen[1]}-${p.pen[0]}`} en los penales)` : ''}. Mirá las estadísticas.`, dura: 2 * 3600 }; });
  return l;
}

// ---------- Mandar ----------
let guardada = null;
async function suscriptos(k, muertos) {
  if (guardada && Date.now() - guardada[0] < 20 * 6e4) return guardada[1]; const l = []; let desde = null;
  for (let n = 0; n < 40; n++) {
    const r = await fetch(LISTA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'avisos' }], orderBy: [{ field: { fieldPath: '__name__' } }], ...(desde ? { startAt: { values: [{ referenceValue: desde }], before: false } } : {}), limit: 300 } }) }); if (!r.ok) throw new Error(`Avisos: la lista respondió ${r.status}`);
    const d = (await r.json()).map((x) => x.document).filter(Boolean); for (const x of d) { const id = x.name.split('/').at(-1), c = x.fields?.c?.stringValue; if (!c || muertos.includes(id)) continue; try { const s = abrir(k, c); if (SERVICIOS.test(s.e) || process.env.AVISOS_LISTA) l.push({ id, ...s }); } catch { /* no es una suscripción de la página */ } }
    if (d.length < 300) break; desde = d.at(-1).name;
  }
  guardada = [Date.now(), l]; return l;
}
export async function mandar(k, av, l) {
  const todos = await suscriptos(k, av.muertos ??= []); let bien = 0, mal = 0; const por = {};
  for (const a of l) {
    const cola = todos.filter((s) => s.q?.includes(a.tema) && !av.muertos.includes(s.id)), cuerpo = JSON.stringify({ t: a.t, c: a.c, k: a.k, u: a.u ?? '#inicio' });
    await Promise.all(Array.from({ length: 30 }, async () => { for (let s = cola.pop(); s; s = cola.pop()) {
      let r = null; // si el servicio falla o no contesta, se prueba tres veces
      for (let n = 0; n < 3; n++) { if (n) await new Promise((x) => setTimeout(x, n * 1500)); try { r = await fetch(s.e, { method: 'POST', headers: { Authorization: pase(k, s.e), TTL: String(a.dura), Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' }, body: cifrar(s, cuerpo), signal: AbortSignal.timeout(10000) }); } catch { r = null; } if (r && r.status !== 429 && r.status < 500) break; }
      if (r?.ok) { bien++; continue; } mal++; const c = r?.status ?? 'red'; por[c] = (por[c] ?? 0) + 1; if ([404, 410].includes(c)) av.muertos = [...av.muertos, s.id].slice(-3000);
    } }));
  }
  console.log(`Avisos: ${l.map((a) => a.t).join(', ')}. Llegaron ${bien}, fallaron ${mal}${mal ? ` ${JSON.stringify(por)}` : ''}.`);
}
