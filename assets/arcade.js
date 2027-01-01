// Offline adaptations. Source links, copyright and licenses in arcade-MIT.txt.
;(()=>{
 const artNames=['Портал','Рация','Иней','Фонарь','Компас','Дом','Огни','Кирпичик','Разлом','Велосипед','Фото','Монитор']
 function cover(n){
  const frame=el('span','arc-cover'),pic=el('span')
  frame.setAttribute('aria-hidden','true')
  pic.style.setProperty('--ix',n%3)
  pic.style.setProperty('--iy',Math.floor(n/3))
  frame.append(pic)
  return frame
 }
 window.gameCover=cover
 const fx=n=>{try{window.softCue?.(n)}catch{}}
 function memory(root,win){
  // Lucas Antonio's firstCard / secondCard matching logic, scoped to one session.
  // Native buttons, shuffled with Fisher–Yates. Disconnected games own no timers.
  const heading=el('h2','','Найди двойников')
  const line=el('p','arc-line','Открывай по два снимка. Найди все шесть пар.')
  line.setAttribute('role','status')
  const grid=el('div','pair-grid')
  const bottom=el('div','pair-bottom')
  const amount=el('b','','0 / 6'), turns=el('span','','Ходов 0')
  bottom.append(amount,turns)
  let firstCard,secondCard,timer,solved=0,tries=0
  function shuffle(deck){
   for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
   }
   return deck
  }
  const rememberView=(card,open)=>{
   card.classList.toggle('is-open',open)
   card.setAttribute('aria-label',open?artNames[card.dataset.image]:'Снимок '+card.dataset.slot)
   card.setAttribute('aria-pressed',String(open))
  }
  function hidePair(){
   if(!secondCard)return
   clearTimeout(timer)
   rememberView(firstCard,false);rememberView(secondCard,false)
   firstCard=secondCard=null
  }
  function checkCards(){
   turns.textContent='Ходов '+(++tries)
   if(firstCard.dataset.image===secondCard.dataset.image){
    for(const card of [firstCard,secondCard]){
     card.classList.add('paired')
     card.disabled=true
    }
    firstCard=secondCard=null
    amount.textContent=++solved+' / 6'
    if(solved===6){
     line.textContent='Все снимки совпали. Ходов — '+tries+'.'
     win()
    }else{
     line.textContent='Есть пара! Осталось найти '+(6-solved)+'.'
     fx(2)
    }
   }else{
    line.textContent='Разные снимки. Запомни, где они лежат.'
    timer=setTimeout(hidePair,950)
   }
  }
  function revealCard(card){
   if(card.disabled||card===firstCard||card===secondCard)return
   hidePair()
   rememberView(card,true)
   if(!firstCard){
    firstCard=card;fx(5)
    line.textContent='Теперь найди такой же снимок.'
   }else{secondCard=card;checkCards()}
  }
  const picks=shuffle([0,1,2,3,4,5,6,7,8,9,11]).slice(0,6)
  shuffle([...picks,...picks]).forEach((n,i)=>{
   const c=action('','pair',()=>revealCard(c))
   c.dataset.image=n;c.dataset.slot=i+1
   const front=el('span','pair-face')
   front.append(cover(n),el('span','pair-label',artNames[n]))
   const back=el('span','pair-back')
   back.innerHTML='<svg viewBox="0 0 58 43" width="55" height="44" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><circle cx="29" cy="19" r="15"/><path d="M2 32h54M4 29h50M6 26h46M13 23l7-9 9 10 5-6 7 5M16 35h26m-22 3h18"/></svg>'
   c.append(back,front)
   rememberView(c,false)
   grid.append(c)
  })
  root.append(heading,line,grid,bottom)
  return ()=>clearTimeout(timer)
 }
 function scope(root,win){
  // Jump and AABB collision logic adapted from Lucas Zaquine's Player class.
  // One fixed simulation step is 1/60 s regardless of the display refresh rate.
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const W=720,H=510,floor=356
  class Block{
   constructor(x,y,width,height){Object.assign(this,{x,y,width,height})}
   left(){return this.x}
   right(){return this.x+this.width}
   top(){return this.y}
   bottom(){return this.y+this.height}
   hits(other){
    return !(this.bottom()<other.top()||this.top()>other.bottom()||
      this.right()<other.left()||this.left()>other.right())
   }
  }
  class Pulse extends Block{
   constructor(){super(142,floor-20,20,20);this.speedY=0;this.jumpForce=16.4;this.grounded=true;this.jumpTimer=0}
   jump(){
    if(this.grounded){this.jumpTimer=1;this.speedY=-this.jumpForce;this.grounded=false;fx(1)}
    else if(this.jumpTimer>0&&this.jumpTimer<6){this.jumpTimer++;this.speedY=-this.jumpForce-this.jumpTimer/50}
   }
   advance(){
    this.y+=this.speedY
    if(this.bottom()<floor){this.speedY+=.88;this.grounded=false}
    else{this.speedY=0;this.grounded=true;this.y=floor-this.height;this.jumpTimer=0}
   }
  }
  const title=el('h2','','Спаси сигнал')
  const note=el('p','arc-line')
  note.setAttribute('role','status')
  const set=el('div','osc'),glass=el('canvas')
  glass.width=W;glass.height=H
  const button=action('','osc-screen',e=>{if(e.detail===0){if(mode==='run')jump();else begin()}})
  button.setAttribute('aria-label','Перепрыгнуть помеху')
  button.append(glass)
  const deck=el('div','osc-deck')
  const meter=el('strong','','0 / 7'),bulb=el('i')
  deck.append(bulb,el('span','','CH  83'),el('i','vents'),meter)
  set.append(button,deck)
  const controls=el('div','osc-controls')
  const main=action('Начать','jbutton osc-main',event=>{
   if(mode!=='run')begin()
   else if(!event.detail)jump()
  })
  main.onpointerdown=e=>{
   if(!e.isPrimary||mode!=='run')return
   main.setPointerCapture(e.pointerId)
   hold=true;jump()
  }
  main.onpointerup=main.onlostpointercapture=main.onpointercancel=()=>{hold=false}
  const pause=action('Пауза','osc-pause',()=>suspend())
  pause.hidden=true
  controls.append(main,pause)
  root.append(title,note,set,controls)
  const c=glass.getContext('2d'),trail=[]
  let player,mode='idle',blocks=[],hits=0,passed=0,anim=0,clock=0,acc=0,hold=false
  const marks=[0,368,814,1198,1540,1828,2166]
  const speed=reduced?4.4:5.35
  function reset(){
   hits=passed=0;player=new Pulse()
   trail.length=0
   blocks=marks.map((offset,i)=>{
    const height=[55,82,62,96,80,68,93][i]
    return new Block(645+offset,floor-height,25+i%3*6,height)
   })
   note.textContent='Коснись экрана, чтобы перепрыгнуть помеху. Пройди семь участков, сохранив пять сигналов.'
   meter.textContent='0 / 7'
  }
  function stroke(color,width=2){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function draw(){
   c.fillStyle='#031c1d';c.fillRect(0,0,W,H)
   c.beginPath()
   for(let i=0;i<W;i+=36){c.moveTo(i,0);c.lineTo(i,H)}
   for(let y=0;y<H;y+=36){c.moveTo(0,y);c.lineTo(W,y)}
   stroke('#27615b80',1)
   c.font='bold 23px monospace';c.fillStyle='#9efadc'
   c.fillText('CH 83   /   '+String(passed).padStart(2,'0')+' : 07',36,55)
   for(let i=0;i<3;i++){c.fillStyle=i<hits?'#394b47':'#ffb177';c.fillRect(568+38*i,39,25,12)}
   // The band follows the jump timing even when reduced motion slows the trace.
   const lead=player.right()+speed*16,wide=speed*13
   c.fillStyle='#b2ffe017';c.fillRect(lead,floor-165,wide,164)
   c.fillStyle='#bcffe6';c.fillRect(lead,floor+7,wide,5)
   c.save()
   c.shadowColor='#55f1c1';c.shadowBlur=12
   c.beginPath();c.moveTo(0,floor)
   for(let i=0;i<144;i++){
    const y=trail[trail.length-1-Math.round((143-i)/speed)]??floor
    c.lineTo(i,y)
   }
   c.lineTo(player.x+10,player.y+10)
   stroke('#8effd5',5)
   c.beginPath();c.moveTo(152,floor);c.lineTo(W,floor);stroke('#538579',2)
   c.beginPath();c.arc(player.x+10,player.y+10,14,0,Math.PI*2);c.fillStyle='#edffef';c.fill()
   c.shadowColor='#ff5320'
   for(const a of blocks){
    if(a.x>W+10||a.right()<0)continue
    c.beginPath();c.moveTo(a.x-10,floor)
    c.lineTo(a.x+a.width*.22,a.y+12);c.lineTo(a.x+a.width*.53,a.y+a.height*.66)
    c.lineTo(a.right()-3,a.y);c.lineTo(a.right()+8,floor)
    stroke(a.bad?'#b86e59':'#ff8659',6)
   }
   c.restore()
   for(let k=0;k<7;k++){
    c.fillStyle=k>=passed?'#254945':blocks[k].bad?'#ff754c':'#a3ffe0'
    c.fillRect(44+k*93,442,76,13)
   }
   for(let y=0;y<H;y+=5){c.fillStyle='#0002';c.fillRect(0,y,W,2)}
  }
  function stop(){
   cancelAnimationFrame(anim);clock=0;acc=0;hold=false
   pause.hidden=true
  }
  function suspend(){
   if(mode!=='run')return
   stop();mode='pause';main.textContent='Продолжить'
   note.textContent='Сигнал на паузе.'
  }
  function jump(){
   if(mode!=='run')return
   if(player.grounded)player.jump()
  }
  function begin(){
   if(mode==='done'||mode==='run')return
   if(mode!=='pause')reset()
   mode='run';pause.hidden=false;main.textContent='Прыжок'
   note.textContent='Прыгай, когда помеха дойдёт до светлой полосы. Удерживай для высокого прыжка.'
   anim=requestAnimationFrame(tick)
  }
  function physics(){
   if(hold&&player.jumpTimer>0)player.jump()
   player.advance()
   trail.push(player.y+10)
   if(trail.length>60)trail.shift()
   for(const a of blocks){
    a.x-=speed
    // Keep the glowing halo outside the hitbox. A rough edge should be forgiving.
    if(!a.bad&&player.hits(a)&&player.bottom()>a.top()+6&&
       player.right()>a.left()+4&&player.left()<a.right()-4){a.bad=true;hits++;fx(5)}
    if(!a.past&&a.right()<player.x){
     a.past=true;passed++
     meter.textContent=(passed-hits)+' / 7'
     if(!a.bad)fx(0)
    }
   }
   if(hits>=3||passed===7){
    stop()
    if(hits<3){
     mode='done';note.textContent='Канал открыт. До станции дошло '+(7-hits)+' из 7 сигналов.'
     controls.hidden=true;button.disabled=true;win()
    }else{
     mode='lost';note.textContent='Связь прервалась. Попробуй прыгнуть у светлой полосы.'
     main.textContent='Ещё раз'
    }
   }
  }
  function tick(now){
   if(mode!=='run')return
   if(!clock)clock=now
   acc+=Math.min(now-clock,72);clock=now
   while(acc>=1000/60&&mode==='run'){acc-=1000/60;physics()}
   draw()
   if(mode==='run')anim=requestAnimationFrame(tick)
  }
  button.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   if(mode!=='run'){begin();return}
   button.setPointerCapture(e.pointerId)
   hold=true;jump()
  }
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{hold=false}
  button.oncontextmenu=e=>e.preventDefault()
  function onHide(){if(document.hidden)suspend()}
  function key(e){if(e.code==='Space'&&mode==='run'&&!e.repeat){e.preventDefault();jump()}}
  document.addEventListener('visibilitychange',onHide)
  window.addEventListener('pagehide',suspend)
  window.addEventListener('blur',suspend)
  window.addEventListener('keydown',key)
  reset();draw()
  return ()=>{
   stop();mode='done'
   document.removeEventListener('visibilitychange',onHide);window.removeEventListener('pagehide',suspend)
   window.removeEventListener('blur',suspend);window.removeEventListener('keydown',key)
  }
 }
 window.renderArcade=(host,id,win)=>{
  const root=el('section','arc-game '+id)
  host.append(root)
  return (id==='pairs'?memory:scope)(root,win)
 }
})()
