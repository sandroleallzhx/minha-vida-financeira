/* AURA Connect — somente a interface estática é armazenada no cache; dados financeiros permanecem no localStorage. */
const PREFIX='mvf-next-level-';
const CACHE=PREFIX+'6.0.0';
const ROOT=new URL('./',self.registration.scope);
const INDEX=new URL('index.html',ROOT).href;
const FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==ROOT.origin)return;
 if(req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL(INDEX).pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{const response=await fetch(req,{cache:'no-store'});if(response.ok){await cache.put(INDEX,response.clone());return response}return response}catch(e){const cached=await cache.match(INDEX);return cached||new Response('Sem conexão. Abra o aplicativo on-line primeiro.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
  })());return
 }
 if(FILES.includes(url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||await fetch(req)})());
});
