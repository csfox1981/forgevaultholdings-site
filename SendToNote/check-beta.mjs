// Run with Node 22+. Real migrations against a disposable in-memory database.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from './worker.mjs';

const db = new DatabaseSync(':memory:');
const migrations = new URL('migrations/',import.meta.url);
for (const file of readdirSync(migrations).filter(f=>f.endsWith('.sql')).sort()) {
  db.exec(readFileSync(new URL(file,migrations),'utf8'));
}
const allow = {limit:async()=>({success:true})};
const env = {SIGNUPS:allow, COUNTERS:allow, ASSETS:{fetch:()=>new Response(null,{status:404})},
  BETA:{prepare:sql=>({bind:(...args)=>({run:async()=>({meta:db.prepare(sql).run(...args)})})})}};
const origin = 'https://send2note.com';
async function post(body,headers={},path='/api/count') {
  const pending=[];
  const req = new Request(origin+path,{method:'POST',body,headers:{Origin:origin,'Content-Length':String(Buffer.byteLength(body)),...headers}});
  const response = await worker.fetch(req,env,{waitUntil:p=>pending.push(p)});
  await Promise.all(pending);
  return [response.status,await response.text()];
}
const signup=(body,headers={})=>post(JSON.stringify(body),{'Content-Type':'application/json','X-Beta-Entry':'hero',...headers},'/api/beta');
const totals=()=>db.prepare('SELECT event,entry,total FROM beta_counts ORDER BY event').all().map(row=>Object.values(row));
assert.equal((await post('new/hero'))[0],400);
assert.equal((await post('click/private@example.com'))[0],400);
assert.equal((await post('view/hero',{Origin:'https://other.example'}))[0],403);
assert.equal((await post('page/direct',{},'/api/count?extra=1'))[0],403);
assert.equal((await post('start/forge',{DNT:'1'}))[0],204);
assert.equal((await post('view/hero',{'Sec-GPC':'1'}))[0],204);
assert.deepEqual(totals(),[]);
const sample={email:'Test@Example.com',example:'Test note'};
const first=await signup(sample);
assert.equal(first[0],200);
assert.deepEqual(await signup({email:'test@example.com',example:'Different'}),first);
assert.deepEqual(await signup({email:'bot@example.com',website:'spam'}),first);
assert.equal(db.prepare('SELECT example FROM beta_requests').get().example,'Test note');
assert.equal(db.prepare('SELECT count(*) n FROM beta_requests').get().n,1);
for (const [i,headers] of [{DNT:'1'},{'Sec-GPC':'1'},{'X-Beta-Entry':'unknown'}].entries()) {
  assert.deepEqual(await signup({email:i+'@example.com'},headers),first);
}
assert.equal((await signup({email:'invalid'}))[0],400);
env.COUNTERS={limit:async()=>({success:false})};
assert.equal((await post('page/direct'))[0],429);
assert.equal((await signup({email:'another@example.com'}))[0],200);
env.SIGNUPS=env.COUNTERS;
assert.equal((await signup(sample))[0],429);
env.SIGNUPS=env.COUNTERS=allow;
for (let i=0;i<2;i++) assert.equal((await post('view/hero'))[0],204);
assert.deepEqual(totals(),[['limited','hero',1],['new','hero',2],['rejected','hero',1],['repeat','hero',1],['view','hero',2]]);
const forge = {Origin:'https://www.forgevaultholdings.com'};
assert.equal((await post('demo_start/forge_tour',forge))[0],204);
assert.equal((await post('demo_end/forge_tour',forge))[0],204);
assert.equal((await post('demo_start/forge_video',forge))[0],204);
assert.equal((await post('demo_start/video',forge))[0],400);
assert.equal((await post('demo_start/forge_tour'))[0],400);
assert.equal((await post('demo_end/save'))[0],204);
assert.equal((await post('demo_start/video'))[0],204);
assert.equal((await post('demo_start/video',{DNT:'1'}))[0],204);
assert.equal((await post('assisted/video'))[0],400);
assert.equal((await post('activated/app'))[0],400);
for (const email of ['demo@example.invalid','demo@example.invalid']) {
  await signup({email},{'X-Beta-Demo':'forge_tour'});
}
await signup({email:'private@example.invalid'},{'X-Beta-Demo':'video','Sec-GPC':'1'});
assert.deepEqual(totals().filter(([e])=>e==='assisted'),[['assisted','forge_tour',1]]);
assert.equal(totals().find(([e,k])=>e==='demo_start' && k==='video')[2],1);
db.exec('DROP TABLE beta_counts');
assert.deepEqual(await signup({email:'still-works@example.com'}),first);
assert.equal(db.prepare('SELECT count(*) n FROM beta_requests').get().n,8);
db.close();
console.log('Beta counts, duplicate handling, opt-outs and registration fallback passed.');
