const pane=$('device'),offline=$('offline'),message=$('deviceMsg'),dload=$('download'),meter=$('meter')
let promptInstall,lock,keep=false,busy=false,registration
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
if(standalone)$('installText').textContent='Приложение открыто с домашнего экрана. Сохрани схемы на этом устройстве.'
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e;$('install').hidden=false})
$('install').onclick=async()=>{if(promptInstall){await promptInstall.prompt();promptInstall=null;$('install').hidden=true}}
window.addEventListener('appinstalled',()=>{$('installText').textContent='Открой приложение с домашнего экрана и проверь статус загрузки.'})
offline.onclick=()=>pane.showModal()
async function illuminate(){
 if(!keep||document.hidden||lock)return
 try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;$('light').textContent='Не гасить экран'})
 $('light').textContent='✓ Экран не гаснет'
 }catch{keep=false;$('light').textContent='Экран недоступен в этом режиме'}
}
$('light').hidden=!navigator.wakeLock
$('light').onclick=async()=>{if(lock){keep=false;await lock.release()}else{keep=true;await illuminate()}}
document.addEventListener('visibilitychange',illuminate)
const cacheName='hawkins-75810-v2'
async function fetchFile(f){
 for(let attempt=0;attempt<3;attempt++){
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),f.endsWith('.wav')?120000:35000)
  try{
   const response=await fetch(f,{cache:'no-store',signal:controller.signal})
   if(!response.ok||response.redirected)throw Error(f)
   return await response.blob()
  }catch(e){
   if(!navigator.onLine||attempt===2)throw e
   await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)))
  }finally{clearTimeout(timeout)}
 }
}
async function prepare(save){
 if(busy)return
 busy=true;dload.disabled=true
 try{
 if(!('serviceWorker' in navigator)||!window.caches)throw Error('unsupported')
 registration=registration||await navigator.serviceWorker.register('./sw.js')
 await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),15000))])
 const cache=await caches.open(cacheName)
 const specs=await (await cache.match('files.json')||new Response(await fetchFile('files.json'))).json()
 const files=Object.keys(specs)
 const have=new Set((await cache.keys()).map(r=>r.url))
 const missing=files.filter(f=>!have.has(new URL(f,document.baseURI).href))
 let count=files.length-missing.length
 function update(){
 meter.max=files.length;meter.value=count
 const percent=Math.floor(count/files.length*100)
 offline.textContent=count===files.length?'✓ Офлайн':count?'Офлайн '+percent+'%':'На телефон'
 message.textContent=count===files.length?'Всё готово. Схемы, викторина и звук доступны без интернета.':(save?'Сохраняю файлы. Оставь приложение открытым. ':'Сохранено на устройстве. ')+count+' из '+files.length
 }
 update()
 if(save&&missing.length){
 navigator.storage?.persist?.().catch(()=>{})
 let failed=false
 async function worker(){
 while(missing.length&&!failed){
 const f=missing.shift()
 try{
 const data=await fetchFile(f)
 const marker=f==='index.html'?'id="deviceMsg"':f==='restart.html'?'id="confirmReset"':f==='iphone.html'?'id="tryRound"':null
 if(!data.size||specs[f]&&specs[f]!==data.size)throw Error(f)
 if(marker?!(await data.text()).includes(marker):data.type.includes('text/html'))throw Error(f)
 await cache.put(f,new Response(data,{headers:{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.wav')?'audio/wav':f.endsWith('.html')?'text/html;charset=utf-8':data.type}}))
 count++;update()
 }catch(e){failed=true;throw e}
 }
 }
 const done=await Promise.allSettled(Array.from({length:5},worker))
 if(failed)throw done.find(d=>d.status==='rejected').reason
 }
 dload.hidden=count===files.length
 dload.textContent=count?'Продолжить загрузку':'Скачать для офлайна · '+Math.ceil(Object.values(specs).reduce((total,size)=>total+size,0)/1e6)+' МБ'
 }catch(e){
 message.textContent=save?'Не удалось закончить загрузку. Проверь сеть и свободное место. Уже сохранённые файлы останутся.':'Для загрузки открой сайт в Safari или Chrome с доступом к интернету.'
 dload.textContent='Повторить загрузку'
 }finally{dload.disabled=false;busy=false}
}
dload.onclick=()=>prepare(true)
prepare(false)
