// Developer-only report. Kept outside public/ and the deployed Worker.
import {createServer} from 'node:http';
import {production,local,reportSource} from './beta-source.mjs';

const live = process.argv[2] === '--production';
const port = !live && process.env.BETA_PREVIEW === '1' ? 8801 : 8798;
const source = live ? 'Production D1' : 'Local test data';
const report = live ? reportSource(production) : reportSource(await local(process.argv[2]),0);
const labels = {direct:'Direct / other',forge:'Forge Vault',hero:'Hero',header:'Navigation',research:'Research',map:'Mind map',groups:'Groups',footer:'Footer'};
function render(days,{summary,rows,start,today,registrations}) {
  const count = (event,entry) => rows.reduce((n,row) =>
    n + (row.event === event && (!entry || entry === row.entry) ? row.n : 0), 0);
  const percent = (n,d) => d ? (100*n/d).toFixed(1)+'%' : '—';
  const stages = [['page','Page loads'],['view','Form views'],['start','Form starts'],['new','Tracked signups']];
  const demos = [['video','send2note video'],['save','First save'],['forge_video','Forge Vault video'],['forge_tour','Forge Vault tour']];
  const activationDays = rows.filter(row=>row.event==='activated' && row.entry==='app').length;
  const peak = Math.max(1,...stages.map(([event]) => count(event)));
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${live?'<meta http-equiv="refresh" content="300;url=/?days='+days+'">':''}
<title>send2note · ${source} · Beta registration</title>
<style>
*{box-sizing:border-box}body{background:#14191c;color:#f7f3e9;font:16px/1.55 system-ui;margin:0}
main{width:min(92%,980px);margin:5vh auto}nav,header{display:flex;align-items:center;flex-wrap:wrap;gap:14px;justify-content:space-between}
a,small,b{color:#80dfcb}a{padding:7px;text-decoration:none}a[aria-current=true]{border-bottom:2px solid}
small{letter-spacing:.12em;text-transform:uppercase;font-weight:600;font-size:12px}
h1,h2,strong{font:normal clamp(30px,5vw,52px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:12px 0}
h2{font-size:26px}section{background:#20262a;padding:clamp(15px,3vw,28px);border:1px solid #344043;border-radius:18px;margin:20px 0}
.grid{display:grid;grid-template-columns:2fr 1fr;gap:32px;align-items:center}
.row{display:grid;grid-template-columns:minmax(115px,auto) 1fr auto;align-items:center;margin:14px 0;gap:8px}
.row b{text-align:right}i{height:12px;background:#14191c;border-radius:6px}i span{display:block;background:#74d9c8;height:100%;border-radius:inherit}
strong{color:#80dfcb;display:block}p{color:#bcc9ca;font-size:14px;margin:10px 0}
table{width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums}th,td{padding:10px 6px;border-bottom:1px solid #344043}th:first-child{text-align:left}thead{color:#b2bfc0;font-size:14px}
.totals{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.totals strong{margin:6px 0}.totals div{color:#c9d8d7;font-size:14px}.totals div:first-child{color:#fff}.status{color:#a5bdb9}
@media(max-width:640px){.totals{gap:10px}.totals div{font-size:12px}.totals small{font-size:10px;letter-spacing:.04em}.grid{grid-template-columns:1fr;gap:6px}table{font-size:13px}th,td{padding:8px 3px}thead{font-size:12px}}
</style><main><header><small>send2note · ${source}</small><nav aria-label="Reporting period">${[1,7,30].map(n=>`<a href="?days=${n}" aria-current="${days===n}">${n===1?'Today':n+' days'}</a>`).join('')}</nav></header>
<h1>Beta registration</h1>
<p class="status">Updated ${summary.utc} UTC${live?' · Refreshes every 5 minutes':''} · <a href="?days=${days}&amp;refresh=1">Refresh ↻</a></p>
<section class="totals" aria-label="Registration totals">
<div><small>New signups</small><strong>${registrations}</strong>${days===1?'Today':'Last '+days+' days'} · UTC</div>
<div><small>Registered</small><strong>${summary.registered}</strong>All time</div>
<div><small>Awaiting invite</small><strong>${summary.waiting}</strong>Current waitlist</div>
</section>
<h2>Tracked conversions</h2>
<p>${start===today?today:start+' to '+today} UTC · Signups include everyone. Conversion rates use only tracked events.</p>
<section class="grid"><div>${stages.map(([event,label])=>`<div class="row">${label}<i><span style="width:${100*count(event)/peak}%"></span></i><b>${count(event)}</b></div>`).join('')}</div>
<div><small>Form conversion</small><strong>${percent(count('new'),count('view'))}</strong><p>${count('view')?'Tracked new signups divided by form views. Repeat requests are excluded.':'No tracked form views in this period.'}</p></div></section>
<section><h2>Demo engagement</h2>
<table><thead><tr><th>Demo</th><th>Starts</th><th>Ends</th><th>End rate</th><th>New</th></tr></thead><tbody>
${demos.map(([key,label])=>{
  const starts = count('demo_start',key), ends = count('demo_end',key);
  return `<tr><th>${label}</th><td>${starts}</td><td>${ends}</td><td>${percent(ends,starts)}</td><td><b>${count('assisted',key)}</b></td></tr>`;
}).join('')}</tbody></table>
<p>Each demo counts once per page load. Ends count reaching the end of a video, saving the sample review or reaching step 7 of the tour.</p>
<p>New counts signups credited to the last demo started before filling out the form. Forge Vault links carry that credit across sites. These signups are already included in tracked conversions.</p>
</section>
<section><h2>Invitation follow-through</h2>
<div class="grid"><div>Invited to date <b>${summary.registered-summary.waiting}</b></div>
<div>First sign-ins <b>${activationDays ? count('activated','app') : 'Unavailable'}</b></div></div>
<p>${activationDays ? 'Verified by the app for '+activationDays+' of '+days+' days in this period.' : 'No activation report from the app for this period. Only a confirmed first sign-in by an invited member counts.'}</p></section>
<section><h2>Tracked activity by entry point</h2>
<table><thead><tr><th>Entry</th><th>Clicks</th><th>Views</th><th>Starts</th><th>New</th></tr></thead><tbody>
${Object.entries(labels).map(([key,label])=>`<tr><th>${label}</th>${['click','view','start','new'].map(ev=>`<td>${['direct','forge'].includes(key)&&ev==='click'?'—':count(ev,key)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p>Clicks count the first access link used per page. Starts and outcomes use the last link before typing, or the referring site for direct arrivals.</p></section>
<section><h2>Other tracked outcomes</h2>
${[['repeat','Repeat requests'],['invalid','Email corrections needed'],['rejected','Invalid submissions'],['limited','Rate limited'],['unavailable','Registration errors'],['network_error','Unconfirmed responses'],['demo','Demo clicks after registration']].map(([event,label])=>`<p>${label} &nbsp; <b>${count(event)}</b></p>`).join('')}
</section><p>These are aggregate events, not unique visitors. Counts can differ across stages due to retries, navigation, privacy preferences or blocked requests.</p></main></html>`;
}

createServer(async (req,res) => {
  if (req.headers.host !== '127.0.0.1:'+port || req.method !== 'GET') return res.writeHead(403).end();
  if (!req.url.startsWith('/') || (req.headers['sec-fetch-site'] === 'cross-site' && req.headers['sec-fetch-mode'] !== 'navigate')) return res.writeHead(403).end();
  const url = new URL('http://127.0.0.1:'+port+req.url);
  if (url.pathname !== '/') return res.writeHead(404).end();
  const requested = Number(url.searchParams.get('days'));
  const days = [1,7,30].includes(requested) ? requested : 7;
  const headers = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
    'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"};
  try {
    const data = await report(days,url.searchParams.get('refresh')==='1');
    res.writeHead(200,headers).end(render(days,data));
  } catch {
    // Never forward Wrangler output, which may contain local paths or auth details.
    res.writeHead(503,headers).end(`<!doctype html><meta charset="utf-8">
      <meta http-equiv="refresh" content="60;url=/?days=${days}&amp;refresh=1">
      <title>Report unavailable</title><h1>${source} report unavailable</h1>
      <p>Check ${live?'your network and Wrangler D1 access':'the local database'}. Retrying in one minute.</p>
      <a href="?days=${days}&amp;refresh=1">Retry now</a>`);
  }
}).listen(port,'127.0.0.1',()=>console.log(source+' report http://127.0.0.1:'+port+'/'));
