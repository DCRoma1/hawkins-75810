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
  try{localStorage.setItem(key,JSON.stringify(value))}catch{say('Не удалось сохранить результат на этом устройстве.')}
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
const completed=ids=>ids.every(i=>checked.has(i))
const allDone=c=>completed(groups[c].ids)
const pending=pair=>pair.ids.some(i=>!answered(i))
const hasStarted=pair=>pair.ids.some(answered)
const openPair=pair=>hasStarted(pair)||(pair.unlock===null?pair.c===0||allDone(pair.c):completed(pair.unlock))

// Three stops per chapter. A page turn without a check mark never starts a round.
for(let c=0;c<groups.length;c++){
  const ids=groups[c].ids, j=c*2
  const [a,b]=stories.diagrams.slice(j,j+2)
  const [u,v]=stories.series.slice(j,j+2)
  for(const note of [a,b,u,v])clues.set(indexOfPage(c,note.page),note)
  const last=ids.at(-1)
  function add(name,qs,unlock){pairs.push({c,name,ids:qs,unlock})}
  const segment=(from,to)=>ids.filter(i=>pages[i][1]>=from&&pages[i][1]<=to)
  add('За кадром',[40+j,20+j],segment(Math.min(a.page,u.page),a.ask))
  add(['Сигнал шерифа','Азбука огней','По порядку','Ответ из дома','Код на стене','Эхо из Изнанки','Два мира · Диван','Два мира · Крыльцо','Два мира · Гирлянда','Два мира · Под крышей'][c],
    [70+c,21+j],segment(b.page,Math.max(b.page+3,Math.min(b.ask,pages[last][1]-3))))
  add('Найди на схеме',[60+c,41+j],ids)
  add('Знаток Хоукинса',[j,j+1],null)
}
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
    if(!crop.firstChild)crop.append(layer((1+Math.floor(q.chapter/5))+'-'+q.page,q.crop))
    crop.hidden=!crop.hidden
    btn.textContent=crop.hidden?'Показать крупно':'Свернуть'
    btn.setAttribute('aria-expanded',String(!crop.hidden))
  })
  btn.setAttribute('aria-expanded','false')
  container.append(btn,crop)
}
function showClue(){
  const q=clues.get(pos), box=$('clue')
  box.replaceChildren();box.hidden=!q
  if(!q)return
  const tag=el('div','clueLine')
  tag.append(el('small','',q.crop?'Деталь на схеме':'За кадром'))
  if(!q.crop)tag.append(sourceLink(q))
  box.append(tag,el('p','',q.fact))
  if(q.crop)detail(q,box)
}
function afterBuild(i){
  if(!automatic||quiz.open||document.body.classList.contains('focus'))return
  const pair=pairs.find(p=>p.unlock?.includes(i)&&pending(p)&&openPair(p))
  if(pair)startPair(pair)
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
  const next=ready.find(p=>p.c===current)??ready.at(-1)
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
      const suffix=available?(progress===2?'✓ '+pair.ids.filter(right).length+'/2':progress?'Продолжить':'Начать'):(pair.unlock&&pair.unlock!==groups[c].ids?'Стр. '+pages[pair.unlock[0]][1]+'–'+pages[pair.unlock.at(-1)][1]:'В конце этапа')
      btn.append(el('span','',pair.name),el('small','',suffix))
      rows.append(btn)
    }
  }
  select.onchange=refresh;refresh()
  scene.append(select,rows)
  const label=el('label','autoQuiz','Показывать вопросы по ходу сборки')
  const auto=el('input')
  auto.type='checkbox';auto.checked=automatic
  auto.onchange=()=>{automatic=auto.checked;remember('hawkinsPrompts',automatic)}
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
  const read=[...clues].filter(([i])=>checked.has(i)||pos===i).sort((a,b)=>a[0]-b[0])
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
    (played()?'Верно '+score()+' из '+played()+'  ·  ':'')+'Отмечай страницы кнопкой «Готово», чтобы открыть новые пары.'
}
function startPair(pair,sample=false){
  active=pair;trial=sample
  step=!sample&&answered(pair.ids[0])&&!answered(pair.ids[1])?1:0
  ask()
}
$('challenge').onclick=hub
$('qclose').onclick=()=>quiz.close()
quiz.onclose=()=>{playToken++}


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
    dial.setAttribute('aria-valuetext',q.options[n])
  }
  dial.oninput=()=>{n=+dial.value;refresh()}
  refresh()
  control.append(output,dial)
  const scale=el('div','dialNums')
  q.options.forEach((s,i)=>{
    const btn=action(s,'',()=>{n=i;refresh()})
    btn.disabled=selected!==undefined
    scale.append(btn)
  })
  control.append(scale);scene.append(control)
  dial.disabled=selected!==undefined
  if(selected===undefined)answers.append(action('Ответить','choice confirm',()=>submit(n)))
}
function sequenceScene(q,selected,submit){
  const token=playToken
  const memory=q.kind==='lights', code=q.kind==='code'
  const path=memory||code?[...q.seq]:q.options
  if(selected!==undefined){
    scene.append(el('p','solved',path.join('  →  ')))
    return
  }
  const options=memory?['1','2','3','4']:code?[...q.keys]:[path[2],path[0],path[1]]
  const row=el('div',memory||code?'lightsRow':'orderRow')
  const text=el('p','help')
  text.setAttribute('role','status')
  const out=el('div','dots')
  let waiting=memory,entered=[],playing=false
  const refresh=()=>{
    out.replaceChildren(...path.map((v,i)=>el('span',i<entered.length?'done':'',entered[i]??'·')))
    row.querySelectorAll('button').forEach(btn=>btn.disabled=waiting||(!memory&&entered.includes(btn.textContent)))
  }
  const clear=()=>{entered=[];refresh()}
  const colors=['#ff705f','#ffe38b','#78edc6','#75bfff','#eaafff']
  options.forEach((key,i)=>{
    const b=action(key,'',()=>{
      if(waiting||playing||token!==playToken)return
      entered.push(key)
      b.classList.add('blink');setTimeout(()=>b.classList.remove('blink'),260)
      cue(clickFx);refresh()
      if(entered.length<path.length)return
      if(entered.every((v,j)=>v===path[j])){submit(0);return}
      text.textContent=memory?'Попробуй снова. Можно ещё раз посмотреть сигнал.':'Порядок другой. Попробуй ещё раз.'
      clear()
    })
    b.style.setProperty('--lamp',colors[i])
    row.append(b)
  })
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const replay=action(memory?'Показать сигнал':'Сначала','replay',async()=>{
    if(playing)return
    clear()
    if(!memory)return
    playing=true;waiting=true;replay.disabled=true;refresh()
    text.textContent='Запоминай, какие огоньки зажгутся.'
    await pause(420)
    for(const digit of path){
      if(token!==playToken||!quiz.open)return
      const b=row.children[+digit-1]
      b.classList.add('blink')
      text.textContent='Огонёк '+digit
      cue(clickFx)
      await pause(660)
      b.classList.remove('blink')
      if(token!==playToken||!quiz.open)return
      text.textContent='·'
      await pause(240)
    }
    if(token!==playToken||!quiz.open)return
    playing=false;waiting=false;replay.disabled=false;replay.textContent='Ещё раз'
    text.textContent='Теперь твоя очередь. Нажимай на огни.'
    refresh()
  })
  text.textContent=memory?'Посмотри сигнал и нажми на те же огни.':code?'Нажимай на буквы в том порядке, в котором они идут в слове.':'Коснись действий по порядку.'
  refresh()
  scene.append(row,out,text)
  answers.append(replay,action('Показать ответ','reveal',()=>submit(-1)))
}
function ask(){
  const id=active.ids[step], q=bank[id]
  const prev=trial?undefined:results[id]
  clearSheet(q.question,(trial?'Пробный эфир':active.name)+' · '+(step+1)+'/2')
  const token=playToken
  quiz.dataset.view=q.kind
  let submitted=false
  const submit=value=>{
    if(submitted||token!==playToken||!quiz.open)return
    submitted=true
    const before=medals.map(m=>m[1]())
    if(!trial){
      results[id]=value
      remember('hawkinsQuiz1',results)
      quizBadge()
    }
    playToken++
    const correct=value===answerKey(q)
    const earned=trial?[]:medals.filter((m,k)=>!before[k]&&m[1]()).map(m=>m[0])
    if(correct)cue(clickFx)
    // Keep the divider and its position when giving feedback.
    if(q.kind!=='split')scene.replaceChildren()
    answers.replaceChildren()
    render(value,true,earned)
    if(feedback.getBoundingClientRect().bottom>quiz.getBoundingClientRect().bottom)
      feedback.scrollIntoView({block:'nearest'})
  }
  function render(value,fresh=false,earned=[]){
    const done=value!==undefined
    if(q.kind==='spot')spotScene(q,value,submit)
    else if(q.kind==='dial')dialScene(q,value,submit)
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
    const more=step===0
    $('qnext').hidden=false
    $('qnext').textContent=more?(done?'Второй вопрос':'Пропустить вопрос'):'Вернуться к сборке'
    $('qnext').classList.toggle('primary',done)
    $('qnext').onclick=()=>{if(more){step=1;ask()}else quiz.close()}
    $('qscore').textContent=trial?'Пробный эфир не влияет на счёт.':'Верно '+score()+' из '+played()+'  ·  Всего '+bank.length
  }
  render(prev)
}
quizBadge()
showClue()
