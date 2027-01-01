// Chapter milestones use the individual panels, independent of the printed numbering.
;(()=>{
 const catalog=pages.flatMap(([b,p,c],i)=>buildSheets[b+'-'+p].map((row,k)=>({i,k,b,p,c,row})))
 const ids=new Map(catalog.map(({i,k},j)=>[i+'/'+k,j+1]))
 const notes={
   "12": "Обрати внимание на цвет уголков. Когда машину перевернёшь обратно, чёрные детали спрячутся под кузовом.",
   "17": "Бежевая полоса пройдёт по обоим бортам машины. Сейчас легче всего заметить, если один край развёрнут не туда.",
   "22": "Наклейка превращает простую плитку в деталь бампера. Положи плитку на широкую пластину, чтобы она не крутилась.",
   "27": "Пока нет крыши, видно, как поперечные планки удерживают борта на одинаковом расстоянии.",
   "32": "В Хоукинсе целые улицы снимали в духе восьмидесятых. Обрати внимание на угловатый силуэт машины Хоппера.",
   "42": "Рисунок решётки образуют прорези в самой детали. Поднеси её к свету.",
   "47": "Шериф уже может отправляться на поиски. На крыше и заднем стекле удобно проверять симметрию машины.",
   "57": "Под полом дома прячутся соединения двух миров. Сейчас их куда легче рассмотреть, чем после установки стен.",
   "61": "Одна планка держится сразу за две нижние детали. Так же будут связаны стены обоих домов.",
   "74": "Крепления на углах похожи, но развёрнуты зеркально. Попробуй мысленно наложить одно на другое.",
   "79": "Боковые шипы позволяют повернуть направление сборки на четверть оборота.",
   "84": "У магнитолы в Изнанке тоже два динамика. Запомни, куда они смотрят.",
   "89": "По наклону белой детали сразу угадывается подушка. В другом мире она будет серой.",
   "103": "За спинкой дивана ещё видно опору. Совсем скоро внимание заберёт стена с буквами.",
   "108": "На одной стене сразу два интерьера. Со стороны кровати видна одна картинка, со стороны дивана — другая.",
   "115": "Присмотрись к скосу над окном. Вторая версия этой детали будет голубой.",
   "123": "На обложку газеты хватило одной наклейки. Газету можно разглядеть и в игре «Фонарик».",
   "134": "В тёмной версии дома у этих окон тоже будет три шторы. Сравни их, когда дойдёшь до второй книги.",
   "146": "На веранде в Хоукинсе стоит светлая мебель. Попробуй запомнить, что окажется в том же месте в Изнанке.",
   "154": "Две дуги оставляют проход свободным. Из комнаты через него ещё можно увидеть соседнюю стену.",
   "158": "Самое время сфотографировать гостиную сверху. После установки крыши этот ракурс закроется.",
   "162": "Выемка в центре останется видна с нижней стороны. Взгляни на будущую крышу со стороны комнат.",
   "167": "Скруглённые края и ровная верхняя линия получаются из коротких элементов на длинном основании.",
   "177": "Попробуй включить свет в полутёмной комнате. Узор гирлянды лучше виден, если смотреть со стороны дивана.",
   "186": "Во второй книге те же контуры приходится узнавать по форме. Цвет пола уже другой.",
   "191": "Стыки соседних рядов смещены друг относительно друга. Так пол держит форму, когда его поднимают.",
   "196": "Скос оставляет свободное место под краем участка. Снизу его видно лучше, чем сверху.",
   "205": "Голубая дорожка повторяет путь к двери первого дома. Посмотри на оба крыльца с одного ракурса.",
   "210": "Один выступ меняет силуэт столика. Сравни его с мебелью из первой гостиной.",
   "220": "Контур одеяла держат скруглённые боковые детали. Похожий приём использован на подлокотниках дивана.",
   "224": "В Хоукинсе диван был в жёлтую и белую полоску. Здесь цвета почти сливаются в темноте.",
   "229": "Перегородка служит ориентиром между комнатами. Дальше на ней появится телефон.",
   "237": "В первом доме трубка жёлтая. В Изнанке поменялся цвет, а положение осталось тем же.",
   "241": "Над окном снова две опоры и скос. Сравни цвет этих деталей с первым домом.",
   "248": "На месте цветных проводов теперь ветки. Именно здесь лучше всего видна разница между двумя гостиными.",
   "258": "Те же три шторы, что в первой книге, теперь почти сливаются со стенами.",
   "273": "Теперь можно поставить два дома верандами к себе и сравнить мелочи у входа.",
   "282": "До закрытия крыши загляни в комнаты сверху. Это последний удобный ракурс для парного фото.",
   "286": "Чтобы понять, где у крыши лицевая сторона, следи за гладкими поверхностями и выступами на противоположной стороне.",
   "290": "Длинная пластина перекрывает сразу несколько стыков. Проверь их сбоку на просвет.",
   "295": "Пока крыша лежит отдельно, удобно посмотреть, как её длинный край усилен изнутри.",
   "303": "У тёмной крыши есть сюрприз. Если заглянуть под неё со стороны комнат, ветка нависает прямо над диваном.",
   "310": "Теперь силуэты крыш почти совпадают. Попробуй отыскать отличия по краям и возле трубы.",
   "319": "Деревья будут удерживать обе версии дома. Для каждой опоры понадобится отдельная копия этого основания.",
   "324": "Из трёх коротких планок выходит одна вертикальная линия. Под корой она станет почти незаметна.",
   "329": "Два цвета на одном корне отмечают границу между мирами.",
   "334": "У дерева будет сразу две кроны. Удобнее сверять обе опоры, положив их параллельно.",
   "339": "Прозрачный стержень меньше бросается в глаза среди неровностей корня.",
   "344": "Выемка между уголками видна с торца. Сравни её ширину у обеих опор.",
   "349": "Круглые детали нарушают прямую линию ветки. С расстояния они похожи на отдельные листья.",
   "354": "Число рядом с осью обозначает её длину. Сверить размер на экране в масштабе 1 к 1 нельзя без калибровки.",
   "359": "После переворота модели эта развилка окажется с другой стороны. Посмотри на неё с обоих концов.",
   "364": "Коричневая ось становится почти незаметной на фоне ствола. До установки веток проверь её глубину.",
   "369": "Боковое отверстие легко потерять среди ветвей. Сейчас его ещё хорошо видно.",
   "374": "В светлом мире крона зелёная, а внизу остаются голые ветви. Лучше всего контраст виден на фоне однотонной стены."
}
 const entries=[
   ['portal','Портал','Найди три цифры','Проводник','aperture'],
   ['radio','Рация','Совмести две волны','Радист','radio'],
   ['frost','Иней','Верни свет','Оттепель','snow'],
   ['flashlight','Фонарик','Отыщи три улики','Следопыт','torch'],
   ['compass','Компас','Поймай три сигнала','Навигатор','compass'],
   ['differences','Пять отличий','Сравни две гостиные','Зоркий глаз','split'],
   ['letters','Стена с буквами','Прочти послание','Дешифровщик','code'],
   ['brick','Световой кирпичик','Передай ритм','Связист','bulb'],
   ['seal','Закрой портал','Соедини два дома','Хранитель границы','link'],
   ['ride','Ночной заезд','Собери огни до финиша','Велогонщик','ride'],
   ['pairs','Двойники','Найди пары снимков','Фотограф','pairs'],
   ['scope','Скачок','Спаси сигнал от помех','Оператор','scope']
 ]
 const route=[[21,0],[39,1],[57,2],[75,3],[93,4],[111,9],[129,5],[157,6],[171,7],
  [189,10],[207,4],[225,6],[243,5],[261,11],[279,4],[297,6],[314,8],[332,9],[350,7],[368,11],[144,10]]
 const episodes=[
  ['Сигнал в лесу','У дороги остался велосипед. В рации Хоппера сквозь треск слышны три цифры. Найди их в гостиной.'],
  ['Следы у крыльца','К дому ведут два следа. У порога один обрывается. Второй уходит прямо под пол.'],
   ['Свет в окне','На столе раскрытая газета. Загляни под диван.'],
  ['За стеной','Из соседней комнаты доносится стук. Ты обходишь перегородку, но там никого. Стук теперь позади.'],
  ['Первая буква','Кто-то пытается связаться с тобой через гирлянду. Световой кирпичик под крышей поможет ответить.'],
  ['Вторая сторона','На той же дороге снова видны следы. Теперь они идут в обратную сторону.'],
  ['Тёмная гостиная','Тот же диван. Та же стена. Вместо горящих огоньков по ней ползут ветви. Приглядись к буквам.'],
  ['Эхо','В доме напротив одна за другой закрываются двери. На крыльце остаётся только слабый свет.'],
  ['Холодный свет','На крыше две тени в точности повторяют твои движения. Пора поставить дома рядом.'],
  ['Граница миров','Соедини основания домов и поставь их на опоры. Когда зажжётся последняя лампочка, прочти послание.']
 ]
 const icons={
  aperture:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
  radio:'M3 8h18v12H3zM5 8l13-5M7 12h4m-4 4h1m8-4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5',
  snow:'M12 2v20M4 7l16 10M4 17L20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4M20 13l-4 1 1 4',
  torch:'M4 4h16l-5 8v9H9v-9L4 4zM8 11h8M12 15v2',
  compass:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M16 8l-2 6-6 2 2-6z',
  split:'M12 2v20M8 9l-4 3 4 3m8-6 4 3-4 3',
  code:'M4 5h16v14H4zM7 10h1m3 0h1m3 0h1m-7 4h6',
  bulb:'M8 16c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7zM10 20h4',
  link:'M9 15l6-6M7 11l-2 2a4 4 0 0 0 6 6l2-2M11 7l2-2a4 4 0 1 1 6 6l-2 2',
  film:'M3 5h18v14H3zM7 5v14M17 5v14M3 9h4m-4 5h4m10-5h4m-4 5h4',
  photo:'M3 7h5l2-3h4l2 3h5v13H3zM12 10a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7',
  time:'M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v6l4 2',
  menu:'M4 5h16M4 12h16M4 19h16'
 }
 const icon=name=>glyph(icons[name])
 const storage='hawkinsAdventure1'
 let log=getStore(storage,{won:0,seen:0})
 const saveLog=()=>remember(storage,log)
 // Original film awards remain in bit 9. Never credit them as a ride.
 const awardBit=n=>1<<(n<9?n:n+1)
 const owns=n=>(log.won&awardBit(n))!==0
 const index=()=>ids.get(pos+'/'+currentSlot())||1
 const layerDialog=el('dialog')
 layerDialog.id='journey'
 layerDialog.setAttribute('aria-label','Приключение в Хоукинсе')
 layerDialog.innerHTML='<div class="jtop"><button type="button" class="jback" aria-label="К сборке">К сборке</button><b></b><button type="button" class="jlist" aria-label="Все игры">'+glyph('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')+'</button></div><div class="jbody"></div><div class="jfoot" hidden></div>'
 document.body.append(layerDialog)
 const get=s=>layerDialog.querySelector(s)
 const main=get('.jbody'),foot=get('.jfoot'),back=get('.jback'),list=get('.jlist')
 back.innerHTML=glyph('M14.5 5 7.5 12l7 7')
 const aura=el('div','jaura')
 layerDialog.prepend(aura)
 let dispose,run=0
 function clean(){
   run++
   layerDialog.style.removeProperty('--signal')
   layerDialog.style.removeProperty('--heat')
   try{dispose?.()}catch{}
   dispose=null
 }
 function leave(){
   clean()
   if(layerDialog.open)layerDialog.close()
 }
 layerDialog.addEventListener('close',()=>{if(!layerDialog.open)clean()})
 back.onclick=leave
 function view(label,style){
   clean()
   main.replaceChildren();foot.replaceChildren();foot.hidden=true
   layerDialog.dataset.page=style
   delete layerDialog.dataset.playing
   aura.replaceChildren()
   main.dataset.enter=String(run%2)
   back.onclick=leave
   back.setAttribute('aria-label','К сборке')
   get('.jtop b').textContent=label
   list.setAttribute('aria-label','Все игры')
   list.onclick=()=>hubGames()
   list.hidden=style==='list'
   if(!layerDialog.open)layerDialog.showModal()
   layerDialog.scrollTop=0
   return run
 }
 const btn=(text,actionFn)=>action(text,'jbutton',actionFn)
 function box(title,desc,kind,click,complete=false){
   const item=action('','jrow',click)
   item.innerHTML=icon(kind)
   const label=el('div')
   label.append(el('b','',title),el('span','',desc))
   item.append(label,el('strong',complete?'jw':'',complete?'✓':'›'))
   return item
 }
 function photo(c){
   leave()
   window.openDiary(c)
 }
 function hubGames(bookmark){
   const c=pages[pos][2]
   view('Игровой зал','list')
   const head=el('div','jg-heading')
   const won=entries.filter((_,i)=>owns(i)).length
   head.append(el('h2','','Мини-игры'),el('p','jmuted',won+' из '+entries.length+' наград'))
   const grid=el('div','jg-grid')
   const order=[9,10,11,0,1,2,3,4,5,6,7,8]
   order.forEach((n,slot)=>{
     const [id,name,desc,award]=entries[n]
     const item=action('','jrow gameTile',()=>play(n,true,{
       id,top:layerDialog.scrollTop,width:layerDialog.clientWidth,height:layerDialog.clientHeight
     }))
     item.dataset.gameId=id
     const caption=el('div','jg-label')
     const title=el('b','',name)
     const blurb=el('span','',owns(n)?'Награда «'+award+'»':desc)
     caption.append(title,blurb)
     const mark=el('strong',owns(n)?'jw':'')
     mark.innerHTML=owns(n)?glyph('m5 12 4 4L19 6'):glyph('M8 5v14l11-7z',true)
     mark.setAttribute('aria-hidden','true')
     item.append(window.gameCover(n),caption,mark)
     if(!slot)item.append(el('small','jg-kicker','ХОУКИНС  /  1983'))
     grid.append(item)
   })
   const signal=action('','jwire',garland)
   signal.append(el('b','','Гирлянда'),el('span','','Повтори вспышки'))
   const lights=el('span','jwire-art')
   for(let n=0;n<4;n++){
     const bulb=glassBulb()
     bulb.style.color=wireInk[n]
     lights.append(bulb)
   }
   signal.append(lights)
   signal.insertAdjacentHTML('beforeend',glyph('M9 5l7 7-7 7'))
   main.append(head,signal,grid)
   const intro=action('','jcover',()=>chapter(c,false))
   intro.append(el('small','',label(c)+' · Серия '+(c+1)),el('b','',episodes[c][0]))
   main.append(intro)
   if(checked.size===pages.length)main.append(btn('Посмотреть финал',()=>chapter(9,true)))
   main.append(box('Фотодневник','Фото сборки и таймлапс','photo',()=>photo(c)),box('Перемотка','Сравни последние шаги','time',rewind))
   if(log.won&512)main.append(el('p','jsecret','✦  Монтажёр · Архив'))
   if([0,1,2].every(owns))main.append(el('p','jsecret','✦  Исследователь Изнанки'))
   if(checked.size===pages.length)main.append(el('p','jsecret','✦  Спаситель Хоукинса'))
   const toggle=el('label','jtoggle','Предлагать мини-игры при сборке')
   const check=el('input');check.type='checkbox'
   check.checked=!log.quiet
   check.onchange=()=>{log.quiet=!check.checked;saveLog();signalLabel()}
   toggle.append(check);main.append(toggle)
   const credit=el('a','gameSources','Открытый код и лицензии')
   credit.href='assets/arcade-MIT.txt';credit.target='_blank';credit.rel='noopener'
   main.append(credit)
   if(bookmark){
     const tile=grid.querySelector('[data-game-id="'+bookmark.id+'"]')
     if(!tile)return
     tile.focus({preventScroll:true})
     // Preserve the tapped card if the phone was rotated during play.
     if(layerDialog.clientWidth!==bookmark.width||layerDialog.clientHeight!==bookmark.height)
       tile.scrollIntoView({block:'center',behavior:'instant'})
     else layerDialog.scrollTop=bookmark.top
   }
 }
 function play(n,manual=false,bookmark){
   const [id,name,,award]=entries[n]
   const token=view(name,'game')
   if(bookmark)list.onclick=()=>hubGames(bookmark)
   layerDialog.dataset.playing=id
   aura.append(window.gameCover(n))
   let complete=false
   function win(){
     if(complete||token!==run||!layerDialog.open)return
     complete=true
     const repeat=owns(n)
     log.won|=awardBit(n);saveLog()
     const next=manual&&n<2
     const badge=n<3&&!repeat&&[0,1,2].every(owns)?award+' · Исследователь Изнанки':award
     foot.append(el('div','jaward',(repeat?'✓  ':'✦  ')+badge),btn(next?'Далее · '+entries[n+1][1]:'К сборке',next?()=>play(n+1,true,bookmark):leave))
     foot.hidden=false
     softCue(6)
   }
   try{
     const render=id==='ride'?window.renderRide:n>=10?window.renderArcade:
       n<4||id==='differences'?window.renderSignal:window.renderQuest
     dispose=render(main,id,win)
   }catch(err){
     main.replaceChildren(el('h2','','Игра пока недоступна'),el('p','jmuted','Проверь загрузку для офлайна в меню «На телефон».'))
     foot.hidden=false;foot.append(btn('К сборке',leave))
   }
 }
 function tickets(){
   view('Мои билеты','tickets')
   list.hidden=true
   window.storyCards.book(main,episodes,c=>ticket(c,tickets),()=>chapter(9,true,tickets))
 }
 function ticket(c,from){
   if(!allDone(c))return tickets()
   view('Билет № '+String(c+1).padStart(2,'0'),'ticket')
   list.hidden=true
   back.onclick=from
   back.setAttribute('aria-label','Назад')
   dispose=window.storyCards.ticket(main,c,episodes[c],()=>chapter(c,false,()=>ticket(c,from)))
 }
 // Browsing jackets must never move the builder or unlock tickets.
 function covers(focus){
   view('Обложки серий','covers')
   list.hidden=true
   window.storyCards.gallery(main,episodes,pages[pos][2],preview)
   const selected=Number.isInteger(focus)?main.querySelector('[data-preview="'+(focus+1)+'"]'):null
   if(selected){
     selected.focus({preventScroll:true})
     selected.scrollIntoView({block:'nearest',behavior:'instant'})
   }else back.focus({preventScroll:true})
 }
 function preview(i){
   chapter(i,false,()=>covers(i),true)
 }
 function garland(){
   leave()
   const ids=[70,73]
   const extra=ids.map((id,index)=>{
     // A fresh signal on each visit. Adjacent flashes use distinct lamps.
     let seq=''
     while(seq.length<3+index){
       const choices='1234'.replace(seq.slice(-1),'')
       seq+=choices[Math.floor(Math.random()*choices.length)]
     }
     return {...bank[id],seq,question:index?'Теперь четыре вспышки. Повтори сигнал.':'Запомни три вспышки и повтори их.'}
   })
   startPair({ids,extra,training:true,name:'Гирлянда'},true)
 }
 function chapter(c,done=false,from=leave,browsing=false){
   const end=done&&checked.size===pages.length
   // A user can complete the last pack first, then return for a skipped step.
   let next=c
   if(done&&!end){
     next=groups.findIndex((_,i)=>i>c&&!allDone(i))
     if(next<0)next=groups.findIndex((_,i)=>!allDone(i))
   }
   view(end?'Финал':'Серия '+(next+1)+' из 10','chapter')
   list.hidden=true
   back.onclick=from
   back.setAttribute('aria-label',from===leave?'К сборке':'Назад')
   const resume=()=>{
     leave()
     if(done&&!end&&(pages[pos][2]!==next||checked.has(pos)))
       go(groups[next].ids.find(i=>!checked.has(i)))
   }
   const again=()=>chapter(c,done,from,browsing)
   window.storyCards.cover(main,{
     current:c,next,done,end,episode:episodes[next],resume,
     browse:browsing?preview:null,
     ticket:()=>ticket(c,again),tickets,
     photo:()=>photo(end?9:c),
     poster:async()=>{leave();try{await window.openFinalPoster()}catch{window.openPoster()}},
     paper:()=>{leave();window.openGazette()}
   })
 }
 // Rewind is a read-only preview until the builder explicitly jumps to a panel.
 function still(n){
   const {row,b,p}=catalog[n-1]
   const crop=row[1]||[0,0,1,1]
   const card=el('div','jstill')
   const box=frame(crop,'jimage')
   box.style.setProperty('--crop-ratio',String(1900*crop[2]/(1352*crop[3])))
   box.append(layer(b+'-'+p,crop))
   for(const [x,y,w,h] of row[5]||[]){
     const mask=el('i')
     Object.assign(mask.style,{left:(x-crop[0])/crop[2]*100+'%',top:(y-crop[1])/crop[3]*100+'%',width:w/crop[2]*100+'%',height:h/crop[3]*100+'%'})
     box.append(mask)
   }
   card.append(box)
   return card
 }
 function rewind(){
   view('Перемотка','rewind')
   dispose=window.renderRewind({main,here:index(),catalog,still,leave,btn})
 }
 // Preserve the first three-step introduction when opening a link in mid-build.
 const scheduled=n=>route.findIndex(([when],r)=>when===n&&!(log.seen&(1<<r))&&
   (pace.wait!==3||[157,171,314].includes(n)))
 function onStep(c,built){
   const destination=pages[pos][2]
   const entered=!built&&automatic&&destination>c&&groups[destination].ids[0]===pos
   if(entered||built){
     hideMessage()
     const show=()=>{if(!layerDialog.open)chapter(entered?destination:c,built)}
     // The announced activity always comes before the cover. A forward arrow
     // enters the new pack without marking the previous pack complete.
     if(layerDialog.open)layerDialog.addEventListener('close',show,{once:true})
     else if(quiz.hasAttribute('open')){
       // A reload can restore an unfinished question at a package boundary.
       pace.cover={c,built,page:pos}
       savePace()
       const final=built&&checked.size===pages.length
       const proceed=()=>{
         if(!offer.isConnected)return
         quiz.removeEventListener('close',onClosed)
         offer.remove()
         delete pace.cover
         savePace()
         closeQuiz()
         show()
       }
       const onClosed=()=>{if(!quiz.hasAttribute('open'))proceed()}
       const offer=btn(final?'Открыть финал':'Перейти к следующей серии',e=>{
         if(!e.isTrusted)return
         acceptRound('skip')
         proceed()
       })
       offer.id='chapterOffer'
       $('qhud').after(offer)
       quiz.addEventListener('close',onClosed)
     }else show()
   }
 }
 window.addEventListener('DOMContentLoaded',()=>{
   if(!pace.cover)return
   const {c,built,page}=pace.cover
   delete pace.cover
   savePace()
   if(page===pos&&Number.isInteger(c)&&groups[c]&&(!built||allDone(c))&&
      !document.querySelector('dialog[open]'))onStep(c,!!built)
 },{once:true})
 function upcoming(left,i=pos,k=currentSlot()){
   if(log.quiet)return null
   const now=ids.get(i+'/'+k)||1
   for(let step=0;step<left;step++){
     const r=scheduled(now+step)
     if(r!==-1)return {left:step+1,n:route[r][1],r}
   }
   return null
 }
 function render(i,k){
   const n=ids.get(i+'/'+k)
   const amount=clamp((n-188)/150,0,1)
   $('desk').style.setProperty('--other-side',amount.toFixed(2))
   $('desk').style.setProperty('--warmth',Math.round(100-amount*100)+'%')
   $('desk').dataset.bag=String(pages[i][2]+1)
   return notes[n]||''
 }
 $('coverBook').onclick=()=>{$('shelf').close();covers()}
 $('currentEpisode').onclick=()=>{$('shelf').close();chapter(pages[pos][2],false)}
 if($('ticketBook'))$('ticketBook').onclick=()=>{$('shelf').close();tickets()}
 $('adventures').onclick=()=>{$('shelf').close();hubGames()}
 $('photoDiary').onclick=()=>{$('shelf').close();photo(pages[pos][2])}
 $('lookBack').onclick=()=>{$('shelf').close();rewind()}
 $('rewindReader').onclick=()=>{$('reader').close();rewind()}
 function immediate(match){
   log.seen|=1<<match.r;saveLog()
   pace.steps=[];pace.wait=6;savePace();signalLabel()
   play(match.n)
 }
 function openGame(id){
   const n=entries.findIndex(([key])=>key===id)
   if(n<0)return false
   play(n,true)
   return true
 }
 window.journey={openGame,covers,preview,garland,immediate,onStep,upcoming,render,play,chapter,tickets,hubGames,rewind,refresh:()=>{log=getStore(storage,{won:0,seen:0})}}
 render(pos,currentSlot())
 window.renderStep()
})()
