// A single transport drives the two views. The cassette is drawn locally.
;(() => {
  const deck = $('deck'), seek = $('deckSeek'), small = $('musicBar')
  const archive = $('archive'), shelf = $('shelf'), sound = $('sound')
  const art = $('cassetteArt')
  const shapes = {
    deckPrev: 'M3 4h3v16H3zm17 0L7 12l13 8z',
    deckRew: 'M12 5 1 12l11 7zm11 0-11 7 11 7z',
    play: 'M6 3 21 12 6 21z',
    pause: 'M5 4h5v16H5zm9 0h5v16h-5z',
    deckStop: 'M4 4h16v16H4z',
    deckFwd: 'M1 5v14l11-7zm11 0v14l11-7z',
    deckNext: 'M18 4h3v16h-3zM4 4v16l13-8z'
  }
  const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="'+shapes[name]+'"/></svg>'
  for (const key of deck.querySelectorAll('.keys83 button')) {
    key.innerHTML = icon(key.id)
    key.title = key.getAttribute('aria-label')
  }
  // Each tape pack is clipped to the transparent side of the cassette window.
  const ring = (n,fn) => Array.from({length:n},(_,i)=>fn(i*360/n,i)).join('')
  const screw = (x,y,ang) => `<g transform="translate(${x} ${y}) rotate(${ang})">
    <circle r="9" fill="#11100f" stroke="#646362" stroke-width="1.2"/>
    <circle r="6.2" fill="url(#hwNickel)" stroke="#191819"/>
    <path d="M-4 0h8M0-4v8" stroke="#242327" stroke-width="2.3"/></g>`
  const spool = (x,index) => `<g transform="translate(${x} 169)">
    <circle id="pack${index}" r="99" fill="url(#hwTape)" stroke="#8d6041" stroke-width="1.3"/>
    <g id="spindle${index}">
      <circle r="53" fill="url(#hwNickel)" stroke="#0c0c0d" stroke-width="3"/>
      <circle r="46" fill="#d5cfb6" stroke="#fffae5" stroke-width="2"/>
      <circle r="37" fill="#18191a" stroke="#817d73" stroke-width="2"/>
      ${ring(6,a=>`<g transform="rotate(${a})"><rect x="-5" y="-40" width="10" height="15" rx="2" fill="#e9e3cf" stroke="#bdb494"/><rect x="-6" y="-51" width="12" height="5" fill="#8d887b" rx="1"/></g>`)}
      <circle r="22" fill="#0b0b0d" stroke="#343434" stroke-width="3"/>
      ${ring(3,a=>`<path d="M-5 -12 -5 -22 Q-4 -27 5 -22 L5 -12Z" fill="#575652" transform="rotate(${a+30})"/>`)}
      <circle r="13" fill="#161719" stroke="#333435" stroke-width="3"/>
      <circle r="7" fill="url(#hwNickel)"/><circle r="3" fill="#4b4640"/>
    </g>
  </g>`
  art.innerHTML = `<svg viewBox="0 0 600 354" xmlns="http://www.w3.org/2000/svg" focusable="false">
    <defs>
      <linearGradient id="hwCase" x2=".24" y2="1"><stop stop-color="#535352"/><stop offset=".32" stop-color="#29292b"/><stop offset=".85" stop-color="#151517"/><stop offset="1" stop-color="#383737"/></linearGradient>
      <radialGradient id="hwTape"><stop stop-color="#100a09"/><stop offset=".7" stop-color="#281b17"/><stop offset=".88" stop-color="#34231d"/><stop offset=".98" stop-color="#211614"/><stop offset="1" stop-color="#583b2f"/></radialGradient>
      <linearGradient id="hwNickel" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="#7c796d"/><stop offset=".4" stop-color="#fffae9"/><stop offset=".68" stop-color="#b6af9e"/><stop offset="1" stop-color="#6c6860"/></linearGradient>
      <linearGradient id="hwSticker" x2=".25" y2="1"><stop stop-color="#fff4d8"/><stop offset="1" stop-color="#e2ccaa"/></linearGradient>
      <linearGradient id="hwGlass" x1=".1" x2=".72" y2=".39"><stop stop-color="#fff" stop-opacity=".08"/><stop offset=".41" stop-color="#fff" stop-opacity=".02"/><stop offset=".415" stop-color="#fff" stop-opacity=".1"/><stop offset=".67" stop-color="#fff" stop-opacity=".03"/><stop offset=".675" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="hwWindow"><rect x="103" y="109" width="394" height="120" rx="55"/></clipPath>
      <pattern id="hwGrips" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M1 0v4" stroke="#ffffff" stroke-opacity=".17"/><path d="M4 0v4" stroke="#000" stroke-opacity=".52"/></pattern>
    </defs>
    <rect x="2" y="2" width="596" height="350" rx="23" fill="url(#hwCase)" stroke="#100e0e" stroke-width="4"/>
    <rect x="6" y="6" width="588" height="342" rx="20" fill="none" stroke="#f4ede1" stroke-opacity=".27" stroke-width="2"/>
    <rect x="13" y="38" width="574" height="238" rx="16" fill="url(#hwGrips)"/>
    <rect x="31" y="20" width="538" height="259" rx="18" fill="#171717" stroke="#696967" stroke-width="1.8"/>
    <rect x="39" y="28" width="522" height="242" rx="12" fill="url(#hwSticker)"/>
    <path stroke="#534738" stroke-width="1.4" d="M51 87H550"/>
    <path d="M39 99H561V238H39Z" fill="#272626"/>
    <path d="M39 122H561V148H39Z" fill="#a82314"/>
    <path d="M39 148H561V170H39Z" fill="#e94623"/>
    <path d="M39 170H561V192H39Z" fill="#ee8225"/>
    <path d="M39 192H561V215H39Z" fill="#e9b653"/>
    <rect x="95" y="103" width="410" height="133" rx="62" fill="#171619" stroke="#655a4f" stroke-width="2"/>
    <g clip-path="url(#hwWindow)">
      <rect x="101" y="108" width="398" height="124" fill="#aba28d"/>
      ${spool(168,0)}${spool(432,1)}
      <path d="M238 117H362V148H238Z M238 193H362V224H238Z" fill="#0c0b09" opacity=".46"/>
      <path d="M243 164H357" stroke="#eee4ca" stroke-width="1.8"/>
      ${Array.from({length:11},(_,i)=>`<path d="M${245+11*i} 165v${i%5===0?14:7}" stroke="#fff4d9" stroke-width="2"/>`).join('')}
      <rect x="102" y="108" width="396" height="124" rx="56" fill="url(#hwGlass)" stroke="#0d0c0a" stroke-width="6"/>
    </g>
    <g fill="#29231d" font-family="Arial,sans-serif" font-weight="800">
      <text x="55" y="261" font-size="23" letter-spacing="-1">C–60</text>
      <text x="304" y="260" font-size="15" text-anchor="middle" letter-spacing="2">NORMAL BIAS</text>
      <text x="544" y="260" font-size="17" text-anchor="end">TYPE I</text>
    </g>
    <path d="M98 350l19-55q2-6 9-6h348q7 0 9 6l19 55Z" stroke="#050506" stroke-width="3" fill="url(#hwCase)"/>
    <path d="M100 350l19-54q1-5 8-5h346q7 0 8 5l19 54" fill="none" stroke="#62605a" stroke-width="1.7"/>
    ${[155,445].map(x=>`<circle cx="${x}" cy="322" r="14" stroke="#656462" stroke-width="2" fill="#090a0b"/>`).join('')}
    ${[202,369].map(x=>`<rect x="${x}" y="310" rx="8" width="29" height="22" fill="#0b0b0b" stroke="#555451" stroke-width="1.6"/>`).join('')}
    ${screw(20,22,18)}${screw(580,22,33)}${screw(20,332,6)}${screw(580,332,54)}${screw(300,321,-21)}
  </svg>`

  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
  const hubs=[$('spindle0'),$('spindle1')], packs=[$('pack0'),$('pack1')]
  const preview=small.querySelectorAll('.mini-tape i')
  const names=['СТОП','ПАУЗА','ИГРАЕТ','НАЗАД','ВПЕРЁД','ЗАГРУЗКА','ОШИБКА']
  const duration=()=>Number.isFinite(tune.duration)&&tune.duration>0?tune.duration:[72,40][track]||0
  const clip=t=>Math.min(Math.max(0,t),duration())
  const clock=t=>Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0')
  const moving=()=>!tune.paused&&!tune.ended&&!tune.seeking&&tune.readyState>=2&&!waiting
  let frame=0, waiting=false, problem='', wind=null, nextSeek=null, spin=null, prevState=-1, highlight
  let visible=false, inMenu=false, inDeck=false, lastSecond=-1, lastLength=-1
  const time=()=>nextSeek??tune.currentTime
  function lighting(){
    const value=$('vol').value
    $('level83').value=value
    for(const input of [$('vol'),$('volumeNow')])input.style.setProperty('--amount',value+'%')
    const phone= Math.abs(tune.volume-value/100)>.02 && +value>0
    $('level83').value=phone?'тел.':value
    $('vol').title=phone?'Используй кнопки громкости телефона':'Громкость музыки'
  }
  function notify(message){
    problem=message
    for (const el of [$('miniStatus'),$('deckMessage')]){
      el.hidden=!message
      el.textContent=message
    }
    draw()
  }
  // Seven-segment LED counter. Only redraw the digits when a second changes.
  const segments=['M2 1H10','M11 2V9','M11 11V18','M10 19H2','M1 18V11','M1 9V2','M2 10H10']
  const patterns=[63,6,91,79,102,109,125,7,127,111].map(bits=>
    segments.map((line,i)=>'<path opacity="'+(bits&(1<<i)?1:.1)+'" d="'+line+'"/>').join(''))
  function counter(text){
    let x=0, paths=''
    for(const digit of text){
      const colon=digit===':'
      paths+='<g transform="translate('+x+' 1)">'+(colon?'<path d="M2 5v2m0 6v2"/>':patterns[digit])+'</g>'
      x+=colon?8:16
    }
    $('deckTime').innerHTML='<svg viewBox="0 0 '+x+' 22" fill="none" stroke="currentColor" stroke-width="2.1">'+paths+'</svg>'+text
  }
  function display(t,length){
    const secs=Math.floor(t), end=Math.floor(length)
    if(secs!==lastSecond||end!==lastLength){
      counter(clock(secs))
      seek.setAttribute('aria-valuetext',clock(secs)+' из '+clock(end))
      seek.disabled=!length
      lastSecond=secs;lastLength=end
    }
    const value=length?Math.round(t/length*1000):0
    if(+seek.value!==value)seek.value=value
    seek.style.setProperty('--pos',value/10+'%')
  }
  // Wound tape area is proportional to elapsed time. Integrating 1/r gives
  // the angular position of each hub without any accumulated frame drift.
  function reels(t,d){
    const frac=d?Math.min(1,Math.max(0,t/d)):0
    const still=document.body.classList.contains('still-edition')||reduceMotion.matches
    const core=56, full=121, k=full*full-core*core
    for(let i=0;i<2;i++){
      const r=Math.sqrt(core*core+k*(i?frac:1-frac))
      const theta=still?0:(i?r-core:full-r)*d*195/(full-core)
      if(inDeck){
        packs[i].setAttribute('r',r.toFixed(2))
        hubs[i].setAttribute('transform','rotate('+theta.toFixed(2)+')')
      }
      if(inMenu)preview[i].style.transform='rotate('+theta.toFixed(2)+'deg)'
    }
  }
  function renderState(mode){
    if(mode===prevState)return
    prevState=mode
    $('deckState').textContent=names[mode]
    deck.dataset.mode=['stop','pause','play','rew','fwd','wait','fail'][mode]
    small.classList.toggle('running',mode===2)
    $('play').innerHTML=icon(tune.paused?'play':'pause')
    $('play').title=tune.paused?'Воспроизвести':'Пауза'
    for(const [key,m] of [['deckRew',3],['deckFwd',4],['play',2]]){
      $(key).classList.toggle('latched',mode===m)
    }
  }
  // A short, damped double impact for the mechanical switches.
  function latch(){
    if(!fx||!+$('fxvol').value)return
    primeEffects()
    if(!fxContext)return
    try{
      const ctx=fxContext, rate=ctx.sampleRate, count=Math.round(rate*.052)
      const buffer=ctx.createBuffer(1,count,rate), pcm=buffer.getChannelData(0)
      let low=0
      for(let i=0;i<count;i++){
        const t=i/rate
        low+=.24*(Math.random()*2-1-low)
        pcm[i]=low*(Math.exp(-t*260)+(t>.021 ? .65*Math.exp(-170*(t-.021)):0))
      }
      const sample=ctx.createBufferSource(), gain=ctx.createGain()
      sample.buffer=buffer
      gain.gain.value=.0024*+$('fxvol').value
      sample.connect(gain).connect(ctx.destination)
      sample.start()
    }catch{}
  }
  for(const keys of [deck.querySelector('.keys83'),small.querySelector('.mini-keys')]){
    keys.addEventListener('pointerdown',e=>{if(e.button===0&&e.isPrimary&&e.target.closest('button'))latch()})
    keys.addEventListener('click',e=>{if(!e.detail&&e.target.closest('button'))latch()})
  }
  function movingTime(){
    return clip(wind.start+wind.dir*(performance.now()-wind.from)*.008)
  }
  function draw(){
    if(!visible)return
    const d=duration(), running=moving(), now=performance.now()
    const t=wind?.active?movingTime():time()
    display(t,d)
    let sceneTime=t
    if(spin){
      const f=Math.min(1,(now-spin.at)/spin.ms)
      sceneTime=spin.begin+(t-spin.begin)*(1-(1-f)**2)
      if(f>=1)spin=null
    }
    const winding=wind?.active?wind:spin
    renderState(problem?6:winding?(winding.dir<0?3:4):running&&t>0?2:!tune.paused?5:t>0?1:0)
    reels(sceneTime,d)
    if((winding||(running&&!document.body.classList.contains('still-edition')&&!reduceMotion.matches))&&!frame&&!document.hidden)frame=requestAnimationFrame(()=>{frame=0;draw()})
  }
  function setTime(n){
    const t=clip(n)
    if(!tune.readyState){
      nextSeek=t
      if(tune.networkState!==2){tune.preload='metadata';tune.load()}
    }else{
      nextSeek=null
      try{tune.currentTime=t}catch{notify('Не удалось перемотать эту запись.')}
    }
    draw()
  }
  function jump(dir){
    if(!duration())return
    const start=time()
    spin={begin:start,dir,at:performance.now(),ms:450}
    setTime(start+dir*10)
  }
  function release(commit=true, resume=true){
    const old=wind
    if(!old)return
    const t=old.active?movingTime():time()
    clearTimeout(old.timer)
    wind=null
    old.btn.classList.remove('pressed')
    if(old.active&&commit){
      setTime(t)
      if(resume&&old.playing)startTape()
    }
    draw()
  }
  function bindWinder(btn,dir){
    let consumed=false
    btn.addEventListener('contextmenu',event=>event.preventDefault())
    btn.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return
      consumed=false
      if(!duration())return
      release()
      btn.setPointerCapture(e.pointerId)
      btn.classList.add('pressed')
      const state=wind={btn,dir,id:e.pointerId,active:false}
      state.timer=setTimeout(()=>{
        if(state!==wind)return
        consumed=true
        Object.assign(state,{active:true,start:time(),from:performance.now(),playing:!tune.paused})
        spin=null
        tune.pause()
        draw()
      },260)
    }
    btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{
      if(wind?.id===e.pointerId)release()
    }
    btn.onclick=e=>{
      if(!consumed||!e.detail)jump(dir)
      consumed=false
    }
  }
  bindWinder($('deckRew'),-1)
  bindWinder($('deckFwd'),1)
  seek.oninput=()=>{
    const goal=duration()*(+seek.value/1000)
    const start=time()
    spin={dir:goal>start?1:-1,at:performance.now(),begin:start,ms:135}
    setTime(goal)
  }
  $('deckPrev').onclick=()=>switchTrack(track-1)
  $('deckNext').onclick=()=>switchTrack(track+1)
  $('deckStop').onclick=()=>{
    release(false)
    spin=null
    tune.pause()
    nextSeek=null
    if(tune.readyState)tune.currentTime=0
    draw()
  }
  // Give the external player the audio channel only after a deliberate tap.
  for(const record of document.querySelectorAll('#recordShelf a')){
    record.addEventListener('click',()=>{release(false);tune.pause()})
  }
  $('backToBuild').onclick=()=>archive.close()
  for(const el of [$('vol'),$('volumeNow')])el.addEventListener('input',lighting)
  tune.addEventListener('tapechange',()=>{
    release(false)
    nextSeek=spin=null
    problem='';waiting=true
    lastSecond=-1
    notify('')
    if(inDeck&&!document.body.classList.contains('still-edition')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const tray=$('cartridge')
      tray.getAnimations().forEach(a=>a.cancel())
      tray.animate([{transform:'translateY(8%)',opacity:.45},{transform:'translateY(-1%)',offset:.72},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'})
    }
  })
  tune.addEventListener('loadedmetadata',()=>{
    if(nextSeek!==null)setTime(nextSeek)
    draw()
  })
  for(const name of ['pause','seeking','seeked','playing','play','ended','waiting','canplay','timeupdate','durationchange','volumechange']){
    tune.addEventListener(name,()=>{
      if(name==='waiting')waiting=true
      if(name==='playing'||name==='canplay'||name==='seeked')waiting=false
      if(name==='play'||name==='playing'){notify('');lighting()}
      if(name!=='timeupdate'||!frame)draw()
    })
  }
  for(const name of ['error','deckfailure'])tune.addEventListener(name,()=>{
    if(!playRequest&&nextSeek===null)return
    nextSeek=null
    waiting=false
    notify('Не удалось включить запись. Выбери другой трек или проверь загрузку для офлайна.')
  })
  function refresh(){
    inDeck=archive.open&&!sound.hidden
    inMenu=shelf.open
    visible=(inDeck||inMenu)&&!document.hidden
    if(!inDeck||document.hidden)release(true,!document.hidden)
    if(!visible||!inDeck){
      if(frame)cancelAnimationFrame(frame)
      frame=0
      spin=null
    }
    if(visible){lighting();prevState=-1;draw()}
  }
  const changes=new MutationObserver(refresh)
  for(const dialog of [archive,shelf,sound])changes.observe(dialog,{attributes:true,attributeFilter:['open','hidden']})
  document.addEventListener('visibilitychange',refresh)
  addEventListener('blur',()=>release())
  refresh()
})()
