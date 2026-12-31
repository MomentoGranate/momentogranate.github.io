// Pide los datos apenas abre la página, mientras baja el resto. Los usa deRed() de app.js.
window.mgDatos = fetch('datos.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); });
window.mgDatos.catch(() => {}); // si falla, app.js lo vuelve a pedir
