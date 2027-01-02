// La cuenta de hincha por dentro: la sesión, lo que se lee y se escribe en la base de Firebase y el progreso guardado. Las pantallas están en app/hincha.js.
import { suceso } from './visitas.js';
import { CUENTAS } from './claves.js';
import { leer, guardar } from './mesa.js';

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
  const u = await doc(`usuarios/${d.localId}`); suceso(u ? 'cuenta-vuelve' : 'cuenta-nueva', u ? 'Volvieron a entrar con su cuenta' : 'Entraron por primera vez'); if (!u) return false;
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
// El número exacto de suscriptores que pasa YouTube Studio (app/contador.js). Solo lo escribe el equipo; lo lee cualquiera.
export const subsExactos = (subs) => commit([{ ruta: 'vivo/canal', d: { subs }, hora: 't' }]);
const varios = async (rutas) => (rutas.length ? (await manda(`${FS}:batchGet`, { documents: rutas.map((r) => `${RAIZ}/${r}`) }, 'POST', sesion() ? await token() : null)).map((x) => arma(x.found)) : []);
const consulta = async (padre, col, orden, n) => (await manda(`${FS}${padre ? `/${padre}` : ''}:runQuery`, { structuredQuery: { from: [{ collectionId: col }], ...(orden ? { orderBy: [{ field: { fieldPath: orden }, direction: 'DESCENDING' }] } : {}), limit: n } }, 'POST', sesion() ? await token() : null)).map((x) => arma(x.document)).filter(Boolean);
const masDe = async (padre, col, pts) => Number((await manda(`${FS}${padre ? `/${padre}` : ''}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: 'pts' }, op: 'GREATER_THAN', value: pone(pts) } }, limit: 1000 }, aggregations: [{ alias: 'n', count: {} }] } }, 'POST', await token()))[0]?.result?.aggregateFields?.n?.integerValue ?? 0);

// ---------- El hincha ----------
// Lo que ven los demás: el apodo y el barrio. De los menores de 13, solo el apodo.
const aLaVista = (y) => ({ apodo: y.apodo, zona: y.nace && new Date().getFullYear() - y.nace < 13 ? '' : y.zona ?? '' });
export async function guardarDatos(d) {
  const s = sesion(), yo = { ...d, nombre: s.nombre, mail: s.mail }, r = s.yo && await doc(`ranking/${s.uid}`); await commit([...(r ? [{ ruta: `ranking/${s.uid}`, d: { ...Object.fromEntries(Object.entries(r.d).filter(([k]) => k !== 'creado' && k !== 'pais')), ...aLaVista(d) }, hora: 'creado' }] : []), { ruta: `usuarios/${s.uid}`, d: yo, solo: true, hora: 'cambiado' }, ...(s.yo?.grupos ?? []).map((g) => ({ ruta: `grupos/${g}/miembros/${s.uid}`, d: aLaVista(d) }))]);
  recuerda({ ...s.yo, ...yo }); guardada = null;
}
export const refresca = async () => { const u = await doc(`usuarios/${sesion().uid}`); if (u) recuerda(u.d); return u?.d; };

// ---------- Ranking de Tu carrera granate: una sola tabla, con la mejor carrera de cada uno ----------
let guardada = null;
export async function tabla() { if (!guardada || Date.now() - guardada[0] > 120000) guardada = [Date.now(), await consulta('', 'ranking', 'pts', 50)]; return guardada[1]; }
export async function puesto() { const m = await doc(`ranking/${sesion().uid}`); return m && { ...m, n: 1 + await masDe('', 'ranking', m.d.pts) }; }
// La mejor carrera espera acá hasta que se manda: así sirve también para el que se registra después de jugar.
export function anotar(x) { if (x.pts > (leer('mg-rank-pend', null)?.pts ?? -1)) guardar('mg-rank-pend', x); }
let enviando = null;
export const enviar = () => (enviando ??= envia().finally(() => { enviando = null; }));
async function envia() {
  const s = sesion(), x = leer('mg-rank-pend', null); if (!s?.yo || !x) return; const h = await doc(`ranking/${s.uid}`);
  if (!h || h.d.pts < x.pts) { try { await commit([{ ruta: `ranking/${s.uid}`, d: { ...x, ...aLaVista(s.yo) }, hora: 'creado' }]); } catch (e) { if (e.codigo === 'RED' || e.estado >= 500 || e.estado === 429 || e.estado === 401) throw e; console.error(e); } guardada = null; } // lo que la base rechaza no se vuelve a mandar
  if (leer('mg-rank-pend', null)?.pts === x.pts) borra('mg-rank-pend');
}
export const sacar = (uid) => { guardada = null; return commit([{ ruta: `ranking/${uid}`, borra: true }]); };

// ---------- Grupos ----------
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', TOPE_G = 50;
const codigo = () => [...crypto.getRandomValues(new Uint8Array(10))].map((n) => LETRAS[n % LETRAS.length]).join('');
const sumaGrupo = (g) => { const y = sesion().yo; recuerda({ ...y, grupos: [...new Set([...(y.grupos ?? []), g])] }); };
export async function crearGrupo(nombre) { const s = sesion(), g = codigo(); await commit([{ ruta: `grupos/${g}`, d: { nombre, dueno: s.uid }, hora: 'creado', nuevo: true }, { ruta: `grupos/${g}/miembros/${s.uid}`, d: aLaVista(s.yo), nuevo: true }, { ruta: `usuarios/${s.uid}`, solo: true, suma: ['grupos', g] }]); sumaGrupo(g); return g; }
export const grupo = async (g) => (/^[A-Z2-9]{10}$/.test(g) ? doc(`grupos/${g}`) : null);
export const grupos = async () => (await varios((sesion().yo.grupos ?? []).map((g) => `grupos/${g}`))).filter(Boolean);
export const miembros = (g) => consulta(`grupos/${g}`, 'miembros', null, TOPE_G);
export async function unirse(g) { const s = sesion(); if ((await miembros(g)).length >= TOPE_G) throw Object.assign(new Error('Grupo lleno'), { codigo: 'LLENO' }); await commit([{ ruta: `grupos/${g}/miembros/${s.uid}`, d: aLaVista(s.yo) }, { ruta: `usuarios/${s.uid}`, solo: true, suma: ['grupos', g] }]); sumaGrupo(g); }
export async function dejar(g, uid = sesion().uid) { const s = sesion(), mio = uid === s.uid, quedan = (s.yo.grupos ?? []).filter((x) => x !== g); await commit([{ ruta: `grupos/${g}/miembros/${uid}`, borra: true }, mio && { ruta: `usuarios/${s.uid}`, solo: true, d: { grupos: quedan } }].filter(Boolean)); if (mio) recuerda({ ...s.yo, grupos: quedan }); }
export async function tablaGrupo(g) { const l = await miembros(g), r = await varios(l.map((m) => `ranking/${m.id}`)), por = new Map(r.filter(Boolean).map((x) => [x.id, x.d])); return l.map((m) => ({ id: m.id, d: { pts: null, ...por.get(m.id), ...m.d } })).sort((a, b) => (b.d.pts ?? -1) - (a.d.pts ?? -1)); }

// ---------- El progreso guardado ----------
// No van la sesión, lo del equipo ni la fecha de nacimiento de Tu vida granate: eso queda siempre en el dispositivo.
const VA = /^mg-(album|album-m|perfil|j-.+|mas-rec2|mi2027|debut|micarrera-.+|once2?|copa27|armalo-ep|pregunta|formacion|sim27)$/;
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
  const s = sesion(), u = (await refresca()) ?? {}, l = [`usuarios/${s.uid}`, `ranking/${s.uid}`, `guardado/${s.uid}`, ...(u.grupos ?? []).map((g) => `grupos/${g}/miembros/${s.uid}`)];
  await commit(l.map((ruta) => ({ ruta, borra: true })));
  let entero = true; try { await manda(`${AUT}:delete?key=${CUENTAS.clave}`, { idToken: await token() }); } catch { entero = false; } cierra(); borra('mg-nube'); borra('mg-rank-pend'); return entero;
}

// ---------- Solo para el equipo: la base deja leer esto a los que están en la colección "equipo" ----------
export async function todos() { const l = []; let sig = ''; do { const r = await manda(`${FS}/usuarios?pageSize=300${sig ? `&pageToken=${encodeURIComponent(sig)}` : ''}`, null, 'GET', await token()); l.push(...(r.documents ?? []).map(arma)); sig = r.nextPageToken ?? ''; } while (sig); return l; }
