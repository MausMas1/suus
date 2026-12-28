const CACHE = 'suus-bioscoop-002'
const FILES = [
  './','index.html','app.js','store.js','ui.js','style.css','manifest.webmanifest',
  ...['draak','poes','zee','pop','zaal','popcorn','cola','ijs','nachos','sap','snoep'].map(id=>'assets/'+id+'.webp'),
  'assets/ico-192.png','assets/ico-512.png','assets/ico-maskable.png','assets/nunito.woff2','assets/fredoka.woff2'
]
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE)
    await cache.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys()
    await Promise.all(keys.filter(k=>k.startsWith('suus-bioscoop-')&&k!==CACHE).map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope)) return
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE)
    const saved=await cache.match(request,{ignoreSearch:true})
    if(saved) return saved
    try {return await fetch(request)}
    catch {return request.mode==='navigate'?await cache.match('./'):Response.error()}
  })())
})
