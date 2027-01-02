"use strict";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const media=path=>'assets/'+path;
const originURL=location.hostname==='iww1w.github.io'?$('meta[name="catalog-origin"]').content:'';
let categories=[],models=[];
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function prepare(value){
 if(Array.isArray(value))return value.map(prepare);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,prepare(v)]));
 if(typeof value!=='string')return value;
 return escapeText(value.startsWith('/uploads/')?originURL+value:value);
}
const slides=[
 {title:'Двери для дома<br>и квартиры',desc:'Подберём и установим входные и межкомнатные двери. Замер и доставка бесплатно.',cat:0,x:67.5,y:53,label:'Межкомнатные двери'},
 {title:'Входные двери<br>для дома',desc:'Подберём уличную дверь с терморазрывом, защитным покрытием и подходящими замками.',cat:2,x:63,y:51,label:'Двери с терморазрывом'},
 {title:'Двери скрытого<br>монтажа',desc:'Установим полотно в одной плоскости со стеной. Подберём отделку под ваш интерьер.',cat:4,x:66,y:52,label:'Скрытые двери'}
];
const inquiryNames={measure:'Бесплатный замер',price:'Узнать стоимость',call:'Связаться с салоном',help:'Консультация'};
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
   return '<button class="cat" aria-label="'+c.title+'" data-category="'+id+'"><img src="'+c.cover+'" alt=""><span class="cat-label">'+c.name+'<small>'+(c.items.length?'В разделе: '+c.items.length:'Под заказ')+'</small></span><span class="circle">'+icon('plus')+'</span></button>';
 }).join('');
}
async function loadCatalog(){
 async function read(path){
   const res=await fetch(path,{cache:'no-cache',signal:AbortSignal.timeout(5500)});
   if(!res.ok)throw Error('catalog');
   return (await res.json()).categories;
 }
 const data=originURL?await read(originURL+'/catalog.json').catch(()=>read('catalog.json')):await read('catalog.json');
 categories=prepare(data);
 models=categories[0].items;
 drop.lastElementChild.insertAdjacentHTML('beforebegin',categories.map((c,i)=>'<button data-category="'+i+'">'+c.name+'</button>').join(''));
 drawCategories($('[data-filter][aria-pressed=true]').dataset.filter);
 drawModels();
}
loadCatalog().catch(()=>{$('#cats').textContent='Каталог временно недоступен. Позвоните в салон или напишите в Telegram.'});
$$('a[href="#catalog"]').forEach(el=>el.addEventListener('click',()=>{
 const all=$('[data-filter="all"]');if(all.getAttribute('aria-pressed')!=='true')all.click();
}));
$$('[data-filter]').forEach(btn=>btn.onclick=()=>{
 $$('[data-filter]').forEach(b=>setToggle(b,b===btn));drawCategories(btn.dataset.filter)
});
function drawModels(){
 const hits=models.map((m,i)=>({...m,i})).filter(m=>m.kind==='classic');
 $('#classic').hidden=!hits.length;
 $('#drop a[href="#classic"]').hidden=!hits.length;
 $('#models').innerHTML=hits.map(m=>'<button class="model" data-model="'+m.i+'"><span class="model-img"><img src="'+m.photos[version]+'" alt="'+m.name+(version?' без стекла':' со стеклом')+'" loading="lazy"><span class="circle">'+icon('plus')+'</span></span><span class="model-info"><strong>'+m.name+'</strong><small>Classic · '+m.color+'</small><em>Размеры и фото</em></span></button>').join('');
}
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
 if(!c)return inquiry('help');
 const listing=c.items;
 const cards=listing.map((m,i)=>{
   const pic=m.photos[m.kind==='classic'?version:0];
   const label=m.kind==='classic'?'Коллекция Classic':m.kind==='example'?'Пример оформления':m.price||'Уточнить стоимость';
   return '<button class="sample-card" data-group="'+group+'" data-model="'+i+'" aria-label="Открыть модель '+m.name+'">'+
    '<span class="sample-thumb '+(m.kind==='classic'?'classic-thumb':'')+'"><img src="'+pic+'" alt=""><span class="circle">'+icon('plus')+'</span></span>'+
    '<strong>'+m.name+'</strong><span>'+ (m.color||'')+'</span><span class="sample-size">'+label+'</span></button>';
 }).join('');
 const bottom=listing.length?'Выберите дверь, чтобы посмотреть фото и характеристики.':'Подберём модель в салоне под ваши размеры.';
 showPanel('<section class="choice">'+
  '<div class="choice-lead"><span class="kicker">'+'Каталог дверей'+'</span>'+
  '<h2 id="modal-title">'+c.title+'</h2><p class="note">'+bottom+'</p></div>'+
  '<div class="sample-list">'+cards+'</div>'+
  '<div class="choice-more"><details><summary>О разделе и размерах</summary><p>'+c.desc+'</p>'+(c.facts?facts(c.facts):'')+
  '<p>Общий диапазон салона — от 600 × 1800 до 1500 × 2300 мм и более. Точный размер зависит от модели и проёма.</p></details>'+
  '<button class="album">'+icon('zoom')+'Фото раздела</button></div>'+
  '<div class="dialog-ctas"><button class="btn primary ask-price">Узнать стоимость</button><button class="btn outline ask-measure">Заказать замер</button></div></section>','choice-modal');
 const pics=[{src:c.cover,alt:c.title,caption:'Обложка раздела'}];
 if(c.pic)pics.push({src:media('real'+c.pic+'.webp'),alt:c.title,caption:'Фото из каталога салона'});
 $('.album').onclick=()=>zoom(pics,0);
 $('.ask-price').onclick=()=>inquiry('price',c.title);
 $('.ask-measure').onclick=()=>inquiry('measure',c.title);
}
function product(id,group=0){
 const m=categories[group].items[id];
 const classic=m.kind==='classic',example=m.kind==='example';
 const sizeOptions=m.dimensions;
 const sizes=[...sizeOptions,'Свой размер'].map((s,i)=>'<button aria-pressed="false" data-size="'+i+'">'+s+'</button>').join('');
 const last=sizeOptions.length;
 const rows=[['Отделка',m.surface],['Цвет',m.color],['Фурнитура',m.handle],['Стоимость',m.price],['Полотно',classic?'<span id="leaf"></span>':'']].filter(row=>row[1]);
 const heading=classic?'Коллекция Classic':(example?'Пример · ':'')+categories[group].name;
 const sizing=example?'Размеры для примера, мм':'Размер полотна для расчёта, мм';
 const warning=example?'На фото — визуализация. Модель и размеры условные.':'Возможность заказа нужного размера подтвердит салон.';
 showPanel('<div class="dialog-grid"><div class="gallery"></div><div class="info"><span class="kicker">'+heading+'</span>'+
  '<h2 id="modal-title">'+m.name+'</h2><p class="dialog-copy">'+m.desc+'</p>'+facts(rows)+
  '<div class="size-section"><h3 class="subhead">'+sizing+'</h3><div class="sizes" role="group" aria-label="Желаемый размер">'+sizes+'</div>'+
  '<div class="custom-size" hidden><label>Ширина, мм<input type="number" step="1" min="300" max="5000" inputmode="numeric" placeholder="800" required></label>'+
  '<span>×</span><label>Высота, мм<input type="number" step="1" min="500" max="5000" inputmode="numeric" placeholder="2000" required></label></div>'+
  '<p class="note">'+warning+'</p></div><div class="dialog-ctas"><button class="btn primary ask-price">Узнать стоимость</button>'+
  '<button class="btn outline ask-measure">Заказать замер</button></div></div></div>','item product'+(classic?'':' sample-product'));
 let side=classic?version:0,selection=-1;
 const pics=classic?[0,1,0,1].map((p,i)=>({
    src:m.photos[p],room:i>1,product:true,alt:m.name,
    caption:['Со стеклом','Глухое полотно','В интерьере · визуализация со стеклом','В интерьере · визуализация без стекла'][i]
 })) : m.photos.map((src,i)=>({src,alt:m.name,caption:(example?'Визуализация':'Фото')+' '+(i+1)}));
 gallery(pics,side,n=>{if(classic){side=n%2;$('#leaf').textContent=side?'Глухое':'Светлый сатинат с гравировкой'}});
 const custom=$('.custom-size'),inputs=$$('input',custom);
 $$('.sizes button').forEach((b,i)=>b.onclick=()=>{
   selection=i===selection?-1:i;$$('.sizes button').forEach((btn,idx)=>setToggle(btn,idx===selection));
   custom.hidden=selection!==last;if(!custom.hidden)inputs[0].focus()
 });
 function request(kind){
   const variant=!classic?'':(side?'глухая':'со стеклом');
   let selectionText='';
   if(selection===last){
    for(let n of inputs){
      n.setCustomValidity(n.value&&!/^\d{3,4}$/.test(n.value)?'Укажите размер целым числом в миллиметрах.':'');
      if(!n.reportValidity())return;
    }
    selectionText=inputs.map(n=>n.value).join(' × ')+' мм';
   }else if(selection>=0)selectionText=sizeOptions[selection]+' мм';
   const name=example?categories[group].name+' · по примеру «'+m.name+'»':m.name;
   inquiry(kind,[name,m.color,variant,selectionText].filter(Boolean).join(' · '))
 }
 $('.ask-price').onclick=()=>request('price');
 $('.ask-measure').onclick=()=>request('measure')
}
function inquiry(kind,chosen=''){
 const title=inquiryNames[kind];
 const plain=document.createElement('textarea');
 plain.innerHTML=chosen;
 const message=['Здравствуйте!',{measure:'Хочу записаться на замер.',price:'Подскажите стоимость с установкой.',help:'Помогите подобрать дверь.',call:'Хочу проконсультироваться.'}[kind],plain.value].filter(Boolean).join(' ');
 showPanel('<div class="inquiry"><h2 id="modal-title">'+title+'</h2>'+(chosen?'<p class="selection">'+chosen+'</p>':'')+
 '<a class="btn primary" target="_blank" rel="noopener" href="https://t.me/eraklie?text='+encodeURIComponent(message)+'">'+icon('tg')+'Написать @eraklie</a>'+
 '<a class="btn outline" href="tel:+79273833101">'+icon('phone')+'+7 927 383-31-01</a>'+
 '<a class="btn outline" href="tel:+79273833103">'+icon('phone')+'+7 927 383-31-03</a>'+
 '<p class="note">Вт – Пт с 9 до 17 · Сб – Вс с 9 до 15<br>Понедельник — выходной</p></div>','contact-modal');
}
$('[data-privacy]').onclick=()=>showPanel('<div class="inquiry"><h2 id="modal-title">Конфиденциальность</h2><p class="dialog-copy">На сайте нет формы сбора заявок. При открытии страниц и фото серверы сайта и хостинга получают технические данные запроса, включая IP-адрес. Кнопка звонка открывает приложение телефона. При переходе в Telegram выбранная модель и размер могут попасть в черновик сообщения. Вы сами решаете, отправить ли его. Telegram и Яндекс Карты обрабатывают данные по своим правилам.</p><a class="call-direct" href="tel:+79273833101">+7 927 383-31-01</a></div>','contact-modal');
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-model],[data-category],[data-inquiry],[data-map]');
 if(!target)return;
 const d=target.dataset;
 if(d.model!=null)product(+d.model,Number(d.group||0));
 if(d.category!=null)category(+d.category);
 if(d.inquiry)inquiry(d.inquiry);
 if(d.map!=null)zoom([{src:media('route.jpg'),caption:'Радищева, 86 · Следуйте по жёлтым указателям',alt:'Схема проезда к салону'}],0)
});
