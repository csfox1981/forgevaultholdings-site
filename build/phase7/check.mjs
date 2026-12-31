import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const read = path => readFileSync(new URL(path, import.meta.url));
const videos = JSON.parse(read('videos.json'));
const page = read('../../site/index.html').toString();
const origin = 'http://127.0.0.1:4325';
assert.equal(Object.keys(videos).length, 17);
for (const [path, {size,version}] of Object.entries(videos)) {
  const bytes = read('../../site' + path);
  assert.equal(size, bytes.length);
  assert.equal(version, createHash('sha256').update(bytes).digest('hex').slice(0,16));
  const src = path + '?v=' + version;
  assert(page.includes(src.slice(1)));
  const url = origin + src;
  const head = await fetch(url, {method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(head.headers.get('accept-ranges'),'bytes');
  assert.match(head.headers.get('cache-control'), /immutable/);
  for (const [range, start, end] of [['0-1',0,1],['1024-2047',1024,2047],['-256',size-256,size-1],
       [(size-3)+'-',size-3,size-1],[(size-5)+'-'+size,size-5,size-1]]) {
    const res = await fetch(url,{headers:{Range:'bytes='+range,'If-Range':head.headers.get('etag')}});
    assert.equal(res.status,206);
    assert.equal(res.headers.get('content-range'), 'bytes '+start+'-'+end+'/'+size);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes.subarray(start,end+1));
  }
  const invalid = await fetch(url,{headers:{Range:'bytes='+size+'-'}});
  assert.equal(invalid.status,416);
  assert.equal(invalid.headers.get('content-range'),'bytes */'+size);
  const full = await fetch(url,{headers:{Range:'bytes=0-1','If-Range':'"old"'}});
  assert.equal(full.status,200);
  assert(Buffer.from(await full.arrayBuffer()).equals(bytes));
  console.log('OK',path);
}
assert.equal((await fetch(origin+'/assets/vid/missing.mp4')).status,404);
assert.equal(await (await fetch(origin)).text(),page);
