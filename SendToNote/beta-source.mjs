// Local process only. No browser input or personal registration data crosses this boundary.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {readdirSync} from 'node:fs';
import {join} from 'node:path';

const run = promisify(execFile);
const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js',import.meta.url));
const totals = `SELECT datetime('now') AS utc, COUNT(*) AS registered,
  COUNT(*) FILTER (WHERE invited_at IS NULL) AS waiting,
  COUNT(*) FILTER (WHERE requested_at >= date('now')) AS today,
  COUNT(*) FILTER (WHERE requested_at >= date('now','-6 days')) AS week,
  COUNT(*) FILTER (WHERE requested_at >= date('now','-29 days')) AS month
  FROM beta_requests`;
const events = `SELECT day, event, entry, total AS n FROM beta_counts
  WHERE day BETWEEN date('now','-29 days') AND date('now')`;

export async function production() {
  const {stdout} = await run(process.execPath, [wrangler,'d1','execute','BETA','--remote',
    '--json','--command',totals+'; '+events+';'], {
    cwd:fileURLToPath(new URL('.',import.meta.url)), timeout:25000, maxBuffer:2*1024*1024
  });
  const result = JSON.parse(stdout);
  if (result.length !== 2 || !result.every(x=>x.success && Array.isArray(x.results))) {
    throw Error('Incomplete production response');
  }
  return {summary:result[0].results[0],rows:result[1].results};
}

export async function local(directory) {
  const {DatabaseSync} = await import('node:sqlite');
  const dir = join(directory || '.wrangler/state','v3/d1/miniflare-D1DatabaseObject');
  const files = readdirSync(dir).filter(f => f.endsWith('.sqlite') && f !== 'metadata.sqlite');
  if (files.length !== 1) throw Error('Use a local Wrangler state directory containing just the beta database.');
  const db = new DatabaseSync(join(dir,files[0]), {readOnly:true});
  const summary = db.prepare(totals);
  const rows = db.prepare(events);
  return () => ({summary:summary.get(), rows:rows.all()});
}

export function reportSource(read, cacheMs = 60000) {
  let pending, last, timestamp;
  return async (days,refresh=false) => {
    const now = Date.now();
    if (!last || refresh || now-timestamp >= cacheMs ||
        new Date(now).toISOString().slice(0,10) !== last.summary.utc.slice(0,10)) {
      pending ??= Promise.resolve().then(read).then(data => {
        const {summary,rows} = data;
        if (!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(summary.utc) ||
            !['registered','waiting','today','week','month'].every(key=>Number.isSafeInteger(summary[key])) ||
            !rows.every(row=>Number.isSafeInteger(row.n))) throw Error('Invalid report data');
        last = data;
        timestamp = Date.now();
      }).finally(()=>{pending=null});
      await pending;
    }
    const {summary,rows} = last;
    const today = summary.utc.slice(0,10);
    const start = new Date(Date.parse(today)-(days-1)*86400000).toISOString().slice(0,10);
    return {summary, start, today, registrations:summary[({1:'today',7:'week',30:'month'})[days]],
      rows:rows.filter(row=>row.day>=start && row.day<=today)};
  };
}
