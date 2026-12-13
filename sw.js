const CACHE='fahrtenbuch-pwa-v3.3', ASSETS=['./','./index.html','./style.css','./app.js','./app-v32.js','./app-v33.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, {cache:"reload"})))).then(() => self.skipWaiting())));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fahrtenbuch-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!ASSETS.some(a=>new URL(a,self.registration.scope).href===e.request.url))return;e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||fetch(e.request)));});
