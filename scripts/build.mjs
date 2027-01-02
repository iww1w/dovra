import {readFileSync as read, writeFileSync as write, mkdirSync, readdirSync, copyFileSync} from 'node:fs';
import {extname} from 'node:path';
const types={'.json':'application/json; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const paths=['index.html','catalog.json','app.js','style.css',...readdirSync('site/assets').sort().map(f=>'assets/'+f)];
const files={};
for(const name of paths){
 const type=types[extname(name)];
 if(!type || !/^[a-zA-Z0-9._/-]+$/.test(name))throw new Error('Unsupported asset: '+name);
 files['/'+name]=[type,read('site/'+name).toString('base64')];
}
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
const source=read('worker/index.js','utf8');
if(!source.includes('/*PUBLIC_FILES*/ {}'))throw new Error('Missing asset placeholder');
write('dist/server/index.js',source.replace('/*PUBLIC_FILES*/ {}',()=>JSON.stringify(files)));
console.log('Bundled '+paths.length+' local files');
