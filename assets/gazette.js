// The paper and its PNG share a single typesetting surface. No network export,
// no entry in the progress transfer, and no edits to the original diary photo.
;(()=>{
  'use strict'
  const W=1600,H=2000, ink='#1d1814', red='#ad2418', paper='#f9ecd2'
  const serif='Yeseva, Georgia, serif', sans='Manrope, Arial, sans-serif'
  const icons={
    close:'M6 6l12 12M6 18 18 6',
    share:'M12 14V2m-4 4 4-4 4 4M7 9H4v13h16V9h-3',
    save:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
    photo:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8a1 1 0 110 .01',
    type:'M3 8V4h18v4M12 4v16m-4 0h8',
    enlarge:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'
  }
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
  const dialog=document.createElement('dialog')
  dialog.id='gazette'
  dialog.setAttribute('aria-labelledby','gzTitle')
  dialog.innerHTML=[
    '<div class="gz-top"><button class="gz-close" aria-label="Закрыть газету" autofocus>'+icon('close')+'</button>',
    '<h2 id="gzTitle">Моя газета</h2><button class="gz-enlarge" aria-label="Увеличить газету">'+icon('enlarge')+'</button></div>',
    '<div class="gz-main"><div class="gz-frame"><button class="gz-preview"><canvas width="1" height="1"></canvas></button></div>',
    '<div class="gz-tools">',
    '<div class="gz-edit"><button class="gz-type" aria-expanded="false" aria-controls="gzText">'+icon('type')+'Заголовок</button><button class="gz-photo" aria-expanded="false" aria-controls="gzPhoto">'+icon('photo')+'Фото</button></div>',
    '<div id="gzText" class="gz-panel" hidden>',
    '<label>Имя<input class="gz-name" maxlength="24" value="Рома" placeholder="Рома" autocomplete="off" enterkeyhint="next"></label>',
    '<label>Свой заголовок<input class="gz-headline" maxlength="58" autocomplete="off" enterkeyhint="done"></label>',
    '<div class="gz-row"><button class="gz-reset">Сбросить</button><button class="gz-ok">Готово</button></div></div>',
    '<div id="gzPhoto" class="gz-panel" hidden>',
    '<div class="gz-row"><button class="gz-house">Рисунок</button><button class="gz-diary">Дневник</button><button class="gz-file">Выбрать…</button></div>',
    '<input class="gz-input" type="file" accept="image/*" hidden>',
    '<label class="gz-crop" hidden>Сдвинуть фото<input type="range" min="0" max="100" value="50"></label>',
    '<button class="gz-ok">Готово</button></div>',
    '<div class="gz-export"><button class="gz-save">'+icon('save')+'Скачать PNG</button>',
    '<button class="gz-share">'+icon('share')+'Поделиться</button></div>',
    '<div class="gz-note" role="status"></div></div></div>',
    '<div class="gz-view" hidden><div class="gz-scroll"><img width="'+W+'" height="'+H+'" alt="Первая полоса"></div>',
    '<div class="gz-tip">Удерживай газету, чтобы сохранить в «Фото»</div></div>'
  ].join('')
  const q=s=>dialog.querySelector(s), canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{alpha:false})
  canvas.height=H
  const miniature=q('canvas'), wide=matchMedia('(min-width:840px) and (min-height:675px)')
  const title=q('#gzTitle'), name=q('.gz-name'), headline=q('.gz-headline'), preview=q('.gz-preview')
  const save=q('.gz-save'), share=q('.gz-share'), zoom=q('.gz-enlarge'), close=q('.gz-close')
  const fileInput=q('.gz-input'), diary=q('.gz-diary'), crop=q('.gz-crop'), position=q('.gz-crop input')
  const view=q('.gz-view'), large=q('.gz-view img'), main=q('.gz-main')
  const draft=['','']
  let issue, photo, source, file, last, texture, timer, loading=false, imageJob=0, revision=0, session=0

  function snapshot(){
    const partial=getStore('hawkinsSteps2',{}).partial||{}
    let steps=0,total=0
    pages.forEach(([book,page],i)=>{
      const rows=buildSheets[book+'-'+page]
      total+=rows.length
      steps+=checked.has(i)?rows.length:rows.filter((_,j)=>Array.isArray(partial[i])&&partial[i].includes(j)).length
    })
    return {final:checked.size===pages.length,steps,total,
      stages:groups.filter(g=>g.ids.every(i=>checked.has(i))).length,
      correct:score(),answered:played(),date:new Date().toLocaleDateString('ru-RU')}
  }
  function note(text){
    q('.gz-note').textContent=text||'Имя и фото остаются на устройстве'
  }
  function rule(x,y,w,h=2,color=ink){
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  function type(size,family=serif){
    ctx.font=(family===sans?'700 ':'400 ')+size+'px '+family
  }
  // Center on the printed area of a line, not the font's invisible line box.
  function line(text,y,sz,w,{x=800,align='center',color=ink,font=serif}={}){
    type(sz,font)
    const m=ctx.measureText(text)
    if(m.width>w)type(Math.floor(sz*w/m.width),font)
    const box=ctx.measureText(text)
    ctx.fillStyle=color
    ctx.textAlign=align
    ctx.fillText(text,x,y+(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2,w)
  }
  function star(x,y){
    ctx.fillStyle=red
    ctx.beginPath()
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, r=i%2?15:35
      ctx.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r)
    }
    ctx.fill()
  }
  function header(text){
    type(94)
    if(ctx.measureText(text).width<1460)return line(text,511,156,1460)
    // Choose the most even two-line break, including a fallback for a long name.
    const chars=Array.from(text)
    const breaks=chars.map((c,i)=>c===' '?i:0).filter(Boolean)
    const choices=breaks.length?breaks:[Math.ceil(chars.length/2)]
    let fit=Infinity, lines
    for(const i of choices){
      const pair=[chars.slice(0,i).join(''),chars.slice(i).join('').trim()]
      const width=Math.max(...pair.map(s=>ctx.measureText(s).width))
      if(width<fit){fit=width;lines=pair}
    }
    const size=Math.min(99,Math.floor(94*1460/fit))
    lines.forEach((s,i)=>line(s,511+(i-.5)*size*1.04,size,1460))
  }
  function photograph(){
    const x=64,y=686,w=1472,h=736
    ctx.imageSmoothingQuality='high'
    if(source==='house'){
      const half=photo.naturalHeight/2
      ctx.drawImage(photo,0,issue.final?half:0,photo.naturalWidth,half,x,y,w,h)
    }else{
      const pw=photo.naturalWidth,ph=photo.naturalHeight
      const scale=Math.max(w/pw,h/ph), t=+position.value/100
      ctx.drawImage(photo,(pw-w/scale)*t,(ph-h/scale)*t,w/scale,h/scale,x,y,w,h)
    }
    ctx.strokeStyle=ink
    ctx.lineWidth=4
    ctx.strokeRect(x+2,y+2,w-4,h-4)
  }
  function grain(){
    if(!texture){
      const tile=document.createElement('canvas')
      tile.width=tile.height=384
      const c=tile.getContext('2d'),pix=c.createImageData(384,384)
      let seed=1983
      for(let i=0;i<pix.data.length;i+=4){
        seed=seed*16807%2147483647
        pix.data[i]=pix.data[i+1]=pix.data[i+2]=seed%2?255:0
        pix.data[i+3]=seed%19
      }
      c.putImageData(pix,0,0)
      texture=ctx.createPattern(tile,'repeat')
    }
    rule(0,0,W,H,texture)
  }
  function draw(){
    const {final,steps,total,stages,correct,answered,date}=issue
    const author=name.value.trim()||'Рома'
    headline.placeholder=author+(final?' спас Хоукинс':' строит Хоукинс')
    const text=headline.value.trim()||headline.placeholder
    // Printed step numbers restart. Count the actual diagrams, even on a partly finished page.
    const description=text+'. '+(steps?'Готово схем '+steps+' из '+total+', этапов '+stages+' из '+groups.length+'. ':total+' схем, '+groups.length+' этапов. ')+
      (answered?'Верных ответов '+correct+' из '+answered+'.':'В викторине '+bank.length+' вопросов.')
    preview.setAttribute('aria-label',description+' Увеличить газету')
    large.alt=description
    rule(0,0,W,H,paper)
    rule(64,48,1472,8);rule(64,65,1472)
    line('The Hawkins Post',161,156,1260)
    star(120,162);star(1480,162)
    rule(64,250,1472,4);rule(64,323,1472,4)
    line('№ 75810',287,42,245,{x:68,align:'left',font:sans})
    line('ХОУКИНС    •    6 НОЯБРЯ 1983',287,42,890,{font:sans})
    line('25 ЦЕНТОВ',287,42,245,{x:1532,align:'right',font:sans})
    rule(64,386,416,3,red);rule(1120,386,416,3,red)
    line(final?'ЭКСТРЕННЫЙ ВЫПУСК':'ВЕЧЕРНИЙ ВЫПУСК',386,46,580,{color:red,font:sans})
    header(text)
    line(final?'Два мира соединились под крышей дома Байерсов':'У дома Байерсов появится двойник',632,49,1460)
    photograph()
    const caption=source==='house'?'Дом Байерсов, Индиана':source==='diary'?'Фото из дневника сборки':'Фото из личного архива'
    line(caption,1472,45,728,{x:64,align:'left',font:sans})
    line('Сборка  /  '+author,1472,45,690,{x:1536,align:'right',font:sans})
    rule(64,1522,1472,5)
    const columns=[
      steps?['СХЕМЫ',steps,total]:['СХЕМ',total],
      steps?['ЭТАПЫ',stages,groups.length]:['ЭТАПОВ',groups.length],
      answered?['ВЕРНЫЕ ОТВЕТЫ',correct,answered]:['ВОПРОСОВ',bank.length]
    ]
    columns.forEach(([label,value,max],i)=>{
      const x=308+i*492
      if(i)rule(x-246,1560,2,211)
      line(max?value+' / '+max:String(value),1631,108,443,{x,color:red})
      line(label,1737,46,448,{x,font:sans})
    })
    rule(64,1810,1472,3);rule(64,1822,1472,7)
    line('ТИРАЖ  •  1 ЭКЗ.',1894,41,435,{x:64,align:'left',font:sans})
    line('Дом Байерсов',1893,54,520,{color:red})
    line('ВЫПУСК  •  '+date,1894,41,450,{x:1536,align:'right',font:sans})
    grain()
  }
  // Avoid browser bilinear scaling of very fine serifs at small display sizes.
  function proof(){
    if(!dialog.open||!photo||main.hidden)return
    const width=Math.min(W,Math.round(preview.clientWidth*devicePixelRatio))
    if(!width)return
    miniature.width=width
    miniature.height=Math.round(width*H/W)
    const c=miniature.getContext('2d',{alpha:false})
    c.imageSmoothingQuality='high'
    c.drawImage(canvas,0,0,miniature.width,miniature.height)
  }
  new ResizeObserver(proof).observe(preview)
  function pending(){
    clearTimeout(timer)
    revision++
    file=null
    save.disabled=share.disabled=zoom.disabled=preview.disabled=true
  }
  // Prepare the File before the tap. Web Share on iOS requires user activation.
  function render(wait=0){
    if(loading||!photo||!dialog.open)return
    pending()
    draw()
    proof()
    const r=revision
    timer=setTimeout(()=>canvas.toBlob(blob=>{
      if(revision!==r||!dialog.open)return
      zoom.disabled=preview.disabled=false
      if(!blob){note('Открой газету и удерживай изображение для сохранения.');return}
      file=new File([blob],'Hawkins-Post-'+(issue.final?'Final':'Edition')+'.png',{type:'image/png'})
      save.disabled=share.disabled=false
      share.hidden=!canShare()
    },'image/png'),wait)
  }
  function canShare(){
    try{return !!(file&&navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]})))}
    catch{return false}
  }
  function read(blob){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=reader.onabort=reject
      reader.readAsDataURL(blob)
    })
  }
  function load(url){
    return new Promise((resolve,reject)=>{
      const image=new Image()
      image.onload=()=>resolve(image)
      image.onerror=reject
      image.src=url
    })
  }
  async function select(kind,blob){
    const job=++imageJob
    loading=true
    pending()
    note('Готовим выпуск…')
    try{
      if(kind==='file'&&(blob.type==='image/svg+xml'||/\.svgz?$/i.test(blob.name)))throw Error()
      const image=await load(kind==='file'?await read(blob):blob||'assets/edition-house.webp')
      if(job!==imageJob||!dialog.open)return
      photo=image
      source=kind
      position.value=50
      crop.hidden=source==='house'
      for(const id of ['house','diary','file'])q('.gz-'+id).setAttribute('aria-pressed',String(source===id))
      note()
    }catch{
      if(job!==imageJob||!dialog.open)return
      if(!photo&&blob)return select('house')
      if(!photo){
        loading=false
        note('Не удалось открыть рисунок. Выбери фото на устройстве.')
        return
      }
      note('Фото не открылось. Попробуй выбрать JPEG или PNG.')
    }
    loading=false
    render()
  }
  function panel(which){
    if(wide.matches)which=null
    for(const [id,key] of [['type','Text'],['photo','Photo']]){
      q('.gz-'+id).setAttribute('aria-expanded',String(which===id))
      q('#gz'+key).hidden=!wide.matches&&which!==id
    }
    dialog.classList.toggle('gz-editing',!!which)
  }
  wide.addEventListener('change',()=>panel())
  function edit(){
    draft[+issue.final]=headline.value
    render(220)
  }
  name.oninput=headline.oninput=edit
  name.onkeydown=e=>{if(e.key==='Enter')headline.focus()}
  headline.onkeydown=e=>{if(e.key==='Enter'){headline.blur();panel()}}
  q('.gz-reset').onclick=()=>{headline.value='';name.value='Рома';edit()}
  q('.gz-type').onclick=()=>panel(q('#gzText').hidden?'type':null)
  q('.gz-photo').onclick=()=>panel(q('#gzPhoto').hidden?'photo':null)
  dialog.querySelectorAll('.gz-ok').forEach(button=>button.onclick=()=>{
    panel()
    dialog.scrollTop=0
  })
  q('.gz-house').onclick=()=>select('house')
  diary.onclick=()=>{if(last)select('diary',last)}
  q('.gz-file').onclick=()=>fileInput.click()
  fileInput.onchange=()=>{
    const selected=fileInput.files[0]
    fileInput.value=''
    if(selected)select('file',selected)
  }
  position.oninput=()=>render(180)
  async function enlarge(e){
    const r=revision
    const rect=preview.getBoundingClientRect()
    const onPaper=e?.currentTarget===preview&&e.detail
    const x=onPaper?(e.clientX-rect.left)/rect.width:.5
    const y=onPaper?(e.clientY-rect.top)/rect.height:0
    const url=file?await read(file).catch(()=>canvas.toDataURL('image/png')):canvas.toDataURL('image/png')
    if(r!==revision||!dialog.open)return
    large.src=url
    zoom.hidden=main.hidden=true
    view.hidden=false
    close.setAttribute('aria-label','К редактору')
    title.textContent='Первая полоса'
    const scroller=q('.gz-scroll')
    scroller.scrollTo(x*scroller.scrollWidth-scroller.clientWidth/2,y*scroller.scrollHeight-scroller.clientHeight/2)
    close.focus({preventScroll:true})
  }
  zoom.onclick=preview.onclick=enlarge
  large.onclick=normal
  function normal(){
    main.hidden=zoom.hidden=false
    view.hidden=true
    large.removeAttribute('src')
    close.setAttribute('aria-label','Закрыть газету')
    title.textContent=issue.final?'Спецвыпуск':'Пробный выпуск'
  }
  function back(){
    if(!view.hidden)return normal()
    if(dialog.classList.contains('gz-editing'))return panel()
    dialog.close()
  }
  close.onclick=()=>view.hidden?dialog.close():normal()
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.oncancel=e=>{e.preventDefault();back()}
  dialog.onclose=()=>{
    if(dialog.open)return
    session++;imageJob++;pending()
    photo=last=null
    canvas.width=miniature.width=1
    large.removeAttribute('src')
  }
  share.onclick=async()=>{
    if(!canShare())return enlarge()
    const r=revision
    try{await navigator.share({files:[file]})}
    catch(e){if(r===revision&&e.name!=='AbortError')enlarge()}
  }
  save.onclick=()=>{
    if(!file)return
    const a=document.createElement('a')
    if(!('download' in a))return enlarge()
    const url=navigator.onLine?URL.createObjectURL(file):canvas.toDataURL('image/png')
    a.href=url;a.download=file.name;a.hidden=true
    dialog.append(a);a.click();a.remove()
    if(url.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),60000)
    note('Для «Фото» увеличь газету и удерживай изображение')
  }
  window.openGazette=async()=>{
    if(dialog.open)return
    const current=++session
    document.getElementById('shelf')?.close()
    if(!dialog.isConnected)document.body.append(dialog)
    issue=snapshot()
    headline.value=draft[+issue.final]
    canvas.width=W
    pending();panel();normal()
    photo=last=null
    loading=false
    diary.disabled=true
    crop.hidden=true
    note('Готовим выпуск…')
    dialog.showModal()
    dialog.scrollTop=0
    const job=++imageJob
    const [,recent]=await Promise.all([
      Promise.allSettled([document.fonts.load('400 96px Yeseva','Дом Байерсов'),document.fonts.load('700 38px Manrope','ХОУКИНС')]),
      window.latestDiaryPhoto?.().catch(()=>null)
    ])
    if(session!==current||!dialog.open)return
    last=recent
    diary.disabled=!last
    diary.hidden=!last
    if(job===imageJob)await select(last?'diary':'house',last)
  }
  const launch=document.getElementById('gazetteOpen')
  if(launch)launch.onclick=window.openGazette
})()
