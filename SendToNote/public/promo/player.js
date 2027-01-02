(() => {
  const trigger = document.getElementById('watch-promo');
  const modal = document.getElementById('promo');
  if (!modal.showModal) return;
  const video = modal.querySelector('video');
  const error = modal.querySelector('p');
  const close = () => modal.close();

  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    // Choose once per viewing so rotation keeps playback and native controls intact.
    const portrait = matchMedia('(orientation: portrait)').matches;
    video.classList.toggle('portrait', portrait);
    video.src = portrait ? '/promo/portrait.mp4' : '/promo/wide.mp4';
    error.hidden = true;
    modal.showModal();
    // Leave native play available if the user's browser blocks sound.
    video.play().catch(() => {});
  });
  video.addEventListener('error', () => {
    if (modal.open) error.hidden = false;
  });
  modal.querySelector('button').addEventListener('click', close);
  modal.querySelector('a').addEventListener('click', close);
  modal.addEventListener('click', event => {
    if (event.target === modal) close();
  });
  modal.addEventListener('close', () => {
    if (modal.open) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  window.addEventListener('pagehide', close);
})();
