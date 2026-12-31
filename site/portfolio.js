// Self-contained fictional examples. Both layouts share one in-memory log.
(() => {
  const screens = [...document.querySelectorAll('.bp')];
  const icons = {
    home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
    schedule: 'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 15l3 3 5-5',
    labs: 'M9 3h6M10 3v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8',
    insights: 'M2 12h5l3-9 4 18 3-9h5',
    arrow: 'M5 12h14m-6-6 6 6-6 6'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
  const pages = {home:'Home', schedule:'Schedule', labs:'Labs', insights:'Insights'};
  const protocols = [
    {name:'Vitamin D', time:'8:00 AM', start:'Mar 14', initial:'Taken'},
    {name:'Omega-3', time:'12:00 PM', start:'Apr 14', initial:''}
  ];
  const dates = ['Jan 14','Feb 14','Mar 14','Apr 14','May 14','Jun 14'];
  const markers = [
    {name:'Vitamin D', unit:'ng/mL', values:[27,31,29,34,35,39]},
    {name:'HDL', unit:'mg/dL', values:[54,51,55,58,56,57]}
  ];
  const insights = [
    ['Working','More steps on workout days','8,420','5,180','steps','18 workout days compared with 14 rest days.'],
    ['Watch','Less sleep after late workouts','6.4','7.3','hours','10 evenings with a late workout compared with 16 other evenings.'],
    ['Early','More sleep after morning walks','7.6','7.1','hours','Only 4 mornings with a walk and 4 without. More days would help.'],
    ['No clear link','Resting heart rate and stretching','62','62','bpm','The average was the same on 12 stretching days and 15 other days.']
  ];
  const log = [];
  const state = new Map();
  const brand = '<span class="bp-brand">Bio<span>Print</span></span>';
  const btn = (action,label,attrs='') => `<button type="button" data-do="${action}" ${attrs}>${label}</button>`;
  const toggle = (action,label,selected) => btn(action,label,`aria-pressed="${selected}"`);
  const current = marker => marker.values.at(-1);
  const row = (p,i) => `<div class="bp-row"><div><strong>${p.name}</strong><small>${p.time} · Daily</small></div>
    <div class="bp-actions">${['Taken','Skip'].map(v=>toggle('log:'+i+':'+v,v,log[i]===v)).join('')}</div></div>`;
  function home() {
    return `<h3>Good morning, Alex</h3><p>June 14 · ${log.filter(v=>v==='Taken').length} of 2 doses logged today</p>
      <div class="bp-grid"><section class="panel"><h4>Today’s doses ${btn('page:schedule','Schedule '+icon('arrow'))}</h4>
      ${protocols.map(row).join('')}</section>
      <section><h4>Key markers</h4><div class="bp-pair">${markers.map((m,i)=>btn('marker:'+i,
        `<span>${m.name}</span><b>${current(m)} <small>${m.unit}</small></b>${chart(m,true)}<small>↑ ${current(m)-m.values.at(-2)} since May</small>`, 'class="panel marker"')).join('')}</div></section></div>
      <section class="panel"><h4>Signals ${btn('page:insights','See all insights '+icon('arrow'))}</h4>
      <div class="bp-kicker">Patterns</div>
      ${insights.slice(0,2).map(([label,title],i)=>btn('signal:'+i,`<span class="dot c${i}"></span>${title}${icon('arrow')}`,'class="signal"')).join('')}</section>`;
  }
  function schedule() {
    return `<h3>Schedule</h3><p>June 14 · Daily log</p><h4>Active Protocols <span>2</span></h4>
      <div class="bp-grid">${protocols.map((p,i)=>`<section class="panel">
        <div class="bp-kicker">Daily · Started ${p.start}</div>${row(p,i)}
        <p>Past 7 days</p><div class="week">${['M','T','W','T','F','S','S'].map((day,j)=>{
          const status = j===6 ? log[i] : j===i+2 ? 'Skip' : 'Taken';
          return `<span>${day}<b class="${status}">${status==='Taken'?'✓':status?'–':'·'}</b></span>`;
        }).join('')}</div>
        <small>${5+Number(log[i]==='Taken')} of 7 taken · Today ${log[i]==='Skip'?'skipped':log[i]?'logged':'pending'}</small></section>`).join('')}</div>
      ${btn('page:labs','View protocol timeline '+icon('arrow'),'class="bp-link"')}`;
  }
  function chart(m,mini=false,overlay=false,draw=2) {
    const points=m.values.map((v,i)=>[8+56*i,92-76*(v-Math.min(...m.values))/(Math.max(...m.values)-Math.min(...m.values))]);
    const line=points.map(pair=>pair.join(',')).join(' ');
    return `<div class="graph"><svg class="plot" viewBox="0 0 296 110" preserveAspectRatio="none" aria-hidden="true">
      ${mini?'':'<path d="M8 16H288 M8 54H288 M8 92H288" stroke="#33435c" stroke-dasharray="3 4"/>'}
      ${overlay?'<path fill="#fb923c19" d="M120 0h168v108H120z"/><path stroke="#fb923c" stroke-dasharray="4 3" d="M120 0V108"/>':''}
      <polygon points="8,110 ${line} 288,110" fill="#38bdf81a"/>
      <polyline points="${line}" stroke="#38bdf8" fill="none" stroke-width="${mini?5:2.5}" stroke-linejoin="round" pathLength="1"/>
    </svg>
    ${overlay?'<span class="start-label">Mar 14</span>':''}
    ${mini?'':points.map(([x,y],i)=>{
      const style = `left:${100*x/296}%;top:${100*y/110}%`;
      if(i===points.length-1) return `<span class="point" style="${style}"></span>`;
      const label = `Compare ${dates[i]}, ${m.values[i]} ${m.unit}, with June`;
      return btn('point:'+i,'',`style="${style}" class="point" aria-label="${label}" title="${label}" aria-pressed="${draw===i}"`);
    }).join('')}</div>`;
  }
  function labs(s) {
    const m=markers[s.marker], prev=m.values[s.draw], change=current(m)-prev;
    return `<h3>Labs</h3><p>Markers vs. protocol timeline</p>
      <div class="bp-chips">${markers.map((item,i)=>toggle('marker:'+i,item.name,s.marker===i)).join('')}</div>
      <section class="panel"><h4>${m.name}<span>${current(m)} ${m.unit}</span></h4>
      <label class="overlay"><input type="checkbox" data-do="overlay" ${s.overlay?'checked':''}> Vitamin D protocol · Mar 14 onward</label>
      ${chart(m,false,s.overlay,s.draw)}<div class="dates">${dates.map(d=>'<span>'+d.slice(0,3)+'</span>').join('')}</div>
      <div class="fv-sr-only">${dates.map((date,i)=>date+' '+m.values[i]+' '+m.unit).join(', ')}</div></section>
      <section class="panel"><h4>Compare draws <span>${change>0?'+':''}${change} ${m.unit}</span></h4>
      <div class="bp-row"><label>From <select data-do="draw">${dates.slice(0,-1).map((d,i)=>`<option value="${i}" ${s.draw===i?'selected':''}>${d}</option>`).join('')}</select></label>
      <strong>${prev} → ${current(m)}</strong><span>Jun 14</span></div></section>`;
  }
  function patterns(s) {
    return `<h3>Insights</h3><p>Patterns show associations. Other factors may explain them.</p>
      <div class="bp-chips">${['All',...insights.map(a=>a[0])].map((name,i)=>toggle('filter:'+(i-1),name,s.filter===i-1)).join('')}</div>
      <div class="bp-grid">${insights.map(([label,title,a,b,unit,detail],i)=>s.filter!==-1&&s.filter!==i?'':`
        <section class="panel"><div class="bp-kicker c${i}">${label}</div><h4>${title}</h4>
        <strong>${a} vs. ${b} ${unit}</strong><p>${detail}</p></section>`).join('')}</div>`;
  }
  const renderers={home,schedule,labs,insights:patterns};
  function render(root,focusKey) {
    const s=state.get(root);
    const nav=Object.entries(pages).map(([key,name])=>btn('page:'+key,icon(key)+name,key===s.page?'aria-current="page"':'')).join('');
    const oldScroll=root.querySelector('.bp-main')?.scrollTop || 0;
    const previous=root.dataset.page;
    root.dataset.page=s.page;
    root.innerHTML=`<div class="bp-header">${brand}<span>Demo</span><b>AJ</b></div>
      <nav aria-label="Demo screens">${nav}</nav>
      <div class="bp-main" tabindex="0" aria-label="${pages[s.page]} preview">${renderers[s.page](s)}</div>`;
    const main=root.querySelector('.bp-main');
    if(previous===s.page) main.scrollTop=oldScroll;
    if(focusKey) {
      const target=root.querySelector('[data-do="'+focusKey+'"]');
      (target || main).focus({preventScroll:true});
      if(previous!==s.page) main.scrollTop=0;
    }
  }
  function act(e) {
    const el=e.target.closest('[data-do]');
    if(!el || (e.type==='click')!==(el.tagName==='BUTTON')) return;
    const root=e.currentTarget, s=state.get(root);
    const [action,key,value]=el.dataset.do.split(':');
    switch(action) {
      case 'page': s.page=key; if(key==='insights') s.filter=-1; break;
      case 'marker': s.page='labs'; s.marker=Number(key); break;
      case 'signal': s.page='insights'; s.filter=Number(key); break;
      case 'filter': s.filter=Number(key); break;
      case 'point': s.draw=Number(key); break;
      case 'draw': s.draw=Number(el.value); break;
      case 'overlay': s.overlay=el.checked; break;
      case 'log':
        log[key]=log[key]===value?'':value;
        screens.filter(other=>other!==root).forEach(other=>render(other));
        break;
    }
    render(root,el.dataset.do);
  }
  function reset() {
    log.splice(0,log.length,...protocols.map(p=>p.initial));
    screens.forEach(root=>{
      delete root.dataset.page;
      state.set(root,{page:root.classList.contains('phone')?'home':'labs',marker:0,draw:2,overlay:true,filter:-1});
      render(root);
    });
  }
  screens.forEach(root=>{root.addEventListener('click',act);root.addEventListener('change',act)});
  document.getElementById('reset-demo').addEventListener('click',reset);
  reset();
})();
