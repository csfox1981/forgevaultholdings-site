import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { record } from '../../metrics.mjs';

const read = name => readFileSync(new URL('../../site/'+name,import.meta.url),'utf8');
const page = read('index.html');
const canonical = 'https://forgevaultholdings.com/';
const graph = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
assert.equal(graph[0].url,canonical);
assert.equal(graph[1].publisher['@id'],graph[0]['@id']);
assert.equal(graph[1].about.url,'https://bioprint.app/');
assert(page.includes('rel="canonical" href="'+canonical+'"'));
assert(page.includes('property="og:url" content="'+canonical+'"'));
assert(read('robots.txt').includes('Sitemap: '+canonical+'sitemap.xml'));
assert(read('sitemap.xml').includes('<loc>'+canonical+'</loc>'));
assert(page.includes('href="/privacy"'));
assert(read('sitemap.xml').includes('<loc>'+canonical+'privacy</loc>'));
assert(read('privacy.html').includes('rel="canonical" href="'+canonical+'privacy"'));
assert(!read('privacy.html').includes('<script'));
// Both cinematic calls to action and copy buttons must reach existing panels.
for (const hash of ['interactive-demo', 'sendtonote-demo']) {
  assert(page.includes("href: '#"+hash+"'"));
  assert(page.includes('class="demo-heading" id="'+hash+'"'));
  assert(page.includes("['#"+hash+"',"));
}
assert.equal(page.match(/class="copy-demo"/g)?.length,2);
assert(page.includes("hash === '#workshop' ? '#sendtonote' : hash"));
for (const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);

// Stub the binding so these requests never leave this process.
const writes = [];
const env = {METRICS:{writeDataPoint: row => writes.push(row)}};
async function test(body, expected, headers={}, host='https://forgevaultholdings.com') {
  const request=new Request(host+'/events',{method:'POST',body,
    headers:{Origin:host,'Content-Length':String(Buffer.byteLength(body)),...headers}});
  assert.equal((await record(request,env)).status,expected);
}
const sample='demo_action/compact/cinematic';
await test(sample,204);
await test(sample,204,{},'http://127.0.0.1:4325');
await test(sample,204,{'Sec-GPC':'1'});
await test(sample,204,{DNT:'1'});
await test(sample,403,{Origin:'https://example.org'});
await test(sample,400,{'Content-Type':'application/json'});
await test('unknown/compact/reading',400);
await test('visit/wide/reading/extra',400);
await test('a'.repeat(65),400);
assert.deepEqual(writes,[{indexes:['demo_action'],blobs:sample.split('/'),doubles:[1]}]);
console.log('SEO, script syntax and event validation passed');
