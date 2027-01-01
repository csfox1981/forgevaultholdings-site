// Guided conversations use the same public examples as How it works.
(() => {
  const sources = {
    pdf: { label: 'Workbench plans · p. 4', cover: 'workbench.png' },
    article: { label: 'This Old House · Article', cover: 'garage.jpg' },
    video: { label: '▶ Toolbox labels · 3:18', cover: 'DD67yJbQZtU.jpg' }
  };
  const chats = {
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

  let scope = 'pdf';
  const findings = new Set();
  const drawer = document.querySelector('#findings');
  const list = document.querySelector('#finding-list');

  function showAnswer(parent, turn) {
    const [question, answer, ...refs] = turn;
    add(parent, 'p', question, 'chat-user');
    const reply = add(parent, 'div', '', 'chat-reply');
    add(reply, 'small', 'Send2Note', '');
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
      list.replaceChildren();
      for (const finding of findings) showAnswer(list, finding);
      document.querySelector('#finding-count').textContent = findings.size;
      drawer.hidden = !findings.size;
      if (!findings.size) drawer.open = false;
    };
  }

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
    for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.scope === scope));
    document.querySelector('#chat-context').textContent = chats[scope].title;
    const covers = document.querySelector('#chat-covers');
    covers.replaceChildren();
    for (const source of scope === 'library' ? Object.keys(sources) : [scope]) {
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
  for (const button of switches) button.onclick = () => select(button.dataset.scope);
  reset.onclick = () => { chats[scope].history = [0]; select(scope); };
  select(scope);
})();
