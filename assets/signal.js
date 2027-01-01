(() => {
  'use strict'
  const sessions = new WeakMap()
  const interrupted = new Set()
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))
  const size = 820
  const decimal = n => (n / 10).toFixed(1).replace('.', ',')
  const guides = {
    portal: ['Найди три цифры', 'Води порталом по комнате. Увидишь цифру — задержи её в центре круга.', 'Частота найдена', 'Три цифры сложились в частоту рации. Запомни 98,3 МГц.'],
    radio: ['Поймай частоту', 'Веди пальцем по экрану. По горизонтали меняй частоту, по вертикали — длину волны. Совмести волну с пунктиром.', 'Есть контакт!', 'На частоте 98,3 МГц сквозь помехи проступила гостиная Джойс.'],
    frost: ['Верни свет', 'Протри стекло пальцем. Под инеем спрятано послание.', 'Свет вернулся', 'На стекле проступило послание «Я ДОМА».'],
    flashlight: ['Найди три улики', 'Води лучом по комнате. Задержи его там, где появится золотое кольцо.', 'Все улики найдены', 'Картина, синяя лампочка и газета снова видны в свете фонаря.'],
    differences: ['Найди 5 отличий', 'Двигай границу и касайся предметов, которые изменились в Изнанке.', 'Все пять отличий найдены', 'Лампа и гирлянда погасли. Лианы добрались до стены, дивана и пола.']
  }
  // The room is a centered square cut from the two matching 9:10 photos.
  // First point is the hint location. Other points accept taps along long objects.
  const targets = {
    flashlight: [
      ['Картина', 'Посвети на картину над лампой.', [.068,.410,.074,.108]],
      ['Синяя лампочка', 'Посвети над буквой H в верхнем ряду.', [.750,.231,.075]],
      ['Газета', 'Посвети на газету слева на столе.', [.428,.767,.107,.066]]
    ],
    differences: [
      ['Гирлянда погасла.', 'Сравни огоньки гирлянды над буквами.', [.485,.26,.085], [.225,.26,.095], [.35,.236,.09], [.617,.226,.09], [.754,.229,.077], [.292,.502,.082], [.411,.51,.082], [.51,.497,.076], [.61,.51,.08], [.743,.505,.08]],
      ['В лампе больше нет света.', 'Проверь абажур лампы слева.', [.136,.554,.093,.087]],
      ['По правой стене вьются лианы.', 'Посмотри на стену справа от алфавита.', [.882,.402,.098,.17], [.846,.244,.072], [.954,.479,.06,.157]],
      ['Лоза переползла через диван.', 'Сравни обивку дивана под гирляндой.', [.425,.628,.115,.087], [.56,.679,.107,.074], [.721,.633,.114,.082]],
      ['У края ковра появился корень.', 'Загляни на пол в правом нижнем углу.', [.925,.927,.073,.089], [.798,.975,.109,.04], [.952,.842,.046,.075]]
    ]
  }
  // One hiding place per region. Keep all digits outside the initial lens.
  const hideouts = [
    [['настольную лампу',.127,.545],['постер слева',.09,.37],
     ['левый подлокотник',.267,.664],['левый край крыши',.177,.103]],
    [['верхнюю гирлянду справа',.747,.232],['правый край алфавита',.788,.427],
     ['верхнюю гирлянду слева',.327,.238],['середину крыши',.507,.11]],
    [['газету на столе',.407,.765],['правый подлокотник',.843,.668],
     ['стол справа от газеты',.642,.78],['правый край ковра',.809,.872]]
  ]
  function hideDigits() {
    return hideouts.map((region,i)=>{
      const [place,a,b]=region[Math.floor(Math.random()*region.length)]
      return ['983'[i],'Проверь '+place+'.',[a,b,.067]]
    })
  }

  function surface(n) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = n
    return canvas
  }
  async function photo(name, signal, retry) {
    const img = new Image()
    const src='assets/' + name + '.webp'
    // Reassigning the same img.src can rejoin a stalled request in Chromium.
    // Fetch is abortable and keeps the original URL for offline cache lookups.
    let url
    try {
      if(location.protocol==='file:')img.src=src
      else {
        // A service worker may still be finishing the old game's canceled fetch.
        const response=await fetch(src,{signal,cache:retry||interrupted.has(name)?'reload':'default'})
        if(!response.ok)throw new Error('Room image unavailable')
        url=URL.createObjectURL(await response.blob())
        img.src=url
      }
      await img.decode()
    } finally {
      if(url)URL.revokeObjectURL(url)
    }
    if(signal.aborted)return null
    interrupted.delete(name)
    const image = surface(size)
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    image.getContext('2d').drawImage(img, (img.naturalWidth-side)/2, (img.naturalHeight-side)/2, side, side, 0, 0, size, size)
    return image
  }
  function grain() {
    const sheet = surface(240), brush = sheet.getContext('2d')
    const dots = brush.createImageData(240,240)
    for (let i=0; i<dots.data.length; i+=4) {
      dots.data[i] = dots.data[i+1] = dots.data[i+2] = Math.random()*255
      dots.data[i+3] = 225
    }
    brush.putImageData(dots,0,0)
    return sheet
  }

  // The lettering is on the glass beneath the scratchable ice, not an overlay
  // on top of the player's strokes. It appears in the order the glass is cleared.
  function frostWindow(glass, warm, cold, grain) {
    const room=warm.getContext('2d')
    room.save()
    room.translate(410,385)
    room.rotate(-.065)
    room.translate(-303,-57)
    room.lineJoin=room.lineCap='round'
    const ink=new Path2D('M85 118 Q79 46 85 5 C-12 -1 -19 72 81 61 M63 61 L2 119 M156 130 L156 111 L275 111 L275 128 M170 111 Q192 81 190 9 L250 8 L250 109 M352 7 C281 -3 279 121 348 117 C399 115 409 2 346 6 M421 112 L430 6 L470 79 L502 7 L509 116 M531 119 L568 7 L607 115 M548 75 L593 72')
    room.shadowBlur=26;room.shadowColor='#160901'
    room.lineWidth=21;room.strokeStyle='#16090294';room.stroke(ink)
    room.shadowColor='#ff773d';room.lineWidth=14;room.strokeStyle='#ff9d5c';room.stroke(ink)
    room.lineWidth=9;room.strokeStyle='#fffae2';room.stroke(ink)
    room.restore()

    // A small, blurred reflection holds the cold room behind the ice.
    const blur=surface(110)
    blur.getContext('2d').drawImage(cold,0,0,110,110)
    glass.drawImage(blur,0,0,size,size)
    blur.width=0
    const frost=glass.createRadialGradient(410,355,120,410,410,535)
    frost.addColorStop(0,'#91c2e550')
    frost.addColorStop(.6,'#bcdff479')
    frost.addColorStop(1,'#edfbffda')
    glass.fillStyle=frost;glass.fillRect(0,0,size,size)
    glass.globalAlpha=.13;glass.drawImage(grain,0,0,size,size);glass.globalAlpha=1
    // Sixfold ice crystals grow inwards from the cold edges.
    function fern(x,y,angle,length,depth) {
      const n=depth===2?11:depth===1?6:3
      glass.moveTo(x,y)
      for(let i=0;i<n;i++){
        angle+=(Math.random()-.5)*.105
        x+=Math.cos(angle)*length/n;y+=Math.sin(angle)*length/n
        glass.lineTo(x,y)
        if(!depth || i===n-1)continue
        const side=length*(.24+.14*Math.random())*(1-i/n)
        fern(x,y,angle+Math.PI/3,side,depth-1)
        fern(x,y,angle-Math.PI/3,side,depth-1)
        glass.moveTo(x,y)
      }
    }
    glass.save()
    for(let edge=0;edge<4;edge++){
      glass.translate(size,0);glass.rotate(Math.PI/2)
      for(let i=0;i<23;i++){
        glass.beginPath()
        fern((i+Math.random())*size/23,-3,.72+Math.random()*1.7,40+Math.random()**2*200,i%3?1:2)
        glass.lineWidth=.6+Math.random()*1.2
        glass.strokeStyle='rgba(234,250,255,'+(.22+Math.random()*.45)+')'
        glass.stroke()
      }
    }
    glass.restore()
    glass.fillStyle='#eafaff9c'
    for(let i=0;i<1900;i++){
      const r=.5+Math.random()**3*2.5
      glass.fillRect(Math.random()*size,Math.random()*size,r,r)
    }
    glass.globalCompositeOperation='destination-out'
  }

  window.renderSignal = function renderSignal(host, id, win) {
    if (!Object.hasOwn(guides,id)) throw new RangeError('Unknown signal game')
    sessions.get(host)?.()
    const portal = id === 'portal', radio = id === 'radio', frost = id === 'frost'
    const flash = id === 'flashlight', diff = id === 'differences'
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.createElement('div')
    root.className = 'sg-play'
    root.dataset.game = id
    root.dataset.state = 'loading'
    root.innerHTML = `
      <div class="sg-frame">
        <button type="button" class="sg-field" disabled>
          <canvas aria-hidden="true" width="820" height="820"></canvas>
        </button>
        <div class="sg-edge" hidden aria-hidden="true">
          <span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4m8-8 4 4-4 4"/></svg></span>
        </div>
        <div class="sg-display"></div>
      </div>
      <div class="sg-lower">
        <div class="sg-track" hidden><input type="range" disabled></div>
        <div class="sg-copy" aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>
        <button type="button" class="sg-help" disabled></button>
      </div>`
    host.replaceChildren(root)
    const get = s => root.querySelector(s)
    const edge = get('.sg-edge'), field = get('.sg-field'), slider = get('input'), help = get('.sg-help')
    const head = get('h2'), text = get('p'), readout = get('.sg-display')
    const canvas = get('canvas'), c = canvas.getContext('2d')
    const [intro, prompt, victory, message] = guides[id]
    const spots = portal ? hideDigits() : targets[id] || []
    const found = new Map()
    const events = new AbortController()
    const listen = (node, name, fn) => node.addEventListener(name,fn,{signal:events.signal})
    const ice = frost ? surface(size) : null, glass = ice?.getContext('2d')
    const noise = frost || radio ? grain() : null
    const grid = 40, cells = new Uint8Array(grid * grid)
    let alive=true, won=false, ready=false, frame=0, fadeStart=0
    let warm, cold, drag=null, tuning=null, tip=-1, near=-1, holdStart=0, cursor=false
    let x=.47, y=.46, split=.5, frequency=957, progress=0, wiped=0
    // Wavelength is measured in divisions of the receiver's display.
    const carrier=983, targetLength=radio?26+Math.floor(Math.random()*20):0
    let wavelength=18, lockStart=null, waveInput, livePhase=0, lastTime=0
    const tuned=()=>Math.abs(frequency-carrier)<=1
    const matched=()=>Math.abs(wavelength-targetLength)<=1
    const quality=()=>1-clamp(Math.hypot((frequency-carrier)/46,(wavelength-targetLength)/34))
    let last='', missed=false
    let request=null, slow=0, ambient=0, opened=0
    let hint=false, staticSource=null, staticBuffer=null
    const lamps=diff ? document.createElement('span') : null
    if(diff){
      lamps.className='sg-lamps'
      lamps.setAttribute('aria-hidden','true')
      for(const shade of ['#ff7357','#ffd48a','#9ce2b3','#8acff5','#ff9779']){
        const lamp=document.createElement('i')
        lamp.style.setProperty('--lamp',shade)
        lamps.append(lamp)
      }
    }

    function cleanup() {
      if (!alive) return
      alive=false
      clearTimeout(slow)
      clearTimeout(ambient)
      if(!warm)interrupted.add('living')
      if(!flash&&!cold)interrupted.add('other')
      request?.abort()
      events.abort()
      if (frame) cancelAnimationFrame(frame)
      stopGesture()
      root.remove()
      canvas.width=0
      for (const sheet of [warm,cold,noise,ice]) if (sheet) sheet.width=0
      sessions.delete(host)
    }
    sessions.set(host,cleanup)

    if (diff || radio) {
      get('.sg-track').hidden=false
      slider.min = radio ? 943 : 0
      slider.max = radio ? 1023 : 100
      slider.value = radio ? frequency : 50
      slider.setAttribute('aria-label',radio ? 'Частота рации' : 'Граница двух миров')
      edge.hidden=!diff
      if(radio){
        const scale=document.createElement('div')
        scale.className='sg-scale'
        scale.setAttribute('aria-hidden','true')
        for(let f=95;f<=102;f++){
          const mark=document.createElement('span')
          mark.style.left=(f*10-943)*1.25+'%'
          mark.textContent=f
          scale.append(mark)
        }
        slider.before(scale)
        waveInput=document.createElement('input')
        waveInput.type='range'
        waveInput.min=16;waveInput.max=56;waveInput.value=wavelength
        waveInput.className='sg-length'
        waveInput.setAttribute('aria-label','Длина волны в делениях')
        get('.sg-frame').append(waveInput)
        listen(waveInput,'input',()=>tune(frequency,+waveInput.value))
      }
    }
    field.setAttribute('aria-label', {
      portal:'Двигай портал пальцем или стрелками. Задержись на цифре. Enter для подсказки.',
      radio:'Влево и вправо — частота. Вверх и вниз — длина волны. Настрой обе стрелками или веди по экрану. Enter для подсказки.',
      frost:'Сотри иней пальцем или стрелками. Enter протирает полосу.',
      flashlight:'Двигай фонарик пальцем или стрелками. Задержись на улике.',
      differences:'Двигай границу и касайся отличий. Стрелками наведи метку и нажми Enter.'
    }[id])

    function schedule() {
      if (alive && ready && !frame) frame=requestAnimationFrame(draw)
    }
    function status() {
      const digits=spots.map(([n],i)=>found.has(i)?n:'–')
      if(portal){
        readout.dataset.count=found.size+' / 3'
        // Keep the code away from the lens. Two thresholds avoid flicker.
        if(y<.38||y>.62)readout.classList.toggle('sg-above',y>.62)
      }
      const display = portal ? digits[0]+digits[1]+','+digits[2]+' МГц'
        : radio ? decimal(frequency)+' МГц'+(won?'':'   /   λ '+decimal(wavelength))
        : frost ? won?'Я ДОМА':progress+' %'
        : found.size+' / '+spots.length
      if(diff && ready){
        if(!lamps.isConnected)readout.replaceChildren(lamps,document.createTextNode(display))
        if(readout.lastChild.data!==display)readout.lastChild.data=display
        for(let i=0;i<lamps.children.length;i++)lamps.children[i].classList.toggle('lit',i<found.size)
      }else if(readout.textContent!==display)readout.textContent=display
      // The comparison draws its own divider. Never recolour the whole game dialog.
      if (diff) {
        slider.setAttribute('aria-valuetext','Хоукинс '+Math.round(split*100)+' %, Изнанка '+Math.round(100-split*100)+' %')
      } else {
        const tone = portal ? 1-clamp((x-.47)/.28) : radio ? quality()
          : frost ? progress/100 : found.size/3
        const color='rgb('+[Math.round(138+117*tone),Math.round(207-92*tone),Math.round(245-158*tone)].join(',')+')'
        root.closest('#journey')?.style.setProperty('--signal',color)
        if (radio) {
          slider.setAttribute('aria-valuetext',decimal(frequency)+' МГц')
          waveInput.setAttribute('aria-valuetext',decimal(wavelength)+' дел.')
        }
      }
      schedule()
    }
    function caption() {
      head.textContent=won ? victory : intro
      text.textContent=won ? message : tip>=0 ? spots[tip][1] : last || prompt
      help.hidden=won
      help.textContent=radio ? hint?'Скрыть подсказку':'Подсказка' : frost ? 'Протереть полосу'
        : tip<0 ? 'Подсказка' : portal ? 'Скрыть подсказку' : flash ? 'Направить луч' : 'Отметить отличие'
      status()
    }
    function complete() {
      if (won || !alive) return
      won=true
      root.dataset.state='won'
      cursor=false
      tip=near=-1
      clearTimeout(ambient)
      silence()
      if (frost && !motion.matches) fadeStart=performance.now()
      field.setAttribute('aria-disabled','true')
      slider.disabled=true
      if(waveInput)waveInput.disabled=true
      get('.sg-track').hidden=true
      edge.hidden=true
      caption()
      win()
    }
    function hit(a,b) {
      return spots.findIndex(([, , ...zones])=>zones.some(([u,v,r,h=r])=>Math.hypot((a-u)/r,(b-v)/h)<=1))
    }
    function collect(index,a,b) {
      if (index<0 || found.has(index) || won) return
      found.set(index,[a,b])
      near=tip=-1
      missed=false
      if (diff) last=spots[index][0]+' Ещё '+(spots.length-found.size)+'.'
      if (flash) last=spots[index][0]+'! Продолжай искать золотое кольцо.'
      if (portal) {
        help.setAttribute('aria-pressed','false')
        last='Есть цифра '+spots[index][0]+'! '+(found.size===1?'Осталось найти ещё две.':'Осталась последняя.')
      }
      if (found.size===spots.length) return complete()
      window.softCue?.(0)
      caption()
    }
    function mark(a,b) {
      const i=hit(a,b)
      if (i>=0 && !found.has(i)) return collect(i,a,b)
      last=i<0?'Здесь нет метки. Сравни источники света и ветви.':'Это отличие уже отмечено. Поищи другое.'
      missed=i<0
      caption()
    }

    function circle(u,v,r,color,width=2,fill='',fraction=1) {
      c.beginPath()
      c.arc(u,v,r,-Math.PI/2,-Math.PI/2+Math.PI*2*fraction)
      if (fill) {c.fillStyle=fill;c.fill()}
      c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
    function glow(u,v,r,color) {
      const g=c.createRadialGradient(u,v,0,u,v,r)
      g.addColorStop(0,color);g.addColorStop(1,'transparent')
      c.fillStyle=g;c.fillRect(u-r,v-r,2*r,2*r)
    }
    function photoLayer(img) { c.drawImage(img,0,0,size,size) }
    function drawPortal(now,t) {
      const u=x*size,v=y*size,r=size*.174
      c.save()
      c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.clip()
      const zoom=1.055
      c.drawImage(cold,u*(1-zoom),v*(1-zoom),size*zoom,size*zoom)
      // Uncollected digits are drawn only through the clipped lens. Passing
      // over a digit reveals it but cannot collect it during a quick sweep.
      spots.forEach(([n,,[a,b]],i)=>{
        if(found.has(i))return
        const d=Math.hypot(x-a,y-b)
        if(d>=.148)return
        c.save()
        c.globalAlpha=clamp((.148-d)/.056)
        const X=a*size,Y=b*size
        glow(X,Y,60,'#34cbff99')
        c.textAlign='center';c.textBaseline='middle';c.font='bold 70px Georgia,serif'
        c.fillStyle='#fffad7';c.shadowColor='#4cd4ff';c.shadowBlur=17
        c.lineWidth=7;c.strokeStyle='#092433';c.strokeText(n,X,Y);c.fillText(n,X,Y)
        c.restore()
      })
      const rim=c.createRadialGradient(u,v,r*.68,u,v,r)
      rim.addColorStop(0,'#0d375000');rim.addColorStop(.72,'#16405f84')
      rim.addColorStop(.92,'#7dcbf199');rim.addColorStop(1,'#f4fffff0')
      c.fillStyle=rim;c.fillRect(u-r,v-r,r*2,r*2)
      c.restore()
      c.save()
      c.translate(u,v)
      c.shadowBlur=20;c.shadowColor='#6ecfff'
      circle(0,0,r,'#d7f6ff',3)
      c.shadowBlur=0
      circle(0,0,r-11,'#b9edff5e',1.5)
      circle(0,0,r+9,'#ffd6a876',1.6)
      c.rotate(t*.11)
      c.lineCap='round'
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9
        c.lineWidth=i%3===0?4:2
        c.strokeStyle=i%2?'#ffd0a7c9':'#edfbffdd'
        c.beginPath();c.arc(0,0,r+(i%2?8:-10),a,a+.16+.11*Math.sin(i+t));c.stroke()
      }
      for(let i=0;i<38;i++){
        const age=(t*.43+i*.618)%1,a=i*2.4+age*.32
        const d=r+age*age*(28+(i%5)*11)
        const px=Math.sin(a)*d,py=Math.cos(a)*d-age*18
        c.globalAlpha=Math.sin(Math.PI*age)
        c.strokeStyle=i%4?'#b5eaff':'#ffae7e'
        c.lineWidth=1.4+i%3
        c.beginPath();c.moveTo(px,py);c.lineTo(px-3*Math.cos(a),py+2+3*Math.sin(a));c.stroke()
      }
      c.restore()
      if(near<0){
        circle(u,v,6,'#e0faffba')
      }else if(!won){
        const phase=clamp((now-holdStart)/540)
        circle(u,v,r-5,'#ffd884',8,'',phase)
        if(phase>=1){
          const [a,b]=spots[near][2]
          collect(near,a,b)
        }
        else schedule()
      }
    }
    function drawRadio(now,t) {
      if(won)return
      const amount=1-quality()
      const elapsed=lastTime?clamp((now-lastTime)/1000,0,.09):0
      lastTime=now
      const matching=lockStart!==null
      const lock=lockStart===null?0:clamp((now-lockStart)/900)
      if(lock>=1){
        frequency=carrier;wavelength=targetLength
        slider.value=frequency;waveInput.value=wavelength
        return complete()
      }
      // Beat against the reference carrier. Detuning changes the rate of drift,
      // vertical movement changes the horizontal spacing of the crests.
      const detuning=tuned()?0:(frequency-carrier)/40
      livePhase=(livePhase+elapsed*detuning*14)%(2*Math.PI)
      const shift=detuning?Math.sign(detuning)*(.4+1.9*Math.abs(detuning))+
        (motion.matches?0:Math.sin(livePhase)*Math.min(.95,3*Math.abs(detuning))):0
      const drift=Math.floor(t*11)
      c.save()
      c.globalAlpha=amount;photoLayer(cold)
      c.globalAlpha=amount*.245
      c.drawImage(noise,(frequency+drift*37)%47,(frequency+drift*23)%53,186,186,0,0,size,size)
      c.globalAlpha=1
      const glass=c.createLinearGradient(0,0,0,size)
      glass.addColorStop(0,'#031315b3');glass.addColorStop(.2,'#00191f48')
      glass.addColorStop(.35,'#001617c4');glass.addColorStop(.75,'#001617e0')
      glass.addColorStop(1,'#05181bdc')
      c.fillStyle=glass;c.fillRect(0,0,size,size)
      const mid=429
      c.fillStyle='#000b112f'
      for(let i=0;i<size;i+=6)c.fillRect(0,i,size,2)
      c.fillStyle='#72ffe11f'
      for(let j=-5;j<=5;j++)c.fillRect(409+j*82,234,2,390)
      for(let j=-2;j<=2;j++)c.fillRect(0,mid+j*82,size,2)
      c.fillStyle='#a3ffe974'
      for(let j=0;j<=50;j++)c.fillRect(j*16.4,mid-(j%5?3:7),2,j%5?6:14)
      for(let j=-11;j<=11;j++)c.fillRect(406,mid+j*16.4,8,2)
      function trace(length,phase,reference){
        c.save()
        const ink=reference?'#ffd28c':matching?'#c2ffd7':'#65fcf0'
        c.beginPath()
        for(let i=0;i<=size;i+=2){
          const v=mid-134*Math.sin((i-410)*Math.PI*2/(8.2*length)+phase)
          if(!i)c.moveTo(i,v);else c.lineTo(i,v)
        }
        c.lineCap='round';c.strokeStyle=ink
        if(reference){
          c.lineWidth=4;c.setLineDash([12,13]);c.stroke()
        }else{
          c.shadowColor=ink;c.shadowBlur=20;c.lineWidth=6;c.stroke()
          c.shadowBlur=0;c.strokeStyle='#edfffd';c.lineWidth=2;c.stroke()
        }
        c.restore()
      }
      trace(targetLength,0,true)
      trace(matched()?targetLength:wavelength,shift,false)
      // The short rail follows the vertical control even under the fingertip.
      c.fillStyle='#e0fff65e';c.fillRect(795,164,2,472)
      c.fillStyle=matched()?'#ffce8f':'#a7fff6'
      c.fillRect(781,161+(56-wavelength)*11.8,28,6)
      c.font='bold 33px monospace';c.textAlign='left'
      c.shadowColor='#001319';c.shadowBlur=6
      c.fillStyle='#ffe2ab';c.fillText(matching?'СВЯЗЬ':tuned()&&matched()?'ПАУЗА':'СИГНАЛ',35,80)
      c.fillStyle='#edfffc';c.textAlign='right'
      c.fillText(Math.round(100*(matching?lock:quality()))+'%',785,80)
      c.shadowBlur=0
      const level=matching?lock:quality()
      for(let i=0;i<24;i++){
        c.fillStyle=i/24<level?(matching?'#ffd690':'#81ffe4'):'#c9fff540'
        c.fillRect(203+i*19,54,13,26)
      }
      c.restore()
      if(lockStart!==null)schedule()
    }
    // A shadow reaches into the room in the gaps between the flashlight sweeps.
    // It retreats when lit and is never drawn over a clue.
    function shadows(t,u,v,r) {
      if(!t)return
      const cycle=Math.floor(t/5.8), phase=clamp((t%5.8-.8)/2.6)
      if(phase<=0||phase>=1)return
      const left=cycle%2===1
      const edge=left?0:size
      const level=size*(left?.68:.36)
      const amount=Math.sin(phase*Math.PI)*clamp((Math.hypot(edge-u,level-v)-r)/180)
      if(amount<.03)return
      c.save();c.translate(edge,level);c.scale(left?1:-1,1)
      glow(60,0,227,'rgba(107,170,222,'+(.28*amount)+')')
      for(let j=0;j<4;j++){
        const length=amount*(240-31*j)
        const lift=47*Math.sin(j*1.3+t*2.6)
        c.save()
        c.translate(0,(j-1.5)*37)
        c.beginPath();c.moveTo(-14,-14)
        c.bezierCurveTo(85,45-lift, length*.7,lift-21, length,lift)
        c.bezierCurveTo(length*.73,lift-12, 76,72-lift, -14,15)
        c.fillStyle='#020610';c.fill()
        c.strokeStyle='#8acff52d';c.lineWidth=1.5;c.stroke()
        c.restore()
      }
      c.restore()
    }
    function drawBeam(now,t) {
      if(won)return
      const u=x*size,v=y*size,r=size*.215
      const beam=c.createRadialGradient(u,v,r*.42,u,v,r*1.12)
      beam.addColorStop(0,'#05060900');beam.addColorStop(.36,'#03071122')
      beam.addColorStop(.77,'#020714c9');beam.addColorStop(1,'#030610e7')
      c.fillStyle=beam;c.fillRect(0,0,size,size)
      shadows(t,u,v,r)
      glow(u,v,r,'#ffebaf38')
      c.fillStyle='#fff2c780'
      for(let i=0;i<60;i++){
        const a=(i*31+Math.sin(i+t)*14)%size,b=(i*113+size-(t*15)%size)%size
        if(Math.hypot(u-a,v-b)<r*.94)c.fillRect(a,b,1+i%3,1+i%3)
      }
      circle(u,v,5,'#fff3c5ab')
      if(near>=0){
        const i=near,[a,b]=spots[i][2]
        const phase=clamp((now-holdStart)/380)
        circle(a*size,b*size,39,'#ffedb288',3)
        circle(a*size,b*size,39,'#ffed9b',6,'',phase)
        if(phase>=1)collect(i,a,b)
        else schedule()
      }
    }
    function marks() {
      spots.forEach(([symbol,,[a,b]],i)=>{
        if(found.has(i)){
          const [u,v]=found.get(i)
          const X=clamp(u,.05,.95)*size,Y=clamp(v,.05,.95)*size
          const tone=flash?'#ffdc89':portal?'#a6edff':'#a6ffe0'
          glow(X,Y,67,tone+'80')
          circle(X,Y,32,tone,3,'#031522e8')
          c.fillStyle='#f4fcff';c.font='bold 41px system-ui';c.textAlign='center';c.textBaseline='middle'
          c.fillText(portal?symbol:'✓',X,Y)
        }else if(!portal && i===tip){
          glow(a*size,b*size,87,'#fff2a2cb')
          circle(a*size,b*size,46,'#fff9cd',4);circle(a*size,b*size,57,'#fff9cd99')
        }
      })
    }
    function draw(now) {
      frame=0
      if(!alive||document.hidden)return
      clearTimeout(ambient)
      const t=motion.matches||won?0:Math.max(0,now-opened)/1000
      photoLayer(warm)
      if(portal&&!won)drawPortal(now,t)
      if(radio)drawRadio(now,t)
      if(frost){
        const opacity=won?fadeStart?clamp(1-(now-fadeStart)/500):0:1
        if(opacity>0){c.globalAlpha=opacity;photoLayer(ice);c.globalAlpha=1}
        if(won && opacity>0)schedule()
        if(won)for(const [a,b] of [[.22,.26],[.35,.235],[.488,.258],[.75,.24],[.13,.555]]) glow(size*a,size*b,85,'#ffbf5194')
        if(cursor)circle(x*size,y*size,60,'#fff9')
      }
      if(flash)drawBeam(now,t)
      if(!alive)return
      if(diff){
        edge.style.setProperty('--sg-cut',100*split+'%')
        const offset=Math.round(split*size)
        if(offset<size)c.drawImage(cold,offset,0,size-offset,size,offset,0,size-offset,size)
        if(cursor||missed)circle(x*size,y*size,20,missed?'#ffa58a':'white',4,'#111a')
      }
      marks()
      // Mobile battery: only the moving effects tick at idle, never the full UI.
      if(!won&&!frame&&!document.hidden&&!motion.matches&&(flash||portal||radio))
        ambient=setTimeout(schedule,radio?76:58)
    }

    // Measure the same trail on a small grid. No GPU-to-CPU canvas readback on touch.
    function wipe(u,v,a,b) {
      const pieces=Math.max(1,Math.ceil(Math.hypot(a-u,b-v)/.05))
      const r=size*.154
      for(let k=1;k<=pieces;k++){
        const px=u+(a-u)*k/pieces,py=v+(b-v)*k/pieces
        const X=px*size,Y=py*size
        const brush=glass.createRadialGradient(X,Y,r*.62,X,Y,r)
        brush.addColorStop(0,'#000');brush.addColorStop(1,'#0000')
        glass.fillStyle=brush;glass.fillRect(X-r,Y-r,r*2,r*2)
        for(let j=0;j<cells.length;j++){
          if(cells[j])continue
          const dx=(j%grid+.5)/grid-px,dy=(Math.floor(j/grid)+.5)/grid-py
          if(dx*dx+dy*dy<.124**2){cells[j]=1;wiped++}
        }
      }
      progress=Math.min(100,Math.floor(wiped/(cells.length*.64)*100))
      if(progress===100)complete();else status()
    }
    function wipeStrip() {
      let row=0,best=-1
      for(let i=0;i<5;i++){
        const left=cells.length*i/5,right=cells.length*(i+1)/5
        let count=0
        for(let j=left;j<right;j++)count+=1-cells[j]
        if(count>best){best=count;row=i}
      }
      y=.1+.2*row
      wipe(0,y,1,y)
    }
    // Brief filtered static while turning the dial. Respect the app's FX switch
    // and use its existing context, so muted sessions never start audio here.
    function silence() {
      if(!staticSource)return
      try{staticSource.stop()}catch{}
      staticSource=null
    }
    function hiss(delta) {
      if(delta<3)return silence()
      if(staticSource)return
      try{
        if(typeof fx==='undefined'||!fx)return
        const level=Number(document.getElementById('fxvol')?.value)/100
        if(!level)return
        primeEffects()
        const ctx=fxContext
        if(ctx?.state!=='running')return
        if(!staticBuffer){
          staticBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.14),ctx.sampleRate)
          const samples=staticBuffer.getChannelData(0)
          let value=0
          for(let i=0;i<samples.length;i++){
            value=.63*value+.37*(2*Math.random()-1)
            samples[i]=value*Math.sin(Math.PI*i/samples.length)
          }
        }
        const src=ctx.createBufferSource(),amp=ctx.createGain()
        src.buffer=staticBuffer
        amp.gain.value=.082*level*clamp(delta/28)
        src.connect(amp);amp.connect(ctx.destination)
        src.onended=()=>{src.disconnect();amp.disconnect();if(src===staticSource)staticSource=null}
        src.start()
        staticSource=src
      }catch{}
    }
    function tune(n,length=wavelength) {
      if(!ready||won)return
      frequency=clamp(Math.round(n),943,1023)
      wavelength=clamp(Math.round(length),16,56)
      slider.value=frequency
      waveInput.value=wavelength
      const matching=tuned()&&matched()
      if(matching)lockStart??=performance.now()
      else lockStart=null
      hiss(matching?0:(1-quality())*34)
      tuneMessage()
      status()
    }
    function tuneMessage(){
      const feedback=lockStart!==null?'Волны совпали. Не меняй настройку…':
        tuned()&&matched()?'Пауза. Коснись шкалы, чтобы продолжить.':
        hint?'Частота 98,3 МГц. Длина волны '+decimal(targetLength)+' дел. Совмести линии на экране.':
        tuned()?'Частота поймана. Меняй длину волны движением вверх или вниз.':
        matched()?'Длина волны совпала. Осталось подстроить частоту по горизонтали.':prompt
      if(text.textContent!==feedback)text.textContent=feedback
    }
    function divide(a) {
      split=clamp(a)
      slider.value=Math.round(split*100)
      missed=false
      status()
    }
    function move(a,b,start=false) {
      if(!ready||won)return
      const u=x,v=y
      x=clamp(a);y=clamp(b)
      if(radio)return tune(943+x*80,56-y*40)
      if(frost)return wipe(start?x:u,start?y:v,x,y)
      if(portal||flash){
        const i=hit(x,y)
        const target=found.has(i)?-1:i
        if(target!==near){near=target;holdStart=performance.now()}
      }
      status()
    }
    function pointer(e) {
      const r=field.getBoundingClientRect()
      return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]
    }
    function stopGesture() {
      silence()
      if (drag && field.hasPointerCapture(drag.id)) field.releasePointerCapture(drag.id)
      if (tuning!==null && slider.hasPointerCapture(tuning)) slider.releasePointerCapture(tuning)
      drag=null
      tuning=null
      if(lockStart!==null){
        lockStart=null
        if(alive&&!won){tuneMessage();schedule()}
      }
      if (near>=0) {near=-1;schedule()}
    }
    // A hidden tab must never finish a lock. After a system interruption the
    // still-tuned receiver needs a fresh lock even without another pointermove.
    function resume(){
      if(!alive||document.hidden||won)return
      if(radio&&ready&&tuned()&&matched()&&lockStart===null)tune(frequency)
      else schedule()
    }
    listen(window,'focus',resume)
    listen(window,'pageshow',resume)
    listen(document,'resume',resume)
    listen(window,'blur',stopGesture)
    listen(window,'pagehide',stopGesture)
    listen(document,'freeze',stopGesture)
    listen(document,'visibilitychange',()=>{
      if(document.hidden){stopGesture();clearTimeout(ambient)}
      else resume()
    })
    listen(motion,'change',schedule)
    listen(matchMedia('(orientation: portrait)'),'change',()=>{stopGesture();resume()})
    // On a fast swipe Chromium can suppress the next menu tap as a fling stop.
    // Only the active playfield owns touch gestures. Buttons and sliders stay native.
    field.addEventListener('touchstart',e=>{
      if(ready && !won && e.cancelable)e.preventDefault()
    },{passive:false,signal:events.signal})
    listen(field,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag||!ready||won)return
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
      cursor=missed=false
      field.setPointerCapture(e.pointerId)
      if(!diff)move(...pointer(e),true)
    })
    listen(field,'pointermove',e=>{
      if(!drag||e.pointerId!==drag.id||won)return
      if(diff){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true
        if(drag.moved)divide(pointer(e)[0])
      }else move(...pointer(e))
    })
    function release(e) {
      if(!drag||e.pointerId!==drag.id)return
      if(e.type!=='pointerup'){stopGesture();return}
      const {moved,x:startX,y:startY}=drag
      drag=null
      if(won)return
      const [a,b]=pointer(e)
      if(diff){
        if(moved||Math.hypot(e.clientX-startX,e.clientY-startY)>6)divide(a)
        else{x=a;y=b;mark(a,b)}
      }else if(x!==a || y!==b)move(a,b)
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(field,event,release)
    listen(field,'keydown',e=>{
      if(!ready||won)return
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(!d)return
      e.preventDefault();e.stopPropagation()
      cursor=true;missed=false
      if(radio)tune(frequency+d[0],wavelength-d[1])
      else move(x+d[0]*.05,y+d[1]*.05)
    })
    listen(field,'click',e=>{
      if(e.detail||!ready||won)return
      if(diff)mark(x,y)
      else help.click()
    })
    listen(slider,'input',()=>{
      if(!won)radio?tune(+slider.value):divide(+slider.value/100)
    })
    listen(slider,'change',()=>{if(radio)tune(+slider.value)})
    // iOS may only focus a range when the first tap lands away from its thumb.
    if(radio){
      const here=e=>{
        const r=slider.getBoundingClientRect()
        return 943+80*clamp((e.clientX-r.left-4)/(r.width-8))
      }
      listen(slider,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||won)return
        e.preventDefault()
        tuning=e.pointerId
        slider.setPointerCapture(tuning)
        if(e.pointerType==='mouse')slider.focus({preventScroll:true})
        tune(here(e))
      })
      listen(slider,'pointermove',e=>{
        if(e.pointerId===tuning)tune(here(e))
      })
      listen(slider,'pointerup',e=>{
        if(e.pointerId!==tuning)return
        tuning=null
        tune(here(e))
      })
      listen(slider,'pointercancel',()=>{tuning=null})
      listen(slider,'lostpointercapture',()=>{tuning=null})
    }
    listen(help,'click',()=>{
      if(!alive||won)return
      if(!ready)return load()
      cursor=missed=false
      if(radio){
        hint=!hint
        root.classList.toggle('sg-hint',hint)
        help.setAttribute('aria-pressed',String(hint))
        help.textContent=hint?'Скрыть подсказку':'Подсказка'
        return tuneMessage()
      }
      if(frost)return wipeStrip()
      if(portal){
        tip=tip<0?spots.findIndex((_,i)=>!found.has(i)):-1
        help.setAttribute('aria-pressed',String(tip>=0))
        return caption()
      }
      if(tip===-1){
        tip=spots.findIndex((_,i)=>!found.has(i))
        if(diff)divide(spots[tip][2][0]>.45 ? .26 : .74)
        caption()
      }else{
        const [a,b]=spots[tip][2]
        if(diff)mark(a,b);else move(a,b)
      }
    })
    async function load() {
      clearTimeout(slow)
      const retry=request!==null
      request?.abort()
      request=new AbortController()
      const {signal}=request
      field.disabled=help.disabled=true
      root.dataset.state='loading'
      caption()
      help.hidden=true
      field.setAttribute('aria-busy','true')
      readout.setAttribute('role','status')
      readout.textContent='Загружаю комнату…'
      // A slow connection is not an error. Keep waiting unless the player retries.
      slow=setTimeout(()=>{
        if(signal.aborted || ready)return
        text.textContent='Загрузка идёт медленно. Можно подождать или попробовать ещё раз.'
        help.textContent='Повторить загрузку'
        help.disabled=help.hidden=false
      },6000)
      try {
        await Promise.all([
          warm || photo('living',signal,retry).then(img=>{if(!signal.aborted)warm=img}),
          flash || cold || photo('other',signal,retry).then(img=>{if(!signal.aborted)cold=img})
        ])
      } catch {
        if(signal.aborted)return
        request.abort()
        root.dataset.state='error'
        head.textContent='Комната не загрузилась'
        text.textContent='Проверь подключение или загрузку схем для офлайна.'
        help.textContent='Повторить'
        help.disabled=help.hidden=false
        return
      } finally {
        if(alive && request.signal===signal){
          clearTimeout(slow)
          field.removeAttribute('aria-busy')
          readout.removeAttribute('role')
        }
      }
      if(signal.aborted)return
      if(frost)frostWindow(glass,warm,cold,noise)
      opened=performance.now()
      ready=true
      field.disabled=slider.disabled=help.disabled=false
      root.dataset.state='ready'
      caption()
    }
    listen(window,'online',()=>{if(root.dataset.state==='error')load()})
    load()
    return cleanup
  }
})()
