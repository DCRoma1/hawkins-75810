// Read-only timeline. Registration is a translation of two printed crops, never a
// reconstruction of hidden geometry. Key = book-page-panel (zero based panel).
// Values are dx,dy in original 1900×1352 pixels, followed on selected diagrams
// by the bounding box of the new yellow contours in the incoming illustration.
;(()=>{
  'use strict'
  const registered={"1-26-1":[2,-104],"1-26-2":[136,24],"1-27-0":[-2,339],"1-28-0":[6,-76],"1-28-1":[-1,0],"1-31-0":[49,149],"1-31-1":[57,0],"1-32-5":[-1,198],"1-33-0":[0,-111],"1-34-0":[-152,-1],"1-34-1":[0,246,281,323,194,139],"1-34-2":[1,-246,235,46,294,206],"1-34-3":[0,246,78,341,323,225],"1-35-0":[0,10,110,356,258,202],"1-35-1":[0,-256,104,136,149,133],"1-35-2":[25,0,29,236,140,118],"1-35-3":[114,50,122,259,196,158],"1-36-0":[-82,-50,9,196,224,137],"1-36-1":[-1,1,36,184,131,133],"1-36-2":[0,491,17,645,273,180],"1-37-1":[0,11],"1-37-2":[94,366,463,382,248,125],"1-38-0":[-94,-301,165,91,380,227],"1-38-1":[0,255,319,358,160,121],"1-39-0":[94,163,363,435,169,135],"1-39-1":[-94,-2,386,526,171,136],"1-40-0":[187,52,295,668,166,124],"1-40-1":[-84,-120,92,605,167,192],"1-41-0":[57,-108,131,341,385,339],"1-41-1":[-47,205,117,656,193,150],"1-42-0":[-75,-431,229,14,387,217],"1-42-1":[0,715,243,740,346,185],"1-43-0":[-1,-314,251,457,177,153],"1-43-1":[274,-298,451,382,421,204],"1-47-1":[-180,0,281,151,531,234],"1-48-1":[-1,112,105,200,521,231],"1-49-0":[22,-95,253,179,507,178],"1-49-1":[1,0],"1-51-0":[-274,-1],"1-52-0":[0,0,657,347,423,308],"1-53-0":[-1,1,888,434,312,266],"1-54-1":[459,-2,645,87,299,265],"1-54-2":[2,-3],"1-56-0":[-176,270,96,558,475,332],"1-57-0":[0,-270,37,197,635,381],"1-58-0":[-2,392],"1-59-0":[5,-373,253,412,435,320],"1-60-0":[0,0,131,541,262,236],"1-61-0":[0,0,236,524,206,242],"1-62-0":[-1,0],"1-65-0":[-1,1,142,169,455,182],"1-66-3":[0,0],"1-68-0":[-167,161,205,400,153,158],"1-69-1":[0,92],"1-71-0":[-35,0,422,284,209,201],"1-72-3":[0,1],"1-72-5":[-1,1],"1-74-0":[-62,379,294,454,405,212],"1-75-0":[-158,1,230,424,214,203],"1-76-0":[0,1,544,621,95,126],"1-77-0":[0,0,465,581,173,138],"1-78-0":[0,-379,432,111,205,138],"1-79-0":[0,379,275,477,46,148],"1-80-0":[0,-16,146,403,328,176],"1-81-0":[0,16,364,547,186,247],"1-82-0":[-4,-290,256,10,377,357],"1-86-0":[0,8],"1-87-0":[0,369,111,416,444,310],"1-88-0":[-2,-328,123,11,197,174],"1-89-0":[2,328],"1-93-0":[0,0,737,581,95,284],"1-94-0":[0,0,405,497,562,416],"1-95-0":[0,0,529,511,273,311],"1-99-0":[0,-146,857,561,337,274],"1-100-0":[0,-292,856,108,650,415],"1-101-0":[0,367,856,507,548,361],"1-102-0":[43,331],"1-103-0":[-43,-385,854,542,654,288],"1-104-0":[0,125],"1-105-0":[0,0,843,489,419,500],"1-106-0":[0,3],"1-107-0":[0,-2,846,362,526,623],"1-108-0":[1,0,850,492,320,483],"1-111-0":[-79,276,866,616,445,349],"1-112-0":[0,1,854,359,683,583],"1-113-0":[-3,-327,843,11,677,635],"1-114-0":[2,327,854,431,719,551],"1-118-0":[-52,-212,777,537,214,418],"1-119-0":[309,0,629,948,264,213],"1-120-0":[-309,-69,607,718,461,224],"1-126-0":[0,13],"1-127-0":[0,0,1117,812,413,220],"1-129-0":[-83,-206,263,267,624,370],"1-132-1":[-1,0],"1-134-0":[0,-755],"1-134-1":[-1,49],"1-135-0":[1,-1],"1-135-1":[0,0],"1-136-0":[11,0],"1-136-1":[0,0],"1-137-0":[14,0],"1-137-1":[0,1],"1-140-0":[-135,0],"1-143-0":[-11,-1],"2-19-1":[0,-1],"2-21-0":[-17,-184],"2-21-1":[67,16],"2-23-0":[-277,0],"2-24-0":[0,0],"2-25-0":[0,0,62,433,307,264],"2-26-1":[0,-1],"2-26-2":[0,-2],"2-28-0":[-173,195],"2-29-0":[0,-196],"2-30-0":[0,464],"2-31-0":[1,-447],"2-32-0":[0,0],"2-33-0":[0,0],"2-34-0":[0,0],"2-35-0":[0,0],"2-37-0":[-146,-385],"2-38-3":[0,1],"2-38-4":[9,27],"2-38-5":[354,149,365,153,192,115],"2-40-0":[-216,384,1279,624,150,162],"2-41-1":[33,0],"2-43-0":[-110,314],"2-47-0":[0,-1],"2-48-0":[0,1],"2-49-0":[0,0],"2-50-0":[0,-381],"2-51-0":[0,381,1256,478,45,142],"2-52-0":[0,0,1126,441,283,145],"2-53-0":[0,0,1029,556,185,240],"2-54-0":[-2,-290],"2-58-0":[0,71],"2-62-0":[2,329],"2-63-0":[0,0],"2-64-0":[0,-1],"2-65-0":[0,0,740,584,74,254],"2-66-0":[1,11],"2-67-0":[-1,-11],"2-69-0":[554,0],"2-72-0":[43,369],"2-73-0":[0,252],"2-74-0":[0,-621,200,215,150,202],"2-75-0":[-43,404],"2-76-0":[0,0],"2-77-0":[86,0],"2-78-0":[-87,35],"2-79-0":[1,0],"2-86-0":[3,329],"2-89-0":[1,188,495,720,658,223],"2-92-0":[-144,71,911,956,246,207],"2-93-0":[144,0],"2-99-0":[71,2],"2-100-0":[0,-129,388,533,1014,507],"2-101-0":[0,0],"2-106-1":[-1,-80],"2-107-0":[-2,-14],"2-107-1":[307,-1],"2-108-0":[221,-2],"2-108-1":[0,0],"2-109-0":[8,1],"2-109-1":[0,-1],"2-110-1":[0,-61],"2-111-0":[14,-7],"2-112-1":[-74,0],"2-115-0":[-123,282],"2-116-0":[0,-318],"2-117-0":[0,36],"2-118-0":[0,0],"2-122-0":[-105,0,205,517,720,409],"2-126-2":[5,3],"2-126-3":[1,2],"2-126-4":[-1,13],"2-130-0":[621,180],"2-130-1":[-621,-180],"2-131-0":[268,0],"2-131-1":[-26,180,318,991,352,175],"2-132-0":[766,0,1175,753,91,217],"2-133-1":[-84,-4,180,757,193,170],"2-134-0":[289,0,404,886,279,146],"2-134-1":[-63,0],"2-135-0":[857,234,876,951,512,327],"2-136-0":[-924,-236],"2-136-1":[28,236],"2-137-0":[-187,0,314,964,170,103],"2-137-1":[0,-168,210,537,90,173],"2-138-0":[1138,168],"2-140-3":[-1,0],"2-140-4":[11,9],"2-141-0":[-10,120],"2-141-3":[-114,-55],"2-144-0":[-1314,0],"2-145-0":[0,0,181,527,277,230],"2-145-1":[325,0],"2-146-1":[455,0],"2-147-0":[354,0,985,348,95,247],"2-148-1":[-297,-114,109,240,146,153],"2-149-0":[1117,113,1230,149,145,274],"2-151-0":[-996,3,149,63,364,235],"2-151-1":[15,1,305,130,81,91],"2-152-0":[58,154,396,317,33,35],"2-152-1":[-204,-114,133,10,137,223],"2-153-0":[1,-45],"2-154-0":[-385,206,30,311,337,139],"2-154-1":[17,79,57,316,214,303],"2-155-0":[72,-221],"2-155-1":[10,12,124,57,356,206],"2-156-0":[48,-3,162,44,360,203],"2-159-0":[-174,0],"2-162-0":[-354,1]}
  const limit=(n,a,b)=>Math.max(a,Math.min(b,n))
  const ease=t=>t*t*(3-2*t)
  const svg=path=>'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none"><path d="'+path+'"/></svg>'
  const prevIcon=svg('M15 5l-7 7 7 7')
  const nextIcon=svg('M9 5l7 7-7 7')
  const compareIcon=svg('M12 3v18M9 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4m6-14h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4')
  const arrows=svg('M8 7l-5 5 5 5m8-10 5 5-5 5')
  const full=[0,0,1,1]
  const pixels=rect=>rect.map((value,i)=>Math.round(value*(i%2?1352:1900)))
  const tag=entry=>entry.row[0]?'Шаг '+entry.row[0]:entry.b===1&&entry.p===25?(entry.k?'Велосипед':'Хоппер'):'Стр. '+entry.p
  const paper=b=>b===1?'#ebf5eb':'#c6c6c6'
  function node(type,cls,text){
    const item=document.createElement(type)
    if(cls)item.className=cls
    if(text)item.textContent=text
    return item
  }
  function tile(w,h){
    const surface=document.createElement('canvas')
    surface.width=Math.max(1,Math.round(w));surface.height=Math.max(1,Math.round(h))
    return surface
  }
  function free(image){if(image)image.width=image.height=1}

  window.renderRewind=({main,here,catalog,still,leave,btn})=>{
    const start=Math.max(here-8,1),end=Math.min(catalog.length,Math.max(9,here))
    const card=n=>catalog[n-1]
    const root=node('div','rwDeck')
    const head=node('div','rwHead')
    const meta=node('div','rwMeta'),title=node('h2','rwTitle'),location=node('span','rwLocation')
    meta.append(location,title)
    const compare=btn('',()=>changeMode(!comparing))
    compare.classList.add('rwCompare')
    compare.innerHTML=compareIcon+'<span>До / после</span>'
    compare.setAttribute('aria-pressed','false')
    compare.setAttribute('aria-label','Сравнить с предыдущим шагом')
    head.append(meta,compare)
    const picture=node('div','jpreview rwPicture')
    const stage=node('div','rwStage')
    const display=tile(1,1),ctx=display.getContext('2d',{alpha:false})
    display.className='rwScreen'
    display.setAttribute('role','img')
    const split=node('div','rwSplit')
    split.hidden=true
    split.innerHTML='<span class="rwBefore">До</span><span class="rwAfter">После</span><i>'+arrows+'</i>'
    const inventory=node('div','rwKit')
    const count=node('b','rwCount')
    const error=node('div','rwError')
    const status=node('span')
    const retry=btn('Повторить',retryLoad)
    error.append(status,retry)
    stage.append(display,split,error)
    picture.append(stage,inventory)

    const caption=node('p','jmuted rwCaption')
    const controls=node('div','jscrub')
    const range=node('input')
    range.type='range';range.min=start;range.max=end;range.step='.01';range.value=here
    range.setAttribute('aria-label','Перемотка шагов')
    const arrow=(d,name,icon)=>{
      const b=btn('',()=>seek(target+d,true))
      b.innerHTML=icon;b.setAttribute('aria-label',name)
      return b
    }
    const back=arrow(-1,'Предыдущий шаг',prevIcon),forward=arrow(1,'Следующий шаг',nextIcon)
    const track=node('div','rwTrack'), ticks=node('div','rwTicks')
    ticks.setAttribute('aria-hidden','true')
    for(let n=start;n<=end;n++){
      const tick=node('i',n===here?'rwNow':'')
      ticks.append(tick)
    }
    track.append(ticks,range)
    controls.append(back,track,forward)
    const action=btn('',()=>{
      const {i,k}=card(target)
      leave()
      if(target!==here)window.jumpToPanel(i,k)
    })
    action.classList.add('rwJump')
    const footer=node('div','rwBottom')
    footer.append(caption,controls,action)
    root.append(head,picture,footer);main.replaceChildren(root)

    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const frames=new Map(),sources=new Map(),requests=new Set()
    let value=here,selected=here,target=here,comparing=false,divider=.5,disposed=false
    let drawId=0,motion=0,drag=null
    let previous
    // Lock one common viewport for each run of matching angles. Inset diagrams
    // can change crop height radically while the model itself stays stationary.
    for(let n=start;n<=end;n++){
      const {row,b,p,k}=card(n),file=b+'-'+p
      const [left,top,w,h]=pixels(row[1]||full)
      const reg=previous&&registered[file+'-'+k]
      const group=reg?previous.group:{x:0,y:0,right:w,bottom:h}
      const x=reg?previous.x-reg[0]:0,y=reg?previous.y-reg[1]:0
      group.x=Math.min(group.x,x);group.y=Math.min(group.y,y)
      group.right=Math.max(group.right,x+w);group.bottom=Math.max(group.bottom,y+h)
      const item={n,file,b,x,y,left,top,w,h,group,row,reg}
      frames.set(n,item)
      if(!sources.has(file))sources.set(file,{file,entries:[],state:'idle'})
      sources.get(file).entries.push(item)
      previous=item
    }
    function cropPage(img,f){
      const {w,h,left,top,b,row}=f
      const ratio=Math.min(1,1100/Math.max(w,h))
      f.image=tile(w*ratio,h*ratio)
      const g=f.image.getContext('2d',{alpha:false})
      g.scale(f.image.width/w,f.image.height/h)
      g.fillStyle=paper(b)
      g.fillRect(0,0,w,h)
      g.drawImage(img,left,top,w,h,0,0,w,h)
      for(const mask of row[5]||[]){
        const [x,y,a,d]=pixels(mask)
        g.fillRect(x-left,y-top,a,d)
      }
      if(row[2]){
        const [x,y,a,d]=pixels(row[2])
        f.kit=tile(a,d)
        f.kit.getContext('2d').drawImage(img,x,y,a,d,0,0,a,d)
        f.kit.setAttribute('aria-hidden','true')
      }
    }
    // Keep only cropped copies. One decode at a time avoids nine simultaneous
    // full-page images on small phones, and the playhead always gets priority.
    function pump(){
      if(disposed||!ctx||requests.size)return
      const order=[...sources.values()].filter(s=>s.state==='idle')
      const distance=s=>Math.min(...s.entries.map(f=>Math.abs(f.n-value+(comparing ? .35 : 0))))
      order.sort((a,b)=>distance(a)-distance(b))
      if(!order.length)return
      const source=order[0],img=new Image()
      source.state='loading';requests.add(img)
      const complete=ok=>{
        if(disposed)return
        requests.delete(img)
        if(ok){
          try{source.entries.forEach(f=>cropPage(img,f))}
          catch{ok=false}
        }
        source.state=ok?'ready':'missing'
        img.onload=img.onerror=null
        img.removeAttribute('src')
        renderLater();pump()
      }
      img.onload=()=>complete(true);img.onerror=()=>complete(false)
      img.src='assets/'+source.file+'.webp'
    }
    function retryLoad(){
      for(const s of sources.values())if(s.state==='missing')s.state='idle'
      renderLater();pump()
    }
    function fit(){
      const rect=stage.getBoundingClientRect()
      if(!rect.width||!rect.height||!ctx)return
      const density=Math.min(devicePixelRatio||1,2.6,1250/Math.max(rect.width,rect.height))
      const w=Math.round(rect.width*density),h=Math.round(rect.height*density)
      if(display.width!==w||display.height!==h){
        display.width=w;display.height=h
      }
      paint()
    }
    function layout(f){
      const {group:g}=f
      const areaW=g.right-g.x,areaH=g.bottom-g.y
      const w=display.width,h=display.height
      const margin=Math.min(w,h)*.036
      const scale=Math.min((w-2*margin)/areaW,(h-2*margin)/areaH)
      const x=(w-scale*areaW)/2+(f.x-g.x)*scale
      const y=(h-scale*areaH)/2+(f.y-g.y)*scale
      return {x,y,scale}
    }
    function brackets(f,pos,opacity){
      if(!f.reg||f.reg.length<6||opacity<=0)return
      const [, ,left,top,w,h]=f.reg
      const d=display.width/Math.max(1,stage.clientWidth)
      const gap=4*d, scale=pos.scale
      const x=pos.x+left*scale-gap,y=pos.y+top*scale-gap
      const width=w*scale+2*gap,height=h*scale+2*gap
      const line=Math.min(width*.26,height*.26,10*d)
      ctx.save();ctx.globalAlpha=opacity*.93
      ctx.beginPath()
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        const a=x+width*i,b=y+height*j
        ctx.moveTo(a+(1-2*i)*line,b);ctx.lineTo(a,b);ctx.lineTo(a,b+(1-2*j)*line)
      }
      ctx.lineCap='round';ctx.lineJoin='round'
      ctx.strokeStyle='rgba(255,255,255,.88)';ctx.lineWidth=3.25*d;ctx.stroke()
      ctx.strokeStyle='#e64723';ctx.lineWidth=1.7*d;ctx.stroke();ctx.restore()
    }
    function layer(f,alpha,highlight){
      const {width:w,height:h}=display
      const pos=layout(f),x=pos.x,y=pos.y,a=f.w*pos.scale,d=f.h*pos.scale
      ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=paper(f.b)
      // Paint the margins at the same alpha as the incoming frame. This keeps
      // the prior step visible through the entire crossfade, even across crops.
      if(alpha===1)ctx.fillRect(0,0,w,h)
      else{
        ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(x,y,a,d);ctx.fill('evenodd')
      }
      ctx.drawImage(f.image,x,y,a,d)
      ctx.restore()
      if(highlight)brackets(f,pos,highlight)
    }
    function blend(v,mark=true){
      const lo=Math.floor(v),hi=Math.ceil(v),f=frames.get(lo),g=frames.get(hi)
      const t=hi===lo?0:ease(v-lo)
      if(f?.image&&g?.image){
        layer(f,1,mark?1-t:0)
        if(t>0)layer(g,t,mark?t:0)
      }else layer((v-lo<.5?f:g),1,mark?1:0)
    }
    function paint(){
      if(disposed||!ctx)return
      const active=frames.get(selected),previous=frames.get(selected-1)
      const needed=[active]
      if(comparing)needed.push(previous)
      const blocked=needed.filter(f=>!f?.image||sources.get(f.file).state!=='ready')
      const bad=blocked.some(f=>f&&sources.get(f.file).state==='missing')
      error.hidden=!blocked.length
      if(blocked.length){
        retry.hidden=!bad
        status.textContent=bad?'Схема недоступна. Проверь загрузку для офлайна.':'Загружаем схему…'
      }
      if(active.kit&&inventory.firstChild!==active.kit){
        inventory.replaceChildren(active.kit,count)
      }else if(!active.kit&&inventory.firstChild)inventory.replaceChildren()
      if(blocked.length)return
      const w=display.width,h=display.height
      if(comparing){
        // Left is always the immediately preceding diagram, right the selected one.
        blend(value,true)
        ctx.save()
        ctx.beginPath();ctx.rect(0,0,divider*w,h);ctx.clip()
        blend(Math.max(start,value-1),false)
        ctx.restore()
      }else blend(value)
    }
    function renderLater(){
      if(!drawId&&!disposed)drawId=requestAnimationFrame(()=>{drawId=0;paint()})
    }
    function setDivider(n){
      divider=limit(n,0,1)
      split.style.setProperty('--cut',divider*100+'%')
      stage.setAttribute('aria-valuenow',String(Math.round(divider*100)))
      renderLater()
    }
    function changeMode(on){
      comparing=!!(on&&selected>start&&ctx)
      split.hidden=!comparing
      compare.setAttribute('aria-pressed',String(comparing))
      picture.classList.toggle('rwComparing',comparing)
      if(comparing){
        stage.tabIndex=0;stage.setAttribute('role','slider')
        stage.setAttribute('aria-label','Граница между предыдущей и выбранной схемами')
        stage.setAttribute('aria-valuemin','0');stage.setAttribute('aria-valuemax','100')
        setDivider(.5)
      }else{
        for(const k of ['role','tabindex','aria-valuemin','aria-valuemax','aria-valuenow','aria-label'])stage.removeAttribute(k)
      }
      updateLabel();renderLater();pump()
    }
    function text(n){
      const f=card(n)
      return tag(f)+' · Книга '+f.b+', стр. '+f.p
    }
    function updateLabel(){
      const f=card(selected),row=f.row
      title.textContent=tag(f)
      location.textContent='Книга '+f.b+(row[0]||f.p===25?' · Стр. '+f.p:'')
      caption.textContent=row[4]||'Рассмотри схему целиком.'
      inventory.hidden=!row[2]||!ctx
      inventory.style.backgroundColor=paper(f.b)
      count.textContent=row[3]+' шт.'
      inventory.setAttribute('aria-label','Детали шага, '+row[3]+' шт.')
      picture.dataset.step=String(selected)
      range.setAttribute('aria-valuetext',text(selected))
      compare.disabled=selected===start||!ctx
      if(comparing){
        split.querySelector('.rwBefore').textContent=tag(card(selected-1))
        split.querySelector('.rwAfter').textContent=tag(f)
      }
      const alt=comparing?text(selected-1)+' и '+text(selected):text(selected)
      display.setAttribute('aria-label',alt)
      if(!ctx)stage.replaceChildren(still(selected))
    }
    function setTarget(n){
      target=Math.round(n)
      back.disabled=target===start;forward.disabled=target===end
      action.textContent=target===here?'К сборке':'Перейти к этому шагу'
    }
    function setValue(n,moving=false){
      value=limit(n,start,end)
      const rounded=Math.round(value)
      if(!moving&&rounded!==target)setTarget(rounded)
      if(selected!==rounded){
        selected=rounded
        if(comparing&&selected===start)changeMode(false)
        else updateLabel()
      }
      range.value=value
      track.style.setProperty('--at',100*(value-start)/Math.max(1,end-start)+'%')
      renderLater();pump()
    }
    function seek(n,animate=false){
      cancelAnimationFrame(motion)
      const to=limit(n,start,end),from=value
      setTarget(to)
      if(!animate||reduced.matches||Math.abs(to-from)<.01){setValue(to);return}
      const begin=performance.now()
      const tick=now=>{
        if(disposed)return
        const t=limit((now-begin)/180,0,1)
        setValue(from+(to-from)*ease(t),true)
        if(t<1)motion=requestAnimationFrame(tick)
      }
      motion=requestAnimationFrame(tick)
    }
    range.oninput=()=>seek(+range.value)
    range.onchange=()=>seek(Math.round(+range.value),true)
    range.onkeydown=e=>{
      const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
      if(d){e.preventDefault();e.stopPropagation();seek(target+d,true)}
    }
    stage.onkeydown=e=>{
      if(!comparing)return
      const gap={ArrowLeft:-.05,ArrowRight:.05,Home:-1,End:1}[e.key]
      if(gap){e.preventDefault();e.stopPropagation();setDivider(divider+gap)}
    }
    const cutFrom=e=>{
      const r=stage.getBoundingClientRect()
      setDivider((e.clientX-r.left)/r.width)
    }
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('button')||drag)return
      if(!comparing)cancelAnimationFrame(motion)
      drag={id:e.pointerId,x:e.clientX,n:value}
      stage.setPointerCapture(e.pointerId)
      if(comparing)cutFrom(e)
    }
    stage.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      if(comparing)cutFrom(e)
      else setValue(drag.n+(e.clientX-drag.x)/Math.max(1,stage.clientWidth)*(end-start))
    }
    stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      drag=null
      if(!comparing)seek(Math.round(value),true)
    }
    const observer=new ResizeObserver(fit)
    observer.observe(stage)
    setTarget(here);updateLabel();setValue(here);fit()
    return ()=>{
      disposed=true
      observer.disconnect()
      cancelAnimationFrame(drawId);cancelAnimationFrame(motion)
      for(const image of requests){image.onerror=image.onload=null;image.removeAttribute('src')}
      requests.clear()
      for(const f of frames.values()){free(f.image);free(f.kit)}
      free(display)
      frames.clear();sources.clear();root.remove()
    }
  }
})()
