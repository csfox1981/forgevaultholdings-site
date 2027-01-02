// Synthetic database only. No Cloudflare authentication or network required.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync, mkdirSync, readFileSync, readdirSync, unlinkSync, rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {local, reportSource} from './beta-source.mjs';

const root = mkdtempSync(join(tmpdir(),'beta-report-'));
const dir = join(root,'v3/d1/miniflare-D1DatabaseObject');
mkdirSync(dir,{recursive:true});
const path = join(dir,'fixture.sqlite');
const db = new DatabaseSync(path);
const migrations = new URL('migrations/',import.meta.url);
for (const file of readdirSync(migrations).filter(f=>f.endsWith('.sql')).sort()) {
  db.exec(readFileSync(new URL(file,migrations),'utf8'));
}
for (const days of [0,6,7,29,30]) {
  const offset = '-'+days+' days';
  db.prepare("INSERT INTO beta_requests(email,requested_at) VALUES (?,datetime('now',?))")
    .run(days+'@example.invalid',offset);
  db.prepare("INSERT INTO beta_counts VALUES(date('now',?),'view','hero',2)").run(offset);
}
db.exec("UPDATE beta_requests SET invited_at=CURRENT_TIMESTAMP WHERE email='30@example.invalid'");
db.close();
const read = await local(root);
let calls = 0, fail = false;
const report = reportSource(async () => {
  calls++;
  if (fail) throw Error('Offline');
  return read();
});
const periods = await Promise.all([1,7,30].map(days=>report(days)));
assert.equal(calls,1);
assert.deepEqual(periods.map(data=>data.registrations),[1,2,4]);
assert.deepEqual(periods.map(data=>data.rows.reduce((n,row)=>n+row.n,0)),[2,4,8]);
assert.equal(periods[0].summary.registered,5);
assert.equal(periods[0].summary.waiting,4);
assert(!JSON.stringify(periods).includes('example.invalid'));
fail=true;
await assert.rejects(report(7,true),/Offline/);
fail=false;
await report(7,true);
assert.equal(calls,3);
unlinkSync(path);
for (const folder of [dir,join(root,'v3/d1'),join(root,'v3'),root]) rmdirSync(folder);
console.log('Report UTC windows, totals, cache, retry and aggregate-only output passed');
