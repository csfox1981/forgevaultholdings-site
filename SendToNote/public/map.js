// Timings from the video transcript, grouped by topic.
const videoTopics = [
  ['Building the course', 189, [
    ['Why walnuts make a good prize', 249],
    ['Eight obstacles between the squirrels and the feeder', 261],
    ['A walnut dangling over a Slinky bridge', 356]
  ]],
  ['Meet the competitors', 447, [
    ['Rick steps onto a hidden scale', 515],
    ['Smart Rick dodges the tumblers', 648],
    ['Frank tries a daring shortcut', 869]
  ]],
  ['How squirrels land on their feet', 991, [
    ['Using the tail like a parachute', 716],
    ['Spotting the landing in slow motion', 991],
    ['Picking a landing spot in 300 milliseconds', 1015]
  ]],
  ['The birdseed thieves', 0, [
    ['A feeder emptied in a day', 57],
    ['A cage that closes under a squirrel’s weight', 88],
    ['Can a plastic shield stop them?', 123]
  ]]
];
const libraryTopics = [
  ['Work surface', null, [
    ['Allow 6 ft 6¼ in of width', 'pdf'],
    ['Keep the top clear with pegboard', 'article']
  ]],
  ['Tool storage', null, [
    ['Hang screwdrivers on a magnetic strip', 'article'],
    ['Mark drawers with magnetic labels', 'video']
  ]],
  ['Flexible layout', null, [
    ['Consider casters for the bench', 'article'],
    ['Check the 34⅜ in working height', 'pdf']
  ]],
  ['Plan the space', null, [
    ['Sketch a floor plan first', 'article'],
    ['Reserve 4 ft of depth for the bench', 'pdf']
  ]]
];
const laptopTopics = [
  ['Test conditions', null, [['Display set to 200 nits','aero'],['Same film on repeat','field']]],
  ['Flight time', null, [['2h 22m to spare','aero'],['1h 12m short','field']]],
  ['Buying priorities', null, [['14 hours of playback','goal'],['Compact charger','goal']]],
  ['Battery life', null, [['16h 22m of playback','aero'],['12h 48m of playback','field']]]
];
const sourceNames = {aero:'Aero 14 · 8:42',field:'Field 13 · 5:18',goal:'Checklist',pdf:'PDF · p. 4', article:'Article', video:'Video · 3:18'};
const modes = document.querySelectorAll('[data-map]');
const videoTitle = document.querySelector('.map-source');
const videoRoot = document.querySelector('.root').textContent;
let branches, backstory, detailCount, mode;
const states = {};
const tree = document.querySelector('.tree');
const wires = tree.querySelector('.wires');
const root = tree.querySelector('.root');
const query = document.querySelector('#map-query');
const toggleAll = document.querySelector('#map-toggle');
const count = document.querySelector('#map-count');

function timestamp(label, seconds) {
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return `<a class="time" data-seconds="${seconds}" data-label="${label}"
    href="https://www.youtube.com/watch?v=hFZFjoX2cGg&amp;t=${seconds}s"
    aria-label="Watch ${label} at ${time} on this page">▶ ${time}</a>`;
}

function switchMap(next) {
  if (next === mode) return;
  if (mode) {
    states[mode].term = query.value;
    if (videoTitle.querySelector('.video-player')) stopVideo();
    backstory.remove();
  }
  mode = next;
  const laptops = mode === 'laptops';
  const library = mode !== 'video';
  const topics = laptops ? laptopTopics : library ? libraryTopics : videoTopics;
  detailCount = topics.reduce((sum, topic) => sum + topic[2].length, 0);
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.map === mode));
  videoTitle.hidden = library;
  document.querySelector('#library-heading').hidden = !library;
  document.querySelector('#library-heading').lastChild.textContent = laptops ? 'Laptop comparison' : 'Garage workshop';
  const compare = document.querySelector('.map-invite [data-project]');
  compare.hidden = !laptops;
  document.querySelector('#map-help').textContent = laptops
    ? 'Explore two fictional video reviews and a buying checklist. Select a result to read the original excerpt.'
    : library
    ? 'Explore a topic across three workshop saves. Select a detail to check its source.'
    : 'Explore the maze or search for a detail. Select a timestamp to play that moment here.';
  root.textContent = laptops ? 'Which laptop lasts the flight?' : library ? 'Garage workshop' : videoRoot;
  tree.querySelector('.branches').innerHTML = topics.map(([title, seconds, details], index) => `
    <div class="branch">
      <div class="topic">${library ? '' : timestamp(title, seconds)}
        <button type="button" aria-expanded="true" aria-controls="details-${index}">${title}</button>
      </div>
      <ul id="details-${index}">${details.map(([label, t]) => library
        ? `<li><button type="button" data-source="${t}"><span>${sourceNames[t]}</span> ${label}</button></li>`
        : `<li>${timestamp(label,t)}<span>${label}</span></li>`).join('')}</ul>
    </div>`).join('');
  branches = [...tree.querySelectorAll('.branch')];
  backstory = branches.at(-1);
  backstory.classList.add('backstory');
  states[mode] ??= {term:'', mobile:new Set(library ? [branches.length-1] : []), desktop:new Set(branches.keys())};
  query.value = states[mode].term;
  for (const branch of branches) {
    branch.querySelector('.topic button').onclick = () => {
      setTopic(branch, branch.querySelector('ul').hidden);
      update();
    };
  }
  syncMapMode();
}

function expand(branch, value) {
  branch.querySelector('ul').hidden = !value;
  branch.querySelector('button').setAttribute('aria-expanded', String(value));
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

const viewport = document.querySelector('.map-window');
const stage = document.querySelector('.map-stage');
const atlas = document.querySelector('.atlas');
const zoomOut = document.querySelector('#zoom-out');
const zoomIn = document.querySelector('#zoom-in');
const fit = document.querySelector('#map-fit');
const level = document.querySelector('#map-scale');
let scale = 1;
let fitting = true;
const compactMap = matchMedia('(max-width: 679px), (max-width: 960px) and (max-height: 500px)');

const openTopics = () => states[mode][compactMap.matches ? 'mobile' : 'desktop'];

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
  if (compactMap.matches) return;
  const width = viewport.clientWidth;
  tree.style.width = width + 'px';
  const height = tree.offsetHeight;
  const toolbarHeight = viewport.getBoundingClientRect().top - atlas.getBoundingClientRect().top;
  const available = Math.max(100, Math.floor(window.innerHeight - toolbarHeight - 36));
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
  atlas.scrollIntoView({block: 'start'});
};

function update() {
  const visible = branches.filter(b => !b.hidden);
  toggleAll.disabled = !visible.length;
  toggleAll.textContent = visible.some(b => b.querySelector('ul').hidden) ? 'Expand all' : 'Collapse all';
  layout();
}
function setTopic(branch, open) {
  if (!query.value.trim()) {
    if (open) openTopics().add(branches.indexOf(branch));
    else openTopics().delete(branches.indexOf(branch));
  }
  expand(branch, open);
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
    expand(branch, Boolean(term) || openTopics().has(branches.indexOf(branch)));
  }
  tree.hidden = !total;
  count.textContent = !term ? '' : total ? `Showing ${total} of ${detailCount} details` : mode === 'laptops' ? 'No matches. Try “battery” or “flight”.' : mode === 'library' ? 'No matches. Try “bench” or “magnetic”.' : 'No matches. Try “walnut” or “landing”.';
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
window.addEventListener('resize', () => layout());
document.fonts.ready.then(() => layout());
for (const button of modes) button.onclick = () => switchMap(button.dataset.map);
for (const link of document.querySelectorAll('[data-map-link]')) link.onclick = () => switchMap('laptops');
switchMap('laptops');
