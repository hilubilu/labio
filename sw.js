const CACHE = 'eruditech-e39e3de336758308';
const FILES = ['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await cache.addAll(FILES.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('eruditech-')&&name!==CACHE)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const r=event.request,url=new URL(r.url)
 if(r.method!=='GET'||url.origin!==self.location.origin)return
 if(r.mode==='navigate'&&['/','/index.html'].includes(url.pathname)){
 event.respondWith(fetch(r,{cache:'no-cache'}).then(res=>res.ok?res:Promise.reject()).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))))
 }else if(FILES.slice(1).includes('.'+url.pathname)){
 event.respondWith(caches.open(CACHE).then(async c=>await c.match(r)||fetch(r)))
 }
})
