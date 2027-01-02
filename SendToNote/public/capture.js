// One simulated article, shared by the three capture paths and the Research demo.
(() => {
  const dialog = document.querySelector('#capture');
  const heading = dialog.querySelector('h3');
  const step = dialog.querySelector('#capture-step');
  const modes = dialog.querySelectorAll('[data-route]');
  const routes = {
    chrome: ['With the extension installed, open the guide in Chrome and select send2note in the toolbar.', 'Open extension'],
    iphone: ['With the send2note shortcut set up, tap Share in Safari to save this guide.', 'Share'],
    browser: ['On Android or any browser, copy the article link. You can paste it into send2note without an extension.', 'Copy link']
  };
  const article = `<div class="capture-article">
    <img src="/img/garage.jpg" alt="Tools organized above a workbench">
    <div><small>This Old House · Article</small><strong>Read This Before You Organize Your Garage</strong></div>
  </div>`;
  const icon = '<img src="/bookmark-icon.svg" width="22" height="22" alt="">';
  const note = 'Find labels I can move when I rearrange the drawers.';
  let route = /iPhone|iPod/.test(navigator.userAgent) ? 'iphone'
    : /Android|iPad/.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches ? 'browser' : 'chrome';
  let saved = null;
  let withNote = true;
  function action(name, label, primary = false) {
    return `<button data-action="${name}" class="${primary ? 'button' : 'capture-link'}">${label}</button>`;
  }

  function render(state, focus = true) {
    const [hint, label] = routes[route];
    heading.textContent = state === 'saved' ? 'Saved to your library' : 'Save a garage guide';
    for (const mode of modes) mode.setAttribute('aria-pressed', String(mode.dataset.route === route));
    let html;
    if (state === 'start') {
      const control = action('capture', (route === 'chrome' ? icon : '') + label);
      html = `<p>${hint}</p><div class="capture-window">
        <div class="capture-bar"><span>thisoldhouse.com</span>${route === 'chrome' ? control : ''}</div>
        ${article}${route === 'chrome' ? '' : control}</div>`;
    } else if (state === 'share') {
      html = `<p>Choose the shortcut from the share sheet.</p>
        <div class="capture-window">${article}${action('add', icon + 'Save to send2note')}</div>`;
    } else if (state === 'copied') {
      html = `<p>Link copied in this demo. Open send2note and choose Add.</p>
        <div class="capture-window"><div class="capture-bar"><strong>Library</strong>${action('add', '+ Add')}</div>
        <p>Paste a link to save your first article.</p></div>`;
    } else if (state === 'add') {
      html = `<p>${route === 'browser' ? 'Paste the sample link, then save it.' : 'Check the article and choose whether to keep a note with it.'}</p>
        <div class="capture-window">${route === 'browser' ? action('paste','Paste sample link') : article}</div>`;
      if (route !== 'browser') html += saveControls();
    } else if (state === 'paste') {
      html = `<p>thisoldhouse.com/garages/…</p><div class="capture-window">${article}</div>` + saveControls();
    } else {
      html = `<p>Here’s your first save. Try asking where to start, then open the cited article to check the answer.</p>
        <div class="capture-window">${article}<div class="capture-summary"><small>Summary</small>
        <p>Clear out unused items and sketch the layout before buying storage. Hang light tools above the workbench.</p>
        ${saved.withNote ? '<small>Your note</small><p>' + note + '</p>' : ''}</div></div>
        ${action('research','Ask about this article →',true)}${action('again','Try another way')}`;
    }
    if (!['start','saved'].includes(state)) html += action('again','Start over');
    step.innerHTML = html;
    dialog.scrollTop = 0;
    if (focus) (step.querySelector('button') || heading).focus({preventScroll:true});
  }
  function saveControls() {
    return `<label><input type="checkbox" ${withNote ? 'checked' : ''}>
      <span><strong>Include sample note</strong><br>${note}</span></label>${action('save','Save article',true)}`;
  }

  for (const launcher of document.querySelectorAll('.capture-launch')) {
    launcher.hidden = false;
    launcher.onclick = () => {
      if (saved) ({route, withNote} = saved);
      render(saved ? 'saved' : 'start', false);
      dialog.showModal();
      heading.focus({preventScroll:true});
    };
  }
  const entry = document.querySelector('#first-save');
  function openFromLink() {
    if (location.hash !== '#first-save' || dialog.open) return;
    entry.focus({preventScroll:true});
    entry.click();
  }
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
  dialog.onclose = () => {
    if (location.hash === '#first-save') history.replaceState(null, '', '#how');
  };
  dialog.querySelector('#capture-close').onclick = () => dialog.close();
  for (const mode of modes) mode.onclick = () => {
    route = mode.dataset.route;
    render('start',false);
  };
  step.onchange = event => { withNote = event.target.checked; };
  step.onclick = event => {
    const name = event.target.closest('button')?.dataset.action;
    if (!name) return;
    if (name === 'research') {
      dialog.close();
      const articleScope = document.querySelector('#chat [data-scope="article"]');
      articleScope.click();
      location.hash = 'chat';
      articleScope.focus({preventScroll:true});
      articleScope.scrollIntoView({block:'center'});
      return;
    }
    if (name === 'save') {
      saved = {withNote, route};
      render('saved');
    } else if (name === 'capture') {
      render({chrome:'add',iphone:'share',browser:'copied'}[route]);
    } else {
      render(name === 'again' ? 'start' : name);
    }
  };
})();
