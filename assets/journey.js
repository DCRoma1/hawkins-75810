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
   ['portal','Портал','Найди частоту','Проводник','aperture'],
   ['radio','Рация','Настрой волну','Радист','radio'],
   ['frost','Иней','Верни свет','Оттепель','snow'],
   ['flashlight','Фонарик','Отыщи три улики','Следопыт','torch'],
   ['compass','Компас','Найди аномалию','Навигатор','compass'],
   ['differences','Два мира','Заметь пять отличий','Зоркий глаз','split'],
   ['letters','Стена с буквами','Прочти послание','Дешифровщик','code'],
   ['brick','Световой кирпичик','Передай ритм','Связист','bulb'],
   ['seal','Закрой портал','Соедини два дома','Хранитель границы','link'],
   ['film','Фотоплёнка','Восстанови ход сборки','Монтажёр','film']
 ]
 const route=[[21,0],[39,1],[57,2],[75,3],[93,4],[111,9],[129,5],[157,6],[171,7],
  [189,9],[207,4],[225,6],[243,5],[261,9],[279,4],[297,6],[314,8],[332,9],[350,7],[368,6]]
 const episodes=[
  ['Сигнал в лесу','У дороги остался велосипед. В рации Хоппера сквозь треск слышны три цифры. Найди их в гостиной.'],
  ['Следы у крыльца','К дому ведут два следа. У порога один обрывается. Второй уходит прямо под пол.'],
  ['Свет в окне','В пустой гостиной горит торшер. На столе лежит раскрытая газета. Загляни под диван.'],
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
 const owns=n=>(log.won&(1<<n))!==0
 const index=()=>ids.get(pos+'/'+currentSlot())||1
 const layerDialog=el('dialog')
 layerDialog.id='journey'
 layerDialog.setAttribute('aria-label','Приключение в Хоукинсе')
 layerDialog.innerHTML='<div class="jtop"><button type="button" class="jback">К сборке ×</button><b></b><button type="button" class="jlist" aria-label="Все игры">'+icon('menu')+'</button></div><div class="jbody"></div><div class="jfoot" hidden></div>'
 document.body.append(layerDialog)
 const get=s=>layerDialog.querySelector(s)
 const main=get('.jbody'),foot=get('.jfoot'),back=get('.jback'),list=get('.jlist')
 let dispose,run=0
 function clean(){
   run++
   layerDialog.style.removeProperty('--signal')
   try{dispose?.()}catch{}
   dispose=null
 }
 function leave(){
   clean()
   if(layerDialog.open)layerDialog.close()
 }
 layerDialog.addEventListener('close',()=>{if(!layerDialog.open)clean()})
 back.onclick=leave
 list.onclick=hubGames
 function view(label,style){
   clean()
   main.replaceChildren();foot.replaceChildren();foot.hidden=true
   layerDialog.dataset.page=style
   get('.jtop b').textContent=label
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
 function hubGames(){
   const c=pages[pos][2]
   view('Хоукинс','list')
   const intro=action('','jcover',()=>chapter(c,false))
   intro.append(el('small','',label(c)+' · Серия '+(c+1)),el('b','',episodes[c][0]+'  ›'))
   main.append(intro)
   if(checked.size===pages.length)main.append(btn('Посмотреть финал',()=>chapter(9,true)))
   main.append(box('Фотодневник','Фото пакетов и таймлапс','photo',()=>photo(c)),box('Перемотка','Сравни последние шаги','time',rewind))
   const won=entries.filter((_,i)=>owns(i)).length
   main.append(el('h2','', 'Мини-игры'),el('p','jmuted',won+' из '+entries.length+' наград'))
   entries.forEach(([,name,desc,award,iconName],n)=>{
     main.append(box(name,owns(n)?'Награда «'+award+'»':desc,iconName,()=>play(n,true),owns(n)))
   })
   if([0,1,2].every(owns))main.append(el('p','jsecret','✦  Исследователь Изнанки'))
   if(checked.size===pages.length)main.append(el('p','jsecret','✦  Спаситель Хоукинса'))
   const toggle=el('label','jtoggle','Предлагать мини-игры при сборке')
   const check=el('input');check.type='checkbox'
   check.checked=!log.quiet
   check.onchange=()=>{log.quiet=!check.checked;saveLog();signalLabel()}
   toggle.append(check);main.append(toggle)
 }
 function play(n,manual=false){
   const [id,name,,award]=entries[n]
   const token=view(name,'game')
   let complete=false
   function win(){
     if(complete||token!==run||!layerDialog.open)return
     complete=true
     const repeat=owns(n)
     log.won|=1<<n;saveLog()
     const next=manual&&n<2
     const badge=n<3&&!repeat&&[0,1,2].every(owns)?award+' · Исследователь Изнанки':award
     foot.append(el('div','jaward',(repeat?'✓  ':'✦  ')+badge),btn(next?'Далее · '+entries[n+1][1]:'К сборке',next?()=>play(n+1,true):leave))
     foot.hidden=false
     softCue(6)
   }
   try{
     const render=id==='film'?ordering:n<4||id==='differences'?window.renderSignal:window.renderQuest
     dispose=render(main,id,win)
   }catch(err){
     main.replaceChildren(el('h2','','Игра пока недоступна'),el('p','jmuted','Проверь загрузку для офлайна в меню «На телефон».'))
     foot.hidden=false;foot.append(btn('К сборке',leave))
   }
 }
 function chapter(c,done){
   const end=done&&checked.size===pages.length
   const next=done&&c<9?c+1:c
   view(end?'Финал':'Серия '+(next+1)+' из 10','chapter')
   const art=el('div','jart')
   art.style.backgroundImage='linear-gradient(0deg,#0a0c11 1%,transparent 64%),url(assets/'+(end?'poster-cover.webp':c===2||c===4?'living.webp':c>=5?'other.webp':'night.png')+')'
   main.append(art)
   const lamps=el('div','jlamps')
   const text='ЯЗДЕСЬМАМА'
   groups.forEach((g,i)=>{
     const on=g.ids.every(j=>checked.has(j))
     const dot=el('i',on?'on':'',on?text[i]:'')
     dot.style.setProperty('--delay',Math.min(i*.115,1.1)+'s')
     dot.style.setProperty('--bulb',['#ff6c65','#ffda8d','#69e3c2','#79c7ff'][i%4])
     lamps.append(dot)
   })
   main.append(lamps)
   if(end){
     main.append(el('small','jtag','Все 386 шагов · 2 287 деталей'),el('h2','','Я здесь, мама'),el('p','jmuted','Десять огней сложились в послание. Ты собрал оба мира и получил награду «Спаситель Хоукинса».'))
     main.append(btn('Мой постер',async()=>{
       leave()
       try{await window.openFinalPoster()}catch{window.openPoster()}
     }),btn('Собрать таймлапс',()=>photo(9)))
   }else{
     main.append(el('small','jtag',done?label(c)+' собран  ✓':label(c)),el('h2','',episodes[next][0]),el('p','jmuted',episodes[next][1]))
     if(done)main.append(btn('Сфотографировать сборку',()=>photo(c)))
     main.append(btn(done&&c<9?'Дальше · '+label(next):'К сборке',leave))
   }
   if(done)softCue(6)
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
   const here=index(),start=Math.max(here-8,1),end=Math.max(9,here)
   const scrub=el('input'),picture=el('div','jpreview'),caption=el('p','jmuted'),title=el('h2')
   scrub.type='range';scrub.min=start;scrub.max=end;scrub.step=1;scrub.value=here
   scrub.setAttribute('aria-label','Выбери шаг')
   const row=el('div','jscrub')
   const goBack=btn('‹',()=>seek(+scrub.value-1)),ahead=btn('›',()=>seek(+scrub.value+1))
   goBack.setAttribute('aria-label','Предыдущий шаг');ahead.setAttribute('aria-label','Следующий шаг')
   row.append(goBack,scrub,ahead)
   const jump=btn('К сборке',()=>{
     const {i,k}=catalog[scrub.value-1]
     leave()
     if(+scrub.value!==here)window.jumpToPanel(i,k)
   })
   function seek(n){
     n=clamp(n,start,end);scrub.value=n
     const {row,p,b}=catalog[n-1]
     if(picture.dataset.step!==String(n)){
       picture.dataset.step=n
       picture.replaceChildren(still(n))
     }
     title.textContent=(row[0]?'Шаг '+row[0]:'Книга '+b)+' · Стр. '+p
     scrub.setAttribute('aria-valuetext',title.textContent)
     caption.textContent=row[4]||'Рассмотри схему целиком.'
     jump.textContent=n===here?'К сборке':'Перейти к этому шагу'
     goBack.disabled=n===start;ahead.disabled=n===end
   }
   scrub.oninput=()=>seek(+scrub.value)
   let anchor
   picture.onpointerdown=e=>{picture.setPointerCapture(e.pointerId);anchor=[e.clientX,+scrub.value]}
   picture.onpointermove=e=>{if(anchor&&picture.hasPointerCapture(e.pointerId))seek(anchor[1]+Math.round((e.clientX-anchor[0])/picture.clientWidth*(end-start)))}
   main.append(title,picture,row,caption,jump)
   seek(here)
 }
 function ordering(host,id,win){
   const last=Math.max(3,index()-1),panels=[last-2,last-1,last]
   const title=el('h2','jfilmTitle','Восстанови фотоплёнку')
   const help=el('p','jmuted jfilmStatus','Выбери три кадра по порядку сборки. Начни с самого раннего.')
   help.setAttribute('role','status')
   const grid=el('div','jfilm')
   let count=0
   const cards=panels.map((n,i)=>{
     const item=action('','jcard',()=>{
       if(i!==count){help.textContent='Этот кадр был позже. Найди более ранний.';return}
       item.disabled=true
       item.classList.remove('jhint')
       item.classList.add('jpicked')
       item.dataset.place=String(++count)
       item.setAttribute('aria-label',count+' из 3. '+caption)
       help.textContent=count<3?'Верно! Осталось кадров — '+(3-count)+'.':'Все три кадра на месте.'
       if(count===3){hint.hidden=true;win()}else softCue(i)
     })
     const caption=catalog[n-1].row[4]
     item.setAttribute('aria-label',caption)
     const tile=still(n),image=tile.querySelector('img')
     // A slow or missing diagram should leave a playable text card.
     const fallback=el('span','jdescription',caption)
     tile.append(fallback)
     const showImage=()=>{if(image.naturalWidth)fallback.remove()}
     if(image.complete)showImage()
     else image.addEventListener('load',showImage,{once:true})
     item.append(tile)
     return item
   })
   const hint=btn('Подсказка',()=>{
     if(count>=3)return
     const item=cards[count]
     item.classList.add('jhint')
     help.textContent=catalog[panels[count]-1].row[4]||'Выбери подсвеченный кадр.'
   })
   const order=last%2?[2,0,1]:[1,2,0]
   for(const i of order)grid.append(cards[i])
   host.append(title,help,grid,hint)
 }
 // Preserve the first three-step introduction when opening a link in mid-build.
 const scheduled=n=>route.findIndex(([when],r)=>when===n&&!(log.seen&(1<<r))&&
   (pace.wait!==3||[157,171,314].includes(n)))
 function onStep(i,k,built){
   const n=ids.get(i+'/'+k)
   const r=scheduled(n)
   const c=pages[i][2]
   if(built&&allDone(c)){
     hideMessage()
     const show=()=>chapter(c,true)
     if(quiz.open){
       const offer=btn(checked.size===pages.length?'Открыть финал':'Пакет готов · сделать фото',()=>{quiz.close();show()})
       offer.id='chapterOffer'
       quiz.append(offer)
       quiz.addEventListener('close',()=>offer.remove(),{once:true})
     }else if(!layerDialog.open)show()
   }
   if(automatic&&!log.quiet&&r>=0&&!document.querySelector('dialog[open]')){
     log.seen|=1<<r;saveLog()
     pace.steps=[];pace.wait=6;savePace();signalLabel()
     play(route[r][1])
     return true
   }
   return false
 }
 function upcoming(left){
   if(log.quiet)return null
   const now=index()
   for(let step=0;step<left;step++){
     const r=scheduled(now+step)
     if(r!==-1)return {left:step+1,n:route[r][1],r}
   }
   return null
 }
 function render(i,k){
   const n=ids.get(i+'/'+k)
   const amount=clamp((n-120)/210,0,1)
   $('desk').style.setProperty('--other-side',amount.toFixed(2))
   return notes[n]||''
 }
 $('adventures').onclick=()=>{$('shelf').close();hubGames()}
 $('photoDiary').onclick=()=>{$('shelf').close();photo(pages[pos][2])}
 $('lookBack').onclick=()=>{$('shelf').close();rewind()}
 $('rewindReader').onclick=()=>{$('reader').close();rewind()}
 function immediate(match){
   log.seen|=1<<match.r;saveLog()
   pace.steps=[];pace.wait=6;savePace();signalLabel()
   play(match.n)
 }
 window.journey={immediate,onStep,upcoming,render,play,chapter,hubGames,rewind,refresh:()=>{log=getStore(storage,{won:0,seen:0})}}
 render(pos,currentSlot())
 window.renderStep()
})()
