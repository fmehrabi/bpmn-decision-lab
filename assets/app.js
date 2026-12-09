/* Case navigation and bilingual interface. No network services or legacy pilot runtime. */
(() => {
  'use strict';
  const key = 'bpmn-decision-lab:case-language:v1';
  const home = document.getElementById('home');
  const collection = document.getElementById('cases');
  const casePage = document.getElementById('case-01');
  let language = 'en';
  try { if (localStorage.getItem(key) === 'fa') language = 'fa'; } catch (_) {}
  const setLanguage = (value) => {
    language = value === 'fa' ? 'fa' : 'en';
    document.documentElement.lang = language;
    // Keep the header and viewport direction stable; mirror only learning content.
    document.documentElement.dir = 'ltr';
    document.getElementById('site-content').dir = language === 'fa' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-set-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLang === language)));
    try { localStorage.setItem(key, language); } catch (_) {}
  };
  const render = (focus = false) => {
    const isCase = location.hash === '#case-01';
    const isCollection = location.hash === '#cases';
    home.hidden = isCase || isCollection;
    collection.hidden = !isCollection;
    casePage.hidden = !isCase;
    if (focus) {
      const titleId = isCase ? 'case-title' : isCollection ? 'collection-title' : 'home-title';
      document.getElementById(titleId).focus({preventScroll:true});
    }
    window.scrollTo({top:0,behavior:'instant'});
  };
  document.querySelectorAll('[data-set-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.setLang)));
  window.addEventListener('hashchange', () => render(true));
  setLanguage(language);
  render();
})();
