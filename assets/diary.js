/* One album per installation. The database contains only normalized JPEGs, never
   the original files, track data or remote URLs. */
;(() => {
  'use strict'
  const TOTAL=10
  const stageLabel=i=>i===9?'Пакеты 10 и 11':'Пакет '+(i+1)
  const stageName=i=>groups[i].name
  const icons={
    close:'M6 6l12 12M6 18 18 6',
    back:'M15 5l-7 7 7 7',
    camera:'M3 6.5h3.5L9 3.8h6l2.5 2.7H21a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2ZM16.5 13a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z',
    album:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm-2 14 5-5 4 4 4-5 5 5M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
    poster:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Zm5 4 1.8 4.2L17 12l-3.2 1.5L12 18l-1.8-4.5L7 12l3.2-1.8Z',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    play:'M6 4.5a.9.9 0 0 1 1.4-.8l12.2 7.5a1 1 0 0 1 0 1.6L7.4 20.3a.9.9 0 0 1-1.4-.8Z',
    pause:'M8 5v14M16 5v14',share:'M12 14V2m-4 4 4-4 4 4M7 8H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-2',
    save:'M12 2v13m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
    check:'M5 13l4 4L19 7',plus:'M5 12h14M12 5v14'
  }
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
  const dialog=document.createElement('dialog')
  dialog.id='myDiary'
  dialog.setAttribute('aria-labelledby','dyTitle')
  dialog.innerHTML=`
   <div class="dy-root">
     <div class="dy-head">
       <button class="dy-back" aria-label="К сборке">${icon('close')}</button>
       <h2 id="dyTitle">Дневник сборки</h2>
       <span class="dy-total">0 / 10</span>
     </div>
     <div class="dy-book">
       <div class="dy-caption"><div class="dy-bag"></div><h3 class="dy-name"></h3></div>
       <div class="dy-frame">
         <button class="dy-empty" aria-label="Снять фото этого этапа">
           <span class="dy-lens">${icon('camera')}</span>
           <strong>Сними свою сборку</strong>
           <span class="dy-advice">Повторяй ракурс после каждого пакета, чтобы увидеть, как растёт дом.</span>
         </button>
         <img class="dy-shot" hidden alt="">
         <button class="dy-delete" hidden aria-label="Удалить фото">${icon('trash')}</button>
         <div class="dy-confirm" hidden>
           <strong>Удалить этот кадр?</strong>
           <div><button class="dy-stay">Отмена</button><button class="dy-remove">Удалить</button></div>
         </div>
       </div>
       <div class="dy-strip" role="group" aria-label="Фотографии по пакетам"></div>
       <div class="dy-tools">
         <button class="dy-snap">${icon('camera')}Снять</button>
         <button class="dy-library">${icon('album')}<span>Из фото</span></button>
         <button class="dy-poster" hidden>${icon('poster')}<span>На постер</span></button>
       </div>
       <button class="dy-primary dy-movie" disabled>${icon('play')}Смотреть таймлапс</button>
       <div class="dy-note" role="status">Для таймлапса нужны два кадра</div>
       <input type="file" hidden class="dy-camera" accept="image/*" capture="environment">
       <input type="file" hidden class="dy-files" accept="image/*">
     </div>
     <div class="dy-theatre" hidden>
       <div class="dy-screen">
         <canvas class="dy-film" width="1" height="1" role="button" tabindex="0" aria-label="Пауза"></canvas>
         <img class="dy-gif" hidden alt="Таймлапс сборки">
         <video class="dy-video" hidden playsinline controls muted loop></video>
         <div class="dy-busy" role="status" hidden></div>
       </div>
       <div class="dy-playback">
         <button class="dy-toggle" aria-label="Пауза">${icon('pause')}</button>
         <input class="dy-seek" aria-label="Позиция таймлапса" type="range" min="0" max="1000" value="0">
         <span class="dy-time"></span>
       </div>
       <div class="dy-rate" role="group" aria-label="Скорость">
         <button data-rate=".5" aria-pressed="false">0,5×</button>
         <button data-rate="1" aria-pressed="true">1×</button>
         <button data-rate="2" aria-pressed="false">2×</button>
       </div>
       <div class="dy-export">
         <button class="dy-primary dy-make">${icon('save')}Сохранить таймлапс</button>
         <button class="dy-primary dy-share" hidden>${icon('share')}Поделиться</button>
         <a class="dy-download" hidden download>Скачать</a>
       </div>
       <div class="dy-status" role="status">Только на этом устройстве</div>
     </div>
   </div>`
  const get=s=>dialog.querySelector('.dy-'+s)
  const album=get('book'), theatre=get('theatre'), strip=get('strip'), shot=get('shot')
  const cover=get('empty'), note=get('note'), message=get('status')
  const film=get('film'), seek=get('seek'), video=get('video'), gif=get('gif')
  const data=new Map()
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  let index=0, db=null, initialized=false, working=false, ephemeral=false, viewUrl, selectedForInput
  let dbReady, warningTimer
  const disabledWhenBusy=['snap','library','poster','movie','delete','empty']
  function controls(){
    for(const k of disabledWhenBusy)get(k).disabled=working||!initialized||(k==='movie'&&data.size<2)
    strip.inert=working||!initialized
  }
  function information(text){
    clearTimeout(warningTimer)
    const regular=ephemeral?'Память браузера недоступна. Кадры останутся до перезагрузки.':
      data.size<2?data.size?'Для таймлапса нужен ещё один кадр':'Для таймлапса нужны два кадра':'Фото хранятся только в этом браузере'
    note.textContent=text||regular
    note.classList.toggle('dy-warning',!!text||ephemeral)
    if(text)warningTimer=setTimeout(()=>information(),5000)
  }
  // IndexedDB commits are awaited so a failed replacement leaves the original intact.
  function openStorage(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('hawkins-diary-v1',1)
      request.onupgradeneeded=()=>request.result.createObjectStore('shots',{keyPath:'stage'})
      request.onerror=()=>reject(request.error)
      request.onblocked=()=>reject(Error('blocked'))
      request.onsuccess=()=>{
        const conn=request.result
        conn.onversionchange=()=>{conn.close();db=null}
        resolve(conn)
      }
    })
  }
  async function storage(method,value){
    if(!db)db=await openStorage()
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('shots',method==='getAll'?'readonly':'readwrite')
      const store=tx.objectStore('shots')
      const req=method==='getAll'?store.getAll():store[method](value)
      tx.oncomplete=()=>resolve(req.result)
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('storage'))
    })
  }
  async function initialize(){
    try{
      const rows=await storage('getAll')
      for(const row of rows)if(Number.isInteger(row.stage)&&row.stage>=0&&row.stage<TOTAL&&row.jpg?.byteLength)data.set(row.stage,row)
    }catch{ephemeral=true}
    initialized=true
  }
  function fileOf(record){
    return new File([record.jpg],'Hawkins-'+(record.stage+1)+'.jpg',{type:'image/jpeg'})
  }
  // WebKit's offline loader may reject even same-tab blob URLs. Build the local
  // representation directly from the bytes we already own, in aligned chunks.
  function dataSource(bytes,mime){
    const parts=['data:'+mime+';base64,']
    for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))))
    return parts.join('')
  }
  function shotSource(record){
    if(!navigator.onLine)return dataSource(new Uint8Array(record.jpg),'image/jpeg')
    return URL.createObjectURL(fileOf(record))
  }
  function freeUrl(url){if(url?.startsWith('blob:'))URL.revokeObjectURL(url)}
  function canvas(w,h){
    const surface=document.createElement('canvas')
    surface.width=w;surface.height=h
    return surface
  }
  function release(surface){surface.width=surface.height=1}
  async function withImage(url,callback){
    const img=new Image()
    try{
      await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url})
      if(!img.naturalWidth)throw Error('empty')
      return await callback(img)
    }finally{img.removeAttribute('src');freeUrl(url)}
  }
  const jpgOf=surface=>new Promise((resolve,reject)=>surface.toBlob(b=>b?resolve(b):reject(Error('encoding')),'image/jpeg',.92))
  async function normalize(file,stage){
    if(file.type==='image/svg+xml')throw Error('vector')
    const src=navigator.onLine?URL.createObjectURL(file):await new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error)
      reader.readAsDataURL(file)
    })
    return withImage(src,async img=>{
      const w=img.naturalWidth,h=img.naturalHeight
      const s=Math.min(1,1920/Math.max(w,h))
      const big=canvas(Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)))
      const mini=canvas(144,144),d=Math.min(w,h)
      try{
        const ctx=big.getContext('2d',{alpha:false})
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(img,0,0,big.width,big.height)
        mini.getContext('2d').drawImage(img,(w-d)/2,(h-d)/2,d,d,0,0,144,144)
        const jpg=navigator.onLine?await (await jpgOf(big)).arrayBuffer():
          Uint8Array.from(atob(big.toDataURL('image/jpeg',.92).split(',')[1]),c=>c.charCodeAt(0)).buffer
        return {stage,jpg,thumb:mini.toDataURL('image/jpeg',.82),time:Date.now()}
      }finally{release(big);release(mini)}
    })
  }
  function refresh(recenter=true){
    const current=data.get(index)
    get('total').textContent=data.size+' / '+TOTAL
    get('bag').textContent=stageLabel(index)
    get('name').textContent=stageName(index)
    dialog.dataset.world=index<5?'warm':'cold'
    get('confirm').hidden=true
    freeUrl(viewUrl)
    viewUrl=null
    if(current){
      viewUrl=shotSource(current);shot.src=viewUrl
      shot.alt=stageLabel(index)+' · '+stageName(index)
    }else shot.removeAttribute('src')
    shot.hidden=get('delete').hidden=!current
    cover.hidden=!!current
    get('library span').textContent=current?'Заменить':'Из фото'
    get('poster').hidden=!current||!(window.openPosterFromDiary||window.openPoster)
    get('poster span').textContent=window.openPosterFromDiary?'На постер':'Мой Хоукинс'
    for(let i=0;i<TOTAL;i++){
      const node=strip.children[i], record=data.get(i)
      node.replaceChildren()
      if(record){
        const thumb=new Image()
        thumb.alt='';thumb.src=record.thumb
        node.append(thumb)
      }
      const number=document.createElement('span')
      number.textContent=i===9?'10+11':String(i+1)
      node.append(number)
      node.setAttribute('aria-label',stageLabel(i)+(record?', есть фото':', без фото'))
      node.setAttribute('aria-pressed',String(i===index))
    }
    if(recenter){
      const cell=strip.children[index]
      strip.scrollLeft=cell.offsetLeft-(strip.clientWidth-cell.offsetWidth)/2
    }
    controls();information()
  }
  for(let i=0;i<TOTAL;i++){
    const b=document.createElement('button')
    b.onclick=()=>{if(!working){index=i;refresh()}}
    strip.append(b)
  }
  function choose(input){
    if(working)return
    selectedForInput=index
    input.value='';input.click()
  }
  get('snap').onclick=cover.onclick=()=>choose(get('camera'))
  get('library').onclick=()=>choose(get('files'))
  async function savePhoto(event){
    const input=event.target, file=input.files?.[0]
    if(!file||working)return
    const stage=selectedForInput??index
    selectedForInput=null
    working=true;controls()
    note.textContent='Сохраняем кадр…'
    let record
    try{
      record=await normalize(file,stage)
      if(!ephemeral)await storage('put',record)
      data.set(stage,record)
      refresh(false)
    }catch{
      information(record?'Кадр не сохранён. Проверь свободное место на устройстве.':'Фото не открылось. Попробуй другой снимок в JPEG или PNG.')
    }finally{working=false;controls();input.value=''}
  }
  get('camera').onchange=get('files').onchange=savePhoto
  get('delete').onclick=()=>{get('confirm').hidden=false;get('stay').focus({preventScroll:true})}
  get('stay').onclick=()=>{get('confirm').hidden=true}
  get('remove').onclick=async()=>{
    if(working)return
    const stage=index
    get('confirm').hidden=true;working=true;controls()
    try{
      if(!ephemeral)await storage('delete',stage)
      data.delete(stage);refresh(false)
    }catch{information('Не удалось удалить кадр. Попробуй ещё раз.')}
    finally{working=false;controls()}
  }
  get('poster').onclick=async()=>{
    if(!data.has(index)||working)return
    working=true;controls()
    try{
      if(window.openPosterFromDiary){
        const record=data.get(index)
        const dataURI=navigator.onLine?undefined:dataSource(new Uint8Array(record.jpg),'image/jpeg')
        await window.openPosterFromDiary(fileOf(record),dataURI)
      }
      else window.openPoster?.()
    }catch{information('Не удалось открыть фото в постере.')}
    finally{working=false;controls()}
  }
  let swipe
  get('frame').addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true})
  get('frame').addEventListener('touchend',e=>{
    if(!swipe||working||!get('confirm').hidden)return
    const d=e.changedTouches[0],dx=swipe.clientX-d.clientX,dy=swipe.clientY-d.clientY
    swipe=null
    if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5)return
    const next=index+Math.sign(dx)
    if(next>=0&&next<TOTAL){index=next;refresh()}
  },{passive:true})

  // Render only the supplied photos, in stage order, with a consistent aspect ratio.
  const frames=[]
  const ctx=film.getContext('2d',{alpha:false})
  const unit=1100, tail=700
  const length=()=>unit*frames.length+tail
  let rate=1, isPlaying=false, playTime=0, started=0, raf, session=0, making=false
  let output=null, outputUrl=null, stopRecorder
  const alive=id=>session===id&&dialog.open&&!theatre.hidden
  function frameOf(photo,i){
    if(!frames.length){
      const aspect=Math.min(16/9,Math.max(9/16,photo.naturalWidth/photo.naturalHeight))
      const side=Math.abs(1-aspect)<.13?864:720
      film.width=aspect>=1?Math.round(side*aspect/2)*2:side
      film.height=aspect<=1?Math.round(side/aspect/2)*2:side
    }
    const w=film.width,h=film.height
    const pic=canvas(w,h),g=pic.getContext('2d',{alpha:false})
    const a=photo.naturalWidth,b=photo.naturalHeight
    const fit=Math.min(w/a,h/b)
    const dw=a*fit,dh=b*fit
    g.fillStyle='#090a0d';g.fillRect(0,0,w,h)
    // Soft continuation in the margins when portrait and landscape shots differ.
    if(w-dw>1||h-dh>1){
      const fill=Math.max(w/a,h/b)
      const tiny=canvas(20,Math.max(12,Math.round(20*h/w)))
      tiny.getContext('2d').drawImage(photo,(a-w/fill)/2,(b-h/fill)/2,w/fill,h/fill,0,0,tiny.width,tiny.height)
      g.globalAlpha=.38;g.drawImage(tiny,0,0,w,h);g.globalAlpha=1;release(tiny)
    }
    g.imageSmoothingQuality='high'
    g.drawImage(photo,(w-dw)/2,(h-dh)/2,dw,dh)
    const grad=g.createLinearGradient(0,h-190,0,h)
    grad.addColorStop(0,'rgba(4,5,9,0)');grad.addColorStop(1,'rgba(4,5,9,.9)')
    g.fillStyle=grad;g.fillRect(0,h-190,w,190)
    g.fillStyle=i<5?'#ffb3a2':'#a1dfff'
    g.font='600 21px -apple-system,"Segoe UI",Arial,sans-serif'
    g.fillText(stageLabel(i).toUpperCase(),34,h-88)
    g.fillStyle='#fff';g.font='bold 39px -apple-system,"Segoe UI",Arial,sans-serif'
    g.fillText(stageName(i),33,h-39,w-66)
    return pic
  }
  function draw(t){
    const i=Math.min(frames.length-1,Math.floor(t/unit))
    ctx.drawImage(frames[i],0,0)
    if(i<frames.length-1&&t%unit>unit-170){
      const u=(t%unit-unit+170)/170
      ctx.globalAlpha=u*u*(3-2*u);ctx.drawImage(frames[i+1],0,0);ctx.globalAlpha=1
    }
    seek.value=String(Math.round(t*1000/length()))
    const seconds=Math.max(0,Math.ceil((length()-t)/rate/1000))
    get('time').textContent='0:'+String(seconds).padStart(2,'0')
  }
  function play(on){
    cancelAnimationFrame(raf)
    isPlaying=!!on&&frames.length>1&&!making&&!theatre.hidden
    const title=isPlaying?'Пауза':'Воспроизвести'
    get('toggle').innerHTML=icon(isPlaying?'pause':'play')
    get('toggle').setAttribute('aria-label',title);film.setAttribute('aria-label',title)
    if(!isPlaying)return
    if(playTime>=length())playTime=0
    started=performance.now()-playTime/rate
    function tick(now){
      if(!isPlaying)return
      playTime=Math.max(0,now-started)*rate%length()
      draw(playTime)
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
  }
  get('toggle').onclick=film.onclick=()=>{if(!making)play(!isPlaying)}
  film.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();film.click()}}
  seek.oninput=()=>{play(false);playTime=Number(seek.value)*length()/1000;draw(playTime)}
  const rates=[...dialog.querySelectorAll('[data-rate]')]
  for(const item of rates)item.onclick=()=>{
    rate=Number(item.dataset.rate)
    for(const el of rates)el.setAttribute('aria-pressed',String(item===el))
    play(isPlaying);draw(playTime)
  }
  function freeFrames(){
    for(const frame of frames)release(frame)
    frames.length=0
    release(film)
  }
  function clearOutput(){
    video.pause()
    if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
    gif.removeAttribute('src')
    freeUrl(outputUrl)
    outputUrl=output=null
    get('download').removeAttribute('href')
    video.hidden=gif.hidden=get('download').hidden=get('share').hidden=true
  }
  function home(){
    session++;play(false)
    stopRecorder?.();stopRecorder=null;making=false
    get('playback').inert=get('rate').inert=false
    get('make').disabled=false
    freeFrames();clearOutput()
    theatre.hidden=true;album.hidden=false
    get('back').innerHTML=icon('close')
    get('back').setAttribute('aria-label','К сборке')
    get('total').hidden=false
    dialog.querySelector('#dyTitle').textContent='Дневник сборки'
  }
  function editor(on){
    film.hidden=!on
    get('playback').hidden=get('rate').hidden=get('make').hidden=!on
  }
  function busy(text){
    get('busy').hidden=!text
    get('busy').textContent=text||''
  }
  const localMessage='Таймлапс создаётся на устройстве'
  get('movie').onclick=async()=>{
    if(working||data.size<2)return
    const id=++session
    album.hidden=true;theatre.hidden=false
    dialog.querySelector('#dyTitle').textContent='Таймлапс'
    get('back').innerHTML=icon('back');get('back').setAttribute('aria-label','К фотографиям')
    get('total').hidden=true
    get('back').focus({preventScroll:true})
    editor(false);busy('Собираем кадры…')
    message.textContent=localMessage
    try{
      for(const [i,record] of [...data.entries()].sort((a,b)=>a[0]-b[0])){
        await withImage(shotSource(record),img=>{if(alive(id))frames.push(frameOf(img,i))})
        if(!alive(id))return
      }
      editor(true);busy('')
      playTime=0;draw(0);play(true)
    }catch{
      if(!alive(id))return
      home();refresh()
      information('Не удалось прочитать кадр. Попробуй заменить фото.')
    }
  }

  // A supported H.264/MP4 recorder is preferred. Other browsers can record WebM.
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  function recorderType(){
    if(!window.MediaRecorder||!film.captureStream||!MediaRecorder.isTypeSupported)return ''
    const formats=['video/mp4;codecs=avc1.42E01F','video/mp4']
    if(!apple)formats.push('video/webm;codecs=vp8','video/webm')
    return formats.find(type=>MediaRecorder.isTypeSupported(type))||''
  }
  function record(id,type){
    const stream=film.captureStream(24)
    return new Promise((resolve,reject)=>{
      let rec,drawTimer,stopTimer,finished=false
      const chunks=[]
      const finish=error=>{
        if(finished)return
        finished=true
        clearTimeout(drawTimer);clearTimeout(stopTimer)
        if(rec?.state==='recording')try{rec.stop()}catch{}
        for(const track of stream.getTracks())track.stop()
        if(session===id)stopRecorder=null
        if(error||!chunks.length){reject(error||Error('empty video'));return}
        const mime=(rec.mimeType||type).split(';')[0]
        resolve(new File(chunks,'Hawkins.'+(mime==='video/mp4'?'mp4':'webm'),{type:mime}))
      }
      try{
        rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:4500000})
        rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)}
        rec.onerror=()=>finish(Error('recorder'))
        rec.onstop=()=>finish()
        stopRecorder=()=>finish(Error('cancelled'))
        draw(0);rec.start()
        const start=performance.now(), duration=length()/rate
        stopTimer=setTimeout(()=>finish(Error('recorder timeout')),duration+5000)
        function frame(){
          if(finished)return
          if(!alive(id)||document.hidden){finish(Error('cancelled'));return}
          const ms=Math.min(duration,performance.now()-start)
          draw(ms*rate)
          busy('Создаём видео · '+Math.floor(ms/duration*100)+'%')
          if(ms>=duration){
            try{rec.stop()}catch(e){finish(e)}
          }else drawTimer=setTimeout(frame,1000/24)
        }
        frame()
      }catch(e){finish(e)}
    })
  }

  // Offline GIF89a fallback. A 6×7×6 color cube, ordered dithering and periodic
  // clear codes keep the literal LZW stream at nine bits, even on older WebKit.
  function gifBlock(pixels,width){
    const pattern=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
    const count=pixels.length/4
    const bytes=new Uint8Array(Math.ceil((count+Math.ceil(count/240)+1)*9/8))
    let bits=0,buffer=0,n=0
    function push(code){
      buffer|=code<<bits;bits+=9
      while(bits>=8){bytes[n++]=buffer&255;buffer>>>=8;bits-=8}
    }
    for(let k=0;k<count;k++){
      if(k%240===0)push(256)
      const d=(pattern[((k/width|0)&3)*4+(k&3)]+.5)/16
      const r=(pixels[k*4]*5/255+d)|0
      const g=(pixels[k*4+1]*6/255+d)|0
      const b=(pixels[k*4+2]*5/255+d)|0
      push(r*42+g*6+b)
    }
    push(257);if(bits)bytes[n++]=buffer&255
    const out=new Uint8Array(n+Math.ceil(n/255)+2)
    out[0]=8
    for(let a=0,b=1;a<n;a+=255){
      const len=Math.min(255,n-a)
      out[b++]=len;out.set(bytes.subarray(a,a+len),b);b+=len
    }
    return out
  }
  async function makeGif(id){
    const size=640/Math.max(film.width,film.height)
    const w=Math.round(film.width*size),h=Math.round(film.height*size)
    const temp=canvas(w,h),g=temp.getContext('2d',{willReadFrequently:true})
    const bin=(...bytes)=>new Uint8Array(bytes)
    const wh=bin(w,w>>8,h,h>>8),palette=new Uint8Array(768)
    for(let i=0;i<252;i++){
      palette[3*i]=Math.floor(i/42)*51
      palette[3*i+1]=Math.round((Math.floor(i/6)%7)*255/6)
      palette[3*i+2]=(i%6)*51
    }
    const chunks=['GIF89a',wh,bin(247,0,0),palette,bin(33,255,11),'NETSCAPE2.0',bin(3,1,0,0,0)]
    try{
      for(let i=0;i<frames.length;i++){
        if(!alive(id))throw Error('cancelled')
        busy('Создаём GIF · '+(i+1)+' из '+frames.length)
        await wait(20)
        if(!alive(id))throw Error('cancelled')
        const delay=Math.round((unit+(i===frames.length-1?tail:0))/(10*rate))
        g.drawImage(frames[i],0,0,w,h)
        const bytes=gifBlock(g.getImageData(0,0,w,h).data,w)
        chunks.push(bin(33,249,4,4,delay,delay>>8,0,0,44,0,0,0,0),wh,bin(0),bytes)
      }
      chunks.push(bin(59))
      let src
      if(!navigator.onLine){
        const bytes=new Uint8Array(chunks.reduce((n,part)=>n+part.length,0))
        let offset=0
        for(const part of chunks){
          bytes.set(typeof part==='string'?new TextEncoder().encode(part):part,offset)
          offset+=part.length
        }
        src=dataSource(bytes,'image/gif')
      }
      return {file:new File(chunks,'Hawkins.gif',{type:'image/gif'}),src}
    }finally{release(temp)}
  }
  function canShare(){
    try{return !!(navigator.share&&navigator.canShare?.({files:[output]}))}catch{return false}
  }
  function showExport(file,src){
    clearOutput();editor(false);busy('')
    output=file;outputUrl=src||URL.createObjectURL(output)
    const link=get('download'), format=file.name.split('.').pop().toUpperCase()
    link.href=outputUrl;link.download=file.name;link.textContent='Скачать '+format;link.hidden=false
    const shareable=canShare()
    get('share').hidden=!shareable;link.classList.toggle('dy-primary',!shareable)
    if(file.type==='image/gif'){
      gif.src=outputUrl;gif.hidden=false
      message.textContent=apple?'Зажми GIF, чтобы сохранить в «Фото».':'Сохранить анимацию можно в формате GIF.'
    }else{
      video.hidden=false;video.src=outputUrl
      video.play().catch(()=>{})
      message.textContent=apple&&shareable?'В меню «Поделиться» выбери «Сохранить видео».':'Видео готово · '+format
    }
  }
  get('make').onclick=async()=>{
    if(making||frames.length<2)return
    const id=session
    making=true;play(false)
    get('playback').inert=get('rate').inert=true
    get('make').disabled=true
    message.textContent='Оставь экран открытым до завершения'
    busy('Подготовка…')
    try{
      let file,src
      const type=recorderType()
      if(type){
        try{file=await record(id,type)}catch{}
      }
      if(!alive(id))return
      if(!file)({file,src}=await makeGif(id))
      if(alive(id))showExport(file,src)
    }catch{
      if(alive(id)){busy('');message.textContent='Не удалось сохранить. Попробуй ещё раз.'}
    }finally{
      if(alive(id)){
        making=false
        get('make').disabled=false
        get('playback').inert=get('rate').inert=false
      }
    }
  }
  get('share').onclick=async()=>{
    if(!output)return
    try{await navigator.share({files:[output]})}
    catch(e){if(e.name!=='AbortError')message.textContent='Нажми «Скачать», чтобы сохранить файл.'}
  }
  function back(){
    if(!theatre.hidden){
      home();refresh()
      get('movie').focus({preventScroll:true})
    }else if(!get('confirm').hidden)get('confirm').hidden=true
    else dialog.close()
  }
  get('back').onclick=back
  dialog.oncancel=e=>{e.preventDefault();back()}
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclose=()=>{
    if(dialog.open)return
    home();clearTimeout(warningTimer)
    if(viewUrl){shot.removeAttribute('src');freeUrl(viewUrl);viewUrl=null}
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&!theatre.hidden&&isPlaying)play(false)
  })
  window.latestDiaryPhoto=async()=>{
    if(!dbReady)dbReady=initialize()
    await dbReady
    const latest=[...data.values()].sort((a,b)=>b.time-a.time||b.stage-a.stage)[0]
    return latest?dataSource(new Uint8Array(latest.jpg),'image/jpeg'):null
  }
  window.openFinalPoster=async()=>{
    if(!dbReady)dbReady=initialize()
    await dbReady
    const last=data.get(Math.max(...data.keys()))
    if(!last||window.posterHasPhoto?.())return window.openPoster()
    const url=navigator.onLine?undefined:dataSource(new Uint8Array(last.jpg),'image/jpeg')
    return window.openPosterFromDiary(fileOf(last),url)
  }
  window.openDiary=async c=>{
    index=Number.isInteger(c)&&c>=0&&c<TOTAL?c:0
    if(!dialog.isConnected)document.body.append(dialog)
    if(!theatre.hidden)home()
    if(!dialog.open)dialog.showModal()
    controls()
    if(!dbReady)dbReady=initialize()
    await dbReady
    if(dialog.open)refresh()
  }
})()
