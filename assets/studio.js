// Shared instrument markings and navigation. The DOM owns all touch targets.
;(()=>{
 function shortcut(){
   if(location.hash!=='#games'||document.querySelector('dialog[open],#quiz[open]'))return
   history.replaceState(history.state,'',location.pathname+location.search)
   window.journey.hubGames()
 }
 window.addEventListener('DOMContentLoaded',shortcut)
 window.addEventListener('hashchange',shortcut)
 const paths={
   left:'M19 12H5m6.5-7L4.5 12l7 7', right:'M5 12h14m-6.5-7 7 7-7 7',
   close:'m6 6 12 12M18 6 6 18',
   rewind:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l3 2',
   diary:'M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
   open:'M5 19 19 5M6 5h13v13', steps:'M9 6h12M9 12h12M9 18h12M3 6h.1M3 12h.1M3 18h.1',
   play:'M6 4 19 12 6 20Z', next:'m9 5 7 7-7 7'
 }
 function decorate(target,name,label){
   if(typeof target==='string')target=$(target)
   if(!target)return
   if(label)target.setAttribute('aria-label',label)
   target.innerHTML=glyph(paths[name],name==='play')
 }
 for(const id of ['prev','pageLeft'])decorate(id,'left')
 for(const id of ['next','pageRight'])decorate(id,'right')
 decorate('qclose','close','К сборке')
 document.querySelectorAll('button[data-dismiss],button[onclick]').forEach(b=>{
   if(/^Закрыть$|^×$|^К шагу ×$/.test(b.textContent.trim())){
     b.classList.add('studioClose')
     decorate(b,'close',b.getAttribute('aria-label')||'Закрыть')
   }
 })
 for(const [id,name] of [['photoDiary','diary'],['lookBack','rewind'],['adventures','open']]){
   $(id).insertAdjacentHTML(id==='adventures'?'beforeend':'afterbegin',glyph(paths[name]))
 }
 $('clips').innerHTML=glyph(paths.play,true)+'Сцены'
 $('map').innerHTML=glyph(paths.steps)+'Этапы'
 $('carryOpen').querySelector('span').innerHTML=glyph(paths.next)
 document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('useKeyboard')})
 document.addEventListener('pointerdown',()=>document.body.classList.remove('useKeyboard'),{passive:true})
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let last
 const title=$('stepTitle')
 new MutationObserver(()=>{
   const value=$('locationBtn').textContent+title.textContent+currentSlot()
   if(value===last)return
   last=value
   if(reduced.matches||!title.animate||$('reader').open)return
   title.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:175,easing:'ease-out'})
 }).observe(title,{childList:true})
 const labels=document.querySelectorAll('#desk #lamps button')
 labels.forEach((b,i)=>b.style.setProperty('--angle',(i%2?-1:1)*(6+i%3*3)+'deg'))
})()
