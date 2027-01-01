const CACHE='hawkins-75810-v2', root=new URL(self.registration.scope).pathname
// The previous worker stays active if a release fails to download. Commit the
// new page, styles and scripts together. Reuse the saved books and audio.
const release='hawkins-83-13'
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 // A cancelled offline download may hold the old scripts even though
 // index.html never finished. Upgrade a partial download just like a full one.
 if((await cache.keys()).length){
  const files=['iphone.html','restart.html','assets/hawkins-menu.css','assets/hawkins-dial.webp','assets/hawkins-house.webp','assets/hawkins-sleeves.webp','assets/cassette.css','assets/cassette.js','assets/edition.css','assets/inventory.css','assets/edition-sky.webp','assets/edition-episode-day.webp','assets/edition-episode-dusk.webp','assets/edition-episode-night.webp','assets/edition.js','assets/press.css','assets/keepsakes.css','assets/gazette.css','assets/gazette.js','assets/tickets.css','assets/tickets.js','assets/episodes-1.webp','assets/episodes-2.webp','assets/edition-house.webp','assets/yeseva.ttf','assets/yeseva-OFL.txt','assets/arcade.css','assets/arcade.js','assets/ride.css','assets/ride.js','assets/rewind.css','assets/rewind.js','assets/studio.css','assets/studio.js','assets/arcade-MIT.txt','assets/manrope-medium.woff2','assets/manrope-demi.woff2','assets/manrope-bold.woff2','assets/manrope-OFL.txt','assets/collection.webp','assets/dusk.webp','assets/signal.css','assets/signal.js','assets/quests.css','assets/quests.js','assets/diary.css','assets/diary.js','assets/journey.css','assets/journey.js','assets/transfer.js','app.js','cinema.css','assets/stories.js','assets/quiz.js','assets/quiz.css','assets/guide.css','assets/guide.js','assets/steps.js','assets/worlds.css','assets/worlds.js','assets/living.webp','assets/other.webp','assets/poster.css','assets/poster.js','assets/poster-cover.webp','assets/night.png','assets/title.ttf','assets/title-OFL.txt','files.json','index.html']
  const saved=await cache.match('files.json')
  const prior=saved?await saved.json().catch(()=>({})):{}
  const update=files.filter(f=>/\.(js|css|json|html)$/.test(f)||!prior[f])
  const requests=update.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload',redirect:'error'}))
  await cache.addAll(requests)
 }
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin)return
 if(!u.pathname.startsWith(root))return
 const relative=u.pathname.slice(root.length)
 const direct=(!relative||relative==='index.html')&&u.searchParams.has('round')
 if(relative==='restart.html'||relative==='iphone.html'||direct){
  // Prefer a live recovery page, but never strand a saved build offline.
  e.respondWith((async()=>{
   try{
    const response=await fetch(r,{cache:'no-store'})
    if(response.ok&&!response.redirected)return response
   }catch{}
   return await (await caches.open(CACHE)).match(direct?'index.html':relative)||Response.error()
  })())
  return
 }
 if(!relative||relative==='index.html'){u.pathname=root+'index.html';u.search=''}
 else if(!/^\/(assets\/|cinema\.css|icon-|app\.js|manifest\.webmanifest|files\.json)/.test('/'+relative))return
 if(u.search==='?v='+release&&(relative==='app.js'||/^assets\/[\w-]+\.(js|css)$/.test(relative)))u.search=''
 if((relative==='assets/other.webp'||relative==='assets/living.webp')&&u.searchParams.has('retry'))u.search=''
 e.respondWith((async()=>{
  const res=await (await caches.open(CACHE)).match(u.href)
  if(!res)return fetch(r)
  const range=r.headers.get('range')
  if(!range)return res
  const blob=await res.blob(),n=blob.size,m=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(!m)return res
  const start=m[1]?+m[1]:Math.max(0,n-Number(m[2])),end=m[1]&&m[2]?Math.min(+m[2],n-1):n-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':blob.type,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+n}})
 })())
}
