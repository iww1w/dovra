import {readFileSync as read, writeFileSync as write, readdirSync, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {extname} from 'node:path';
const types={'.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
const images={};
let html=read('site/index.html','utf8').replace(/  <link rel="preload".*\n/g,'');
let css='/* '+read('site/assets/OFL.txt','utf8')+'*/\n'+read('site/style.css','utf8');
html=html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'');
const seed=JSON.parse(read('site/catalog.json','utf8')).categories;
let script=read('site/app.js','utf8')
 .replace(/const data=originURL.*;/,()=> 'const data='+JSON.stringify(seed).replaceAll('<','\\u003c')+';')
 .replace("return escapeText(value.startsWith", "if(value.startsWith('assets/'))return images[value.slice(7)];return escapeText(value.startsWith");
for(const n of readdirSync('site/assets')){
 if(!types[extname(n)])continue;
 const data='data:'+types[extname(n)]+';base64,'+read('site/assets/'+n).toString('base64');
 html=html.replaceAll('assets/'+n,data);
 css=css.replaceAll('assets/'+n,data);
 if(!/^(intro|entry|flush|mark|manrope|wood)/.test(n))images[n]=data;
}
script=script.replace("const media=path=>'assets/'+path;",()=> 'const images='+JSON.stringify(images)+';\nconst media=path=>images[path];');
const hash=t=>"'sha256-"+createHash('sha256').update(t.replaceAll('\r\n','\n')).digest('base64')+"'";
const policy="default-src 'none'; script-src "+hash(script)+"; style-src "+hash(css)+"; img-src data:; font-src data:; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'";
html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">')
 .replace('<link rel="stylesheet" href="style.css?v=2">',()=>'<style>'+css+'</style>')
 .replace('<script defer src="app.js?v=2"></script>','').replace('</body>',()=>'<script>'+script+'</script></body>');
if(!html.includes('const images=')||html.includes('const data=originURL'))throw Error('Missing local asset');
mkdirSync('.sites-runtime',{recursive:true});
write('.sites-runtime/offline.html',html);
console.log('Portable HTML',Buffer.byteLength(html));
