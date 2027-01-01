import http from 'node:http';
import {database} from './local-database.mjs';
import {readFileSync,existsSync} from 'node:fs';
import './build.mjs';
const {default:worker}=await import('../dist/server/index.js');
const {DB}=database();
const flag=(name)=>process.argv[process.argv.indexOf(name)+1];
const port=Number(process.argv.includes('--port')?flag('--port'):process.env.PORT||4173);
const host=process.argv.includes('--host')?flag('--host'):'127.0.0.1';
http.createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://'+req.headers.host);
  if(['/qa.html','/offline.html'].includes(path.pathname)&&existsSync('.sites-runtime'+path.pathname)){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(readFileSync('.sites-runtime'+path.pathname));return;
  }
  const headers=new Headers(req.headers);
  headers.set('oai-authenticated-user-id','preview-only');
  const upload=!['GET','HEAD'].includes(req.method);
  const request=new Request(path,{method:req.method,headers,...(upload?{body:req,duplex:'half'}:{})});
  const response=await worker.fetch(request,{DB});
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end()}
}).listen(port,host,()=>console.log('Preview on http://'+host+':'+port));
