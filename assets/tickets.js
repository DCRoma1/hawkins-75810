// Tickets follow the checked pages, so past builds and transferred saves get
// the same collection without a second counter or a migration.
;(()=>{
  const number=i=>String(i+1).padStart(2,'0')
  const source=i=>'assets/episodes-'+(i<6?1:2)+'.webp'
  const cell=i=>[i%3,Math.floor((i%6)/3)]
  const words='ЯЗДЕСЬМАМА'
  const breaks=['Сигнал','Следы','Свет','За','Первая','Вторая','Тёмная','Эхо','Холодный','Граница']
  const serial=i=>'HK 83 · '+number(i)+' · '+String(groups[i].ids[0]+1).padStart(3,'0')
  const cutting=.015
  function paint(i){
    const box=el('div','ep-art')
    box.dataset.printNo=number(i)
    const square=el('div','ep-square')
    const [x,y]=cell(i)
    const edge=1-2*cutting
    square.style.backgroundImage='url('+source(i)+')'
    square.style.backgroundSize=300/edge+'% '+200/edge+'%'
    square.style.backgroundPosition=100*(x+cutting)/(3-edge)+'% '+100*(y+cutting)/(2-edge)+'%'
    box.setAttribute('aria-hidden','true')
    box.append(square)
    return box
  }
  function seeds(parent,i){
    const dust=el('div','ep-dust')
    dust.setAttribute('aria-hidden','true')
    for(let n=0;n<17;n++){
      const point=el('i')
      point.style.left=(n*37+12+i)%99+'%'
      point.style.top=20+(n*53+i)%78+'%'
      point.style.animationDelay=-n*.91+'s'
      point.style.animationDuration=4+n%6+'s'
      dust.append(point)
    }
    parent.append(dust)
  }
  function rule(){
    const line=el('div','ep-rule')
    line.append(el('i'))
    return line
  }
  function lights(){
    const row=el('div','jlamps ep-lights')
    row.setAttribute('aria-label','Я здесь, мама')
    groups.forEach((_,i)=>{
      const dot=el('i','on',words[i])
      dot.style.setProperty('--delay',i*.1+'s')
      dot.style.setProperty('--bulb',['#ef745b','#ffce80','#8bc9c1','#8acff5'][i%4])
      row.append(dot)
    })
    return row
  }
  function split(i,name){
    const word=breaks[i]
    return name===word?[word]:[word,name.slice(word.length+1)]
  }
  function fitTitle(title,lines){
    // Measure the actual Cyrillic face, including the fallback used offline.
    const measure=()=>{
      if(!title.isConnected)return
      const ctx=document.createElement('canvas').getContext('2d')
      const style=getComputedStyle(title)
      ctx.font=style.fontWeight+' 100px '+style.fontFamily
      const length=Math.max(...lines.map(s=>ctx.measureText(s).width))
      title.style.setProperty('--ep-size',Math.min(20,7300/length)+'cqw')
    }
    measure()
    document.fonts?.load('100px Yeseva',lines.join(' ')).then(measure,measure)
  }
  function cover(main,model){
    const {current,next,done,end,episode,resume,ticket,tickets,photo,poster,paper}=model
    // Episode 3 uses the original central panel in each of the three prints.
    const jacket=next===2&&!end
    const art=jacket?el('div','ep-art ep-original'):paint(end?10:next)
    art.setAttribute('aria-hidden','true')
    seeds(art,next)
    const page=el('div','ep-cover'+(done?' ep-earned':'')+(end?' ep-finale':''))
    page.dataset.episode=next+1
    const copy=el('div','ep-copy')
    const title=el('h2','ep-title')
    const lines=end?['Я здесь,','мама']:split(next,episode[0])
    title.setAttribute('aria-label',lines.join(' '))
    lines.forEach((line,i)=>title.append(i?' ':'',el('span','',line)))
    const text=el('p','ep-description',end?'Оба мира соединены. Все десять огней горят. Ты заслужил награду «Спаситель Хоукинса».':episode[1])
    if(jacket)text.replaceChildren('На столе раскрытая газета.',el('br'),'Загляни под диван.')
    const tag=el('small','jtag ep-caption',end?'Все 386 шагов · 2 287 деталей':label(next))
    const foot=el('div','ep-foot')
    const links=el('div','ep-links')
    if(end){
      art.append(lights())
      links.append(action('Билеты','',tickets),action('Мой постер','',poster),action('Таймлапс','',photo))
    }else if(done){
      links.append(action('Билет №'+number(current),'chapter-badge',ticket),action('Сделать фото','',photo))
    }else if(allDone(current)){
      page.classList.add('ep-earned')
      links.append(action('Билет №'+number(current),'chapter-badge',ticket))
    }
    if(links.childElementCount)foot.append(links)
    const primary=action(end?'Моя газета':'К сборке','jbutton ep-action',end?paper:resume)
    primary.insertAdjacentHTML('beforeend',glyph('M3 12h18m-7-7 7 7-7 7'))
    foot.append(primary)
    if(model.browse)leaf(page,foot,next,model.browse)
    copy.append(title,rule(),text,tag)
    page.append(art,copy,foot)
    main.append(page)
    fitTitle(title,lines)
    title.tabIndex=-1
    title.focus({preventScroll:true})
  }
  // Warm the one full-page print for the active edition when the album opens.
  // The regular contact sheet also contains its own illustration of this scene.
  let print
  function warmPrint(){
    const tone=document.body.dataset.tone
    if(!tone||print?.dataset.tone===tone)return
    print=new Image()
    print.dataset.tone=tone
    print.onerror=()=>{print=null}
    print.src='assets/edition-episode-'+tone+'.webp'
  }
  function gallery(main,episodes,active,open){
    warmPrint()
    const shelf=el('div','ep-gallery')
    episodes.forEach(([name],i)=>{
      const item=action('','ep-poster',()=>open(i))
      item.dataset.preview=String(i+1)
      item.setAttribute('aria-label','Серия '+(i+1)+' · '+name)
      const print=paint(i)
      if(i===active)item.setAttribute('aria-current','true')
      const tag=el('small','',number(i))
      const caption=el('div','ep-credit')
      caption.append(tag,el('span','',i===active?'Собираю':label(i)))
      item.append(print,caption,el('b','',name))
      shelf.append(item)
    })
    main.append(shelf)
  }
  function leaf(page,foot,i,browse){
    const dest=dir=>(i+dir+groups.length)%groups.length
    const turn=dir=>browse(dest(dir))
    const bar=el('div','ep-turn')
    for(const dir of [-1,1]){
      const b=action('','',()=>turn(dir))
      b.setAttribute('aria-label',dir===1?'Следующая обложка':'Предыдущая обложка')
      b.innerHTML=glyph(dir===1?'M3 12h18m-7-7 7 7-7 7':'M21 12H3m7-7-7 7 7 7')
      bar.append(b)
    }
    foot.append(bar)
    page.addEventListener('keydown',event=>{
      if(!['ArrowRight','ArrowLeft'].includes(event.key)||event.altKey||event.ctrlKey||event.metaKey)return
      event.stopPropagation()
      event.preventDefault()
      turn(event.key==='ArrowRight'?1:-1)
    })
    // Only horizontal swipes inside the artwork turn a page. Taps still reach
    // the back button, an earned ticket and the return-to-build button.
    let start
    page.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
      start={id:e.pointerId,x:e.clientX,y:e.clientY}
      page.setPointerCapture(e.pointerId)
    })
    page.addEventListener('pointercancel',()=>{start=null})
    page.addEventListener('pointerup',e=>{
      if(!start||e.pointerId!==start.id)return
      const x=e.clientX-start.x,y=e.clientY-start.y
      start=null
      if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.6)turn(x<0?1:-1)
    })
  }
  function book(main,episodes,select,finale){
    const earned=groups.filter((_,i)=>allDone(i)).length
    const list=el('div','ep-book')
    const header=el('div','ep-summary')
    header.append(el('h2','',earned+' из '+groups.length),el('p','',earned===groups.length?'Коллекция собрана':earned?'По билету за каждую серию':'Собери первый пакет, чтобы получить билет.'))
    list.append(header,rule())
    if(earned===groups.length)list.append(action('Посмотреть финал','jbutton ep-action',finale))
    episodes.forEach(([title],i)=>{
      const active=allDone(i)
      const item=action('','ep-stub',()=>select(i))
      item.dataset.ticket=i+1
      item.disabled=!active
      const pack=label(i)
      const details=el('div','ep-stub-title')
      details.append(el('small','','Серия '+number(i)),el('b','',title),el('span','',active?serial(i):'Собери '+pack.toLowerCase()))
      item.append(paint(i),details,el('strong','',active?words[i]:''))
      if(!active)item.lastChild.innerHTML=glyph('M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3')
      list.append(item)
    })
    main.append(list)
  }

  // Print the same high-resolution artwork for the on-screen preview and PNG.
  function printTicket(i,name,img){
    const canvas=document.createElement('canvas')
    canvas.width=1080;canvas.height=1620
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const paper='#ffedca',black='#171616',ink=i<5?'#ba2818':'#135075'
    ctx.fillStyle=paper
    ctx.fillRect(0,0,1080,1620)
    ctx.strokeStyle=ink;ctx.lineWidth=5
    ctx.strokeRect(36,36,1008,1548)
    ctx.lineWidth=2;ctx.strokeRect(47,47,986,1526)
    const type=(text,x,y,font,color=black,align='center',max=924)=>{
      ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align
      ctx.fillText(text,x,y,max)
    }
    type('Х О У К И Н С    /    1 9 8 3',78,119,'700 40px Manrope',ink,'left')
    type('БИЛЕТ  № '+number(i),1002,119,'700 40px Manrope',ink,'right')
    const [x,y]=cell(i)
    const w=img.naturalWidth/3,h=img.naturalHeight/2
    ctx.drawImage(img,(x+cutting)*w,(y+.055)*h,w*(1-2*cutting),h*.89,76,158,928,851)
    const names=split(i,name)
    const widest=Math.max(...names.map(line=>{
      ctx.font='100px Yeseva, Georgia, serif'
      return ctx.measureText(line).width
    }))
    const point=Math.min(names.length===1?155:124,91600/widest)
    names.forEach((line,n)=>type(line,540,1207+(n-(names.length-1)/2)*point*.97,point+'px Yeseva, Georgia, serif'))
    ctx.setLineDash([15,11]);ctx.lineWidth=4
    ctx.beginPath();ctx.moveTo(0,1355);ctx.lineTo(1080,1355);ctx.stroke()
    ctx.setLineDash([])
    for(const v of [0,1080]){
      ctx.save();ctx.globalCompositeOperation='destination-out'
      ctx.beginPath();ctx.arc(v,1355,48,0,Math.PI*2);ctx.fill()
      ctx.restore()
    }
    type(label(i).toUpperCase(),84,1450,'700 42px Manrope',black,'left')
    type(serial(i),84,1527,'700 42px monospace',ink,'left')
    ctx.strokeStyle=ink;ctx.lineWidth=4
    ctx.beginPath();ctx.arc(902,1462,88,0,Math.PI*2);ctx.stroke()
    ctx.beginPath();ctx.arc(902,1462,78,0,Math.PI*2);ctx.stroke()
    type(words[i],902,1502,'108px Yeseva, Georgia, serif',ink)
    // Paper grain is seeded by the issue number so a reprint is identical.
    let seed=8310+i
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    ctx.fillStyle='#602a1018'
    for(let p=0;p<35000;p++)ctx.fillRect(rand()*1080,rand()*1620,rand()*2+.6,rand()+.5)
    return canvas
  }
  function ticket(main,i,[name],replay){
    const wrap=el('div','ep-ticket')
    const preview=el('img','ep-preview')
    preview.alt='Билет №'+number(i)+' · '+name
    preview.hidden=true
    const info=el('p','ep-loading')
    info.setAttribute('role','status')
    const download=el('a','ep-action','Скачать PNG')
    download.download='Hawkins-1983-'+number(i)+'.png'
    const retry=action('Повторить','ep-action',prepare)
    wrap.append(preview,info,download,retry,action('Посмотреть серию','ep-replay',replay))
    main.append(wrap)
    let disposed=false,url
    const img=new Image()
    async function prepare(){
      retry.hidden=download.hidden=true
      info.textContent='Печатаю билет…'
      img.src=source(i)
      try{
        await Promise.all([img.decode(),document.fonts?.load('124px Yeseva',name),document.fonts?.load('700 42px Manrope',name)])
        if(disposed)return
        const canvas=printTicket(i,name,img)
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
        canvas.width=0
        if(disposed)return
        if(!blob)throw Error('Unable to print')
        url=URL.createObjectURL(blob)
        preview.src=download.href=url
        info.hidden=true
        preview.hidden=download.hidden=false
      }catch{
        if(disposed)return
        info.textContent='Не удалось напечатать билет. Проверь загрузку изображений для офлайна.'
        retry.hidden=false
      }
    }
    prepare()
    return ()=>{
      disposed=true
      img.removeAttribute('src')
      if(url)URL.revokeObjectURL(url)
    }
  }
  window.storyCards={cover,book,ticket,gallery,warmPrint}
})()
