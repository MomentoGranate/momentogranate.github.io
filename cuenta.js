// La cuenta de hincha por dentro: la sesión, lo que se lee y se escribe en la base de Firebase y el progreso guardado. Las pantallas están en app/hincha.js.
import { CUENTAS } from './claves.js';
import { leer, guardar } from './mesa.js';
import { hoyISO } from './extras.js';

const BASE = CUENTAS.base ?? '', AUT = `${BASE || 'https://identitytoolkit.googleapis.com'}/v1/accounts`, RENUEVA = `${BASE || 'https://securetoken.googleapis.com'}/v1/token`, RAIZ = `projects/${CUENTAS.proyecto}/databases/(default)/documents`, FS = `${BASE || 'https://firestore.googleapis.com'}/v1/${RAIZ}`;
const borra = (k) => { try { localStorage.removeItem(k); } catch { /* sin permiso para guardar */ } };

// ---------- Sesión ----------
export const sesion = () => leer('mg-sesion', null); // { uid, r: para renovar, yo: los datos del hincha }
let pase = null, vence = 0, renovando = null;
async function manda(url, cuerpo, metodo = 'POST', token) {
  let r; try { r = await fetch(url, { method: metodo, headers: { ...(cuerpo ? { 'Content-Type': cuerpo instanceof URLSearchParams ? 'application/x-www-form-urlencoded' : 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: cuerpo ? (cuerpo instanceof URLSearchParams ? String(cuerpo) : JSON.stringify(cuerpo)) : undefined }); } catch { throw Object.assign(new Error('Sin señal'), { codigo: 'RED' }); }
  const d = await r.json().catch(() => null); if (!r.ok) { const x = (Array.isArray(d) ? d[0] : d)?.error; throw Object.assign(new Error(x?.message ?? r.status), { codigo: x?.status ?? x?.message ?? String(r.status), estado: r.status }); } return d;
}
async function token() {
  const s = sesion(); if (!s) throw Object.assign(new Error('Sin sesión'), { codigo: 'SESION' });
  if (pase && Date.now() < vence) return pase;
  renovando ??= manda(`${RENUEVA}?key=${CUENTAS.clave}`, new URLSearchParams({ grant_type: 'refresh_token', refresh_token: s.r })).then((d) => { pase = d.id_token; vence = Date.now() + (d.expires_in - 120) * 1000; const q = sesion(); if (q) guardar('mg-sesion', { ...q, r: d.refresh_token }); return pase; }).catch((e) => { if (e.estado === 400 && /TOKEN_EXPIRED|USER_|INVALID_REFRESH/.test(e.message)) cierra(); throw e; }).finally(() => { renovando = null; });
  return renovando;
}
const cierra = () => { borra('mg-sesion'); pase = null; vence = 0; };
// credencial: lo que entrega el botón de Google. Devuelve si ya había completado sus datos.
export async function entrar(credencial) {
  const d = await manda(`${AUT}:signInWithIdp?key=${CUENTAS.clave}`, { postBody: `id_token=${credencial}&providerId=google.com`, requestUri: location.origin, returnIdpCredential: false, returnSecureToken: true });
  pase = d.idToken; vence = Date.now() + (d.expiresIn - 120) * 1000; guardar('mg-sesion', { uid: d.localId, r: d.refreshToken, nombre: d.displayName ?? '', mail: d.email ?? '', yo: null });
  const u = await doc(`usuarios/${d.localId}`); if (!u) return false;
  recuerda(u.d); return true;
}
const recuerda = (yo) => guardar('mg-sesion', { ...sesion(), yo });
export async function salir() { const bien = await sube(true).catch(() => false); cierra(); return bien; }

// ---------- Leer y escribir ----------
const pone = (v) => (v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : typeof v === 'number' ? { doubleValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(pone) } } : { stringValue: String(v) });
const saca = (v) => ('integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values ?? []).map(saca) : v.stringValue ?? v.timestampValue ?? null);
const arma = (x) => x?.name && { id: x.name.split('/').at(-1), t: x.updateTime, d: Object.fromEntries(Object.entries(x.fields ?? {}).map(([k, v]) => [k, saca(v)])) };
export async function doc(ruta) { try { return arma(await manda(`${FS}/${ruta}`, null, 'GET', await token())); } catch (e) { if (e.estado === 404) return null; throw e; } }
// Todo junto o nada: [{ ruta, d, hora: campo con la hora del servidor, solo: si cambia únicamente esos campos, suma: [campo, valor] para una lista, nuevo, desde, borra }]
const commit = async (l) => manda(`${FS}:commit`, { writes: l.map((x) => (x.borra ? { delete: `${RAIZ}/${x.ruta}` } : { update: { name: `${RAIZ}/${x.ruta}`, fields: Object.fromEntries(Object.entries(x.d ?? {}).map(([k, v]) => [k, pone(v)])) }, ...(x.solo ? { updateMask: { fieldPaths: Object.keys(x.d ?? {}) } } : {}), updateTransforms: [x.hora && { fieldPath: x.hora, setToServerValue: 'REQUEST_TIME' }, x.suma && { fieldPath: x.suma[0], appendMissingElements: { values: [pone(x.suma[1])] } }].filter(Boolean), ...(x.nuevo ? { currentDocument: { exists: false } } : x.desde ? { currentDocument: { updateTime: x.desde } } : {}) })) }, 'POST', await token());
const varios = async (rutas) => (rutas.length ? (await manda(`${FS}:batchGet`, { documents: rutas.map((r) => `${RAIZ}/${r}`) }, 'POST', sesion() ? await token() : null)).map((x) => arma(x.found)) : []);
const consulta = async (padre, col, orden, n) => (await manda(`${FS}${padre ? `/${padre}` : ''}:runQuery`, { structuredQuery: { from: [{ collectionId: col }], ...(orden ? { orderBy: [{ field: { fieldPath: orden }, direction: 'DESCENDING' }] } : {}), limit: n } }, 'POST', sesion() ? await token() : null)).map((x) => arma(x.document)).filter(Boolean);
const masDe = async (padre, col, pts) => Number((await manda(`${FS}${padre ? `/${padre}` : ''}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: 'pts' }, op: 'GREATER_THAN', value: pone(pts) } } }, aggregations: [{ alias: 'n', count: {} }] } }, 'POST', await token()))[0]?.result?.aggregateFields?.n?.integerValue ?? 0);

// ---------- El hincha ----------
export async function guardarDatos(d) {
  const s = sesion(), yo = { ...d, nombre: s.nombre, mail: s.mail }; await commit([{ ruta: `usuarios/${s.uid}`, d: yo, solo: true, hora: 'cambiado' }, ...(s.yo?.grupos ?? []).map((g) => ({ ruta: `grupos/${g}/miembros/${s.uid}`, d: { apodo: d.apodo, pais: d.pais }, solo: true }))]);
  recuerda({ ...s.yo, ...yo });
}
export const refresca = async () => { const u = await doc(`usuarios/${sesion().uid}`); if (u) recuerda(u.d); return u?.d; };

// ---------- Ranking de Tu carrera granate ----------
const fresco = new Map(), cada = async (k, f) => { const g = fresco.get(k); if (g && Date.now() - g[0] < 120000) return g[1]; const v = await f(); fresco.set(k, [Date.now(), v]); return v; };
const LUGAR = { total: () => ['', 'total'], dia: (x) => [`dias/${x}`, 'hinchas'], mes: (x) => [`meses/${x}`, 'hinchas'], siempre: () => ['', 'historico'] };
export const tabla = (que, cual) => cada(`${que}${cual}`, () => consulta(...LUGAR[que](cual), 'pts', 50));
export async function puesto(que, cual) { const s = sesion(), [p, c] = LUGAR[que](cual), m = await doc(`${p ? `${p}/` : ''}${c}/${s.uid}`); return m && { ...m, n: 1 + await masDe(p, c, m.d.pts) }; }
// La carrera terminada espera acá hasta que se manda: así sirve también para el que se registra después de jugar. Cada una lleva su id, para no sumarla dos veces.
const PEND = 'mg-rank-pend', NUM = ['pts', 'pj', 'g', 'a', 'vi'], PAUSA = 31000;
export const pendientes = () => leer(PEND, []);
export function anotar(x) { guardar(PEND, [...pendientes(), { ...x, id: crypto.randomUUID().slice(0, 12), f: hoyISO() }].slice(-20)); }
const grave = (e) => e.codigo === 'RED' || e.estado >= 500 || e.estado === 429 || e.estado === 401, cambia = (id, d) => guardar(PEND, pendientes().map((y) => (y.id === id ? { ...y, ...d } : y)));
let enviando = null, luego = null;
export const enviar = () => (enviando ??= envia().finally(() => { enviando = null; if (pendientes().length && sesion()?.yo) { clearTimeout(luego); luego = setTimeout(() => enviar().catch(() => {}), PAUSA); } }));
async function envia() {
  const s = sesion(); if (!s?.yo) return; const { apodo, pais } = s.yo;
  // Primero, la tabla de hoy y la mejor de cada uno.
  for (const x of pendientes().filter((y) => !y.ok)) {
    const c = { apodo, pais, pts: x.pts, nivel: x.nivel, puesto: x.puesto, pj: x.pj, g: x.g, a: x.a, vi: x.vi, tit: x.tit };
    try { if (x.dia && !await doc(`dias/${x.dia}/hinchas/${s.uid}`)) await commit([{ ruta: `dias/${x.dia}/hinchas/${s.uid}`, d: c, hora: 'creado', nuevo: true }, { ruta: `usuarios/${s.uid}`, solo: true, suma: ['jugo', x.dia] }]); } catch (e) { if (grave(e)) throw e; console.error(e); }
    try { const h = await doc(`historico/${s.uid}`); if (!h || h.d.pts < x.pts) await commit([{ ruta: `historico/${s.uid}`, d: c, hora: 'creado' }]); } catch (e) { if (grave(e)) throw e; console.error(e); }
    cambia(x.id, { ok: 1 });
  }
  // Después, lo que suma: la general y el mes, todas juntas. La base acepta una suma cada tanto, para que nadie las mande de a miles.
  const l = pendientes(); if (!l.length || Math.abs(Date.now() - leer('mg-rank-ult', 0)) < PAUSA) return; const mes = l[0].f.slice(0, 7), van = l.filter((y) => y.f.slice(0, 7) === mes), ruta = `meses/${mes}/hinchas/${s.uid}`;
  const [T, m] = await Promise.all([`total/${s.uid}`, ruta].map(doc)), ya = van.findIndex((y) => y.id === T?.d.ult), q = van.slice(ya + 1); // las de antes de "ult" ya estaban sumadas
  if (q.length) {
    const junta = (r, v) => ({ ruta: r, hora: 'creado', d: { apodo, pais, dias: (v?.d.dias ?? 0) + q.length, ult: q.at(-1).id, ...Object.fromEntries(NUM.map((k) => [k, (v?.d[k] ?? 0) + q.reduce((n, y) => n + y[k], 0)])) }, ...(v ? { desde: v.t } : { nuevo: true }) });
    try { await commit([junta(`total/${s.uid}`, T), ...(mes === hoyISO().slice(0, 7) ? [junta(ruta, m), ...(m ? [] : [{ ruta: `usuarios/${s.uid}`, solo: true, suma: ['meses', mes] }])] : [])]); guardar('mg-rank-ult', Date.now()); }
    catch (e) { if (grave(e)) throw e; console.error(e); guardar('mg-rank-ult', Date.now()); for (const y of q) cambia(y.id, { no: (y.no ?? 0) + 1 }); guardar(PEND, pendientes().filter((y) => (y.no ?? 0) < 5)); return; } // la base lo rechazó: prueba de nuevo, hasta cinco veces
  }
  const fuera = new Set(van.map((y) => y.id)); guardar(PEND, pendientes().filter((y) => !fuera.has(y.id))); fresco.clear();
}
export const sacar = (que, cual, uid) => { const [p, c] = LUGAR[que](cual); fresco.clear(); return commit([{ ruta: `${p ? `${p}/` : ''}${c}/${uid}`, borra: true }]); };

// ---------- Grupos ----------
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', TOPE_G = 50;
const codigo = () => [...crypto.getRandomValues(new Uint8Array(10))].map((n) => LETRAS[n % LETRAS.length]).join('');
const sumaGrupo = (g) => { const y = sesion().yo; recuerda({ ...y, grupos: [...new Set([...(y.grupos ?? []), g])] }); };
export async function crearGrupo(nombre) { const s = sesion(), g = codigo(); await commit([{ ruta: `grupos/${g}`, d: { nombre, dueno: s.uid }, hora: 'creado', nuevo: true }, { ruta: `grupos/${g}/miembros/${s.uid}`, d: { apodo: s.yo.apodo, pais: s.yo.pais }, nuevo: true }, { ruta: `usuarios/${s.uid}`, solo: true, suma: ['grupos', g] }]); sumaGrupo(g); return g; }
export const grupo = async (g) => (/^[A-Z2-9]{10}$/.test(g) ? doc(`grupos/${g}`) : null);
export const grupos = async () => (await varios((sesion().yo.grupos ?? []).map((g) => `grupos/${g}`))).filter(Boolean);
export const miembros = (g) => consulta(`grupos/${g}`, 'miembros', null, TOPE_G);
export async function unirse(g) { const s = sesion(); if ((await miembros(g)).length >= TOPE_G) throw Object.assign(new Error('Grupo lleno'), { codigo: 'LLENO' }); await commit([{ ruta: `grupos/${g}/miembros/${s.uid}`, d: { apodo: s.yo.apodo, pais: s.yo.pais } }, { ruta: `usuarios/${s.uid}`, solo: true, suma: ['grupos', g] }]); sumaGrupo(g); }
export async function dejar(g, uid = sesion().uid) { const s = sesion(), mio = uid === s.uid, quedan = (s.yo.grupos ?? []).filter((x) => x !== g); await commit([{ ruta: `grupos/${g}/miembros/${uid}`, borra: true }, mio && { ruta: `usuarios/${s.uid}`, solo: true, d: { grupos: quedan } }].filter(Boolean)); if (mio) recuerda({ ...s.yo, grupos: quedan }); }
export async function tablaGrupo(g, que, cual) { const l = await miembros(g), [p, c] = LUGAR[que](cual), r = await varios(l.map((m) => `${p ? `${p}/` : ''}${c}/${m.id}`)), por = new Map(r.filter(Boolean).map((x) => [x.id, x.d])); return l.map((m) => ({ id: m.id, d: { pts: null, ...por.get(m.id), ...m.d } })).sort((a, b) => (b.d.pts ?? -1e9) - (a.d.pts ?? -1e9)); }

// ---------- El progreso guardado ----------
// No van la sesión, lo del equipo ni la fecha de nacimiento de Tu vida granate: eso queda siempre en el dispositivo.
const VA = /^mg-(album|album-m|perfil|j-.+|mas-rec2|mi2027|micarrera-.+|once2?|copa27|armalo-ep|pregunta|formacion|sim27)$/;
const mio = () => { const r = {}; for (const k of Object.keys(localStorage).sort()) if (VA.test(k)) r[k] = localStorage.getItem(k); return r; };
const huella = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return `${h >>> 0}-${t.length}`; };
const escribe = (o) => { for (const k of Object.keys(mio())) if (!(k in o)) borra(k); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); };
// Jugó en dos dispositivos sin señal en el medio: se junta lo mejor de cada uno.
export function junta(a, b) {
  const r = { ...b, ...a }, j = (o, k) => { try { return JSON.parse(o[k]); } catch { return null; } };
  for (const k of Object.keys(r)) { const x = j(a, k), y = j(b, k); if (!x || !y) continue;
    if (k === 'mg-album') { const q = { ...y }; for (const [i, n] of Object.entries(x)) q[i] = Math.max(n, q[i] ?? 0); r[k] = JSON.stringify(q); }
    else if (k === 'mg-perfil') { const [m, o] = (x.xp ?? 0) >= (y.xp ?? 0) ? [x, y] : [y, x]; r[k] = JSON.stringify({ ...m, logros: { ...o.logros, ...m.logros } }); }
    else if (k === 'mg-album-m') r[k] = JSON.stringify({ ...y, ...x, sin: [...new Set([...(y.sin ?? []), ...(x.sin ?? [])])], pre: [...new Set([...(y.pre ?? []), ...(x.pre ?? [])])], reg: [...new Set([...(y.reg ?? []), ...(x.reg ?? [])])] });
    else if (k === 'mg-mas-rec2') r[k] = JSON.stringify(Math.max(x, y));
    else if (k.startsWith('mg-j-') && (y.ult ?? '') > (x.ult ?? '')) r[k] = b[k]; }
  return r;
}
let alCambiar = () => {}, subiendo = null;
const marca = (t, h) => guardar('mg-nube', { uid: sesion().uid, t, h });
export const sube = (ya) => (subiendo ??= subir(ya).finally(() => { subiendo = null; }));
async function subir() {
  const s = sesion(), n = leer('mg-nube', null); if (!s?.yo || n?.uid !== s.uid) return false; const t = JSON.stringify(mio()), h = huella(t); if (n.h === h) return true; if (t.length > 900000) return false;
  try { const r = await commit([{ ruta: `guardado/${s.uid}`, d: { datos: t }, hora: 'cuando', ...(n.t ? { desde: n.t } : { nuevo: true }) }]); marca(r.writeResults[0].updateTime, h); return true; }
  catch (e) { if (/FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED/.test(e.codigo)) return baja(); throw e; } // lo cambió otro dispositivo
}
// Trae lo guardado. Si este dispositivo no cambió, manda la cuenta; si cambiaron los dos, se juntan.
export async function baja() {
  const s = sesion(), n = leer('mg-nube', null), otro = n && n.uid !== s.uid, g = await doc(`guardado/${s.uid}`), aca = mio(), t = JSON.stringify(aca), h = huella(t);
  if (otro) { escribe(g ? JSON.parse(g.d.datos) : {}); if (g) marca(g.t, huella(JSON.stringify(mio()))); else marca(null, ''); alCambiar(); return true; } // en este dispositivo jugaba otra cuenta
  if (!g) { marca(null, ''); return sube(); }
  if (n?.t === g.t) return subir();
  const nube = JSON.parse(g.d.datos), queda = n && n.h === h ? nube : junta(aca, nube); escribe(queda); const q = JSON.stringify(mio()); marca(g.t, huella(JSON.stringify(nube))); if (q !== t) alCambiar();
  if (q !== JSON.stringify(nube)) return subir(); return true;
}
export function arranca(redibuja) {
  alCambiar = redibuja; const s = sesion(); if (!s?.yo) return; baja().then(enviar).catch(() => {});
}
let atento = false; export function vigila() { if (atento) return; atento = true; const va = () => { if (sesion()?.yo) sube().catch(() => {}); }; setInterval(() => { if (document.visibilityState === 'visible') va(); }, 90000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') va(); }); }

// ---------- Borrar la cuenta ----------
export async function borrarCuenta() {
  const s = sesion(), u = (await refresca()) ?? {}, dias = u.jugo ?? [], l = [`usuarios/${s.uid}`, ...dias.map((d) => `dias/${d}/hinchas/${s.uid}`), ...(u.meses ?? []).map((m) => `meses/${m}/hinchas/${s.uid}`), `total/${s.uid}`, `historico/${s.uid}`, `guardado/${s.uid}`, ...(u.grupos ?? []).map((g) => `grupos/${g}/miembros/${s.uid}`)];
  for (let i = 0; i < l.length; i += 300) await commit(l.slice(i, i + 300).map((ruta) => ({ ruta, borra: true })));
  let entero = true; try { await manda(`${AUT}:delete?key=${CUENTAS.clave}`, { idToken: await token() }); } catch { entero = false; } cierra(); borra('mg-nube'); borra('mg-rank-pend'); borra('mg-rank-ult'); return entero;
}

// ---------- Solo para el equipo: la base deja leer esto a los que están en la colección "equipo" ----------
export async function todos() { const l = []; let sig = ''; do { const r = await manda(`${FS}/usuarios?pageSize=300${sig ? `&pageToken=${encodeURIComponent(sig)}` : ''}`, null, 'GET', await token()); l.push(...(r.documents ?? []).map(arma)); sig = r.nextPageToken ?? ''; } while (sig); return l; }
