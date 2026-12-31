// Run after replacing any video, including desktop cuts.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const page = new URL('../../site/index.html', import.meta.url);
const before = readFileSync(page, 'utf8');
const videos = {};
const after = before.replace(/'(assets\/vid\/[\w/.-]+\.mp4)(?:\?v=[a-f0-9]+)?'/g, (_, path) => {
  const bytes = readFileSync(new URL(path, page));
  const hash = createHash('sha256').update(bytes).digest('hex');
  videos['/' + path] = { size: bytes.length, version: hash.slice(0, 16) };
  return "'" + path + '?v=' + hash.slice(0, 16) + "'";
});
if (before !== after) writeFileSync(page, after);
writeFileSync(new URL('videos.json', import.meta.url), JSON.stringify(videos, null, 2) + '\n');
