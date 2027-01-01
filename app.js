"use strict";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const models = [
  {name:'Фантазия',color:'ПЭТ Родиум',surface:'ПЭТ',glass:16,solid:39,
    desc:'Сдержанный серый оттенок и три прямоугольные секции. В остеклённой версии широкая верхняя вставка и узкая полоска над нижней филёнкой украшены гравировкой в виде ромбов.'},
  {name:'Фантазия 1',color:'Софт айс',surface:'ПВХ-шпон',glass:17,solid:38,
    desc:'Светлая дверь с прямым наличником и одной вытянутой вставкой. В варианте со стеклом оно занимает почти всю высоту полотна и пропускает свет из соседней комнаты.'},
  {name:'Фантазия 2',color:'Софт айвори',surface:'ПВХ-шпон',glass:18,solid:37,
    desc:'Полотно оттенка слоновой кости с рельефным обрамлением. Высокая верхняя секция со светлым сатинатом или глухой филёнкой сочетается с небольшой нижней панелью.'}
];
const categories = [
 {name:'Межкомнатные',title:'Межкомнатные двери',type:'room',pic:'09',desc:'Для спальни, гостиной и других комнат. Глухое полотно даёт больше уединения, а стеклянные вставки помогают осветить тёмный коридор. В этой категории представлена коллекция Classic.'},
 {name:'Входные в квартиру',title:'Входные двери в квартиру',type:'in',pic:'10',desc:'Стальные двери с рёбрами жёсткости и защитой от срезания петель. В салоне можно подобрать отделку со стороны прихожей, замки и наполнение.',facts:[['Толщина листа','1,8–2 мм'],['Наполнение','Минвата или ППУ'],['Замки','Сувальдные, цилиндровые']]},
 {name:'Уличные для дома',title:'Уличные двери с терморазрывом',type:'in',pic:'12',desc:'Входные двери для частных домов. Терморазрыв уменьшает передачу холода между наружной и внутренней частями конструкции. Порошковая окраска устойчива к перепадам температуры.',facts:[['Установка','На входе с улицы'],['Варианты отделки','Порошковая окраска, ковка']]},
 {name:'Пластиковые',title:'Пластиковые двери',type:'more',pic:'11',desc:'Двери из ПВХ для балкона или выхода на террасу. При выборе обсудите с мастером размер проёма, расположение ручки, площадь остекления и сторону открывания.'},
 {name:'Скрытого монтажа',title:'Двери скрытого монтажа',type:'room',pic:'14',desc:'Скрытая коробка позволяет установить полотно вровень со стеной без выступающих наличников. Чтобы подобрать отделку и подготовить проём, лучше согласовать конструкцию до завершения ремонта.'},
 {name:'Для хозпостроек',title:'Двери для хозяйственных построек',type:'more',pic:'13',desc:'Для подсобных помещений, сараев и мастерских. Подскажите, что будете проносить через проём, чтобы мастер помог выбрать ширину прохода и количество створок.'}
];
const hosted=false;
const media=path=>'assets/'+path;
const examples=[
 [],
 [
  ['Графит','Тёмно-серый','Стальное полотно','Сатинированная ручка','Две тонкие линии делят матовое полотно на три секции. Светлая ручка и глазок хорошо видны на графитовом фоне.',[860,960],2050],
  ['Орех','Тёмный орех','Панель под дерево','Чёрный матовый металл','Вертикальный рисунок ореха продолжается по всей высоте полотна. Узкая чёрная вставка сочетается с ручкой и тёмным обрамлением.',[860,960],2050],
  ['Жемчуг','Сливочно-белый','Рельефная панель','Оттенок латуни','Классическая дверь для светлой прихожей. Фигурная рамка выделяет две филёнки, а ручка тёплого оттенка перекликается с глазком.',[880,980],2050]
 ],
 [
  ['Север','Антрацит','Матовая окраска','Стальная скоба','Уличная дверь с терморазрывом и горизонтальными линиями. Длинная ручка контрастирует с тёмной поверхностью и хорошо заметна у входа.',[900,1000],2100],
  ['Терра','Медовый дуб','Отделка под дуб','Чёрная скоба','Входная группа с узким боковым окном. Стекло пропускает дневной свет в прихожую, а вертикальный рисунок древесины подчёркивает высоту входа.',[1200,1400],2100],
  ['Бристоль','Тёмно-зелёный','Рельефная окрашенная панель','Оттенок латуни','В верхнюю часть двери встроено фактурное стекло. Ниже расположены две филёнки и изогнутая ручка под латунь.',[900,1000],2100]
 ],
 [
  ['Балкон','Белый','Профиль ПВХ','Белая ручка','Балконная дверь с остеклённой верхней частью и глухой нижней панелью. Ручка расположена на боковом профиле у границы стекла.',[700,800],2100],
  ['Панорама','Антрацит','Профиль ПВХ','Тёмная ручка','Одна широкая прозрачная вставка открывает вид на террасу. Тонкий профиль тёмного цвета обрамляет стекло по всему периметру.',[800,900],2200],
  ['Прованс','Белый','Две створки из ПВХ','Парные белые ручки','Двустворчатая дверь для выхода в сад. Белые перемычки образуют прямоугольный рисунок на стекле, две ручки сходятся в центре.',[1400,1500],2200]
 ],
 [
  ['Лён','Тёплый белый','Под покраску','Чёрная ручка','Дверь без выступающих наличников окрашена в один тон со стеной. Контур полотна подчёркивают узкий зазор и лаконичная чёрная ручка.',[600,700,800,900],2000],
  ['Шпон','Орех','Панель под орех','Чёрная ручка','Вертикальная текстура шпона продолжается на стеновых панелях. Закрытая дверь сливается с деревянной отделкой комнаты.',[700,800,900],2100],
  ['Бетон','Серый камень','Под микроцемент','Матовый металл','Спокойная серая поверхность повторяет фактуру стены. Тонкий контур и серебристая ручка обозначают вход в комнату.',[700,800,900],2100]
 ],
 [
  ['Вент','Светло-серый','Окрашенная сталь','Металлическая ручка','Одностворчатая дверь для подсобного помещения. В нижней части полотна расположена прямоугольная вентиляционная решётка.',[800,900],2000],
  ['Блок','Графит','Окрашенная сталь','Чёрная ручка','Глухая одностворчатая дверь для небольшой мастерской или садовой постройки. Тёмная ручка и коробка подобраны в цвет полотна.',[800,900],2000],
  ['Мастерская','Хвойный зелёный','Окрашенная сталь','Чёрная ручка','Широкая основная и узкая дополнительная створки. Полный проём пригодится, когда нужно занести в мастерскую габаритные вещи.',[1200,1500],2100]
 ]
].map((rows,group)=>rows.map(([name,color,surface,handle,desc,widths,height],i)=>({
 name,color,surface,handle,desc,group,dimensions:widths.map(width=>width+' × '+height),
 face:media('door-'+group+'-'+i+'.webp'),detail:media('detail-'+group+'-'+i+'.webp')
})));

const slides=[
 {title:'Двери для дома<br>и квартиры',desc:'Подберём и установим входные и межкомнатные двери. Замер и доставка бесплатно.',cat:0,x:67.5,y:53,label:'Межкомнатные двери'},
 {title:'Входные двери<br>для дома',desc:'Подберём уличную дверь с терморазрывом, защитным покрытием и подходящими замками.',cat:2,x:63,y:51,label:'Двери с терморазрывом'},
 {title:'Двери скрытого<br>монтажа',desc:'Установим полотно в одной плоскости со стеной. Подберём отделку под ваш интерьер.',cat:4,x:66,y:52,label:'Скрытые двери'}
];
const inquiryNames={measure:'Бесплатный замер',price:'Узнать стоимость',call:'Заказать звонок',help:'Консультация'};
const modal=$('#modal'),panel=$('#panel'),viewer=$('#viewer'),zoomPanel=$('#zoom-panel');
let version=0,slide=0,viewGallery=null,largeGallery=null;
let panelHistory=[];
const setToggle=(el,active)=>el.setAttribute('aria-pressed',String(active));
const hero=$('.hero'),point=$('.point');
function move(n){
 slide=(slide+n+slides.length)%slides.length;
 let item=slides[slide];
 $$('.scene').forEach((el,i)=>el.classList.toggle('current',i===slide));
 $('.copy h1').innerHTML=item.title;
 $('.copy p').textContent=item.desc;
 const copy=$('.copy');
 copy.classList.remove('swap');
 void copy.offsetWidth;
 copy.classList.add('swap');
 $('#current').textContent='0'+(slide+1);
 $('.line i').style.transform='translateX('+(slide*100)+'%)';
 point.dataset.category=item.cat;point.setAttribute('aria-label','Подробнее · '+item.label);
 $('.point-text').textContent=item.label;
 hero.style.setProperty('--focus',item.x+'%');
 hero.style.setProperty('--spot',item.y+'%');
}
function swipe(el,moveCallback){
 let start;
 el.addEventListener('touchstart',ev=>{start=ev.touches.length===1?ev.touches[0]:null},{passive:true});
 el.addEventListener('touchend',ev=>{
   if(!start||ev.touches.length) return;
   let dx=ev.changedTouches[0].clientX-start.clientX,dy=ev.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)moveCallback(dx>0?-1:1);
   start=null;
 },{passive:true});
}
swipe(hero,move);
$$('[data-step]').forEach(el=>el.onclick=()=>move(+el.dataset.step));
hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)});
const menu=$('#nav'),burger=$('#nav-burger'),drop=$('#drop'),navToggle=$('#nav-toggle');
function listOpen(open){
 navToggle.setAttribute('aria-expanded',String(open));
 drop.hidden=!open;
}
function mobileOpen(open){
 menu.classList.toggle('expanded',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.innerHTML=icon(open?'close':'menu');
 if(!open)listOpen(false);
}
navToggle.onclick=()=>listOpen(drop.hidden);
burger.onclick=e=>{e.stopPropagation();mobileOpen(!menu.classList.contains('expanded'))};
document.addEventListener('click',e=>{
 if(e.target.closest('#nav-toggle,#nav-burger'))return;
 mobileOpen(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!drop.hidden){listOpen(false);navToggle.focus()}
  else if(menu.classList.contains('expanded')){mobileOpen(false);burger.focus()}
 }
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(dir&&viewer.open&&largeGallery)largeGallery.step(dir);
 else if(dir&&modal.open&&viewGallery&&!e.target.closest('input,textarea,select'))viewGallery.step(dir);
});
function drawCategories(group){
 $('#cats').innerHTML=categories.map((c,id)=>{
   if(group!=='all'&&group!==c.type)return '';
   return '<button class="cat" aria-label="'+c.title+'" data-category="'+id+'"><img src="'+media('cat'+id+'.webp')+'" alt=""><span class="cat-label">'+c.name+'<small>'+(id?'3 примера':'3 модели')+'</small></span><span class="circle">'+icon('plus')+'</span></button>';
 }).join('');
}
drop.lastElementChild.insertAdjacentHTML('beforebegin',categories.map((c,i)=>'<button data-category="'+i+'">'+c.name+'</button>').join(''));
drawCategories('all');
$$('a[href="#catalog"]').forEach(el=>el.addEventListener('click',()=>{
 const all=$('[data-filter="all"]');if(all.getAttribute('aria-pressed')!=='true')all.click();
}));
$$('[data-filter]').forEach(btn=>btn.onclick=()=>{
 $$('[data-filter]').forEach(b=>setToggle(b,b===btn));drawCategories(btn.dataset.filter)
});
function drawModels(){
 $('#models').innerHTML=models.map((m,i)=>'<button class="model" data-model="'+i+'"><span class="model-img"><img src="'+media('model'+(version?m.solid:m.glass)+'.webp')+'" alt="'+m.name+(version?' без стекла':' со стеклом')+'" loading="lazy"><span class="circle">'+icon('plus')+'</span></span><span class="model-info"><strong>'+m.name+'</strong><small>Classic · '+m.color+'</small><em>Размеры и фото</em></span></button>').join('');
}
drawModels();
$$('[data-version]').forEach(btn=>btn.onclick=()=>{
 $$('[data-version]').forEach(b=>setToggle(b,b===btn));version=+btn.dataset.version;drawModels()
});
function showPanel(html,mode){
 if(modal.open)panelHistory.push({children:[...panel.childNodes],gallery:viewGallery,mode:modal.className,position:panel.scrollTop,focus:document.activeElement});
 panel.innerHTML=html;modal.className=mode;viewGallery=null;
 if(panelHistory.length){
  const back=document.createElement('button');back.className='back';back.innerHTML=icon('chev')+'Назад';
  back.onclick=popPanel;panel.prepend(back);
 }
 if(!modal.open)modal.showModal();
 panel.scrollTop=0;$('.x',modal).focus({preventScroll:true});
}
function popPanel(){
 const saved=panelHistory.pop();
 if(!saved){modal.close();return}
 panel.replaceChildren(...saved.children);modal.className=saved.mode;viewGallery=saved.gallery;
 panel.scrollTop=saved.position;saved.focus?.focus({preventScroll:true});
}
modal.addEventListener('cancel',e=>{if(panelHistory.length){e.preventDefault();popPanel()}});
modal.addEventListener('close',()=>{panel.replaceChildren();panelHistory=[];viewGallery=null});
viewer.addEventListener('close',()=>{zoomPanel.replaceChildren();largeGallery=null});
for(const dlg of [viewer,modal]){
 $('.x',dlg).onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{if(e.target===dlg){
  const box=dlg.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dlg.close();
 }});
}
const photoMarkup=item=>item.room?'<span class="room"><img src="'+media('room.webp')+'" alt=""><img src="'+item.src+'" alt="'+item.alt+'"></span>':'<img class="'+(item.product?'cutout':'sample')+'" src="'+item.src+'" alt="'+item.alt+'">';
function gallery(nodes,i,onPick){
 const root=$('.gallery');
 root.innerHTML='<button class="photo" aria-label="Увеличить фотографию"></button><div class="thumbnails">'+nodes.map((n,j)=>'<button aria-label="'+n.caption+'" title="'+n.caption+'">'+photoMarkup(n)+'</button>').join('')+'</div><p class="caption"></p>';
 const main=$('.photo',root),thumbs=$$('.thumbnails button',root);
 function pick(j){
  i=(j+nodes.length)%nodes.length;
  main.innerHTML=photoMarkup(nodes[i])+'<span class="circle">'+icon('zoom')+'</span>';
  $('.caption',root).textContent=nodes[i].caption;
  thumbs.forEach((b,k)=>setToggle(b,i===k));
  if(onPick)onPick(i);
 }
 thumbs.forEach((b,j)=>b.onclick=()=>pick(j));
 main.onclick=()=>zoom(nodes,i,pick);
 viewGallery={step:n=>pick(i+n),pick};swipe(main,viewGallery.step);pick(i)
}
function zoom(nodes,i,onPick){
 const many=nodes.length>1;
 zoomPanel.innerHTML='<div class="zoom-photo"></div><div class="zoom-nav">'+(many?'<button class="circle prev" aria-label="Предыдущее фото">'+icon('chev')+'</button>':'')+'<span aria-live="polite"></span>'+(many?'<button class="circle next" aria-label="Следующее фото">'+icon('chev')+'</button>':'')+'</div>';
 function step(n){
  i=(i+n+nodes.length)%nodes.length;
  if(onPick)onPick(i);
  $('.zoom-photo').innerHTML=photoMarkup(nodes[i]);
  $('.zoom-nav span').textContent=(many?(i+1)+' / '+nodes.length+' · ':'')+nodes[i].caption;
 }
 if(many){
  $('.zoom-nav .prev').onclick=()=>step(-1);
  $('.zoom-nav .next').onclick=()=>step(1);
  swipe($('.zoom-photo'),step);largeGallery={step};
 }
 viewer.classList.toggle('wide-map',!many);step(0);viewer.showModal();
}
const facts=rows=>'<dl class="facts">'+rows.map(([t,v])=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
function category(group){
 const c=categories[group];
 const listing=group?examples[group]:models;
 const cards=listing.map((m,i)=>{
   const pic=group?m.face:media('model'+(version?m.solid:m.glass)+'.webp');
   const label=group?m.dimensions[0]+' мм':'Коллекция Classic';
   return '<button class="sample-card" data-group="'+group+'" data-model="'+i+'" aria-label="Открыть модель '+m.name+'">'+
    '<span class="sample-thumb '+(group?'':'classic-thumb')+'"><img src="'+pic+'" alt=""><span class="circle">'+icon('plus')+'</span></span>'+
    '<strong>'+m.name+'</strong><span>'+m.color+'</span><span class="sample-size">'+label+'</span></button>';
 }).join('');
 const bottom=group?'Названия, размеры и изображения даны для примера. Наличие похожих дверей уточните в салоне.':'Выберите модель, чтобы сравнить глухой и остеклённый варианты.';
 showPanel('<section class="choice">'+
  '<div class="choice-lead"><span class="kicker">'+(group?'Примеры оформления':'Коллекция Classic')+'</span>'+
  '<h2 id="modal-title">'+c.title+'</h2><p class="note">'+bottom+'</p></div>'+
  '<div class="sample-list">'+cards+'</div>'+
  '<div class="choice-more"><details><summary>О разделе и размерах</summary><p>'+c.desc+'</p>'+(c.facts?facts(c.facts):'')+
  '<p>Общий диапазон салона — от 600 × 1800 до 1500 × 2300 мм и более. Точный размер зависит от модели и проёма.</p></details>'+
  '<button class="album">'+icon('zoom')+'Фото раздела</button></div>'+
  '<div class="dialog-ctas"><button class="btn primary ask-price">Узнать стоимость</button><button class="btn outline ask-measure">Заказать замер</button></div></section>','choice-modal');
 const pics=[{src:media('cat'+group+'.webp'),alt:c.title,caption:'Визуализация категории'},{src:media('real'+c.pic+'.webp'),alt:c.title,caption:'Фото из каталога салона'}];
 $('.album').onclick=()=>zoom(pics,0);
 $('.ask-price').onclick=()=>inquiry('price',c.title);
 $('.ask-measure').onclick=()=>inquiry('measure',c.title);
}
function product(id,group=0){
 const m=group?examples[group][id]:models[id];
 const sizeOptions=group?m.dimensions:['600 × 2000','700 × 2000','800 × 2000','900 × 2000'];
 const sizes=[...sizeOptions,'Свой размер'].map((s,i)=>'<button aria-pressed="false" data-size="'+i+'">'+s+'</button>').join('');
 const last=sizeOptions.length;
 const rows=group?[['Отделка',m.surface],['Цвет',m.color],['Фурнитура',m.handle]]:[['Покрытие',m.surface],['Цвет',m.color],['Полотно','<span id="leaf"></span>']];
 const heading=group?'Пример · '+categories[group].name:'Коллекция Classic';
 const sizing=group?'Размеры для примера, мм':'Размер полотна для расчёта, мм';
 const warning=group?'На фото — визуализация. Модель и размеры условные. Уточните в салоне, какой вариант подойдёт для вашего проёма.':'Справочно для серии — до 1000 мм в ширину и до 2400 мм в высоту. Возможность заказа подтвердит салон.';
 showPanel('<div class="dialog-grid"><div class="gallery"></div><div class="info"><span class="kicker">'+heading+'</span>'+
  '<h2 id="modal-title">'+m.name+'</h2><p class="dialog-copy">'+m.desc+'</p>'+facts(rows)+
  '<div class="size-section"><h3 class="subhead">'+sizing+'</h3><div class="sizes" role="group" aria-label="Желаемый размер">'+sizes+'</div>'+
  '<div class="custom-size" hidden><label>Ширина, мм<input type="number" step="1" min="300" max="5000" inputmode="numeric" placeholder="800" required></label>'+
  '<span>×</span><label>Высота, мм<input type="number" step="1" min="500" max="5000" inputmode="numeric" placeholder="2000" required></label></div>'+
  '<p class="note">'+warning+'</p></div><div class="dialog-ctas"><button class="btn primary ask-price">Узнать стоимость</button>'+
  '<button class="btn outline ask-measure">Заказать замер</button></div></div></div>','item product'+(group?' sample-product':''));
 let side=group?0:version,selection=-1;
 const pics=group?[
   {src:m.face,alt:m.name+' — вид целиком',caption:'Общий вид · визуализация'},
   {src:m.detail,alt:m.name+' — фурнитура',caption:'Детали · визуализация'}
 ]:[m.glass,m.solid,m.glass,m.solid].map((p,i)=>({
    src:media('model'+p+'.webp'),room:i>1,product:true,
    alt:m.name+(i%2?' без стекла':' со стеклом'),
    caption:['Со стеклом','Глухое полотно','В интерьере · визуализация со стеклом','В интерьере · визуализация без стекла'][i]
 }));
 gallery(pics,side,n=>{if(!group){side=n%2;$('#leaf').textContent=side?'Глухое':'Светлый сатинат с гравировкой'}});
 const custom=$('.custom-size'),inputs=$$('input',custom);
 $$('.sizes button').forEach((b,i)=>b.onclick=()=>{
   selection=i===selection?-1:i;$$('.sizes button').forEach((btn,idx)=>setToggle(btn,idx===selection));
   custom.hidden=selection!==last;if(!custom.hidden)inputs[0].focus()
 });
 function request(kind){
   const variant=group?'':(side?'глухая':'со стеклом');
   let selectionText='';
   if(selection===last){
    for(let n of inputs){
      n.setCustomValidity(n.value&&!/^\d{3,4}$/.test(n.value)?'Укажите размер целым числом в миллиметрах.':'');
      if(!n.reportValidity())return;
    }
    selectionText=inputs.map(n=>n.value).join(' × ')+' мм';
   }else if(selection>=0)selectionText=sizeOptions[selection]+' мм';
   const name=group?categories[group].name+' · по примеру «'+m.name+'»':m.name;
   inquiry(kind,[name,m.color,variant,selectionText].filter(Boolean).join(' · '))
 }
 $('.ask-price').onclick=()=>request('price');
 $('.ask-measure').onclick=()=>request('measure')
}
function inquiry(kind,chosen=''){
 const title=inquiryNames[kind];
 const subjects={price:'Прошу рассчитать стоимость двери с установкой.',measure:'Хочу договориться о бесплатном замере.',call:'Прошу перезвонить мне.',help:'Мне нужна консультация по выбору двери.'};
 const hostedNotice='<label class="accept"><input type="checkbox" name="consent"><span>Разрешаю сохранить контакты и текст заявки для владельца этой версии сайта. Для прямой связи с салоном выберите почту или звонок.</span></label>';
 const emailNote='<p class="note">Заявка откроется в почтовом приложении. Проверьте текст и отправьте письмо на kuzokno@mail.ru.</p>';
 showPanel('<div class="inquiry"><h2 id="modal-title">'+title+'</h2>'+(chosen?'<p class="selection"></p>':'')+
  '<a class="call-direct" href="tel:+79273833101">'+icon('phone')+'+7 927 383-31-01</a><p class="note">Вт – Пт с 9 до 17, Сб – Вс с 9 до 15. Пн — выходной.</p>'+
  '<form id="request" method="post"><div class="field-pair"><label>Имя<input name="customer" required maxlength="70" autocomplete="given-name" placeholder="Как к вам обращаться"></label>'+
  '<label>Телефон<input name="phone" type="tel" inputmode="tel" required maxlength="25" autocomplete="tel" placeholder="+7 900 000-00-00"></label></div>'+
  '<label>Комментарий <span>по желанию</span><textarea rows="2" maxlength="700" name="comment" placeholder="Например, когда удобно позвонить"></textarea></label>'+
  (hosted?hostedNotice:emailNote)+'<button class="btn primary submit-inquiry" type="submit">'+(hosted?'Оставить заявку':icon('mail')+'Подготовить письмо')+'</button>'+
  '<div class="send-result" aria-live="polite"></div><div class="action-pair">'+(hosted?'<button class="send-mail" type="button">'+icon('mail')+'Написать в салон</button>':'')+
  '<button type="button" class="copy-request">'+icon('copy')+'Скопировать заявку</button></div><div class="mail-result" role="status"></div></form>'+
  '<a class="original" href="https://dovra.ru/kontakty/#wpcf7-f130-p70-o1" target="_blank" rel="noopener noreferrer">Открыть форму на dovra.ru</a></div>','contact-modal');
 if(chosen)$('.selection').textContent=chosen;
 const form=$('#request'),phone=form.elements.phone,customer=form.elements.customer,output=$('.mail-result');
 const feedback=$('.send-result'),consent=form.elements.consent,submit=$('.submit-inquiry');
 let id=null,previous='',busy=false,saved=false;
 form.oninput=()=>{
   phone.setCustomValidity('');customer.setCustomValidity('');output.replaceChildren();
   if(consent)consent.setCustomValidity('');
   if(!saved&&!busy)feedback.replaceChildren()
 };
 function getPayload(){
   const digits=phone.value.replace(/\D/g,'');
   const valid=/^\+?[\d() -]{10,25}$/.test(phone.value)&&/^(?:7|8)?\d{10}$/.test(digits);
   phone.setCustomValidity(valid?'':'Укажите телефон с кодом города или оператора.');
   const name=customer.value.trim().normalize('NFC');
   customer.setCustomValidity(/^[\p{L}][\p{L}\p{M} .’'\-]{0,69}$/u.test(name)?'':'Введите имя буквами.');
   if(consent)consent.setCustomValidity('');
   if(!form.reportValidity())return;
   return {kind,selection:chosen,customer:name,phone:phone.value,comment:form.elements.comment.value.trim()}
 }
 function message(){
   const data=getPayload();
   return data?['Здравствуйте!',subjects[kind],chosen,'Имя: '+data.customer,'Телефон: '+data.phone,data.comment].filter(Boolean).join('\r\n'):'';
 }
 function mail(){
   const body=message();if(!body)return;
   location.href='mailto:kuzokno@mail.ru?subject='+encodeURIComponent(title+' — Довра')+'&body='+encodeURIComponent(body);
   output.textContent='Если почта не открылась, скопируйте заявку и отправьте её в салон вручную на kuzokno@mail.ru.';
 }
 if(hosted)$('.send-mail').onclick=mail;
 form.onsubmit=async e=>{
   e.preventDefault();
   if(busy||saved)return;
   if(!hosted){mail();return}
   const data=getPayload();if(!data)return;
   if(!consent.checked){
    consent.setCustomValidity('Для сохранения заявки подтвердите согласие или выберите «Написать в салон».');
    consent.reportValidity();return
   }
   const key=JSON.stringify(data);
   if(previous!==key){id=crypto.randomUUID();previous=key}
   busy=true;submit.textContent='Сохраняем…';feedback.textContent='';output.replaceChildren();
   const fields=$$('input,textarea,button',form);
   fields.forEach(x=>x.disabled=true);
   try{
    const res=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json','X-Dovra-Request':'1'},body:JSON.stringify({id,...data}),signal:AbortSignal.timeout(12000),redirect:'error'});
    const response=await res.json();
    if(res.ok&&response.code==='accepted'){
      saved=true;submit.textContent='Заявка сохранена';
      feedback.classList.add('success');
      feedback.textContent='Владелец сайта увидит заявку в закрытом списке. Номер заявки — '+id.slice(0,8).toUpperCase()+'. В салон письмо не отправлялось.';
    }else{
      const reasons={401:'Войдите в аккаунт и попробуйте снова.',403:'Обновите страницу для отправки с сайта.',422:'Проверьте имя, телефон и комментарий.',429:'Слишком много заявок. Попробуйте через 10 минут.'};
      feedback.textContent=reasons[res.status]||'Заявку не удалось сохранить. Можно написать в салон по почте.';
    }
   }catch{
    feedback.textContent='Нет подтверждения от сервера. Проверьте соединение и повторите попытку или напишите на почту.';
   }finally{
    busy=false;
    fields.forEach(x=>x.disabled=saved&&(x.matches('input,textarea')||x===submit));
    if(!saved)submit.textContent='Повторить отправку';
    if(feedback.isConnected)feedback.scrollIntoView({block:'nearest'});
   }
 };
 $('.copy-request').onclick=async()=>{
   const body=message();if(!body)return;
   try{await navigator.clipboard.writeText(body);output.textContent='Заявка скопирована. Отправьте её на kuzokno@mail.ru.'}
   catch{
    output.textContent='Выделите и скопируйте текст заявки для отправки.';
    const ta=document.createElement('textarea');ta.readOnly=true;ta.value=body;ta.rows=6;output.append(ta);ta.select()
   }
 }
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-model],[data-category],[data-inquiry],[data-map]');
 if(!target)return;
 const d=target.dataset;
 if(d.model!=null)product(+d.model,Number(d.group||0));
 if(d.category!=null)category(+d.category);
 if(d.inquiry)inquiry(d.inquiry);
 if(d.map!=null)zoom([{src:media('route.jpg'),caption:'Радищева, 86 · Следуйте по жёлтым указателям',alt:'Схема проезда к салону'}],0)
});
