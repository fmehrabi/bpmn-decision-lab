/* Edit this list to open or close cases in the case library. */
(() => {
  'use strict';
  const AVAILABLE_CASES = ['01', '02', '03'];
  const available = new Set(AVAILABLE_CASES);
  const dialog = document.getElementById('case-access-dialog');
  let returnFocus = null;
  const lockIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  const checkIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>';
  function isLocked(route) {
    const match = /^case-(\d{2})(?:-|$)/.exec(route || '');
    return !!match && !available.has(match[1]);
  }
  function show(route, trigger) {
    if (!dialog || dialog.open) return;
    returnFocus = trigger || null;
    const match = /^case-(\d{2})/.exec(route || '');
    const card = match && document.querySelector('.collection-card[href="#case-' + match[1] + '"]');
    for (const language of ['en', 'fa']) {
      const target = dialog.querySelector('[data-case-access-name="' + language + '"]');
      const source = card && card.querySelector('h2 [data-lang="' + language + '"]');
      target.textContent = source ? source.textContent : '';
      target.hidden = !source;
    }
    dialog.showModal();
  }
  window.BPMN_CASE_ACCESS = {isLocked, show};
  document.querySelectorAll('.collection-card[href^="#case-"]').forEach(card => {
    const route = card.getAttribute('href').slice(1);
    const locked = isLocked(route);
    card.classList.toggle('case-locked', locked);
    const badge = document.createElement('span');
    badge.className = 'case-access-badge ' + (locked ? 'is-locked' : 'is-available');
    badge.innerHTML = (locked ? lockIcon : checkIcon) + (locked
      ? '<span lang="en" data-lang="en">Coming soon</span><span lang="fa" data-lang="fa">در دست آماده‌سازی</span>'
      : '<span lang="en" data-lang="en">Available</span><span lang="fa" data-lang="fa">در دسترس</span>');
    card.querySelector('.collection-cover').append(badge);
    if (locked) card.setAttribute('aria-haspopup', 'dialog');
  });
  if (dialog) {
    dialog.querySelector('[data-case-access-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      const target = returnFocus && returnFocus.isConnected ? returnFocus : document.getElementById('collection-title');
      if (target) target.focus({preventScroll:true});
      returnFocus = null;
    });
  }
})();
