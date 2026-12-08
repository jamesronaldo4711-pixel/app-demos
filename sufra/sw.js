/* سُفرة — service worker */
const V='sufra-v1';
const SHELL=['./','./180-index.html','./manifest.webmanifest','./rights.html','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(/\/(img|snd)\//.test(url.pathname)){
    e.respondWith(caches.open(V).then(async c=>{
      const hit=await c.match(req);
      if(hit)return hit;
      try{const res=await fetch(req); if(res.ok)c.put(req,res.clone()); return res;}
      catch(err){return hit||Response.error();}
    }));
    return;
  }
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>{caches.open(V).then(c=>c.put(req,res.clone()));return res;})
      .catch(async()=> (await caches.match(req)) || (await caches.match('./180-index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});
