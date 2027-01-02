const form = document.querySelector('#beta form');
const button = form.querySelector('button');
const statusBox = document.querySelector('#status');
const confirmation = document.querySelector('#beta-confirmation');
if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
  document.querySelector('#local-beta').hidden = false;
}
// No cookies, persistent IDs, query strings or form values in counters.
const measuring = !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
const forgeOrigins = ['https://forgevaultholdings.com','https://www.forgevaultholdings.com'];
if (location.hostname === '127.0.0.1') forgeOrigins.push('http://127.0.0.1:4325');
let entry = forgeOrigins.some(origin => document.referrer.startsWith(origin + '/')) ? 'forge' : 'direct';
const seen = new Set();
function tally(event, source = entry) {
  const key = event.startsWith('demo_') ? event + '/' + source : event;
  if (!measuring || seen.has(key)) return;
  seen.add(key);
  fetch('/api/count', {
    method:'POST', body:event + '/' + source, keepalive:true, credentials:'omit',
    referrerPolicy:'origin'
  }).catch(() => {});
}

// Attribute at most one demo to each new signup. Freeze at the first form input.
const via = new URLSearchParams(location.search).get('via');
let lastDemo = ['forge_video','forge_tour'].includes(via) ? via : null;
if (lastDemo) entry = 'forge';
function beginDemo(name) {
  if (!seen.has('start')) lastDemo = name;
  tally('demo_start', name);
}
const promoVideo = document.querySelector('#promo video');
promoVideo.addEventListener('playing',()=>beginDemo('video'));
promoVideo.addEventListener('ended',()=>tally('demo_end','video'));
document.querySelector('#capture').addEventListener('click',event=>{
  if (event.target.closest('[data-action="capture"]')) beginDemo('save');
  if (event.target.closest('[data-action="save"]')) tally('demo_end','save');
});
tally('page');
for (const link of document.querySelectorAll('[data-beta]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !confirmation.hidden) return;
    if (!seen.has('start')) entry = link.dataset.beta;
    tally('click',link.dataset.beta);
  });
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([item]) => {
    if (item.isIntersecting && item.intersectionRatio >= 0.5) {
      tally('view');
      observer.disconnect();
    }
  }, {threshold:0.5});
  observer.observe(form.querySelector('#email'));
}
form.addEventListener('input', () => { tally('view'); tally('start'); });
confirmation.addEventListener('click', event => {
  if (event.target.closest('button,a')) tally('demo');
});

const email = form.elements.email;
const emailError = document.querySelector('#email-error');
form.noValidate = true;
email.addEventListener('input', () => {
  email.removeAttribute('aria-invalid');
  emailError.textContent = '';
  if (!button.disabled) statusBox.textContent = '';
});
const submitText = button.textContent;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  tally('view');
  tally('start');
  if (!email.validity.valid || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.value)) {
    tally('invalid');
    emailError.textContent = 'Enter an email address like you@example.com.';
    email.setAttribute('aria-invalid','true');
    email.focus();
    return;
  }
  button.disabled = true;
  button.textContent = 'Requesting…';
  form.setAttribute('aria-busy','true');
  statusBox.removeAttribute('data-error');
  statusBox.textContent = '';
  try {
    const headers = {'Content-Type':'application/json'};
    if (measuring) headers['X-Beta-Entry'] = entry;
    if (measuring && lastDemo) headers['X-Beta-Demo'] = lastDemo;
    const response = await fetch(form.action, {
      method:'POST', headers,
      body:JSON.stringify(Object.fromEntries(new FormData(form))),
      signal:AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!result.message) throw new Error();
    if (response.ok) {
      form.reset();
      form.hidden = true;
      confirmation.hidden = false;
      confirmation.querySelector('h3').focus();
      return;
    }
    statusBox.dataset.error = 'true';
    statusBox.textContent = result.message;
  } catch {
    tally('network_error');
    statusBox.dataset.error = 'true';
    statusBox.textContent = 'We couldn’t confirm your request. Check your connection and try again.';
  } finally {
    button.disabled = false;
    button.textContent = submitText;
    form.removeAttribute('aria-busy');
  }
});

// The thumbnail reserves the space, even while the embed is loading.
const player = document.createElement('span');
player.className = 'video-player';
const closeVideo = document.createElement('button');
closeVideo.type = 'button';
closeVideo.id = 'clip-close';
closeVideo.setAttribute('aria-label', 'Close video');
closeVideo.textContent = '×';
let selected;

function stopVideo() {
  player.replaceChildren();
  player.remove();
  selected?.removeAttribute('aria-current');
}

// Avoid overlapping the example video's audio with the narrated demo.
document.getElementById('watch-promo').addEventListener('click', stopVideo);

closeVideo.onclick = () => {
  const cover = player.parentElement.querySelector('a');
  stopVideo();
  (selected.getClientRects().length ? selected : cover).focus();
};

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="https://www.youtube.com/watch"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const media = link.closest('article, .recipe, #mind-map')?.querySelector('.media');
  if (!media) return;
  const params = new URL(link.href).searchParams;
  const video = params.get('v');
  const seconds = parseInt(params.get('t'), 10) || 0;
  event.preventDefault();
  stopVideo();
  selected = link;
  link.setAttribute('aria-current', 'true');
  const frame = document.createElement('iframe');
  frame.title = link.dataset.label || media.querySelector('img').alt;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + video +
    '?autoplay=1&playsinline=1&start=' + seconds;
  media.append(player);
  player.append(closeVideo, frame);
  closeVideo.focus({preventScroll:true});
  media.scrollIntoView({block:'nearest'});
});

// Load only the requested page, including on mobile browsers without a PDF viewer.
const reader = document.querySelector('#reader');
const cover = document.querySelector('#plan-cover');
const previousPage = document.querySelector('#previous-page');
const nextPage = document.querySelector('#next-page');
const expandPlan = document.querySelector('#expand-plan');
const pageImage = document.querySelector('#plan-page');
const pageCount = 13;
let currentPage;
function showPage(page) {
  currentPage = page;
  pageImage.src = '/img/workbench/page-' + String(page).padStart(2, '0') + '.jpg';
  pageImage.alt = page === 4 ? 'Workbench dimensions, 6 feet 6¼ inches across and 4 feet deep' : 'Workbench plan page ' + page;
  document.querySelector('#page-number').textContent = page + ' / ' + pageCount;
  previousPage.disabled = page === 1;
  nextPage.disabled = page === pageCount;
  if (!reader.open) reader.show();
  reader.scrollIntoView({block:'nearest'});
}

function linkPage(link, page) {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPage(page);
  };
}
linkPage(cover, 1);
linkPage(document.querySelector('#dimensions'), 4);
document.querySelector('#plan-answer').ontoggle = event => {
  if (event.target.open) showPage(4);
};
previousPage.onclick = () => showPage(currentPage - 1);
nextPage.onclick = () => showPage(currentPage + 1);
expandPlan.onclick = () => {
  const enlarged = reader.matches(':modal');
  reader.close();
  if (enlarged) reader.show();
  else reader.showModal();
  expandPlan.textContent = enlarged ? 'Enlarge' : 'Shrink';
  expandPlan.focus({preventScroll:true});
};
reader.oncancel = event => {
  event.preventDefault();
  expandPlan.click();
};
document.querySelector('#close-plan').onclick = () => {
  reader.close();
  expandPlan.textContent = 'Enlarge';
  cover.focus({preventScroll:true});
};

// Both publishers disallow embedding. Keep the original URLs as no-JS fallbacks.
for (const link of document.querySelectorAll('[data-summary]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const summary = document.getElementById(link.dataset.summary);
    summary.showModal();
    summary.scrollTop = 0;
  });
}

// The poster and the text action open the same on-demand player.
document.querySelector('.laptop-film').onclick = () => document.querySelector('#watch-promo').click();
