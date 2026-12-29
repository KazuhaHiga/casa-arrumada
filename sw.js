// Abre sempre pelo que está guardado (funciona sem internet).
// Ao mudar qualquer arquivo de app/, aumentar o número de CACHE.
const CACHE = 'casa-arrumada-v1';
const FILES = ['./', 'index.html', 'estilo.css', 'jogo.js', 'regras.js', 'fases.js', 'objetos.js', 'cozinha.svg', 'sala.svg', 'quarto.svg', 'jardim.svg', 'doceria.svg', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('casa-arrumada-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request)));
});
