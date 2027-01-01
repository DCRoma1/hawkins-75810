// Preserve the order of the first 20 answers on phones with an older save.
const bank=questions.map(([question,choices,correct,why],i)=>({
  chapter:i>>1,kind:'choice',question,options:choices.split('|'),correct,why
})).concat(stories.diagrams,stories.series,stories.spots,stories.special)
const quiz=$('quiz'), scene=$('qscene'), answers=$('answers'), feedback=$('feedback')
const answered=i=>results[i]!==undefined
const answerKey=q=>q.correct??0
const right=i=>results[i]===answerKey(bank[i])
const score=()=>bank.filter((q,i)=>right(i)).length
const played=()=>bank.filter((q,i)=>answered(i)).length
const getStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function remember(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));window.progressBridge?.changed()}catch{say('Не удалось сохранить результат на этом устройстве.')}
}
const stored=getStore('hawkinsQuiz1',{}),results={}
bank.forEach((q,i)=>{
  if(Number.isInteger(stored[i]))results[i]=stored[i]
})
let automatic=getStore('hawkinsPrompts',true)
let active, step, trial, playToken=0
const pairs=[]
const clues=new Map()
const indexOfPage=(c,n)=>groups[c].ids.find(i=>pages[i][1]===n)
const allDone=c=>groups[c].ids.every(i=>checked.has(i))
const pending=pair=>pair.ids.some(i=>!answered(i))
const hasStarted=pair=>pair.ids.some(answered)
// Count forward gestures independently of the check marks on the printed pages.
const pace=Object.assign({steps:[],seen:{},shown:[],opened:[],count:0,wait:3,recent:[],last:null},getStore('hawkinsFlow1',{}))
const savePace=()=>remember('hawkinsFlow1',pace)
const anchors={"20": [27, 1], "21": [37, 2], "22": [46, 1], "23": [54, 0], "24": [72, 4], "27": [111, 0], "37": [112, 0], "40": [25, 1], "41": [38, 0]}
for(let id=20;id<60;id++){
  const q=bank[id]
  const [page,slot]=anchors[id]||[q.page,0]
  q.picturePage=q.page
  q.page=page
  q.slot=slot
  q.index=indexOfPage(q.chapter,page)
  q.id=id
  clues.set(q.index,q)
}
const atStep=(i,k)=>clues.get(i)?.slot===k?clues.get(i):null
for(let c=0;c<groups.length;c++){
  const j=2*c
  const name=['Сигнал шерифа','Азбука огней','По порядку','Ответ из дома','Код на стене','Эхо из Изнанки','Два мира · Диван','Два мира · Крыльцо','Два мира · Гирлянда','Два мира · Под крышей'][c]
  function add(title,ids,kind){pairs.push({name:title,c,ids,kind,key:c+'-'+kind})}
  add(name,[70+c,j],'signal')
  add('За кадром',[j+40,j+20],'early')
  add('Найди на схеме',[60+c,j+1],'spot')
  add('Детали и факты',[j+41,j+21],'late')
}
const activeChapter=c=>c===pages[pos][2]||c===0||groups[c].ids.some(i=>checked.has(i))||pace.opened.includes(c)
const seenFact=i=>pace.seen[i]!==undefined||checked.has(bank[i].index)
const familiar=p=>p.ids.every(i=>!bank[i].fact||seenFact(i))
const openPair=p=>hasStarted(p)||pace.shown.includes(p.key)||allDone(p.c)||
  (activeChapter(p.c)&&(p.kind==='signal'||(p.kind==='spot'?pace.shown.includes(p.c+'-signal'):familiar(p))))
const readyFact=p=>p.ids.every(i=>!bank[i].fact||checked.has(bank[i].index)&&pace.seen[i]===undefined||
  pace.count-pace.seen[i]>=3)
function candidate(c){
  const pool=pairs.filter(p=>p.c===c&&pending(p)&&!pace.shown.includes(p.key))
  // A new builder always gets a tactile activity, even after opening a shared step.
  const visual=pool.find(p=>p.kind==='signal')||pool.find(p=>p.kind==='spot')
  const recall=pool.find(p=>['early','late'].includes(p.kind)&&readyFact(p))
  return pace.wait===3&&visual ? visual : recall||visual
}
function signalLabel(){
  const btn=$('nextSignal')
  if(!btn)return
  // Each of the last six printed pages is a single step.
  const game=window.journey?.upcoming(pace.wait-pace.steps.length)
  const left=game?.left??Math.min(pace.wait-pace.steps.length,pages.length-pos)
  btn.textContent=!automatic?'Включить вопросы':!game&&played()===bank.length?'Викторина · 80/80':
    pos===pages.length-1&&checked.has(pos)?'Открыть викторину  ›':
    (game?'Мини-игра через ':'Викторина через ')+left+' '+(left===1?'шаг':left<5?'шага':'шагов')+'  ›'
  btn.title=automatic?'Начать раунд сейчас':'Включить автовопросы'
  btn.setAttribute('aria-label',btn.textContent.replace('  ›','')+(btn.textContent.includes('через')?'. Начать сейчас':''))
}
function countRound(p){
  if(!pace.shown.includes(p.key))pace.shown.push(p.key)
  pace.steps=[];pace.wait=6
  pace.last=p.key
  savePace();signalLabel()
}
// Alternate signals, words and recall tasks based on the last six visited panels.
function miniRound(){
  const round=pace.practice||0
  pace.practice=round+1
  savePace()
  const words=['ЛЕС','ТЕНЬ','РАЦИЯ','ЛУКАС','ДВЕРЬ','ОГНИ','БАШНЯ','МАЙК','СОФА','НОЧЬ','ЗНАК','СЛЕД','ШЛЯПА','ДЫМ','ШИФР','ПОРТ','ВЕТКА','ЭФИР']
  const code=i=>{
    const seq=words[i%words.length]
    const keys=[...new Set(seq+'ЬАКОВЛ')].slice(0,5).reverse().join('')
    return {kind:'code',seq,keys,question:'Передай по гирлянде слово «'+seq+'».',why:'Сигнал получен!'}
  }
  // Traverse all 256 four-light patterns once before reusing a signal.
  const seed=(Math.floor(round/2)*73+27)%256
  const seq=Array.from({length:4},(_,j)=>String(1+((seed>>(j*2))&3))).join('')
  const first=round%2?code(Math.floor(round/2)):
    {kind:'lights',question:'Повтори сигнал гирлянды.',seq,why:'Частота поймана!'}
  const rows=pace.recent.map(([i,k])=>{
    const [b,page]=pages[i],file=b+'-'+page
    const [number,,crop,total,tip]=buildSheets[file][k]
    return {file,page,number,crop,total,tip}
  })
  const item=rows.slice().reverse().find(r=>r.number&&r.crop&&r.total>0)
  const tips=[...new Set(rows.map(r=>r.tip).filter(Boolean))].slice(-3)
  let second=code(Math.floor(round/2)+5)
  if(tips.length===3&&(!item||round%3===1)){
    second={kind:'order',options:tips,question:'В каком порядке ты проходил эти шаги?',why:'Это последовательность последних действий в инструкции.'}
  }else if(item){
    const {file,page,number,crop,total}=item
    const lo=Math.max(1,total-1-round%4)
    second={kind:'dial',options:Array.from({length:6},(_,i)=>String(lo+i)),correct:total-lo,
      question:'Сколько деталей в рамке шага '+number+' на стр. '+page+'?',
      why:'В рамке указано '+total+' шт. Считаем все экземпляры каждой детали.',preview:[file,crop]}
  }
  return {ids:[0,1],extra:[first,second],name:'Блиц',key:'practice'}
}

function nextRound(c){
  const queued=pairs.filter(p=>p.c!==c&&pace.opened.includes(p.c)&&
    !pace.shown.includes(p.key)&&pending(p)&&familiar(p)&&readyFact(p))
  // A fact from the end of the previous chapter can mature after crossing the boundary.
  const review=queued.find(p=>p.kind==='early'||p.kind==='late')
  const p=(pace.wait!==3&&review)||candidate(c)||queued[0]
  if(p)startPair(p)
  else{
    pace.steps=[];pace.wait=6;signalLabel()
    startPair(miniRound(),true)
  }
}
function advanceQuiz(i,k,built=false){
  const finish=built&&allDone(pages[i][2])
  if(document.querySelector('dialog[open]'))return
  if(played()===bank.length){window.journey?.onStep(i,k,finish);return}
  const key=i+'/'+k
  if(pace.steps.includes(key)&&i!==pages.length-1){if(finish)window.journey?.onStep(i,k,true);return}
  const c=pages[i][2]
  if(!pace.opened.includes(c))pace.opened.push(c)
  const q=atStep(i,k)
  if(q&&pace.seen[q.id]===undefined)pace.seen[q.id]=pace.count
  if(!automatic){savePace();if(finish)window.journey?.onStep(i,k,true);return}
  pace.count++
  pace.steps.push(key)
  pace.recent.push([i,k]);pace.recent=pace.recent.slice(-6)
  if(!finish&&window.journey?.onStep(i,k,false))return
  if(pace.steps.length>=pace.wait||i===pages.length-1)nextRound(c)
  else{savePace();signalLabel()}
  if(finish)window.journey?.onStep(i,k,true)
}
function togglePrompts(value){
  automatic=value
  remember('hawkinsPrompts',automatic)
  if(value){pace.wait=3;pace.steps=[];savePace()}
  signalLabel()
}
$('nextSignal').onclick=()=>{
  if(!automatic){togglePrompts(true);return}
  const game=window.journey?.upcoming(pace.wait-pace.steps.length)
  if(game){window.journey.immediate(game);return}
  if(played()===bank.length||pos===pages.length-1&&checked.has(pos)){hub();return}
  nextRound(pages[pos][2])
}
signalLabel()

const medals=[
  ['Первый контакт',()=>score()>=1,'Первый верный ответ'],
  ['Без помех',()=>pairs.some(p=>p.ids.every(right)),'Оба ответа в паре верны'],
  ['Острый глаз',()=>stories.spots.some((q,i)=>right(i+60)),'Найди предмет на схеме'],
  ['Связист',()=>[70,71,73,74,75].some(right),'Передай сигнал огнями'],
  ['Между мирами',()=>[76,77,78,79].some(right),'Сравни два мира и ответь верно'],
  ['Киноман',()=>stories.series.filter((q,i)=>right(i+40)).length>=5,'Пять верных ответов о съёмках и сериале'],
  ['Мастер деталей',()=>stories.diagrams.filter((q,i)=>right(i+20)).length>=10,'Десять верных ответов по схемам'],
  ['Архивариус',()=>played()===bank.length,'Заверши все раунды']
]
function quizBadge(){
  $('challenge').textContent='Викторина '+played()+'/'+bank.length
}
function el(tag,cls,text){
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(text!=null)node.textContent=text
  return node
}
function action(text,cls,onClick){
  const b=el('button',cls,text)
  b.type='button'
  b.onclick=onClick
  return b
}
function sourceLink(q){
  const [name,url]=stories.sources[q.source]
  const a=el('a','sourceLink',name+' ↗')
  a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  return a
}
function frame(crop,cls=''){
  const box=el('div','qframe '+cls)
  box.style.aspectRatio=String(1900*crop[2]/(1352*crop[3]))
  return box
}
function layer(image,[l,t,w,h],mirror=false){
  const wrap=el('div','qlayer')
  const pic=el('img')
  pic.alt='';pic.draggable=false
  Object.assign(pic.style,{width:100/w+'%',height:100/h+'%',left:-100*l/w+'%',top:-100*t/h+'%'})
  pic.onerror=()=>{wrap.replaceChildren(el('span','missing','Схема недоступна. Проверь загрузку для офлайна.'))}
  pic.src='assets/'+image+'.webp'
  if(mirror)pic.style.transform='scaleX(-1)'
  if(mirror)pic.style.left=100*(l+w-1)/w+'%'
  wrap.append(pic)
  return wrap
}
function detail(q,container){
  const crop=frame(q.crop,'detail')
  crop.hidden=true
  crop.setAttribute('role','img');crop.setAttribute('aria-label',q.fact)
  const btn=action('Показать крупно','inspect',()=>{
    if(!crop.firstChild)crop.append(layer((1+Math.floor(q.chapter/5))+'-'+(q.picturePage||q.page),q.crop))
    crop.hidden=!crop.hidden
    btn.textContent=crop.hidden?'Показать крупно':'Свернуть'
    btn.setAttribute('aria-expanded',String(!crop.hidden))
  })
  btn.setAttribute('aria-expanded','false')
  container.append(btn,crop)
}
function showClue(slot){
  const q=atStep(pos,slot), box=$('clue')
  box.replaceChildren();box.hidden=!q
  if(!q)return
  const tag=el('div','clueLine')
  tag.append(el('small','',q.crop?'Деталь на схеме':'За кадром'))
  if(!q.crop)tag.append(sourceLink(q))
  box.append(tag,el('p','',q.fact))
  if(q.crop)detail(q,box)
}
function clearSheet(title,label){
  playToken++
  scene.replaceChildren();answers.replaceChildren();feedback.replaceChildren()
  $('qnum').textContent=label
  $('question').textContent=title
  $('qnext').hidden=true
  $('qscore').replaceChildren()
  quiz.removeAttribute('style')
  quiz.dataset.view=''
  if(!quiz.open)quiz.showModal()
  $('question').focus({preventScroll:true})
  quiz.scrollTop=0
}
function hub(){
  clearSheet('Сигналы Хоукинса','Викторина · '+played()+' из '+bank.length)
  quiz.dataset.view='hub'
  const sample=action('','sample',()=>startPair({ids:[78,70],name:'Пробный эфир'},true))
  sample.append(el('b','','Два мира  ↔'),el('span','','Сравни гирлянды и повтори сигнал'),el('small','','Пробный эфир · без зачёта'))
  scene.append(sample)
  const ready=pairs.filter(p=>openPair(p)&&pending(p))
  const current=pages[pos][2]
  const next=ready.find(p=>p.c===current&&hasStarted(p))??ready.find(p=>p.c===current)??ready.at(-1)
  const select=el('select','roundPicker')
  select.setAttribute('aria-label','Этап викторины')
  groups.forEach((g,i)=>select.add(new Option((i+1)+' · '+g.name,i)))
  select.value=next?.c??current
  const rows=el('div','rounds')
  function refresh(){
    rows.replaceChildren()
    const c=+select.value
    for(const pair of pairs.filter(p=>p.c===c)){
      const available=openPair(pair)
      const btn=action('','roundBtn',()=>startPair(pair))
      btn.disabled=!available
      const progress=pair.ids.filter(answered).length
      const suffix=available?(progress===2?'✓ '+pair.ids.filter(right).length+'/2':progress?'Продолжить':'Начать'):(pair.kind==='early'||pair.kind==='late'?'После фактов':'На этапе '+(c+1))
      btn.append(el('span','',pair.name),el('small','',suffix))
      rows.append(btn)
    }
  }
  select.onchange=refresh;refresh()
  scene.append(select,rows)
  const label=el('label','autoQuiz','Показывать вопросы по ходу сборки')
  const auto=el('input')
  auto.type='checkbox';auto.checked=automatic
  auto.onchange=()=>togglePrompts(auto.checked)
  label.append(auto)
  const collection=el('details','collection')
  collection.append(el('summary','','Мои награды · '+medals.filter(m=>m[1]()).length+' из '+medals.length))
  for(const [name,on,hint] of medals){
    const row=el('div',on()?'earned':'locked')
    row.append(el('b','',(on()?'✦ ':'◇ ')+name),el('small','',hint))
    collection.append(row)
  }
  scene.append(label,collection)
  const archive=el('details','collection')
  const read=[...clues].filter(([i,q])=>seenFact(q.id)||pos===i&&q.slot===window.currentSlot?.()).sort((a,b)=>a[0]-b[0])
  archive.append(el('summary','','Мои факты · '+read.length+' из '+clues.size))
  for(const [i,q] of read){
    const item=el('div','readNote')
    item.append(el('small','','Книга '+pages[i][0]+' · стр. '+q.page),el('p','',q.fact))
    if(q.crop)detail(q,item);else item.append(sourceLink(q))
    archive.append(item)
  }
  if(!read.length)archive.append(el('p','','Здесь появятся факты с отмеченных страниц.'))
  scene.append(archive)
  $('qscore').textContent=played()===bank.length?'Все задания пройдены! Верно '+score()+' из '+bank.length:
    (played()?'Верно '+score()+' из '+played()+'  ·  ':'')+'Первый раунд через 3 шага, дальше вопросы чередуются с играми. Стрелки и свайпы тоже считаются. Только «Готово» отмечает сборку.'
}
function startPair(pair,sample=false){
  active=pair;trial=sample
  if(!sample&&pending(pair))countRound(pair)
  step=!sample&&answered(pair.ids[0])&&!answered(pair.ids[1])?1:0
  ask()
}
$('challenge').onclick=hub
$('qclose').onclick=()=>quiz.close()
quiz.onclose=()=>{
  if(quiz.open)return
  playToken++
  if(pace.last){pace.last=null;savePace()}
  signalLabel()
}
window.addEventListener('DOMContentLoaded',()=>{
  const unfinished=pairs.find(p=>p.key===pace.last&&pending(p))
  if(automatic&&unfinished&&!location.hash&&!document.querySelector('dialog[open]'))startPair(unfinished)
})


function addChoices(q,selected,submit){
  q.options.forEach((choice,k)=>{
    const b=action(choice,'choice',()=>submit(k))
    if(selected!==undefined){
      b.disabled=true
      if(k===q.correct){b.classList.add('yes');b.textContent+='  ✓'}
      else if(k===selected){b.classList.add('no');b.textContent+='  ×'}
    }
    answers.append(b)
  })
}
function splitScene(q){
  const wrap=frame(q.a,'worlds')
  const cold=layer(q.right,q.b,q.mirror),warm=layer(q.left,q.a)
  warm.classList.add('warm')
  const slider=el('input','divider')
  slider.type='range';slider.min=0;slider.max=100;slider.value=50
  slider.setAttribute('aria-label','Сдвинь границу между мирами')
  const line=el('span','splitLine')
  line.append(el('b','','‹ ›'))
  const labels=el('div','worldLabels')
  const update=value=>{
    wrap.style.setProperty('--split',value+'%')
    quiz.style.setProperty('--glow',value<50?'#92ccff':'#ff8876')
    line.firstChild.style.opacity=(value<7||value>93)?0:1
    slider.setAttribute('aria-valuetext','Хоукинс '+value+'%, Изнанка '+(100-value)+'%')
  }
  // Let the native range handle touch, keyboard and assistive input.
  slider.oninput=()=>update(+slider.value)
  for(const [text,n] of [['Хоукинс',100],['Изнанка',0]]){
    labels.append(action(text,'',()=>{slider.value=n;update(n)}))
  }
  update(50)
  wrap.append(cold,warm,line,slider)
  scene.append(labels,wrap,el('p','help','Сдвинь границу или нажми на название мира.'))
}
function spotScene(q,selected,submit){
  const [l,t,w,h]=q.crop
  const x=(q.target[0]-l)/w, y=(q.target[1]-t)/h
  const box=frame(q.crop,'spot')
  box.append(layer(q.image,q.crop))
  const pin=el('span','pin')
  const move=(x,y)=>{pin.style.left=x*100+'%';pin.style.top=y*100+'%'}
  const hint=el('p','help','Коснись предмета на рисунке.')
  hint.setAttribute('role','status')
  const hit=(u,v)=>{
    const {width,height}=box.getBoundingClientRect()
    if(Math.hypot((u-x)*width,(v-y)*height)<=Math.max(28,width*.14)){
      submit(0);return
    }
    move(u,v)
    pin.className='pin miss'
    hint.textContent='Почти! Попробуй ещё раз.'
    box.append(pin)
  }
  if(selected===undefined){
    box.setAttribute('role','button')
    box.setAttribute('aria-label',q.question+' Стрелками перемещай прицел, Enter для ответа.')
    box.tabIndex=0
    box.onclick=e=>{
      const r=box.getBoundingClientRect()
      hit((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    }
    let u=.5,v=.5
    box.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();hit(u,v);return}
      if(!e.key.startsWith('Arrow'))return
      e.preventDefault()
      u=clamp(u+(e.key==='ArrowLeft'?-.06:e.key==='ArrowRight'?.06:0),0,1)
      v=clamp(v+(e.key==='ArrowUp'?-.06:e.key==='ArrowDown'?.06:0),0,1)
      move(u,v);pin.className='pin';box.append(pin)
    }
    answers.append(action('Показать ответ','reveal',()=>submit(-1)))
  }else{
    move(x,y);box.append(pin);pin.classList.add('found')
    hint.textContent='Книга '+q.image.replace('-',' · стр. ')
  }
  scene.append(box,hint)
}
function dialScene(q,selected,submit){
  const control=el('div','dial')
  let n=selected??Math.floor(q.options.length/2)-1
  const output=el('output')
  const dial=el('input')
  dial.type='range';dial.min=0;dial.max=q.options.length-1
  dial.setAttribute('aria-label','Выбери число')
  const refresh=()=>{
    dial.value=n;output.textContent=q.options[n]
    Array.from(scale.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
    dial.setAttribute('aria-valuetext',q.options[n])
  }
  dial.oninput=()=>{n=+dial.value;refresh()}
  control.append(output,dial)
  const scale=el('div','dialNums')
  q.options.forEach((s,i)=>{
    const btn=action(s,'',()=>{n=i;refresh()})
    btn.disabled=selected!==undefined
    scale.append(btn)
  })
  refresh();control.append(scale);scene.append(control)
  dial.disabled=selected!==undefined
  if(selected===undefined)answers.append(action('Ответить','choice confirm',()=>submit(Number(dial.value))))
}
function sequenceScene(q,selected,submit){
  const token=playToken, memory=q.kind==='lights', code=q.kind==='code'
  const path=memory||code?[...q.seq]:q.options
  const options=memory?['1','2','3','4']:code?[...q.keys]:[path[2],path[0],path[1]]
  const row=el('div',memory||code?'lightsRow':'orderRow')
  const text=el('p','help')
  text.setAttribute('role','status')
  const out=el('div','dots')
  const colors=['#ff8174','#ffe38b','#78edc6','#75bfff','#eaafff']
  if(selected!==undefined){
    const solved=el('div','solved')
    solved.append(el('small','',memory?'Правильный порядок огней':code?'Сообщение':'Правильный порядок'))
    if(!memory&&!code){
      const list=el('ol')
      for(const item of path)list.append(el('li','',item))
      solved.append(list)
    }else{
      path.forEach(v=>{
        const dot=el('span','done',v)
        dot.style.setProperty('--lamp',colors[options.indexOf(v)])
        out.append(dot)
      })
      solved.append(out)
    }
    scene.append(solved)
    return
  }
  let entered=[],playing=false,attempt=0
  const current=()=>quiz.open&&token===playToken&&row.isConnected
  function refresh(){
    out.replaceChildren(...path.map((_,i)=>{
      const key=entered[i],index=options.indexOf(key)
      const dot=el('span',key!==undefined?'done':'',key===undefined?'·':memory||code?key:String(index+1))
      if(index>=0&&(memory||code))dot.style.setProperty('--lamp',colors[index])
      return dot
    }))
    Array.from(row.children).forEach((btn,i)=>{
      btn.disabled=playing||(!memory&&entered.includes(options[i])&&entered.length<path.length)
      if(!memory&&!code)btn.dataset.order=entered.includes(options[i])?String(entered.indexOf(options[i])+1):''
    })
  }
  function idle(){
    text.textContent=memory?'Посмотри сигнал и повтори его на лампочках.':code?'Нажимай буквы по порядку.':'Расставь действия по порядку.'
    entered=[];refresh()
  }
  function light(b,i){
    b.classList.add('blink')
    const n=String(+(b.dataset.flash||0)+1)
    b.dataset.flash=n
    setTimeout(()=>{if(b.dataset.flash===n)b.classList.remove('blink')},260)
    softCue(i)
  }
  for(const [i,key] of options.entries()){
    const b=action(key,'',()=>{
      if(playing||!current())return
      if(entered.length===path.length)entered=[]
      entered.push(key)
      refresh()
      if(entered.length===path.length){
        if(entered.every((v,j)=>v===path[j])){submit(0);return}
        text.textContent='Порядок не совпал. Начни с нужной кнопки или открой ответ.'
        text.classList.add('miss')
      }else{
        text.classList.remove('miss')
        text.textContent='Выбрано '+entered.length+' из '+path.length
      }
      light(b,i)
    })
    b.style.setProperty('--lamp',colors[i])
    row.append(b)
  }
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  function stop(){
    attempt++
    playing=false
    replay.disabled=false
    replay.textContent=memory?'Ещё раз':'Сначала'
    for(const b of row.children)b.classList.remove('blink')
    refresh()
  }
  const replay=action(memory?'Показать сигнал':'Сначала','replay',async()=>{
    if(!current())return
    if(playing){stop();idle();return}
    text.classList.remove('miss')
    idle()
    if(!memory)return
    const run=++attempt
    playing=true;replay.textContent='Остановить'
    primeEffects();refresh()
    text.textContent='Запоминай порядок огней.'
    try{
      await pause(320)
      for(const digit of path){
        if(run!==attempt||!current())return
        const b=row.children[+digit-1]
        b.classList.add('blink')
        text.textContent='Огонёк '+digit
        softCue(+digit-1)
        await pause(540)
        if(run!==attempt||!current())return
        b.classList.remove('blink')
        await pause(185)
      }
    }finally{
      if(current()&&run===attempt){
        stop()
        text.textContent='Твоя очередь. Повтори сигнал.'
      }
    }
  })
  idle()
  scene.append(row,out,text)
  answers.append(replay,action('Показать ответ','reveal',()=>submit(-1)))
}
function ask(){
  const id=active.ids[step], q=active.extra?.[step]||bank[id]
  const prev=trial?undefined:results[id]
  clearSheet(q.question,(trial&&!active.extra?'Пробный эфир':active.name)+' · '+(step+1)+'/2')
  const token=playToken
  quiz.dataset.view=q.kind
  let submitted=false
  const more=step===0&&(trial||!answered(active.ids[1]))
  function navigation(done){
    const next=$('qnext')
    next.hidden=false
    next.textContent=more?(done?'Второй вопрос':'Пропустить вопрос'):
      checked.size===pages.length&&$('chapterOffer')?'Открыть финал':'Вернуться к сборке'
    next.classList.toggle('primary',done)
    next.onclick=()=>{
      if(!quiz.open)return
      if(more){step=1;ask()}
      else if($('chapterOffer')&&checked.size===pages.length)$('chapterOffer').click()
      else quiz.close()
    }
  }
  navigation(prev!==undefined)
  const submit=value=>{
    if(submitted||token!==playToken||!quiz.open)return
    submitted=true
    // Invalidate any pending animation first. Do not let sound, a stale preview or
    // an unavailable store prevent showing the solution or moving on.
    playToken++
    navigation(true)
    const correct=value===answerKey(q)
    const before=trial?[]:medals.map(m=>m[1]())
    if(!trial){
      results[id]=value
      remember('hawkinsQuiz1',results)
    }
    answers.replaceChildren()
    feedback.replaceChildren()
    if(q.kind!=='split')scene.replaceChildren()
    try{
      const earned=trial?[]:medals.filter((m,k)=>!before[k]&&m[1]()).map(m=>m[0])
      render(value,true,earned)
    }catch(err){
      console.error('Question feedback',err)
      const solution=q.seq||q.options?.[answerKey(q)]||q.why
      feedback.replaceChildren(el('div','revealText',correct?'Верно!':'Ответ — '+solution))
    }
    if(!trial){quizBadge();signalLabel()}
    quiz.scrollTop=0
    if(feedback.getBoundingClientRect().bottom>$('qnext').getBoundingClientRect().top)
      quiz.scrollTop=Math.max(0,feedback.offsetTop-quiz.clientHeight/2)
    if(correct)softCue(6)
  }
  function render(value,fresh=false,earned=[]){
    const done=value!==undefined
    if(q.kind==='spot')spotScene(q,value,submit)
    else if(q.kind==='dial'){
      if(q.preview){
        const [file,crop]=q.preview
        const box=frame(crop,'detail')
        box.append(layer(file,crop));scene.append(box)
      }
      dialScene(q,value,submit)
    }
    else if(['lights','order','code'].includes(q.kind))sequenceScene(q,value,submit)
    else{
      if(q.kind==='split'&&!fresh)splitScene(q)
      addChoices(q,value,submit)
    }
    if(done){
      const good=value===answerKey(q)
      const banner=el('div',good?'award':'revealText')
      if(good){
        banner.textContent=earned.length?'✦  '+earned.join('  ·  '):'✦  '+['Есть контакт!','Сигнал принят!','Точно в цель!','Верно!'][id%4]
        if(fresh)banner.classList.add('spark')
      }else{
        banner.textContent=q.kind==='choice'||q.kind==='dial'||q.kind==='split'?'Ответ — '+q.options[q.correct]:'Ответ открыт'
      }
      feedback.append(banner,el('p','',q.why))
      if(q.source!==undefined)feedback.append(sourceLink(q))
      if(q.crop&&q.page)detail(q,feedback)
    }else if(q.fact){
      const recap=el('details','recap')
      recap.append(el('summary','','Вспомнить факт · стр. '+q.page),el('p','',q.fact))
      feedback.append(recap)
    }else if(q.kind==='choice')feedback.append(el('p','help','Выбери один вариант.'))
    $('qscore').textContent=trial?(active.extra?'Блиц не влияет на счёт.':'Пробный эфир не влияет на счёт.'):'Верно '+score()+' из '+played()+'  ·  Всего '+bank.length
  }
  render(prev)
}
quizBadge()
