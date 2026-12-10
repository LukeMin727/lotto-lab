/* LOTTO LAB v0.4 — 앱 셸만 오프라인 캐시 (당첨번호 원격 데이터는 별도 localStorage) */
const CACHE = 'lotto-lab-app-v04';
const APP_FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(APP_FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('lotto-lab-app-') && key!==CACHE).map(key=>caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method!=='GET' || new URL(req.url).origin!==self.location.origin) return;
  event.respondWith(fetch(req).then(response=>{
    if(response.ok) {
      const clone=response.clone();
      event.waitUntil(caches.open(CACHE).then(c=>c.put(req,clone)));
    }
    return response;
  }).catch(()=>caches.match(req).then(cached=>cached || (req.mode==='navigate' ? caches.match('./index.html') : Response.error()))));
});
