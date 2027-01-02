import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from './worker.mjs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const forge = read('../site/index.html');
const marketing = read('public/index.html');
for (const source of [forge, marketing, read('public/chat.js'), read('public/capture.js'), read('../site/note-demo.js')]) {
  assert.match(source, /send2note/);
  assert.doesNotMatch(source, /Send2Note|SEND2NOTE/);
  assert.doesNotMatch(source, /SendToNote|SENDTONOTE|https:\/\/(www\.)?sendtonote\.com/);
}
assert.match(marketing, /rel="canonical" href="https:\/\/send2note.com\/"/);
assert.equal(forge.split('href="https://send2note.com/#beta"').length - 1, 4);
assert.match(forge, /#send2note-card/);
assert.match(forge, /#send2note-demo/);
assert.equal(read('public/send2note.svg'), read('../site/assets/send2note-wordmark.svg'));
assert.equal(read('public/bookmark-icon.svg'), read('../site/assets/send2note.svg'));
assert.ok(marketing.includes('rel="icon" href="/bookmark-icon.svg"'));
assert.ok(read('public/capture.js').includes('src="/bookmark-icon.svg"'));
assert.ok(forge.includes('rel="icon" href="assets/icons/favicon.svg"'));
assert.match(forge, /assets\/send2note-wordmark.svg/);
assert.match(read('../site/note-demo.js'), /assets\/send2note-wordmark.svg/);
assert.match(marketing, /src="\/send2note.svg" alt="send2note"/);
for (const file of ['public/connected-s.svg', 'holding/public/connected-s.svg', 'holding/public/bookmark-icon.svg']) {
  assert.equal(read(file), read('public/bookmark-icon.svg'), file);
}
assert.equal(read('holding/public/send2note.svg'), read('public/send2note.svg'));
assert.ok(read('holding/public/index.html').includes('href="/bookmark-icon.svg"'));
assert.ok(read('holding/public/index.html').includes('src="/send2note.svg"'));
const config = read('wrangler.toml');
for (const host of ['sendtonote.com','www.sendtonote.com','www.send2note.com','send2note.com']) {
  assert.ok(config.includes('pattern = "' + host + '"'));
  const request = path => new Request('https://' + host + path);
  const env = {ASSETS: { fetch: () => new Response('site') }};
  const response = await worker.fetch(request('/?source=forge'), env);
  if (host === 'send2note.com') assert.equal(await response.text(), 'site');
  else {
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('Location'), 'https://send2note.com/?source=forge');
  }
  assert.equal((await worker.fetch(request('/api/beta'),env)).status, 405);
}
console.log('Send2Note branding, destinations and legacy domain redirects passed');
