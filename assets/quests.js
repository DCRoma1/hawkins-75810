// Each mission owns its timers and device listeners for as long as its sheet is open.
;(() => {
  const pick = items => items[Math.floor(Math.random()*items.length)]
  const wrap = a => (a%360+360)%360
  const delta = (a,b) => wrap(a-b+180)-180
  const check = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>'

  window.renderQuest = (host,id,win) => {
    const root = document.createElement('div')
    root.className = 'hq hq-'+id
    host.replaceChildren(root)
    const timers = new Set(), remove = []
    let closed = false, won = false
    const active = () => !closed && !won
    function on(node,type,fn) {
      node.addEventListener(type,fn)
      remove.push(()=>node.removeEventListener(type,fn))
    }
    function later(fn,ms) {
      const t = setTimeout(()=>{timers.delete(t); if(active())fn()},ms)
      timers.add(t)
      return t
    }
    function cancel(timer) {
      clearTimeout(timer)
      timers.delete(timer)
    }
    function stopTimers() {
      timers.forEach(clearTimeout)
      timers.clear()
    }
    function onHide(fn) {
      on(document,'visibilitychange',()=>{if(document.hidden)fn()})
      on(window,'pagehide',fn)
    }
    function stop() {
      stopTimers()
      remove.splice(0).forEach(f=>f())
    }
    // A suspended or unavailable audio context must not interrupt the visual puzzle.
    function prime() { try {window.primeEffects?.()} catch {} }
    on(root,'pointerup',prime)
    on(root,'keydown',prime)
    function cue(n=0) {
      if(document.hidden)return
      try {window.softCue?.(n)?.catch?.(()=>{})} catch {}
    }
    const find = s=>root.querySelector('.hq-'+s)
    const say = msg=>{find('line').textContent=msg}
    function finish(msg) {
      if(!active())return
      won=true
      stop()
      root.classList.add('hq-won')
      root.querySelectorAll('button').forEach(b=>b.disabled=true)
      say(msg)
      win()
    }
    function layout(title,line,body,help) {
      root.innerHTML='<h2>'+title+'</h2><p class="hq-line" role="status" aria-atomic="true"></p>'+body+
        '<details><summary>Как играть</summary><p>'+help+'</p></details>'
      say(line)
    }

    function seal() {
      const pin = twig=>'<svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">'+
        '<g fill="#aebccd" stroke="#e3eaf5"><circle cx="11" cy="25" r="7"/><circle cx="29" cy="25" r="7"/><circle cx="20" cy="11" r="7"/></g>'+
        '<path d="M11 25L20 11 29 25Z" fill="#aebccd"/><circle cx="20" cy="21" r="6" fill="#2364af" stroke="#9ccffc" stroke-width="2"/>'+
        (twig?'<path d="M20 21V5m0 9 12-5M20 17 9 10" stroke="#ac5435" stroke-width="5" stroke-linecap="round" fill="none"/>':'')+'</svg>'
      layout('Соедини два мира','Переверни Изнанку так, чтобы крыши смотрели в разные стороны.',`
        <div class="hq-portal">
          <div class="hq-half"></div>
          <button type="button" class="hq-half hq-under" aria-label="Перевернуть Изнанку"></button>
          <div class="hq-rift"></div>
          <div class="hq-docks" hidden></div>
        </div>
        <button type="button" class="hq-go hq-turn">Перевернуть Изнанку</button>
        <div class="hq-pins" hidden></div>`,
        'Коснись нижнего дома, затем сдвинь его влево или коснись ещё раз. Переноси детали на такие же значки. Можно нажать на деталь, затем на место.')
      const board=find('portal'), under=find('under'), turn=find('turn')
      const rack=find('pins'), docks=find('docks')
      let stage=0, start, selected, drag, placed=0, swiped=false
      const orient=()=>{
        if(stage!==0)return
        stage=1
        board.classList.add('hq-rotated')
        under.setAttribute('aria-label','Совместить дома')
        turn.textContent='Совместить дома'
        say('Сдвинь нижний дом влево, чтобы совместить стволы деревьев.')
        cue()
      }
      function align() {
        if(stage!==1)return
        stage=2
        board.classList.add('hq-aligned')
        under.style.removeProperty('--dx')
        under.disabled=true
        turn.hidden=true
        docks.hidden=rack.hidden=false
        say('Перенеси четыре разъёма на контуры вдоль разлома.')
        cue(1)
      }
      on(turn,'click',()=>stage===0?orient():align())
      on(under,'click',e=>{
        if(stage===0)orient()
        else if(!swiped||!e.detail)align()
      })
      on(under,'pointerdown',e=>{
        if(stage!==1||!e.isPrimary||e.button!==0)return
        under.setPointerCapture(e.pointerId)
        swiped=false
        start=e.clientX
        under.classList.add('hq-moving')
      })
      on(under,'pointermove',e=>{
        if(start===undefined||!e.isPrimary)return
        const dx=(e.clientX-start)/under.clientWidth*100
        under.style.setProperty('--dx',Math.max(-3, Math.min(27,20+dx))+'%')
      })
      const reset=()=>{
        start=undefined
        under.classList.remove('hq-moving')
        under.style.removeProperty('--dx')
      }
      on(under,'pointerup',e=>{
        if(start===undefined||!e.isPrimary)return
        swiped=Math.abs(start-e.clientX)>7
        if(start-e.clientX>under.clientWidth*.09)align()
        reset()
      })
      on(under,'lostpointercapture',reset)
      on(under,'pointercancel',reset)
      function choose(button) {
        selected=button
        for(const b of rack.children)b.setAttribute('aria-pressed',String(button===b))
        say('Коснись такого же разъёма на стыке двух домов.')
      }
      function dock(target) {
        if(!selected){say('Сначала выбери разъём без пунктирной рамки.');return}
        if(target.disabled||selected.disabled)return
        if(target.dataset.type!==selected.dataset.type){
          say('Сверь форму. Для этого места нужен разъём '+(target.dataset.type==='1'?'с веткой.':'без ветки.'))
          return
        }
        selected.disabled=target.disabled=true
        selected.setAttribute('aria-pressed','false')
        selected.innerHTML=check
        selected=null
        placed++
        cue(placed-1)
        board.style.setProperty('--light',1-placed/4)
        if(placed===4)finish('Миры соединены. Разлом погас!')
        else say('Закреплено '+placed+' из 4. Добавь следующий разъём.')
      }
      function make(parent,twig,i) {
        const b=document.createElement('button')
        b.type='button'
        b.innerHTML=pin(twig)
        b.dataset.type=String(twig)
        b.setAttribute('aria-label',(parent===rack?'Разъём ':'Гнездо ')+(i+1)+(twig?' с веткой':' без ветки'))
        parent.append(b)
        return b
      }
      ;[1,0,1,0].forEach((twig,i)=>{
        const b=make(docks,twig,i)
        on(b,'click',()=>dock(b))
      })
      function stopDrag() {
        if(!drag)return
        drag.b.classList.remove('hq-moving')
        drag.b.style.transform=''
        drag=null
      }
      function interrupt() {
        if(start!==undefined)swiped=true
        reset()
        stopDrag()
      }
      onHide(interrupt)
      on(window,'blur',interrupt)
      ;[0,1,0,1].forEach((twig,i)=>{
        const b=make(rack,twig,i)
        b.setAttribute('aria-pressed','false')
        on(b,'click',e=>{if(!e.detail)choose(b)})
        on(b,'pointerdown',e=>{
          if(drag||!e.isPrimary||e.button!==0)return
          b.setPointerCapture(e.pointerId)
          choose(b)
          drag={b,x:e.clientX,y:e.clientY}
          b.classList.add('hq-moving')
        })
        on(b,'pointermove',e=>{
          if(drag?.b!==b||!e.isPrimary)return
          b.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px)'
        })
        on(b,'pointerup',e=>{
          if(drag?.b!==b||!e.isPrimary)return
          stopDrag()
          const r=docks.getBoundingClientRect()
          const col=Math.floor(4*(e.clientX-r.left)/r.width)
          if(Math.abs(e.clientY-r.top-r.height/2)<44&&docks.children[col])dock(docks.children[col])
        })
        on(b,'lostpointercapture',stopDrag)
        on(b,'pointercancel',stopDrag)
      })
    }

    function compass() {
      layout('Сигнал 1 из 3','Веди пальцем по кругу. На 100 % замри на секунду.',`
        <div class="hq-dial" role="slider" aria-label="Направление стрелки" aria-valuemin="0" aria-valuemax="359" tabindex="0">
          <i class="hq-ticks"></i><i class="hq-axis"></i>
          <svg class="hq-chart" viewBox="0 0 200 200" aria-hidden="true">
            <polyline points=""/>
            <g></g>
            <circle class="hq-ring" cx="100" cy="100" r="96" pathLength="100" transform="rotate(-90 100 100)"/>
          </svg>
          <span>С</span><span>В</span><span>Ю</span><span>З</span>
          <div class="hq-hand"><i></i></div>
          <b class="hq-lock"></b>
        </div>
        <div class="hq-bearing">
          <button type="button" class="hq-minus" aria-label="Повернуть на 5 градусов влево">−</button>
          <div class="hq-read"><span></span><b></b><div><i></i></div></div>
          <button type="button" class="hq-plus" aria-label="Повернуть на 5 градусов вправо">+</button>
        </div>
        <div class="hq-actions">
          <button type="button" class="hq-sensor">Поворот телефона</button>
          <button type="button" class="hq-help">Подсказка</button>
        </div>`,
        'Поймай три сигнала. Веди красную стрелку по кругу и следи за силой сигнала. Если она падает раньше 100 %, это может быть эхо. Точно настроить направление помогут − и + или стрелки клавиатуры. Можно разрешить доступ к датчику, положить телефон на ладонь и поворачивать его.')
      const dial=find('dial'), ctl=find('sensor'), read=find('read'), help=find('help')
      const title=root.querySelector('h2'), level=host.closest('#journey')
      const points=[], chart=find('chart'), marks=chart.querySelector('g')
      // Bearings form a triangle around the pivot. No target can start in lock.
      const first=65+Math.floor(Math.random()*47)*5
      const turn=pick([-1,1])*pick([100,110,120,130,140])
      const track=[first,wrap(first+turn),wrap(first+turn/2+180)]
      const echo=pick([-1,1])*pick([85,100,115])
      const lines=[find('line').textContent,'В эфире эхо. Ищи новый сигнал на 100 %.','Нужна точность. Доведи сигнал до 100 % с помощью − и +.']
      let stage=0, target=track[0], hint=false
      let angle=0, locking=false, hold, request=0, tracking=false, base, finger, timeout
      function clue() {
        if(!hint)return lines[stage]
        const direction=['север','северо-восток','восток','юго-восток','юг','юго-запад','запад','северо-запад'][Math.round(target/45)%8]
        return 'Курс на '+direction+'. Ищи между '+wrap(target-15)+'° и '+wrap(target+15)+'°.'
      }
      on(help,'click',()=>{
        hint=!hint
        help.textContent=hint?'Скрыть':'Подсказка'
        help.setAttribute('aria-pressed',String(hint))
        if(!locking)say(clue())
      })
      function unlock() {
        cancel(hold)
        locking=false
        dial.classList.remove('hq-found')
      }
      function paint() {
        const distance=Math.abs(delta(target,angle))
        const tolerance=Math.max([11,6,3][stage],tracking?5:0)
        const locked=distance<=tolerance
        // Exactly one true peak. The weaker echoes never start the lock timer.
        const ghost=(offset,peak)=>peak-2*Math.abs(delta(target+offset,angle))
        const strength=locked?100:Math.round(Math.max(
          98-94*(distance-tolerance)/(180-tolerance),
          stage>0?ghost(echo,78):0,stage>1?ghost(-echo,84):0))
        const degrees=wrap(Math.round(angle))
        dial.style.setProperty('--angle',angle+'deg')
        dial.style.setProperty('--heat',strength/100)
        level?.style.setProperty('--heat',strength/100)
        level?.style.setProperty('--signal','hsl('+(202-186*strength/100)+' 96% 73%)')
        dial.setAttribute('aria-valuenow',degrees)
        dial.setAttribute('aria-valuetext',degrees+'°, сигнал '+strength+' %, этап '+(stage+1)+' из 3')
        read.firstChild.textContent=degrees+'°'
        read.querySelector('b').textContent=strength+' %'
        read.querySelector('i').style.width=strength+'%'
        return locked
      }
      function record() {
        if(document.hidden){interrupt();return}
        const radians=target*Math.PI/180
        const point=[100+81*Math.sin(radians),100-81*Math.cos(radians)]
        const pin=document.createElementNS(chart.namespaceURI,'circle')
        pin.setAttribute('cx',point[0]);pin.setAttribute('cy',point[1]);pin.setAttribute('r',3)
        marks.append(pin)
        points.push(point)
        if(stage===2)points.push(points[0])
        chart.querySelector('polyline').setAttribute('points',points.join(' '))
        cue(3+stage)
        if(stage===2){
          stopSensor()
          angle+=delta(target,angle)
          paint()
          dial.tabIndex=-1
          dial.setAttribute('aria-disabled','true')
          title.textContent='Аномалия найдена'
          finish('Три сигнала сошлись. Последний азимут — '+target+'°.')
          return
        }
        unlock()
        target=track[++stage]
        hint=false
        help.textContent='Подсказка'
        help.setAttribute('aria-pressed','false')
        title.textContent='Сигнал '+(stage+1)+' из 3'
        say(clue())
        paint()
      }
      function update(v) {
        if(document.hidden)return
        angle+=delta(v,angle)
        const locked=paint()
        if(locked&&!locking) {
          locking=true
          dial.classList.add('hq-found')
          cue(2)
          say('Есть сигнал! Держи стрелку неподвижно.')
          hold=later(record,900)
        } else if(!locked&&locking) {
          unlock()
          say(clue())
        }
      }
      function stopSensor() {
        request++
        cancel(timeout)
        tracking=false
        base=undefined
        window.removeEventListener('deviceorientation',motion)
        ctl.textContent='Поворот телефона'
        ctl.disabled=false
      }
      function interrupt() {
        if(locking||tracking||ctl.disabled)say('Коснись компаса или включи поворот телефона, чтобы продолжить.')
        finger=undefined
        unlock()
        stopSensor()
      }
      onHide(interrupt)
      function motion(e) {
        if(!tracking||!active()||document.hidden)return
        const heading=e.webkitCompassHeading
        const value=Number.isFinite(heading)&&heading>=0&&heading<=360&&!(e.webkitCompassAccuracy<0)?heading:
          Number.isFinite(e.alpha)?-e.alpha:null
        if(value===null)return
        if(base===undefined) {
          base=value-angle
          say(hint?clue():'Медленно поверни телефон. На 100 % замри.')
        }
        update(value-base)
      }
      remove.push(stopSensor)
      on(ctl,'click',async()=>{
        if(tracking){stopSensor();update(angle);if(!locking)say(clue());return}
        const attempt=++request
        const fallback=()=>{
          if(request!==attempt||!active())return
          stopSensor()
          if(!locking)say('Датчик недоступен. Веди пальцем по кругу или нажимай − и +.')
        }
        try {
          const Sensor=window.DeviceOrientationEvent
          if(!Sensor)return fallback()
          ctl.disabled=true
          if(typeof Sensor.requestPermission==='function'&&await Sensor.requestPermission()!=='granted')return fallback()
          if(request!==attempt||!active())return
          tracking=true
          ctl.disabled=false
          ctl.textContent='Пальцем'
          window.addEventListener('deviceorientation',motion)
          timeout=later(()=>{if(base===undefined)fallback()},3000)
        } catch {fallback()}
      })
      function manual(v) {
        if(tracking||ctl.disabled)stopSensor()
        if(!locking&&find('line').textContent!==clue())say(clue())
        update(v)
      }
      function aim(e) {
        if(finger!==e.pointerId)return
        const r=dial.getBoundingClientRect()
        const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2
        if(Math.hypot(x,y)>18)manual(Math.atan2(x,-y)*180/Math.PI)
      }
      on(dial,'pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return
        finger=e.pointerId
        dial.setPointerCapture(finger)
        aim(e)
      })
      on(dial,'pointermove',aim)
      on(dial,'pointerup',e=>{if(e.pointerId===finger)finger=undefined})
      on(dial,'lostpointercapture',e=>{if(e.pointerId===finger)interrupt()})
      on(dial,'pointercancel',e=>{if(e.pointerId===finger)interrupt()})
      on(dial,'keydown',e=>{
        if(!e.key.startsWith('Arrow')&&!['Home','End'].includes(e.key))return
        e.preventDefault();e.stopPropagation()
        if(e.key==='Home'||e.key==='End')manual(e.key==='Home'?0:359)
        else manual(angle+(['ArrowUp','ArrowRight'].includes(e.key)?5:-5))
      })
      on(find('minus'),'click',()=>manual(angle-5))
      on(find('plus'),'click',()=>manual(angle+5))
      paint()
    }

    function letters() {
      const words={HOME:'ДОМ',HELP:'ПОМОГИ',HIDE:'ПРЯЧЬСЯ',STAY:'ОСТАНЬСЯ',BIKE:'ВЕЛОСИПЕД',LIGHT:'СВЕТ',NIGHT:'НОЧЬ',RUN:'БЕГИ',WEST:'ЗАПАД',GATE:'ПОРТАЛ'}
      const word=pick(Object.keys(words))
      const letters=[...word]
      const positions=[[332,410],[419,416],[496,418],[567,425],[646,421],[717,420],[784,421],[860,415],
        [314,508],[407,508],[481,509],[556,510],[633,507],[706,506],[770,492],[839,492],[910,494],
        [317,586],[398,585],[470,587],[549,586],[623,586],[705,586],[774,583],[849,582],[922,582]]
      layout('Запомни огни','Зажги гирлянду и повтори вспышки на лампочках с буквами.',`
        <div class="hq-wall" aria-hidden="true"><div class="hq-wallpic"><i class="hq-glow"></i></div></div>
        <div class="hq-word" lang="en"></div>
        <div class="hq-keys" role="group" aria-label="Буквы послания"></div>
        <div class="hq-actions"><button type="button" class="hq-play hq-go">Зажечь огни</button>
        <button type="button" class="hq-help">Подсказка</button></div>`,
        'Нажми «Зажечь огни». Следи за буквами на стене и лампочками под ней. Когда вспышки закончатся, коснись ламп в том же порядке. «Подсказка» зажжёт нужный огонёк.')
      const glow=find('glow'), keys=find('keys'), play=find('play'), help=find('help')
      let filled=0, playing=false
      const cells=letters.map(()=>{
        const cell=document.createElement('b')
        find('word').append(cell)
        return cell
      })
      function dim(){
        glow.classList.remove('hq-on')
        for(const b of keys.children)b.classList.remove('blink')
      }
      function light(c) {
        dim()
        for(const b of keys.children)if(b.dataset.letter===c)b.classList.add('blink')
        const [x,y]=positions[c.charCodeAt(0)-65]
        glow.style.left=x/1190*100+'%'
        glow.style.top=y/1322*100+'%'
        glow.textContent=c
        glow.classList.add('hq-on')
      }
      const pool=letters.slice()
      const deck=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(ch=>!pool.includes(ch))
      while(pool.length<6)pool.push(...deck.splice(Math.floor(Math.random()*deck.length),1))
      for(let n=pool.length-1;n>0;n--){
        const j=Math.floor(Math.random()*(n+1))
        ;[pool[n],pool[j]]=[pool[j],pool[n]]
      }
      if(pool.join('').startsWith(word))pool.unshift(pool.pop())
      function answer(c,b) {
        if(playing||b.disabled)return
        if(c!==word[filled]) {
          say('Другой огонёк. Попробуй ещё раз или нажми «Подсказка».')
          return
        }
        dim()
        b.disabled=true
        b.classList.add('used')
        cells[filled].textContent=c
        cue(filled%4)
        filled++
        if(filled===word.length)finish(word+' — «'+words[word]+'». Послание принято!')
        else say('Верно! Какая буква загорелась следующей?')
      }
      for(const c of pool){
        const b=document.createElement('button')
        b.type='button'
        b.lang='en'
        b.dataset.letter=c
        b.setAttribute('aria-label','Лампочка '+c)
        b.textContent=c
        b.disabled=true
        on(b,'click',()=>answer(c,b))
        keys.append(b)
      }
      window.styleHawkinsWire?.(keys)
      function stopPlayback() {
        playing=false
        for(const b of keys.children)b.disabled=word.slice(0,filled).includes(b.dataset.letter)
        play.disabled=help.disabled=false
        play.textContent='Повторить'
      }
      onHide(()=>{
        if(!playing)return
        stopTimers()
        stopPlayback()
        dim()
        say('Показ прервался. Нажми «Повторить» или продолжай с той же буквы.')
      })
      function blink(i,only) {
        light(word[i])
        say((only?'Следующая буква':('Огонёк '+(i+1)+' из '+word.length))+' — '+word[i])
        cue(i%4)
        later(()=>{
          if(!only)dim()
          if(!only&&i+1<word.length)later(()=>blink(i+1,false),230)
          else{
            stopPlayback()
            if(!only)say('Нажми на лампочки в порядке вспышек.')
          }
        },only?350:870)
      }
      function start(only){
        if(playing)return
        playing=true
        play.disabled=help.disabled=true
        for(const b of keys.children)b.disabled=true
        blink(only?filled:0,only)
      }
      on(play,'click',()=>start(false))
      on(help,'click',()=>start(true))
    }

    function brick() {
      const pattern=pick(['0100','1001','0010','1010','0110','0101','1101','0011'])
      const studs=[[119,22],[149,33],[89,32],[119,43],[59,42],[89,53]].map(([x,y])=>
        '<g transform="translate('+x+' '+y+')"><path d="M-11 0v-6H11v6a11 4 0 1 1-22 0" fill="#2c3644"/>'+
        '<ellipse cy="-6" rx="11" ry="4.3" fill="#637384" stroke="#d7e2ee" stroke-width=".8"/>'+
        '<ellipse cy="-6" rx="7" ry="2.6" fill="#182332" stroke="none"/></g>').join('')
      layout('Повтори ритм','Запомни четыре вспышки и повтори их короткими и длинными нажатиями.',`
        <div class="hq-modes" role="group" aria-label="Число игроков"><button type="button" aria-pressed="true">Один</button><button type="button" aria-pressed="false">Вдвоём</button></div>
        <button type="button" class="hq-lamp" aria-label="Передать вспышку" aria-description="Для длинной вспышки удерживай полсекунды">
          <svg viewBox="0 0 200 120" fill="none" stroke-linejoin="round" aria-hidden="true">
            <g stroke="#d6e3f590" stroke-width="1">
              <path d="M29 42 89 64V108L29 86Z" fill="#697787"/>
              <path d="M89 64 179 34V78L89 108Z" fill="#374454"/>
              <path d="M29 42 89 64V94L29 72Z" fill="#c1d2dd"/>
              <path d="M89 64 179 34V64L143 76 137 82 112 90 108 88 89 94Z" fill="#8196ab"/>
              <path d="M96 67 172 42V59L96 84Z" fill="#4d6076"/>
              <path d="M103 65v16m48-32v16M130 55v16" stroke-width="4" stroke="#cfdeec7d"/>
              <path d="M29 42 119 12 179 34 89 64Z" fill="#d8e4f0"/>
              ${studs}
              <g transform="translate(56 71) skewY(19)">
                <ellipse rx="17" ry="19" fill="#42516a"/>
                <ellipse cx="-3" rx="16" ry="18" fill="#738398"/>
                <ellipse cx="-3" rx="12" ry="14" fill="#2d3844"/>
                <ellipse class="hq-lens" cx="-3" rx="8" ry="10"/>
                <ellipse cx="-5" cy="-4" rx="3" ry="2" fill="#ffefdcaa" stroke="none"/>
              </g>
            </g>
          </svg>
          <span></span>
        </button>
        <div class="hq-beats" role="group" aria-label="Ритм"></div>
        <div class="hq-actions hq-lengths"><button type="button">• Короткая</button><button type="button">— Длинная</button></div>
        <button type="button" class="hq-send hq-go">Показать ритм</button>`,
        'Короткая вспышка — касание, длинная — удержание от полусекунды. Можно нажимать кнопки «Короткая» и «Длинная». Вдвоём первый игрок смотрит ритм, затем показывает его настоящим кирпичиком. Второй повторяет на телефоне.')
      const modes=find('modes'),lamp=find('lamp'),send=find('send'),lengths=find('lengths')
      const [single,pair]=modes.children
      const text=lamp.querySelector('span')
      const beats=[...pattern].map(()=>{
        const b=document.createElement('i')
        find('beats').append(b)
        return b
      })
      let phase,dual=false,entry='',press,meter
      function write(i,n){
        beats[i].className=n==='1'?'hq-long':'hq-short'
        beats[i].setAttribute('role','img')
        beats[i].setAttribute('aria-label',n==='1'?'Длинная':'Короткая')
      }
      function reset(){
        entry=''
        for(const b of beats){b.className='';b.removeAttribute('role');b.removeAttribute('aria-label')}
      }
      function mode(v) {
        phase=v
        const ready=v==='ready', show=v==='show', pass=v==='pass'
        single.disabled=pair.disabled=show
        lamp.disabled=!ready
        lengths.hidden=!ready
        send.hidden=show
        send.textContent=pass?'Скрыть и передать телефон':ready?'Показать ещё раз':'Показать ритм'
        text.textContent=ready?'Нажимай здесь':pass?'Запомни сигнал':show?'Смотри на свет':'4 вспышки'
        if(pass)say('Скрой ритм и передай телефон. Покажи сигнал настоящим кирпичиком.')
        if(ready)say(dual?'Повтори вспышки, которые покажет напарник.':'Повтори ритм на кирпичике или кнопками внизу.')
      }
      function team(value) {
        if(dual===value)return
        dual=value
        single.setAttribute('aria-pressed',String(!dual))
        pair.setAttribute('aria-pressed',String(dual))
        reset()
        mode('idle')
        say(dual?'Первый игрок, посмотри ритм втайне от напарника.':'Запомни четыре вспышки и повтори их нажатием на кирпичик.')
      }
      on(single,'click',()=>team(false))
      on(pair,'click',()=>team(true))
      function flash(i) {
        const n=pattern[i]
        lamp.classList.add('hq-on')
        write(i,n)
        say((i+1)+' из 4 · '+(n==='1'?'Длинная':'Короткая'))
        cue(n==='1'?2:0)
        later(()=>{
          lamp.classList.remove('hq-on')
          later(()=>{
            if(i<3)flash(i+1)
            else if(dual)mode('pass')
            else{reset();mode('ready')}
          },450)
        },n==='1'?950:250)
      }
      on(send,'click',()=>{
        if(phase==='show'||press)return
        reset()
        if(phase==='pass'){mode('ready');return}
        mode('show');flash(0)
      })
      function tap(n) {
        if(phase!=='ready'||press)return
        write(entry.length,n)
        entry+=n
        cue(n==='1'?2:0)
        if(entry.length===4) {
          if(entry===pattern){
            lamp.classList.add('hq-on')
            text.textContent='Есть связь!'
            finish('Все четыре вспышки совпали.')
          }else{
            const mismatch=beats.findIndex((b,i)=>entry[i]!==pattern[i])
            mode('again')
            text.textContent='Попробуй ещё'
            say('Вспышка № '+(mismatch+1)+' отличалась. Посмотри ритм ещё раз.')
          }
        }else say((n==='1'?'Длинная':'Короткая')+' · Осталось '+(4-entry.length))
      }
      on(lengths.children[0],'click',()=>tap('0'))
      on(lengths.children[1],'click',()=>tap('1'))
      function release() {
        if(!press)return
        press=null
        cancel(meter)
        lamp.classList.remove('hq-on')
        text.textContent='Нажимай здесь'
        send.disabled=single.disabled=pair.disabled=false
      }
      onHide(()=>{
        release()
        if(phase!=='show')return
        stopTimers()
        lamp.classList.remove('hq-on')
        reset()
        mode('idle')
        say('Показ прервался. Нажми «Показать ритм», чтобы посмотреть с начала.')
      })
      function begin(id) {
        press={id,time:performance.now()}
        send.disabled=single.disabled=pair.disabled=true
        lamp.classList.add('hq-on')
        text.textContent='Короткая'
        meter=later(()=>text.textContent='Длинная',500)
      }
      function end(id) {
        if(!press||press.id!==id)return
        const n=performance.now()-press.time>=500?'1':'0'
        release()
        tap(n)
      }
      on(lamp,'pointerdown',e=>{
        if(phase!=='ready'||!e.isPrimary||press||e.button!==0)return
        lamp.setPointerCapture(e.pointerId)
        begin(e.pointerId)
      })
      on(lamp,'pointerup',e=>end(e.pointerId))
      on(lamp,'keydown',e=>{
        if(e.key!==' '&&e.key!=='Enter')return
        e.preventDefault()
        if(!e.repeat&&!press&&phase==='ready')begin(e.key)
      })
      on(lamp,'keyup',e=>{
        if(e.key!==' '&&e.key!=='Enter')return
        e.preventDefault()
        end(e.key)
      })
      on(lamp,'blur',()=>{if(typeof press?.id==='string')release()})
      on(lamp,'lostpointercapture',e=>{if(press?.id===e.pointerId)release()})
      on(lamp,'pointercancel',e=>{if(press?.id===e.pointerId)release()})
      on(window,'blur',release)
      on(lamp,'click',e=>{if(!e.detail)tap('0')})
      on(lamp,'contextmenu',e=>e.preventDefault())
      mode('idle')
    }

    const games={seal,compass,letters,brick}
    games[id]()
    return ()=>{closed=true;stop();root.remove()}
  }
})()
