const CACHE = 'suus-bioscoop-003'
const FILES = [
  './','index.html','app.js','store.js','ui.js','places.js','cards.js','notes.js','style.css','speelstad.css','manifest.webmanifest','speelkaarten.pdf',
  ...['draak','poes','zee','pop','zaal','popcorn','cola','ijs','nachos','sap','snoep'].map(id=>'assets/'+id+'.webp'),
  ...['plein','bios','friet','ijs','markt','dokter','kapper','post','trein','speur'].map(id=>'assets/plekken/'+id+'.webp'),
  ...[
    'frietjes','frikandel','kroket','burger','mayo','shake',
    'aardbei','choco','citroen','vanille','waterijs','coupe',
    'appel','banaan','brood','kaas','melk','wortel',
    'luister','pleister','sjaal','verband','droom','bad',
    'shampoo','borstel','krul','vlecht','verf','strik',
    'brief','kaart','pakje','zegel','spoed','fiets',
    'strand','jungle','berg','kermis','dino','maan',
    'loep','spoor','lamp','plattegrond','boek','sleutel'
  ].map(id=>'assets/spullen/'+id+'.webp'),
  'assets/ico-192.png','assets/ico-512.png','assets/ico-maskable.png','assets/nunito.woff2','assets/fredoka.woff2'
]
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE)
    // Activeer de nieuwe versie pas als de hele stad ook offline werkt.
    for(let i=0;i<FILES.length;i+=8) {
      const urls=FILES.slice(i,i+8).map(url=>new URL(url,self.registration.scope))
      try { await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'}))) }
      catch { await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'}))) }
    }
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
