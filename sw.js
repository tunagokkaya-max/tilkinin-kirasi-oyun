// Oyunu telefona kaydeder, internetsiz açılmasını sağlar. Dosya değişince SURUM artırılmalı.
const SURUM = 'tilki-3';
const DOSYALAR = ["./", "audio.js", "engine.js", "fonts/baslik-ext.woff2", "fonts/baslik.woff2", "fonts/metin-500.woff2", "fonts/metin-700.woff2", "fonts/metin-ext-500.woff2", "fonts/metin-ext-700.woff2", "index.html", "manifest.webmanifest", "simge-180.png", "simge-192.png", "simge-512.png", "simge-maske.png", "ui.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tilki-') && x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(SURUM).then(c => c.match(e.request.mode === 'navigate' && !/(gizlilik|destek)\.html$/.test(u.pathname) ? './' : e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
