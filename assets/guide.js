// A saved page is complete when each of its individual panels is marked.
;(function(){
 const shelf=$('shelf'),reader=$('reader'),paper=$('paper'),tray=$('partTray')
 const current=()=>buildSheets[pages[pos][0]+'-'+pages[pos][1]]
 const savedSteps=getStore('hawkinsSteps2',{})
 const partial=savedSteps.partial||{}
 let lastIndex=savedSteps.page, slot=Number(savedSteps.slot)||0
 const isDone=i=>checked.has(pos)||!!partial[pos]?.includes(i)
 function stash(){
   remember('hawkinsSteps2',{page:pos,slot,partial})
 }
 const clearZoom=()=>{x=y=0;z=1;drag=null;pinch=0;touches.clear()}
 window.resumeTransferredProgress=()=>{
   const book=getStore('hawkins75810_v1',{})
   const panels=getStore('hawkinsSteps2',{})
   checked.clear()
   book.done.forEach(i=>checked.add(i))
   for(const key of Object.keys(partial))delete partial[key]
   Object.assign(partial,panels.partial)
   lastIndex=book.pos
   slot=panels.slot
   Object.assign(results,getStore('hawkinsQuiz1',{}))
   Object.assign(pace,getStore('hawkinsFlow1',{}))
   automatic=getStore('hawkinsPrompts',true)
   window.journey?.refresh()
   quizBadge()
   clearZoom()
   go(book.pos)
 }
 window.currentSlot=()=>slot
 function visit(i){
   hideMessage()
   slot=clamp(i,0,current().length-1)
   clearZoom();renderStep()
 }
 function choosePanel(i){
   const from=slot
   visit(i)
   if(i>from&&!reader.open)advanceQuiz(pos,from)
 }
 window.jumpToPanel=(p,k)=>{go(p);visit(k)}
 window.navigateStep=function(dir){
   if(reader.open){if(pages[pos+dir])go(pos+dir);return}
   if(current()[slot+dir]){choosePanel(slot+dir);return}
   if(!pages[pos+dir])return
   const from=pos,oldSlot=slot
   go(pos+dir)
   visit(dir<0?current().length-1:0)
   if(dir>0)advanceQuiz(from,oldSlot)
 }
 window.handlePart=function(){
   const rows=current()
   if(rows.length<2)return false
   if(checked.has(pos)){
     checked.delete(pos)
     partial[pos]=rows.map((r,i)=>i).filter(i=>i!==slot)
     go(pos);return true
   }
   const done=partial[pos]??=[]
   if(done.includes(slot)){
     done.splice(done.indexOf(slot),1);renderStep();return true
   }
   done.push(slot)
   if(rows.every((r,i)=>done.includes(i))){
      delete partial[pos];stash();return false
   }
   cue(clickFx)
   const next=rows.findIndex((r,i)=>i>slot&&!done.includes(i))
   const from=pos,oldSlot=slot
   if(next<0&&pages[pos+1])go(pos+1)
   else visit(next<0?rows.findIndex((r,i)=>!done.includes(i)):next)
   advanceQuiz(from,oldSlot)
   return true
 }
 const base=[0,0,1,1]
 function region(){
   return reader.open?base:current()[slot][1]||base
 }
 window.fitStep=function(){
   if(!pic.naturalWidth||!stage.clientHeight)return
   const [l,t,cw,ch]=region()
   const w=stage.clientWidth,h=stage.clientHeight
   const pad=reader.open?0:Math.min(13,Math.round(w*.032),h*.038)
   const s=Math.min((w-pad*2)/(pic.naturalWidth*cw),(h-pad*2)/(pic.naturalHeight*ch))
   const a=pic.naturalWidth*s,b=pic.naturalHeight*s
   const dx=Math.max(0,(a*cw*z-w)/2),dy=Math.max(0,(b*ch*z-h)/2)
   x=clamp(x,-dx,dx);y=clamp(y,-dy,dy)
   Object.assign(paper.style,{width:a+'px',height:b+'px',left:w/2+x-a*z*(l+cw/2)+'px',top:h/2+y-b*z*(t+ch/2)+'px',
     clipPath:'inset('+[t,Math.max(0,1-l-cw),Math.max(0,1-t-ch),l].map(n=>n*100+'%').join(' ')+')',transform:'scale('+z+')'})
   stage.style.cursor=z>1?'grab':'zoom-in'
   $('scale').textContent=Math.round(z*100)+'%'
   $('minus').disabled=z<=1;$('plus').disabled=z>=4
 }
 function pieceBox(bounds){
   const crop=frame(bounds,'inventory')
   const img=layer(pages[pos][0]+'-'+pages[pos][1],bounds)
   crop.append(img)
   crop.style.setProperty('--ratio',1900*bounds[2]/(1352*bounds[3]))
   return crop
 }
 function instructions(){
   const page=pages[pos],k=page[0]+'-'+page[1]
   if(k==='1-25')return slot?'Велосипед':'Хоппер'
   return current()[slot][0]?'Шаг '+current()[slot][0]:groups[page[2]].name
 }
 function redraw(){
   for(const node of paper.querySelectorAll('i'))node.remove()
   if(!reader.open)for(const [l,t,w,h] of current()[slot][5]){
     const m=el('i')
     Object.assign(m.style,{left:l*100+'%',top:t*100+'%',width:w*100+'%',height:h*100+'%'})
     paper.append(m)
   }
   fitStep()
 }
 window.renderStep=function(){
   const rows=current(),[b,n,c]=pages[pos]
   if(lastIndex!==pos){
     const next=rows.findIndex((v,i)=>!isDone(i))
     slot=next<0?0:next
     lastIndex=pos
   }
   slot=clamp(slot,0,rows.length-1)
   const [num,reg,parts,count,caption]=rows[slot]
   const title=instructions()
   $('stepTitle').textContent=title
   $('locationBtn').textContent=label(c)+'  ·  Стр. '+n
   $('locationBtn').setAttribute('aria-label','Этапы сборки, '+label(c)+', книга '+b+', страница '+n)
   $('noteLabel').textContent=title
   $('readLabel').textContent='Книга '+b+' · Стр. '+n
   $('pageLeft').disabled=!pos;$('pageRight').disabled=pos===pages.length-1
   const pick=$('stepPick')
   pick.replaceChildren()
   pick.hidden=rows.length<2
   pick.classList.toggle('many',rows.length>3)
   if(rows.length>1)rows.forEach(([number],i)=>{
     const btn=action(String(number||i+1),'',()=>choosePanel(i))
     btn.setAttribute('aria-pressed',String(i===slot))
     btn.classList.toggle('marked',isDone(i))
     btn.setAttribute('aria-label',(number?'Шаг '+number:'Часть '+(i+1))+(isDone(i)?', готово':''))
     pick.append(btn)
   })
   const tip=caption||$('tip').textContent
   signalLabel()
   showClue(slot)
   const special=atStep(pos,slot)
   const note=window.journey?.render(pos,slot)
   if(note){
     $('clue').hidden=false
     $('clue').append(el('small','','Деталь сборки'),el('p','',note))
   }
   const hint=$('whisper')
   const lines=el('div','copy')
   lines.append(el('span','',tip))
   if(special||note)lines.append(el('small','inlineFact',special?.fact||note))
   hint.replaceChildren(lines)
   if(special||note||!$('note').hidden){
     hint.classList.add('story')
     hint.append(el('b','','✦'))
   }else hint.classList.remove('story')
   hint.setAttribute('aria-label',tip+(special||note?' '+(special?.fact||note):'')+' · Подсказки и факты')
   hint.title='Подсказки и факты'
   $('fullTip').textContent=tip
   document.querySelector('#fieldNotes .hint').hidden=tip===$('tip').textContent
   tray.replaceChildren()
   tray.hidden=!parts
   if(parts){
     const clips=rows[slot][6]
     if(clips?.length){
       const total=clips.reduce((sum,c)=>sum+c[2],0)
       for(const clip of clips){
         const cell=el('span','partCell')
         cell.style.flexGrow=String(clip[2]/total+.25)
         cell.append(pieceBox(clip));tray.append(cell)
       }
     }else tray.append(pieceBox(parts))
     tray.setAttribute('aria-label',count+' шт. · Показать детали крупно')
   }
   $('prev').disabled=pos===0&&slot===0
   $('next').disabled=pos===pages.length-1&&slot===rows.length-1
   $('done').textContent=isDone(slot)?'Отменить':'Готово'
   pic.alt='Книга '+b+', страница '+n+(reader.open?'':', '+title)
   const completed=pages.reduce((v,[book,page],i)=>v+(checked.has(i)?buildSheets[book+'-'+page].length:partial[i]?.length||0),0)
   $('count').textContent='Шаги  '+completed+' / 386'
   $('pct').textContent=Math.floor(completed*100/386)+'%'
   $('fill').style.width=(completed*100/386)+'%'
   redraw();stash()
 }
 $('prev').onclick=()=>navigateStep(-1)
 $('next').onclick=()=>navigateStep(1)
 $('prev').setAttribute('aria-label','Предыдущий шаг')
 $('next').setAttribute('aria-label','Следующий шаг')
 $('wholePage').innerHTML='Вся схема'+glyph('M9 4H5a1 1 0 0 0-1 1v4m11-5h4a1 1 0 0 1 1 1v4M4 15v4a1 1 0 0 0 1 1h4m11-5v4a1 1 0 0 1-1 1h-4')
 $('wholePage').onclick=()=>{
   $('readerDesk').append(stage);reader.showModal()
   clearZoom();renderStep()
 }
 reader.onclose=()=>{
   compare.onlostpointercapture()
   $('modelPane').append(stage)
   clearZoom();renderStep()
 }
 $('pageLeft').onclick=()=>go(pos-1)
 $('pageRight').onclick=()=>go(pos+1)
 reader.onkeydown=e=>{
   if(['INPUT','SELECT'].includes(e.target.tagName))return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();navigateStep(e.key==='ArrowLeft'?-1:1)}
 }
 tray.onclick=()=>{
   const [num,box,parts,count]=current()[slot]
   $('partsLabel').textContent=instructions()+' · '+count+' шт.'
   $('expandedParts').replaceChildren(pieceBox(parts))
   const tree=pages[pos][0]===2&&pages[pos][1]>=126&&pages[pos][1]<=156
   $('partsInfo').textContent=tree?'Количество для одного дерева. Повтори этот шаг для второго.':'Число под каждой деталью показывает, сколько таких нужно.'
   $('supplies').showModal()
 }
 $('whisper').onclick=()=>$('fieldNotes').showModal()
 $('locationBtn').onclick=()=>$('map').click()
 $('more').onclick=()=>{shelf.showModal();shelf.scrollTop=0}
 $('showWorlds').onclick=()=>{shelf.close();window.openWorlds()}
 $('showPoster').onclick=()=>{shelf.close();window.openPoster()}
 document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
 // A shared link may point to one printed step. Following it never marks the page.
 function openDestination(){
   const hash=location.hash
   const match=hash.match(/^#book([12])-page(\d+)(?:-step(\d+))?$/)
   if(!match&&!['#worlds','#poster'].includes(hash))return
   if(match){
     const [,bookNum,pageNum,stepNum]=match
     const index=pages.findIndex(p=>p[0]===+bookNum&&p[1]===+pageNum)
     if(index===-1)return
     go(index)
     const i=current().findIndex(r=>r[0]===+stepNum)
     if(i>=0)visit(i)
   }else if(hash==='#worlds')window.openWorlds()
   else window.openPoster()
   history.replaceState(null,'',location.pathname+location.search)
 }
 window.addEventListener('DOMContentLoaded',openDestination,{once:true})
 window.addEventListener('hashchange',openDestination)
 shelf.addEventListener('click',e=>{
   if(e.target.closest('#map,#resume,#challenge,#clips,#offline,#library,#myTracks'))shelf.close()
 },true)
 renderStep()
})()
