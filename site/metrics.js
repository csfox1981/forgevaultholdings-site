// Count milestones once per page load. No persistent state or visitor identifier.
(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (!local && !['forgevaultholdings.com','www.forgevaultholdings.com'].includes(location.hostname)) return;
  const seen = new Set();
  const layout = matchMedia('(max-width:860px)').matches ? 'compact' : 'wide';
  const reading = document.querySelector('.sw-reading') !== null;
  function count(event) {
    if (seen.has(event)) return;
    seen.add(event);
    const body = [event, layout, reading ? 'reading' : 'cinematic'].join('/');
    if (local) {
      console.debug('[preview metric]', body);
      return;
    }
    fetch('/events', { method:'POST', body, keepalive:true, credentials:'omit',
      referrerPolicy:'no-referrer', mode:'same-origin' }).catch(() => {});
  }

  const sections = [...document.querySelectorAll('.sw-copy'), document.querySelector('.venture__intro .product'),
    document.querySelector('.tour'), document.querySelector('.closing')];
  const names = ['home','why','bioprint','workshop','hall','portfolio','demo','contact'];
  let timer;
  function observe() {
    clearTimeout(timer);
    if (document.hidden) return;
    count('visit');
    timer = setTimeout(() => {
      if (document.querySelector('dialog[open]')) return;
      sections.forEach((section,i) => {
        if (!section || section.inert || seen.has(names[i])) return;
        const rect = section.getBoundingClientRect();
        const visible = Math.min(innerHeight,rect.bottom) - Math.max(0,rect.top);
        if (rect.height > 0 && visible >= Math.min(innerHeight,rect.height) * .5) count(names[i]);
      });
    }, 600);
  }
  window.addEventListener('scroll',observe,{passive:true});
  window.addEventListener('resize',observe);
  document.addEventListener('visibilitychange',observe);
  observe();
  document.addEventListener('click', e => {
    const el=e.target.closest('a,button,input,select');
    if (!el) return;
    if (el.closest('.bp')) count('demo_action');
    if (el.getAttribute('href')==='#about') count('about');
    if (el.matches('a[href="https://bioprint.app"]')) count('bioprint_click');
    if (el.matches('a[href^="mailto:"]')) count('email_click');
  },true);
  const about=document.querySelector('#fv-about');
  if (about.open) count('about');
  about.addEventListener('close',observe);
  document.addEventListener('fv-tour-start',()=>count('tour_start'));
  document.addEventListener('fv-tour-end',()=>count('tour_end'));
  document.addEventListener('fv-demo-copied',()=>count('demo_copied'));
})();
