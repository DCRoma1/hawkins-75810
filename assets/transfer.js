// Safari copies cookies, but not localStorage, when creating an iOS Home Screen web app.
// Read the snapshot before the guide writes its initial page. This is a one-time copy.
window.createHandoff = function (catalogue) {
  'use strict'
  const keys = ['hawkins75810_v1', 'hawkinsSteps2', 'hawkinsQuiz1', 'hawkinsFlow1',
    'hawkinsPrompts', 'hawkins-75810:two-worlds:light','hawkinsAdventure1']
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches
  const ios = /iPhone|iPod|iPad/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const automatic = ios && !installed && window.isSecureContext
  const cookie = 'hawkins75810Install1='
  const attributes = '; Path=' + new URL('./', location.href).pathname + '; SameSite=Strict; Secure; Max-Age='
  const sizes = catalogue.map(([book,page])=>buildSheets[book+'-'+page].length)
  const limits = Array(20).fill(3).concat(stories.diagrams.concat(stories.series,stories.spots,stories.special)
    .map(q=>['choice','split','dial'].includes(q.kind) ? q.options.length : 1))
  const emptyFlow = ()=>({steps:[],seen:{},shown:[],opened:[],count:0,wait:3,recent:[],last:null,practice:0})
  const has = (o,k)=>Object.prototype.hasOwnProperty.call(o,k)
  const int = (n,max=2147483647)=>Number.isInteger(n) && n>=0 && n<=max
  const panel = (p,k)=>int(p,sizes.length-1) && int(k,sizes[p]-1)
  const group = s=>typeof s==='string' && /^[0-9]-(early|late|signal|spot)$/.test(s)
  const unique = a=>new Set(a).size===a.length
  function requireValid(ok) {
    if(!ok)throw Error('Invalid progress record')
  }
  function flowOf(values) {
    requireValid(Array.isArray(values) && values.length===9)
    const [count,wait,steps,seen,shown,opened,recent,last,practice] = values
    requireValid(int(count) && int(practice) && (wait===3||wait===6))
    // Each forward action counts, including a panel revisited after going back.
    requireValid(Array.isArray(steps) && steps.length<wait && steps.every(s=>
      typeof s==='string' && /^\d{1,3}\/\d$/.test(s) && panel(...s.split('/').map(Number))))
    requireValid(Array.isArray(recent) && recent.length<=6 && recent.every(r=>
      Array.isArray(r) && r.length===2 && panel(...r)))
    requireValid(Array.isArray(opened) && unique(opened) && opened.every(i=>int(i,9)))
    // An open, untouched question has a last key before it enters shown.
    requireValid(Array.isArray(shown) && unique(shown) && shown.every(group) && (last===null||group(last)))
    requireValid(seen && typeof seen==='object' && !Array.isArray(seen) &&
      Object.entries(seen).every(([id,n])=>/^[2-5]\d$/.test(id) && int(n,count)))
    return {count,wait,steps,seen,shown,opened,recent,last,practice}
  }
  function flowValues(f) {
    return [f.count,f.wait,f.steps,f.seen,f.shown,f.opened,f.recent,f.last,f.practice]
  }
  function read() {
    const [book,steps,answers,flow,prompts,light,games] = keys.map(k=>JSON.parse(localStorage.getItem(k)))
    const pos = book?.pos ?? 0
    const slot = steps?.page===pos ? steps.slot : 0
    const pages = new Set(book?.done||[])
    requireValid(panel(pos,slot) && [...pages].every(i=>int(i,sizes.length-1)))
    const marks = sizes.map((size,i)=>pages.has(i) ? (1<<size)-1 : 0)
    for(const [p,slots] of Object.entries(steps?.partial||{})){
      requireValid(/^\d{1,3}$/.test(p) && Array.isArray(slots) && slots.every(k=>panel(+p,k)))
      for(const k of slots)marks[+p]|=1<<k
    }
    return {pos,slot,marks,answers:answers||{},flow:{...emptyFlow(),...flow},prompts:prompts!==false,light:light===1,games:games||{won:0,seen:0}}
  }
  // One six-bit mask per printed page. Unanswered, revealed and wrong answers stay distinct.
  const alphabet = '.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_'
  function checksum(s) {
    // Detect accidental clipboard edits. This is not an authentication mechanism.
    let sum=0
    for(let i=0;i<s.length;i++)sum=(sum*31+s.charCodeAt(i))>>>0
    return sum.toString(36)
  }
  function encode(state) {
    const {pos,slot,marks,answers,flow,prompts,light,games}=state
    const progress=marks.map(m=>alphabet[m]).join('').replace(/\.+$/,'')
    const quiz=limits.map((_,i)=>!has(answers,i)?'.':answers[i]===-1?'-':String(answers[i])).join('').replace(/\.+$/,'')
    const payload=JSON.stringify([pos,slot,progress,quiz,flowValues(flow),prompts,light,[games.won,games.seen,!!games.quiet]])
    const body=btoa(payload).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
    const code='HK1.'+body+'.'+checksum(body)
    requireValid(code.length<3700)
    return code
  }
  function decode(code) {
    requireValid(code.length<3700 && /^HK1\.[A-Za-z0-9_-]+\.[0-9a-z]+$/.test(code))
    const [,body,check]=code.split('.')
    requireValid(check===checksum(body))
    const data=JSON.parse(atob(body.replace(/-/g,'+').replace(/_/g,'/')))
    requireValid(Array.isArray(data) && (data.length===7||data.length===8))
    const [pos,slot,progress,quiz,values,prompts,light,extra=[0,0,false]]=data
    requireValid(Array.isArray(extra)&&extra.length===3&&int(extra[0],8191)&&int(extra[1],2097151)&&typeof extra[2]==='boolean')
    const games={won:extra[0],seen:extra[1],quiet:extra[2]}
    requireValid(panel(pos,slot) && typeof prompts==='boolean' && typeof light==='boolean')
    requireValid(typeof progress==='string' && progress.length<=sizes.length)
    const marks=sizes.map((size,i)=>{
      const m=alphabet.indexOf(progress[i]||'.')
      requireValid(int(m,(1<<size)-1))
      return m
    })
    requireValid(typeof quiz==='string' && quiz.length<=limits.length && /^[.0-9-]*$/.test(quiz))
    const answers={}
    Array.from(quiz).forEach((v,i)=>{
      if(v==='.')return
      if(v==='-'){requireValid(limits[i]===1);answers[i]=-1}
      else{requireValid(int(+v,limits[i]-1));answers[i]=+v}
    })
    return {pos,slot,marks,answers,flow:flowOf(values),prompts,light,games}
  }
  function merge(local,incoming) {
    const a=local.flow,b=incoming.flow,count=Math.max(a.count,b.count)
    const seen={}
    // Preserve how many steps each fact has been familiar, even with different counters.
    for(const f of [a,b])for(const [id,at] of Object.entries(f.seen)){
      seen[id]=Math.min(seen[id]??count,count-f.count+at)
    }
    const union=(x,y)=>[...new Set([...x,...y])]
    const flow={...b,count,seen,shown:union(a.shown,b.shown),opened:union(a.opened,b.opened),
      practice:Math.max(a.practice,b.practice)}
    return {...incoming,marks:local.marks.map((m,i)=>m|incoming.marks[i]),
      answers:{...incoming.answers,...local.answers},flow,light:local.light||incoming.light,
      games:{won:incoming.games.won|local.games.won,seen:incoming.games.seen|local.games.seen,quiet:incoming.games.quiet}}
  }
  function write(state) {
    const {pos,slot,marks,answers,flow,prompts,light,games}=state
    const done=[],partial={}
    marks.forEach((m,i)=>{
      if(m===(1<<sizes[i])-1)done.push(i)
      else if(m)partial[i]=Array.from({length:sizes[i]},(_,k)=>k).filter(k=>m&(1<<k))
    })
    const values=[{pos,done},{page:pos,slot,partial},answers,flow,prompts,light?1:null,games]
    const old=keys.map(k=>localStorage.getItem(k))
    let i=0
    try{
      for(;i<keys.length;i++){
        if(values[i]===null)localStorage.removeItem(keys[i])
        else localStorage.setItem(keys[i],JSON.stringify(values[i]))
      }
    }catch(error){
      while(i-->0){
        if(old[i]===null)localStorage.removeItem(keys[i])
        else localStorage.setItem(keys[i],old[i])
      }
      throw error
    }
  }
  const ticket=()=>document.cookie.split(/;\s*/).find(s=>s.startsWith(cookie))?.slice(cookie.length)
  let started=false,queued=false,ready=false,notice='',pending=null,previous=''
  function refresh(force=false) {
    if(!automatic)return
    try{
      const code=encode(read())
      if(force||code!==previous){
        decode(code)
        document.cookie=cookie+code+attributes+'86400'
        ready=ticket()===code
        previous=ready?code:''
      }
    }catch{ready=false;previous=''}
  }
  function changed() {
    if(!automatic||!started||queued)return
    queued=true
    queueMicrotask(()=>{queued=false;refresh()})
  }
  if(installed){
    try{
      const code=ticket()
      if(code){
        const incoming=decode(code)
        if(keys.every(k=>localStorage.getItem(k)===null)){
          write(incoming)
          if(incoming.pos||incoming.slot||incoming.marks.some(Boolean)||Object.keys(incoming.answers).length||incoming.light||incoming.games.won)
            notice='Прогресс из Safari перенесён. Ответов в викторине — '+Object.keys(incoming.answers).length+'.'
        }else pending=incoming
        document.cookie=cookie+attributes+'0'
      }
    }catch{notice='Для переноса из Safari открой «…» → «Перенос прогресса».'}
  }
  function mount() {
    started=true
    refresh()
    const by=id=>document.getElementById(id)
    const popup=by('carry'),out=by('carryOut'),input=by('carryInput'),review=by('carryReview')
    const status=by('carryStatus'),apply=by('carryApply'),paste=by('carryPaste')
    const info=by('carryInfo'),copy=by('carryCopy')
    if(installed){
      // Keep the paste target above export so a tap cannot easily replace the code from Safari.
      paste.after(copy,out)
      copy.textContent='Скопировать код этого приложения'
      copy.classList.add('secondary')
    }
    function summary(s){
      const [book,page]=catalogue[s.pos]
      const n=buildSheets[book+'-'+page][s.slot][0]
      const title=n?'Шаг '+n:'Стр. '+page+(sizes[s.pos]>1?' · '+(s.slot+1)+'/'+sizes[s.pos]:'')
      const count=s.marks.reduce((total,m)=>total+m.toString(2).split('1').length-1,0)
      return 'Книга '+book+' · '+title+'\nСобрано '+count+' из '+sizes.reduce((a,b)=>a+b,0)+' · Ответов '+Object.keys(s.answers).length+' из '+limits.length
    }
    function preview(){
      const code=input.value.replace(/\s/g,'')
      review.hidden=true;apply.disabled=true
      status.textContent=''
      if(!code)return
      try{
        const source=decode(code),combined=merge(read(),source)
        by('carryAfter').textContent=summary(combined)
        review.hidden=false;apply.disabled=false
      }catch{status.textContent='Код не подошёл. Скопируй его целиком, начиная с HK1.'}
    }
    function open(){
      refresh(true)
      input.value=pending?encode(pending):''
      out.hidden=true;copy.disabled=false;paste.open=installed||!!pending
      info.textContent=pending?'Нашлась копия из Safari. Проверь, что изменится, и подтверди перенос.':
        installed?'В Safari открой «…» → «Перенос прогресса», скопируй код и вставь его сюда.':
        ready?'Копия для установки готова на 24 часа. В Safari нажми «Поделиться» → «На экран Домой». Если приложение уже установлено, перенеси прогресс по коду.':
        'Скопируй код и вставь его в этом же разделе на другом устройстве или в приложении.'
      by('carryPrivacy').hidden=!ready
      try{by('carryNow').textContent=summary(read())}
      catch{by('carryNow').textContent='Не удалось прочитать сохранение.';copy.disabled=true}
      preview()
      popup.showModal();popup.scrollTop=0
    }
    by('carryOpen').onclick=()=>{by('shelf').close();open()}
    by('carryDevice').onclick=()=>{by('device').close();open()}
    input.oninput=()=>{out.hidden=true;preview()}
    copy.onclick=async()=>{
      let code
      try{code=encode(read());decode(code)}
      catch{status.textContent='Не удалось прочитать сохранение.';return}
      try{
        await navigator.clipboard.writeText(code)
        status.textContent='Код скопирован. Вставь его в разделе «Перенос прогресса» в приложении.'
      }catch{
        out.hidden=false;out.value=code;out.focus();out.select();out.setSelectionRange(0,code.length)
        status.textContent='Выдели весь код и нажми «Скопировать».'
      }
    }
    apply.onclick=()=>{
      try{
        const combined=merge(read(),decode(input.value.replace(/\s/g,'')))
        write(combined)
        pending=null
        refresh(true)
        popup.close()
        window.resumeTransferredProgress()
        say('Прогресс объединён. Твои ответы сохранены.')
      }catch{status.textContent='Не удалось перенести прогресс. Проверь код и свободное место.'}
    }
    if(automatic){
      window.addEventListener('pageshow',()=>refresh(true))
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true)})
      window.addEventListener('storage',e=>{if(keys.includes(e.key))changed()})
    }
    if(notice)say(notice)
    if(pending&&!document.querySelector('dialog[open],#quiz[open]'))open()
  }
  document.addEventListener('DOMContentLoaded',mount,{once:true})
  return {changed}
}
