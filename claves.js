// Clave de YouTube Data API (gratis) para que las vistas y los suscriptores cambien en vivo. Vacía: se usan los que junta la tarea automática.
// Tiene que estar limitada a momentogranate.github.io y a YouTube Data API v3, porque acá la puede leer cualquiera.
export const YOUTUBE = 'AIzaSyC5sbEK8kz4oGgOeZs5u1mb3gFvAerRskQ';
// Cuenta de hincha (ingreso con Google, ranking, grupos y progreso guardado), en el proyecto de Firebase. Los tres datos son públicos: lo que protege es firestore.rules.
// La clave solo funciona desde la página. Con "abierta: false" se ve únicamente en los dispositivos del equipo. Detalle en docs/cuentas.md.
export const CUENTAS = { abierta: false, clave: 'AIzaSyBBXPN3d1exczi8t8EWZrVLqx3CRYaCCtg', proyecto: 'momento-granate', cliente: '1060497348968-iki6s2qr191pf177cfpu5nl5e0jn8fk1.apps.googleusercontent.com' };
const equipo = () => { try { return localStorage.getItem('mg-equipo') === '1'; } catch { return false; } };
export const HAY_CUENTAS = Boolean(CUENTAS.clave) && (CUENTAS.abierta || equipo());
