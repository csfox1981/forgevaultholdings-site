// Adapted from the SendToNote marketing map. Times and excerpts are fictional.
const topics = [
  ['Battery tests',522,[
    ['Video loop · 16h 22m',522],
    ['Field 13 · 12h 48m',561],
    ['3h 34m longer on the Aero',593]
  ]],
  ['On the road',630,[
    ['Compact charger · 65 W',655],
    ['Bag weight · 1.4 kg',702]
  ]],
  ['Buying decision',752,[
    ['The 14-hour goal',760],
    ['Which model to pack',815]
  ]],
  ['Test setup',0,[
    ['Both screens at 200 nits',45],
    ['Same film on repeat',96],
    ['Start with a full charge',156]
  ]]
];
const excerpts = {
  0: 'Today we’re testing two laptops with one question in mind. Can I leave the charger at home?',
  45: 'I used a meter to match both screens to 200 nits. The sliders ended up in different positions.',
  96: 'Both laptops played the same film from local storage, looping back to the start after the credits.',
  156: 'We unplugged both machines at 100 percent and started the timers together.',
  522: 'The Aero managed 16 hours and 22 minutes of continuous video before the screen went dark.',
  561: 'The Field 13 shut down just before the thirteen-hour mark, at 12 hours and 48 minutes.',
  593: 'That gives the Aero another three hours and 34 minutes. Enough for a second movie on the flight home.',
  630: 'Now let’s weigh what actually goes into the bag, including the power brick.',
  655: 'The Aero charges from this little 65-watt adapter, so I can share one charger with my phone.',
  702: 'With the cable and adapter in the travel pouch, the whole kit weighs 1.4 kilograms.',
  752: 'The smaller Field saves space, but the longer flight is where the Aero earns its place.',
  760: 'My cutoff was fourteen hours. Only the Aero cleared it in this test.',
  815: 'I’d pack the Aero for this trip. Remember, editing video will drain it faster than watching it.'
};
export const mapHTML = `<div class="atlas">
<div class="map-top"><strong>Aero 14 laptop review</strong>
<div class="map-tools">
<input id="map-query" type="search" aria-label="Find in map" placeholder="Find in map">
<div class="map-zoom" role="group" aria-label="Map zoom">
<button type="button" id="zoom-out" aria-label="Zoom out" title="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
<output id="map-scale" aria-label="Zoom level">100%</output>
<button type="button" id="zoom-in" aria-label="Zoom in" title="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button>
<button type="button" id="map-fit" aria-label="Fit to screen" title="Fit to screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><rect x="8" y="9" width="8" height="6" rx="1"/></svg></button>
</div>
<button id="map-toggle" type="button">Collapse all</button>
</div>
</div>
<div id="map-count" role="status"></div>
<div class="map-window" role="region" aria-label="Interactive mind map" tabindex="0">
<div class="map-stage">
<div class="tree">
<svg class="wires" aria-hidden="true"></svg>
<div class="root">Aero 14 · A full day unplugged</div>
<div class="branches"></div>
</div>
</div>
</div>
<div class="map-excerpt" role="status">Choose a timestamp to preview a moment in this fictional review.</div>
</div>`;

export function mountMap(container) {
  const detailCount = topics.reduce((sum, topic) => sum + topic[2].length, 0);

  const tree = container.querySelector('.tree');
  const wires = tree.querySelector('.wires');
  const root = tree.querySelector('.root');
  const query = container.querySelector('#map-query');
  const toggleAll = container.querySelector('#map-toggle');
  const count = container.querySelector('#map-count');

  function timestamp(label, seconds) {
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    return `<button class="time" type="button" data-seconds="${seconds}"
      aria-label="Preview ${label} at ${time}">▶ ${time}</button>`;
  }
  tree.addEventListener('click', event => {
    const time = event.target.closest('.time');
    if (!time) return;
    tree.querySelector('[aria-current]')?.removeAttribute('aria-current');
    time.setAttribute('aria-current','true');
    const excerpt = container.querySelector('.map-excerpt');
    excerpt.textContent = `Sample transcript · ${time.textContent}   “${excerpts[time.dataset.seconds]}”`;
    excerpt.scrollIntoView({block:'nearest'});
  });

  tree.querySelector('.branches').innerHTML = topics.map(([title, seconds, details], index) => `
    <div class="branch">
      <div class="topic">${timestamp(title, seconds)}
        <button type="button" aria-expanded="true" aria-controls="details-${index}">${title}</button>
      </div>
      <ul id="details-${index}">${details.map(([label, t]) =>
        `<li>${timestamp(label,t)}<span>${label}</span></li>`).join('')}</ul>
    </div>`).join('');

  const branches = [...tree.querySelectorAll('.branch')];
  // Place the setup on the opposite side from the results.
  const backstory = branches.at(-1);
  backstory.classList.add('backstory');
  tree.append(backstory);

  function expand(branch, value) {
    branch.querySelector('ul').hidden = !value;
    branch.querySelector('button[aria-controls]').setAttribute('aria-expanded', String(value));
  }

  function draw() {
    wires.replaceChildren();
    if (!wires.clientWidth) return;
    const box = wires.getBoundingClientRect();
    // Both endpoints are measured in scaled pixels.
    wires.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    function connect(from, to, color) {
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const leftward = b.left < a.left;
      const x = (leftward ? a.left : a.right) - box.left;
      const end = (leftward ? b.right : b.left) - box.left;
      const mid = (x + end) / 2;
      const y = a.top + a.height / 2 - box.top, target = b.top + b.height / 2 - box.top;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', `M${x} ${y} C${mid} ${y} ${mid} ${target} ${end} ${target}`);
      line.setAttribute('stroke', color);
      wires.append(line);
    }
    for (const branch of branches.filter(b => !b.hidden)) {
      const topic = branch.querySelector('.topic');
      const color = getComputedStyle(branch).getPropertyValue('--branch');
      connect(root, topic, color);
      branch.querySelectorAll('li').forEach(li => {
        if (li.getClientRects().length) connect(topic,li,color);
      });
    }
  }

  const viewport = container.querySelector('.map-window');
  const stage = container.querySelector('.map-stage');
  const atlas = container.querySelector('.atlas');
  const zoomOut = container.querySelector('#zoom-out');
  const zoomIn = container.querySelector('#zoom-in');
  const fit = container.querySelector('#map-fit');
  const level = container.querySelector('#map-scale');
  let scale = 1;
  let fitting = true;
  const compactMap = matchMedia('(max-width: 679px), (max-width: 960px) and (max-height: 500px)');
  const expandedTopics = { mobile: new Set(), desktop: new Set(branches) };
  const openTopics = () => expandedTopics[compactMap.matches ? 'mobile' : 'desktop'];

  // Only deliberate drags pan a zoomed map. Wheel scrolling stays with the page.
  let pan = null;
  let suppressClick = false;
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    suppressClick = false;
    if (event.button !== 0 ||
        !viewport.classList.contains('pannable') || !stage.contains(event.target)) return;

    // Capture on the original target so a stationary press still activates it.
    event.target.setPointerCapture(event.pointerId);
    pan = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      left: viewport.scrollLeft, top: viewport.scrollTop
    };
  });
  viewport.addEventListener('pointermove', event => {
    if (pan?.id !== event.pointerId) return;
    const dx = event.clientX - pan.x;
    const dy = event.clientY - pan.y;
    if (!suppressClick && Math.hypot(dx, dy) < 5) return;
    suppressClick = true;
    viewport.classList.add('panning');
    viewport.scrollTo(pan.left - dx, pan.top - dy);
  });
  function endPan(event) {
    if (pan?.id !== event.pointerId) return;
    pan = null;
    viewport.classList.remove('panning');
  }
  viewport.addEventListener('pointerup', endPan);
  viewport.addEventListener('pointercancel', endPan);
  viewport.addEventListener('lostpointercapture', endPan);
  viewport.addEventListener('dragstart', event => {
    if (pan) event.preventDefault();
  });
  viewport.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  }, true);

  function layout(requested = scale, recenter = false) {
    // On phones the full-width outline grows with its contents, so the page owns scrolling.
    if (compactMap.matches || !viewport.clientWidth) return;
    const width = viewport.clientWidth;
    tree.style.width = width + 'px';
    const height = tree.offsetHeight;
    const toolbarHeight = viewport.getBoundingClientRect().top - atlas.getBoundingClientRect().top;
    const available = Math.max(460, Math.floor(window.innerHeight - toolbarHeight - 120));
    const centerX = (viewport.scrollLeft + width / 2) / scale;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / scale;
    const fitScale = Math.min(1, available / (height || 1));
    const min = Math.min(0.4, fitScale);
    scale = fitting ? fitScale : Math.max(min, Math.min(2.5, requested));
    tree.style.transform = 'scale(' + scale + ')';
    tree.style.left = Math.max(0, width * (1 - scale) / 2) + 'px';
    stage.style.width = Math.max(width, Math.ceil(width * scale)) + 'px';
    stage.style.height = (fitting ? Math.min(available, height) : Math.ceil(height * scale)) + 'px';
    viewport.style.maxHeight = available + 'px';
    viewport.classList.toggle('pannable', !tree.hidden &&
      (viewport.scrollWidth > viewport.clientWidth || viewport.scrollHeight > viewport.clientHeight));
    viewport.scrollLeft = recenter ? (stage.offsetWidth - width) / 2 : centerX * scale - width / 2;
    viewport.scrollTop = recenter ? 0 : centerY * scale - viewport.clientHeight / 2;
    level.textContent = tree.hidden ? '—' : Math.round(scale * 100) + '%';
    zoomIn.disabled = tree.hidden || scale >= 2.5;
    zoomOut.disabled = tree.hidden || scale <= min;
    fit.disabled = tree.hidden;
    draw();
  }
  function zoom(factor) {
    fitting = false;
    layout(scale * factor);
  }
  zoomOut.onclick = () => zoom(1 / 1.25);
  zoomIn.onclick = () => zoom(1.25);
  fit.onclick = () => {
    fitting = true;
    layout(scale, true);
  };

  function update() {
    const visible = branches.filter(b => !b.hidden);
    toggleAll.disabled = !visible.length;
    toggleAll.textContent = visible.some(b => b.querySelector('ul').hidden) ? 'Expand all' : 'Collapse all';
    layout();
  }
  function setTopic(branch, open) {
    if (!query.value.trim()) {
      if (open) openTopics().add(branch);
      else openTopics().delete(branch);
    }
    expand(branch, open);
  }

  for (const branch of branches) {
    branch.querySelector('button[aria-controls]').onclick = () => {
      setTopic(branch, branch.querySelector('ul').hidden);
      update();
    };
  }
  toggleAll.onclick = () => {
    const open = toggleAll.textContent === 'Expand all';
    branches.filter(b => !b.hidden).forEach(b => setTopic(b,open));
    update();
  };

  function filterTopics() {
    const term = query.value.trim().toLowerCase();
    const matches = node => node.textContent.toLowerCase().includes(term);
    let total = 0;
    for (const branch of branches) {
      const parent = matches(root) || matches(branch.querySelector('.topic'));
      const leaves = [...branch.querySelectorAll('li')];
      for (const leaf of leaves) {
        leaf.hidden = !parent && !matches(leaf);
        if (!leaf.hidden) total++;
      }
      branch.hidden = leaves.every(li => li.hidden);
      expand(branch, Boolean(term) || openTopics().has(branch));
    }
    tree.hidden = !total;
    count.textContent = !term ? '' : total ? `Showing ${total} of ${detailCount} details` : 'No matches. Try “battery” or “screen”.';
    update();
  }
  query.oninput = filterTopics;

  function syncMapMode() {
    fitting = true;
    scale = 1;
    viewport.classList.remove('pannable', 'panning');
    viewport.scrollTo(0, 0);
    viewport.style.maxHeight = '';
    for (const el of [stage, tree]) el.removeAttribute('style');
    if (compactMap.matches) {
      // Put the introduction first for both touch and keyboard navigation.
      tree.insertBefore(backstory, tree.querySelector('.branches'));
      wires.replaceChildren();
    } else {
      tree.append(backstory);
    }
    filterTopics();
  }
  compactMap.addEventListener('change', syncMapMode);
  const observer = new ResizeObserver(() => layout());
  observer.observe(tree);
  observer.observe(atlas.querySelector('.map-top'));
  observer.observe(viewport);
  syncMapMode();
  return () => {
    observer.disconnect();
    compactMap.removeEventListener('change',syncMapMode);
  };
}
