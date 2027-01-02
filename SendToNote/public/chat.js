// Fictional laptop comparison and separate workshop sources.
(() => {
  const sources = {
    aero: {label:'Aero 14 · 8:42',cover:'laptop-reviews.webp',excerpt:'With the screen set to 200 nits, we ran the same film on a loop. The Aero lasted 16 hours and 22 minutes.'},
    field: {label:'Field 13 · 5:18',excerpt:'At 200 nits the Field finished the same video loop in 12 hours and 48 minutes.'},
    goal: {label:'Buying checklist',excerpt:'I want at least 14 hours of playback for the flight and a compact charger. Compare the tests at the same brightness.'},
    pdf: { label: 'Workbench plans · p. 4', cover: 'workbench.png' },
    article: { label: 'This Old House · Article', cover: 'garage.jpg' },
    video: { label: '▶ Toolbox labels · 3:18', cover: 'DD67yJbQZtU.jpg' }
  };
  const chats = {
    laptops: {
      title:'Two reviews + checklist',
      turns:[
        ['Which laptop lasts a 14-hour flight?', 'The Aero 14 lasts 16h 22m. The Field 13 lasts 12h 48m. Only the Aero meets your 14-hour playback goal.', 'aero','field','goal'],
        ['How much time would I have left?', 'The Aero has 2h 22m to spare. The Field would run out 1h 12m before landing.', 'aero','field','goal'],
        ['Were the tests comparable?', 'Yes. Both reviewers played the same film on repeat at 200 nits. A day of work or gaming could give different results.', 'aero','field']
      ]
    },
    pdf: {
      title: 'Folding workbench · PDF',
      turns: [
        ['How big is the bench when it’s open?', 'The top measures 6 ft 6¼ in across and 4 ft deep. The cover rounds the size down, so use the drawing on page 4 when you measure your space.', 'pdf'],
        ['Will it fit in a seven-foot gap?', 'Yes. That leaves 5¾ inches in total, or just under 3 inches on each side if you center it.', 'pdf'],
        ['How tall is it?', 'The tabletop sits 34⅜ inches above the floor. That’s the vertical measurement on the right of the drawing.', 'pdf']
      ]
    },
    video: {
      title: '3D printing businesses · Video',
      turns: [
        ['What did the shop sell for organizing tools?', 'Magnetic toolbox labels. The shop sells them on Etsy, and the video shows the example at 3:18.', 'video'],
        ['Why use magnets?', 'A label can move with the tools. If you swap the contents of two steel drawers, you can swap their labels too.', 'video'],
        ['Would they work on wooden drawers?', 'Magnets won’t grip bare wood. For a wooden drawer, you could add a steel strip for the label to stick to. That’s an adaptation of the idea in the clip.', 'video']
      ]
    },
    article: {
      title: 'Garage organization · Article',
      turns: [
        ['Where should I start organizing my garage?', 'Sort out what you no longer use, then sketch a floor plan before buying storage. The guide suggests clear bins on open shelves so you can see what’s inside.', 'article'],
        ['How can I keep the bench clear?', 'Hang light tools on pegboard above the bench. Put frequently used screwdrivers on a magnetic strip and add shelves on either side of the table.', 'article'],
        ['Can I move the bench out of the way?', 'Yes. The guide suggests adding casters. Include the height of the wheels when choosing a table so the work surface stays comfortable.', 'article']
      ]
    },
    library: {
      title: 'Entire library · 3 saves',
      turns: [
        ['How could I set up a small garage workshop?', 'Allow 6 ft 6¼ in for the open bench. To keep the worktop clear, the garage guide suggests hanging light tools on a pegboard above it.', 'pdf', 'article'],
        ['What if I rearrange the drawers?', 'Try the magnetic toolbox labels from the 3D printing video. On steel drawers you can move a label with the tools instead of peeling it off.', 'video'],
        ['What should I keep within reach?', 'The guide suggests a magnetic strip for frequently used tools like screwdrivers. Pair it with movable drawer labels so the tools you put away are easy to find too.', 'article', 'video']
      ]
    }
  };
  const thread = document.querySelector('#chat-thread');
  const questions = document.querySelector('#chat-questions');
  const reset = document.querySelector('#chat-reset');
  const switches = document.querySelectorAll('#chat [data-scope]');
  const viewer = document.querySelector('#chat-source');
  const content = viewer.querySelector('div');
  viewer.onclose = () => content.replaceChildren();

  function showSource(key) {
    if (sources[key].excerpt) {
      viewer.querySelector('strong').textContent = sources[key].label;
      content.replaceChildren();
      add(content, 'small', key === 'goal' ? 'Sample note' : 'Fictional review · Transcript excerpt', '');
      add(content, 'blockquote', sources[key].excerpt, '');
      viewer.showModal();
      return;
    }
    if (key === 'article') {
      const article = document.querySelector('#garage-summary');
      article.showModal();
      article.scrollTop = 0;
      return;
    }
    const media = document.createElement(key === 'video' ? 'iframe' : 'img');
    if (key === 'video') {
      stopVideo();
      media.title = sources.video.label;
      media.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      media.src = 'https://www.youtube-nocookie.com/embed/DD67yJbQZtU?playsinline=1&autoplay=1&start=198';
    } else {
      media.src = '/img/workbench/page-04.jpg';
      media.alt = 'Workbench dimensions from the front and side';
    }
    viewer.querySelector('strong').textContent = sources[key].label;
    content.replaceChildren(media);
    viewer.showModal();
  }

  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    parent.append(el);
    return el;
  }

  let scope = 'laptops';
  const projects = {laptops:{findings:new Set()},workshop:{findings:new Set()}};
  let findings;
  const drawer = document.querySelector('#findings');
  const list = document.querySelector('#finding-list');

  function showAnswer(parent, turn) {
    const [question, answer, ...refs] = turn;
    add(parent, 'p', question, 'chat-user');
    const reply = add(parent, 'div', '', 'chat-reply');
    const logo = new Image(104, 20);
    logo.alt = 'send2note';
    logo.src = '/send2note.svg';
    reply.append(logo);
    add(reply, 'p', answer, '');
    for (const key of refs) {
      add(reply, 'button', sources[key].label, 'chat-ref').onclick = () => showSource(key);
    }
    return reply;
  }

  function appendTurn(index) {
    const turn = chats[scope].turns[index];
    const reply = showAnswer(thread, turn);
    const save = add(reply, 'button', '', 'save-finding');
    function update() {
      save.textContent = findings.has(turn) ? '✓ Finding saved' : 'Save finding';
      save.setAttribute('aria-pressed', String(findings.has(turn)));
    }
    update();
    save.onclick = () => {
      if (findings.has(turn)) findings.delete(turn);
      else findings.add(turn);
      update();
      if (!snapshot) build.textContent = findings.size ? 'Create document (' + findings.size + ') →' : 'Create document →';
      list.replaceChildren();
      for (const finding of findings) showAnswer(list, finding);
      document.querySelector('#finding-count').textContent = findings.size;
      drawer.hidden = !findings.size;
      if (!findings.size) drawer.open = false;
    };
  }

  // Keep the created document independent of later changes to saved answers.
  const build = document.querySelector('#build-plan');
  const reopen = document.querySelector('#open-plan');
  const plan = document.querySelector('#plan');
  const heading = plan.querySelector('h3');
  const form = plan.querySelector('form');
  const choices = plan.querySelector('#choices');
  const title = plan.querySelector('#plan-title');
  const result = plan.querySelector('#plan-result');
  const generate = plan.querySelector('#generate');
  // Prepared plan sections use the citations on the exact turn selected.
  const sections = new Map([
    [chats.laptops.turns[0], ['Recommendation','Choose the Aero 14 for the flight. Its 16h 22m playback result clears the 14-hour target. The Field 13 ran for 12h 48m.']],
    [chats.laptops.turns[1], ['Battery margin','The Aero clears the target by 2h 22m. The Field falls short by 1h 12m.']],
    [chats.laptops.turns[2], ['Test conditions','Both reviews used the same video loop at 200 nits. Playback results may differ from everyday use.']],
    [chats.article.turns[0], ['Sketch the layout', 'Clear out unused items and sketch a floor plan before buying storage. Use clear bins on open shelves.']],
    [chats.pdf.turns[0], ['Measure the footprint', 'Reserve 6 ft 6¼ in of width and 4 ft of depth for the open bench. Use the drawing on page 4 for precise measurements.']],
    [chats.pdf.turns[1], ['Check side clearance', 'Centering the bench in a seven-foot gap leaves just under 3 inches on each side.']],
    [chats.pdf.turns[2], ['Mark the working height', 'The plan places the work surface 34⅜ inches above the floor.']],
    [chats.library.turns[0], ['Set up the work area', 'Leave 6 ft 6¼ in across for the bench and hang light tools on pegboard above it.']],
    [chats.article.turns[2], ['Plan for mobility', 'Consider casters so the bench can roll out of the way. Include the wheels when choosing a comfortable height.']],
    [chats.article.turns[1], ['Free up the worktop', 'Hang light tools on pegboard, keep screwdrivers on a magnetic strip and add shelves on either side of the bench.']],
    [chats.library.turns[2], ['Keep tools within reach', 'Pair a magnetic strip for everyday screwdrivers with movable labels on steel drawers.']],
    [chats.video.turns[0], ['Label the drawers', 'Use magnetic toolbox labels like the ones shown at 3:18 to mark steel drawers.']],
    [chats.video.turns[1], ['Make labels movable', 'When two steel drawers swap contents, swap their magnetic labels too.']],
    [chats.video.turns[2], ['Adapt labels for wood', 'One adaptation of the video idea is to add steel strips to wooden drawers so magnetic labels can grip them.']],
    [chats.library.turns[1], ['Reorganize with less fuss', 'Move magnetic labels with tools when rearranging steel drawers.']]
  ]);
  const workshopSamples = [chats.pdf.turns[0], chats.article.turns[1], chats.video.turns[0]];
  let snapshot, samples, project;
  let selection;

  function display(editing) {
    form.hidden = !editing;
    result.hidden = editing;
    if (!plan.open) plan.showModal();
    heading.focus({preventScroll:true});
    plan.scrollTop = 0;
  }

  function compose() {
    heading.textContent = snapshot ? 'Edit document' : 'Create document';
    title.value = snapshot?.title ?? title.defaultValue;
    selection = new Set(snapshot?.turns ?? (findings.size ? findings : samples));
    choices.replaceChildren();
    for (const turn of new Set([...findings, ...selection, ...samples])) {
      const row = add(choices, 'label', '', '');
      const box = add(row, 'input', '', '');
      box.type = 'checkbox';
      box.checked = selection.has(turn);
      const copy = add(row, 'span', turn[0], '');
      add(copy, 'small', findings.has(turn) ? 'Saved finding' : samples.includes(turn) ? 'Sample finding' : 'In document', '');
      box.onchange = () => {
        if (box.checked) selection.add(turn);
        else selection.delete(turn);
        generate.disabled = !selection.size;
      };
    }
    generate.textContent = snapshot ? 'Update document' : 'Create document';
    generate.disabled = false;
    display(true);
  }

  function readPlan() {
    heading.textContent = snapshot.title;
    result.replaceChildren();
    const refs = new Set(snapshot.turns.flatMap(turn => turn.slice(2)));
    add(result, 'small', [ [snapshot.turns.length,'finding'], [refs.size,'source'] ]
      .map(([n,label]) => n + ' ' + label + (n === 1 ? '' : 's')).join(' · '), '');
    for (const [turn, [label, text]] of sections) {
      if (!snapshot.turns.includes(turn)) continue;
      const keys = turn.slice(2);
      const section = add(result, 'section', '', '');
      add(section, 'strong', label, '');
      add(section, 'p', text, '');
      for (const key of keys) add(section, 'button', sources[key].label, 'chat-ref').onclick = () => showSource(key);
    }
    add(result, 'button', 'Edit document', 'button').onclick = compose;
    display(false);
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (!selection.size || !title.value.trim()) return;
    snapshot = project.snapshot = {title:title.value.trim(), turns:[...selection]};
    reopen.hidden = false;
    build.textContent = 'Edit document →';
    readPlan();
  };
  build.onclick = compose;
  reopen.onclick = readPlan;
  plan.querySelector('#close-doc').onclick = () => plan.close();
  document.querySelector('.tree').addEventListener('click', event => {
    const source = event.target.closest('[data-source]');
    if (source) showSource(source.dataset.source);
  });

  function prompts() {
    questions.replaceChildren();
    const { turns, history } = chats[scope];
    turns.forEach(([question], index) => {
      if (history.includes(index)) return;
      add(questions, 'button', question + ' ↑', '').onclick = () => {
        history.push(index);
        appendTurn(index);
        prompts();
        (questions.firstElementChild || reset).focus({preventScroll:true});
        thread.scrollTop = thread.scrollHeight;
      };
    });
    document.querySelector('#chat-prompt').textContent = questions.childElementCount ? 'Ask a follow-up' : 'Try another conversation';
    if (!questions.childElementCount) {
      const target = [...switches].find(button => button.dataset.scope !== scope &&
        (chats[button.dataset.scope].history?.length || 0) < chats[button.dataset.scope].turns.length)
        || [...switches].find(button => button.dataset.scope !== scope);
      add(questions, 'button', 'Try ' + target.textContent + ' →', '').onclick = () => {
        target.click();
        target.focus({preventScroll:true});
      };
    }
  }

  function select(key) {
    scope = key;
    const laptops = scope === 'laptops';
    project = laptops ? projects.laptops : projects.workshop;
    samples = laptops ? chats.laptops.turns : workshopSamples;
    title.defaultValue = laptops ? 'Laptop buying recommendation' : 'My garage workshop';
    document.querySelector('.chat-intro p').textContent = laptops
      ? laptopIntro : 'Explore a garage article, a video and a PDF. Save findings from any of these sources to build a workshop plan.';
    if (findings !== project.findings) {
      findings = project.findings;
      snapshot = project.snapshot;
      reopen.hidden = !snapshot;
      build.textContent = snapshot ? 'Edit document →' : findings.size ? 'Create document (' + findings.size + ') →' : 'Create document →';
      list.replaceChildren();
      for (const finding of findings) showAnswer(list, finding);
      document.querySelector('#finding-count').textContent = findings.size;
      drawer.hidden = !findings.size;
      drawer.open = false;
    }
    for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.scope === scope));
    document.querySelector('#chat-context').textContent = chats[scope].title;
    const covers = document.querySelector('#chat-covers');
    covers.replaceChildren();
    for (const source of laptops ? ['aero'] : scope === 'library' ? ['pdf','article','video'] : [scope]) {
      const img = new Image();
      img.alt = '';
      img.src = '/img/' + sources[source].cover;
      covers.append(img);
    }
    thread.replaceChildren();
    chats[scope].history ??= [0];
    chats[scope].history.forEach(appendTurn);
    thread.scrollTop = thread.scrollHeight;
    prompts();
  }
  const laptopIntro = document.querySelector('.chat-intro p').textContent;
  for (const button of document.querySelectorAll('.test-links [data-source]')) button.onclick = () => showSource(button.dataset.source);
  for (const link of document.querySelectorAll('[data-project]')) link.onclick = () => select(link.dataset.project);
  for (const button of switches) button.onclick = () => select(button.dataset.scope);
  reset.onclick = () => { chats[scope].history = [0]; select(scope); };
  select(scope);
})();
