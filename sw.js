// OviControl: guarda una copia de la app para abrirla sin señal. Sube el número al publicar cambios.
const CACHE = 'ovicontrol-v6';
const ARCHIVOS = ['./', './index.html', './estilo.css', './config.js', './util.js', './datos.js', './demo.js', './logica.js', './pdf.js', './excel.js', './pantallas.js', './libs/jspdf.min.js', './logo.svg', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png', './fuentes/barlow-400.woff2', './fuentes/barlow-500.woff2', './fuentes/barlow-600.woff2', './fuentes/barlow-sc-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ovicontrol-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Primero la red, para tener siempre la versión nueva; si tarda o no hay señal, la copia guardada.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const copia = () => caches.match(r, { ignoreSearch: true }).then(x => x || (r.mode === 'navigate' ? caches.match('./index.html') : undefined));
  e.respondWith((async () => {
    // no-cache: pregunta siempre si hay versión nueva; GitHub deja usar la vieja hasta 10 minutos
    const red = fetch(r, { cache: 'no-cache' }).then(async x => { if (x.ok) (await caches.open(CACHE)).put(r, x.clone()); return x; });
    red.catch(() => {});
    try { return await Promise.race([red, new Promise((_, n) => setTimeout(() => n(new Error('lento')), 3500))]); }
    catch { return (await copia()) || red; }
  })());
});
