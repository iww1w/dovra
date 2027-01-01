import assert from 'node:assert/strict';
import test from 'node:test';
import {database} from '../scripts/local-database.mjs';
import worker from '../dist/server/index.js';
import {readdirSync} from 'node:fs';
const origin='https://local.example';
const headers={origin,'Content-type':'application/json','x-dovra-request':'1','oai-authenticated-user-id':'local-demo'};
const body={id:crypto.randomUUID(),kind:'price',customer:'Проверка',phone:'+7 (000) 000-00-00',selection:'Модель · 800 × 2000',comment:'Тест'};
function post(env,fields={},h={},method='POST'){
 const r=new Request(origin+'/api/requests',{method,headers:{...headers,...h},body:method==='POST'?JSON.stringify({...body,...fields}):undefined});
 return worker.fetch(r,env);
}
test('Public page, local resources and response protections',async()=>{
 for(const path of ['/','/app.js','/style.css',...readdirSync('site/assets').map(s=>'/assets/'+s)]){
  const res=await worker.fetch(new Request(origin+path),{});
  assert.equal(res.status,200,path);
  assert.match(res.headers.get('content-security-policy'),/object-src 'none'/);
  assert.equal(res.headers.get('x-content-type-options'),'nosniff');
  assert.equal(res.headers.get('referrer-policy'),'no-referrer');
  assert.ok((await res.arrayBuffer()).byteLength>100,path);
 }
 assert.equal((await worker.fetch(new Request(origin+'/unknown'),{})).status,404);
});
test('Only authorized same-origin requests, no read API, no invalid records',async()=>{
 const env=database();
 assert.equal((await post(env,{},{},'GET')).status,405);
 assert.equal((await post(env,{}, {'oai-authenticated-user-id':''})).status,401);
 assert.equal((await post(env,{}, {origin:'https://other.invalid'})).status,403);
 assert.equal((await post(env,{}, {'Content-Type':'text/plain'})).status,415);
 for(const invalid of [{phone:'123'},{customer:' '},{comment:'x'.repeat(701)},{kind:'other'},{id:''},{selection:54},{extra:'n/a'}]){
  assert.equal((await post(env,invalid)).status,422);
 }
 assert.equal((await post(env,{comment:'x'.repeat(8000)})).status,413);
 assert.equal(env.sql.prepare('select count(*) as n from requests').get().n,0);
});
test('All inquiry kinds, duplicate handling, limit and DB failure',async()=>{
 const env=database();
 const result=await post(env);
 assert.equal(result.status,201);assert.deepEqual(await result.json(),{code:'accepted'});
 assert.equal((await post(env)).status,200);
 for(const kind of ['help','measure','call','price']){
  assert.equal((await post(env,{kind,id:crypto.randomUUID()})).status,201);
 }
 assert.equal((await post(env,{id:crypto.randomUUID()})).status,429);
 assert.equal(env.sql.prepare('select count(*) as n from requests').get().n,5);
 assert.equal(env.sql.prepare('select selection from requests where id = ?').get(body.id).selection,body.selection);
 assert.equal((await post({})).status,503);
});
