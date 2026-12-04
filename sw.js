// Controle de OS · TECSAÚDE — service worker
// Guarda a "casca" do app para abrir rápido. Os dados (Supabase) sempre vêm da internet.
const CACHE = 'controle-os-v14';
const SHELL = ['./', './index.html', './config.js', './logo.png', './icon-192.png', './manifest.webmanifest', './procedimentos.js', './impressao.js', './logo-etq.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('supabase.co')) return; // dados: sempre online
  if (u.origin === location.origin) {
    // páginas e arquivos do app: tenta a versão nova primeiro, usa a guardada se estiver sem internet
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else if (/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) {
    // bibliotecas com versão fixa: usa a guardada
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res; })));
  }
});
