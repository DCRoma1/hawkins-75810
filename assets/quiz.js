// The original 80 slot IDs and correct answer indices are part of HK1 saves.
const quizBoot=window.roundBoot||{direct:new URLSearchParams(location.search).has('round')}
quizBoot.started=true
// 'diagrams' is the original key for slots 20–39, now mysteries about the show.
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
const pace=Object.assign({steps:[],seen:{},shown:[],opened:[],count:0,wait:3,recent:[],last:null,practice:0},getStore('hawkinsFlow1',{}))
// Older/offline saves can be partial. Never discard the saved answers or step.
if(!pace.seen||typeof pace.seen!=='object'||Array.isArray(pace.seen))pace.seen={}
if(!Number.isInteger(pace.count)||pace.count<0)pace.count=0
for(const field of ['shown','opened','recent']){
  if(!Array.isArray(pace[field]))pace[field]=[]
}
const savePace=()=>remember('hawkinsFlow1',pace)
// Repair legacy counters without touching the book, answers or achievements.
const validPractice=Number.isInteger(pace.practice)&&pace.practice>=0&&pace.practice<2147483647
const interval=[3,6].includes(pace.wait)?pace.wait:3
if(!validPractice||pace.wait!==interval||!Array.isArray(pace.steps)||pace.steps.length>=interval){
  if(!validPractice)pace.practice=0
  pace.wait=interval
  pace.steps=Array.isArray(pace.steps)?pace.steps.slice(0,interval-1):[]
  savePace()
}
const anchors={"20": [27, 1], "21": [37, 2], "22": [46, 1], "23": [54, 0], "24": [72, 4], "27": [111, 0], "37": [112, 0], "40": [25, 1], "41": [38, 0]}
for(let id=20;id<60;id++){
  const q=bank[id]
  const [page,slot]=anchors[id]||[q.page,0]
  q.page=page
  q.slot=slot
  q.index=indexOfPage(q.chapter,page)
  q.id=id
  clues.set(q.index,q)
}
const atStep=(i,k)=>clues.get(i)?.slot===k?clues.get(i):null
// WebKit 16 loses the loop binding when a function declaration is hoisted
// out of this block (ReferenceError: Can't find variable: c).
function addQuizPair(c,name,ids,kind){
  pairs.push({name,c,ids,kind,key:c+'-'+kind})
}
for(let c=0;c<groups.length;c++){
  const j=2*c
  const name=['Сигнал шерифа','Азбука огней','Позывной Уилла','Ответ из дома','Код на стене','Эхо из Изнанки','Два мира · Лозы','Два мира · Лампа','Два мира · Гирлянда','Два мира · Послание'][c]
  addQuizPair(c,name,[70+c,j],'signal')
  addQuizPair(c,'За кадром',[j+40,j+20],'early')
  addQuizPair(c,'Поиск улик',[60+c,j+1],'spot')
  addQuizPair(c,'Тайны Хоукинса',[j+41,j+21],'late')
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
  const game=window.journey?.upcoming?.(pace.wait-pace.steps.length)
  const left=game?.left??Math.min(pace.wait-pace.steps.length,pages.length-pos)
  btn.classList.toggle('soon',!automatic||left<=1)
  btn.textContent=!automatic?'Включить вопросы':!game&&played()===bank.length?'Викторина · 80/80':
    pos===pages.length-1&&checked.has(pos)?'Открыть викторину':
    (game?'Мини-игра через ':'Викторина через ')+left+' '+(left===1?'шаг':left<5?'шага':'шагов')
  btn.title=automatic?'Начать раунд сейчас':'Включить автовопросы'
  btn.setAttribute('aria-label',btn.textContent.replace('  ›','')+(btn.textContent.includes('через')?'. Начать сейчас':''))
}
// The countdown belongs to an answer or an intentional skip, never to showing
// the question, starting the light sequence or a browser dismissing a dialog.
let pendingRound=null
const quizBuild='83.13'
// Keep just the last attempt on this device. No answers, photos or user agent.
let quizEvents=[]
function markQuiz(event){
  quizEvents.push(event)
  quizEvents=quizEvents.slice(-6)
  try{localStorage.setItem('hawkinsQuizCheck',JSON.stringify({build:quizBuild,events:quizEvents,problem:quizBoot.problem}))}catch{}
}
function acceptRound(reason){
  if(!pendingRound)return
  const p=pendingRound
  pendingRound=null
  markQuiz(reason)
  if(p.key==='practice')pace.practice++
  else if(!pace.shown.includes(p.key))pace.shown.push(p.key)
  pace.steps=[];pace.wait=6
  savePace();signalLabel()
}
// Do not treat script-generated clicks on the close/skip buttons as taps.
function leaveQuiz(e){
  if(!e.isTrusted){markQuiz('ignored');return}
  acceptRound('skip')
  closeQuiz()
}
quiz.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  e.preventDefault()
  leaveQuiz(e)
})
// Bonus transmissions are independent of the builder's page and step history.
const transmissions=[
  ['УИЛЛ','Кто пропал по дороге домой?','Мальчик с велосипедом вышел на связь.'],
  ['МАЙК','Кто спрятал Одиннадцать у себя в подвале?','Майк открывает дверь. Можно спускаться.'],
  ['БАРБ','Как друзья называют пропавшую подругу Нэнси?','Сигнал пришёл с вечеринки у бассейна.'],
  ['ЭЛ','Как Майк коротко зовёт Одиннадцать?','На другом конце рации слышен голос девочки.'],
  ['ВРАТА','Как в Хоукинсе называют проход в Изнанку?','Проход найден. Из темноты тянет холодом.'],
  ['СОЛЬ','Что растворили в бассейне для поисков Уилла?','Одиннадцать держится на поверхности воды.'],
  ['ЛУКАС','Кто из соседей Майка держит с ним связь по рации?','Лукас принял сигнал.'],
  ['САРАЙ','Куда во дворе забежал Уилл, спасаясь от чудовища?','След тянется к двери сарая.'],
  ['СВЕТ','Что подаёт знаки в доме Джойс, когда Уилл рядом?','Лампочка мигнула в ответ.'],
  ['ДЖИМ','Как зовут шерифа Хоппера?','Джим принял вызов. Патруль уже в пути.'],
  ['ВАФЛИ','Что Одиннадцать любит есть на завтрак?','Нашлась целая коробка Eggo.'],
  ['НОЧЬ','Что наступает в Хоукинсе сразу после сумерек?','За окном уже темно. Пора включать фонарь.']
]
// Alternate the hidden object in each scene so the same print can tell a new story.
const nightWatch=[
  [[.752,.60],'На первом этаже ещё кто-то не спит. Коснись левого окна.','Из-за занавески льётся тёплый свет.'],
  [[.518,.424],'Кто-то шёл к двери. Найди крупный след внизу крыльца.','Следы ведут прямо к дому.'],
  [[.388,.609],'Над телевизором висит ещё один пейзаж. Найди его.','Небольшая картина прячется под гирляндой.'],
  [[.738,.42],'На вышке горит маяк. Где приютился её смотритель?','У подножия вышки виден домик со светящимися окнами.'],
  [[.746,.258],'Для связи нужна голубая лампочка. Зажги её.','Голубой огонь справа от красного.'],
  [[.434,.731],'На столе лежит забытая газета. Найди её во тьме.','Даже в Изнанке на столике осталась газета.'],
  [[.906,.211],'Коснись кирпичной трубы рядом с антенной.','Труба темнеет на фоне облаков.'],
  [[.835,.123],'Подними взгляд. Найди водонапорную башню.','Сверху видны все огни Хоукинса.'],
  [[.398,.297],'Прежде чем идти дальше, найди ручку открытой двери.','Слева на двери поблёскивает металл.'],
  [[.82,.58],'Коснись руля, чтобы уехать от вышки.','Дорога свободна. Пора к остальным.']
]
function miniRound(){
  const round=pace.practice
  const n=Math.floor(round/2)
  const [seq,question,why]=transmissions[n%transmissions.length]
  const letters=[...new Set(seq+'ОКСМАНВР')].slice(0,5)
  const offset=n%4+1
  const code={kind:'code',seq,question,why,keys:letters.slice(offset).concat(letters.slice(0,offset)).join('')}
  // Cycle through the four-lamp signals without repeating for 256 rounds.
  const seed=(n*73+27)%256
  const lights={kind:'lights',question:'Повтори сигнал гирлянды.',why:'Частота поймана!',
    seq:Array.from({length:4},(_,j)=>String(1+((seed>>(j*2))&3))).join('')}
  const i=(round*7+2)%nightWatch.length
  const [target,prompt,note]=nightWatch[i]
  const scene={...stories.spots[i],target,question:prompt,why:note}
  const extra=round%2?[scene,code]:[lights,scene]
  return {ids:[0,1],extra,name:'Ночной патруль',key:'practice'}
}

function nextRound(c){
  const queued=pairs.filter(p=>p.c!==c&&pace.opened.includes(p.c)&&
    !pace.shown.includes(p.key)&&pending(p)&&familiar(p)&&readyFact(p))
  // A fact from the end of the previous chapter can mature after crossing the boundary.
  const review=queued.find(p=>p.kind==='early'||p.kind==='late')
  const p=(pace.wait!==3&&review)||candidate(c)||queued[0]
  if(p)startPair(p)
  else startPair(miniRound(),true)
}
function advanceQuiz(i,k,built=false){
  if(document.querySelector('dialog[open],#quiz[open]'))return
  const c=pages[i][2],finish=built&&allDone(c)
  // Look up the event for the panel we left, exactly as its countdown did.
  const game=automatic&&window.journey?.upcoming?.(1,i,k)
  const more=played()<bank.length
  if(more){
    if(!pace.opened.includes(c))pace.opened.push(c)
    const q=atStep(i,k)
    if(q&&pace.seen[q.id]===undefined)pace.seen[q.id]=pace.count
    if(automatic)pace.count++
  }
  if(game)window.journey.immediate(game)
  else if(more&&automatic&&(pace.steps.length+1>=pace.wait||i===pages.length-1)){
    // Keep the last tick until a question has actually opened.
    quizEvents=[]
    markQuiz('due')
    nextRound(c)
  }else if(more){
    if(automatic)pace.steps.push(i+'/'+k)
    savePace();signalLabel()
  }
  window.journey?.onStep?.(c,finish)
}
function openQuiz(){
  const c=pages[pos][2]
  const missed=pairs.find(p=>p.key===pace.last&&pending(p))||
    pairs.find(p=>p.c===c&&pace.shown.includes(p.key)&&pending(p))
  if(missed)startPair(missed)
  else if(played()===bank.length)hub()
  else nextRound(c)
}
function togglePrompts(value){
  automatic=value
  remember('hawkinsPrompts',automatic)
  if(value){pace.wait=3;pace.steps=[];savePace()}
  signalLabel()
}
$('nextSignal').onclick=()=>{
  if(!automatic){togglePrompts(true);return}
  const game=window.journey?.upcoming?.(pace.wait-pace.steps.length)
  if(game){window.journey.immediate(game);return}
  if(played()===bank.length||pos===pages.length-1&&checked.has(pos)){hub();return}
  nextRound(pages[pos][2])
}
signalLabel()

const medals=[
  ['Первый контакт',()=>score()>=1,'Первый верный ответ'],
  ['Без помех',()=>pairs.some(p=>p.ids.every(right)),'Оба ответа в паре верны'],
  ['Острый глаз',()=>stories.spots.some((q,i)=>right(i+60)),'Найди улику в Хоукинсе'],
  ['Связист',()=>[70,71,73,74,75].some(right),'Передай сигнал огнями'],
  ['Между мирами',()=>[76,77,78,79].some(right),'Сравни два мира и ответь верно'],
  ['Киноман',()=>stories.series.filter((q,i)=>right(i+40)).length>=5,'Пять верных ответов о съёмках и сериале'],
  ['Сыщик Хоукинса',()=>stories.diagrams.filter((q,i)=>right(i+20)).length>=10,'Раскрой десять тайн Хоукинса'],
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
function frame(crop,cls='',aspect=1900/1352){
  const box=el('div','qframe '+cls)
  box.style.aspectRatio=String(aspect*crop[2]/crop[3])
  return box
}
function layer(image,[l,t,w,h],mirror=false){
  const wrap=el('div','qlayer')
  const pic=el('img')
  pic.alt='';pic.draggable=false
  Object.assign(pic.style,{width:100/w+'%',height:100/h+'%',left:-100*l/w+'%',top:-100*t/h+'%'})
  pic.onerror=()=>{wrap.replaceChildren(el('span','missing','Изображение недоступно. Проверь загрузку для офлайна.'))}
  pic.src='assets/'+image+'.webp'
  if(mirror)pic.style.transform='scaleX(-1)'
  if(mirror)pic.style.left=100*(l+w-1)/w+'%'
  wrap.append(pic)
  return wrap
}
function showClue(slot){
  const q=atStep(pos,slot), box=$('clue')
  box.replaceChildren();box.hidden=!q
  if(!q)return
  const tag=el('div','clueLine')
  tag.append(el('small','',q.id<40?'Дело Хоукинса':'За кадром'))
  tag.append(sourceLink(q))
  box.append(tag,el('p','',q.fact))
}
function clearSheet(title,label){
  playToken++
  $('roundIssue').hidden=true
  scene.replaceChildren();answers.replaceChildren();feedback.replaceChildren()
  $('qnum').textContent=label
  $('question').textContent=title
  $('qnext').hidden=true
  $('qscore').replaceChildren()
  quiz.removeAttribute('style')
  quiz.dataset.view=''
  if(!quiz.hasAttribute('open')){
    // The question is its own screen. No showModal, backdrop or top-layer
    // transition, even on Safari versions that implement only part of dialog.
    quiz.hidden=false
    quiz.setAttribute('open','')
    document.body.classList.add('reading-quiz')
    $('desk').inert=true
    $('desk').setAttribute('aria-hidden','true')
  }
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
  const next=ready.find(p=>p.c===current&&hasStarted(p))??ready.find(p=>p.c===current)??ready[ready.length-1]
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
      const suffix=available?(progress===2?'↻  '+pair.ids.filter(right).length+'/2':progress?'Продолжить':'Начать'):(pair.kind==='early'||pair.kind==='late'?'После фактов':'На этапе '+(c+1))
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
    item.append(el('small','','Серия '+(q.chapter+1)),el('p','',q.fact))
    item.append(sourceLink(q))
    archive.append(item)
  }
  if(!read.length)archive.append(el('p','','Здесь появятся факты с отмеченных страниц.'))
  scene.append(archive)
  $('qscore').textContent=played()===bank.length?'Все задания пройдены! Верно '+score()+' из '+bank.length:
    (played()?'Верно '+score()+' из '+played()+'  ·  ':'')+'Первый раунд через 3 шага, дальше вопросы чередуются с играми. Стрелки и свайпы тоже считаются. Только «Готово» отмечает сборку.'
}
function startPair(pair,sample=false){
  // A completed round is replayable. Never present an old answer as a
  // selection for a replacement question, or overwrite an earned point.
  pendingRound=null
  active=pair;trial=sample||!pending(pair)
  step=!sample&&answered(pair.ids[0])&&!answered(pair.ids[1])?1:0
  markQuiz('opening')
  try{ask()}catch(error){
    console.error('Quiz render',error)
    markQuiz('failed')
    closeQuiz()
    $('roundIssue').hidden=false
    return
  }
  const token=playToken
  requestAnimationFrame(()=>{
    if(token!==playToken||!quiz.hasAttribute('open'))return
    const top=document.elementFromPoint(innerWidth/2,innerHeight/2)
    if(quiz.contains(top)){markQuiz('visible');return}
    // Wait for the end of a screen change before reporting an obstruction.
    setTimeout(()=>{
      if(token!==playToken||!quiz.hasAttribute('open'))return
      if(quiz.contains(document.elementFromPoint(innerWidth/2,innerHeight/2))){markQuiz('visible');return}
      markQuiz('covered')
      if(!quiz.getClientRects().length||getComputedStyle(quiz).visibility==='hidden'){
        closeQuiz()
        $('roundIssue').hidden=false
      }
    },300)
  })
  if(!trial||pair.key==='practice'){
    pendingRound=pair
    if(!trial)pace.last=pair.key
    savePace()
  }
}
$('challenge').onclick=hub
$('qclose').onclick=leaveQuiz
function closeQuiz(){
  if(!quiz.hasAttribute('open'))return
  quiz.hidden=true
  quiz.removeAttribute('open')
  quiz.dispatchEvent(new Event('close'))
}
quiz.addEventListener('close',()=>{
  if(quiz.hasAttribute('open'))return
  document.body.classList.remove('reading-quiz')
  $('desk').inert=false
  $('desk').removeAttribute('aria-hidden')
  if(pendingRound)markQuiz('interrupted')
  pendingRound=null
  playToken++
  if(pace.last){pace.last=null;savePace()}
  signalLabel()
})
quizBoot.ready=true
window.addEventListener('DOMContentLoaded',()=>{
  if(quizBoot.direct){
    markQuiz('direct')
    try{openQuiz()}catch(error){
      console.error('Quiz selection',error)
      markQuiz('selection')
      $('roundIssue').hidden=false
      return
    }
    try{
      const here=new URL(location.href)
      here.searchParams.delete('round')
      history.replaceState(history.state,'',here.href)
    }catch{/* The question works even when history is unavailable. */}
    return
  }
  const unfinished=pairs.find(p=>p.key===pace.last&&pending(p))
  if(automatic&&unfinished&&!location.hash&&!document.querySelector('dialog[open],#quiz[open]'))startPair(unfinished)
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
  const wrap=frame(q.a,'worlds',q.aspect)
  const cold=layer(q.right,q.b,q.mirror),warm=layer(q.left,q.a)
  const aperture=el('div','peekWindow')
  warm.classList.add('warm')
  aperture.append(warm)
  const slider=el('input','divider')
  slider.type='range';slider.min=0;slider.max=100;slider.value=50
  slider.setAttribute('aria-label','Сдвинь границу между мирами')
  const line=el('span','splitLine')
  line.append(el('b','','‹ ›'))
  const labels=el('div','worldLabels')
  const update=value=>{
    aperture.style.width=value+'%'
    line.style.setProperty('--split',value+'%')
    line.firstChild.style.opacity=(value<7||value>93)?0:1
    slider.setAttribute('aria-valuetext','Хоукинс '+value+'%, Изнанка '+(100-value)+'%')
  }
  // Let the native range handle touch, keyboard and assistive input.
  slider.oninput=()=>update(+slider.value)
  for(const [text,n] of [['Хоукинс',100],['Изнанка',0]]){
    labels.append(action(text,'',()=>{slider.value=n;update(n)}))
  }
  update(50)
  wrap.append(cold,aperture,line,slider)
  scene.append(labels,wrap,el('p','help','Сдвинь границу или нажми на название мира.'))
}
function spotScene(q,selected,submit){
  const [l,t,w,h]=q.crop
  const x=(q.target[0]-l)/w, y=(q.target[1]-t)/h
  const box=frame(q.crop,'spot',q.aspect)
  box.append(layer(q.image,q.crop))
  const pin=el('span','pin')
  const move=(x,y)=>{pin.style.left=x*100+'%';pin.style.top=y*100+'%'}
  const hint=el('p','help','Коснись улики на картинке.')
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
    hint.textContent=selected===0?'Улика найдена':'Здесь спрятана улика'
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
// Both signal games use the same string of C7 lamps. Only the original
// buttons receive input, so touches on the glass and label are identical.
let bulbSerial=0
function glassBulb(){
    const id='wireGlass'+(++bulbSerial)
    const lamp=el('span','wireGlass')
    lamp.setAttribute('aria-hidden','true')
    lamp.innerHTML=`<svg viewBox="0 0 56 89" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${id}" cx=".43" cy=".38" r=".65">
          <stop stop-color="currentColor"/><stop offset=".59" stop-color="currentColor" stop-opacity=".81"/>
          <stop offset=".84" stop-color="currentColor" stop-opacity=".43"/><stop offset="1" stop-color="currentColor"/>
        </radialGradient>
      </defs>
      <path fill="#060b0f" stroke="#090a0d" stroke-width="5" d="M14 20Q28 16 42 20Q54 27 49 48Q39 85 28 86Q17 85 7 48Q2 27 14 20Z"/>
      <path stroke="currentColor" stroke-width="2" fill="url(#${id})" d="M14 20Q28 16 42 20Q54 27 49 48Q39 85 28 86Q17 85 7 48Q2 27 14 20Z"/>
      <g stroke="#090a0d" stroke-linejoin="round">
        <path fill="#695342" stroke-width="3" d="M10 21L12 5Q28 -2 44 5L46 21Q28 18 10 21Z"/>
        <path fill="#251f1a" d="M33 4L42 6L44 19L35 18Z"/>
        <path fill="#fce4a8" stroke="none" d="M16 6L23 4L22 19H14Z"/>
        <path stroke-width="2" d="M12 9Q28 5 44 9M11 14Q28 10 45 14M11 18Q28 15 45 18"/>
      </g>
      <path d="M21 24L25 49Q28 51 31 49L35 24" stroke="#34241d" stroke-width="1.7" opacity=".45"/>
      <path d="M25 49L28 53L31 49" stroke="#fff1ad" stroke-width="2" stroke-linecap="round"/>
      <ellipse class="wireFire" cx="28" cy="48" rx="15" ry="28" fill="#fff6b0"/>
      <path d="M20 24Q7 30 15 50Q14 35 24 25Z" fill="#fff7dc"/>
      <path d="M43 31Q49 46 31 76M18 56L20 62" stroke="#fff9d8" stroke-width="2" opacity=".72" stroke-linecap="round"/>
    </svg>`.replace(/>\s+</g,'><')
    return lamp
}
const wireInk=['#f62e16','#ffae04','#00c880','#15abff','#f04b85','#f98618']
groups.forEach(({light},i)=>{
  light.style.color=wireInk[i%4]
  light.append(glassBulb())
})
window.styleHawkinsWire=function(row){
  if(row.classList.contains('hawkinsWire'))return
  row.classList.add('hawkinsWire')
  const tilt=[14,5,-8,-13,7,-14]
  const bulbs=Array.from(row.children)
  bulbs.forEach((button,i)=>{
    const x=(i+.5)/bulbs.length
    const label=el('span','wireLabel',button.textContent)
    button.style.setProperty('--tint',wireInk[i%wireInk.length])
    button.style.setProperty('--drop',(.1+.8*4*x*(1-x)).toFixed(3))
    button.style.setProperty('--lean',tilt[i%tilt.length]+'deg')
    const lamp=glassBulb()
    button.replaceChildren(lamp,label)
  })
}

function sequenceScene(q,selected,submit){
  const token=playToken, memory=q.kind==='lights'
  const path=[...q.seq]
  const options=memory?['1','2','3','4']:[...q.keys]
  const row=el('div','lightsRow')
  const text=el('p','help')
  text.setAttribute('role','status')
  const out=el('div','dots')
  const colors=['#ff8174','#ffe38b','#78edc6','#75bfff','#eaafff']
  if(selected!==undefined){
    const solved=el('div','solved')
    solved.append(el('small','',memory?'Сигнал':'Сообщение'))
    path.forEach(v=>{
      const dot=el('span','done',v)
      dot.style.setProperty('--lamp',colors[options.indexOf(v)])
      out.append(dot)
    })
    solved.append(out)
    scene.append(solved)
    return
  }
  let entered=[],playing=false,attempt=0
  const current=()=>quiz.hasAttribute('open')&&token===playToken&&row.isConnected
  function refresh(){
    out.replaceChildren(...path.map((_,i)=>{
      const key=entered[i],index=options.indexOf(key)
      const dot=el('span',key!==undefined?'done':'',key??'·')
      if(index>=0)dot.style.setProperty('--lamp',colors[index])
      return dot
    }))
    for(const btn of row.children)btn.disabled=playing
  }
  function idle(){
    text.textContent=memory?'Посмотри сигнал и повтори его на лампочках.':'Набери ответ на гирлянде. Буквы можно повторять.'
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
        text.textContent=memory?'Сигнал отличается. Попробуй ещё раз.':'Попробуй другое слово или открой ответ.'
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
  window.styleHawkinsWire(row)
  scene.append(row,out,text)
  answers.append(replay,action('Показать ответ','reveal',()=>submit(-1)))
}
function ask(){
  const id=active.ids[step], q=active.extra?.[step]||bank[id]
  const prev=trial?undefined:results[id]
  clearSheet(q.question,(active.training?'':'Викторина · ')+active.name+' · '+(step+1)+'/2')
  const token=playToken
  quiz.dataset.view=q.kind
  let submitted=false
  const more=step===0&&(trial||!answered(active.ids[1]))
  function navigation(done){
    const next=$('qnext')
    next.hidden=false
    next.textContent=more?(done?'Второй вопрос':'Пропустить вопрос'):
      $('chapterOffer')?.textContent||'Вернуться к сборке'
    next.classList.toggle('primary',done)
    next.onclick=e=>{
      if(!quiz.hasAttribute('open'))return
      if(!e.isTrusted){markQuiz('ignored');return}
      acceptRound('skip')
      if(more){step=1;ask()}
      else closeQuiz()
    }
  }
  navigation(prev!==undefined)
  const submit=value=>{
    if(submitted||token!==playToken||!quiz.hasAttribute('open'))return
    acceptRound('answer')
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
    else if(q.kind==='dial')dialScene(q,value,submit)
    else if(q.kind==='lights'||q.kind==='code')sequenceScene(q,value,submit)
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
    }else if(q.fact){
      const recap=el('details','recap')
      recap.append(el('summary','','Вспомнить факт'),el('p','',q.fact))
      feedback.append(recap)
    }else if(q.kind==='choice')feedback.append(el('p','help','Выбери один вариант.'))
    $('qscore').textContent=trial?(active.training?'Тренировка без зачёта.':active.extra?'Патруль не влияет на счёт.':active.key?'Повтор не меняет счёт.':'Пробный эфир не влияет на счёт.'):'Верно '+score()+' из '+played()+'  ·  Всего '+bank.length
  }
  render(prev)
}
quizBadge()
