// The build substitutes an allowlist of public files here. No filesystem or remote URLs at runtime.
const files = /*PUBLIC_FILES*/ {};
const headers = {
 'Content-Security-Policy': "default-src 'none'; base-uri 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'self'; form-action 'none'; object-src 'none'",
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'SAMEORIGIN',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
 'Cross-Origin-Resource-Policy':'same-origin',
 'Cache-Control':'private, no-store',
 'Strict-Transport-Security':'max-age=31536000',
};
function answer(code,status,extra={}){
 return new Response(JSON.stringify({code}),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8',...extra}});
}
const maxBody=6144;
async function readSmallJson(request){
 const reader=request.body?.getReader();
 if(!reader) return null;
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let bytes=0, value='';
 for(;;){
   const part=await reader.read();
   if(part.done)break;
   bytes+=part.value.byteLength;
   if(bytes>maxBody){await reader.cancel();return false}
   value+=decoder.decode(part.value,{stream:true});
 }
 return JSON.parse(value+decoder.decode());
}
function clean(v){
 const fields=['id','kind','customer','phone','selection','comment'];
 if(!v || typeof v!=='object' || Array.isArray(v) || Object.keys(v).length!==fields.length ||
    !fields.every(k=>Object.hasOwn(v,k)&&typeof v[k]==='string'))return;
 const {id,kind}=v;
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))return;
 if(!['measure','price','help','call'].includes(kind))return;
 const name=v.customer.trim().normalize('NFC');
 if(!/^[\p{L}][\p{L}\p{M} .’'\-]{0,69}$/u.test(name))return;
 const number=v.phone.replace(/\D/g,'');
 if(!/^\+?[\d() -]{10,25}$/.test(v.phone)||!/^(7|8)?[0-9]{10}$/.test(number))return;
 const selection=v.selection.trim(),comment=v.comment.trim();
 if(selection.length>240 || comment.length>700 || /[\r\n]/.test(selection) ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(selection+comment))return;
 return [id,kind,name,'+7'+number.slice(-10),selection,comment];
}
async function submit(req,env,url){
 if(req.method!=='POST')return answer('method',405,{Allow:'POST'});
 const sender=req.headers.get('oai-authenticated-user-id');
 if(!sender)return answer('signin',401);
 const h=req.headers;
 if(h.get('origin')!==url.origin || (h.has('sec-fetch-site')&&h.get('sec-fetch-site')!=='same-origin')
   ||h.get('x-dovra-request')!=='1')return answer('origin',403);
 if(h.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return answer('format',415);
 if(Number(h.get('content-length'))>maxBody)return answer('size',413);
 let value;
 try{value=await readSmallJson(req)}catch{return answer('invalid',400)}
 if(value===false)return answer('size',413);
 const data=clean(value);
 if(!data)return answer('invalid',422);
 const [id,...values]=data;
 const now=Date.now();
 // One atomic statement enforces the limit across concurrent requests. Never return contact data.
 try{
  const result=await env.DB.prepare(
    'INSERT INTO requests (id, received, sender, kind, customer, phone, selection, comment) '+
    'SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM requests WHERE sender = ? AND received > ?) < 5 '+
    'ON CONFLICT(id) DO NOTHING'
  ).bind(id,now,sender,...values,sender,now-600000).run();
  if(result.meta?.changes===1)return answer('accepted',201);
  const known=await env.DB.prepare(
    'SELECT 1 AS recorded FROM requests WHERE id = ? AND sender = ? AND kind = ? AND customer = ? AND phone = ? AND selection = ? AND comment = ?'
  ).bind(id,sender,...values).first();
  return known?answer('accepted',200):answer('limit',429,{'Retry-After':'600'});
 }catch{return answer('unavailable',503)}
}
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname==='/api/requests')return submit(req,env,url);
  if(req.method!=='GET'&&req.method!=='HEAD')return answer('method',405,{Allow:'GET, HEAD'});
  const path=url.pathname==='/'?'/index.html':url.pathname;
  if(!Object.hasOwn(files,path))return answer('not_found',404);
  const [type,encoded]=files[path];
  const responseHeaders={...headers,'Content-Type':type};
  if(path.startsWith('/assets/'))responseHeaders['Cache-Control']='private, max-age=3600';
  if(req.method==='HEAD')return new Response(null,{headers:responseHeaders});
  const binary=atob(encoded),body=new Uint8Array(binary.length);
  for(let n=0;n<binary.length;n++) body[n]=binary.charCodeAt(n);
  return new Response(body,{headers:responseHeaders});
 }
};
