// Run with both local Workers listening. No registration submissions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url));
const sizes = JSON.parse(read('sizes.json'));
for (const name of ['player.css','player.js','en.vtt','portrait.mp4','wide.mp4']) {
  const path = '/promo/' + name;
  const bytes = read('../../site' + path);
  assert(bytes.equals(read('../../SendToNote/public' + path)), name);
  if (!name.endsWith('.mp4')) continue;
  assert.equal(sizes[path], bytes.length);
  for (const port of [4325,8797]) {
    const origin = 'http://127.0.0.1:' + port;
    const url = origin + path;
    const head = await fetch(url, {method:'HEAD'});
    assert.match(head.headers.get('content-type'), /^video\/mp4/);
    assert.equal(head.headers.get('accept-ranges'), 'bytes');
    for (const [start,end] of [[0,1],[bytes.length-512,bytes.length-1]]) {
      const partial = await fetch(url,{headers:{Range:'bytes='+start+'-'+end}});
      assert.equal(partial.status,206);
      assert.equal(partial.headers.get('content-range'), 'bytes '+start+'-'+end+'/'+bytes.length);
      assert(bytes.subarray(start,end+1).equals(Buffer.from(await partial.arrayBuffer())));
    }
    console.log('OK', url);
  }
}

// Social crawlers use the canonical URL. Check its path against the local Worker.
const marketing = 'http://127.0.0.1:8797';
const html = await (await fetch(marketing)).text();
const meta = key => html.match(new RegExp('<meta (?:name|property)="' + key + '" content="([^"]+)">'))?.[1];
const image = new URL(meta('og:image'));
assert.equal(image.origin, 'https://send2note.com');
assert.equal(meta('twitter:card'), 'summary_large_image');
assert.equal(meta('twitter:image'), image.href);
assert(meta('og:image:alt') && meta('og:image:alt') === meta('twitter:image:alt'));
const response = await fetch(marketing + image.pathname);
assert.equal(response.status, 200);
assert.equal(response.headers.get('content-type'), 'image/png');
assert.equal(meta('og:image:type'), 'image/png');
const png = Buffer.from(await response.arrayBuffer());
assert(png.equals(read('../../SendToNote/public' + image.pathname)));
assert.equal(png.subarray(1,4).toString(), 'PNG');
assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)], [1200,630]);
assert.deepEqual([meta('og:image:width'),meta('og:image:height')], ['1200','630']);
console.log('OK social image and card metadata');
