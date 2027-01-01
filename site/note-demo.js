import {mapHTML, mountMap} from './note-map.js';
// Fictional sources only. No account, remote search, storage or model calls.
const items = [
  ['YouTube','Technology','Aero 14 laptop review • A full day unplugged','The Aero lasted 16 hours and 22 minutes in our video playback test.','8:42','Battery life testing','We set the display to 200 nits and played the same film on a loop.'],
  ['YouTube','Cooking','Cast iron pizza at home','A preheated 12-inch cast iron skillet gives the dough a crisp base.','3:42','Choosing a pan','The dough goes straight into the hot skillet.'],
  ['Articles','Travel','Kyoto before breakfast','Start at the bamboo grove by 7 am for a quieter walk.','Part 2','The morning route','Follow the riverside path back to the station.'],
  ['YouTube','Technology','Field 13 • Travel laptop test','The Field finished the same video loop in 12 hours and 48 minutes.','5:18','Battery benchmark','At 200 nits the display stayed readable indoors.'],
  ['PDFs','Home','A workbench for small spaces','The folding worktop measures 120 by 60 cm.','p. 4','Cut list','A second sheet forms the shelf below.'],
  ['Notes','Technology','Laptop buying checklist','Look for 14 hours of playback and a lightweight charger.','Line 1','My priorities','Compare battery results at the same brightness.'],
  ['Audio','Travel','Weekend packing memo','Pack a compact charger and a rail pass.','0:24','Packing light','Leave room for a small notebook.'],
  ['Videos','Home','Workshop lighting','Two adjustable lamps keep shadows off the worktop.','1:12','Work lights','Place one on either side of the bench.']
].map(([type,topic,title,summary,time,chapter,context],id)=>({type,topic,title,summary,time,chapter,context,id}));

const topics = [...new Set(items.map(i=>i.topic))];
const chats = [
  {label:'Video', title:'Aero 14 · Video review', ids:[0], turns:[
    ['How long did the Aero last?', 'The battery lasted 16 hours and 22 minutes playing a film on repeat. The reviewer shows the result at 8:42.',[0]],
    ['How bright was the screen?', 'The display was set to 200 nits for the whole test.',[0]],
    ['What was playing?', 'One film on a loop, with the laptop unplugged. This measures playback time rather than a mixed workday.',[0]]
  ]},
  {label:'PDF',title:'Folding workbench · Plans',ids:[4],turns:[
    ['How big is the worktop?', 'The drawing on page 4 shows a 120 × 60 cm top.',[4]],
    ['Will it fit a 140 cm gap?', 'Yes. Center the 120 cm worktop and you’ll have 10 cm on each side.',[4]],
    ['What is the second sheet for?', 'The cut list sets it aside for a shelf underneath the worktop.',[4]]
  ]},
  {label:'Article', title:'Kyoto before breakfast',ids:[2],turns:[
    ['When should I visit the bamboo grove?', 'The guide suggests arriving by 7 am for a quieter walk.',[2]],
    ['How do I get back?', 'The morning route follows the riverside path back to the station.',[2]],
    ['Where is that in the article?', 'Look in the second section, “The morning route.”',[2]]
  ]},
  {label:'Library',title:'Across your saved sources',ids:[0,3,5],turns:[
    ['Which laptop had the best battery life?', 'The Aero 14 ran for 16h 22m. The Field 13 managed 12h 48m in the same test. That gives the Aero an extra 3h 34m.',[0,3]],
    ['Which meets my checklist?', 'Only the Aero clears your 14-hour target. It has 2h 22m to spare. The Field falls short by 1h 12m.',[5,0,3]],
    ['Were the tests comparable?', 'Both displays were set to 200 nits and both laptops played the same film on repeat.',[0,3]]
  ]}
];
const chapters=[
  ['0:45','Test setup','Both laptops start fully charged with the screen set to 200 nits.'],
  ['1:36','Playback method','Both laptops played the same film on repeat from local storage.'],
  ['8:42','Battery life testing',items[0].summary],
  ['10:55','Travel charger','The compact 65-watt adapter works with the laptop and phone.'],
  ['12:40','Buying decision','Only the Aero clears the 14-hour playback target.']
];
const citations = {3:'▶ Field 13 · 5:18',5:'Buying checklist',4:'Workbench · p. 4',2:'Kyoto · Part 2'};
const steps = [
  ['Take a guided tour','Save a YouTube video, skim the summary, explore the map and ask a question.','Start tour'],
  ['Save a YouTube video','We’ve filled in a sample link. Save the Aero 14 review to your demo library.',''],
  ['Read the summary','Scan the key points or select a chapter to check the review.','Open mind map'],
  ['Explore the summary','Find “battery” on the map. Tap a timestamp to read the matching excerpt.','Ask about this video'],
  ['Ask about the video','Choose a question below. Each answer cites the moment it came from.','Ask the library'],
  ['Compare your saves','Compare the reviews with your checklist. In Send2Note, you can save this answer and its sources as a finding.','Finish']
];
const button = (action,label,cls='') => `<button type="button" data-act="${action}" class="${cls}">${label}</button>`;
const selected = (action,label,on) => `<button type="button" data-act="${action}" aria-pressed="${on}">${label}</button>`;
const palette=['#234170','#a34d29','#356e60','#542d76','#815735','#374354','#295277','#91612d','#326071'];
function cover(i) {
  const laptop = `<rect x="87" y="33" width="146" height="91" rx="6" fill="#10151f" stroke="#ccd9ee" stroke-width="3"/><path d="M93 110Q150 10 227 63V117H93Z" fill="url(#glow${i.id})"/><path d="M87 125H233L262 147H58Z" fill="#cad0dc"/><path d="M58 147H262L254 152H66Z" fill="#727987"/>`;
  const art = [laptop,
    '<circle cx="160" cy="90" r="76" fill="#232020"/><circle cx="160" cy="90" r="65" fill="#ed993b"/><circle cx="160" cy="90" r="55" fill="#ffda8b"/>'+[0,1,2,3,4,5].map(n=>`<circle transform="rotate(${n*60} 160 90)" cx="160" cy="54" r="12" fill="#c64023"/>`).join(''),
    '<circle cx="210" cy="66" r="37" fill="#ffcd84"/><path fill="#789786" d="M0 110L102 16L230 130H0"/><path fill="#214844" d="M0 165L208 87L320 117V180H0"/><path stroke="#d46238" stroke-width="9" d="M124 145V60M193 145V60M101 60H216M112 79H205"/>',
    laptop, '<path stroke="#ffe1b4" stroke-width="10" d="M60 67H260M80 70V146M240 70V146M80 119H240"/>'];
  return `<svg class="sn-art" aria-hidden="true" viewBox="0 0 320 180"><defs><linearGradient id="glow${i.id}" x2="1" y2="1"><stop stop-color="#8deddd"/><stop offset="1" stop-color="${palette[i.id]}"/></linearGradient></defs><rect width="320" height="180" fill="url(#glow${i.id})"/>${art[i.id]||`<text x="160" y="104" text-anchor="middle" fill="white" font-size="44">${['Notes','ılıııılıı','◉','USB-C'][i.id-5]}</text>`}</svg>`;
}

export function mount(betaURL){
  const root=document.querySelector('#note-app');
  if(root.dataset.ready) return;
  const style=document.createElement('link');
  style.rel='stylesheet';
  style.href='note-demo.css?v=11';
  document.head.append(style);
  root.innerHTML=`<div class="tour" id="sn-guide"></div><div class="sn" tabindex="-1" aria-label="Fictional Send2Note library" role="region"></div>`;
  const guide=root.firstElementChild, app=root.lastElementChild;
  let saved,step,view,type,tag,query,list,source,origin,chapter,scope,history,disposeMap;
  function reset(){
    saved=false;
    step=0; type='All'; tag=query=''; list=false;
    scope=0; history=chats.map(()=>[]);
    view='Library'; render();
  }
  function tour(n){
    step=n;
    if(n===1){
      saved=false;
      history=chats.map(()=>[]);
      view='Save';
    }
    if(n===2){
      saved=true;
      view='Library';
      openSource(0,false);
    }
    if(n===3) view='Map';
    if(n===4 || n===5){
      view='Chat';
      scope=n===4?0:3;
      if(n===5 && !history[scope].length) history[scope].push(0);
    }
    if(!n) view='Library';
    render();
  }
  function resetLibrary(){
    type='All';tag=query='';view='Library';render();
  }
  function guideBar(){
    const [title,instruction,next]=view==='Source' && step>=4
      ? ['Check the citation','Review the excerpt, then return to your conversation.','Back to Research']
      : steps[step];
    guide.innerHTML=`<div class="tour__copy" aria-live="polite"><strong>${step?step+' / 5 · ':''}${title}</strong><p>${instruction}</p></div>
      <div class="tour__controls">${step?button('exit','Exit tour'):''}${step>1?button('back','Back'):''}
      ${step===5?`<a href="${betaURL}">Request beta access</a>`:''}
      ${next?button('next',next+' →','sn-primary'):''}</div>`;
  }
  const libraryItems=()=>saved?items:items.slice(1);
  function saveVideo(){
    return `<div class="sn-page sn-save">
      <small>Sample YouTube link</small>
      <div class="sn-prompt">
        <input aria-label="Sample YouTube link" readonly value="https://youtu.be/Aero14Demo1">
        ${button('save','Save video','sn-primary')}
      </div>
      <div class="sn-link-preview">${cover(items[0])}
        <div><small>YouTube · 14 min</small><h4>${items[0].title}</h4>
        <p>Two laptops, one film and a long flight. Which battery goes the distance?</p></div>
      </div>
      <p>Only this fictional link is used. Nothing is sent to YouTube or saved to your account.</p>
    </div>`;
  }
  function results(){
    const rows=libraryItems().filter(i=>(type==='All'||i.type===type)&&(!tag||i.topic===tag)&&
      Object.values(i).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
    return `<div class="sn-row"><h4>Library</h4><small aria-live="polite">${rows.length} item${rows.length===1?'':'s'}</small>
      <div class="sn-switch">${selected('grid','Grid',!list)}${selected('list','List',list)}</div></div>
      <div class="sn-cards ${list?'sn-list':''}">${rows.map(i=>button('item:'+i.id,`${cover(i)}<span><small>${i.type} · #${i.topic.toLowerCase()}</small><b>${i.title}</b>${i.summary}</span>`)).join('')||button('clear','No matches. Clear filters →')}</div>`;
  }
  function library(){
    return `<div class="sn-library"><aside><small>Show</small><div>${['All',...new Set(items.map(i=>i.type))].map((t,k)=>selected('type:'+t, ['☰','▻','≡','▤','✎','♩','▹'][k]+'　'+t,type===t)).join('')}</div>
      <small>Tags</small><div>${topics.map(t=>selected('tag:'+t,'# '+t+'　'+libraryItems().filter(i=>i.topic===t).length,tag===t)).join('')}</div></aside>
      <div class="sn-content"><div class="sn-prompt">${saved?'✓　Aero 14 saved '+button('item:0','View summary'):'＋　Aero 14 · YouTube '+button('begin','Try saving a link','sn-primary')}</div>
      <div id="sn-results">${results()}</div></div></div>`;
  }

  function citation(id,turn){
    if(id!==0) return button('cite:'+id,citations[id],'chat-ref');
    const index=scope===0?[2,0,1][turn]:turn===2?0:2;
    return button('cite:0:'+index,'▶ Aero 14 · '+chapters[index][0],'chat-ref');
  }
  function chat(){
    const {title,ids,turns}=chats[scope];
    const remaining=turns.map((_,i)=>i).filter(i=>!history[scope].includes(i));
    return `<div id="chat">
      <div class="chat-switch" role="group" aria-label="Research scope">
        ${chats.map((c,i)=>selected('scope:'+i,c.label,scope===i)).join('')}
      </div>
      <div class="chat-context"><span id="chat-covers">${ids.map(i=>cover(items[i])).join('')}</span>
        <strong>${title}</strong>${button('restart','Restart')}</div>
      <div id="chat-thread" role="log" aria-label="Sample conversation" tabindex="0">
        ${history[scope].length?'':`<p>What would you like to know about ${scope===3?'your library':'this '+chats[scope].label.toLowerCase()}?</p>`}
        ${history[scope].map(i=>{
          const [question,answer,refs]=turns[i];
          return `<p class="chat-user">${question}</p><div class="chat-reply"><small>Send2Note</small>
            <p>${answer}</p>${refs.map(id=>citation(id,i)).join('')}</div>`;
        }).join('')}
      </div>
      <div class="chat-options"><small>Prepared answers · ${!history[scope].length?'Choose a question':remaining.length?'Ask a follow-up':'Try another conversation'}</small>
        <div id="chat-questions">${remaining.length?remaining.map(i=>button('ask:'+i,turns[i][0]+' ↑')).join(''):
          button(scope===3?'scope:0':'scope:3',scope===3?'Ask the video →':'Compare the library →')}</div>
      </div>
    </div>`;
  }
  function summary(){
    const [time,,excerpt]=chapters[chapter===false?0:chapter];
    return `<div class="sn-page sn-summary">
      ${origin==='Chat'?button('return','← Research'):'<small>✓ Saved to library · YouTube</small>'}<h4>${items[0].title}</h4>
      <p class="sn-abstract"><strong>Summary</strong> Playing the same film at the same brightness, the Aero lasted 3h 34m longer than the Field. Only the Aero beat the 14-hour goal.</p>
      <div class="sn-detail">
        <div class="sn-preview">${cover(items[0])}
          <div aria-live="polite">Sample transcript · ${time}<br><b>${excerpt}</b></div>
        </div>
        <div><small>Key points</small><ul><li>Aero 14 · 16h 22m</li><li>Field 13 · 12h 48m</li></ul>

        <small>Chapters</small><div class="sn-chapters">${chapters.map(([t,label],i)=>selected('section:'+i,'▶ '+t+'　'+label,i===(chapter||0))).join('')}</div>
        ${step?'':button('Map','Open mind map →','sn-primary')}</div>
      </div>
    </div>`;
  }
  function detail(){
    if(source===0) return summary();
    const i=items[source], timed=i.time.includes(':');
    return `<div class="sn-page">${button('return','← '+origin)}<h4>${i.title}</h4>
      <div class="sn-detail"><div class="sn-preview ${chapter && timed?'sn-playing':''}">${cover(i)}
      <div aria-live="polite">${timed?'Simulated playback':'Sample passage'} · ${chapter?i.time:timed?'0:00':'Overview'}<br><b>${chapter?i.summary:i.context}</b></div></div>
      <div><small>Key points</small><p>${i.summary}</p><small>Summary</small><p>${i.context}</p>
      ${button('chapter',(timed?(chapter?'↻ Replay ':'▶ '):'')+i.time+'　'+i.chapter,'sn-primary')}
      <p>#${i.topic.toLowerCase()}</p></div></div></div>`;
  }
  function render(){
    disposeMap?.();
    disposeMap=null;
    guideBar();
    app.innerHTML=`<div class="sn-bar">${button('Library','Send2Note<i>.</i>','sn-brand')}
      ${view==='Library'?'<input type="search" aria-label="Search your library" placeholder="Search your library" maxlength="80" autocomplete="off">':''}
      <nav aria-label="Sample library">${(step?[]:['Library','Map','Chat']).map(t=>selected(t,t==='Chat'?'Research':t,t===view)).join('')}</nav></div>
      ${view==='Save'?saveVideo():view==='Library'?library():view==='Chat'?chat():view==='Map'?mapHTML:detail()}`;
    if(view==='Map') disposeMap=mountMap(app);
    const thread=app.querySelector('#chat-thread');
    if(thread) thread.scrollTop=thread.scrollHeight;
    const input=app.querySelector('.sn-bar input');
    if(input) input.value=query;
  }
  function openSource(id,cited){
    origin=view;source=id;chapter=cited;view='Source';
  }
  root.addEventListener('input',event=>{
    if(view!=='Library') return;
    query=event.target.value;
    app.querySelector('#sn-results').innerHTML=results();
  });
  root.addEventListener('click',event=>{
    const target=event.target.closest('[data-act]');
    if(!target)return;
    const [action,value,part]=target.dataset.act.split(':');
    const guiding=guide.contains(target);
    switch(action){
      case 'begin':tour(1);break;
      case 'save':tour(2);break;
      case 'next':
        if(view==='Source' && step>=4){view='Chat';render()}
        else tour((step+1)%steps.length);
        break;
      case 'back':tour(step-1);break;
      case 'exit':tour(0);break;
      case 'Library':step=0;resetLibrary();break;
      case 'clear':resetLibrary();break;
      default:
        switch(action){
          case 'Chat':view='Chat';break;
          case 'Map':view='Map';break;
          case 'scope':scope=Number(value);if(step)step=scope===3?5:4;break;
          case 'restart':history[scope]=[];break;
          case 'section':chapter=Number(value);break;
          case 'ask':history[scope].push(Number(value));break;
          case 'item':case 'cite':
            openSource(Number(value),action==='cite');
            if(part!==undefined) chapter=Number(part);

            break;
          case 'return':view=origin;break;
          case 'chapter':chapter=true;break;
          case 'type':type=value;break;
          case 'tag':tag=tag===value?'':value;break;
          case 'grid':case 'list':list=action==='list';break;
        }
        render();
    }
    const focus=action==='save'?guide.querySelector('[data-act="next"]'):step===1?app.querySelector('[data-act="save"]'):
      guiding?guide.querySelector('[data-act="next"]'):
      action==='ask'?app.querySelector('#chat-questions button'):
      [...app.querySelectorAll('[data-act]')].find(b=>b.dataset.act===target.dataset.act)||app;
    focus.focus({preventScroll:true});
    if(action==='section') app.querySelector('.sn-preview').scrollIntoView({block:'nearest'});
    else if(guiding || (step && ['begin','save','item','cite','Chat','Map','return','scope'].includes(action))) guide.scrollIntoView({block:'start'});
    else if(action==='ask') app.querySelector('#chat-thread').scrollIntoView({block:'nearest'});
    else if(['item','cite','return','Library','Chat','Map','chapter'].includes(action))app.scrollIntoView({block:'start'});
  });
  document.querySelector('#note-reset').addEventListener('click',reset);
  reset();
  root.dataset.ready='true';
}
