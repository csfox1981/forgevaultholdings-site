// Developer-only report. Kept outside public/ and the deployed Worker.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readdirSync} from 'node:fs';
import {join} from 'node:path';

const dir = join(process.argv[2] || '.wrangler/state','v3/d1/miniflare-D1DatabaseObject');
const files = readdirSync(dir).filter(f => f.endsWith('.sqlite') && f !== 'metadata.sqlite');
if (files.length !== 1) throw Error('Use a local Wrangler state directory containing just the beta database.');
const db = new DatabaseSync(join(dir,files[0]), {readOnly:true});
const query = db.prepare(`SELECT event, entry, SUM(total) AS n FROM beta_counts
  WHERE day >= date('now', ?) GROUP BY event,entry`);
const labels = {direct:'Direct / other',forge:'Forge Vault',hero:'Hero',header:'Navigation',research:'Research',map:'Mind map',groups:'Groups',footer:'Footer'};
function render(days) {
  const rows = query.all('-'+(days-1)+' days');
  const count = (event,entry) => rows.reduce((n,row) =>
    n + (row.event === event && (!entry || entry === row.entry) ? row.n : 0), 0);
  const percent = (n,d) => d ? (100*n/d).toFixed(1)+'%' : '—';
  const stages = [['page','Page loads'],['view','Form views'],['start','Form starts'],['new','New requests']];
  const peak = Math.max(1,...stages.map(([event]) => count(event)));
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>send2note · Beta registration</title>
<style>
*{box-sizing:border-box}body{background:#14191c;color:#f7f3e9;font:16px/1.55 system-ui;margin:0}
main{width:min(92%,980px);margin:5vh auto}nav,header{display:flex;align-items:center;flex-wrap:wrap;gap:14px;justify-content:space-between}
a,small,b{color:#80dfcb}a{padding:7px;text-decoration:none}a[aria-current=true]{border-bottom:2px solid}
small{letter-spacing:.12em;text-transform:uppercase;font-weight:600;font-size:12px}
h1,h2,strong{font:normal clamp(30px,5vw,52px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:12px 0}
h2{font-size:26px}section{background:#20262a;padding:clamp(15px,3vw,28px);border:1px solid #344043;border-radius:18px;margin:20px 0}
.grid{display:grid;grid-template-columns:2fr 1fr;gap:32px;align-items:center}
.row{display:grid;grid-template-columns:110px 1fr 44px;align-items:center;margin:14px 0;gap:8px}
.row b{text-align:right}i{height:12px;background:#14191c;border-radius:6px}i span{display:block;background:#74d9c8;height:100%;border-radius:inherit}
strong{color:#80dfcb;display:block}p{color:#bcc9ca;font-size:14px;margin:10px 0}
table{width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums}th,td{padding:10px 6px;border-bottom:1px solid #344043}th:first-child{text-align:left}thead{color:#b2bfc0;font-size:14px}
@media(max-width:640px){.grid{grid-template-columns:1fr;gap:6px}table{font-size:13px}th,td{padding:8px 3px}thead{font-size:12px}}
</style><main><header><small>send2note · Local test data</small><nav>${[1,7,30].map(n=>`<a href="?days=${n}" aria-current="${days===n}">${n===1?'Today':n+' days'}</a>`).join('')}</nav></header>
<h1>Beta registration</h1>
<p>UTC dates · Updated on page load · <a href="?days=${days}">Refresh ↻</a></p>
<section class="grid"><div>${stages.map(([event,label])=>`<div class="row">${label}<i><span style="width:${100*count(event)/peak}%"></span></i><b>${count(event)}</b></div>`).join('')}</div>
<div><small>New requests / views</small><strong>${percent(count('new'),count('view'))}</strong><p>New requests divided by form views. Repeat submissions are excluded.</p></div></section>
<section><h2>Where requests started</h2>
<table><thead><tr><th>Entry</th><th>Clicks</th><th>Views</th><th>Starts</th><th>New</th></tr></thead><tbody>
${Object.entries(labels).map(([key,label])=>`<tr><th>${label}</th>${['click','view','start','new'].map(ev=>`<td>${['direct','forge'].includes(key)&&ev==='click'?'—':count(ev,key)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p>Clicks count the first access link used per page. Starts and outcomes use the last link before typing, or the referring site for direct arrivals.</p></section>
<section><h2>Other outcomes</h2>
${[['repeat','Repeat requests'],['invalid','Email corrections needed'],['rejected','Invalid submissions'],['limited','Rate limited'],['unavailable','Registration errors'],['network_error','Unconfirmed responses'],['demo','Demo clicks after registration']].map(([event,label])=>`<p>${label} &nbsp; <b>${count(event)}</b></p>`).join('')}
</section><p>These are aggregate events, not unique visitors. Counts can differ across stages due to retries, navigation, privacy preferences or blocked requests.</p></main></html>`;
}

createServer((req,res) => {
  if (req.headers.host !== '127.0.0.1:8798' || req.method !== 'GET') return res.writeHead(403).end();
  const url = new URL(req.url,'http://127.0.0.1:8798');
  if (url.pathname !== '/') return res.writeHead(404).end();
  const days = Number(url.searchParams.get('days'));
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'"});
  res.end(render([1,7,30].includes(days) ? days : 7));
}).listen(8798,'127.0.0.1',()=>console.log('Local report http://127.0.0.1:8798/'));
