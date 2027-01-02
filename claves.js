// Clave de YouTube Data API (gratis) para que las vistas y los suscriptores cambien en vivo. Vacía: se usan los que junta la tarea automática.
// Tiene que estar limitada a momentogranate.github.io y a YouTube Data API v3, porque acá la puede leer cualquiera.
export const YOUTUBE = 'AIzaSyC5sbEK8kz4oGgOeZs5u1mb3gFvAerRskQ';
// Cuenta de hincha (ingreso con Google, ranking, grupos y progreso guardado), en el proyecto de Firebase. Los tres datos son públicos: lo que protege es firestore.rules.
// Con clave vacía todo eso queda apagado y no se ve en ningún lado. Cómo se prende: docs/cuentas.md.
export const CUENTAS = { clave: '', proyecto: '', cliente: '' };
export const HAY_CUENTAS = Boolean(CUENTAS.clave);
