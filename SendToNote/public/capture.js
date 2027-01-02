// One simulated video, shared by the three capture paths and the Research demo.
(() => {
  const dialog = document.querySelector('#capture');
  const heading = dialog.querySelector('h3');
  const step = dialog.querySelector('#capture-step');
  const modes = dialog.querySelectorAll('[data-route]');
  const routes = {
    chrome: ['With the extension installed, open the review in Chrome and select send2note in the toolbar.', 'Open extension'],
    iphone: ['With the send2note shortcut set up, tap Share in Safari to save this review.', 'Share'],
    browser: ['On Android or any browser, copy the video link. You can paste it into send2note without an extension.', 'Copy link']
  };
  const review = `<div class="capture-article">
    <img src="/img/laptop-reviews.webp" alt="Two laptops on a desk">
    <div><small>YouTube · Sample review</small><strong>Aero 14 · A full day unplugged</strong></div>
  </div>`;
  const icon = '<img src="/bookmark-icon.svg" width="22" height="22" alt="">';
  const note = 'I need 14 hours of video playback for my flight.';
  let route = /iPhone|iPod/.test(navigator.userAgent) ? 'iphone'
    : /Android|iPad/.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches ? 'browser' : 'chrome';
  let saved = null;
  let withNote = true;
  function action(name, label, primary = false) {
    return `<button data-action="${name}" class="${primary ? 'button' : 'capture-link'}">${label}</button>`;
  }

  function render(state, focus = true) {
    const [hint, label] = routes[route];
    heading.textContent = state === 'saved' ? 'Saved to your library' : 'Save a laptop review';
    for (const mode of modes) mode.setAttribute('aria-pressed', String(mode.dataset.route === route));
    let html;
    if (state === 'start') {
      const control = action('capture', (route === 'chrome' ? icon : '') + label);
      html = `<p>${hint}</p><div class="capture-window">
        <div class="capture-bar"><span>youtube.com</span>${route === 'chrome' ? control : ''}</div>
        ${review}${route === 'chrome' ? '' : control}</div>`;
    } else if (state === 'share') {
      html = `<p>Choose the shortcut from the share sheet.</p>
        <div class="capture-window">${review}${action('add', icon + 'Save to send2note')}</div>`;
    } else if (state === 'copied') {
      html = `<p>Link copied in this demo. Open send2note and choose Add.</p>
        <div class="capture-window"><div class="capture-bar"><strong>Library</strong>${action('add', '+ Add')}</div>
        <p>Paste a link to save your first video.</p></div>`;
    } else if (state === 'add') {
      html = `<p>${route === 'browser' ? 'Paste the sample link, then save it.' : 'Check the video and choose whether to keep a note with it.'}</p>
        <div class="capture-window">${route === 'browser' ? action('paste','Paste sample link') : review}</div>`;
      if (route !== 'browser') html += saveControls();
    } else if (state === 'paste') {
      html = `<p>youtu.be/Aero14Demo1</p><div class="capture-window">${review}</div>` + saveControls();
    } else {
      html = `<p>Your library now has both reviews. Check the battery results on the map or compare them in Research.</p>
        <div class="capture-window">${review}<div class="capture-summary"><small>Summary</small>
        <p>At 8:42 the reviewer reports 16h 22m of playback at 200 nits.</p>
        ${saved.withNote ? '<small>Your note</small><p>' + note + '</p>' : ''}</div></div>
        ${action('map','Explore the map →',true)}${action('research','Compare reviews')}${action('again','Try another way')}`;
    }
    if (!['start','saved'].includes(state)) html += action('again','Start over');
    step.innerHTML = html;
    dialog.scrollTop = 0;
    if (focus) (step.querySelector('button') || heading).focus({preventScroll:true});
  }
  function saveControls() {
    return `<label><input type="checkbox" ${withNote ? 'checked' : ''}>
      <span><strong>Include sample note</strong><br>${note}</span></label>${action('save','Save video',true)}`;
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
    if (location.hash !== '#first-save') {
      if (dialog.open) dialog.close();
      return;
    }
    if (dialog.open) return;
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
    if (name === 'research' || name === 'map') {
      dialog.close();
      const map = name === 'map';
      const target = document.querySelector(map ? '[data-map="laptops"]' : '[data-scope="laptops"]');
      target.click();
      location.hash = map ? 'mind-map' : 'chat';
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center'});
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
