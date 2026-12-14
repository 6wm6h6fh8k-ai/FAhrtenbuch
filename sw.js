const CACHE='fahrtenbuch-pwa-v4.0-configured', ASSETS=['./','./index.html','./style.css','./app-v40.js','./cloud-config.js','./cloud-v40.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, {cache:"reload"})))).then(() => self.skipWaiting())));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fahrtenbuch-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!ASSETS.some(a=>new URL(a,self.registration.scope).href===e.request.url))return;e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||fetch(e.request)));});
