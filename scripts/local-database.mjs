// Test/preview only. This module is never imported by the published Worker.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync as read,readdirSync} from 'node:fs';
export function database(){
 const sql=new DatabaseSync(':memory:');
 for(const migration of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sql.exec(read('drizzle/'+migration,'utf8'));
 return {sql,DB:{prepare(q){
  const stmt=sql.prepare(q);
  return {bind(...args){return {run:async()=>({meta:stmt.run(...args)}),first:async()=>stmt.get(...args)}}};
 }}};
}
