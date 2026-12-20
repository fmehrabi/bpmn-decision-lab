/* Shared fade transitions for bilingual navigation and future learning views. */
(() => {
  'use strict';
  const key = 'bpmn-decision-lab:case-language:v1';
  const content = document.getElementById('site-content');
  const pages = new Map(Array.from(content.querySelectorAll(':scope > section[id]'), page => [page.id, page]));
  const access = window.BPMN_CASE_ACCESS || {isLocked: () => false, show: () => {}};
  const validRoute = value => pages.has(value) ? value : (value === 'sales-replay' || value === 'sales-decision') && pages.has('sales-dashboard') ? 'sales-dashboard' : 'cases';
  const routeFromLocation = () => {
    const route = location.hash.slice(1);
    if (access.isLocked(route)) {
      history.replaceState(null, '', location.pathname + location.search + '#cases');
      access.show(route);
      return 'cases';
    }
    return validRoute(route);
  };
  const normalizeLanguage = value => value === 'fa' ? 'fa' : 'en';
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion = {out: 180, in: 260, easing: 'cubic-bezier(.22,.61,.36,1)'};
  let language = 'en';
  try { language = normalizeLanguage(localStorage.getItem(key)); } catch (_) {}
  let current = {route: routeFromLocation(), language};
  let desired = {...current};
  let running = false;

  function applyLanguage(value) {
    document.documentElement.lang = value;
    // Keep the header and viewport direction stable.
    document.documentElement.dir = 'ltr';
    content.dir = value === 'fa' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-set-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLang === value)));
    try { localStorage.setItem(key, value); } catch (_) {}
  }

  function applyView(next) {
    pages.forEach((page, id) => { page.hidden = id !== next.route; });
    applyLanguage(next.language);
  }

  function focusView(route) {
    const page = pages.get(route);
    const heading = page.querySelector('h1[tabindex="-1"]');
    if (heading) heading.focus({preventScroll:true});
  }

  async function fade(from, to, duration) {
    if (motionPreference.matches || typeof content.animate !== 'function') {
      content.style.opacity = String(to);
      return;
    }
    const animation = content.animate([{opacity:from},{opacity:to}], {
      duration, easing:motion.easing, fill:'forwards'
    });
    try { await animation.finished; } catch (_) {}
    // Persist the end state before releasing the animation effect.
    content.style.opacity = String(to);
    animation.cancel();
  }

  const same = (a,b) => a.route === b.route && a.language === b.language;

  async function flush() {
    if (running || same(current,desired)) return;
    running = true;
    content.classList.add('is-transitioning');
    content.setAttribute('aria-busy','true');
    try {
      while (!same(current,desired)) {
        await fade(1,0,motion.out);
        // Read the latest request only after fade-out, preventing stale swaps.
        const next = {...desired};
        const routeChanged = next.route !== current.route;
        applyView(next);
        current = next;
        if (routeChanged) window.scrollTo({top:0,behavior:'instant'});
        await fade(0,1,motion.in);
        if (routeChanged && same(current,desired)) focusView(current.route);
      }
    } finally {
      content.style.opacity = '';
      content.classList.remove('is-transitioning');
      content.removeAttribute('aria-busy');
      running = false;
      if (!same(current,desired)) void flush();
    }
  }

  function requestChange(patch) {
    desired = {...desired,...patch};
    void flush();
  }

  document.querySelectorAll('[data-set-lang]').forEach(button => {
    button.addEventListener('click', () => requestChange({language:normalizeLanguage(button.dataset.setLang)}));
  });

  // Prevent native anchor jumps before fading; keep normal browser history.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const route = link.getAttribute('href').slice(1);
    if (access.isLocked(route)) {
      event.preventDefault();
      access.show(route, link);
      return;
    }
    if (!pages.has(route)) return;
    event.preventDefault();
    if (location.hash !== '#' + route) history.pushState(null,'','#' + route);
    requestChange({route});
  });
  const syncHistory = () => requestChange({route:routeFromLocation()});
  window.addEventListener('popstate',syncHistory);
  window.addEventListener('hashchange',syncHistory);
  // Preserve the staggered entrance on the initial load.
  applyView(current);
})();
