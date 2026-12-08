// Copia de respaldo de la app en el celular (8 dic 2026, Angel: "Safari no pudo abrir la página porque el servidor no responde",
// caída de GitHub de esa mañana). Siempre pide lo nuevo a la red; si no contesta en 6 s o falla, abre con lo último que guardó.
// Solo guarda la página, sus archivos y el archivo cifrado del cliente (nunca la nube ni nada de otro sitio). PDFs y calendarios no.
const CACHE = 'asf-app-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
const conTiempo = (p, ms) => new Promise((ok, mal) => { const t = setTimeout(() => mal(new Error('tiempo')), ms); p.then((r) => { clearTimeout(t); ok(r); }, (e) => { clearTimeout(t); mal(e); }); });
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || /\.(pdf|ics)$/i.test(url.pathname)) return;
  e.respondWith((async () => {
    const red = fetch(req);
    try {
      const r = await conTiempo(red, 6000);
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(url.origin + url.pathname, copia)).catch(() => {}); }
      return r;
    } catch (err) {
      const guardada = await caches.match(url.origin + url.pathname);
      if (guardada) return guardada;
      return red; // sin copia: que espere a la red como antes
    }
  })());
});
