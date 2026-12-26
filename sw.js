const CACHE = 'questboard-v4-74';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const req = e.request;
  // 2026-12-27：通知（ntfy.sh）への 通信には 手を 出さない。前は ここで 横取りして「保存して 使い回す」あつかいに して いて、
  // 失敗すると respondWith に エラーを わたして いた（記録：FetchEvent.respondWith received an error）→ 通知が 届かなかった
  if (/(^|\.)ntfy\.sh$/.test(new URL(req.url).hostname)) return;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')
    || /\.js(\?|$)/.test(new URL(req.url).pathname + new URL(req.url).search); // データ（kanji-data.js など）も最新を優先
  if (isHTML) {
    // network-first: always try the latest page / data script when online, cache per URL
    e.respondWith(
      fetch(req).then(resp => {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return resp;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')).then(r => r || caches.match('./')))
    );
    return;
  }
  // cache-first for static assets (icons, manifest)
  e.respondWith(
    caches.match(req).then(r => r || fetch(req).then(resp => {
      if (!resp || !resp.ok) return resp; // 404 などは保存しない（あとで画像を置いたときに表示されるように）
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return resp;
    }).catch(() => undefined))
  );
});
