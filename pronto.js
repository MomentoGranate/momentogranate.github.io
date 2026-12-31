// Lo primero que corre. Pide los datos mientras baja el resto y, en la primera visita, muestra la portada del día ya armada
// (portada/AAAA-MM-DD.html, la hace herramientas/livianas.mjs). Las fichas traen su cabecera escrita en la propia página.
// Cuando app.js está lista pone la pantalla completa en el mismo lugar.
(() => {
  const D = document, primera = !navigator.serviceWorker?.controller, pide = (u, o) => fetch(u, o).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); });
  const partes = window.mgPartes = { 'datos.json': pide('datos.json', { cache: 'no-cache' }) };
  if (primera) partes['resto.json'] = partes['datos.json'].then((t) => pide(`resto.json?v=${t.match(/"sello":"(\w+)"/)[1]}`));
  for (const k in partes) partes[k].catch(() => {}); // si falla, app.js lo vuelve a pedir
  const dos = (n) => String(n).padStart(2, '0'), h = new Date(), enInicio = /^\/(index\.html)?$/.test(location.pathname) && !location.hash;
  const portada = primera && enInicio ? pide(`portada/${h.getFullYear()}-${dos(h.getMonth() + 1)}-${dos(h.getDate())}.html`).catch(() => null) : null;
  const listo = () => window.mgLista;
  function arreglar() { // lo que no puede venir escrito: estilos sueltos y la cuenta regresiva
    for (const e of D.querySelectorAll('.liviana [data-e]')) { e.style.cssText = e.dataset.e; e.removeAttribute('data-e'); }
    for (const n of D.querySelectorAll('.liviana .cuenta[data-hasta]')) { const s = Math.max(0, Math.floor((n.dataset.hasta - Date.now()) / 1000)), d = Math.floor(s / 86400); if (d) { n.children[0].textContent = d; n.children[1].textContent = d === 1 ? 'día' : 'días'; n.children[2].textContent = `${dos(Math.floor(s / 3600) % 24)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`; } }
  }
  const reloj = setInterval(() => { if (listo()) clearInterval(reloj); else arreglar(); }, 1000);
  function ir(destino) { // se tocó algo antes de que la app esté lista: queda anotado y se abre apenas pueda
    const m = location.pathname.match(/^\/(jugador|rival|partido|tecnico)\/([^/]+)/); if (m) history.replaceState(null, '', `/#${{ jugador: 'j', rival: 'r', partido: 'p', tecnico: 'dt' }[m[1]]}/${m[2]}`); // para que "volver" la encuentre
    history.pushState(null, '', `/${destino}`); scrollTo(0, 0);
    D.querySelector('#vista').innerHTML = '<div class="hoja"><p class="nada">Cargando…</p></div>';
  }
  D.addEventListener('click', (e) => {
    if (listo()) return; const a = e.target.closest('a[href^="#"]'), b = e.target.closest('#cabecera button');
    if (a) { e.preventDefault(); ir(a.getAttribute('href')); } else if (b?.matches('.hambur')) ir('#menu'); else if (b) { const c = D.querySelector('#buscar'); if (c) c.focus(); else ir('#inicio'); }
  });
  const alLeer = async () => {
    arreglar(); if (!portada) return; const t = await portada;
    if (!t || listo() || !D.querySelector('#vista > .carga')) return;
    D.querySelector('#vista').innerHTML = t; D.body.classList.add('activa'); arreglar();
  };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', alLeer); else alLeer();
})();
