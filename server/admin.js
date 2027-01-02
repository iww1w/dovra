"use strict";
const $=s=>document.querySelector(s);
const editor=$('#editor'),dialog=$('dialog'),form=$('#edit'),file=$('#file');
let data,group=0,dirty=false,photos=[],classic=false,busy=false;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const src=path=>path.startsWith('/')?path:'/'+path;
const error=e=>alert(e.message);
async function post(path,body={}){
 const upload=body instanceof FormData;
 const res=await fetch('/'+path,{method:'POST',headers:{'X-Dovra':'editor',...upload?{}:{'Content-Type':'application/json'}},body:upload?body:JSON.stringify(body)});
 if(!res.ok){
   if(res.status===401&&path!=='login'){
     dialog.close();editor.hidden=true;$('#login').hidden=false;
   }
   throw Error(({401:path==='login'?'Неверный пароль':'Войдите снова. Черновик сохранён в этой вкладке.',409:'Каталог уже изменён на другом устройстве. Скопируйте изменения и обновите страницу.',413:'Файл слишком большой',429:'Слишком много попыток. Подождите минуту.',507:'Место для фото закончилось.'})[res.status]||'Не удалось сохранить. Проверьте данные и формат фото.');
 }
 return res.json();
}
$('#login').onsubmit=async e=>{
 e.preventDefault();
 try{
  await post('login',{password:$('#login input').value});
  $('#login').reset();
  if(!data)data=await (await fetch('/catalog.json')).json();
  $('#login').hidden=true;editor.hidden=false;$('#logout').hidden=false;draw();
 }catch(e){error(e)}
};
$('#logout').onclick=async()=>{
 if(dirty&&!confirm('Выйти без публикации изменений?'))return;
 try{await post('logout');dirty=false;location.reload()}catch(e){error(e)}
};
window.onbeforeunload=e=>{if(dirty||(dialog.open&&changed))e.preventDefault()};
function status(){
 $('#state').textContent=dirty?'Черновик в этой вкладке':'На сайте · версия '+data.revision;
 $('#publish').disabled=!dirty;
}
function draw(){
 const cats=data.categories,c=cats[group];
 $('#sections').innerHTML=cats.map((cat,i)=>'<option value="'+i+'">'+esc(cat.name)+' ('+cat.items.length+')</option>').join('');
 $('#sections').value=group;
 $('nav').innerHTML=cats.map((cat,i)=>'<button class="'+(i===group?'active':'')+'" data-index="'+i+'"><img alt="" src="'+esc(src(cat.cover))+'">'+esc(cat.name)+' ('+cat.items.length+')</button>').join('');
 $('article').innerHTML='<div class="bar"><h2>'+esc(c.title)+'</h2><button id="settings">Изменить раздел</button><button id="new" class="primary">+ Модель</button></div>'+
 c.items.map((m,i)=>'<button class="row" data-id="'+i+'"><img alt="" src="'+esc(src(m.photos[0]))+'"><span>'+esc(m.name)+'<small>'+esc([m.kind==='example'?'Пример':m.kind==='classic'?'Classic':'Модель',m.color,m.price].filter(Boolean).join(' · '))+'</small></span>Изменить</button>').join('');
 $('#settings').onclick=()=>edit(true,group);
 $('#new').onclick=()=>edit(false);
 status();
}
$('#sections').onchange=e=>{group=+e.target.value;draw()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b){group=+b.dataset.index;draw();$('nav .active').scrollIntoView({block:'nearest',inline:'nearest'})}};
$('article').onclick=e=>{const b=e.target.closest('[data-id]');if(b)edit(false,+b.dataset.id)};
$('#add').onclick=()=>edit(true);
let changed=false,replaceIndex;
form.oninput=()=>{changed=true};
function canClose(){
 return !busy&&(!changed||confirm('Закрыть без сохранения изменений в карточке?'));
}
$('#close').onclick=()=>{if(canClose())dialog.close()};
dialog.oncancel=e=>{if(!canClose())e.preventDefault()};
function preview(){
 $('#photos').innerHTML=photos.map((p,i)=>'<div class="row"><img alt="" src="'+esc(src(p))+'">'+(classic?(i?'Глухая':'Со стеклом'):i?'':'Обложка')+
 (classic?'<button type="button" data-replace="'+i+'">Заменить</button>':i?'<button type="button" data-first="'+i+'">Главное</button>':'')+(classic?'':'<button type="button" data-delete="'+i+'">Убрать</button>')+'</div>').join('');
}
$('#photos').onclick=e=>{
 if(busy)return;
 const d=e.target.dataset;
 if(d.replace!=null){replaceIndex=+d.replace;$('#replacePhoto').click();return}
 if(d.first==null&&d.delete==null)return;
 changed=true;
 if(d.first!=null)photos.unshift(...photos.splice(+d.first,1));
 if(d.delete!=null)photos.splice(+d.delete,1);
 preview();
};
function edit(section,index){
 const list=section?data.categories:data.categories[group].items;
 const fresh=index===undefined;
 const obj=fresh?{}:structuredClone(list[index]);
 changed=false;
 classic=obj.kind==='classic';
 $('#fileLabel').hidden=classic;
 photos=section?(fresh?[]:[obj.cover]):obj.photos||[];
 const field=(key,title,required=false)=>'<label>'+title+'<input name="'+key+'" maxlength="90" value="'+esc(obj[key])+'" '+(required?'required':'')+'></label>';

 $('#edit h2').textContent=section?(fresh?'Новый раздел':'Раздел'):(fresh?'Новая модель':'Модель');
 $('#fields').innerHTML=field('name',section?'Название в меню':'Модель',true)+
 (section?field('title','Заголовок раздела')+'<label>Фильтр<select name="type"><option value="room">Межкомнатные</option><option value="in">Входные</option><option value="more">Другие</option></select></label>':
 field('price','Цена с единицами, например от 15 000 ₽')+field('color','Цвет')+field('surface','Отделка')+field('handle','Фурнитура')+'<label>Размеры в мм через запятую<input name="sizes" placeholder="800 × 2000, 900 × 2000" value="'+esc(obj.dimensions?.join(', '))+'"></label>'+
 (classic?'':'<label>Тип карточки<select name="kind"><option value="product">Товар</option><option value="example">Пример оформления</option></select></label>'))+
 '<label>Описание<textarea name="desc" maxlength="3500">'+esc(obj.desc)+'</textarea></label>';
 if(section)form.elements.type.value=obj.type||'more';
 else if(!classic)form.elements.kind.value=obj.kind||'product';
 $('#hint').textContent=section?'Новое фото заменит обложку.':classic?'Два фото по порядку — со стеклом и глухое.':'До 8 фото. Первое появится в списке моделей.';
 file.multiple=!section;
 file.value='';
 file.onchange=()=>upload(file);
 $('#replacePhoto').onchange=e=>upload(e.target,replaceIndex);
 async function upload(input,slot){
   if(!input.files.length)return;
   if(slot==null&&!section&&file.files.length+photos.length>(classic?2:8)){alert('Сначала уберите лишние фото');file.value='';return}
   busy=true;
   const controls=[...form.querySelectorAll('button,input,textarea,select')];
   controls.forEach(x=>x.disabled=true);
   $('#save').textContent='Загрузка…';
   try{
    for(const f of input.files){
     const payload=new FormData();payload.append('image',f);
     const {path}=await post('upload',payload);
     if(slot!=null)photos[slot]=path;else if(section)photos=[path];else photos.push(path);
     changed=true;
    }
   }catch(e){error(e)}finally{
    controls.forEach(x=>x.disabled=false);busy=false;input.value='';preview();$('#save').textContent='В черновик';
   }
 };
 const done=()=>{dirty=true;dialog.close();draw()};
 $('#remove').hidden=fresh||(section&&index<6);
 $('#remove').onclick=()=>{
  if(section&&obj.items.length)return alert('Сначала удалите модели из раздела.');
  if(!confirm('Удалить «'+obj.name+'» из черновика?'))return;
  list.splice(index,1);if(section)group=0;done();
 };
 form.onsubmit=e=>{
   e.preventDefault();if(busy)return;
   const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
   if(!fields.name)return alert('Введите название');
   if(!photos.length||(classic&&photos.length!==2))return alert('Добавьте фотографии');
   if(section)Object.assign(fields,{title:fields.title||fields.name,cover:photos[0],items:obj.items||[]});
   else{
     fields.photos=photos;
     fields.dimensions=fields.sizes.split(',').map(s=>s.trim()).filter(Boolean);
     delete fields.sizes;
   }
   const pos=fresh?list.length:index;
   list[pos]={...obj,...fields};
   if(section)group=pos;
   done();
 };
 preview();dialog.showModal();dialog.scrollTop=0;
}
$('#publish').onclick=async()=>{
 editor.inert=true;$('#state').textContent='Публикуем…';
 try{
  data.revision=(await post('publish',data)).revision;
  dirty=false;
 }catch(e){error(e)}finally{editor.inert=false;status()}
};
