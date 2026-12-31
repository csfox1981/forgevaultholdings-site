const form = document.querySelector('#beta form');
const button = form.querySelector('button');
const statusBox = document.querySelector('#status');
const confirmation = document.querySelector('#beta-confirmation');
if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
  document.querySelector('#local-beta').hidden = false;
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  form.setAttribute('aria-busy','true');
  statusBox.removeAttribute('data-error');
  statusBox.textContent = 'Saving your request…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!result.message) throw new Error();
    if (response.ok) {
      form.reset();
      form.hidden = true;
      statusBox.textContent = '';
      confirmation.hidden = false;
      confirmation.querySelector('h3').focus();
      return;
    }
    statusBox.dataset.error = 'true';
    statusBox.textContent = result.message;
  } catch {
    statusBox.dataset.error = 'true';
    statusBox.textContent = 'We couldn’t confirm your request. Please try again.';
  } finally {
    form.removeAttribute('aria-busy');
    button.disabled = false;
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

closeVideo.onclick = () => {
  const cover = player.parentElement.querySelector('a');
  stopVideo();
  (selected.getClientRects().length ? selected : cover).focus();
};

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="https://www.youtube.com/watch"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const media = link.closest('article, .demo, #mind-map')?.querySelector('.media');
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
