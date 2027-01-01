// The edition follows the device clock. Saving a theme never changes the book or quiz.
;(()=>{
 const body=document.body, desk=$('desk'), home=$('shelf'), chooser=$('printStyle')
 const store='hawkinsEdition1'
 const modes=['auto','day','dusk','night'],names=['Авто','Утро','Сумерки','Ночь']
 const fonts=['yes','pf','sans'], shapes=['ticket','soft','pill']
 const valid=(values,value)=>values.includes(value)?value:values[0]
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const saved=getStore(store,{})
 const prefs={mode:valid(modes,saved.mode),font:valid(fonts,saved.font),shape:shapes.includes(saved.shape)?saved.shape:'auto',motion:saved.motion!==false}
 const clock=document.querySelector('meta[name="theme-color"]')
 const hasPrint=getComputedStyle(body).getPropertyValue('--live-print').trim()==='1'
 const quickMode=hasPrint&&$('timeMode')
 const sky=desk.querySelector('.artSky')
 let update, cover, retry, requestedTone
 function clearCover(){
   clearTimeout(retry)
   if(body.classList.contains('mast-ready'))body.classList.remove('mast-ready')
   if(cover)cover.remove()
   cover=null
 }
 function ensureCover(tone,attempt=0){
   if(!hasPrint||(!attempt&&requestedTone===tone))return
   requestedTone=tone
   clearCover()
   if(tone==='day')return
   // Mount the actual image that loads. No second CSS fetch or URL resolution.
   const artwork=new Image()
   cover=artwork
   artwork.alt=''
   artwork.className='mastPrint'
   artwork.dataset.tone=tone
   artwork.fetchPriority='high'
   artwork.draggable=false
   function fallback(){
     if(artwork!==cover)return
     clearCover()
     if(!attempt)retry=setTimeout(()=>{
       if(requestedTone===tone&&!document.hidden)ensureCover(tone,1)
     },1600)
   }
   artwork.onerror=fallback
   artwork.onload=async()=>{
     if(artwork!==cover)return
     try{if(artwork.decode)await artwork.decode()}catch{return fallback()}
     if(artwork!==cover||tone!==body.dataset.tone)return
     if(!artwork.naturalWidth||!artwork.naturalHeight)return fallback()
     body.classList.add('mast-ready')
   }
   sky.append(artwork)
   artwork.src='assets/edition-episode-'+tone+'.webp'
 }
 function resumeCover(){
   if(!document.hidden&&!cover)requestedTone=null
   apply()
 }
 window.addEventListener('online',resumeCover)
 if(quickMode){
   quickMode.onchange=()=>{prefs.mode=valid(modes,quickMode.value);save()}
   $('daylight').hidden=false
 }
 function apply(){
   const hour=new Date().getHours()
   const actual=prefs.mode==='auto'?(hour<6||hour>=21?'night':hour<17?'day':'dusk'):prefs.mode
   for(const [key,val] of Object.entries({tone:actual,font:prefs.font,shape:prefs.shape==='auto'?(actual==='night'?'pill':'ticket'):prefs.shape})){
     if(body.dataset[key]!==val)body.dataset[key]=val
   }
   ensureCover(actual)
   if(quickMode){
     quickMode.value=prefs.mode
     $('daylightLabel').textContent=names[modes.indexOf(actual)]
   }
   body.classList.toggle('still-edition',reduce.matches||!prefs.motion)
   $('motionOk').checked=reduce.matches?false:prefs.motion
   $('motionOk').disabled=reduce.matches
   $('moveLabel').title=reduce.matches?'Включено уменьшение движения в системе':''
   if(clock)clock.content=body.classList.contains('blue')?'#0a1b29':actual==='day'?'#fff1d7':'#0e161b'
   $('clockLabel').textContent=(prefs.mode==='auto'?'Сейчас · ':'Выбрано · ')+names[modes.indexOf(actual)]
   for(const button of document.querySelectorAll('#editionModes button,#printStyle .samples button')){
     const key=Object.keys(button.dataset)[0]
     button.setAttribute('aria-pressed',button.dataset[key]===(key==='shape'?body.dataset.shape:prefs[key])?'true':'false')
   }
   $('autoShape')?.setAttribute('aria-pressed',prefs.shape==='auto'?'true':'false')
   clearTimeout(update)
   if(prefs.mode==='auto'&&!document.hidden)update=setTimeout(apply,60100-Date.now()%60000)
 }
 function save(){try{localStorage.setItem(store,JSON.stringify(prefs))}catch{}apply()}
 document.querySelectorAll('#editionModes button,#printStyle .samples button').forEach(btn=>btn.onclick=()=>{
   Object.assign(prefs,btn.dataset)
   save()
 })
 $('autoShape')?.addEventListener('click',()=>{prefs.shape='auto';save()})
 $('motionOk').onchange=e=>{prefs.motion=e.target.checked;save()}
 $('styleOpen').onclick=()=>{chooser.showModal();chooser.scrollTop=0}
 $('styleDone').onclick=()=>{chooser.close();home.close()}
 let proof
 $('proofBtn').onclick=()=>{
    clearTimeout(proof);$('proofBtn').textContent='Готово ✓'
    proof=setTimeout(()=>$('proofBtn').textContent='Готово',850)
 }
 document.addEventListener('visibilitychange',resumeCover)
 addEventListener('pageshow',e=>e.persisted?resumeCover():apply())
 addEventListener('focus',apply)
 reduce.addEventListener?.('change',apply)
 // Keep hidden tabs and open overlays from spending energy on the scene.
 function freeze(){
    desk.classList.toggle('paused-art',document.hidden||!!document.querySelector('dialog[open]'))
 }
 const dialogs=new MutationObserver(freeze)
 function followDialogs(){
   document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}))
   freeze()
 }
 new MutationObserver(followDialogs).observe(body,{childList:true})
 document.addEventListener('visibilitychange',freeze)
 followDialogs()
 const title=$('pickTitle'),pick=$('stepPick'),number=$('stepTitle')
 $('stepLine').append($('contextLine'))
 const hide=()=>{title.setAttribute('aria-expanded','false');pick.classList.remove('showSlots')}
 title.onclick=()=>{
   if(pick.hidden){$('wholePage').click();return}
   const open=title.getAttribute('aria-expanded')!=='true'
   title.setAttribute('aria-expanded',String(open))
   pick.classList.toggle('showSlots',open)
 }
 document.addEventListener('click',e=>{if(!title.contains(e.target))hide()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
 const intro=$('playIntro')
 intro.onclick=()=>window.journey.chapter(pages[pos][2],false)
 function stepUpdate(){
   const chapter=pages[pos][2]
   const page=pages[pos][1]
   $('wholePage').dataset.sheet='Стр. '+page
   $('wholePage').setAttribute('aria-label','Вся схема · страница '+page)
   $('locationBtn').dataset.bag=label(chapter)
   title.classList.toggle('multiple',!pick.hidden)
   title.setAttribute('aria-label',number.textContent+(pick.hidden?' · Вся схема':' · Выбрать шаг на странице'))
   $('stepLine').classList.toggle('nameStep',number.textContent.length>11)
   $('stepLine').classList.toggle('merged',chapter===9)
   intro.hidden=!(groups[chapter].ids[0]===pos&&currentSlot()===0)
   if(!intro.hidden)intro.firstChild.nodeValue='Серия '+(chapter+1)+' '
   hide()
 }
 new MutationObserver(stepUpdate).observe(number,{childList:true})
 new MutationObserver(()=>{apply()}).observe(body,{attributes:true,attributeFilter:['class']})
 $('wholePage').firstChild?.nodeType===3&&$('wholePage').firstChild.remove()
 stepUpdate()
 body.classList.add('edition-ready')
 apply()
})()
