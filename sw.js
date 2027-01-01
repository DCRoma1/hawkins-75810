const CACHE='hawkins-75810-v2', root=new URL(self.registration.scope).pathname
self.oninstall=e=>e.waitUntil(self.skipWaiting())
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim()
 const cache=await caches.open(CACHE)
 if(!await cache.match('index.html'))return
 try{
 const r=await fetch('index.html',{cache:'reload'})
 if(r.ok&&!r.redirected&&(await r.clone().text()).includes('ed.9001847a-5a42-a651-a792-ae2f072cfd44'))await cache.put('index.html',r)
 }catch{}
})())
self.onfetch=e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin)return
 if(!u.pathname.startsWith(root))return
 const relative=u.pathname.slice(root.length)
 if(!relative||relative==='index.html'){u.pathname=root+'index.html';u.search=''}
 else if(!/^\/(assets\/|icon-|app\.js|manifest\.webmanifest|files\.json)/.test('/'+relative))return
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
