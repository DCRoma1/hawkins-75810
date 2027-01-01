/* The editor is lazy and entirely local. No photo, name, or export is persisted. */
(() => {
  'use strict'
  const W=1170, H=2535, half=H/2
  const icons={
    close:'<path d="M5.5 5.5l13 13m0-13l-13 13"/>',
    share:'<path d="M12 14V1.5m-4 4 4-4 4 4M7 8H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-2"/>',
    camera:'<path d="M3.5 6.5h3L8.8 4h6.4l2.3 2.5h3A2.5 2.5 0 0 1 23 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 1 17.5V9a2.5 2.5 0 0 1 2.5-2.5Z"/><circle cx="12" cy="13" r="4.4"/>',
    style:'<circle cx="12" cy="7.5" r="6"/><circle cx="7" cy="15.5" r="6"/><circle cx="17" cy="15.5" r="6"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'
  }
  const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='close'?2.65:1.8)+'" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
  const dialog=document.createElement('dialog')
  dialog.id='myPoster'
  dialog.setAttribute('aria-labelledby','mpTitle')
  dialog.innerHTML=`
    <div class="mp-main">
      <div class="mp-top">
        <button class="mp-icon mp-back" aria-label="Вернуться к сборке">${icon('close')}</button>
        <h2 id="mpTitle">Мой Хоукинс</h2>
        <button class="mp-icon mp-share" aria-label="Поделиться обоями">${icon('share')}</button>
      </div>
      <div class="mp-frame">
        <canvas width="${W}" height="${H}" role="button" tabindex="0" aria-label="Открыть обои целиком"></canvas>
        <div class="mp-tip" hidden role="status"></div>
      </div>
      <div class="mp-tools">
        <button class="mp-photo">${icon('camera')}Заменить фото</button><i></i>
        <button class="mp-style">${icon('style')}Стиль</button>
      </div>
      <button class="mp-save">Сохранить обои</button>
      <div class="mp-info">Фото остаются на iPhone</div>
    </div>
    <div class="mp-shade" hidden>
      <div class="mp-sheet" role="dialog" aria-modal="true" aria-labelledby="mpSub">
        <div class="mp-sheet-head"><h3 id="mpSub"></h3><button class="mp-finish">Готово</button></div>
        <div class="mp-photos" hidden>
          <div class="mp-list"></div>
          <div class="mp-controls"></div>
          <p class="mp-help"></p>
          <button class="mp-primary mp-choose">Выбрать фото</button>
          <input class="mp-picker" type="file" accept="image/*" multiple hidden>
          <div class="mp-error" hidden role="alert"></div>
        </div>
        <div class="mp-styles" hidden>
          <div class="mp-row" role="group" aria-label="Оформление обоев">
            <button style="--chip:#ff5145" aria-pressed="true">Хоукинс</button>
            <button style="--chip:#60bfff" aria-pressed="false">Изнанка</button>
            <button style="--chip:#a0a0a5" aria-pressed="false">Без текста</button>
          </div>
          <label class="mp-label" for="mpName">Имя на постере</label>
          <input id="mpName" class="mp-name" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" value="" placeholder="Введи своё имя">
        </div>
        <div class="mp-result" hidden>
          <img class="mp-preview" alt="Обои «Дом Байерсов»">
          <p>На iPhone зажми изображение и выбери «Сохранить в Фото».</p>
          <a class="mp-primary mp-download" download="my-hawkins.jpg">Скачать обои</a>
        </div>
      </div>
    </div>`
  const get=s=>dialog.querySelector(s)
  const main=get('.mp-main'),shade=get('.mp-shade'),frame=get('.mp-frame')
  const canvas=get('canvas'), ctx=canvas.getContext('2d',{alpha:false})
  const picker=get('.mp-picker'), name=get('.mp-name'), choose=get('.mp-choose'), tip=get('.mp-tip')
  const save=get('.mp-save'), share=get('.mp-share')
  const photos=[], pointers=new Map()
  let cover,style=0,ready=false,loading=false,paintId,exportTimer,revision=0,file,url,uploadIndex=null
  let previousFocus,tipTimeout,gesture,dragged=false,pendingPreview=false
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  if(!apple)get('.mp-info').textContent='Фото остаются на устройстве'

  function note(text,ms=3200){
    clearTimeout(tipTimeout)
    tip.textContent=text;tip.hidden=false
    tipTimeout=setTimeout(()=>tip.hidden=true,ms)
  }
  function sheet(which,title){
    if(shade.hidden)previousFocus=document.activeElement
    get('#mpSub').textContent=title
    for(const n of ['photos','styles','result'])get('.mp-'+n).hidden=n!==which
    shade.hidden=false
    main.inert=true
    get('.mp-sheet').scrollTop=0
    get('.mp-finish').focus({preventScroll:true})
  }
  function dismiss(){
    if(shade.hidden)return
    shade.hidden=true;main.inert=false
    if(dialog.open)previousFocus?.focus({preventScroll:true})
  }
  dialog.addEventListener('cancel',e=>{
    if(!shade.hidden){e.preventDefault();dismiss()}
  })
  dialog.addEventListener('close',()=>{dismiss();pointers.clear();gesture=null;pendingPreview=false})
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  shade.onclick=e=>{if(e.target===shade)dismiss()}
  get('.mp-finish').onclick=dismiss
  get('.mp-back').onclick=()=>dialog.close()
  get('.mp-style').onclick=()=>sheet('styles','Стиль')
  get('.mp-photo').onclick=()=>{photoMenu();sheet('photos','Мои фото')}
  name.oninput=()=>redraw()
  name.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();dismiss()}}
  const modes=[...dialog.querySelectorAll('.mp-row button')]
  modes.forEach((btn,i)=>btn.onclick=()=>{
    style=i
    modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
    name.disabled=i===2
    redraw()
  })

  function loadImage(src){
    return new Promise((resolve,reject)=>{
      const im=new Image()
      im.onload=()=>resolve(im);im.onerror=reject;im.src=src
    })
  }
  async function prepare(){
    loading=true
    const font=document.fonts?.load('900 98px Playfair','ДОМ БАЙЕРСОВ').catch(()=>{})
    for(const path of ['assets/poster-cover.webp','assets/night.png']){
      try{cover=await loadImage(path);break}catch{}
    }
    await font
    ready=true
    redraw()
  }
  // The center of the wallpaper matches the shorter preview. Extra sky and
  // shadow above and below fill the screen without stretching the model.
  function gradient(top,bottom,stops){
    const grad=ctx.createLinearGradient(0,top,0,bottom)
    for(const [at,color] of stops)grad.addColorStop(at,color)
    ctx.fillStyle=grad;ctx.fillRect(0,top,W,bottom-top)
  }
  function background(){
    gradient(0,H,[[0,'#0c050a'],[.33,'#662321'],[.5,'#11131d'],[.85,'#123753'],[1,'#040810']])
    if(!cover)return
    const h=Math.min(H,W*cover.height/cover.width),w=cover.width*h/cover.height
    const y=(H-h)/2
    ctx.drawImage(cover,(W-w)/2,y,w,h)
    if(y>0){
      gradient(0,y+95,[[0,'#080408'],[y/(y+95),'#19090d'],[1,'#19090d00']])
      gradient(H-y-95,H,[[0,'#05101a00'],[95/(y+95),'#05101a'],[1,'#03070b']])
    }
  }

  const brand=document.createElement('canvas')
  brand.width=W;brand.height=490
  let brandKey=''
  function title(){
    const g=brand.getContext('2d')
    const key=style+'-'+ready
    if(key!==brandKey){
      brandKey=key
      g.clearRect(0,0,W,brand.height)
      const ink=style===1?'#83dcff':'#ff5e4d',glow=style===1?'#0079ff':'#ff2414'
      g.shadowColor=glow;g.strokeStyle=ink
      g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineCap='round'
      g.font='900 146px Playfair, Georgia, serif'
      function word(str,y,width){
        const chars=Array.from(str),tracking=-5
        const widths=chars.map(c=>g.measureText(c).width)
        const total=widths.reduce((a,b)=>a+b,0)+(chars.length-1)*tracking
        g.save();g.translate(W/2,y);g.scale(width/total,1)
        let x=-total/2
        for(const [i,ch] of chars.entries()){
          const cx=x+widths[i]/2
          g.lineWidth=5;g.shadowBlur=32;g.strokeText(ch,cx,0)
          g.shadowBlur=10;g.strokeText(ch,cx,0)
          g.shadowBlur=0;g.fillStyle=style===1?'#09253a':'#410f16'
          g.fillText(ch,cx,0)
          g.lineWidth=2.8;g.strokeText(ch,cx,0)
          x+=widths[i]+tracking
        }
        g.restore()
      }
      word('ДОМ',162,340)
      word('БАЙЕРСОВ',342,850)
      g.lineWidth=7
      g.beginPath();g.moveTo(155,119);g.lineTo(388,119);g.moveTo(782,119);g.lineTo(1015,119)
      g.moveTo(165,376);g.lineTo(1005,376)
      g.shadowBlur=32;g.stroke();g.shadowBlur=12;g.stroke()
    }
    ctx.drawImage(brand,0,295)
  }
  function signature(){
    const builder=name.value.trim().replace(/\s+/g,' ').toLocaleUpperCase('ru')
    const chars=Array.from((builder?builder+'   •   ':'')+'2 287 ДЕТАЛЕЙ')
    ctx.save()
    ctx.font='500 30px -apple-system, "Segoe UI", Arial, sans-serif'
    ctx.fillStyle='#fff';ctx.shadowColor='#030911';ctx.shadowBlur=12
    const widths=chars.map(c=>ctx.measureText(c).width)
    const sum=widths.reduce((a,b)=>a+b,0)
    const space=clamp((W*.85-sum)/(chars.length-1),2,15)
    const total=sum+space*(chars.length-1)
    ctx.translate(W/2,H-378)
    ctx.scale(Math.min(1,W*.88/total),1)
    let x=-total/2
    chars.forEach((c,i)=>{ctx.fillText(c,x,0);x+=widths[i]+space})
    ctx.restore()
  }
  function drawPhoto(p,i){
    const height=H/photos.length, top=i*height
    const {width:w,height:h}=p.img
    // Start fitted to width so that landscape shots keep both trees.
    const scale=(W/w)*p.zoom, dw=w*scale, dh=h*scale
    const limitX=Math.max(0,(dw-W)/2),limitY=Math.abs(dh-height)/2
    p.x=clamp(p.x,-limitX,limitX);p.y=clamp(p.y,-limitY,limitY)
    const y=top+height/2+p.y,edge=Math.min(100,dh*.14)
    ctx.save()
    ctx.beginPath();ctx.rect(0,top,W,height);ctx.clip()
    ctx.save();ctx.translate(W/2+p.x,y)
    if(p.flip)ctx.rotate(Math.PI)
    ctx.drawImage(p.img,-dw/2,-dh/2,dw,dh)
    ctx.restore()
    if(dh<height){
      const a=y-dh/2,b=y+dh/2
      if(a>top+1)gradient(top,a+edge,[[0,'#10060c'],[(a-top)/(a+edge-top),'#1e101a'],[1,'#1e101a00']])
      if(b<top+height-1)gradient(b-edge,top+height,[[0,'#05101a00'],[edge/(top+height-b+edge),'#05101a'],[1,'#03070b']])
    }
    ctx.restore()
  }
  function draw(){
    paintId=0
    ctx.imageSmoothingEnabled=true
    if(photos.length){
      ctx.fillStyle='#08080f';ctx.fillRect(0,0,W,H)
      photos.forEach(drawPhoto)
    }else background()
    if(style!==2){
      if(style===1){
        ctx.fillStyle='#0a69c345';ctx.fillRect(0,0,W,H)
      }
      if(photos.length)gradient(0,H,[[0,'#09050bdb'],[.21,style?'#001a35ba':'#31060cba'],[.42,'#00000000'],[.56,'#00000000'],[.85,'#05101ab0'],[1,'#03050ae0']])
      title();signature()
    }
  }
  function redraw(){
    if(!paintId)paintId=requestAnimationFrame(draw)
    clearTimeout(exportTimer)
    const id=++revision
    file=null
    save.disabled=share.disabled=true
    if(!ready)return
    exportTimer=setTimeout(()=>{
      if(paintId){cancelAnimationFrame(paintId);draw()}
      canvas.toBlob(blob=>{
        if(id!==revision)return
        if(!blob){pendingPreview=false;note('Не удалось сохранить. Попробуй другое фото.');return}
        file=new File([blob],'my-hawkins.jpg',{type:'image/jpeg'})
        save.disabled=share.disabled=false
        if(pendingPreview){
          pendingPreview=false
          if(dialog.open&&shade.hidden)preview()
        }
      },'image/jpeg',.96)
    },140)
  }

  function resetCrop(p,index){
    p.x=0;p.zoom=1
    // Bring the bases of two independent photos together at the seam.
    const gap=Math.max(0,(half-W*p.img.height/p.img.width)/2)
    p.y=photos.length===2?(index?-gap:gap):0
  }
  function removePhoto(p){
    p.img.width=p.img.height=1
  }
  function resetAll(){
    photos.forEach(resetCrop)
    frame.classList.toggle('mp-custom',photos.length>0)
    redraw()
  }
  async function readPhoto(selected,dataURI){
    const src=dataURI||(navigator.onLine?URL.createObjectURL(selected):await new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=()=>reject(reader.error)
      reader.readAsDataURL(selected)
    }))
    try{
      const im=await loadImage(src)
      const ratio=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight))
      const img=document.createElement('canvas')
      img.width=Math.max(1,Math.round(im.naturalWidth*ratio))
      img.height=Math.max(1,Math.round(im.naturalHeight*ratio))
      img.getContext('2d').drawImage(im,0,0,img.width,img.height)
      im.src=''
      const thumb=document.createElement('canvas')
      thumb.width=thumb.height=96
      const d=Math.min(img.width,img.height)
      thumb.getContext('2d').drawImage(img,(img.width-d)/2,(img.height-d)/2,d,d,0,0,96,96)
      return {img,thumb:thumb.toDataURL('image/jpeg',.8),flip:false}
    }finally{if(src.startsWith('blob:'))URL.revokeObjectURL(src)}
  }
  function pick(index){
    uploadIndex=index;picker.value='';picker.multiple=index===null
    picker.click()
  }
  function btn(text,fn){
    const button=document.createElement('button')
    button.textContent=text;button.onclick=fn
    return button
  }
  function photoMenu(){
    uploadIndex=null
    const list=get('.mp-list'),controls=get('.mp-controls')
    list.replaceChildren();controls.replaceChildren()
    get('.mp-error').hidden=true
    photos.forEach((p,i)=>{
      const row=document.createElement('div'),img=new Image(),label=document.createElement('b')
      img.src=p.thumb;img.alt=''
      label.textContent=photos.length===1?'Моя сборка':i?'Изнанка':'Хоукинс'
      row.className='mp-chosen'
      const trash=btn('',()=>{
        photos.splice(i,1);removePhoto(p)
        if(photos.length)photos[0].flip=false
        resetAll();photoMenu()
      })
      trash.innerHTML=icon('trash')
      trash.setAttribute('aria-label','Удалить фото «'+label.textContent+'»')
      row.append(img,label,btn('Заменить',()=>pick(i)),trash)
      list.append(row)
    })
    if(photos.length){
      controls.append(btn('Сбросить кадр',()=>{resetAll();dismiss()}))
      if(photos.length===2){
        controls.append(btn('Поменять местами',()=>{
          photos.reverse()
          for(const p of photos)p.flip=!p.flip
          resetAll();photoMenu()
        }))
        controls.append(btn('Перевернуть нижнее',()=>{photos[1].flip=!photos[1].flip;redraw();dismiss()}))
      }
      controls.append(btn('Вернуть обложку',()=>{
        photos.splice(0).forEach(removePhoto);resetAll();dismiss()
      }))
    }
    get('.mp-help').textContent=photos.length?'Двигай фото пальцем. Разведи два пальца, чтобы приблизить.':'Выбери один снимок всей сборки или два по порядку — сначала Хоукинс, потом Изнанку.'
    choose.textContent=photos.length===1?'Добавить Изнанку':photos.length?'Выбрать новые фото':'Выбрать 1 или 2 фото'
    choose.onclick=()=>pick(photos.length===1?1:null)
  }
  let importing=false
  picker.onchange=async()=>{
    const files=Array.from(picker.files)
    if(importing||!files.length)return
    const error=get('.mp-error'),created=[],target=uploadIndex
    error.hidden=true
    if(files.length>2){error.textContent='Выбери не больше двух фотографий.';error.hidden=false;return}
    importing=true
    get('.mp-photos').inert=true
    choose.textContent='Готовим фото…'
    try{
      for(const f of files)created.push(await readPhoto(f))
      if(target===null){
        photos.splice(0).forEach(removePhoto)
        photos.push(...created)
        if(photos[1])photos[1].flip=true
        resetAll()
      }else{
        const old=photos[target]
        created[0].flip=old?.flip??target===1
        photos[target]=created[0]
        if(old){removePhoto(old);resetCrop(created[0],target);redraw()}
        else resetAll()
      }
      if(!shade.hidden&&!get('.mp-photos').hidden)dismiss()
      note('Двигай фото и меняй масштаб двумя пальцами')
    }catch{
      created.forEach(removePhoto)
      photoMenu()
      error.textContent='Не удалось открыть фото. Попробуй JPEG или PNG.'
      error.hidden=false
    }finally{
      picker.value='';importing=false;get('.mp-photos').inert=false
    }
  }
  function point(e){
    const r=canvas.getBoundingClientRect(),scale=Math.max(r.width/W,r.height/H)
    return {x:(e.clientX-r.left-r.width/2)/scale+W/2,y:(e.clientY-r.top-r.height/2)/scale+half}
  }
  function center(){
    const [a,b]=pointers.values()
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}:{...a,d:1}
  }
  function begin(index){
    const p=photos[index]
    gesture={index,from:center(),x:p?.x,y:p?.y,zoom:p?.zoom}
  }
  function move(anchor,now,zoom){
    const p=photos[anchor.index],y=H*(anchor.index+.5)/photos.length
    p.zoom=clamp(zoom,1,5)
    const factor=p.zoom/anchor.zoom
    p.x=now.x-W/2-(anchor.from.x-W/2-anchor.x)*factor
    p.y=now.y-y-(anchor.from.y-y-anchor.y)*factor
    redraw()
  }
  canvas.onpointerdown=e=>{
    if(pointers.size>=2||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    const pos=point(e)
    pointers.set(e.pointerId,pos)
    dragged=pointers.size>1
    begin(pointers.size>1?gesture.index:photos.length>1&&pos.y>=half?1:0)
  }
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId)||!gesture)return
    pointers.set(e.pointerId,point(e))
    const now=center(),{from}=gesture
    if(!dragged&&Math.hypot(now.x-from.x,now.y-from.y)<13)return
    dragged=true;tip.hidden=true
    if(photos.length)move(gesture,now,gesture.zoom*now.d/from.d)
  }
  function release(e){
    if(!pointers.delete(e.pointerId))return
    if(pointers.size){begin(gesture.index);return}
    gesture=null
    if(!dragged&&e.type==='pointerup')preview()
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
  canvas.onwheel=e=>{
    if(!photos.length)return
    e.preventDefault()
    const from=point(e),index=photos.length===2&&from.y>=half?1:0
    const {x,y,zoom}=photos[index]
    move({from,x,y,index,zoom},from,zoom*Math.exp(-e.deltaY/480))
  }
  canvas.onkeydown=e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();preview()}
  }
  function setLink(){
    if(url)URL.revokeObjectURL(url)
    url=URL.createObjectURL(file)
    get('.mp-download').href=url
    return url
  }
  function preview(){
    if(!file){pendingPreview=true;note('Готовим обои…',900);return}
    get('.mp-preview').src=setLink()
    get('.mp-result p').textContent=apple?'Зажми изображение и выбери «Сохранить в Фото».':'1170 × 2535 · JPEG'
    sheet('result','Обои для iPhone')
  }
  async function send(native){
    if(!file)return
    if(native){
      const data={files:[file]}
      try{
        if(navigator.share&&navigator.canShare?.(data)){
          await navigator.share(data)
          return
        }
      }catch(e){if(e.name==='AbortError')return}
      preview()
    }else{
      setLink()
      get('.mp-download').click()
    }
  }
  share.onclick=()=>send(true)
  save.onclick=()=>send(apple)

  window.posterHasPhoto=()=>photos.length>0
  window.openPosterFromDiary=async (file,dataURI)=>{
    const photo=await readPhoto(file,dataURI)
    photos.splice(0).forEach(removePhoto)
    photos.push(photo)
    resetAll()
    window.openPoster()
  }
  window.openPoster=()=>{
    if(!dialog.isConnected)document.body.append(dialog)
    if(!dialog.open)dialog.showModal()
    if(!loading){redraw();prepare()}
  }
})()
