import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './build.mjs';
const worker=(await import('./dist/server/index.js')).default;
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync('drizzle/0000_fresh_absorbing_man.sql','utf8'));
const env={DB:{prepare(sql){return {bind(...args){const s=db.prepare(sql);return {first:()=>s.get(...args),run:()=>s.run(...args),all:()=>({results:s.all(...args)})}}}}},DEMO_ADMIN_EMAIL:'test@example.invalid'};
const id='D-0123456789ABCDEFAAAA';
async function call(action,data={},role='user',status=200){
 const headers={'Content-Type':'application/json','X-Demo-Device':(role==='other'?'b':'a').repeat(64)};
 if(role==='admin'){headers['oai-authenticated-user-id']='test';headers['oai-authenticated-user-email']=env.DEMO_ADMIN_EMAIL}
 const r=await worker.fetch(new Request('https://local.test/api/'+action,{method:'POST',headers,body:JSON.stringify({id,...data})}),env);
 assert.equal(r.status,status,action);return r.json()
}
const order={i:0,j:0,n:1000,price:1900,link:'https://instagram.com/example?ref=abc'};
await call('create',{...order,price:100},'user',409);
assert.equal((await call('create',order)).state,'pending');
assert.equal((await call('create',order)).link,'https://instagram.com/example');
await call('status',{},'other',404);assert.equal((await call('list',{},'other')).length,0);
await call('admin',{},'user',401);await call('change',{from:'verified',to:'working'},'user',401);
for(const scenario of ['amount','address','success']){
 let o=await call('simulate',{scenario});assert.equal(o.state,'checking');
 assert.equal((await call('simulate',{scenario})).tx,o.tx);
 db.exec('UPDATE demo_orders SET updated=updated-3000');
 let result=(scenario==='address'?(await call('list'))[0]:await call('status'));
 assert.equal(result.state,scenario==='success'?'verified':'wrong_'+scenario);
}
assert.equal((await call('admin',{},'admin')).length,1);
await call('change',{from:'verified',to:'done'},'admin',400);
await call('change',{from:'verified',to:'working'},'admin');
await call('change',{from:'verified',to:'working'},'admin',409);
await call('change',{from:'working',to:'done'},'admin');
assert.equal((await call('status')).state,'done');
assert.equal((await call('simulate',{scenario:'success'})).state,'done');
const second='D-0123456789ABCDEFAABB';
await call('create',{...order,id:second});
assert.equal((await call('cancel',{id:second})).state,'cancelled');
for(const page of ['/','/admin.html','/payment.html','/rocket.webp','/demo.js'])assert.equal((await worker.fetch(new Request('https://local.test'+page),env)).status,200);
console.log('PASS: sandbox checkout, replays, access, state transitions, static assets');

