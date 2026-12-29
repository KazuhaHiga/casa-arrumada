// Abre sempre pelo que está guardado (funciona sem internet).
// Ao mudar qualquer arquivo de app/, aumentar o número de CACHE.
const CACHE = 'casa-arrumada-v2';
const PALAVRAS = 'apple banana egg bread cheese tomato carrot corn mug glass bottle plate bowl spoon fork knife pan pot kettle glove lamp clock book candle pillow picture vase plant phone key basket radio shirt pants dress sock shoe hat bag ring belt umbrella scarf skirt flower leaf bird bee snail butterfly mushroom bucket shovel frog cat boot cake cookie donut pie candy lollipop ice-cream milk juice popcorn cupcake cherry'.split(' ');
const LUGARES = ['cozinha', 'sala', 'quarto', 'jardim', 'doceria'];
const FILES = ['./', 'index.html', 'estilo.css', 'jogo.js', 'regras.js', 'fases.js', 'objetos.js', 'pilha.js', 'mapas.js', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest',
  ...LUGARES.map(l => `img/lugar-${l}.webp`), ...PALAVRAS.flatMap(p => [0, 1, 2].map(i => `img/${p}-${i}.webp`))];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('casa-arrumada-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request)));
});
